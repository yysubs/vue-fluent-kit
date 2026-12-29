# Vue Fluent Kit 代码、注释与文案规范

本规范面向人类开发者与 AI 编程助手，统一 **Vue Fluent Kit**（npm 包 `@yysubs/vue-fluent-kit`）的工程编码风格、薄封装架构红线、注释规则、面向用户的文案标准以及全仓代码审查与合并检查。本文件与项目根目录 [README.md](../README.md)、[components.md](./components.md)、[design-tokens.md](./design-tokens.md) 及项目协作约束配套生效。

> **规则优先级（由高到低）**：开发者最新确认的产品或架构裁定（含最新 ADR） > 项目根目录 `AGENTS.md` > 控件与变量规范文档（`docs/components.md`、`docs/design-tokens.md`、各组件 `README.md`） > 本规范文档。后续对全仓开展代码审查与分批整改时，以本规范为唯一准绳，不以历史既有代码或旧注释习惯作为豁免依据。
>
> **文档不可变边界**：活跃文档（`README.md`、`docs/*.md`、各组件 `README.md` 与 `AGENTS.md`）随代码演进同步维护；若仓库后续引入历史架构决策记录（`docs/adr/`），已定稿的历史 ADR 保留原正文不变，后续演进仅在原文末尾追加带日期与 PR 关联的「变更记录」章节。

---

## 1. 适用范围与生效边界

| 范围 | 目录 / 文件 | 适用要求 |
| --- | --- | --- |
| 组件库源码 | `src/components/`、`src/index.ts`、`src/custom-elements.ts` | 全量遵循代码、薄封装架构、JSDoc 注释与默认无障碍文案规则 |
| 主题与样式层 | `src/theme/`、`src/styles/`、`scripts/` | 全量遵循四层样式隔离、SSR/宿主防御、生命周期清理与注释规则 |
| 单元测试 | `src/**/*.{test,spec}.ts`、`src/test-setup.ts` | 全量遵循测试隔离、断言准确性、资源清理与注释规则；默认无障碍文案与三语断言须与源码同步 |
| 演示站点工程 | `src/demo/`、`index.html`、`vite.demo.config.ts`、`wrangler.jsonc` | 不进入库构建与 npm 发布，但全量遵循代码安全、三语文案、术语统一与注释规则 |
| 活跃文档 | `README.md`、`src/components/*/README.md`、`docs/*.md` | 随代码演进同步维护，严格对齐本规范术语与 `「」` 引号规则 |
| 设计资产归档 | `docs/design/` | 归档 Demo 改版设计规范、静态原型与本地图片资源；文档说明遵循本规范要求，不参与库构建与 npm 发布 |
| 构建产物 | `dist/`、`dist-demo/` | 自动生成且已在 `.gitignore` 忽略，严禁手工修改或提交 |

---

## 2. 代码与架构规范

### 2.1 编码与修改核心原则

编写新功能、修复缺陷或重构代码时，以下原则优先于局部防守细节，防止代码在反复打补丁中失控膨胀：

1. **克制与反过度防御**：只在真实调用边界与明确接口定义处做必要校验；禁止为脱离运行前提的极端假设叠空值判断、无触发场景的回退分支、吞错 `try-catch` 或未要求的双轨兼容代码；禁止以「以防万一」「未来可能用到」为由新增额外分支或依赖。
2. **新增功能优先复用**：实现新功能前先检索仓库内同类功能、公共工具函数、组件与状态模块，能直接复用或轻量扩展原有函数时禁止平行复制相似实现；同时避免为假想的未来扩展做过度抽象。
3. **Bug 修复先审架构与根因**：顺着调用关系与数据流排查根因，先确认职责划分与状态来源是否合理；若同一区域已有多次补丁叠加，优先收敛架构或重构边界，拒绝在有问题的结构上继续叠特判与局部补丁。
4. **最小依赖与直接决策**：依赖与配置仅安装或保留当前方案必需的最小项；目标清晰时采用单一最优解，仅在不可逆破坏、真歧义或核心前提缺失时停下确认。

### 2.2 文件格式与编译检查

1. **字符编码与空白**：
   - 全仓文本文件统一使用 **UTF-8（无 BOM）**、**LF（`\n`）** 换行符及**文件末尾单一换行**。
   - 除 Markdown 文件可能用于强制换行的特殊情况外，严禁在源码、样式、脚本与配置文件中保留行尾空白。
2. **缩进规范**：
   - 全仓代码与配置文件（`.ts`、`.vue`、`.css`、`.js`、`.mjs`、`.json`、`.jsonc`、`.yml`、`.yaml`、`.html`）统一采用 **2 空格缩进**，禁止混用 Tab 与空格。
3. **严格类型与构建检查**：
   - `tsconfig.json` 保持 `strict: true`、`isolatedModules: true`、`verbatimModuleSyntax: true` 与 `noEmit: true`；库类型产物通过 `tsconfig.build.json` 单独输出至 `dist/`（排除 `src/demo/**`、`src/test-setup.ts` 与测试文件）。
   - 每次提交与 PR 合并前，`pnpm build`、`pnpm build:demo` 与 `pnpm test` 必须全部通过，达到 **0 类型错误**、**0 构建报错**，并排查消除未预期的 `[Vue warn]` 运行时告警。
   - 仓库当前未配置独立 lint 或格式化脚本，规范核验以 TypeScript 严格检查、Vitest 单测及本规范第 5 节的自动化扫描命令为准，不要假定存在未配置的脚本命令。

### 2.3 TypeScript 与 Vue 3 编码规范

1. **导入秩序与类型导入**：
   - 在 `verbatimModuleSyntax: true` 下，纯类型导入与导出必须显式使用 `import type` / `export type`。
   - 导入语句按来源分组排列：Node 内置模块（统一带 `node:` 前缀） → 第三方依赖包 → 相对路径模块；同组按路径字母序排列，严禁保留未使用的导入。
   - 严禁保留未使用的局部变量、死函数参数、只写未读状态字段及不可达分支。
