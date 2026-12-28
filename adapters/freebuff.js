/*
 * Adapter: Freebuff Desktop.
 *
 * The shipped Freebuff patch (../patch/rtl.css + rtl.js, installed by the
 * platform launchers) is unchanged and remains the supported install path.
 * This adapter expresses the same targeting as core config, so Freebuff can
 * migrate onto the shared core without behaviour change, and so other
 * clients can copy a known-good example.
 *
 * Load order: freebuff.js, then ../core/rtl-core.js, plus ../core/rtl-core.css.
 */
window.RtlCoreConfig = {
  messageSelector:
    '.messages .msg.user .user-message-text, .messages .msg.assistant .prose',
  composerSelector:
    '.composer [data-composer-input], .composer [contenteditable="true"], .composer textarea',
  skipSelector:
    '.xterm, .cm-editor, .monaco-editor, pre, code, ' +
    '.new-thread-logo, .loading-screen-logo, .splash-logo',
  markUiStrings: true,
  emptyComposerDir: 'rtl',
}
