# Design Tokens 与主题样式契约

本库的 Design Tokens 遵循 Fluent 2 官方规范，来源为 `@fluentui/tokens`（当前运行时依赖 `1.0.0-alpha.25`）。基础主题变量由 `webLightTheme` 与 `webDarkTheme` 生成，共计 459 项（其中 315 项随浅色/深色主题变化，144 项在两套主题中取值相同），另含 8 项 `zIndex*` 层级变量。

所有官方 Token 以 CSS 自定义属性形式输出，变量名为官方名称前加 `--`，不附加库前缀；本库新增的品牌覆写入口与材质表面变量统一使用 `--vfkBrand*` 与 `--vfkSurface*` 前缀，外层 Light DOM 辅助类名统一使用 `vfk-` 前缀。CSS 自定义属性可自然穿透 `@fluentui/web-components` 的 Shadow DOM，在任意作用域覆写变量都会同步生效于其内部的 Fluent 2 组件。

## 样式四层结构与构建产物

`src/styles/index.css` 按以下四层顺序组织，库构建时由 `scripts/copy-style.mjs` 合并输出至 `dist/style.css`（对应导入路径 `@yysubs/vue-fluent-kit/style.css`）：

1. `src/styles/tokens.css`：Fluent 2 浅色/深色 459 项官方变量与 8 项 `zIndex*` 层级变量（由 `@fluentui/tokens` 生成，不手工修改）。
2. `src/styles/brand.css`：品牌字体与圆角覆写入口（`--vfkBrandFontFamily`、`--vfkBrandRadiusMedium`）。
3. `src/styles/surfaces.css`：Acrylic（亚克力）与 Mica（云母）材质变量及工具类。
4. `src/styles/components.css`：薄封装组件的外层 Light DOM 轻量布局样式，样式作用于宿主与插槽内容；仅在隐藏官方内部指示器等场景使用官方公开 `::part()`，不通过脚本修改 `shadowRoot`。

## 分类与命名规则

Design Tokens 按职责分为四类：

- **全局 Token**：圆角、间距、字号、行高、字重、字体族、描边宽度、动效时长、缓动曲线与阴影。名称表示刻度或用途，如 `borderRadiusMedium`、`spacingHorizontalM`、`fontSizeBase300`、`durationNormal`。
- **语义颜色 Token**：`colorNeutral*`、`colorBrand*`、`colorCompoundBrand*`、`colorStatus*`、`colorPalette*`。名称由「类别 + 用途 + 层级 + 状态」组成，如 `colorNeutralBackground2Hover`、`colorBrandBackgroundPressed`、`colorStatusDangerBorder1`。
- **层级 Token**：`zIndex*`，以带默认值的变量引用方式提供，不随明暗主题变化。
- **库扩展 Token**：`--vfkBrand*` 与 `--vfkSurface*`，用于品牌入口和 Acrylic / Mica 材质定制。

颜色 Token 遵循统一的层级与状态后缀：

- `Foreground 1–5`、`Background 1–8`、`Stroke 1–4`：数字越大表示视觉强调越弱或背景层级越靠后，具体含义以官方定义为准。
- 状态后缀：`Hover`、`Pressed`、`Selected`、`Disabled`、`Inverted`、`OnBrand`、`Static`、`Alpha`、`Active`。
- 状态色 `Success`、`Warning`、`Danger` 均提供 `Background1–3`、`Foreground1–3`、`ForegroundInverted`、`Border1/2/Active`；`Danger` 实心背景另含 `Background3Hover` 与 `Background3Pressed`。
- 调色板 Token（`colorPalette*`）涵盖 35 组固定色相的深浅色阶，用于头像、标签、图表等需要稳定色相的场景，不承载状态语义。

## 主题切换与运行时控制

`src/styles/tokens.css` 声明级联层顺序 `@layer vfk-tokens, vfk-neutral, vfk-brand, vfk-radius, vfk-neutral-scope, vfk-brand-scope, vfk-radius-scope;`，并将静态生成的浅色与深色两套主题变量及层级变量整体包裹在 `@layer vfk-tokens` 中，通过 `data-vfk-theme` 属性切换：

```css
@layer vfk-tokens, vfk-neutral, vfk-brand, vfk-radius, vfk-neutral-scope, vfk-brand-scope, vfk-radius-scope;

@layer vfk-tokens {
  :root,
  [data-vfk-theme='light'] {
    color-scheme: light;
    /* webLightTheme 随明暗变化的 315 项变量 */
  }

  [data-vfk-theme='dark'] {
    color-scheme: dark;
    /* webDarkTheme 随明暗变化的 315 项变量 */
  }
}
```

纯样式引入时默认为浅色主题。在 `html` 或任意容器节点设置 `data-vfk-theme="dark"` 即可切换为深色；该属性支持向下继承与局部嵌套（深色区域内再设置 `data-vfk-theme="light"` 可切回浅色）。

运行时主题、中性色板、品牌色与圆角控制由 `src/theme/` 提供（支持从 `@yysubs/vue-fluent-kit` 或 `@yysubs/vue-fluent-kit/theme` 导入）：

- `useTheme()`：全局响应式主题控制器，默认模式为 `'system'`（跟随系统配色），支持 `'light' | 'dark' | 'system'` 切换，自动监听系统配色变化并同步到 `document.documentElement`；同时返回 `activeNeutral`、`applyNeutralTokens`、`resetNeutralTokens`、`activeBrand`、`applyBrandTokens`、`resetBrandTokens` 以及 `activeRadius`、`applyRadiusTokens`、`resetRadiusTokens`。
- `setVfkTheme(next, target?)`：将浅色或深色主题属性写入全局根节点或指定 DOM 节点。
- `VfkThemeProvider`：局部主题、中性色板、品牌色与圆角容器组件，支持 `theme`（`'light' | 'dark'`）、`neutral`（`NeutralTokensConfig`）、`brand`（`BrandVariants`）、`radius`（`RadiusConfig`）与 `as`（默认 `'div'`）；未传入 `neutral` 时不创建局部中性作用域，通过容器上的 `data-vfk-theme` 属性自动匹配并沿用全局中性色层（`@layer vfk-neutral`）；传入 `neutral` 时通过 `data-vfk-neutral-scope` 属性在局部作用域层（`@layer vfk-neutral-scope`）按容器明暗覆盖有效的中性变量；未传入 `brand` 时不创建局部品牌作用域，通过容器上的 `data-vfk-theme` 属性自动匹配并沿用全局品牌色层（`@layer vfk-brand`）；传入 `brand` 时通过 `data-vfk-brand-scope` 属性在局部作用域层（`@layer vfk-brand-scope`）按容器明暗覆盖对应品牌色阶；未传入 `radius` 时沿用全局圆角层（`@layer vfk-radius`）；传入 `radius`（含 `0`）时通过 `data-vfk-radius-scope` 属性在局部圆角层（`@layer vfk-radius-scope`）覆写 11 档圆角变量。中性色板、品牌与圆角各自独立管理，组件卸载或移除对应 prop 时完整清理。
- `resolveNeutralTokens(config, resolved?)` / `applyNeutralTokens(tokens, resolved?, target?)` / `resetNeutralTokens(target?)`：面向 Fluent 2 中性表面、前景、描边、弱背景、透明背景、遮罩与焦点环变量（`colorNeutral*`、`colorSubtle*`、`colorTransparent*`、`colorBackgroundOverlay`、`colorScrollbarOverlay`、`colorStrokeFocus1`、`colorStrokeFocus2`，排除名称含 `Brand` 的品牌联动键，确保与 `applyBrandTokens` 严格互斥），支持扁平单表（`NeutralTokenOverrides`）或分明暗双表（`NeutralThemeOverrides`），通过独立 `<style>` 节点与 `@layer vfk-neutral` / `@layer vfk-neutral-scope` 生效，不写入行内样式，与 `brand` 和 `radius` 互不干扰：
  - `resolveNeutralTokens(config, resolved?)`：按目标主题解析并过滤非法键名、含 `Brand` 键与空白值，不修改 DOM。
  - 全局路径（未传 `target` 或 `target === document.documentElement`）：维护 `<style data-vfk-neutral-tokens="global">` 节点（始终插入在 `style[data-vfk-neutral-tokens="scoped"]` 之前），在 `@layer vfk-neutral` 中按需输出 `:root`、`[data-vfk-theme='light']` 与 `[data-vfk-theme='dark']` 规则；仅省略 `target` 时记录 `activeNeutral`；若解析结果全为空，则移除全局 `<style>` 节点并（仅省略 `target` 时）清空 `activeNeutral`；调用 `resetNeutralTokens()` 时移除该节点并清空 `activeNeutral`。
  - 局部路径（传入非根 `target`）：按 `resolved` 解析有效条目；结果为空时调用 `resetNeutralTokens(target)` 清理残留；非空时为目标元素分配 `data-vfk-neutral-scope` 属性，并在单例 `<style data-vfk-neutral-tokens="scoped">` 的 `@layer vfk-neutral-scope` 中输出对应规则；调用 `resetNeutralTokens(target)` 时移除该属性与对应条目，无残留局部作用域时移除 `<style>` 节点。
  - 优先级与差异化定制：整体级联顺序为 `@layer vfk-tokens < @layer vfk-neutral < @layer vfk-brand < @layer vfk-radius < @layer vfk-neutral-scope < @layer vfk-brand-scope < @layer vfk-radius-scope < 消费方未分层 CSS`，消费方未分层 CSS 可直接覆写。若个别控件对同一中性 Token 需要差异化取值，由消费方通过局部 CSS 或 `<VfkThemeProvider :neutral="...">` 作用域承担，库内不按 `<fluent-*>` 标签名硬编码分流。