2. **类型安全与语法纪律**：
   - 严禁使用 `any`（包括显式 `any` 与隐式 `any`）；确需处理未知外部输入时使用 `unknown` 并通过类型谓词或条件判断收窄。
   - 严禁无依据的双重断言（如 `as unknown as T`）；如确因自定义元素 DOM 类型声明缺失需要断言，须收敛在最小范围或专用类型声明中并写明原因。
   - 严禁使用 `var`，一律使用 `const`（优先）或 `let`。
   - 所有 `if`、`else`、`for`、`while` 控制流语句块均必须保留大括号 `{}`，禁止省略大括号编写单行分支。
3. **Vue 3 SFC 规范**：
   - 所有组件统一使用 `<script setup lang="ts">`，通过基于 TypeScript 类型的 `defineProps<...>()`、`defineEmits<...>()` 与 `withDefaults(...)` 声明接口。
   - 组件文件名与导出组件名统一使用 `Vfk*` 前缀（PascalCase，如 `VfkButton.vue`），目录名使用 kebab-case（`src/components/<name>/`）；`types.ts` 中的公开 Props / Emits / 选项类型以对应组件名为前缀（如 `VfkButtonProps`）。
   - 显式管理属性转发边界：使用 `defineOptions({ inheritAttrs: false })` 或显式 `v-bind="$attrs"` 时，确保纯逻辑或样式控制 prop 不会意外泄漏为原生 DOM 属性。
   - 模板中避免复杂内联表达式与副作用计算，派生状态统一集中到 `computed`。
4. **依赖与分层隔离红线**：
   - **最小依赖原则**：`vue` 保持为 `peerDependencies`（`^3.5.0`），运行时 `dependencies` 仅保留 `@fluentui/web-components` 与 `@fluentui/tokens`；未先讨论并验证可行前，严禁新增任何第三方运行时依赖。
   - **库与演示站单向隔离**：`src/demo/` 可以引用库源码，但 `src/components/`、`src/theme/`、`src/styles/`、`src/index.ts`、`src/custom-elements.ts` 及 `tsconfig.build.json` 严禁反向引用 `src/demo/` 下的任何模块或样式。

### 2.4 薄封装架构、Shadow DOM 与样式四层红线

1. **薄封装与导出入口一致性**：
   - 控件底层优先封装官方 `@fluentui/web-components` 对应自定义元素（`<fluent-*>`），保留官方原生交互、键盘导航与无障碍实现，聚焦 `v-model` 双向绑定、TypeScript 类型提示、默认属性统一与 Design Tokens 主题层；仅在官方 Web Components 未提供对应元素时采用 Light DOM 实现并遵循 Fluent 2 规范。
   - 每个组件独立维护于 `src/components/<name>/`（包含 `Vfk*.vue`、`types.ts`、`index.ts`、`*.spec.ts` 与 `README.md`）。
   - 自定义元素注册仅在对应组件按需导入路径触发，禁止在根入口或工具模块中无条件触发无关副作用；新增或调整组件时，必须同步保持 4 处入口严格一致：
     1. `src/index.ts`（根入口汇总导出）；
     2. `vite.config.ts`（`build.lib.entry` 多入口配置）；
     3. `package.json` 的 `exports` 子路径映射；
     4. `package.json` 的 `sideEffects` 清单（包含自定义元素注册的入口及共享 chunk 须保留在内，避免打包器误删注册逻辑）。
   - `src/custom-elements.ts` 导出的 `isFluentCustomElement` 与 `vite.config.ts`、`vite.demo.config.ts` 中的自定义元素判定规则保持统一规则。
2. **Shadow DOM 边界与零 `<style scoped>` 红线**：
   - 严禁在组件库源码中使用 `<style scoped>`。
   - 外层 Light DOM 辅助样式类统一使用 `vfk-` 前缀，避免与业务项目类名冲突。
   - Shadow DOM 样式覆盖严格遵守两级优先级：优先通过 Design Tokens（CSS 自定义属性，变量名与取值以 `docs/design-tokens.md` 为准），其次通过官方公开 `::part()` 选择器；**严禁通过脚本访问、查询或修改 `shadowRoot`，严禁依赖官方未公开的内部 DOM 结构或私有类名**。
3. **样式四层职责隔离（`src/styles/`）**：
   - `tokens.css`：由 `@fluentui/tokens` 生成的 Fluent 2 浅色/深色语义变量参考标准，严禁在其中混入业务组件样式或硬编码品牌覆盖。
   - `brand.css`：品牌色、圆角与字体覆写入口；库默认仅提供 Fluent 2 中性与官方蓝配置，业务品牌色由使用方按需覆盖，库内禁止硬编码特定业务品牌色。
   - `surfaces.css`：Acrylic（亚克力）与 Mica（云母）材质变量与工具类。
   - `components.css`：薄封装组件的外层轻量布局与辅助样式。
   - 四层文件由 `src/styles/index.css` 统一汇总，并在 `pnpm build` 阶段由 `scripts/copy-style.mjs` 合并输出至 `dist/style.css`；新增样式必须归属正确层级，严禁跨层堆砌或重复定义变量。
4. **主题切换、无障碍与媒体查询红线**：
   - `useTheme()` 默认模式为 `system`（跟随系统），纯样式引入时 `:root` 为浅色；全局根节点与 `<VfkThemeProvider>` 统一通过 `data-vfk-theme="light" | "dark"` 控制主题，严禁私自引入第二套主题属性。
   - 保留官方键盘焦点环（`colorStrokeFocus2` 与 `colorStrokeFocus1`）；禁用态统一使用 `colorNeutralBackgroundDisabled`、`colorNeutralForegroundDisabled` 与 `colorNeutralStrokeDisabled`；支持 `disabledFocusable` 的控件须保持键盘焦点可达并阻断业务点击与提交事件。
   - 样式须妥善适配 `@media (forced-colors: active)`、`@media (prefers-reduced-motion: reduce)` 与 `@media (prefers-reduced-transparency: reduce)`；数字对齐场景（计数、时间、百分比、表格数字）启用 `font-variant-numeric: tabular-nums`。
