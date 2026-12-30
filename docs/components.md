# 组件清单与导出约定

本库基于官方 `@fluentui/web-components` v3（Fluent 2 规范）提供 Vue 3 薄封装组件，样式与变量契约见 [design-tokens.md](./design-tokens.md)。

薄封装保留官方自定义元素（`<fluent-*>`）的原生交互、键盘导航与无障碍实现，聚焦 Vue `v-model` 双向绑定、TypeScript 类型提示、默认属性统一和独立 Design Tokens 主题层。组件命名统一使用 `Vfk*` 前缀，外层 Light DOM 辅助类名统一使用 `vfk-` 前缀，不使用 `<style scoped>`。

## 通用约定

| 项目 | 约定 |
| --- | --- |
| 封装策略 | 底层优先采用 `@fluentui/web-components` 对应元素；Shadow DOM 样式覆盖优先使用 Design Tokens（CSS 变量），其次使用官方公开 `::part()`，禁止通过脚本访问或修改 `shadowRoot`，也禁止依赖未公开内部结构 |
| 目录与导出 | 每组组件独立维护在 `src/components/<name>/`（含组件 `.vue`、`types.ts`、`index.ts`、`.spec.ts` 与 `README.md`），汇总到根入口 `@yysubs/vue-fluent-kit` 并提供子路径按需导出（如 `@yysubs/vue-fluent-kit/button`） |
| 主题切换 | `useTheme()` 默认模式为 `system`（跟随系统）；全局根节点或 `<VfkThemeProvider>` 通过 `data-vfk-theme="light"` / `"dark"` 切换浅色与深色 |
| 基础排版 | 字体使用 `var(--fontFamilyBase)`，正文默认对应 `body1`（`14px` / `20px` / `400`），数字等宽对齐场景启用 `font-variant-numeric: tabular-nums` |
| 焦点环 | 保留官方控件键盘焦点样式，使用 `colorStrokeFocus2` 与 `colorStrokeFocus1`；输入框类控件采用底部品牌色高亮条 |
| 禁用态 | 使用 `colorNeutralBackgroundDisabled`、`colorNeutralForegroundDisabled` 与 `colorNeutralStrokeDisabled`；支持 `disabledFocusable` 的组件保持键盘焦点可达并阻止触发业务事件 |
| 高对比度与动效 | 适配 `@media (forced-colors: active)`、`@media (prefers-reduced-motion: reduce)` 与 `@media (prefers-reduced-transparency: reduce)` |
| 无障碍默认文案 | 内置无障碍文案默认使用简体中文（如对话框与消息条的「关闭」、搜索框的「清除」）；库内不提供自动翻译，其他语言由使用方通过对应 prop（如 `closeLabel`、`dismissLabel`、`clearLabel`）覆盖 |

## 已实现组件

当前共实现 46 组组件，按目录名首字母排序；各组件的详细规格与 API 说明维护在各自目录的 `README.md` 中：

