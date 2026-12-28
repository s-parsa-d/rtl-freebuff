# RTL core and client adapters

The Persian/RTL fix is not Freebuff-specific. Any AI chat client with a web
or Electron UI has the same three problems: no Persian font coverage, chat
text that is not right-aligned, and bidirectional ordering that makes an
English word inside a Persian sentence jump around. This repository now
splits the fix into a shared core plus per-client adapters, so the same code
can support all of them.

## Layout

```
core/rtl-core.css     font faces + styling keyed off data-rtl-* attributes
core/rtl-core.js      direction detection + DOM tagging (config-driven)
adapters/freebuff.js  Freebuff Desktop targeting (see note below)
adapters/muse.js      Muse web surface
adapters/generic.js   template for any other web/Electron AI chat client
patch/                the shipped Freebuff patch (unchanged)
```

## How it works

An adapter is only a config object, loaded before the core:

```js
window.RtlCoreConfig = {
  messageSelector: '.messages .msg',              // one element per message
  composerSelector: '.composer textarea',         // the prompt input
  skipSelector: '.xterm, pre, code',              // never touched
  markUiStrings: true,                            // short Persian UI strings
  emptyComposerDir: 'rtl',
}
```

`rtl-core.js` tags each message and the composer with
`data-rtl-dir="rtl|ltr"`, decided by the first strong character of the text
(digits, spaces and punctuation are neutral), and keeps the composer in sync
while typing. Streaming replies are handled by a `MutationObserver` batched
through `requestAnimationFrame`. `rtl-core.css` does the rest: Vazirmatn for
Persian glyphs only (via `unicode-range`, so Latin keeps the client's own
font), `direction: rtl` + `unicode-bidi: plaintext` for RTL text, mirrored
list/blockquote padding, and LTR monospace islands for code, terminals and
diffs.

Load order is always: adapter, then `core/rtl-core.js`, plus
`core/rtl-core.css`.

## Using it in another client

- **Browser chat (Muse web, ChatGPT, Claude, …):** inject the CSS with a
  userstyle extension (Stylus) and the two JS files with a userscript
  manager (Tampermonkey/Violentmonkey), scoped to the client's origin.
- **Electron app:** copy the adapter, core CSS/JS and the fonts into the
  app's UI directory and link them from its `index.html` — the same additive
  mechanism the Freebuff patchers in this repository already use, including
  a launcher that re-applies the patch after the app updates itself.
- **New client:** copy `adapters/generic.js`, set the two selectors to the
  client's DOM, done. If the client renames its classes later, only the
  adapter changes.

## Honest limits

- A **native app that does not expose its DOM** (no webview, no userstyle or
  userscript surface) cannot be patched this way. For those, RTL support has
  to come from the app itself; this core is the reference implementation to
  point at.
- UI inside a **shadow DOM** is not reached by the CSS, same as the shipped
  Freebuff patch.
- The Muse adapter uses deliberately broad, semantic selectors because
  chat clients rename classes often; if Muse's markup changes, adjust the
  two selector lines in `adapters/muse.js`.

## Freebuff note

The shipped Freebuff patch (`patch/rtl.css` + `patch/rtl.js` and the
platform launchers) is **unchanged** and remains the supported install path.
`adapters/freebuff.js` expresses the same targeting as core config so
Freebuff can migrate onto the shared core later without behaviour change.