5. **预览与部署配置红线**：
   - `wrangler.jsonc` 必须保留 `"previews": {}` 配置块，且 `assets`、`compatibility_date` 等字段保留在顶层，避免分支预览部署失败。

### 2.5 边界防御、状态一致性、性能与安全红线

1. **DOM 注入与动态执行安全**：
   - 全仓（含组件源码、主题脚本、构建脚本与 `src/demo/`）严禁使用 `v-html`、`innerHTML`、`outerHTML`、`insertAdjacentHTML`、`document.write`、`eval` 与 `new Function`。
   - 动态内容一律通过 Vue 模板插值、受控属性绑定或标准 DOM API（`document.createElement`、`textContent`）构建；动态链接 `href` 与样式值须防止危险协议或未校验拼接。
2. **宿主环境与 SSR 防御**：
   - 访问 `window`、`document`、`navigator`、`matchMedia`、`localStorage` 或 `getComputedStyle` 前必须判断宿主对象存在（如 `typeof window === 'undefined'`），确保库代码在 SSR 或非浏览器导入环境下不抛 `ReferenceError`。
3. **数值、区间与双向绑定防御**：
   - 浮层坐标定位（`VfkPopover`、`VfkTooltip` 等）与数值型控件（`VfkSlider`、`VfkProgressBar`、`VfkRatingDisplay`、`VfkCounterBadge` 等）的计算须拦截 `NaN`、`Infinity` 与非法上下界（如 `min > max`、`step <= 0`）。
   - 非法或未初始化数值不得静默退化为破坏性极值，须回落至文档约定的安全默认值并保持行为与规格一致。
   - `v-model` 同步逻辑须避免受控值回写引发递归更新或重复派发 `update:modelValue`；自定义元素属性同步须区分 `undefined`、`false` 与空字符串语义。
4. **生命周期清理与静止零功耗**：
   - 组件或组合式函数注册的 `window` / `document` 事件监听、`MediaQueryList` 监听、`ResizeObserver`、`IntersectionObserver`、`MutationObserver`、`requestAnimationFrame` 以及 `setTimeout` / `setInterval`，必须在 `onUnmounted` / `onScopeDispose` 或关闭/收敛当帧成对解除与清理。
   - 静止态或隐藏态（如关闭后的 `VfkPopover`、`VfkDialog`、`VfkDrawer`、`VfkToast`）严禁残留活跃定时器、滚动画布监听或每帧回调。
5. **异步竞态与互斥保护**：
   - 涉及异步操作的状态切换（如延迟关闭 Toast、异步复制示例代码、搜索筛选防抖或异步数据回调），须具备卸载检查或请求序号保护，防止过期回调覆写最新状态；互斥操作在 `try / finally` 中恢复可用态。
6. **导入、解析与配置转换严禁静默丢弃与伪成功**：
   - 解析外部主题令牌、配置对象或示例数据时，遇到必填键缺失、类型不匹配或结构非法，严禁静默丢弃后继续覆写现有状态，更禁止丢空后捏造占位记录并返回成功。
   - 有效条目为 0 或前置结构校验失败时，必须显式报错并阻断写入；仅在明确允许局部容错跳过的场景下可跳过非法条目，且须返回跳过计数或告警明细，严禁以纯成功状态吞掉异常。
7. **单一真源与死代码零容忍**：
   - 自定义元素前缀清单、品牌预设色板、Token 名称映射、Demo 导航清单与组件目录不得跨多文件手动复制导致漂移。
   - 重构后废弃的辅助函数、兼容分支、闲置 CSS 变量、无用样式类与未导出死代码必须随对应 PR 同步清理。

### 2.6 测试、脱敏与 Git / PR 协作规范

1. **单元测试隔离与资源零泄漏**：
   - 单测使用 Vitest + `@vue/test-utils`（`jsdom` 环境），统一存放于 `src/**/*.{test,spec}.ts`。
   - 挂载到 `document.body` 的浮层、抽屉、对话框、Toast 用例及修改 `document.documentElement` 主题属性、品牌变量或使用 `vi.useFakeTimers()` 的用例，必须在 `afterEach` 中执行 `wrapper.unmount()`、恢复 DOM / 主题状态与 `vi.useRealTimers()`，杜绝跨用例状态污染。
2. **断言准确性与语义命名**：
   - 断言必须验证真实接口与行为目标（例如底层自定义元素属性/事件、`v-model` 回传值、键盘交互、`aria-*` 无障碍属性、禁用态拦截与边界输入），避免只断言外层容器存在。
   - 修改组件默认无障碍文案或公开接口时，必须同步更新对应单测断言。
   - 测试文件、套件与用例名称须采用清晰稳定的行为描述，禁止保留开发阶段代号（如 `Phase2*`、`Step1*`），禁止出现用例名与实际断言结论相反的反向命名。
   - 测试输出应保持整洁，不得放任未解释的 `[Vue warn]` 告警堆积。
3. **隐私与示例数据脱敏**：
   - 源码、注释、文档、单测与 `src/demo/` 示例数据中，严禁出现真实公网 IP、开发者或用户的实测住址/区县、个人邮箱、真实账号/令牌与本机绝对路径（如 `/Users/...`、`C:\Users\...`）。
   - 示例 IP 统一使用 RFC 5737 保留段（`192.0.2.0/24`、`198.51.100.0/24`、`203.0.113.0/24`），示例域名使用 RFC 2606 保留域名（如 `example.com`），示例邮箱使用 `user@example.com` 类占位地址。