- `applyBrandTokens(brand, resolved?, target?)` / `resetBrandTokens(target?)`：调用 `@fluentui/tokens` 的 `createLightTheme(brand)` / `createDarkTheme(brand)` 生成整套名称含 `Brand` 的品牌色变量，通过向 `document.head` 注入或更新 `<style>` 节点及 CSS 级联层 `@layer vfk-tokens, vfk-neutral, vfk-brand, vfk-radius, vfk-neutral-scope, vfk-brand-scope, vfk-radius-scope` 生效，不向目标节点或 `document.documentElement` 写入行内样式：
  - 全局路径（未传 `target` 或 `target === document.documentElement`）：维护 `<style data-vfk-brand-tokens="global">` 节点（始终插入在局部作用域样式节点之前），在 `@layer vfk-brand` 中输出 `:root`、`[data-vfk-theme='light']` 与 `[data-vfk-theme='dark']` 三套规则（其中 `:root` 随 `resolved` 或当前 `resolvedTheme` 同步）。由于级联顺序为 `@layer vfk-tokens < @layer vfk-neutral < @layer vfk-brand < @layer vfk-radius < @layer vfk-neutral-scope < @layer vfk-brand-scope < @layer vfk-radius-scope < 消费方未分层 CSS`，消费方未分层样式（含 `[data-vfk-theme='dark']`）可直接覆写中性色、品牌色与圆角变量；调用 `resetBrandTokens()` 时移除该 `<style>` 节点，恢复默认 Fluent 2 蓝主题色。
  - 局部路径（传入非根 `target`）：为目标元素设置 `data-vfk-brand-scope` 属性，并在单例 `<style data-vfk-brand-tokens="scoped">` 的 `@layer vfk-brand-scope` 中输出对应规则；调用 `resetBrandTokens(target)` 时移除该属性与对应规则条目，无残留局部作用域时移除 `<style>` 节点。
- `resolveRadiusTokens(config)` / `applyRadiusTokens(radius, target?)` / `resetRadiusTokens(target?)`：按 Fluent 2 基准比例将预设名、像素数值、CSS 长度字符串或逐档覆写对象解析为完整的 11 档 `--borderRadius*` 变量，通过独立 `<style>` 节点与 `@layer vfk-radius` / `@layer vfk-radius-scope` 生效，不写入行内样式，与中性色板和品牌色样式节点互不干扰：
  - 全局路径（未传 `target` 或 `target === document.documentElement`）：维护 `<style data-vfk-radius-tokens="global">` 节点（始终位于 `style[data-vfk-radius-tokens="scoped"]` 之前），在 `@layer vfk-radius` 中输出 `:root` 规则；仅省略 `target` 时记录 `activeRadius`；调用 `resetRadiusTokens()` 时移除该节点并清空 `activeRadius`。
  - 局部路径（传入非根 `target`）：为目标元素分配 `data-vfk-radius-scope` 属性，并在单例 `<style data-vfk-radius-tokens="scoped">` 的 `@layer vfk-radius-scope` 中输出对应规则；调用 `resetRadiusTokens(target)` 时移除该属性与对应条目，无残留局部作用域时移除 `<style>` 节点。

```ts
import {
  applyNeutralTokens,
  resetNeutralTokens,
  resolveNeutralTokens,
  useTheme,
} from '@yysubs/vue-fluent-kit/theme'

// 解析当前主题下的有效中性变量，不修改 DOM
const resolved = resolveNeutralTokens({
  light: { colorNeutralBackground1: '#fcfcfd', colorNeutralStroke1: '#9aa4b2' },
  dark: { colorNeutralBackground1: '#181a1f', colorNeutralStroke1: '#6e7681' },
})

// 全站应用分明暗的中性色板覆写
applyNeutralTokens({
  light: { colorNeutralBackground1: '#fcfcfd', colorNeutralBackground2: '#f3f5f8' },
  dark: { colorNeutralBackground1: '#181a1f', colorNeutralBackground2: '#111318' },
})

// 读取当前全局中性色配置或重置恢复默认
const { activeNeutral } = useTheme()
resetNeutralTokens()
```

覆盖建议：

- 单个 Token 可在任意作用域通过 CSS 覆写，例如仅调整某个面板的底色。
- 成组调整中性表面、前景或描边时优先使用 `applyNeutralTokens(tokens)` 或 `<VfkThemeProvider :neutral="...">`；个别控件需要差异化取值时，通过消费方局部 CSS 或嵌套 `VfkThemeProvider` 处理。
- 替换品牌色时应使用 `applyBrandTokens(brand)` 或 `VfkThemeProvider` 按 16 级 `BrandVariants` 成套生成并覆盖，避免只修改 `colorBrandBackground` 导致悬停、按下、前景与描边对比度失调。
- 调整全站或局部圆角时优先使用 `applyRadiusTokens(radius)` 或 `<VfkThemeProvider :radius="...">` 按比例联动，避免只改单个档位造成嵌套组件与对话框圆角层次失调。
- 高对比度模式依赖系统 `@media (forced-colors: active)`，不额外维护独立高对比度主题表。

## 品牌与材质扩展变量

### 品牌覆写入口（`src/styles/brand.css`）

| CSS 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `--vfkBrandFontFamily` | `var(--fontFamilyBase)` | 品牌默认字体入口 |
| `--vfkBrandRadiusMedium` | `var(--borderRadiusMedium)` | 品牌默认中等圆角入口 |

### Acrylic 与 Mica 材质（`src/styles/surfaces.css`）

| CSS 变量 | 浅色 | 深色 | 说明 |
| --- | --- | --- | --- |
| `--vfkSurfaceAcrylicBg` | `rgba(252, 252, 252, 0.78)` | `rgba(36, 36, 36, 0.76)` | 亚克力半透明填充色 |
| `--vfkSurfaceAcrylicBgFallback` | `var(--colorNeutralBackground1)` | `var(--colorNeutralBackground2)` | 不支持模糊或减少透明时的回退底色 |
| `--vfkSurfaceAcrylicBlur` | `24px` | `24px` | 亚克力背景模糊半径 |
| `--vfkSurfaceAcrylicSaturate` | `1.4` | `1.3` | 亚克力背景饱和度增强系数 |
| `--vfkSurfaceAcrylicBorder` | `rgba(0, 0, 0, 0.08)` | `rgba(255, 255, 255, 0.08)` | 亚克力高光描边色 |
| `--vfkSurfaceMicaBg` | 品牌微染色渐变 + `colorNeutralBackground2` | 品牌微染色渐变 + `colorNeutralBackground2` | 云母主画布背景 |
| `--vfkSurfaceMicaCardBg` | `rgba(255, 255, 255, 0.76)` | `rgba(41, 41, 41, 0.74)` | 云母表面上的半透明卡片背景 |
| `--vfkSurfaceMicaBorder` | `var(--colorNeutralStroke2)` | `var(--colorNeutralStroke2)` | 云母卡片边框色 |

配套样式类：

- `.vfk-surface-acrylic`：应用亚克力背景、高光边框与 `backdrop-filter`，在浏览器不支持 `backdrop-filter` 或用户开启 `prefers-reduced-transparency: reduce` 时自动回退为 `--vfkSurfaceAcrylicBgFallback`。
- `.vfk-surface-mica`：应用云母低饱和品牌染色画布背景。
- `.vfk-surface-mica-card`：应用云母卡片背景与边框；在 `prefers-reduced-transparency: reduce` 下自动回退为 `--colorNeutralBackground1`。

## 通用选中指示条（`.vfk-selection-indicator`）

面向列表行、导航项、卡片与自定义容器提供统一的选中状态指示条（定义于 `src/styles/components.css` 顶部通用区），不修改宿主 `padding`，避免选中切换引起内容位移。

### 宿主类名与方向修饰类

- `.vfk-selection-indicator`：宿主类名，默认展示左侧竖条；使用 `:where(.vfk-selection-indicator) { position: relative; }`（0 权重），不会覆写冻结列等场景已有的 `position: sticky` 或其他定位声明。
- `.vfk-selection-indicator--left`：左侧竖条（默认方向，与无修饰类一致）。
- `.vfk-selection-indicator--right`：右侧竖条。
- `.vfk-selection-indicator--top`：顶部横条。
- `.vfk-selection-indicator--bottom`：底部横条。

### 激活状态选择器

指示条默认 `opacity: 0`、`pointer-events: none`，满足以下任一选择器时切换为 `opacity: 1`：

- `.vfk-is-selected`
- `.is-active`
- `[aria-current]:not([aria-current='false'])`
- `[aria-selected='true']`
- `[data-selected='true']`
- `[selected]`

### 插槽模式（双伪元素占用时）

