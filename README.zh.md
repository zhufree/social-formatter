# Social Formatter（浏览器扩展）

一个简洁的浏览器扩展，在以下网站的编辑器中注入 `粗体 / 斜体 / 下划线` 按钮：

- `instagram.com`
- `bsky.app`

## 状态

已完成两个站点的功能实现。

- 已配置 Manifest V3
- 已配置内容脚本与样式注入
- 已完成工具条自动插入逻辑
- 已完成 Instagram 编辑器与操作栏插入
- 已完成 Bluesky 编辑器与操作栏插入
- 已接入格式化命令（`bold`、`italic`、`underline`）

## 项目结构

- `manifest.json`：扩展配置
- `src/content-instagram.js`：Instagram 编辑器识别与工具条注入
- `src/content-bluesky.js`：Bluesky 编辑器识别与工具条注入
- `src/content.css`：工具条/按钮样式

## 本地加载扩展（Chrome / Edge）

1. 打开 `chrome://extensions`（或 `edge://extensions`）
2. 开启 **开发者模式**
3. 点击 **加载已解压的扩展程序**
4. 选择此目录：`D:\social-formatter`

## 备注

- 对 contenteditable 使用 `document.execCommand`（简单且适合首版）。
- 对 `textarea`/`input` 的选中文本，会使用标记包裹（`**`、`*`、`__`）。
