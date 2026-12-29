# VfkDialog / VfkDialogBody（对话框）

参照 Fluent 2 对话框规范，薄封装 `@fluentui/web-components` 的 `<fluent-dialog>` 与 `<fluent-dialog-body>`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-dialog>`、`<fluent-dialog-body>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/dialog`

## Vue 接口

### `VfkDialog`

- **Props**：
  - `modelValue?: boolean`（打开状态，用于 `v-model` 双向绑定，默认 `false`）
  - `type?: 'modal' | 'non-modal' | 'alert'`（默认 `'modal'`）
  - `tone?: 'neutral' | 'danger'`（语义外观，默认 `'neutral'`；`'danger'` 时渲染危险态描边、顶部警示条与标题警示色）
  - `closeOnBackdrop?: boolean`（是否允许点击遮罩关闭；未传入时 `modal` 默认 `true`，`alert` 默认 `false`，`non-modal` 无遮罩始终不触发）
  - `closeOnEscape?: boolean`（是否允许按 `Escape` 关闭；未传入时 `modal` 默认 `true`，`alert` 与 `non-modal` 默认 `false`）
  - `focusKey?: string | number`（打开态内容切换标识；对话框处于打开状态且该值变化时重新聚焦内部 `[autofocus]` 或首个可聚焦元素）
  - `ariaLabel?: string`（对话框的无障碍名称，未传 `ariaLabelledby` 且内部有标题时自动关联 `VfkDialogBody` 的标题）
  - `ariaLabelledby?: string`（外部标题元素的 `id`，优先级高于自动关联）
  - `ariaDescribedby?: string`（外部描述元素的 `id`）
  - `maxWidth?: string`（面板最大宽度，默认沿用官方 `600px`，映射到 `--vfk-dialog-max-width`）
- **Emits**：
  - `update:modelValue: [open: boolean]`
  - `open-change: [open: boolean, event: Event]`（遮罩点击、`Escape`、关闭按钮等非受控关闭同样会触发）
- **Slots**：
  - `default`：对话框内容（放置 `VfkDialogBody`）
- **Expose**：`{ el, show, hide }`
- **模态类型与默认关闭策略**：
  - `modal`：带遮罩，焦点陷阱由原生 `<dialog>` 提供，默认允许点击遮罩与按 `Escape` 关闭；处于栈顶时按 `Escape` 拦截穿透底层自定义弹窗，内部有展开浮层时优先由浮层消费。
  - `non-modal`：无遮罩，不锁背景焦点，面板固定在视口内居中显示（不随页面滚动改变位置）；默认不响应 `Escape`，显式设置 `closeOnEscape` 为 `true` 时支持按 `Escape` 关闭。
  - `alert`：带遮罩，`role="alertdialog"`，默认禁用遮罩点击与 `Escape` 关闭，并拦截 `Escape` 防止穿透外层弹窗；可通过 `closeOnBackdrop` / `closeOnEscape` 独立放开对应关闭方式。

### `VfkDialogBody`

- **Props**：
  - `title?: string`（标题文案，未传 `#title` 插槽时生效）
  - `closable?: boolean`（默认 `true`，在标题右侧渲染内置关闭按钮）
  - `closeLabel?: string`（关闭按钮的无障碍名称，默认 `'关闭'`）
- **Slots**：
  - `title`：标题内容（优先于 `title` 属性，自动生成 `id` 供外层对话框关联 `aria-labelledby`）
  - `title-action`：标题右侧的附加操作（位于关闭按钮之前）
  - `close`：自定义关闭按钮（覆盖内置按钮）
  - `action`：底部操作区（放置按钮，窄容器下纵向排列，`480px` 以上右对齐横排）
  - `default`：正文内容
- **Expose**：`{ el }`

### `VfkDialogHost`

命令式队列弹窗宿主组件。内部默认创建并向后代注入队列控制器，也支持通过 `controller` 显式绑定外部控制器；同一时刻仅渲染队列首项，按先进先出顺序推进。

