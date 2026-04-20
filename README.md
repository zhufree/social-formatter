# Social Formatter (Browser Extension)

A minimal browser extension that injects `Bold / Italic / Underline` buttons into editors on:

- `instagram.com`
- `bsky.app`

## Status

Feature-complete for the two supported sites.

- Manifest V3 configured
- Content script + style injection configured
- Toolbar auto-insertion logic configured
- Instagram editor + action bar insertion configured
- Bluesky editor + action bar insertion configured
- Formatting commands wired (`bold`, `italic`, `underline`)

## Project Structure

- `manifest.json`: extension configuration
- `src/content-instagram.js`: Instagram editor detection + toolbar injection
- `src/content-bluesky.js`: Bluesky editor detection + toolbar injection
- `src/content.css`: toolbar/button style

## Load Extension Locally (Chrome / Edge)

1. Open `chrome://extensions` (or `edge://extensions`)
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder: `D:\social-formatter`

## Notes

- `document.execCommand` is used for contenteditable editors (simple and practical for first version).
- For `textarea`/`input`, current fallback wraps selected text with markers (`**`, `*`, `__`).

## 中文说明

See `README.zh.md`.

