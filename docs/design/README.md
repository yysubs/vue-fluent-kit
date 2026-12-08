# Demo UI 改版设计稿

本目录存放从 Stitch 导出的 Vue Fluent Kit Demo 站点改版设计规范、静态 HTML 原型与插画资源，供后续改版 `src/demo/` 参考。本目录不参与库构建，也不会发布到 npm 包中。

## 目录结构

- [`DESIGN.md`](./DESIGN.md)：Fluent 2 Storybook 风格设计规范（原文件 `vue_fluent_kit_design_system.md`），定义浅色/深色色板、字体层级、圆角、间距、三栏文档布局、核心组件样式及设计原则。
- [`prototypes/overview-light.html`](./prototypes/overview-light.html)：浅色主题总览页静态原型（原 `vue_fluent_kit_overview_light/code.html`）。
- [`prototypes/overview-dark.html`](./prototypes/overview-dark.html)：深色主题总览页静态原型（原 `vue_fluent_kit_overview_dark/code.html`）。
- [`assets/`](./assets/)：从原型中提取并去重的本地图片资源，原型 HTML 通过相对路径 `../assets/` 引用。

## 本地预览

直接用浏览器打开 [`prototypes/overview-light.html`](./prototypes/overview-light.html) 或 [`prototypes/overview-dark.html`](./prototypes/overview-dark.html) 即可查看交互原型（支持组件分类筛选、品牌色预设切换与 `/` 快捷键聚焦搜索框）。

> 原型页面依赖 Tailwind CDN 与 Google Fonts（`Inter`、`Cascadia Code`、`Material Symbols Outlined`），预览时需保持联网。

## 图片与资源清单

原型页面用到的全部 5 张设计图均已整理到 `assets/` 目录并通过相对路径引用（`01`–`03` 保留原 `.jpg` 格式，避免无损转格式增大体积；`04`–`05` 从原型内联 Base64 提取并去重为 `.png`）：

| 文件名 | 用途 | 规格 |
| :---- | :---- | :---- |
| [`assets/01-hero-banner-light.jpg`](./assets/01-hero-banner-light.jpg) | 浅色主视觉横幅 | 512×219 JPEG |
| [`assets/02-hero-banner-dark.jpg`](./assets/02-hero-banner-dark.jpg) | 深色主视觉横幅 | 512×219 JPEG |
| [`assets/03-feature-lightweight-vue3.jpg`](./assets/03-feature-lightweight-vue3.jpg) | 「轻量 Vue 3 封装」插画 | 512×512 JPEG |
| [`assets/04-feature-fluent2-tokens.png`](./assets/04-feature-fluent2-tokens.png) | 「Fluent 2 设计令牌」插画 | 1024×1024 PNG |
| [`assets/05-feature-a11y-interop.png`](./assets/05-feature-a11y-interop.png) | 「标准无障碍与互操作」插画 | 1024×1024 PNG |

另外，`DESIGN.md` 中「Component Kit files」一节提到的 `components/*.html` 未包含在本次导出包内，若后续需要单独组件贴纸页可再补充。
