# VfkFileUpload（文件上传）

参照 Fluent 2 视觉与交互规范实现的文件选择与拖放上传组件。`@fluentui/web-components` v3 未提供对应自定义元素，组件基于 Light DOM 与原生 `<input type="file">` 封装，默认按钮形态复用 `VfkButton`，样式全部使用库内 Fluent 2 Design Tokens。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：Light DOM（隐藏 `<input type="file">` + `dropzone` / `button` / `overlay` 三种形态）
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/file-upload`

## 三种形态（`variant`）

- **`dropzone`（默认）**：独立虚线框拖放区，点击空白区域或聚焦后按 `Enter` / `Space` 打开系统文件选择框；点击内部自定义插槽中的原生交互控件（`button`、`a`、`input`、`select`、`textarea`）、库内交互自定义元素（如 `fluent-button`、`fluent-link`、`fluent-checkbox`、`fluent-switch` 等）及带 `role="button"` / `role="link"` 等角色的元素不会重复触发外层 `open()`。
- **`button`**：轻量按钮触发形态，未传默认插槽时渲染带前置上传图标的 `VfkButton`；传入 `#default` 插槽时可通过 `{ open, isDragging, disabled }` 自定义触发器。
- **`overlay`**：整卡拖放蒙层容器，包裹任意业务卡片或区域；仅在拖入文件时覆盖显示半透明品牌浅底虚线蒙层（`pointer-events: none`），适合本地备份与快照导入场景。

## Vue 接口

- **Props**：
  - `variant?: 'dropzone' | 'button' | 'overlay'`（默认 `'dropzone'`）
  - `accept?: string`（允许的文件类型，支持扩展名如 `.json`、通配符 `*` / `*/*`、通配 MIME 如 `image/*` 或精确 MIME 如 `application/json`，匹配时忽略 MIME 参数如 `;charset=utf-8`，逗号分隔）
  - `multiple?: boolean`（是否允许多选，默认 `false`）
  - `disabled?: boolean`（是否禁用，默认 `false`）
  - `maxSize?: number`（单文件体积上限，单位字节；非有限或非正值忽略）
  - `maxFiles?: number`（单次选择数量上限，仅正整数生效；`multiple` 为 `false` 时固定为 `1`）
  - `name?: string`（隐藏 `<input type="file">` 的表单字段名）
  - `label?: string`（`dropzone` 形态主提示文案，默认 `'点击或拖放文件到此处'`）
  - `description?: string`（`dropzone` 形态辅助说明文案）
  - `buttonLabel?: string`（`button` 形态默认按钮文案，默认 `'选择文件'`）
  - `dragOverlayLabel?: string`（`overlay` 形态拖入蒙层文案，默认 `'释放以上传文件'`）
  - `ariaLabel?: string`（无障碍名称，仅在显式传入时绑定到 `dropzone` 根元素或默认 `button` 的 `aria-label`）
- **Emits**：
  - `select: [files: File[], event: Event]`（存在通过校验的文件时触发）
  - `reject: [rejected: FileUploadRejectedItem[], event: Event]`（存在被拒绝文件时触发，项结构为 `{ file: File; reason: 'accept' | 'max-size' | 'max-files' }`）
  - `drag-change: [dragging: boolean]`（拖入状态实际切换时触发）
- **Slots**：
  - `default`：作用域 `{ open, isDragging, disabled }`；三种形态均可自定义主体内容
  - `overlay`：作用域 `{ isDragging }`；仅 `overlay` 形态拖入文件时替换默认蒙层内容
- **Expose**：`{ el, inputEl, open, reset }`
  - `open()`：非禁用态下触发隐藏 `<input type="file">` 的 `click()`
  - `reset()`：清空隐藏 `<input type="file">` 的 `value`

## 校验与交互规则

- **校验顺序**：依次校验 `accept` → `maxSize` → `maxFiles`；同一批文件中部分合法、部分非法时，同时派发 `select`（合法文件）与 `reject`（被拒文件及原因）。
- **重复选择同一文件**：每次原生 `change` 读取完 `files` 后立即清空 `input.value = ''`，保证用户可连续选择同名文件。
- **嵌套拖放防闪烁**：内部维护 `dragDepth` 计数，仅在 `dataTransfer.types` 包含 `'Files'`（无 `types` 时回退检查 `files.length`）时进入拖入态，避免子元素进出闪烁及普通文本拖拽误触发蒙层；禁用态下拖放文件悬停仍阻止默认打开行为并设 `dropEffect = 'none'`；`drop`、切换 `disabled` / `variant` 或拖出组件/视口（`relatedTarget` 位于组件外或为 `null`）时自动归零并收起蒙层。

## 可访问性与手动验证

- **可访问性**：隐藏 `<input type="file">` 采用无障碍隐藏写法并设 `tabindex="-1"` 与 `aria-hidden="true"`；`dropzone` 提供 `role="button"`、键盘 `Enter` / `Space` 激活、`:focus-visible` 焦点环与 `aria-disabled`；仅在显式传入 `ariaLabel` 时绑定 `aria-label`，未传时由可见的 `label` / `description` 或自定义插槽文本自然提供可访问名称；样式适配 `@media (prefers-reduced-motion: reduce)` 与 `@media (forced-colors: active)`。内置文案默认简体中文，均支持通过对应 prop 覆写。
- **手动验证**：预览页覆盖 `dropzone`、`button`、`overlay` 三种形态、`accept` / `maxSize` / `maxFiles` 校验与 `reject` 反馈、多选与单选、禁用态、重复选择同名文件以及浅色/深色主题与品牌色切换。