4. **分支、提交、PR 与发布流程**：
   - **独立任务分支**：每个任务必须从最新 `master` 切出独立分支（如 `feat/<control>`、`fix/<topic>`、`refactor/<topic>`、`docs/<topic>`），严禁直接推送 `master`。
   - **提交信息规范**：分支内普通提交、PR 标题与 Squash Merge 合并标题统一遵循 Conventional Commits（`feat:` / `fix:` / `refactor:` / `docs:` / `test:` / `chore:` 等），类型前缀后统一使用**简体中文短句**（除组件名、路径、代码标识等必要技术词外，不使用英文句子）；**严禁写 commit body、长文说明或 `Co-authored-by` 尾注**（使用 `gh pr merge` 时若仓库默认拼接原始提交信息，显式传入 `--subject "... (#N)"` 与 `--body ""`）。
   - **PR 正文规范与返工止损**：
     - PR 正文统一使用简体中文编写，只写功能要点与边界，不写实现细节流水账，推荐结构：
       1. **业务目标与关联**（说明要解决的问题及关联 Issue，如 `Closes #N`）；
       2. **已裁定范围边界（本 PR 明确不做）**；
       3. **用户 / 调用方可感知的变更与验收场景**（直接作为评审与预览实测清单）；
       4. **待实机验证项 / 预览与核查说明**（按需，包含分支预览地址及未覆盖边界；无则省略）。
     - **明确不写**：逐文件 / 逐函数 / 逐变量的代码改法清单；CI Checks 已展示的例行检查日志、用例计数与构建指纹（仅无 CI 或存在特殊跳过条件时注明）；多轮评审的修改流水账（迭代后直接更新正文反映当前最终行为与边界）。
     - **单 PR 粒度与返工止损**：无强依赖的底层改造与演示站 UI 改动尽量拆开；同一 PR 连续经历 **2 轮以上**审查修改，或出现新增补丁在下一轮被推翻 / 回退时，停止继续叠加提交，先退一步核对设计前提与职责划分，再决定收敛方案或拆分 PR。
   - **并行实测、克制审查与合并收尾**：
     - 具备最新提交对应的分支预览地址（`https://<branch>.vfk.yysubs.com`）或本地服务时，评审应并行执行代码核查与浏览器交互实测（核验真实交互、异常提示、深浅色与窄屏布局）。
     - 按「目标与已裁定边界 → 设计方向与架构根因 → 局部代码」顺序审查；严禁对已明确排除项提阻塞意见；提修改建议前核对调用关系副作用；复审聚焦上一轮阻塞项是否落实与本轮改动是否引入回归，不把非高危细节升级为新阻塞项；无明确正确性故障、真实安全 / 脱敏风险、接口破坏或构建测试失败时应明确放行。
     - **合并策略**：除非用户明确下达「审核并合并」指令且审查无阻塞，否则默认等待用户手动测试并明确回复「测试通过」后再执行 Squash Merge 至 `master`；合并后立即删除远程与本地功能分支，切回 `master` 执行 `git pull --ff-only origin master` 与 `git fetch --prune origin`。
   - **发布边界**：日常合并 PR 到 `master` 不会触发 npm 发版，仅在确认版本号并推送 `v*` 附注 Tag 后，由 `.github/workflows/release.yml` 经 npm OIDC Trusted Publishing 自动发布。

---

## 3. 注释与技术文档规范

### 3.1 只写两类注释、只写当前事实与设计原因

源码注释仅写两类内容：**挂在公开声明上的 JSDoc（入参、Props 字段、Emits、返回值及导出 API 说明）**，以及**从函数名或代码结构中读不出的设计原因、关键边界与不变量**。模块级背景与使用说明统一写进对应文档（`src/components/<name>/README.md`、`docs/components.md`、`docs/design-tokens.md`），不塞进源码文件头注释。

严禁把代码注释写成变更日志、联调流水账或历史对比：

- **禁止迁移与历史对照叙事**：删除诸如「旧版曾经…」「原方案…」「原来分两处写、现在合并…」「PR #12 新增…」「不再使用…」「改用…」等表述，直接陈述当前实现与设计依据。
- **禁止内部阶段编号与日期流水账**：删除 `Phase 1`、`Step 2`、`MVP`、`TODO(日期)`、`2026-xx-xx 实测` 等过程标签；为未来能力预留的扩展点统一写为「为后续扩展预留」并说明预期用途。
- **正向陈述优先，避免冗余否定**：优先直接说明生效条件与执行动作，避免用否定句列举「未触发时不执行某操作」；仅当「不执行某动作」本身属于反直觉的刻意设计、安全/并发红线或防踩坑不变量时保留否定写法并简述原因。
- **克制降噪，不复述代码**：命名与控制流已直观表达逻辑的自解释代码不加逐行翻译式注释；行内与块注释优先 1 句话点明设计原因或边界陷阱；公开 API 注释同样求精。
- **禁止模板残留与无意义注释**：删除仅复述代码字面含义的注释（如 `// 设置值为 true`、`// 返回结果`）以及 IDE / 模板自动生成的无意义英文说明。

### 3.2 客观书面语体与禁用词替换基准

代码注释、测试说明与技术文档正文须使用平实、客观、准确的工程书面语，严禁使用口语、情绪化措辞以及非通用行业黑话。常见替换基准如下：

