# VfkCombobox（可输入下拉框）

参照 Fluent 2 Combobox 规范，薄封装 `@fluentui/web-components` 的 `<fluent-dropdown>`（`type="combobox"`）、`<fluent-listbox>` 与 `<fluent-option>`，复用了 `VfkOption`。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **底层自定义元素**：`<fluent-dropdown type="combobox">`、`<fluent-listbox>`、`<fluent-option>`
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/combobox`（同时再导出 `VfkOption`）

## 外观与尺寸

- **外观（`appearance`）**：
  - `outline`（默认）：对应 `<fluent-dropdown>` 未传 `appearance` 时的默认描边外观。
  - `transparent`：透明背景底边样式。
  - `filled-darker`：较深中性填充背景（`colorNeutralBackground3`）。
  - `filled-lighter`：浅中性填充背景（`colorNeutralBackground1`）。
- **尺寸（`size`）**：`small`、`medium`（默认）、`large`。

## 输入过滤与自定义文本

- **前缀过滤（`filter`）**：默认开启（`true`），输入文本时按选项文本前缀实时过滤可见项（忽略大小写与重音），并保持方向键导航只落在可见选项上；列表收起后自动恢复全部选项。设为 `false` 时保留全部选项，方便使用方结合 `@input` 实现自定义过滤。
- **自由输入（`freeform`）**：默认关闭（`false`），输入不匹配文本时收起或失焦后恢复当前选中项。设为 `true` 时会在列表首位渲染自由输入选项（可通过 `#freeform` 插槽定制前缀文案），允许提交不在预设列表中的文本；即使输入内容与某个选项前缀冲突但未完全匹配，失焦后仍会保留自由输入文本，并在初始挂载及底层 `listbox` / `input[slot="control"]` 异步挂接就绪后自动回填初始值（同步选中值时会等待底层 `listbox` 与 `control` 均就绪后再调用 `selectOption`，避免挂载阶段触发异常）。开启过滤时，提交新值（回车、`Tab`、点击选项或失焦）前会先清除被过滤隐藏选项的选中态，避免与新值发生拼接。

### 自定义子串包含过滤示例

将 `:filter="false"` 与 `@input` 结合，可按子串包含规则过滤选项：

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { VfkCombobox, VfkOption } from '@yysubs/vue-fluent-kit/combobox'

const allItems = ['Vue 3', 'Vite', 'Vitest', 'React', 'Svelte']
const value = ref('')
const query = ref('')

const filteredItems = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  if (!keyword) {
    return allItems
  }
  return allItems.filter((item) => item.toLowerCase().includes(keyword))
})
</script>

<template>
  <VfkCombobox
    v-model="value"
    :filter="false"
    placeholder="输入关键词包含匹配"
    @input="(text) => (query = text)"
  >
    <VfkOption v-for="item in filteredItems" :key="item" :value="item">
      {{ item }}
    </VfkOption>
  </VfkCombobox>
</template>
```

## 键盘与输入法行为

- **中文输入法组合输入保护**：处于输入法组合态时，在输入框内按下 `Enter`、`Escape`、`ArrowDown` 或 `ArrowUp` 仅阻止事件冒泡，不阻止原生默认行为，保证候选词正常上屏且不会误触发下拉选中、收起或导航。
- **空值回车不误选**：输入框为空且用户未先按 `ArrowDown` / `ArrowUp` 导航列表时，按 `Enter` 不会误选首项（若当前存在选中值则清空并派发 `update:modelValue` 与 `change`）；先按方向键导航后再按 `Enter` 则正常选中目标项。
- **浮层嵌套 `Escape` 行为**：列表展开态按非输入法组合态 `Escape` 会收起列表并调用 `preventDefault()` 与 `stopPropagation()` 阻止穿透外层弹窗；列表关闭态正常放行。

## Vue 接口

### `VfkCombobox`

- **Props**：
  - `modelValue?: string`（受控值，用于 `v-model` 双向绑定；开启 `freeform` 时可以是自定义输入文本）
  - `appearance?: 'outline' | 'transparent' | 'filled-darker' | 'filled-lighter'`（默认 `'outline'`）
  - `size?: 'small' | 'medium' | 'large'`（默认 `'medium'`）
  - `placeholder?: string`
  - `disabled?: boolean`（默认 `false`）
  - `required?: boolean`（默认 `false`）
  - `name?: string`
  - `filter?: boolean`（默认 `true`，是否按输入前缀过滤选项）
  - `freeform?: boolean`（默认 `false`，是否允许自由输入）
- **Emits**：
  - `update:modelValue: [value: string]`
  - `change: [value: string, event: Event]`
  - `input: [query: string, event: Event]`
- **Slots**：
  - `default`：放置 `VfkOption` 列表（内部自动包裹在 `<fluent-listbox>` 中）
  - `indicator`：自定义右侧展开箭头图标（映射到 `slot="indicator"`）
  - `freeform`：`freeform` 模式下自定义选项中输入文本前的提示文案
- **Expose**：`{ el, focus, blur }`

## 样式与浮层互斥

- **聚焦样式收敛**：移除官方 `<fluent-dropdown>` 在 `:focus-within` 下与底部品牌聚焦线重叠的冗余外圈粗聚焦框（保留下拉选项键盘导航的 `active` 轮廓与 `@media (forced-colors: active)` 高对比度聚焦指示），与 `VfkInput` 视觉保持一致。
- **顶层浮层互斥**：展开时自动关闭非祖先的已打开 `VfkPopover` 以及其他下拉浮层；嵌套在 `VfkPopover` 内部的可输入下拉框不会误关祖先浮层。

## 可访问性与手动验证

- **可访问性**：保留官方 ARIA `combobox` / `listbox` / `option` 角色、上下方向键切换活动项、`Enter` 选中、`Escape` 收起与点击外部收起行为。
- **手动验证**：预览页覆盖四种外观、三种尺寸、输入过滤、`freeform` 自定义输入、带描述与图标的选项、禁用项、整体禁用与受控 `v-model`，并检查浅色/深色主题、品牌色切换与键盘操作。