默认通过 `::before` 渲染（`content: ''`）。当宿主的 `::before` 与 `::after` 均已被业务样式占用时，在宿主上附加 `.vfk-selection-indicator--slot`，并在宿主内部放置直接子元素：

```html
<div class="vfk-selection-indicator vfk-selection-indicator--slot" data-selected="true">
  <span class="vfk-selection-indicator__bar" aria-hidden="true"></span>
  …
</div>
```

样式层仅对 `:not(.vfk-selection-indicator--slot)::before` 设置 `content: ''`，并使用直接子元素选择器 `.vfk-selection-indicator--slot > .vfk-selection-indicator__bar` 控制显隐与定位，避免嵌套容器误命中，并将宿主的 `::before` 与 `::after` 完全留给业务方。

### CSS 变量接口

| CSS 变量 | 默认值 | 适用方向 | 说明 |
| --- | --- | --- | --- |
| `--vfk-indicator-color` | `var(--colorCompoundBrandForeground1)` | 全部 | 指示条填充色 |
| `--vfk-indicator-thickness` | `3px` | 全部 | 竖条宽度或横条高度 |
| `--vfk-indicator-offset` | 竖条 `4px` / 横条 `0px` | 全部 | 距宿主对应边缘的内偏移量 |
| `--vfk-indicator-padding-block` | `8px` | 竖条 | 宿主上下内边距参考值，用于计算首尾缩进 |
| `--vfk-indicator-padding-inline` | `0px` | 横条 | 宿主左右内边距参考值，用于计算首尾缩进 |
| `--vfk-indicator-line-half` | `0.5lh` | 竖条 | 首尾行半行高参考值，使竖条两端贴近文字视觉中心 |
| `--vfk-indicator-inset-start` | 竖条 `calc(padding-block + line-half)` / 横条 `padding-inline` | 全部 | 显式覆写起始端（上 / 左）缩进 |
| `--vfk-indicator-inset-end` | 竖条 `calc(padding-block + line-half)` / 横条 `padding-inline` | 全部 | 显式覆写结束端（下 / 右）缩进 |
| `--vfk-indicator-min-length` | `16px` | 全部 | 指示条最小可见长度 |
| `--vfk-indicator-edge-gap` | 竖条 `6px` / 横条 `0px` | 全部 | 指示条距宿主首尾边缘的最小留白 |

### 长度自适应公式

- **竖条模式（默认 / `--left` / `--right`）**：
  - `inset-block-start: max(var(--vfk-indicator-edge-gap, 6px), min(var(--_vfk-ind-start), calc(50% - var(--vfk-indicator-min-length, 16px) / 2)));`
  - `inset-block-end: max(var(--vfk-indicator-edge-gap, 6px), min(var(--_vfk-ind-end), calc(50% - var(--vfk-indicator-min-length, 16px) / 2)));`
  - 单行较矮时自动居中收敛并保底 `16px`（不超过左右边缘 `6px` 留白）；多行较高时按 `padding-block + 0.5lh` 自动拉长并对齐首末行视觉中线。
- **横条模式（`--top` / `--bottom`）**：
  - `inset-inline-start: max(var(--vfk-indicator-edge-gap, 0px), min(var(--_vfk-ind-inline-start), calc(50% - var(--vfk-indicator-min-length, 16px) / 2)));`
  - `inset-inline-end: max(var(--vfk-indicator-edge-gap, 0px), min(var(--_vfk-ind-inline-end), calc(50% - var(--vfk-indicator-min-length, 16px) / 2)));`
  - 默认与文字内边距对齐，容器过窄时自动收敛并保底 `16px`。

### 无障碍与降级行为

- **动效**：默认使用 `opacity` 与 `background-color` 的 `var(--durationFaster) var(--curveEasyEase)` 过渡；在 `@media (prefers-reduced-motion: reduce)` 下关闭过渡。
- **高对比度**：在 `@media (forced-colors: active)` 下将指示条 `background-color` 设为系统 `Highlight` 色。

## 颜色体系

官方颜色 Token 共 366 项，包括 184 项语义色、32 项状态色与 150 项调色板色，完整取值见「附录 A」。

### 中性色

`colorNeutral*` 覆盖页面、面板、卡片、文字、边框、禁用态、反色与遮罩：

- `Foreground 1–5`：按强调程度递减的文字和图标前景色，`1` 最强，`5` 最弱。
- `Background 1–8`：页面、卡片、次级面板与浮层底色。
- `Stroke 1–4`：按对比度递减的边框与分隔线颜色，`1` 最强。
- `colorNeutralCardBackground*` 为卡片专用背景色，`colorNeutralStencil*` 为骨架占位块颜色。
- `colorBackgroundOverlay` 与 `colorScrollbarOverlay` 分别用于遮罩与滚动条。
- `colorStrokeFocus1` 与 `colorStrokeFocus2` 用于双层键盘焦点环。

### 品牌色

`colorBrand*` 与 `colorCompoundBrand*` 基于 16 级品牌色阶（`brandWeb`，`10–160`）派生，覆盖前景、背景、描边及 `Hover` / `Pressed` / `Selected` 状态。默认品牌色为 Fluent 2 官方蓝。

### 状态色

- `Success` 对应绿色，`Warning` 对应橙色，`Danger` 对应蔓越莓红。
- 实心填充使用 `Background3`，浅色底面使用 `Background1/2`，文字与图标使用 `Foreground1/2/3`，边框使用 `Border1/2`，强调边框使用 `BorderActive`。
- `ForegroundInverted` 用于状态色实心背景上的反白文字。

### 调色板

`colorPalette*` 提供 35 组共享颜色的深浅色阶（如 `colorPaletteRedBackground1`、`colorPaletteGreenForeground2`），不预设业务语义，由使用方按需选用。

## 排版

### 字体族

| Token | 值 |
| --- | --- |
| `fontFamilyBase` | `'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif` |
| `fontFamilyMonospace` | `Consolas, 'Courier New', Courier, monospace` |
| `fontFamilyNumeric` | `Bahnschrift, 'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif` |

### 字号与行高

| 字号 Token | 字号 | 行高 Token | 行高 |
| --- | --- | --- | --- |
| `fontSizeBase100` | `10px` | `lineHeightBase100` | `14px` |
| `fontSizeBase200` | `12px` | `lineHeightBase200` | `16px` |
| `fontSizeBase300` | `14px` | `lineHeightBase300` | `20px` |
| `fontSizeBase400` | `16px` | `lineHeightBase400` | `22px` |
| `fontSizeBase500` | `20px` | `lineHeightBase500` | `28px` |
| `fontSizeBase600` | `24px` | `lineHeightBase600` | `32px` |
| `fontSizeHero700` | `28px` | `lineHeightHero700` | `36px` |
| `fontSizeHero800` | `32px` | `lineHeightHero800` | `40px` |
| `fontSizeHero900` | `40px` | `lineHeightHero900` | `52px` |
| `fontSizeHero1000` | `68px` | `lineHeightHero1000` | `92px` |

### 字重

| Token | 值 |
| --- | --- |
| `fontWeightRegular` | `400` |
| `fontWeightMedium` | `500` |
| `fontWeightSemibold` | `600` |
| `fontWeightBold` | `700` |

### 官方排版组合参考（`typographyStyles`）

Fluent 2 定义了 17 组常用排版组合，字体族统一采用 `var(--fontFamilyBase)`。本库不额外注入全局同名排版工具类，使用方在样式中组合引用对应的字号、行高与字重 CSS 变量即可：

| 组合名 | 字号 | 行高 | 字重 |
| --- | --- | --- | --- |
| `body1` | `14px` | `20px` | `400` |
| `body1Strong` | `14px` | `20px` | `600` |
| `body1Stronger` | `14px` | `20px` | `700` |
| `body2` | `16px` | `22px` | `400` |
| `caption1` | `12px` | `16px` | `400` |
| `caption1Strong` | `12px` | `16px` | `600` |
| `caption1Stronger` | `12px` | `16px` | `700` |
| `caption2` | `10px` | `14px` | `400` |
| `caption2Strong` | `10px` | `14px` | `600` |
| `subtitle1` | `20px` | `28px` | `600` |
| `subtitle2` | `16px` | `22px` | `600` |
| `subtitle2Stronger` | `16px` | `22px` | `700` |
| `title1` | `32px` | `40px` | `600` |
| `title2` | `28px` | `36px` | `600` |
| `title3` | `24px` | `32px` | `600` |
| `largeTitle` | `40px` | `52px` | `600` |
| `display` | `68px` | `92px` | `600` |

## 圆角

共 11 档，浅色与深色主题取值一致。按钮与输入框通常使用 `borderRadiusMedium`，勾选框使用 `borderRadiusSmall`，卡片按尺寸选用 `borderRadiusSmall` / `Medium` / `Large`，对话框使用 `borderRadiusXLarge`，具体以各组件规格文档为准。

| Token | 默认值 | 相对 `Medium`（`4px`）比例 |
| --- | --- | --- |
| `borderRadiusNone` | `0` | 固定为 `0`（除非通过 `RadiusOverrides` 显式覆写） |
| `borderRadiusSmall` | `2px` | `0.5` |
| `borderRadiusMedium` | `4px` | `1` |
| `borderRadiusLarge` | `6px` | `1.5` |
| `borderRadiusXLarge` | `8px` | `2` |
| `borderRadius2XLarge` | `12px` | `3` |
| `borderRadius3XLarge` | `16px` | `4` |
| `borderRadius4XLarge` | `24px` | `6` |
| `borderRadius5XLarge` | `32px` | `8` |
| `borderRadius6XLarge` | `40px` | `10` |
| `borderRadiusCircular` | `10000px` | 固定为 `10000px`（除非通过 `RadiusOverrides` 显式覆写） |

