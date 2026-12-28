/*
 * rtl-core.js — client-agnostic Persian/RTL core.
 *
 * Load an adapter BEFORE this file. An adapter is just a config object:
 *
 *   window.RtlCoreConfig = {
 *     // Elements that hold one chat message (user or assistant).
 *     messageSelector: '.messages .msg',
 *     // The prompt input: textarea and/or contenteditable.
 *     composerSelector: '.composer textarea, .composer [contenteditable="true"]',
 *     // Subtrees never touched (terminals, editors, logos, …).
 *     skipSelector: '.xterm, .cm-editor, .monaco-editor, pre, code',
 *     // Tag short Persian UI strings (sidebar/menu/titles) with dir="rtl".
 *     markUiStrings: true,
 *     // Direction assumed for an empty composer: 'rtl' | 'ltr'.
 *     emptyComposerDir: 'rtl',
 *   }
 *
 * The core then:
 *   - tags each message with data-rtl-dir="rtl|ltr" from its first strong
 *     character (digits, spaces and punctuation are neutral),
 *   - keeps the composer's direction in sync while typing,
 *   - optionally marks short Persian UI leaf strings,
 *   - re-runs on DOM mutations (streaming replies included), batched through
 *     requestAnimationFrame.
 *
 * Styling lives in rtl-core.css and keys off those data attributes, so an
 * adapter never needs CSS of its own unless it wants to override
 * --rtl-core-font.
 *
 * Everything is wrapped in try/catch: a failure here must never break the
 * host app.
 */
;(() => {
  'use strict'
  try {
    if (window.__rtlCore) return
    window.__rtlCore = true

    const config = Object.assign(
      {
        messageSelector: '',
        composerSelector: '',
        skipSelector: '.xterm, .cm-editor, .monaco-editor, pre, code',
        markUiStrings: true,
        emptyComposerDir: 'rtl',
      },
      window.RtlCoreConfig || {},
    )

    const RTL_CHAR =
      /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u0780-\u07BF\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/
    const LTR_CHAR =
      /[A-Za-z\u00C0-\u02AF\u0370-\u052F\u1E00-\u1EFF\u2C60-\u2C7F\uA720-\uA7FF]/

    /** Direction of `text` from its first strong character, or null. */
    function dirOf(text) {
      const sample = text.length > 400 ? text.slice(0, 400) : text
      for (const ch of sample) {
        if (RTL_CHAR.test(ch)) return 'rtl'
        if (LTR_CHAR.test(ch)) return 'ltr'
      }
      return null
    }

    function textOf(el) {
      if (typeof el.value === 'string') return el.value
      return el.textContent || ''
    }

    function tagMessages() {
      if (!config.messageSelector) return
      for (const el of document.querySelectorAll(config.messageSelector)) {
        if (config.skipSelector && el.closest(config.skipSelector)) continue
        const dir = dirOf(textOf(el))
        if (dir && el.getAttribute('data-rtl-dir') !== dir) {
          el.setAttribute('data-rtl-dir', dir)
        }
      }
    }

    function tagComposers() {
      if (!config.composerSelector) return
      for (const el of document.querySelectorAll(config.composerSelector)) {
        if (!el.hasAttribute('data-rtl-composer')) {
          el.setAttribute('data-rtl-composer', '')
        }
        const dir = dirOf(textOf(el)) || config.emptyComposerDir
        if (el.getAttribute('data-rtl-dir') !== dir) {
          el.setAttribute('data-rtl-dir', dir)
        }
        if (el.getAttribute('dir') !== dir) el.setAttribute('dir', dir)
      }
    }

    const seenUi = new WeakSet()
    function markUiStrings() {
      if (!config.markUiStrings) return
      const skip = [config.skipSelector, config.messageSelector, config.composerSelector]
        .filter(Boolean)
        .join(', ')
      for (const el of document.querySelectorAll('body *')) {
        if (seenUi.has(el) || el.children.length) continue
        seenUi.add(el)
        if (skip && el.closest(skip)) continue
        const text = (el.textContent || '').trim()
        if (!text || text.length > 120) continue
        if (dirOf(text) === 'rtl') {
          el.setAttribute('dir', 'rtl')
          el.setAttribute('data-rtl-ui', 'rtl')
        }
      }
    }

    function refresh() {
      tagMessages()
      tagComposers()
      markUiStrings()
    }

    let queued = false
    function schedule() {
      if (queued) return
      queued = true
      requestAnimationFrame(() => {
        queued = false
        try {
          refresh()
        } catch {
        }
      })
    }

    document.addEventListener('input', schedule, true)
    document.addEventListener('compositionend', schedule, true)
    document.addEventListener('focusin', schedule, true)
    document.addEventListener('click', schedule, true)

    new MutationObserver(schedule).observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', schedule, { once: true })
    } else {
      schedule()
    }

    // Small public surface for adapters/debugging.
    window.RtlCore = { dirOf, refresh, config }
  } catch {
  }
})()
