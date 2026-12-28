/*
 * Adapter: generic web / Electron AI chat client.
 *
 * Copy this file, rename it after your client, and set the two selectors:
 *
 *   messageSelector   elements that hold one chat message
 *   composerSelector  the prompt input (textarea and/or contenteditable)
 *
 * Everything else — Persian font, direction detection, bidi ordering,
 * code-island isolation, UI-string marking — comes from the core.
 *
 * Load order: your adapter, then ../core/rtl-core.js, plus
 * ../core/rtl-core.css. In a browser that means a userscript manager
 * (Tampermonkey/Violentmonkey) or a userstyle extension (Stylus) for the
 * CSS; in an Electron app it means injecting the same three files into the
 * app's UI directory and linking them from its index.html, exactly like the
 * Freebuff patchers in this repository already do.
 */
window.RtlCoreConfig = {
  // TODO: point these at your client's DOM.
  messageSelector: '[data-message], .message, .chat-message, article',
  composerSelector: 'textarea, [contenteditable="true"]',
  skipSelector: '.xterm, .cm-editor, .monaco-editor, pre, code',
  markUiStrings: true,
  emptyComposerDir: 'rtl',
}
