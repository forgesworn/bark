# Changelog

All notable changes to Bark are documented here.

## [Unreleased]

## [1.3.20] - 2026-12-18

### Fixed

- Opening Bark on a previously enabled Chromium site reconnects the current
  tab without a reload. The popup explains how to sign in or add an Ask rule
  when Privacy mode hides Bark. Changing site rules updates the open page.

## [1.3.19] - 2026-11-15

### Changed

- Use QR 0.2.0 to generate signing links with optimal mixed-mode encoding,
  reducing symbol size where the link content allows it.

## [1.3.18] - 2026-11-01

### Fixed

- Explain a signer timeout when a relay refused the request. If the relay
  your signer listens on bans or rate-limits your network address (common on
  shared VPN servers), Bark now names the relay and its reason and suggests
  another network, instead of a bare timeout.

## [1.3.17] - 2026-10-13

### Fixed

- Enlarge the Browser gate mark for toolbar slots, with dedicated 16, 32 and
  48-pixel artwork for standard and Retina displays.
- Show popup connection progress immediately. Serve NIP-07 after the signer
  handshake while optional relay and Heartwood capability checks continue.
- Inject NIP-07 at document start on v4v.com and www.v4v.com. Opening Bark
  restores the bridge on an already-open supported tab after an update,
  preserving the page's signer object and suppressing orphaned refresh errors.
- Reuse live page bridges to prevent duplicate signing requests, and keep
  delayed capability results from overwriting newer signing evidence or UI.

## [1.3.16] - 2026-10-10

### Changed

- Replace the signal-wave icon with Browser gate: an ivory browser frame and
  mint keyhole on a forest-green tile, with the ecosystem's fine gold ring.
- Use the same editable SVG for the website and ecosystem map. Generate
  extension and store PNGs from it, with a simplified 16-pixel toolbar icon.
- Show the logo in the setup, connected and approval surfaces. Refresh the
  store screenshots, promotional tiles and website approval image.
- Document the brand palette and asset regeneration commands.

### Fixed

- Update store screenshot automation for the current accessible policy buttons
  and wait for the expanded site's panel rather than a hidden sibling.

## [1.3.15] - 2026-10-10

### Added

- Clearer approval review: signing identity with an expandable full public key,
  literal note/article/reaction content, complete event/tag review, and warnings
  for unrecognised event kinds. Decryption explains who receives the plaintext;
  site trust explains the permissions granted.
- Accessibility settings offer one, five or ten minutes for future approvals.
  Remaining time is shown, with an announcement in the last thirty seconds.
- Automated accessibility regressions for keyboard controls, contrast, labels,
  focus restoration, small-window approval, text spacing and doubled text.
  Remaining screen-reader and browser/device acceptance checks are documented.

### Fixed

- Signer/persona selection, policy actions and disclosures now use native
  keyboard controls with accessible names and visible focus. Policy edits and
  QR generation preserve keyboard focus; approval starts with visible focus
  even in a short window. Enter on the request heading and Escape deny safely.
- Improve popup contrast, field labels, relay/identity state text and
  error/status announcements. Errors remain available for review, connecting
  text no longer pulses, and translated pages declare their catalogue language.
- Keep approval open for retry when decision delivery fails.
- Scale queued requests and the page-side wait with the configured review time.
  Admit subsequent requests to the worker queue while the first awaits approval.
  Reject expired decisions and queued requests even when timers resume late,
  without signing or saving site trust.

## [1.3.14] - 2026-10-08

### Fixed

- Serialise concurrent signer handshakes and reject superseded connections.
- Preserve live connections while a hardware request awaits approval.
- Keep late connect replies eligible, stop retrying signer refusals, and show
  the connection error in the popup instead of only a reconnect countdown.
- Close owned relay sockets and outstanding requests when a connection is
  reset or replaced. Remove completed RPC bookkeeping and guard replacement
  connections against stale request timeouts and signing-health updates.
- Bound approval metadata and popup worker waits. Reject page requests when
  an extension reload invalidates their bridge, alongside the refresh banner.
- Add loopback resource-lifecycle and packaged-browser reconnect regressions.

## [1.3.13] - 2026-09-17

### Fixed

- A Heartwood that does not answer the connect-time capability probe within
  five seconds is no longer written off as "not a Heartwood". New signer
  firmware (v0.18.0-beta.9) asks the owner to approve identity listing once, on
  the device, and that press can take longer than the probe waits. Bark now
  keeps listening in the background for up to 45 seconds, shows "Approve on
  your Heartwood to show personas" where the persona section goes, and enables
  Heartwood mode as soon as the answer arrives. A probe that finally times out
  is no longer remembered as a negative verdict, so the next popup or
  reconnect tries again. An explicit refusal still falls back immediately, as
  before.