| 组件 | 底层实现 | 子路径导出 | 规格文档 |
| --- | --- | --- | --- |
| `VfkAccordion` / `VfkAccordionItem` | `<fluent-accordion>` / `<fluent-accordion-item>` | `@yysubs/vue-fluent-kit/accordion` | [src/components/accordion/README.md](../src/components/accordion/README.md) |
| `VfkAnchorButton` | `<fluent-anchor-button>` | `@yysubs/vue-fluent-kit/anchor-button` | [src/components/anchor-button/README.md](../src/components/anchor-button/README.md) |
| `VfkAvatar` | `<fluent-avatar>` | `@yysubs/vue-fluent-kit/avatar` | [src/components/avatar/README.md](../src/components/avatar/README.md) |
| `VfkBadge` | `<fluent-badge>` | `@yysubs/vue-fluent-kit/badge` | [src/components/badge/README.md](../src/components/badge/README.md) |
| `VfkButton` / `VfkFabGroup` | `<fluent-button>` / Light DOM（悬浮按钮组） | `@yysubs/vue-fluent-kit/button` | [src/components/button/README.md](../src/components/button/README.md) |
| `VfkCard` / `VfkCardHeader` / `VfkCardPreview` / `VfkCardFooter` | Light DOM（卡片容器） | `@yysubs/vue-fluent-kit/card` | [src/components/card/README.md](../src/components/card/README.md) |
| `VfkCheckbox` | `<fluent-checkbox>` | `@yysubs/vue-fluent-kit/checkbox` | [src/components/checkbox/README.md](../src/components/checkbox/README.md) |
| `VfkCombobox` / `VfkOption` | `<fluent-dropdown type="combobox">` / `<fluent-listbox>` / `<fluent-option>` | `@yysubs/vue-fluent-kit/combobox` | [src/components/combobox/README.md](../src/components/combobox/README.md) |
| `VfkCompoundButton` | `<fluent-compound-button>` | `@yysubs/vue-fluent-kit/compound-button` | [src/components/compound-button/README.md](../src/components/compound-button/README.md) |
| `VfkCounterBadge` | `<fluent-counter-badge>` | `@yysubs/vue-fluent-kit/counter-badge` | [src/components/counter-badge/README.md](../src/components/counter-badge/README.md) |
| `VfkDatePicker` | 基于 `VfkInput` + `VfkPopover` | `@yysubs/vue-fluent-kit/date-picker` | [src/components/date-picker/README.md](../src/components/date-picker/README.md) |
| `VfkDialog` / `VfkDialogBody` / `VfkDialogHost` / `useDialog` | `<fluent-dialog>` / `<fluent-dialog-body>` | `@yysubs/vue-fluent-kit/dialog` | [src/components/dialog/README.md](../src/components/dialog/README.md) |
| `VfkDivider` | `<fluent-divider>` | `@yysubs/vue-fluent-kit/divider` | [src/components/divider/README.md](../src/components/divider/README.md) |
| `VfkDrawer` / `VfkDrawerBody` | `<fluent-drawer>` / `<fluent-drawer-body>` | `@yysubs/vue-fluent-kit/drawer` | [src/components/drawer/README.md](../src/components/drawer/README.md) |
| `VfkEmptyState` | Light DOM（空状态占位） | `@yysubs/vue-fluent-kit/empty-state` | [src/components/empty-state/README.md](../src/components/empty-state/README.md) |
| `VfkField` | `<fluent-field>` | `@yysubs/vue-fluent-kit/field` | [src/components/field/README.md](../src/components/field/README.md) |
| `VfkFileUpload` | Light DOM（原生 `<input type="file">` + 拖放区 / 蒙层） | `@yysubs/vue-fluent-kit/file-upload` | [src/components/file-upload/README.md](../src/components/file-upload/README.md) |
| `VfkImage` | `<fluent-image>` | `@yysubs/vue-fluent-kit/image` | [src/components/image/README.md](../src/components/image/README.md) |
| `VfkInput` | `<fluent-text-input>` | `@yysubs/vue-fluent-kit/input` | [src/components/input/README.md](../src/components/input/README.md) |
| `VfkLabel` | `<fluent-label>` | `@yysubs/vue-fluent-kit/label` | [src/components/label/README.md](../src/components/label/README.md) |
| `VfkLink` | `<fluent-link>` | `@yysubs/vue-fluent-kit/link` | [src/components/link/README.md](../src/components/link/README.md) |
| `VfkMenu` / `VfkMenuList` / `VfkMenuItem` / `VfkMenuButton` / `VfkMenuDivider` | `<fluent-menu>` / `<fluent-menu-list>` / `<fluent-menu-item>` / `<fluent-menu-button>` | `@yysubs/vue-fluent-kit/menu` | [src/components/menu/README.md](../src/components/menu/README.md) |
| `VfkMessageBar` | `<fluent-message-bar>` | `@yysubs/vue-fluent-kit/message-bar` | [src/components/message-bar/README.md](../src/components/message-bar/README.md) |
| `VfkMessageBubble` / `useMessageBubble` | Light DOM（fixed 定位锚点气泡） | `@yysubs/vue-fluent-kit/message-bubble` | [src/components/message-bubble/README.md](../src/components/message-bubble/README.md) |
| `VfkNavDrawer` / `VfkNavItem` | Light DOM（抽屉 + 树形导航 / 自定义内容） | `@yysubs/vue-fluent-kit/nav-drawer` | [src/components/nav-drawer/README.md](../src/components/nav-drawer/README.md) |
| `VfkNavDropdown` / `VfkNavDropdownItem` | Light DOM（基于 `VfkPopover` 的顶栏导航下拉） | `@yysubs/vue-fluent-kit/nav-dropdown` | [src/components/nav-dropdown/README.md](../src/components/nav-dropdown/README.md) |
| `VfkPopover` | Light DOM（fixed 定位浮层） | `@yysubs/vue-fluent-kit/popover` | [src/components/popover/README.md](../src/components/popover/README.md) |
| `VfkProgressBar` | `<fluent-progress-bar>` | `@yysubs/vue-fluent-kit/progress-bar` | [src/components/progress-bar/README.md](../src/components/progress-bar/README.md) |
| `VfkRadioGroup` / `VfkRadio` | `<fluent-radio-group>` / `<fluent-radio>` | `@yysubs/vue-fluent-kit/radio` | [src/components/radio/README.md](../src/components/radio/README.md) |
| `VfkRatingDisplay` | `<fluent-rating-display>` | `@yysubs/vue-fluent-kit/rating-display` | [src/components/rating-display/README.md](../src/components/rating-display/README.md) |
| `VfkSearchBox` | `<fluent-text-input>`（基于 `VfkInput`） | `@yysubs/vue-fluent-kit/search-box` | [src/components/search-box/README.md](../src/components/search-box/README.md) |
| `VfkSelect` / `VfkOption` | `<fluent-dropdown>` / `<fluent-listbox>` / `<fluent-option>` | `@yysubs/vue-fluent-kit/select` | [src/components/select/README.md](../src/components/select/README.md) |
| `VfkSkeleton` / `VfkSkeletonItem` | Light DOM（`role="status"` + 占位块） | `@yysubs/vue-fluent-kit/skeleton` | [src/components/skeleton/README.md](../src/components/skeleton/README.md) |
| `VfkSlider` | `<fluent-slider>` | `@yysubs/vue-fluent-kit/slider` | [src/components/slider/README.md](../src/components/slider/README.md) |
| `VfkSpinButton` | `<fluent-text-input>`（基于 `VfkInput`） | `@yysubs/vue-fluent-kit/spin-button` | [src/components/spin-button/README.md](../src/components/spin-button/README.md) |
| `VfkSpinner` | `<fluent-spinner>` | `@yysubs/vue-fluent-kit/spinner` | [src/components/spinner/README.md](../src/components/spinner/README.md) |
| `VfkSwatchPicker` / `VfkColorSwatch` | Light DOM（`role="radiogroup"` / `role="radio"`） | `@yysubs/vue-fluent-kit/swatch-picker` | [src/components/swatch-picker/README.md](../src/components/swatch-picker/README.md) |
| `VfkSwitch` | `<fluent-switch>` | `@yysubs/vue-fluent-kit/switch` | [src/components/switch/README.md](../src/components/switch/README.md) |
| `VfkTable` | Light DOM（原生 `<table>` 结构） | `@yysubs/vue-fluent-kit/table` | [src/components/table/README.md](../src/components/table/README.md) |
| `VfkTabList` / `VfkTab` | `<fluent-tablist>` / `<fluent-tab>` | `@yysubs/vue-fluent-kit/tabs` | [src/components/tabs/README.md](../src/components/tabs/README.md) |
| `VfkTag` / `VfkInteractionTag` / `VfkTagGroup` | Light DOM（标签 + 可交互标签 + 筛选/分段标签组） | `@yysubs/vue-fluent-kit/tag` | [src/components/tag/README.md](../src/components/tag/README.md) |
| `VfkTextarea` | `<fluent-textarea>` | `@yysubs/vue-fluent-kit/textarea` | [src/components/textarea/README.md](../src/components/textarea/README.md) |
| `VfkToaster` / `VfkToast` / `useToaster` | Light DOM（fixed 容器 + 单条消息） | `@yysubs/vue-fluent-kit/toast` | [src/components/toast/README.md](../src/components/toast/README.md) |
| `VfkToggleButton` | `<fluent-toggle-button>` | `@yysubs/vue-fluent-kit/toggle-button` | [src/components/toggle-button/README.md](../src/components/toggle-button/README.md) |
| `VfkTooltip` | `<fluent-tooltip>` | `@yysubs/vue-fluent-kit/tooltip` | [src/components/tooltip/README.md](../src/components/tooltip/README.md) |
| `VfkTree` / `VfkTreeItem` | `<fluent-tree>` / `<fluent-tree-item>` | `@yysubs/vue-fluent-kit/tree` | [src/components/tree/README.md](../src/components/tree/README.md) |

