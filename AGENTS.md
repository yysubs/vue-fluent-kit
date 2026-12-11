# AGENTS.md

`vue-fluent-kit`（npm 包 `@yysubs/vue-fluent-kit`）项目级规则，与全局规则叠加生效，冲突处以本文件为准；默认主分支为 `master`（覆盖通用 `main` 约定）。

本库基于官方 `@fluentui/web-components`（Fluent 2 规范）提供 Vue 3 薄封装组件，组件名统一 `Vfk*` 前缀，外层样式类统一 `vfk-` 前缀。组件清单与导出约定看 `docs/components.md`，变量契约看 `docs/design-tokens.md`，代码、注释与文案规范看 `docs/coding-and-copy-standards.md`（文档总索引见 `docs/README.md`），实现与审查以这些文档为准。

## 常用命令

| 命令 | 说明 |
| :---- | :---- |
| `pnpm dev` | 启动 `src/demo/` 本地预览（远程 SSH 环境下 `npm run dev` 同样可用） |
| `pnpm build` | 类型检查 → Vite lib 多入口打包 → 生成 `.d.ts` → 合并样式层到 `dist/style.css` |
| `pnpm build:demo` | 构建 `src/demo/` 静态预览产物到 `dist-demo/`（Cloudflare Workers 用） |
| `pnpm test` | vitest 单测，收 `src/**/*.{test,spec}.ts` |
| `pnpm test:watch` | 监听模式跑单测 |
| `pnpm preview` | 预览构建产物 |

目前没有 lint 和格式化脚本，不要按有脚本的方式说明或执行。

## 预览与部署

- 生产预览：`https://vfk.yysubs.com`（对应 `master` 分支）。
- 分支预览：`https://<branch>.vfk.yysubs.com`（由 Cloudflare Workers 自动构建非 `master` 分支生成，并把部署结果同步到 PR）。
- 配置在 `wrangler.jsonc` 和 `vite.demo.config.ts`，与库构建相互独立。
- `wrangler.jsonc` 必须保留 `"previews": {}` 配置块（可为空对象，`assets`、`compatibility_date` 等留在顶层），否则 `npx wrangler preview` 分支预览部署会报错失败。

## 目录与约定

- `src/components/<name>/`：每组件独立目录（组件 `.vue`、`types.ts`、`index.ts`、`.spec.ts` 与 `README.md` 规格文档），导出汇总到 `src/index.ts`，并在 `package.json` 和 `vite.config.ts` 同步配置子路径导出与 `sideEffects`。组件名统一 `Vfk*` 前缀，外层 Light DOM 样式类用 `vfk-` 前缀，不使用 `<style scoped>`。
- Shadow DOM 样式覆盖优先用 Design Tokens（CSS 变量），其次用官方公开 `::part()`，禁止通过脚本修改 `shadowRoot` 或依赖未公开内部结构。
- `src/theme/`：全局明暗主题切换（`useTheme` / `setVfkTheme`）、动态品牌色覆盖（`applyBrandTokens` / `resetBrandTokens`）与局部主题容器（`VfkThemeProvider`）。
- `src/styles/`：按四层拆分（`tokens.css`、`brand.css`、`surfaces.css`、`components.css`），由 `src/styles/index.css` 汇总；构建时由 `scripts/copy-style.mjs` 合并输出到 `dist/style.css`。
- `src/custom-elements.ts`：导出 `isFluentCustomElement`，供业务项目 Vite `compilerOptions.isCustomElement` 使用。
- `src/demo/`：开发与在线预览页面（支持简/繁/英三语切换），不进库构建；每完成一个控件同步补齐对应的演示用例、三语词条与路线图状态，按首字母排序。
- `docs/`：文档目录（`docs/README.md` 索引、`docs/components.md` 组件清单、`docs/design-tokens.md` 变量契约、`docs/coding-and-copy-standards.md` 代码与文案规范、`docs/design/` Demo 改版设计稿与原型），不进库构建与 npm 发布。
- `dist/`、`dist-demo/`：构建产物，已忽略，不手改。
- 变量名和取值以 `docs/design-tokens.md` 为准；库默认提供 Fluent 2 中性与官方蓝配置，业务品牌色由使用方按需覆盖。
- 内置无障碍文案默认简体中文，需保留 prop（如 `closeLabel` / `dismissLabel`）供业务方覆盖。