## [1.3.12] - 2026-09-09

### Fixed

- KithMoot (kithmoot.forgesworn.dev) is on the list of sites Bark joins at
  page load. Before, on that site Bark only arrived in the one tab the popup
  was opened from, so every fresh load found no `window.nostr` and the door
  asked for a reconnect until the toolbar icon was clicked.

## [1.3.11] - 2026-09-09

### Added

- Heartwood instances hand off to Sapwood when the signer stops answering. A
  failed sign test, or a connection that stays lost, now shows "Unlock in
  Sapwood": Bark only speaks NIP-46 and a locked signer never answers it, so
  the unlock has to happen in Sapwood (USB or relay delivery) before Bark can
  sign again.

## [1.3.10] - 2026-09-09

### Fixed

- The popup no longer calls `window.confirm()` when removing a signer or
  resetting policies. Chromium shows those dialogs app-modal, so a popup that
  closed while one was up (any focus loss closes a toolbar popup on macOS)
  left an orphaned modal that froze every extension's toolbar popup until it
  was found and dismissed. Both confirmations now use an inline `<dialog>`
  that lives and dies with the popup.

## [1.3.9] - 2026-08-13

### Added

- Firefox for Android support. The Firefox build now declares
  `browser_specific_settings.gecko_android` (minimum 142, two releases above the
  desktop floor because `data_collection_permissions` reached Android later), so
  the AMO listing installs on Android instead of being treated as desktop-only.
  This is the only mobile route for Bark: Chromium on Android compiles out the
  extensions subsystem, so Vanadium on GrapheneOS and every other
  Chromium-derived Android browser cannot run it. See [docs/mobile.md](docs/mobile.md)
  for the Cambium and direct-NIP-46 alternatives.

### Fixed

- Approvals no longer fail outright on mobile. Firefox for Android implements no
  `windows` API at all, so every ask-policy request would have been denied with
  "Could not open approval window". The approval surface now falls back to a
  foreground tab: dismissing it denies, "Review in Bark" foregrounds it, and the
  background closes it once the request settles. Desktop keeps the popup window.
- The popup and approval pages lay out against the device width rather than the
  980px default mobile viewport. No change to desktop rendering.

Verified on a Pixel 10 Pro XL running GrapheneOS with Firefox for Android
153.0.4: provider injection, the approval tab (allow once, trust site, deny,
dismiss-to-deny, queued approvals), and signing after the event page suspends.

## [1.3.8] - 2026-08-13

### Fixed

- Signing no longer hangs against strictly-typed NIP-46 signers (nak, and bunkers
  built on rust-nostr). The Heartwood compact-dialect probe sends the event as an
  object, which such signers cannot parse and silently drop; the probe is now sent
  only to signers that identified as Heartwood, and everyone else gets standard
  `sign_event` from the first signature.

## [1.3.7] — 2026-08-09

### Added

- The nostrconnect pairing QR now carries a requested-permission bundle:
  read pubkey, NIP-04/NIP-44 encryption, and the common event kinds —
  including the V4V gated kinds 27117 and 30808 — mirroring Sapwood's kind
  registry. The signer shows the whole surface at pairing and the human
  approves once, instead of discovering an unlisted kind mid-flow and adding
  a manual grant later. The popup explains the bundle before the QR is
  generated.

## [1.3.6] — 2026-08-08

### Added

- Identity imports from Heartwood now require explicit confirmation. Pairing
  and refresh responses travel over unauthenticated HTTP on the local network,
  so added identities and changed bunker URIs are staged and shown in the
  popup — with npubs to compare against the signer device — before anything is
  stored. Imports no longer auto-activate an identity; the active identity
  changes only when the user picks one (fresh pairings still land on the
  master identity after confirmation).

## [1.3.5] — 2026-07-22

### Added

- Policy-gated website requests now show an unmistakable in-page Bark notice
  with a "Review in Bark" action. The action foregrounds Bark's approval
  window, covering browsers and window managers that open it out of sight;
  the notice clears automatically when the request settles.
- The approval window names the V4V gated kinds: 27117 "Gated Deposit
  Authorisation" and 30808 "Gated Content Listing", instead of the generic
  unknown-kind label. Kind numbers are provisional until NIP review.

## [1.3.4] — 2026-07-18

### Fixed

- "The message port closed before a response was received" is now treated
  as a service-worker wake-up error and retried, matching the other
  wake-up wordings. Previously the first request after the worker idled
  out could fail with this error instead of retrying.

## [1.3.3] — 2026-07-16

### Changed