- **Props**：
  - `controller?: DialogController`（外部控制器，由 `createDialogController()` 或独立 `useDialog()` 创建；未传入时由宿主内部创建并在卸载时清空）
  - `closeLabel?: string`（关闭按钮默认无障碍名称，默认 `'关闭'`）
  - `confirmLabel?: string`（默认确认按钮文案，默认 `'确定'`）
  - `cancelLabel?: string`（默认取消按钮文案，默认 `'取消'`）
- **Slots**：
  - `default`：页面或子树内容（可通过 `useDialog()` 获取当前宿主控制器）
  - `content`：自定义队首弹窗正文，作用域为 `{ item, resolve, dismiss }`；未传入时渲染 `item.message`

### `useDialog()` / `createDialogController()`

- `createDialogController()`：创建独立的 `DialogController` 实例，可传给 `<VfkDialogHost :controller="controller" />` 或在组件外管理队列。
- `useDialog()`：在 `VfkDialogHost` 后代组件中返回注入的 `DialogController`；未命中祖先宿主时返回新建的独立控制器，便于显式绑定。
- **`DialogController` 成员**：
  - `current: ComputedRef<DialogQueueItem | null>`：当前队首条目，队列为空时为 `null`
  - `queue: Readonly<Ref<readonly DialogQueueItem[]>>`：当前完整待处理队列（只读视图）
  - `count: ComputedRef<number>`：当前队列长度
  - `alert(messageOrOptions: string | DialogAlertOptions): Promise<void>`：弹出提示对话框（默认 `type: 'alert'`），确认或关闭后完成
  - `confirm(messageOrOptions: string | DialogConfirmOptions): Promise<boolean>`：弹出确认对话框（默认 `type: 'alert'`），确认返回 `true`，取消或关闭返回 `false`
  - `open<T = string>(options: DialogOpenOptions<T>): Promise<T | undefined>`：弹出自定义按钮对话框（默认 `type: 'modal'`），点击按钮返回对应 `action.value`，取消或关闭返回 `options.dismissValue`
  - `close(id?: string): void`：关闭队首项或指定 `id` 的队列项并按取消结果结束其 Promise
  - `clear(): void`：清空全部队列项并逐个按取消结果结束其 Promise

```vue
<script setup lang="ts">
import { useDialog } from '@yysubs/vue-fluent-kit/dialog'

const dialog = useDialog()

async function removeItem() {
  const ok = await dialog.confirm({
    title: '删除条目',
    message: '删除后无法恢复。',
    tone: 'danger',
    confirmText: '删除',
    cancelText: '取消',
    focusCancel: true,
    closeOnEscape: true,
  })
  if (ok) {
    await dialog.alert('已删除。')
  }
}
</script>
```

## 可访问性与手动验证

- **可访问性**：`modal` 与 `alert` 类型由原生 `<dialog>` 提供焦点陷阱与遮罩，`alert` 自动带 `role="alertdialog"`；`closeOnEscape` 与 `closeOnBackdrop` 可独立控制关闭方式且均阻止事件穿透外层弹窗（内部有展开浮层时优先由浮层消费）。打开态切换 `focusKey` 时自动重新聚焦内部 `[autofocus]` 或首个可聚焦元素；关闭按钮放在官方 `close` 插槽中，点击后由 `fluent-dialog-body` 关闭父级对话框。危险态边框与按钮在 `@media (forced-colors: active)` 下保留高对比度轮廓。
- **手动验证**：预览页覆盖三种 `type`、`tone="danger"`、`closeOnBackdrop` / `closeOnEscape` 组合、内置与自定义关闭按钮、`action` 区按钮、自定义 `maxWidth`、`v-model` 受控开关、`VfkDialogHost` / `useDialog` 命令式队列（`alert` / `confirm` / `open` / 连续入队），以及浅色/深色主题与品牌色切换。
