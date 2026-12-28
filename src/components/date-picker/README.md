# VfkDatePicker（日期选择）

参照 Fluent 2 DatePicker 规范实现的单日选择器。`@fluentui/web-components` v3 未提供对应自定义元素，组件基于 `VfkInput` 与 `VfkPopover` 组合构建，并复用库内 Fluent 2 Design Tokens。通用约定见 [components.md](../../../docs/components.md)，变量契约见 [design-tokens.md](../../../docs/design-tokens.md)。

- **实现方式**：`VfkInput`（`<fluent-text-input>`）触发输入 + `VfkPopover`（`role="dialog"`）日历浮层，全部日期计算使用本地年/月/日整数算法，避免 UTC 时区跨天偏移
- **导出入口**：根入口 `@yysubs/vue-fluent-kit` / 子路径 `@yysubs/vue-fluent-kit/date-picker`

## 日期格式与校验

- **值格式**：仅接受标准 `'YYYY-MM-DD'` 字符串或空字符串 `''`。
- **严格校验**：使用本地整数规则判定闰年与每月真实天数（接受 `'2024-02-29'`，拒绝 `'2026-02-29'`、`'2026-02-30'`、`'2026-13-01'` 等非法日期），不调用 `new Date('YYYY-MM-DD')`。
- **手动输入**：用户在输入框内键入内容时不会中断编辑；失焦或非输入法组合态按 `Enter` 时执行格式与 `[min, max]` 范围校验：
  - 合法且在范围内：格式化并提交（触发 `update:modelValue` 与 `change`），同时同步日历面板视图月份。
  - 空字符串：清空当前值（原值非空时触发 `update:modelValue` 与 `change`）。
  - 非法或超出 `[min, max]` 范围：恢复为上次有效值，不触发提交事件。
- **范围限制**：传入有效的 `min` / `max` 后，超出区间的日期格标记为 `aria-disabled="true"` 且禁止点击或按 `Enter` / `Space` 选中；若当天超出 `[min, max]`，底部「今天」按钮同步禁用。

## 日历面板与交互

- **头部导航**：提供上一年、上个月、下个月、下一年四个常驻按钮与当前年月标题（默认 `${year} 年 ${month} 月`，可通过 `formatMonthTitle` 自定义）。
- **日期网格**：固定渲染 6×7 共 42 个日期格，使用稳定索引避免翻月/翻年时销毁重建节点导致 `VfkPopover` 外部点击判定误关闭。清晰区分非本月日期、今日、选中态与禁用态。
- **每周起始日**：`firstDayOfWeek` 默认为 `1`（周一为首列），设为 `0` 时以周日为首列；星期表头根据 `weekdayLabels` 自动旋转。
- **快捷操作**：底部常驻「今天」快捷按钮；当 `clearable` 为 `true`、存在值且未处于禁用或只读状态时，输入框后缀显示清除按钮。
- **禁用与只读**：`disabled` 或 `readonly` 为 `true` 时阻止打开日历、清空与修改日期；已打开的面板在切换为禁用或只读时自动关闭。

## 键盘导航

- **输入框内**：
  - `ArrowDown`（支持直接按下或配合 `Alt`）：打开日历面板并聚焦当前活动日期格。
  - `Enter`（非输入法组合态）：校验并提交当前输入值。
  - `Escape`：当面板打开时阻止冒泡、关闭面板并归还焦点至输入框。
- **日历面板内**：
  - `Escape`：阻止冒泡、关闭面板并归还焦点至输入框。
- **任意焦点（含外部焦点点击日历图标展开后）**：面板展开时按非输入法组合态 `Escape` 均关闭面板、归还焦点至输入框并阻止穿透外层弹窗；面板关闭态正常放行。
- **日期网格内**：
  - `ArrowLeft` / `ArrowRight`：向前或向后移动 1 天。
  - `ArrowUp` / `ArrowDown`：向前或向后移动 7 天。
  - `Home` / `End`：移动至本周首日或末日。
  - `PageUp` / `PageDown`：向前或向后切换 1 个月；配合 `Shift` 切换 1 年。
  - `Enter` / `Space`：选中当前活动日期（非禁用态）、关闭面板并归还焦点至输入框。

