# Social Formatter (Browser Extension)

A minimal browser extension scaffold that injects `Bold / Italic / Underline` buttons into editors on:

- `instagram.com`
- `bsky.app`

## Current Status

This is a framework-first version.

- Manifest V3 configured
- Content script + style injection configured
- Toolbar auto-insertion logic configured
- Instagram editor + action bar insertion configured from provided DOM
- Bluesky selectors still placeholder pending real DOM capture
- Formatting commands wired (`bold`, `italic`, `underline`)

After you provide Bluesky real editor HTML/selectors, we will harden Bluesky placement.

## Project Structure

- `manifest.json`: extension configuration
- `src/content.js`: site detection, editor detection, toolbar injection, format actions
- `src/content.css`: toolbar/button style

## Load Extension Locally (Chrome / Edge)

1. Open `chrome://extensions` (or `edge://extensions`)
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder: `D:\social-formatter`

## How to Provide Editor HTML (What I Need From You)

Please do this once for Instagram and once for Bluesky:

1. Open the page with the text editor you want to support
2. Press `F12` to open DevTools
3. Use the element picker (mouse icon) and click inside the editor input area
4. In the Elements panel, right-click the highlighted editor node
5. Click **Copy -> Copy outerHTML**
6. Also copy **2-3 parent nodes** (outerHTML) above it in the DOM tree
7. Send all copied HTML snippets to me

Also send these context details:

- Exact page URL (or route) where you copied it
- What editor type it is (post, comment, DM, etc.)
- Whether selected text can already be bold/italic/underline natively

## Optional Faster Method (Console)

In DevTools Console, with cursor inside editor, run:

```js
(() => {
  const el = document.activeElement;
  if (!el) return 'No active element';
  const nodes = [];
  let cur = el;
  for (let i = 0; i < 4 && cur; i += 1) {
    nodes.push(cur.outerHTML || cur.tagName);
    cur = cur.parentElement;
  }
  return nodes.join('\n\n----- PARENT -----\n\n');
})();
```

Then paste the output to me.

## Notes

- `document.execCommand` is used for contenteditable editors (simple and practical for first version).
- For `textarea`/`input`, current fallback wraps selected text with markers (`**`, `*`, `__`).
- Final behavior per site will be tuned after real DOM is provided.