| 禁用口语 / 行业黑话 | 规范书面替换 |
| --- | --- |
| `兜底` / `兜一下` | `回退` / `保护` / `默认处理` / `上限保护` |
| `缺省` | `默认` / `未指定` |
| `走一遍` / `走流程` / `落地` / `落盘` | `执行` / `采用` / `实施` / `写入` / `保存` |
| `门禁` / `门控` / `护栏` / `守卫` | `检查` / `节流` / `限制` / `入口判断` |
| `基线` / `水位` / `底座` | `参考标准` / `阈值` / `基础模块` |
| `闭环` / `链路` / `拉齐` / `沉淀` / `收口` / `打通` | `主流程` / `流程` / `同步` 或 `统一` / `整理` / `收尾` / `串联` |
| `口径` / `契约` / `心智模型` / `脚手架` / `透传` / `对账` | `统计规则` / `接口定义` / `结构理解` / `构建或辅助脚本` / `原样转发` / `按名校对` |
| `顺手` / `顺便` | `同步` / `同时`（或省略修饰直接陈述动作） |
| `没跑起来` / `没起来` / `灰着` | `未启动` / `未运行` / `处于禁用状态` |
| `冲掉` / `盖掉` / `压过` | `覆盖` / `覆写` |
| `关掉` / `摘掉` / `清掉` / `删掉` / `挡掉` / `拦掉` / `吃掉` | `关闭` / `移除` / `清除` / `删除` / `过滤` / `拦截` / `忽略` 或 `消费` |
| `算不出` / `拿不到` / `读不到` / `打不开` / `连不上` | `无法计算` / `无法获取` / `无法读取` / `无法打开` / `无法连接` |
| `糊成一团` / `撑爆` / `撑大` / `打脸` / `炸了` / `崩掉` / `拖垮` | `排版错位` / `条目过多` / `体积膨胀` / `相互冲突` / `抛出异常` / `异常终止` / `阻塞` |
| `回包` / `手改` / `写死` | `返回结果` / `人工编辑` / `硬编码` |
| `本来` / `干脆` / `白跑` / `白丢` / `白刷` / `照样` | `本身` / `直接` / `无效执行` / `无效触发` / `仍会` |

### 3.3 JSDoc 覆盖与事实零背离

1. **覆盖范围**：
   - 所有公开导出类型（`src/components/<name>/types.ts`、`src/theme/types.ts`）的每个字段，以及公开导出函数/组合式函数（`useTheme`、`setVfkTheme`、`applyBrandTokens`、`resetBrandTokens`、`isFluentCustomElement` 等）的入参、返回值与非显而易见行为，须配备清晰准确的 JSDoc。
   - 非显而易见的常量（如焦点延迟阈值、浮层默认偏移像素、CSS 变量映射表）须写明单位与来源依据。
2. **摘要写法**：
   - JSDoc 首行摘要使用动宾短语概括功能，不写完整句子，不加句号（如「切换全局主题模式」「应用自定义品牌色」）。
   - `@param`、`@returns` 与异常说明仍按完整句子书写，并以全角句号 `。` 结尾。
3. **历史文件局部修改边界**：
   - 在历史遗留文件中按要求为指定类型或成员补充注释时，补全范围仅限于本次涉及的类型及其公开成员，不顺带修改同文件其他未注释部分。
4. **事实严格一致**：
   - JSDoc 与组件 `README.md` 中描述的 prop 名称、类型、默认值、事件名、插槽名、CSS 变量名及数值边界必须与源码实现完全一致；每次改动实现时必须先更新规格文档，再同步校准代码与 JSDoc，严禁保留与实现矛盾的旧说明。
5. **标签语法整洁**：
   - JSDoc 标签统一使用标准形式（`@param`、`@returns`、`@default`），不写空标签，不与 TypeScript 类型声明重复堆砌冗余类型注解（TS 文件中 `@param` 可省略 `{type}`）。

### 3.4 文档先行与文档边界

1. **文档先行原则**：修改或新增控件前先更新对应规格文档——已实现控件规格维护在 `src/components/<name>/README.md`，组件总索引与导出入口维护在 `docs/components.md`，设计变量变更维护在 `docs/design-tokens.md`，实现严格跟着文档走。
2. **目录与排序同步**：每完成一个控件，同步补齐 `docs/components.md` 索引表与 `src/demo/` 对应演示页、三语词条与路线图状态，控件列表与演示导航按首字母排序。
3. **历史 ADR 不可回溯篡改**：若仓库后续引入 `docs/adr/`，已定稿的历史架构决策记录保持原正文不变，仅在方案发生重大演进时于文件末尾追加带日期的「变更记录」章节。

### 3.5 注释与文档标点、引号规范

1. **直角引号原则**：代码注释及中文技术文档正文中的中文引号一律使用直角引号 `「」`（嵌套内层使用 `『』`），严禁使用全角弯引号（`“`、`”`、`‘`、`’`），严禁在纯中文句子中穿插英文半角直引号 `""`。
2. **禁止引号内嵌加粗**：Markdown 中禁止在 `「」` 内部嵌套加粗标记（应写 `「设置」` 或 `**「设置」**`，禁写 `「**设置**」`）。
3. **句号、省略号与空格**：
   - 完整陈述句（含 `@param`、`@returns` 与异常说明）以全角句号 `。` 结尾；JSDoc 首行摘要为动宾短语，不加句号；仅由数个词构成的短字段标签可省略句号，但同一接口或列表中须前后一致。
   - 中文省略号统一使用 `…`（禁止 `...`），且 `…` 后不加多余空格。
   - 中文与英文单词、阿拉伯数字之间加半角空格（如 `Vue 3 薄封装`、`16 级品牌色`、`8 px`）；中文词语之间严禁人为加入空格。

---

## 4. 文案规范

本节覆盖组件库内置无障碍默认文案，以及 `src/demo/` 在线演示站点的简体中文（`zh-CN`）、繁体中文（`zh-TW`）与英文（`en-US`）三语界面文案。

### 4.1 语体原则、反馈分级与底层细节屏蔽

所有面向使用者的界面与提示文案须满足「简洁、客观、可行动」三项原则，并用普通说法表达，不夹杂行业黑话或口语：