- Firefox minimum version raised from 128 to 140 (ESR) so the mandatory
  `data_collection_permissions` declaration, only understood from 140, is
  shown to every user who can install. Clears the AMO validator's manifest
  warning.

## [1.3.2] — 2026-07-16

### Changed

- The curated content-script matches now use exact hosts (apex plus www)
  instead of wildcard subdomains, removing the last host wildcards from
  the Chromium manifest for the Chrome Web Store's host-permission
  heuristic. Coverage is unchanged for every listed client.

## [1.3.1] — 2026-07-16

### Changed

- The Chromium manifest no longer declares optional host permissions
  either — the last host-permission entry that counted towards the Chrome
  Web Store review warning. Enabling an uncurated site now injects for the
  current visit via `activeTab`, and the popup says so; on Firefox, where
  the optional grants remain declared, enabling a site still persists.
  HTTP pairing on Chromium proceeds without a pre-granted origin and
  depends on the target answering; current `heartwoodd` deployments pair
  by bunker URI or QR, which are unaffected.

## [1.3.0] — 2026-07-16

### Changed

- The Chromium build no longer requests broad host access (a Chrome Web
  Store in-depth-review trigger). Content scripts are baked in for a
  curated list of popular Nostr web clients plus localhost; any other site
  is enabled with one click from the popup, which requests an optional
  host grant for that single origin and registers the scripts persistently
  (`scripting` + `activeTab`, with immediate injection so the current page
  works without a reload). Registrations are rebuilt after extension
  updates. Firefox and Safari keep automatic injection everywhere.

### Added

- Per-site card in the popup showing whether Bark runs on the current
  site, with Enable/Disable controls for sites outside the curated list.
- `bark-site-status` / `bark-site-enable` / `bark-site-disable` runtime
  messages, and unit-tested origin/match-pattern helpers.

## [1.2.0] — 2026-07-16

### Added

- Privacy mode: when enabled (popup → Signing Policies), `window.nostr` is
  exposed only to origins with a site rule. Hidden origins get silence
  rather than errors, including for hand-crafted bridge messages, so pages
  cannot fingerprint that Bark is installed. Covered by e2e both ways.
- Per-site method overrides: a site rule now edits individual methods
  (including Heartwood identity methods) alongside kind overrides, with a
  click-to-cycle badge per method.
- Localisation: the popup and approval window ship in 53 languages via
  `chrome.i18n`, with English fallback for missing keys and a locale
  integrity test (key subset, placeholder parity) in CI.
- Contributor templates: bug report, feature request, and pull request
  templates under `.github/`.

## [1.1.1] — 2026-07-16

### Fixed

- Heartwood identity methods (`heartwood_list_identities`, `heartwood_derive`,
  `heartwood_derive_persona`, `heartwood_switch`) now default to ask instead
  of falling through to deny, so Heartwood-aware web apps can request them
  with user approval. They remain excluded from trusted-site grants.
- The firmware's `unauthorised` error is now recognised as
  awaiting-client-approval alongside the older `not approved` phrasing.

### Verified

- The full feature surface was verified live against a physical
  heartwood-esp32 signer over public relays on 2026-07-16: NIP-07 core,
  NIP-44 both directions, keep-alive ping, Heartwood detection, and the
  complete persona lifecycle (derive, list, switch, sign-as-persona) with
  physical button approval, including the button-timeout deny path.

## [1.1.0] — 2026-07-16

### Added

- Client-initiated `nostrconnect://` pairing with QR code. Bark generates the
  URI (fresh client keypair and secret per attempt), the signer scans or
  receives it and connects back over the relay, and the connected signer is
  adopted live. Covered by a deterministic local-relay E2E.
- Signer `auth_url` handling: bunkers that require a browser approval step
  (e.g. nsec.app) now get an "Open approval page" button in the popup.
- Approval request queue: concurrent NIP-07 calls queue FIFO instead of
  failing with "an approval is already in progress". Toolbar badge shows the
  pending approval count.
- Policy action badges are click-to-cycle (allow → ask → deny), and site
  rules expand to show and edit per-site kind overrides.
- NIP-46 keep-alive pings hold the relay socket open for two minutes after
  the last request, so active browsing stops paying a reconnect per action.
- Release workflow: pushing a `v*` tag builds, tests, packages all three
  browser targets, and attaches the zips to a draft GitHub release.
- Store submission pack in `docs/store-listing.md`.

### Changed

- `provider.js` is injected as a declarative MAIN-world content script on
  Chromium and Firefox, removing the race where page scripts could observe
  `window.nostr` as undefined at document start. Safari keeps the script-tag
  fallback.
- The Chromium and Safari manifests declare no host permissions at all
  (WebSockets are not gated by host permissions on Chromium); HTTP pairing
  access remains optional and per-origin. Firefox keeps its declared relay
  permissions.
