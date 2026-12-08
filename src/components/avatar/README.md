# VfkAvatar（头像）

参照 Fluent 2 Avatar 规范，薄封装 `@fluentui/web-components` 的 `<fluent-avatar>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-avatar>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/avatar`

## Vue 接口

### `VfkAvatar`

- **Props**：
  - `name?: string`（姓名：拉丁字母姓名由官方截取首字母；中日韩姓名官方不处理，本组件会取名称里第一个中日韩字符作为首字母）
  - `initials?: string`（自定义首字母，优先于 `name` 的自动生成）
  - `src?: string`（图片地址，内部渲染为默认插槽里的 `<img>`；传入默认插槽内容时以插槽为准）
  - `alt?: string`（图片替代文字，默认取 `name`）
  - `size?: 16 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 56 | 64 | 72 | 96 | 120 | 128`（默认沿用官方 `32`；`16` 及以下只取首字母）
  - `color?: 'neutral' | 'brand' | 'colorful' | AvatarNamedColor`（默认 `'neutral'`；`colorful` 会按名字哈希取色）
  - `colorId?: AvatarNamedColor`（配合 `color="colorful"` 固定具体配色）
  - `active?: 'active' | 'inactive'`（在线状态指示）
  - `shape?: 'circular' | 'square'`（默认 `'circular'`）
  - `appearance?: 'ring' | 'shadow' | 'ring-shadow'`（仅在 `active` 时生效的描边样式）
- **Slots**：
  - `default`：自定义内容（图片、图标或文字，覆盖 `src` 与首字母）
  - `badge`：右下角状态角标（如 `VfkCounterBadge` 或 `VfkBadge`）
- **Expose**：`{ el }`

## 可访问性与手动验证

- **可访问性**：官方宿主内部通过 `ElementInternals` 挂有 `role="img"`，图片头像带 `alt` 替代文字；纯首字母头像需要独立无障碍名称时可由调用方在宿主上补充 `aria-label`。
- **手动验证**：预览页覆盖图片 / 自动首字母 / 自定义首字母、`colorful` 哈希配色与 `colorId` 固定配色、全部尺寸档位、`active` 与三种 `appearance`、两种 `shape`、`badge` 角标，以及浅色/深色主题与品牌色切换。
