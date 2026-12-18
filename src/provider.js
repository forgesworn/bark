import { MAX_APPROVAL_WAIT_MS } from './approval-timing.js'

;(function () {
  // An extension update leaves the old page API and its message listener
  // alive. Once a replacement bridge confirms readiness, suppress refresh
  // errors from orphaned bridges before they reach that existing listener.
  if (!window.__barkBridgeGuard) {
    let readyToken = null
    window.addEventListener('message', (event) => {
      if (event.source !== window || event.origin !== window.location.origin) return
      if (event.data?.type === 'bark-bridge-ready' && typeof event.data.token === 'string') {
        readyToken = event.data.token
      } else if (event.data?.type === 'bark-bridge-invalidated' && event.data.token === readyToken) {
        readyToken = null
      } else if (readyToken && event.data?.type === 'bark-response' &&
          event.data.error === 'Bark was updated. Please refresh the page.') {
        event.stopImmediatePropagation()
      }
    }, true)
    window.__barkBridgeGuard = true
  }
  if (window.nostr) {
    window.postMessage({ type: 'bark-bridge-query' }, window.location.origin)
    return
  }

  const DEBUG = false
  function debug(...args) {
    if (DEBUG) console.debug(...args)
  }

  const pending = new Map()
  let idCounter = 0

  // Normal calls remain bounded. An approval notification can reserve the
  // user's longer review time without changing the background's authority.
  const SIGN_EVENT_TIMEOUT_MS = 180_000
  const REQUEST_TIMEOUT_MS = 120_000

  function call(method, params) {
    return new Promise((resolve, reject) => {
      const id = ++idCounter
      const timeoutMs = method === 'signEvent' ? SIGN_EVENT_TIMEOUT_MS : REQUEST_TIMEOUT_MS
      const expire = () => {
        if (!pending.has(id)) return
        pending.delete(id)
        const timeoutMessage = method === 'signEvent'
          ? 'Bark signEvent timed out. Open Bark and test signing.'
          : 'Bark request timed out.'
        reject(new Error(timeoutMessage))
      }
      const timeoutId = setTimeout(expire, timeoutMs)
      pending.set(id, { resolve, reject, timeoutId, expire, approvalWaitReceived: false })
      debug('[bark:provider] →', method, 'id=' + id)
      window.postMessage({ type: 'bark-request', id, method, params }, window.location.origin)
    })
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window) return
    if (event.origin !== window.location.origin) return
    if (event.data?.type === 'bark-approval-wait') {
      const p = pending.get(event.data.id)
      const waitMs = event.data.waitMs
      if (!p || p.approvalWaitReceived || !Number.isFinite(waitMs) || waitMs <= 0 || waitMs > MAX_APPROVAL_WAIT_MS) return
      p.approvalWaitReceived = true
      clearTimeout(p.timeoutId)
      p.timeoutId = setTimeout(p.expire, waitMs)
      return
    }
    if (event.data?.type !== 'bark-response') return
    const { id, result, error } = event.data
    debug('[bark:provider] ←', 'id=' + id, error ? 'error=' + error : 'result=', result)
    const p = pending.get(id)
    if (!p) return
    pending.delete(id)
    clearTimeout(p.timeoutId)
    if (error) {
      if (error === 'Bark was updated. Please refresh the page.') {
        showStaleBanner()
        p.reject(new Error(error))
        return
      }
      p.reject(new Error(error))
    } else {
      p.resolve(result)
    }
  })

  let bannerShown = false
  function showStaleBanner() {
    if (bannerShown) return
    bannerShown = true

    const banner = document.createElement('div')
    banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#1a1a2e;color:#e0e0e0;padding:10px 16px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;font-size:14px;display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #339933;'
    banner.textContent = 'Bark was updated \u2014 please refresh this page.'

    const close = document.createElement('button')
    close.textContent = '\u00D7'
    close.setAttribute('aria-label', 'Dismiss Bark update notice')
    banner.setAttribute('role', 'status')
    close.style.cssText = 'background:none;border:none;color:#888;font-size:20px;cursor:pointer;padding:0 4px;margin-left:12px;'
    close.addEventListener('click', () => banner.remove())

    banner.appendChild(close)
    document.body.appendChild(banner)
  }

  const nostrApi = {
    async getPublicKey() { return call('getPublicKey') },
    async getRelays() { return call('getRelays') },
    async signEvent(event) { return call('signEvent', event) },
    nip04: {
      async encrypt(pubkey, plaintext) { return call('nip04.encrypt', { pubkey, plaintext }) },
      async decrypt(pubkey, ciphertext) { return call('nip04.decrypt', { pubkey, ciphertext }) },
    },
    nip44: {
      async encrypt(pubkey, plaintext) { return call('nip44.encrypt', { pubkey, plaintext }) },
      async decrypt(pubkey, ciphertext) { return call('nip44.decrypt', { pubkey, ciphertext }) },
    },
    heartwood: {
      async switch(target) { return call('heartwood_switch', { target }) },
      async listIdentities() { return call('heartwood_list_identities') },
      async derivePersona(name, index = 0) { return call('heartwood_derive_persona', { name, index }) },
    },
  }

  window.nostr = nostrApi

  // Privacy mode: the content script tells us the user has hidden Bark from
  // this origin. Retract window.nostr (only if it is still ours) so the page
  // cannot detect the extension. The content script independently drops any
  // requests from hidden origins, so this is presentation, not enforcement.
  //
  // Presentation is also best-effort: this script is injected declaratively at
  // document_start and the retraction cannot arrive until the content script
  // has read chrome.storage, so a page that snapshots window.nostr in its very
  // first statements can still observe it. Enforcement does not share that
  // window — the content script awaits its exposure verdict before forwarding
  // anything, so a hidden origin gets no key material and no approval prompt
  // however early it asks.
  // Only restore the API retracted by this bridge. A replacement bridge
  // can install its own provider. The isolated script enforces access.
  let hiddenBy
  window.addEventListener('message', (event) => {
    if (event.source !== window) return
    if (event.origin !== window.location.origin) return
    if (event.data?.type === 'bark-expose' && event.data.exposed === false && window.nostr === nostrApi) {
      hiddenBy = event.data.token
      delete window.nostr
    } else if (event.data?.type === 'bark-bridge-ready' && hiddenBy && event.data.token === hiddenBy) {
      hiddenBy = undefined
      if (!window.nostr) window.nostr = nostrApi
    }
  })
})()
