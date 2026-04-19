(() => {
  const TOOLBAR_ATTR = "data-social-formatter-toolbar";
  const EDITOR_ID_ATTR = "data-social-formatter-editor-id";

  const SITE_CONFIGS = [
    {
      name: "instagram",
      hostPattern: /(^|\.)instagram\.com$/,
      editorSelectors: [
        'div[role="textbox"][contenteditable="true"][data-lexical-editor="true"]',
        'div[role="textbox"][contenteditable="true"]'
      ],
      toolbarPlacement: "instagram-actionbar"
    },
    {
      name: "bluesky",
      hostPattern: /^bsky\.app$/,
      // TODO: Replace with exact selector(s) from your captured editor HTML.
      editorSelectors: [
        'div[role="textbox"][contenteditable="true"]',
        'textarea'
      ],
      toolbarPlacement: "bsky-actionbar"
    }
  ];

  const ACTIVE_SITE = SITE_CONFIGS.find((s) => s.hostPattern.test(location.hostname));
  if (!ACTIVE_SITE) return;

  function getEditors() {
    return ACTIVE_SITE.editorSelectors
      .flatMap((selector) => Array.from(document.querySelectorAll(selector)))
      .filter((el) => isValidEditor(el));
  }

  function isValidEditor(el) {
    if (!(el instanceof HTMLElement)) return false;
    if (el.closest(`[${TOOLBAR_ATTR}]`)) return false;
    if (el.offsetParent === null && getComputedStyle(el).position !== "fixed") return false;
    return el.isContentEditable || el.tagName === "TEXTAREA" || el.tagName === "INPUT";
  }

  function ensureEditorId(editor) {
    if (!editor.hasAttribute(EDITOR_ID_ATTR)) {
      editor.setAttribute(EDITOR_ID_ATTR, `sf-${Math.random().toString(36).slice(2, 10)}`);
    }
    return editor.getAttribute(EDITOR_ID_ATTR);
  }

  function createButton(label, command) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sf-btn";
    btn.textContent = label;
    btn.dataset.command = command;
    return btn;
  }

  function createToolbar(editorId) {
    const bar = document.createElement("div");
    bar.className = "sf-toolbar";
    if (ACTIVE_SITE.name === "instagram") {
      bar.classList.add("sf-toolbar-inline");
    }
    if (ACTIVE_SITE.name === "bluesky") {
      bar.classList.add("sf-toolbar-inline", "sf-toolbar-bsky");
    }
    bar.setAttribute(TOOLBAR_ATTR, "1");
    bar.dataset.editorId = editorId;

    bar.appendChild(createButton("B", "bold"));
    bar.appendChild(createButton("I", "italic"));
    bar.appendChild(createButton("U", "underline"));

    bar.addEventListener("mousedown", (event) => {
      // Keep focus/selection in editor while clicking toolbar.
      event.preventDefault();
    });

    bar.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement)) return;
      const command = target.dataset.command;
      if (!command) return;

      const editor = document.querySelector(`[${EDITOR_ID_ATTR}="${bar.dataset.editorId}"]`);
      if (!(editor instanceof HTMLElement)) return;

      applyFormat(editor, command);
    });

    return bar;
  }

  function findInstagramToolbarHost(editor) {
    let current = editor;
    let depth = 0;

    while (current && depth < 10) {
      const container = current.parentElement;
      if (!container) break;

      const emojiButton = container.querySelector("button._abl-");
      if (emojiButton?.parentElement) {
        const emojiContainer = emojiButton.parentElement;
        return emojiContainer.parentElement || emojiContainer;
      }

      current = container;
      depth += 1;
    }

    return null;
  }

  function findBskyToolbarHost(editor) {
    let current = editor;
    let depth = 0;

    while (current && depth < 10) {
      const container = current.parentElement;
      if (!container) break;

      const mediaBtn = container.querySelector('button[data-testid="openMediaBtn"]');
      if (mediaBtn?.parentElement) {
        return mediaBtn.parentElement;
      }

      const emojiBtn = container.querySelector('button[aria-label="Open emoji picker"]');
      if (emojiBtn?.parentElement) {
        return emojiBtn.parentElement;
      }

      current = container;
      depth += 1;
    }

    return null;
  }

  function applyFormat(editor, command) {
    if (editor.isContentEditable) {
      applyFormatToContentEditable(editor, command);
      return;
    }

    if (!(editor instanceof HTMLTextAreaElement || editor instanceof HTMLInputElement)) return;

    const tokens = {
      bold: ["**", "**"],
      italic: ["*", "*"],
      underline: ["__", "__"]
    };

    const pair = tokens[command];
    if (!pair) return;

    const start = editor.selectionStart ?? 0;
    const end = editor.selectionEnd ?? 0;
    const selected = editor.value.slice(start, end);
    const replacement = `${pair[0]}${selected}${pair[1]}`;

    editor.setRangeText(replacement, start, end, "end");
    editor.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function getSelectionRangeForEditor(editor) {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const liveRange = selection.getRangeAt(0);
    if (
      editor.contains(liveRange.startContainer) &&
      editor.contains(liveRange.endContainer)
    ) {
      return liveRange;
    }
    return null;
  }

  function transformSelectedText(text, command) {
    if (command === "bold") return toUnicodeBold(text);
    if (command === "italic") return toUnicodeItalic(text);
    if (command === "underline") return toUnicodeUnderline(text);
    return text;
  }

  function applyFormatToContentEditable(editor, command) {
    const range = getSelectionRangeForEditor(editor);
    if (!range || range.collapsed) return;

    const selectedText = range.toString();
    if (!selectedText) return;

    const transformed = transformSelectedText(selectedText, command);
    if (transformed === selectedText) return;

    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(range);
    }

    editor.focus();

    const inserted = document.execCommand("insertText", false, transformed);
    if (!inserted) {
      // Fallback for browsers that may return false, while still avoiding full-editor mutation.
      range.deleteContents();
      range.insertNode(document.createTextNode(transformed));
    }

    editor.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function toUnicodeBold(input) {
    return input.replace(/[A-Za-z0-9]/g, (ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d41a + (code - 97));
      if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
      return ch;
    });
  }

  function toUnicodeItalic(input) {
    return input.replace(/[A-Za-z]/g, (ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d434 + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d44e + (code - 97));
      return ch;
    });
  }

  function toUnicodeUnderline(input) {
    return input
      .split("")
      .map((ch) => (ch === "\n" ? ch : `${ch}\u0332`))
      .join("");
  }

  function insertToolbarForEditor(editor) {
    const editorId = ensureEditorId(editor);

    const existing = document.querySelector(
      `[${TOOLBAR_ATTR}="1"][data-editor-id="${editorId}"]`
    );
    if (existing) return;

    const toolbar = createToolbar(editorId);

    if (ACTIVE_SITE.toolbarPlacement === "instagram-actionbar") {
      const host = findInstagramToolbarHost(editor);
      if (!host) return;
      host.insertBefore(toolbar, host.firstChild);
      return;
    }

    if (ACTIVE_SITE.toolbarPlacement === "bsky-actionbar") {
      const host = findBskyToolbarHost(editor);
      if (!host) return;
      host.insertBefore(toolbar, host.firstChild);
      return;
    }

    if (ACTIVE_SITE.toolbarPlacement === "before") {
      editor.parentElement?.insertBefore(toolbar, editor);
    } else {
      editor.parentElement?.appendChild(toolbar);
    }
  }

  function refreshToolbars() {
    getEditors().forEach(insertToolbarForEditor);
  }

  const observer = new MutationObserver(() => {
    refreshToolbars();
  });

  refreshToolbars();

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