## 导出入口

通用导出路径如下：

| 导出路径 | 说明 |
| --- | --- |
| `@yysubs/vue-fluent-kit` | 根入口，汇总 `version`、主题控制、`isFluentCustomElement` 与全部已封装组件及类型 |
| `@yysubs/vue-fluent-kit/style.css` | 合并后的 Design Tokens、品牌覆写入口、Acrylic / Mica 材质与外层轻量组件样式 |
| `@yysubs/vue-fluent-kit/theme` | `useTheme`、`setVfkTheme`、`resolveNeutralTokens`、`applyNeutralTokens`、`resetNeutralTokens`、`applyBrandTokens`、`resetBrandTokens`、`resolveRadiusTokens`、`applyRadiusTokens`、`resetRadiusTokens`、`VfkThemeProvider` 及相关类型 |
| `@yysubs/vue-fluent-kit/custom-elements` | `isFluentCustomElement`（供业务项目 Vite `compilerOptions.isCustomElement` 使用） |

各组件的子路径（如 `@yysubs/vue-fluent-kit/button`）见上方「已实现组件」表格的「子路径导出」列，按需导入时仅注册对应组件所需的自定义元素。新增或变更组件出口时，须同步维护 `src/index.ts`、`vite.config.ts` 以及 `package.json` 中的 `exports` 与 `sideEffects`。

## 其他官方组件与项目边界

- **按需补充的官方组件**：`@fluentui/web-components` v3 已提供的自定义元素均已完成封装，后续官方新增元素时按官方规格排入开发。
- **官方 v3 未提供的组件**：`Breadcrumb`（面包屑）、`Toolbar`（工具栏）在 `@fluentui/web-components` v3 中没有对应元素，仅在 React 版本中存在，按需参照 Fluent 2 视觉与无障碍规范以 Light DOM 实现；`Table` 已按 Fluent 2 规范自研，规格见 [src/components/table/README.md](../src/components/table/README.md)。
- **数据可视化图表**：折线图、柱状图等图表组件在官方生态中独立维护（`@fluentui/react-charts`），配色可复用本库的 `colorPalette*` 与 `colorBrand*` 变量，不混入基础组件库。
- **不纳入组件库的应用层职责**：
  - 业务页面视图、应用级顶栏与复杂布局计算、浏览器全屏等业务流程封装；
  - 全局状态管理、前端路由、PWA、业务本地持久化键（如主题存储键名）及媒体/音频等非通用基础能力。