### 全站与局部圆角配置契约

`src/theme/` 导出类型 `BorderRadiusToken`、`RadiusPreset`、`RadiusOverrides`、`RadiusConfig` 及函数 `resolveRadiusTokens`、`applyRadiusTokens`、`resetRadiusTokens`，`VfkThemeProvider` 同步支持 `radius?: RadiusConfig`：

1. **预设名（`RadiusPreset`）**：不区分大小写，映射到 `borderRadiusMedium` 基准像素值：

| 预设名 | `Medium` 基准值 | `Small`..`6XLarge` 结果 |
| --- | --- | --- |
| `'none'` | `0` | 全部 `'0'` |
| `'small'` | `2px` | `1 / 2 / 3 / 4 / 6 / 8 / 12 / 16 / 20px` |
| `'medium'` | `4px` | `2 / 4 / 6 / 8 / 12 / 16 / 24 / 32 / 40px`（与默认一致） |
| `'large'` | `6px` | `3 / 6 / 9 / 12 / 18 / 24 / 36 / 48 / 60px` |
| `'xlarge'` | `8px` | `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 80px` |
| `'2xlarge'` | `12px` | `6 / 12 / 18 / 24 / 36 / 48 / 72 / 96 / 120px` |

2. **数值（`number`）**：非有限值（如 `NaN`、`Infinity`）回退默认 `4px` 基准；负数钳制为 `0`；基准为 `0` 时 `Small`..`6XLarge` 全为 `'0'`，大于 `0` 时按 `Math.max(1, Math.round(basePx * ratio)) + 'px'` 计算。
3. **字符串（`string`）**：去除首尾空白后优先匹配预设名（不区分大小写）或 `px` / 纯数字格式（`/^(\d+(?:\.\d+)?)\s*(?:px)?$/i`）；其余 CSS 长度值经安全字符清理后生成 `calc(<val> * <ratio>)`（若清理后为空串则回退 `4px` 基准；`'0'`、`0px` 等效零值同样输出 `'0'`）。
4. **逐档覆写对象（`RadiusOverrides`）**：以 Fluent 2 默认 11 档为底合并，有限正数转为 `${v}px`，`0` 或负数转为 `'0'`，非有限值忽略；字符串经安全字符清理且非空时写入。只有使用对象显式覆写时，`borderRadiusNone` 与 `borderRadiusCircular` 才会改变。

```ts
import {
  applyRadiusTokens,
  resetRadiusTokens,
  resolveRadiusTokens,
  useTheme,
} from '@yysubs/vue-fluent-kit/theme'

// 解析为完整 11 档映射，不修改 DOM
const tokens = resolveRadiusTokens('large')

// 全站切换到自定义 8px 基准（Small 4px .. 6XLarge 80px）
applyRadiusTokens(8)

// 或通过 CSS 长度单位按比例联动
applyRadiusTokens('0.5rem')

// 或仅覆盖个别档位
applyRadiusTokens({ borderRadiusMedium: '10px', borderRadiusCircular: '8px' })

// 局部容器通过 target 或 <VfkThemeProvider :radius="0"> 覆盖，与品牌色互不干扰
const { activeRadius } = useTheme()
resetRadiusTokens()
```

## 描边宽度

| Token | 值 |
| --- | --- |
| `strokeWidthThin` | `1px` |
| `strokeWidthThick` | `2px` |
| `strokeWidthThicker` | `3px` |
| `strokeWidthThickest` | `4px` |

## 间距

水平与垂直方向各 11 档，浅色与深色主题取值一致。组件内边距与布局间距优先引用这些变量，避免硬编码像素值。

| 档位 | 水平 Token | 垂直 Token | 值 |
| --- | --- | --- | --- |
| `None` | `spacingHorizontalNone` | `spacingVerticalNone` | `0` |
| `XXS` | `spacingHorizontalXXS` | `spacingVerticalXXS` | `2px` |
| `XS` | `spacingHorizontalXS` | `spacingVerticalXS` | `4px` |
| `SNudge` | `spacingHorizontalSNudge` | `spacingVerticalSNudge` | `6px` |
| `S` | `spacingHorizontalS` | `spacingVerticalS` | `8px` |
| `MNudge` | `spacingHorizontalMNudge` | `spacingVerticalMNudge` | `10px` |
| `M` | `spacingHorizontalM` | `spacingVerticalM` | `12px` |
| `L` | `spacingHorizontalL` | `spacingVerticalL` | `16px` |
| `XL` | `spacingHorizontalXL` | `spacingVerticalXL` | `20px` |
| `XXL` | `spacingHorizontalXXL` | `spacingVerticalXXL` | `24px` |
| `XXXL` | `spacingHorizontalXXXL` | `spacingVerticalXXXL` | `32px` |

## 动效

时长共 8 档，缓动曲线共 9 条，浅色与深色主题取值一致。

| Token | 值 |
| --- | --- |
| `durationUltraFast` | `50ms` |
| `durationFaster` | `100ms` |
| `durationFast` | `150ms` |
| `durationNormal` | `200ms` |
| `durationGentle` | `250ms` |
| `durationSlow` | `300ms` |
| `durationSlower` | `400ms` |
| `durationUltraSlow` | `500ms` |

| Token | 值 |
| --- | --- |
| `curveAccelerateMax` | `cubic-bezier(0.9,0.1,1,0.2)` |
| `curveAccelerateMid` | `cubic-bezier(1,0,1,1)` |
| `curveAccelerateMin` | `cubic-bezier(0.8,0,0.78,1)` |
| `curveDecelerateMax` | `cubic-bezier(0.1,0.9,0.2,1)` |
| `curveDecelerateMid` | `cubic-bezier(0,0,0,1)` |
| `curveDecelerateMin` | `cubic-bezier(0.33,0,0.1,1)` |
| `curveEasyEaseMax` | `cubic-bezier(0.8,0,0.2,1)` |
| `curveEasyEase` | `cubic-bezier(0.33,0,0.67,1)` |
| `curveLinear` | `cubic-bezier(0,0,1,1)` |

## 阴影

共 6 档中性阴影与 6 档品牌变体阴影。中性阴影的透明度随明暗主题变化，品牌变体阴影在两套主题中取值相同。

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `shadow2` | `0 0 2px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.14)` | `0 0 2px rgba(0,0,0,0.24), 0 1px 2px rgba(0,0,0,0.28)` |
| `shadow4` | `0 0 2px rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.14)` | `0 0 2px rgba(0,0,0,0.24), 0 2px 4px rgba(0,0,0,0.28)` |
| `shadow8` | `0 0 2px rgba(0,0,0,0.12), 0 4px 8px rgba(0,0,0,0.14)` | `0 0 2px rgba(0,0,0,0.24), 0 4px 8px rgba(0,0,0,0.28)` |
| `shadow16` | `0 0 2px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.14)` | `0 0 2px rgba(0,0,0,0.24), 0 8px 16px rgba(0,0,0,0.28)` |
| `shadow28` | `0 0 8px rgba(0,0,0,0.12), 0 14px 28px rgba(0,0,0,0.14)` | `0 0 8px rgba(0,0,0,0.24), 0 14px 28px rgba(0,0,0,0.28)` |
| `shadow64` | `0 0 8px rgba(0,0,0,0.12), 0 32px 64px rgba(0,0,0,0.14)` | `0 0 8px rgba(0,0,0,0.24), 0 32px 64px rgba(0,0,0,0.28)` |
| `shadow2Brand` | `0 0 2px rgba(0,0,0,0.30), 0 1px 2px rgba(0,0,0,0.25)` | `0 0 2px rgba(0,0,0,0.30), 0 1px 2px rgba(0,0,0,0.25)` |
| `shadow4Brand` | `0 0 2px rgba(0,0,0,0.30), 0 2px 4px rgba(0,0,0,0.25)` | `0 0 2px rgba(0,0,0,0.30), 0 2px 4px rgba(0,0,0,0.25)` |
| `shadow8Brand` | `0 0 2px rgba(0,0,0,0.30), 0 4px 8px rgba(0,0,0,0.25)` | `0 0 2px rgba(0,0,0,0.30), 0 4px 8px rgba(0,0,0,0.25)` |
| `shadow16Brand` | `0 0 2px rgba(0,0,0,0.30), 0 8px 16px rgba(0,0,0,0.25)` | `0 0 2px rgba(0,0,0,0.30), 0 8px 16px rgba(0,0,0,0.25)` |
| `shadow28Brand` | `0 0 8px rgba(0,0,0,0.30), 0 14px 28px rgba(0,0,0,0.25)` | `0 0 8px rgba(0,0,0,0.30), 0 14px 28px rgba(0,0,0,0.25)` |
| `shadow64Brand` | `0 0 8px rgba(0,0,0,0.30), 0 32px 64px rgba(0,0,0,0.25)` | `0 0 8px rgba(0,0,0,0.30), 0 32px 64px rgba(0,0,0,0.25)` |