## 文档与注释

- 改组件前先改文档：已实现组件规格维护在各自目录的 `src/components/<name>/README.md`，组件总索引与导出约定维护在 `docs/components.md`，变量变更进 `docs/design-tokens.md`，代码、注释与文案细则遵循 `docs/coding-and-copy-standards.md`，实现跟着文档走。
- 代码注释只写两类：入参 / 字段说明，以及从函数名读不出的用途（JSDoc 挂在声明上）。模块说明写文档，不塞进注释。
- 行文用普通说法，除通用技术术语外不用行业黑话（「落盘」「缺省」「兜底」这类）。

## 任务执行

- 每个任务从 `master` 切独立分支（如 `feat/<control>`、`fix/<topic>`、`docs/<topic>`），禁止直接推送 `master`。
- 做完跑 `pnpm build`、`pnpm build:demo` 和 `pnpm test`，全部通过后在当前分支提交、推送并创建（或更新）PR，触发 Cloudflare 分支预览。
- 汇报改动点、验证结果、PR 链接以及预览说明，明确告知等待手动测试，然后停下。
- 除非用户明确下达「审核并合并」指令且审查无阻塞，否则默认等待用户确认（如回复「测试通过」）后再合并 PR 至 `master`。

## 依赖

- `vue` 为 peer 依赖（`^3.5.0`），运行时依赖仅保留 `@fluentui/web-components` 与 `@fluentui/tokens`；如需新增其它第三方运行时依赖，先讨论并验证可行后再写进项目。

## 提交

- Commit 标题（含 Squash Merge 合并标题）与 PR 标题统一遵循 Conventional Commits（`feat:` / `fix:` / `refactor:` / `docs:` / `test:` / `chore:` 等），类型前缀后统一使用简体中文短句（除组件名、路径、代码标识等必要技术词外，不用英文句子）。
- `git commit` 与 Squash Merge 只写单行标题，不加 body、不加长文、不加 `Co-authored-by`。
- PR 正文统一使用简体中文编写（除组件名、路径、代码标识等必要技术词外，不用英文句子）。
- 任务分支允许按上述流程提交并推送以触发预览；合并到 `master` 须在用户明确确认或明确下达「审核并合并」后执行。

## 发布流程

- 包名为 `@yysubs/vue-fluent-kit`（公开包），通过 `.github/workflows/release.yml` 使用 npm **OIDC Trusted Publishing**（无需在仓库配置 `NPM_TOKEN`）自动发布，同时生成 Sigstore Provenance 溯源证明与对应的 GitHub Release。
- **仅在推送 `v*` 格式 Tag 时触发发布**（如 `v0.2.0`、`v0.3.0-beta.1`）；日常合并 PR 到 `master` 不会发布到 npm，可累计多个改动后统一发版。
- 标准步骤（需等用户明确指示发版并确认版本号后再执行）：
  1. 在任务分支或独立发版分支更新 `package.json` 的 `version`（运行时导出的 `version` 常量会自动从 `package.json` 注入，无需手动改源码）。
  2. 执行 `pnpm test`、`pnpm build`、`pnpm build:demo`，必要时用 `npm pack --dry-run --ignore-scripts` 核对产物文件、子路径 `exports` 与 `sideEffects`（含自定义元素注册的共享 chunk 需保留在 `sideEffects` 中）。
  3. PR 合并至 `master` 后，切回并拉取最新 `master`，创建并推送附注 Tag：`git tag -a v<version> -m "v<version>" && git push origin v<version>`。
- 发布 Workflow 会校验 Tag 版本号与 `package.json` 的 `version` 一致，并再次执行 `pnpm test` 与 `pnpm build`；版本号不含 `-` 发布至 `latest` dist-tag，含预发布后缀（如 `0.3.0-beta.1`）自动发布至 `next` dist-tag 并标记为 GitHub Pre-release。
- 必须等 `Release` Workflow 运行通过并核对发布日志后，再向用户汇报发布结果与 Release 链接。