- Provider timeouts raised to 180s for `signEvent` and 120s otherwise, so
  queued approvals and hardware button presses don't time out at the page.
- The unconditional 2s pre-connect delay is removed; the connect retry loop
  recovers missed responses (deterministic E2E: 3.2s → 2.1s).
- Signers answering "unsupported method" to the Heartwood probe are no
  longer misdetected as Heartwood.

### Changed (hardening since 1.0.0)

- Default policies now ask before unknown sites can read identity, read relays,
  sign events, or use NIP-04/NIP-44 encryption methods.
- Approval popup now supports one-time approval or trusting a site for routine
  future requests.
- Trusted-site rules keep protected event kinds asking by default.
- NIP-46 connect metadata is now sent in the fourth `connect` parameter, with
  the requested-permissions slot left empty when unused.
- Runtime debug logging is gated behind a local debug flag.
- Stored policy data is migrated to the safer policy schema while preserving
  existing site and kind rules.
- HTTP/HTTPS host access for pairing is now optional and requested per entered
  pairing origin; relay WebSocket access remains a declared host permission.
- Localhost WebSocket relay access is declared for loopback bridge/signers and
  deterministic browser E2E.
- Heartwood identity switching now follows current Heartwood behavior: Bark
  imports per-identity bunker URIs and switches identities by switching Bark
  instances. `heartwood_switch` remains available only as a legacy RPC path.
- Documentation now covers the low-cost HSM path where `heartwood-bridge`
  provides relay-to-serial transport for Wi-Fi-less signer hardware.
- Optional Heartwood capability detection and relay health probes now have hard
  timeouts, so a standard NIP-46 signer that ignores Heartwood-specific methods
  cannot block normal signing.

### Added (hardening since 1.0.0)

- GitHub Actions CI for tests, build, audit, and package checks on Node 22 and
  Node 24.
- Browser-specific build/package targets for Chromium-family browsers, Firefox,
  and Safari.
- `npm run verify`, `npm run audit:prod`, `npm run build:all`, and
  `npm run package:all` scripts.
- Tests for trusted-site policy behavior, policy migration, sender-origin
  canonicalization, NIP-46 connect params, and Heartwood identity manifest
  imports.
- Heartwood/bridge HTTP contract tests backed by a real local HTTP server.
- E2E hardening matrix for browser lifecycle, approval popup, identity switching,
  and service worker reconnect coverage.
- Playwright Chromium smoke tests that load the packaged extension, open the
  popup, verify provider injection, and check the unpaired safe-error path.
- Optional live relay/signer Playwright smoke test for a real `bunker://`
  connection, gated by `BARK_LIVE_BUNKER_URI`.
- Deterministic local NIP-46 relay/signer Playwright smoke test that runs in CI
  without public relays, hardware, or real secrets.
- Approval popup Playwright smoke test covering deny, allow-once, trust-site
  persistence, and protected-kind re-approval through the real extension UI.
- Extension-internal diagnostics page for E2E storage seeding and runtime
  messaging without loading popup UI.

## [1.0.0] — 2026-04-07

### Added

- NIP-07 `window.nostr` interface (Manifest V3 Chrome extension)
- NIP-46 remote signing — works with any compliant bunker (nsecBunker, Amber, Heartwood)
- NIP-44 encrypt/decrypt forwarded to remote signer; no local cryptography
- Heartwood persona extensions via custom NIP-46 RPC methods:
  - `heartwood_list_identities` — list all derived identities on the device
  - `heartwood_derive(purpose, index)` — derive a new identity from the device mnemonic
  - `heartwood_switch(pubkey)` — switch the active signing identity
- Layered signing policy engine: allow/ask/deny evaluated per method, per event kind, per site
  - Default: ask for kind 0 (profile), kind 3 (contacts), kind 10002 (relay list)
  - Configurable per-site kind overrides
- Approval popup (420 × 520 px) for `ask`-policy requests; 60-second timeout
- Multi-instance support — connect to multiple bunkers and switch between them
- HTTP pairing flow for local Heartwood devices (`heartwood.local:3000`)
- Heartwood detection: probes `heartwood_list_identities` on connect; degrades gracefully to standard NIP-46 if unsupported
- Auto-reconnect with exponential backoff (5 s → 10 s → 30 s → 60 s) for MV3 service worker lifecycle
- Storage migration from legacy single-connection format to multi-instance format
- Error sanitisation: internal relay URLs, stack traces, and connection details never exposed to web pages
- Origin validation in content script; request IDs validated as positive integers
- Stale-extension banner when the extension reloads mid-request (Chrome update, manual reload)
- Unit tests for policy engine and background service worker helpers via Vitest