## 层级

层级变量输出在 `:root` 中，组件内部以 `var(--zIndexPopup, 2000)` 形式引用；页面可按需覆写，未覆写时使用默认值。

| Token | 默认值 |
| --- | --- |
| `zIndexBackground` | `0` |
| `zIndexContent` | `1` |
| `zIndexOverlay` | `1000` |
| `zIndexPopup` | `2000` |
| `zIndexMessages` | `3000` |
| `zIndexFloating` | `4000` |
| `zIndexPriority` | `5000` |
| `zIndexDebug` | `6000` |

## 尺寸边界与业务扩展色

- **组件尺寸**：Fluent 2 不将具体控件尺寸抽为全局 Token；按钮、输入框、对话框等宽高与内边距由各组件规格文档维护（索引见 [components.md](./components.md)），并基于上述间距与字体变量组合实现。
- **业务扩展色**：业务项目专有的分类色、印章色或数据标记色由业务侧在应用样式中自行命名维护，不写入本库主题变量表。

## 与官方 React 方案的差异

- **主题容器**：不使用 React 侧的 `FluentProvider`，而是通过 `data-vfk-theme` 属性、CSS 自定义属性公开接口以及轻量容器 `<VfkThemeProvider>` 实现全局与局部主题控制。
- **内置主题范围**：静态内置 Web 浅色与深色两套主题，不预置 Teams 主题；高对比度依赖系统 `@media (forced-colors: active)`。
- **动态中性色板**：支持通过 `resolveNeutralTokens` / `applyNeutralTokens` / `resetNeutralTokens` 或 `<VfkThemeProvider :neutral="...">` 在运行时按扁平单表或分明暗双表覆写不含 `Brand` 的中性色变量，通过独立 `<style>` 节点注入到 `vfk-neutral` / `vfk-neutral-scope` 级联层，与品牌色、圆角互不干扰且不写入行内样式。
- **动态品牌色**：支持通过 `applyBrandTokens` / `resetBrandTokens` 或 `<VfkThemeProvider :brand="...">` 在运行时按 16 级 `BrandVariants` 生成品牌色变量，并通过 `<style>` 注入配合 `@layer vfk-tokens, vfk-neutral, vfk-brand, vfk-radius, vfk-neutral-scope, vfk-brand-scope, vfk-radius-scope` 级联机制覆写，不写入 `document.documentElement` 行内样式，消费方 CSS（含 `[data-vfk-theme='dark']`）可直接覆写。
- **动态圆角**：支持通过 `resolveRadiusTokens` / `applyRadiusTokens` / `resetRadiusTokens` 或 `<VfkThemeProvider :radius="...">` 在运行时按预设档位、基准像素、CSS 长度或逐档覆写生成 11 档圆角变量，通过独立 `<style>` 节点注入到 `vfk-radius` / `vfk-radius-scope` 级联层，与中性色板和品牌色互不干扰且不写入行内样式。

## 附录 A：颜色 Token 完整取值

共 366 项颜色 Token：184 项语义色、32 项状态色、150 项调色板色。两列分别为 `webLightTheme`（浅色）与 `webDarkTheme`（深色）的取值。

### 中性前景（colorNeutralForeground）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorNeutralForeground1` | `#242424` | `#ffffff` |
| `colorNeutralForeground1Hover` | `#242424` | `#ffffff` |
| `colorNeutralForeground1Pressed` | `#242424` | `#ffffff` |
| `colorNeutralForeground1Selected` | `#242424` | `#ffffff` |
| `colorNeutralForeground2` | `#424242` | `#d6d6d6` |
| `colorNeutralForeground2Hover` | `#242424` | `#ffffff` |
| `colorNeutralForeground2Pressed` | `#242424` | `#ffffff` |
| `colorNeutralForeground2Selected` | `#242424` | `#ffffff` |
| `colorNeutralForeground2BrandHover` | `#0f6cbd` | `#479ef5` |
| `colorNeutralForeground2BrandPressed` | `#115ea3` | `#2886de` |
| `colorNeutralForeground2BrandSelected` | `#0f6cbd` | `#479ef5` |
| `colorNeutralForeground3` | `#616161` | `#adadad` |
| `colorNeutralForeground3Hover` | `#424242` | `#d6d6d6` |
| `colorNeutralForeground3Pressed` | `#424242` | `#d6d6d6` |
| `colorNeutralForeground3Selected` | `#424242` | `#d6d6d6` |
| `colorNeutralForeground3BrandHover` | `#0f6cbd` | `#479ef5` |
| `colorNeutralForeground3BrandPressed` | `#115ea3` | `#2886de` |
| `colorNeutralForeground3BrandSelected` | `#0f6cbd` | `#479ef5` |
| `colorNeutralForeground4` | `#707070` | `#999999` |
| `colorNeutralForeground5` | `#616161` | `#adadad` |
| `colorNeutralForeground5Hover` | `#242424` | `#ffffff` |
| `colorNeutralForeground5Pressed` | `#242424` | `#ffffff` |
| `colorNeutralForeground5Selected` | `#242424` | `#ffffff` |
| `colorNeutralForegroundDisabled` | `#bdbdbd` | `#5c5c5c` |
| `colorNeutralForegroundInvertedDisabled` | `rgba(255, 255, 255, 0.4)` | `rgba(255, 255, 255, 0.4)` |
| `colorNeutralForeground2Link` | `#424242` | `#d6d6d6` |
| `colorNeutralForeground2LinkHover` | `#242424` | `#ffffff` |
| `colorNeutralForeground2LinkPressed` | `#242424` | `#ffffff` |
| `colorNeutralForeground2LinkSelected` | `#242424` | `#ffffff` |
| `colorNeutralForeground1Static` | `#242424` | `#242424` |
| `colorNeutralForegroundStaticInverted` | `#ffffff` | `#ffffff` |
| `colorNeutralForegroundInverted` | `#ffffff` | `#242424` |
| `colorNeutralForegroundInvertedHover` | `#ffffff` | `#242424` |
| `colorNeutralForegroundInvertedPressed` | `#ffffff` | `#242424` |
| `colorNeutralForegroundInvertedSelected` | `#ffffff` | `#242424` |
| `colorNeutralForegroundInverted2` | `#ffffff` | `#242424` |
| `colorNeutralForegroundOnBrand` | `#ffffff` | `#ffffff` |
| `colorNeutralForegroundInvertedLink` | `#ffffff` | `#ffffff` |
| `colorNeutralForegroundInvertedLinkHover` | `#ffffff` | `#ffffff` |
| `colorNeutralForegroundInvertedLinkPressed` | `#ffffff` | `#ffffff` |
| `colorNeutralForegroundInvertedLinkSelected` | `#ffffff` | `#ffffff` |

### 品牌前景（colorBrandForeground / colorCompoundBrandForeground）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorBrandForegroundLink` | `#115ea3` | `#479ef5` |
| `colorBrandForegroundLinkHover` | `#0f548c` | `#62abf5` |
| `colorBrandForegroundLinkPressed` | `#0c3b5e` | `#2886de` |
| `colorBrandForegroundLinkSelected` | `#115ea3` | `#479ef5` |
| `colorCompoundBrandForeground1` | `#0f6cbd` | `#479ef5` |
| `colorCompoundBrandForeground1Hover` | `#115ea3` | `#62abf5` |
| `colorCompoundBrandForeground1Pressed` | `#0f548c` | `#2886de` |
| `colorBrandForeground1` | `#0f6cbd` | `#479ef5` |
| `colorBrandForeground2` | `#115ea3` | `#62abf5` |
| `colorBrandForeground2Hover` | `#0f548c` | `#96c6fa` |
| `colorBrandForeground2Pressed` | `#0a2e4a` | `#ebf3fc` |
| `colorBrandForegroundInverted` | `#479ef5` | `#0f6cbd` |
| `colorBrandForegroundInvertedHover` | `#62abf5` | `#115ea3` |
| `colorBrandForegroundInvertedPressed` | `#479ef5` | `#0f548c` |
| `colorBrandForegroundOnLight` | `#0f6cbd` | `#0f6cbd` |
| `colorBrandForegroundOnLightHover` | `#115ea3` | `#115ea3` |
| `colorBrandForegroundOnLightPressed` | `#0e4775` | `#0e4775` |
| `colorBrandForegroundOnLightSelected` | `#0f548c` | `#0f548c` |