跨月或跨年移动时，面板自动翻页并聚焦到目标日期格；方向键可聚焦超出 `[min, max]` 的禁用日期以供读屏播报，但禁止确认选中。

## Vue 接口

### `VfkDatePicker`

- **Props**：
  - `modelValue?: string`（选中日期，`'YYYY-MM-DD'` 或 `''`；用于 `v-model` 双向绑定，不传时为非受控）
  - `min?: string`（最小可选日期，`'YYYY-MM-DD'`）
  - `max?: string`（最大可选日期，`'YYYY-MM-DD'`）
  - `appearance?: InputAppearance`（输入框视觉外观，默认 `'outline'`，复用 `VfkInput`）
  - `size?: InputSize`（控件尺寸，默认 `'medium'`，复用 `VfkInput`）
  - `placeholder?: string`（占位提示文字，默认 `'YYYY-MM-DD'`）
  - `disabled?: boolean`（是否禁用，默认 `false`）
  - `readonly?: boolean`（是否只读，默认 `false`）
  - `required?: boolean`（是否必填，默认 `false`）
  - `invalid?: boolean`（是否处于校验错误状态，透传给内部 `VfkInput`，默认 `false`）
  - `clearable?: boolean`（是否显示清除按钮，默认 `false`）
  - `firstDayOfWeek?: 0 | 1`（每周起始日，`0` 为周日、`1` 为周一，默认 `1`）
  - `name?: string`（表单字段名）
  - `openCalendarLabel?: string`（日历触发按钮无障碍名称，默认 `'打开日历'`）
  - `clearLabel?: string`（清除按钮无障碍名称，默认 `'清除日期'`）
  - `todayLabel?: string`（「今天」按钮文案，默认 `'今天'`）
  - `prevMonthLabel?: string`（上个月按钮无障碍名称，默认 `'上个月'`）
  - `nextMonthLabel?: string`（下个月按钮无障碍名称，默认 `'下个月'`）
  - `prevYearLabel?: string`（上一年按钮无障碍名称，默认 `'上一年'`）
  - `nextYearLabel?: string`（下一年按钮无障碍名称，默认 `'下一年'`）
  - `weekdayLabels?: readonly [string, string, string, string, string, string, string]`（星期表头文案，按周日到周六顺序，默认 `['日', '一', '二', '三', '四', '五', '六']`）
  - `formatMonthTitle?: (year: number, month: number) => string`（年月标题格式化函数，默认 `(year, month) => \`${year} 年 ${month} 月\``）
- **Emits**：
  - `update:modelValue: [value: string]`
  - `change: [value: string, event: Event]`
  - `open-change: [open: boolean]`
- **Expose**：`{ el, inputRef, focus, blur, open, close, clear }`

## 样式与无障碍

- **无障碍**：日历浮层具备 `role="dialog"` 与关联年月标题的 `aria-labelledby`；标题使用 `aria-live="polite"`；网格使用 `role="grid"`、`role="row"`、`role="columnheader"` 与 `role="gridcell"`，并正确维护 `aria-selected`、`aria-disabled` 与 `aria-current="date"`。内置无障碍文案默认简体中文，均支持通过对应 prop 覆写。
- **样式**：外层类统一使用 `vfk-date-picker` 前缀，内部 `.vfk-popover__trigger` 与 `.vfk-date-picker__input` 自动撑满外层容器宽度并支持 `min-width: 0` 收缩；样式全部使用 Fluent 2 Design Tokens 与 `--borderRadius*` 圆角令牌；日期与年月数字启用 `font-variant-numeric: tabular-nums`，并适配 `forced-colors` 与 `prefers-reduced-motion`。
- **手动验证**：预览页需覆盖基础选择、手动输入与非法值回退、闰年日期、`min` / `max` 范围限制、跨年翻页、「今天」与清除按钮、`firstDayOfWeek` 切换、键盘导航、错误态、禁用/只读态、自定义文案与浅色/深色主题。