- **组件内置无障碍文案**：
  - 组件内置无障碍默认文案（如对话框/消息条的「关闭」、搜索框的「清除」、标签的「移除」等）默认使用简体中文，保持简短准确。
  - 组件库不内置自动翻译机制，凡含内置无障碍文案的组件必须提供对应 prop（如 `closeLabel`、`dismissLabel`、`clearLabel`）供业务方按目标语言覆盖，禁止写死不可替换的文本。
- **反馈载体与打断级别**：
  - **无需额外提示**：操作结果已在页面中直接可见（如开关切换、触发文件下载）时，不额外弹窗打断。
  - **非阻塞轻提示**：常规成功反馈与低干扰提醒使用 Toast 或局部状态，不阻断当前操作流。
  - **阻塞式模态弹窗**：Dialog / Alert / Confirm 仅用于阻断性错误、不可逆风险确认或必须停下阅读处理的异常，禁止在常规成功操作上强弹模态框。
- **按结果分级控制详略与禁止伪成功**：
  - **全部成功**：仅写简短成功短语（如「保存成功」「已复制」「已重置」），不堆砌处理明细、耗时或无事汇报（仅统计类批量操作可保留简短计数，如「已清理 12 项」）。
  - **部分成功 / 警告**：仅给简短异常摘要，具体明细放入列表或面板，不塞进瞬态提示。
  - **失败 / 阻断**：交代具体原因与 1 句明确操作建议；已定位到具体缺失或冲突对象时，必须直接列出对象名称。
  - **禁止伪成功**：有效条目为 0、关键数据被跳过或实际未生效时，严禁展示纯成功文案，必须降级为警告或错误提示。
- **同屏去重与克制说明**：
  - 同一状态告警在同一视口内只保留单一展示位；卡片或分组标题不与页面主标题重复；控件本身表意清楚时不堆砌辅助说明文字；不可逆确认弹窗第一句直接点明核心后果。
- **远端错误消息防穿透清洗**：
  - 源自外部接口或异常对象的错误文本渲染至界面前，须过滤换行与制表符等控制字符并限制最大长度（如 `160` 字符以内，超出以 `…` 截断），避免堆栈或 HTML 破坏布局。
- **禁止出现在用户可见文案中的写法**：
  - 行业黑话与口语：`落盘`、`缺省`、`兜底`、`还没有`（改「尚未」或「暂无」）、`不到 1`（改「不足 1」）、`稍候`（改「稍后」）、`凭证`（统一用「凭据」）、`其它`（统一用「其他」）。
  - 内部开发过程词：`Phase 1`、`Step 2`、`MVP`、`待后续 PR`、`联调`、`占位文案`。
  - 原始技术泄露：演示页交互提示不得直接把未清洗的原始异常堆栈或未处理的 `undefined` / `[object Object]` 渲染到界面。

### 4.2 项目统一术语对照表

全仓文档、组件默认无障碍文案与 `src/demo/` 三语文案须遵循统一术语规则，避免同义混用：

| 概念范畴 | 简体中文标准写法 | 繁体中文对应 | 英文对应 | 禁止或需替换的非标写法 |
| --- | --- | --- | --- | --- |
| 项目名称 | `Vue Fluent Kit` / `@yysubs/vue-fluent-kit` | `Vue Fluent Kit` / `@yysubs/vue-fluent-kit` | `Vue Fluent Kit` / `@yysubs/vue-fluent-kit` | 拼写变体或简写混作产品主标题 |
| 设计规范 | `Fluent 2` | `Fluent 2` | `Fluent 2` | `FluentUI 2`、`Fluent v2` |
| 设计变量 | `Design Tokens` / `设计令牌` | `Design Tokens` / `設計令牌` | `Design Tokens` | 同页混用「设计 Token」「样式变量」「设计标记」 |
| 主题模式 | `浅色` / `深色` / `跟随系统` | `淺色` / `深色` / `跟隨系統` | `Light` / `Dark` / `System` | 混用「亮色」「日间」「暗黑」「夜间」「自动」 |
| 材质表面 | `Acrylic`（亚克力）/ `Mica`（云母） | `Acrylic`（壓克力）/ `Mica`（雲母） | `Acrylic` / `Mica` | 音译不一致或大小写混乱 |
| 品牌色预设 | `品牌色预设` | `品牌色預設` | `Brand presets` | 混用「主题色模板」「配色方案」 |
| 控件基础状态 | `默认` / `禁用` / `只读` / `必填` | `預設` / `停用` / `唯讀` / `必填` | `Default` / `Disabled` / `Read-only` / `Required` | `缺省`、`不可用`、`只读态` 混用 |
| 成对操作动词 | `复制代码` / `已复制`、`展开代码` / `收起代码`、`打开` / `关闭`、`清除`、`重置` | `複製程式碼` / `已複製`、`展開程式碼` / `收合程式碼`、`開啟` / `關閉`、`清除`、`重設` | `Copy code` / `Copied`, `Show code` / `Hide code`, `Open` / `Close`, `Clear`, `Reset` | 混用「拷贝」「清空」「恢复出厂」 |
| 暂未实现状态 | `规划中` / `待实现` | `規劃中` / `待實作` | `Planned` | `随 Phase X 提供`、`以后再做` |
| 固定用字 | `其他`、`默认`、`尚未`、`暂无`、`移除` | `其他`、`預設`、`尚未`、`暫無`、`移除` | — | `其它`、`缺省`、`还没有`、`没有` |

### 4.3 三语文案一致性要求（`src/demo/i18n/`）

1. **键集合完全对齐**：`zh-CN`、`zh-TW` 与 `en-US` 三套词条对象的键结构必须完全一致，禁止某语种缺失词条、多出孤立死键或回落显示原始键名。
2. **语种纯净与地道**：
   - `zh-TW` 须使用符合繁体中文习惯的技术用词（如「程式碼」「元件」「預設」「停用」「複製」），禁止直接照搬简体术语或漏转简体字。
   - `en-US` 须使用自然准确的英文技术表达，遵循句首大写（Sentence case）规则（专有名词与组件名保留原大小写），禁止机翻直译或混入中文标点。