### 中性背景（colorNeutralBackground / CardBackground / Stencil）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorNeutralBackground1` | `#ffffff` | `#292929` |
| `colorNeutralBackground1Hover` | `#f5f5f5` | `#3d3d3d` |
| `colorNeutralBackground1Pressed` | `#e0e0e0` | `#1f1f1f` |
| `colorNeutralBackground1Selected` | `#ebebeb` | `#383838` |
| `colorNeutralBackground2` | `#fafafa` | `#1f1f1f` |
| `colorNeutralBackground2Hover` | `#f0f0f0` | `#333333` |
| `colorNeutralBackground2Pressed` | `#dbdbdb` | `#141414` |
| `colorNeutralBackground2Selected` | `#e6e6e6` | `#2e2e2e` |
| `colorNeutralBackground3` | `#f5f5f5` | `#141414` |
| `colorNeutralBackground3Hover` | `#ebebeb` | `#292929` |
| `colorNeutralBackground3Pressed` | `#d6d6d6` | `#0a0a0a` |
| `colorNeutralBackground3Selected` | `#e0e0e0` | `#242424` |
| `colorNeutralBackground4` | `#f0f0f0` | `#0a0a0a` |
| `colorNeutralBackground4Hover` | `#fafafa` | `#1f1f1f` |
| `colorNeutralBackground4Pressed` | `#f5f5f5` | `#000000` |
| `colorNeutralBackground4Selected` | `#ffffff` | `#1a1a1a` |
| `colorNeutralBackground5` | `#ebebeb` | `#000000` |
| `colorNeutralBackground5Hover` | `#f5f5f5` | `#141414` |
| `colorNeutralBackground5Pressed` | `#f0f0f0` | `#050505` |
| `colorNeutralBackground5Selected` | `#fafafa` | `#0f0f0f` |
| `colorNeutralBackground6` | `#e6e6e6` | `#333333` |
| `colorNeutralBackground7` | `#00000000` | `#00000000` |
| `colorNeutralBackground7Hover` | `#ebebeb` | `#1a1a1a` |
| `colorNeutralBackground7Pressed` | `#d6d6d6` | `#0a0a0a` |
| `colorNeutralBackground7Selected` | `#00000000` | `#00000000` |
| `colorNeutralBackground8` | `#fcfcfc` | `#292929` |
| `colorNeutralBackgroundInverted` | `#292929` | `#ffffff` |
| `colorNeutralBackgroundInvertedHover` | `#3d3d3d` | `#f5f5f5` |
| `colorNeutralBackgroundInvertedPressed` | `#1f1f1f` | `#e0e0e0` |
| `colorNeutralBackgroundInvertedSelected` | `#383838` | `#ebebeb` |
| `colorNeutralBackgroundStatic` | `#333333` | `#3d3d3d` |
| `colorNeutralBackgroundAlpha` | `rgba(255, 255, 255, 0.5)` | `rgba(26, 26, 26, 0.5)` |
| `colorNeutralBackgroundAlpha2` | `rgba(255, 255, 255, 0.8)` | `rgba(31, 31, 31, 0.7)` |
| `colorNeutralBackgroundDisabled` | `#f0f0f0` | `#141414` |
| `colorNeutralBackgroundDisabled2` | `#ffffff` | `#292929` |
| `colorNeutralBackgroundInvertedDisabled` | `rgba(255, 255, 255, 0.1)` | `rgba(255, 255, 255, 0.1)` |
| `colorNeutralStencil1` | `#e6e6e6` | `#575757` |
| `colorNeutralStencil2` | `#fafafa` | `#333333` |
| `colorNeutralStencil1Alpha` | `rgba(0, 0, 0, 0.1)` | `rgba(255, 255, 255, 0.1)` |
| `colorNeutralStencil2Alpha` | `rgba(0, 0, 0, 0.05)` | `rgba(255, 255, 255, 0.05)` |
| `colorNeutralCardBackground` | `#fafafa` | `#333333` |
| `colorNeutralCardBackgroundHover` | `#ffffff` | `#3d3d3d` |
| `colorNeutralCardBackgroundPressed` | `#f5f5f5` | `#2e2e2e` |
| `colorNeutralCardBackgroundSelected` | `#ebebeb` | `#383838` |
| `colorNeutralCardBackgroundDisabled` | `#f0f0f0` | `#141414` |

### 品牌背景（colorBrandBackground / colorCompoundBrandBackground）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorBrandBackground` | `#0f6cbd` | `#115ea3` |
| `colorBrandBackgroundHover` | `#115ea3` | `#0f6cbd` |
| `colorBrandBackgroundPressed` | `#0c3b5e` | `#0c3b5e` |
| `colorBrandBackgroundSelected` | `#0f548c` | `#0f548c` |
| `colorCompoundBrandBackground` | `#0f6cbd` | `#479ef5` |
| `colorCompoundBrandBackgroundHover` | `#115ea3` | `#62abf5` |
| `colorCompoundBrandBackgroundPressed` | `#0f548c` | `#2886de` |
| `colorBrandBackgroundStatic` | `#0f6cbd` | `#0f6cbd` |
| `colorBrandBackground2` | `#ebf3fc` | `#082338` |
| `colorBrandBackground2Hover` | `#cfe4fa` | `#0c3b5e` |
| `colorBrandBackground2Pressed` | `#96c6fa` | `#061724` |
| `colorBrandBackground3Static` | `#0f548c` | `#0f548c` |
| `colorBrandBackground4Static` | `#0c3b5e` | `#0c3b5e` |
| `colorBrandBackgroundInverted` | `#ffffff` | `#ffffff` |
| `colorBrandBackgroundInvertedHover` | `#ebf3fc` | `#ebf3fc` |
| `colorBrandBackgroundInvertedPressed` | `#b4d6fa` | `#b4d6fa` |
| `colorBrandBackgroundInvertedSelected` | `#cfe4fa` | `#cfe4fa` |

### 透明与弱背景（colorSubtle / colorTransparent）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorSubtleBackground` | `transparent` | `transparent` |
| `colorSubtleBackgroundHover` | `#f5f5f5` | `#383838` |
| `colorSubtleBackgroundPressed` | `#e0e0e0` | `#2e2e2e` |
| `colorSubtleBackgroundSelected` | `#ebebeb` | `#333333` |
| `colorSubtleBackgroundLightAlphaHover` | `rgba(255, 255, 255, 0.7)` | `rgba(36, 36, 36, 0.8)` |
| `colorSubtleBackgroundLightAlphaPressed` | `rgba(255, 255, 255, 0.5)` | `rgba(36, 36, 36, 0.5)` |
| `colorSubtleBackgroundLightAlphaSelected` | `transparent` | `transparent` |
| `colorSubtleBackgroundInverted` | `transparent` | `transparent` |
| `colorSubtleBackgroundInvertedHover` | `rgba(0, 0, 0, 0.1)` | `rgba(0, 0, 0, 0.1)` |
| `colorSubtleBackgroundInvertedPressed` | `rgba(0, 0, 0, 0.3)` | `rgba(0, 0, 0, 0.3)` |
| `colorSubtleBackgroundInvertedSelected` | `rgba(0, 0, 0, 0.2)` | `rgba(0, 0, 0, 0.2)` |
| `colorTransparentBackground` | `transparent` | `transparent` |
| `colorTransparentBackgroundHover` | `transparent` | `transparent` |
| `colorTransparentBackgroundPressed` | `transparent` | `transparent` |
| `colorTransparentBackgroundSelected` | `transparent` | `transparent` |
| `colorTransparentStroke` | `transparent` | `transparent` |
| `colorTransparentStrokeInteractive` | `transparent` | `transparent` |
| `colorTransparentStrokeDisabled` | `transparent` | `transparent` |

### 中性描边（colorNeutralStroke）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorNeutralStrokeAccessible` | `#616161` | `#adadad` |
| `colorNeutralStrokeAccessibleHover` | `#575757` | `#bdbdbd` |
| `colorNeutralStrokeAccessiblePressed` | `#4d4d4d` | `#b3b3b3` |
| `colorNeutralStrokeAccessibleSelected` | `#0f6cbd` | `#479ef5` |
| `colorNeutralStroke1` | `#d1d1d1` | `#666666` |
| `colorNeutralStroke1Hover` | `#c7c7c7` | `#757575` |
| `colorNeutralStroke1Pressed` | `#b3b3b3` | `#6b6b6b` |
| `colorNeutralStroke1Selected` | `#bdbdbd` | `#707070` |
| `colorNeutralStroke2` | `#e0e0e0` | `#525252` |
| `colorNeutralStroke3` | `#f0f0f0` | `#3d3d3d` |
| `colorNeutralStroke4` | `#ebebeb` | `#3d3d3d` |
| `colorNeutralStroke4Hover` | `#e0e0e0` | `#2e2e2e` |
| `colorNeutralStroke4Pressed` | `#d6d6d6` | `#242424` |
| `colorNeutralStroke4Selected` | `#ebebeb` | `#3d3d3d` |
| `colorNeutralStrokeSubtle` | `#e0e0e0` | `#0a0a0a` |
| `colorNeutralStrokeOnBrand` | `#ffffff` | `#292929` |
| `colorNeutralStrokeOnBrand2` | `#ffffff` | `#ffffff` |
| `colorNeutralStrokeOnBrand2Hover` | `#ffffff` | `#ffffff` |
| `colorNeutralStrokeOnBrand2Pressed` | `#ffffff` | `#ffffff` |
| `colorNeutralStrokeOnBrand2Selected` | `#ffffff` | `#ffffff` |
| `colorNeutralStrokeDisabled` | `#e0e0e0` | `#424242` |
| `colorNeutralStrokeDisabled2` | `#ebebeb` | `#3d3d3d` |
| `colorNeutralStrokeInvertedDisabled` | `rgba(255, 255, 255, 0.4)` | `rgba(255, 255, 255, 0.4)` |
| `colorNeutralStrokeAlpha` | `rgba(0, 0, 0, 0.05)` | `rgba(255, 255, 255, 0.1)` |
| `colorNeutralStrokeAlpha2` | `rgba(255, 255, 255, 0.2)` | `rgba(255, 255, 255, 0.2)` |

