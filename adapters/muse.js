/*
 * Adapter: Muse (web surface).
 *
 * Honest scope: this targets Muse in a browser (or any Electron/webview
 * shell that lets you inject a userstyle/userscript, e.g. Stylus or
 * Tampermonkey). A native Muse app that does not expose its DOM cannot be
 * patched this way; there the fix has to come from the app itself.
 *
 * Selectors are deliberately semantic and broad — chat clients rename their
 * classes often. If Muse's markup changes, adjust these two lines; the core
 * needs no change.
 *
 * Load order: muse.js, then ../core/rtl-core.js, plus ../core/rtl-core.css.
 */
window.RtlCoreConfig = {
  messageSelector:
    'article, [data-testid*="message"], [class*="message"], .prose',
  composerSelector:
    'textarea, [contenteditable="true"][role="textbox"], [contenteditable="true"]',
  skipSelector: '.xterm, .cm-editor, .monaco-editor, pre, code',
  markUiStrings: true,
  emptyComposerDir: 'rtl',
}