3. **语义色调分级一致**：演示站点及组件示例中的状态提示须与语义严格匹配（中性、信息、成功、警告、错误），不得将警告提示用错误色展示或定义闲置状态颜色变量；模态弹窗（`VfkDialog` / Confirm）与 `VfkToast`、`VfkMessageBar`、`VfkBadge` 须完整保留并区分语义色调级别，禁止移除级别参数导致全部渲染为同款中性样式。

### 4.4 标点、引号、空格与句末句号（强制二分）

1. **中文标点与引号**：
   - 中文文案中的界面名称、按钮名称、属性说明强调统一使用直角引号 `「」`（如 `点击「重置」恢复默认品牌色`）；英文文案使用标准英文双引号 `""`。
   - 省略号中文用 `…`，禁止 `...`；路径连接用 ` → `；并列短信息分隔用 ` · `；数值范围用 `–`（如 `0–100`）；选项并列用 ` / `。
   - 中文与英文单词、阿拉伯数字之间加半角空格（如 `支持 Vue 3`、`共 40 个控件`、`圆角 8 px`）；中文词语之间严禁人为加入空格，键值对型短徽章使用全角冒号连接（如 `当前主题：浅色`），禁止写成 `当前主题 浅色`。
2. **句末句号规则（强制二分）**：
   - **不加句号**：页面标题、章节标题、卡片标题、按钮标签、徽章文案、表格表头、单行副标题、单行控件说明、Tooltip 短提示、顶部/角标瞬态提示（Toast 单行短消息）。
   - **必须加句号**：多句完整说明段落、引导步骤说明、完整表单校验错误提示句，以及代码抛出的完整中文异常描述（英文对应使用 `.`）。

---

## 5. 全仓代码审查流程、提交前自查清单与自动化扫描命令

### 5.1 全仓代码审查「三段式」机制

对本仓库执行全仓代码审查与规范化治理时，严禁未经盘点直接跨全仓大改，必须严格执行「分范围只读审核 → 歧义收束裁定 → 按依赖分批整改」三段式流程：

1. **分范围只读审核**（只读不改代码，输出带精确文件路径与行号的量化问题清单及文案耦合测试映射表）：
   - **范围 1：组件库核心层**：`src/components/`、`src/index.ts`、`src/custom-elements.ts`（薄封装红线、`shadowRoot` / `<style scoped>` 扫描、`v-model` 与边界防御、无障碍与 `disabledFocusable`、导出与 `sideEffects` 对齐、JSDoc 事实一致性）。
   - **范围 2：主题与样式四层**：`src/theme/`、`src/styles/`、`scripts/`（四层职责边界、`docs/design-tokens.md` 对齐、SSR 宿主环境判断、监听清理、媒体查询适配）。
   - **范围 3：演示站与三语文案**：`src/demo/`、`index.html`（三语键对齐、繁简英纯度、术语与标点一致、DOM 注入安全、首字母排序、与设计稿规范一致）。
   - **范围 4：单测与工程配置**：`src/**/*.{test,spec}.ts`、`src/test-setup.ts`、`package.json`、`vite*.config.ts`、`tsconfig*.json`、`wrangler.jsonc`（用例清理与零泄漏、Vue 告警清零、断言真实性、配置一致性）。
   - **范围 5：活跃文档**：`README.md`、`src/components/*/README.md`、`docs/`（文档与源码事实一致、术语与引号统一、死链与过时描述清理）。
2. **歧义收束与裁定**：将发现的破坏性改动、公共 API 调整、默认行为变更或大规模删除项收束为清晰的待裁定清单，交由开发者确认后再动代码。
3. **按依赖自底向上分批整改**：按「工具与样式层 → 组件核心层 → 演示站与三语文案 → 测试与文档收尾」拆分为职责单一的小 PR，每批均须全绿通过构建、单测与扫描后再送审。

### 5.2 提交前 / PR 合并前自查清单

#### 构建、测试与发布卫生

- [ ] `pnpm build` 通过，无 TypeScript 类型报错与产物生成异常。
- [ ] `pnpm build:demo` 通过，`wrangler.jsonc` 保留 `"previews": {}` 且顶层配置完整。
- [ ] `pnpm test` 全量通过，无新增 `[Vue warn]` 或未清理 DOM / 定时器状态泄漏。
- [ ] 新增或调整组件时，`src/index.ts`、`vite.config.ts`、`package.json`（`exports` 与 `sideEffects`）四处严格一致，必要时经 `npm pack --dry-run --ignore-scripts` 核对发包内容。

#### 架构、红线与安全

- [ ] 新增功能已优先复用或轻量扩展仓库既有模块，无平行重复实现或过度抽象；Bug 修复直击根因且未在旧补丁上继续叠特判，无无触发回退分支及未要求的双轨兼容代码。
- [ ] 未新增未经讨论的第三方运行时依赖；`src/components/`、`src/theme/`、`src/styles/` 未反向引用 `src/demo/`。
- [ ] 组件库无 `<style scoped>`，无脚本访问或修改 `shadowRoot`，外层辅助类统一 `vfk-` 前缀，样式四层职责清晰。
- [ ] 无 `v-html`、`innerHTML`、`outerHTML`、`insertAdjacentHTML`、`document.write`、`eval`、`new Function`；无显式或隐式 `any` 与 `var`。
- [ ] 宿主对象访问（`window` / `document` / `matchMedia` 等）具备环境判断；数值与定位计算拦截 `NaN` / `Infinity` 与非法区间；所有事件监听、Observer、定时器与帧回调均在卸载时成对清理。
- [ ] 外部令牌、配置与示例数据解析无静默丢弃、无捏造占位记录或伪成功；有效条目为 0 时显式报错，允许跳过的场景返回跳过计数或告警明细。
- [ ] 无废弃分支、死参数、闲置 CSS 变量与未使用导入。