### 品牌描边（colorBrandStroke / colorCompoundBrandStroke）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorBrandStroke1` | `#0f6cbd` | `#479ef5` |
| `colorBrandStroke2` | `#b4d6fa` | `#0e4775` |
| `colorBrandStroke2Hover` | `#77b7f7` | `#0e4775` |
| `colorBrandStroke2Pressed` | `#0f6cbd` | `#0a2e4a` |
| `colorBrandStroke2Contrast` | `#b4d6fa` | `#0e4775` |
| `colorCompoundBrandStroke` | `#0f6cbd` | `#479ef5` |
| `colorCompoundBrandStrokeHover` | `#115ea3` | `#62abf5` |
| `colorCompoundBrandStrokePressed` | `#0f548c` | `#2886de` |

### 焦点、遮罩与阴影（colorStrokeFocus / color*Shadow / *Overlay）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorBackgroundOverlay` | `rgba(0, 0, 0, 0.4)` | `rgba(0, 0, 0, 0.5)` |
| `colorScrollbarOverlay` | `rgba(0, 0, 0, 0.5)` | `rgba(255, 255, 255, 0.6)` |
| `colorStrokeFocus1` | `#ffffff` | `#000000` |
| `colorStrokeFocus2` | `#000000` | `#ffffff` |
| `colorNeutralShadowAmbient` | `rgba(0,0,0,0.12)` | `rgba(0,0,0,0.24)` |
| `colorNeutralShadowKey` | `rgba(0,0,0,0.14)` | `rgba(0,0,0,0.28)` |
| `colorNeutralShadowAmbientLighter` | `rgba(0,0,0,0.06)` | `rgba(0,0,0,0.12)` |
| `colorNeutralShadowKeyLighter` | `rgba(0,0,0,0.07)` | `rgba(0,0,0,0.14)` |
| `colorNeutralShadowAmbientDarker` | `rgba(0,0,0,0.20)` | `rgba(0,0,0,0.40)` |
| `colorNeutralShadowKeyDarker` | `rgba(0,0,0,0.24)` | `rgba(0,0,0,0.48)` |
| `colorBrandShadowAmbient` | `rgba(0,0,0,0.30)` | `rgba(0,0,0,0.30)` |
| `colorBrandShadowKey` | `rgba(0,0,0,0.25)` | `rgba(0,0,0,0.25)` |

### 状态色（colorStatus）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorStatusSuccessBackground1` | `#f1faf1` | `#052505` |
| `colorStatusSuccessBackground2` | `#9fd89f` | `#094509` |
| `colorStatusSuccessBackground3` | `#107c10` | `#107c10` |
| `colorStatusSuccessForeground1` | `#0e700e` | `#54b054` |
| `colorStatusSuccessForeground2` | `#094509` | `#9fd89f` |
| `colorStatusSuccessForeground3` | `#107c10` | `#9fd89f` |
| `colorStatusSuccessForegroundInverted` | `#54b054` | `#0e700e` |
| `colorStatusSuccessBorderActive` | `#107c10` | `#54b054` |
| `colorStatusSuccessBorder1` | `#9fd89f` | `#107c10` |
| `colorStatusSuccessBorder2` | `#107c10` | `#9fd89f` |
| `colorStatusWarningBackground1` | `#fff9f5` | `#4a1e04` |
| `colorStatusWarningBackground2` | `#fdcfb4` | `#8a3707` |
| `colorStatusWarningBackground3` | `#f7630c` | `#f7630c` |
| `colorStatusWarningForeground1` | `#bc4b09` | `#faa06b` |
| `colorStatusWarningForeground2` | `#8a3707` | `#fdcfb4` |
| `colorStatusWarningForeground3` | `#bc4b09` | `#f98845` |
| `colorStatusWarningForegroundInverted` | `#faa06b` | `#bc4b09` |
| `colorStatusWarningBorderActive` | `#f7630c` | `#faa06b` |
| `colorStatusWarningBorder1` | `#fdcfb4` | `#f7630c` |
| `colorStatusWarningBorder2` | `#bc4b09` | `#f98845` |
| `colorStatusDangerBackground1` | `#fdf3f4` | `#3b0509` |
| `colorStatusDangerBackground2` | `#eeacb2` | `#6e0811` |
| `colorStatusDangerBackground3` | `#c50f1f` | `#c50f1f` |
| `colorStatusDangerForeground1` | `#b10e1c` | `#dc626d` |
| `colorStatusDangerForeground2` | `#6e0811` | `#eeacb2` |
| `colorStatusDangerForeground3` | `#c50f1f` | `#eeacb2` |
| `colorStatusDangerForegroundInverted` | `#dc626d` | `#b10e1c` |
| `colorStatusDangerBorderActive` | `#c50f1f` | `#dc626d` |
| `colorStatusDangerBorder1` | `#eeacb2` | `#c50f1f` |
| `colorStatusDangerBorder2` | `#c50f1f` | `#dc626d` |
| `colorStatusDangerBackground3Hover` | `#b10e1c` | `#b10e1c` |
| `colorStatusDangerBackground3Pressed` | `#960b18` | `#960b18` |

### 调色板（colorPalette）

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `colorPaletteRedBackground1` | `#fdf6f6` | `#3f1011` |
| `colorPaletteRedBackground2` | `#f1bbbc` | `#751d1f` |
| `colorPaletteRedBackground3` | `#d13438` | `#d13438` |
| `colorPaletteRedForeground1` | `#bc2f32` | `#e37d80` |
| `colorPaletteRedForeground2` | `#751d1f` | `#f1bbbc` |
| `colorPaletteRedForeground3` | `#d13438` | `#e37d80` |
| `colorPaletteRedBorderActive` | `#d13438` | `#e37d80` |
| `colorPaletteRedBorder1` | `#f1bbbc` | `#d13438` |
| `colorPaletteRedBorder2` | `#d13438` | `#e37d80` |
| `colorPaletteGreenBackground1` | `#f1faf1` | `#052505` |
| `colorPaletteGreenBackground2` | `#9fd89f` | `#094509` |
| `colorPaletteGreenBackground3` | `#107c10` | `#107c10` |
| `colorPaletteGreenForeground1` | `#0e700e` | `#54b054` |
| `colorPaletteGreenForeground2` | `#094509` | `#9fd89f` |
| `colorPaletteGreenForeground3` | `#107c10` | `#9fd89f` |
| `colorPaletteGreenBorderActive` | `#107c10` | `#54b054` |
| `colorPaletteGreenBorder1` | `#9fd89f` | `#107c10` |
| `colorPaletteGreenBorder2` | `#107c10` | `#9fd89f` |
| `colorPaletteDarkOrangeBackground1` | `#fdf6f3` | `#411200` |
| `colorPaletteDarkOrangeBackground2` | `#f4bfab` | `#7a2101` |
| `colorPaletteDarkOrangeBackground3` | `#da3b01` | `#da3b01` |
| `colorPaletteDarkOrangeForeground1` | `#c43501` | `#e9835e` |
| `colorPaletteDarkOrangeForeground2` | `#7a2101` | `#f4bfab` |
| `colorPaletteDarkOrangeForeground3` | `#da3b01` | `#e9835e` |
| `colorPaletteDarkOrangeBorderActive` | `#da3b01` | `#e9835e` |
| `colorPaletteDarkOrangeBorder1` | `#f4bfab` | `#da3b01` |
| `colorPaletteDarkOrangeBorder2` | `#da3b01` | `#e9835e` |
| `colorPaletteYellowBackground1` | `#fffef5` | `#4c4400` |
| `colorPaletteYellowBackground2` | `#fef7b2` | `#817400` |
| `colorPaletteYellowBackground3` | `#fde300` | `#fde300` |
| `colorPaletteYellowForeground1` | `#817400` | `#feee66` |
| `colorPaletteYellowForeground2` | `#817400` | `#fef7b2` |
| `colorPaletteYellowForeground3` | `#fde300` | `#fdea3d` |
| `colorPaletteYellowBorderActive` | `#fde300` | `#feee66` |
| `colorPaletteYellowBorder1` | `#fef7b2` | `#fde300` |
| `colorPaletteYellowBorder2` | `#fde300` | `#fdea3d` |
| `colorPaletteBerryBackground1` | `#fdf5fc` | `#3a1136` |
| `colorPaletteBerryBackground2` | `#edbbe7` | `#6d2064` |
| `colorPaletteBerryBackground3` | `#c239b3` | `#c239b3` |
| `colorPaletteBerryForeground1` | `#af33a1` | `#da7ed0` |
| `colorPaletteBerryForeground2` | `#6d2064` | `#edbbe7` |
| `colorPaletteBerryForeground3` | `#c239b3` | `#d161c4` |
| `colorPaletteBerryBorderActive` | `#c239b3` | `#da7ed0` |
| `colorPaletteBerryBorder1` | `#edbbe7` | `#c239b3` |
| `colorPaletteBerryBorder2` | `#c239b3` | `#d161c4` |
| `colorPaletteLightGreenBackground1` | `#f2fbf2` | `#063004` |
| `colorPaletteLightGreenBackground2` | `#a7e3a5` | `#0b5a08` |
| `colorPaletteLightGreenBackground3` | `#13a10e` | `#13a10e` |
| `colorPaletteLightGreenForeground1` | `#11910d` | `#5ec75a` |
| `colorPaletteLightGreenForeground2` | `#0b5a08` | `#a7e3a5` |
| `colorPaletteLightGreenForeground3` | `#13a10e` | `#3db838` |
| `colorPaletteLightGreenBorderActive` | `#13a10e` | `#5ec75a` |
| `colorPaletteLightGreenBorder1` | `#a7e3a5` | `#13a10e` |
| `colorPaletteLightGreenBorder2` | `#13a10e` | `#3db838` |
| `colorPaletteMarigoldBackground1` | `#fefbf4` | `#463100` |
| `colorPaletteMarigoldBackground2` | `#f9e2ae` | `#835b00` |
| `colorPaletteMarigoldBackground3` | `#eaa300` | `#eaa300` |
| `colorPaletteMarigoldForeground1` | `#d39300` | `#f2c661` |
| `colorPaletteMarigoldForeground2` | `#835b00` | `#f9e2ae` |
| `colorPaletteMarigoldForeground3` | `#eaa300` | `#efb839` |
| `colorPaletteMarigoldBorderActive` | `#eaa300` | `#f2c661` |
| `colorPaletteMarigoldBorder1` | `#f9e2ae` | `#eaa300` |
| `colorPaletteMarigoldBorder2` | `#eaa300` | `#efb839` |
| `colorPaletteRedForegroundInverted` | `#dc5e62` | `#d13438` |
| `colorPaletteGreenForegroundInverted` | `#359b35` | `#107c10` |
| `colorPaletteYellowForegroundInverted` | `#fef7b2` | `#817400` |
| `colorPaletteDarkRedBackground2` | `#d69ca5` | `#590815` |
| `colorPaletteDarkRedForeground2` | `#420610` | `#d69ca5` |
| `colorPaletteDarkRedBorderActive` | `#750b1c` | `#ac4f5e` |
| `colorPaletteCranberryBackground2` | `#eeacb2` | `#6e0811` |
| `colorPaletteCranberryForeground2` | `#6e0811` | `#eeacb2` |
| `colorPaletteCranberryBorderActive` | `#c50f1f` | `#dc626d` |
| `colorPalettePumpkinBackground2` | `#efc4ad` | `#712d09` |
| `colorPalettePumpkinForeground2` | `#712d09` | `#efc4ad` |
| `colorPalettePumpkinBorderActive` | `#ca5010` | `#df8e64` |
| `colorPalettePeachBackground2` | `#ffddb3` | `#8f4e00` |
| `colorPalettePeachForeground2` | `#8f4e00` | `#ffddb3` |
| `colorPalettePeachBorderActive` | `#ff8c00` | `#ffba66` |
| `colorPaletteGoldBackground2` | `#ecdfa5` | `#6c5700` |
| `colorPaletteGoldForeground2` | `#6c5700` | `#ecdfa5` |
| `colorPaletteGoldBorderActive` | `#c19c00` | `#dac157` |
| `colorPaletteBrassBackground2` | `#e0cea2` | `#553e06` |
| `colorPaletteBrassForeground2` | `#553e06` | `#e0cea2` |
| `colorPaletteBrassBorderActive` | `#986f0b` | `#c1a256` |
| `colorPaletteBrownBackground2` | `#ddc3b0` | `#50301a` |
| `colorPaletteBrownForeground2` | `#50301a` | `#ddc3b0` |
| `colorPaletteBrownBorderActive` | `#8e562e` | `#bb8f6f` |
| `colorPaletteForestBackground2` | `#bdd99b` | `#294903` |
| `colorPaletteForestForeground2` | `#294903` | `#bdd99b` |
| `colorPaletteForestBorderActive` | `#498205` | `#85b44c` |
| `colorPaletteSeafoamBackground2` | `#a8f0cd` | `#00723b` |
| `colorPaletteSeafoamForeground2` | `#00723b` | `#a8f0cd` |
| `colorPaletteSeafoamBorderActive` | `#00cc6a` | `#5ae0a0` |
| `colorPaletteDarkGreenBackground2` | `#9ad29a` | `#063b06` |
| `colorPaletteDarkGreenForeground2` | `#063b06` | `#9ad29a` |
| `colorPaletteDarkGreenBorderActive` | `#0b6a0b` | `#4da64d` |
| `colorPaletteLightTealBackground2` | `#a6e9ed` | `#00666d` |
| `colorPaletteLightTealForeground2` | `#00666d` | `#a6e9ed` |
| `colorPaletteLightTealBorderActive` | `#00b7c3` | `#58d3db` |
| `colorPaletteTealBackground2` | `#9bd9db` | `#02494c` |
| `colorPaletteTealForeground2` | `#02494c` | `#9bd9db` |
| `colorPaletteTealBorderActive` | `#038387` | `#4cb4b7` |
| `colorPaletteSteelBackground2` | `#94c8d4` | `#00333f` |
| `colorPaletteSteelForeground2` | `#00333f` | `#94c8d4` |
| `colorPaletteSteelBorderActive` | `#005b70` | `#4496a9` |
| `colorPaletteBlueBackground2` | `#a9d3f2` | `#004377` |
| `colorPaletteBlueForeground2` | `#004377` | `#a9d3f2` |
| `colorPaletteBlueBorderActive` | `#0078d4` | `#5caae5` |
| `colorPaletteRoyalBlueBackground2` | `#9abfdc` | `#002c4e` |
| `colorPaletteRoyalBlueForeground2` | `#002c4e` | `#9abfdc` |
| `colorPaletteRoyalBlueBorderActive` | `#004e8c` | `#4a89ba` |
| `colorPaletteCornflowerBackground2` | `#c8d1fa` | `#2c3c85` |
| `colorPaletteCornflowerForeground2` | `#2c3c85` | `#c8d1fa` |
| `colorPaletteCornflowerBorderActive` | `#4f6bed` | `#93a4f4` |
| `colorPaletteNavyBackground2` | `#a3b2e8` | `#001665` |
| `colorPaletteNavyForeground2` | `#001665` | `#a3b2e8` |
| `colorPaletteNavyBorderActive` | `#0027b4` | `#546fd2` |
| `colorPaletteLavenderBackground2` | `#d2ccf8` | `#3f3682` |
| `colorPaletteLavenderForeground2` | `#3f3682` | `#d2ccf8` |
| `colorPaletteLavenderBorderActive` | `#7160e8` | `#a79cf1` |
| `colorPalettePurpleBackground2` | `#c6b1de` | `#341a51` |
| `colorPalettePurpleForeground2` | `#341a51` | `#c6b1de` |
| `colorPalettePurpleBorderActive` | `#5c2e91` | `#9470bd` |
| `colorPaletteGrapeBackground2` | `#d9a7e0` | `#4c0d55` |
| `colorPaletteGrapeForeground2` | `#4c0d55` | `#d9a7e0` |
| `colorPaletteGrapeBorderActive` | `#881798` | `#b55fc1` |
| `colorPaletteLilacBackground2` | `#e6bfed` | `#63276d` |
| `colorPaletteLilacForeground2` | `#63276d` | `#e6bfed` |
| `colorPaletteLilacBorderActive` | `#b146c2` | `#cf87da` |
| `colorPalettePinkBackground2` | `#f7c0e3` | `#80215d` |
| `colorPalettePinkForeground2` | `#80215d` | `#f7c0e3` |
| `colorPalettePinkBorderActive` | `#e43ba6` | `#ef85c8` |
| `colorPaletteMagentaBackground2` | `#eca5d1` | `#6b0043` |
| `colorPaletteMagentaForeground2` | `#6b0043` | `#eca5d1` |
| `colorPaletteMagentaBorderActive` | `#bf0077` | `#d957a8` |
| `colorPalettePlumBackground2` | `#d696c0` | `#5a003b` |
| `colorPalettePlumForeground2` | `#43002b` | `#d696c0` |
| `colorPalettePlumBorderActive` | `#77004d` | `#ad4589` |
| `colorPaletteBeigeBackground2` | `#d7d4d4` | `#444241` |
| `colorPaletteBeigeForeground2` | `#444241` | `#d7d4d4` |
| `colorPaletteBeigeBorderActive` | `#7a7574` | `#afabaa` |
| `colorPaletteMinkBackground2` | `#cecccb` | `#343231` |
| `colorPaletteMinkForeground2` | `#343231` | `#cecccb` |
| `colorPaletteMinkBorderActive` | `#5d5a58` | `#9e9b99` |
| `colorPalettePlatinumBackground2` | `#cdd6d8` | `#3b4447` |
| `colorPalettePlatinumForeground2` | `#3b4447` | `#cdd6d8` |
| `colorPalettePlatinumBorderActive` | `#69797e` | `#a0adb2` |
| `colorPaletteAnchorBackground2` | `#bcc3c7` | `#202427` |
| `colorPaletteAnchorForeground2` | `#202427` | `#bcc3c7` |
| `colorPaletteAnchorBorderActive` | `#394146` | `#808a90` |