#### 注释、文案与 Git 卫生

- [ ] 公开类型字段与导出 API 具备准确 JSDoc 且与源码、`README.md` 事实一致；注释克制降噪、正向陈述优先，无迁移历史叙事、阶段编号、口语词、黑话与生硬直译词（`落盘` / `缺省` / `兜底` 等）。
- [ ] 全仓中文注释与文案均使用直角引号 `「」`，0 处全角弯引号 `“”` / `‘’`，无 `「**...**」` 嵌套加粗，省略号统一 `…`。
- [ ] 反馈载体与详略分级准确：常规成功不强弹模态框、无伪成功与同屏重复告警；失败与阻断弹窗保留警示色调并列出已定位的具体对象；组件内置无障碍文案均支持对应 prop 覆写；`src/demo/i18n/` 三语键完全对齐、术语与句末句号合规、控件列表按首字母排序。
- [ ] 源码、注释、文档、单测与演示数据均无真实公网 IP、个人住址、个人邮箱、真实令牌或本机绝对路径。
- [ ] PR 正文仅写业务目标与关联、已裁定范围边界（明确不做）、用户 / 调用方可感知变更与验收场景及按需预览与待实机验证项，不写逐文件改法清单、CI 例行通过日志或多轮评审流水账。
- [ ] 文件均为 UTF-8（无 BOM）、LF 换行、末尾单一换行且代码无行尾空白；从 `master` 切出独立分支，提交、PR 标题与 Squash Merge 标题统一为简体中文 Conventional Commits 单行标题（无 body、无 `Co-authored-by`）。

### 5.3 自动化扫描命令集

以下命令在仓库根目录执行（依赖 `python3` 与 `rg`），用于提交前自查与全仓审查初筛（排查结果须人工结合上下文复核，排除本规范文档中的反例对照表与合法语法场景）：

#### 1. 文件编码、LF 换行与行尾空白检查

```bash
python3 -c '
import pathlib, sys

exts = {".ts", ".vue", ".css", ".js", ".mjs", ".json", ".jsonc", ".yml", ".yaml", ".md", ".html"}
ignore_dirs = {".git", "node_modules", "dist", "dist-demo", ".wrangler", ".vite", "coverage"}
errors = []

for p in sorted(pathlib.Path(".").rglob("*")):
    if not p.is_file() or any(part in ignore_dirs for part in p.parts):
        continue
    if p.suffix not in exts:
        continue
    raw = p.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        errors.append(f"{p}: UTF-8 BOM detected")
    text = raw.decode("utf-8")
    if "\r" in text:
        errors.append(f"{p}: CRLF detected")
    if text and not text.endswith("\n"):
        errors.append(f"{p}: missing trailing LF")
    if p.suffix != ".md":
        for idx, line in enumerate(text.splitlines(), 1):
            if line != line.rstrip(" \t"):
                errors.append(f"{p}:{idx}: trailing whitespace")

if errors:
    print("\n".join(errors))
    sys.exit(1)
print("OK: encoding, LF endings, and whitespace checks passed.")
'
```

#### 2. 架构、类型与安全红线扫描

```bash
# 1. 检查禁止的 Shadow DOM 穿透与 scoped 样式（组件库源码）
rg -n "shadowRoot|<style\s+scoped" src/components/ src/theme/

# 2. 检查禁止的 DOM 注入、动态执行与 var 声明
rg -n "v-html|innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b|new Function|\bvar\s+" src/ scripts/

# 3. 检查显式 any 与双重断言（忽略注释或字符串中的普通英文单词需人工复核）
rg -n ":\s*any\b|\bas\s+any\b|as\s+unknown\s+as" src/

# 4. 检查库代码是否反向引用 src/demo/
rg -n "['\"].*/demo(/|['\"])" src/components/ src/theme/ src/styles/ src/index.ts src/custom-elements.ts
```

#### 3. 注释、标点、口语与行业黑话扫描

```bash
# 1. 检查全角弯引号与「」内嵌套加粗（排除本规范文档自身）
rg -n "“|”|‘|’|「\*\*|\*\*」" src/ scripts/ README.md AGENTS.md docs/ -g '!docs/coding-and-copy-standards.md'

# 2. 检查中文场景误用英文省略号（需排除 TypeScript 展开运算符与英文文案）
rg -n "[\u4e00-\u9fff]\.\.\." src/ README.md AGENTS.md docs/ -g '!docs/coding-and-copy-standards.md'

# 3. 检查高频口语、行业黑话与易错字
rg -n "落盘|缺省|兜底|顺手|顺便|没跑起来|灰着|冲掉|盖掉|拿不到|读不到|炸了|崩掉|撑爆|糊成一团|打脸|白跑|白丢|写死|手改|回包|稍候|不到 1 |还没有|其它" src/ scripts/ README.md AGENTS.md docs/ -g '!docs/coding-and-copy-standards.md'

# 4. 检查开发阶段代号与历史迁移叙事痕迹
rg -n "Phase \d|Step \d|旧版|原方案|原来分|不再提|PR #\d+" src/ scripts/

# 5. 检查文档与注释中的黑话及生硬直译词
rg -n "门禁|门控|护栏|守卫|基线|水位|底座|闭环|链路|拉齐|沉淀|收口|打通|口径|契约|心智模型|脚手架|透传|对账|抓手|赋能" src/ scripts/ README.md AGENTS.md docs/ -g '!docs/coding-and-copy-standards.md'
```

#### 4. 构建、测试与发包检查验证

```bash
pnpm build
pnpm build:demo
pnpm test
npm pack --dry-run --ignore-scripts
```
