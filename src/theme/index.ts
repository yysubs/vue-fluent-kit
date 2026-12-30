import {
  createDarkTheme,
  createLightTheme,
  webLightTheme,
  type BrandVariants,
  type Theme,
} from '@fluentui/tokens'
import { computed, ref, shallowRef, watchEffect } from 'vue'

export type { BrandVariants } from '@fluentui/tokens'

/** 主题模式：浅色、深色或跟随系统 */
export type ThemeMode = 'light' | 'dark' | 'system'

/** 解析后的实际明暗主题 */
export type ResolvedTheme = 'light' | 'dark'

/** Fluent 2 中性色 Token 名称，排除含 `Brand` 的品牌联动键 */
export type NeutralColorToken = Exclude<
  Extract<
    keyof Theme,
    | `colorNeutral${string}`
    | `colorSubtle${string}`
    | `colorTransparent${string}`
    | 'colorBackgroundOverlay'
    | 'colorScrollbarOverlay'
    | 'colorStrokeFocus1'
    | 'colorStrokeFocus2'
  >,
  `${string}Brand${string}`
>

/** 按单个中性 Token 覆盖的配置映射 */
export type NeutralTokenOverrides = Partial<Record<NeutralColorToken, string>>

/** 分别配置浅色与深色主题的中性 Token 覆盖映射 */
export type NeutralThemeOverrides = {
  /** 浅色主题覆盖映射 */
  light?: NeutralTokenOverrides
  /** 深色主题覆盖映射 */
  dark?: NeutralTokenOverrides
}

/** 全站或局部中性色板配置：扁平单表或分明暗双表 */
export type NeutralTokensConfig = NeutralTokenOverrides | NeutralThemeOverrides

/** Fluent 2 官方 11 档圆角 Token 名称 */
export type BorderRadiusToken =
  | 'borderRadiusNone'
  | 'borderRadiusSmall'
  | 'borderRadiusMedium'
  | 'borderRadiusLarge'
  | 'borderRadiusXLarge'
  | 'borderRadius2XLarge'
  | 'borderRadius3XLarge'
  | 'borderRadius4XLarge'
  | 'borderRadius5XLarge'
  | 'borderRadius6XLarge'
  | 'borderRadiusCircular'

/** 圆角预设档位，对应 `borderRadiusMedium` 的基准像素值 */
export type RadiusPreset = 'none' | 'small' | 'medium' | 'large' | 'xlarge' | '2xlarge'

/** 按单个圆角 Token 覆盖的配置映射 */
export type RadiusOverrides = Partial<Record<BorderRadiusToken, string | number>>

/** 全站或局部圆角配置：预设名、基准像素数值、CSS 长度字符串或逐档覆写对象 */
export type RadiusConfig = RadiusPreset | number | string | RadiusOverrides

const THEME_ATTR = 'data-vfk-theme'
const NEUTRAL_STYLE_ATTR = 'data-vfk-neutral-tokens'
const NEUTRAL_SCOPE_ATTR = 'data-vfk-neutral-scope'
const GLOBAL_NEUTRAL_STYLE_SELECTOR = `style[${NEUTRAL_STYLE_ATTR}="global"]`
const SCOPED_NEUTRAL_STYLE_SELECTOR = `style[${NEUTRAL_STYLE_ATTR}="scoped"]`
const BRAND_STYLE_ATTR = 'data-vfk-brand-tokens'
const BRAND_SCOPE_ATTR = 'data-vfk-brand-scope'
const GLOBAL_STYLE_SELECTOR = `style[${BRAND_STYLE_ATTR}="global"]`
const SCOPED_STYLE_SELECTOR = `style[${BRAND_STYLE_ATTR}="scoped"]`
const RADIUS_STYLE_ATTR = 'data-vfk-radius-tokens'
const RADIUS_SCOPE_ATTR = 'data-vfk-radius-scope'
const GLOBAL_RADIUS_STYLE_SELECTOR = `style[${RADIUS_STYLE_ATTR}="global"]`
const SCOPED_RADIUS_STYLE_SELECTOR = `style[${RADIUS_STYLE_ATTR}="scoped"]`
const LAYER_DECLARATION =
  '@layer vfk-tokens, vfk-neutral, vfk-brand, vfk-radius, vfk-neutral-scope, vfk-brand-scope, vfk-radius-scope;'

const EXTRA_NEUTRAL_KEYS: ReadonlySet<string> = new Set([
  'colorBackgroundOverlay',
  'colorScrollbarOverlay',
  'colorStrokeFocus1',
  'colorStrokeFocus2',
])

function isNeutralTokenKey(key: string): key is NeutralColorToken {
  if (key.includes('Brand')) {
    return false
  }
  return (
    key.startsWith('colorNeutral') ||
    key.startsWith('colorSubtle') ||
    key.startsWith('colorTransparent') ||
    EXTRA_NEUTRAL_KEYS.has(key)
  )
}

/** 运行时可覆写的中性 Token 键集合，与 `NeutralColorToken` 保持单一来源 */
const NEUTRAL_TOKEN_KEYS: ReadonlySet<string> = new Set(
  Object.keys(webLightTheme).filter(isNeutralTokenKey),
)

const DEFAULT_RADIUS_BASE_PX = 4

const DEFAULT_RADIUS_TOKENS: Record<BorderRadiusToken, string> = {
  borderRadiusNone: '0',
  borderRadiusSmall: '2px',
  borderRadiusMedium: '4px',
  borderRadiusLarge: '6px',
  borderRadiusXLarge: '8px',
  borderRadius2XLarge: '12px',
  borderRadius3XLarge: '16px',
  borderRadius4XLarge: '24px',
  borderRadius5XLarge: '32px',
  borderRadius6XLarge: '40px',
  borderRadiusCircular: '10000px',
}

const RADIUS_PRESETS: Record<RadiusPreset, number> = {
  none: 0,
  small: 2,
  medium: 4,
  large: 6,
  xlarge: 8,
  '2xlarge': 12,
}

const SCALED_RADIUS_RATIOS: ReadonlyArray<readonly [BorderRadiusToken, number]> = [
  ['borderRadiusSmall', 0.5],
  ['borderRadiusMedium', 1],
  ['borderRadiusLarge', 1.5],
  ['borderRadiusXLarge', 2],
  ['borderRadius2XLarge', 3],
  ['borderRadius3XLarge', 4],
  ['borderRadius4XLarge', 6],
  ['borderRadius5XLarge', 8],
  ['borderRadius6XLarge', 10],
]

const PX_LENGTH_RE = /^(\d+(?:\.\d+)?)\s*(?:px)?$/i
const ZERO_CSS_LENGTH_RE = /^0+(?:\.0+)?(?:[a-z%]+)?$/i

const scopedNeutralHostIds = new WeakMap<HTMLElement, string>()
const scopedNeutralRules = new Map<string, string>()
let nextNeutralScopeId = 0

const scopedHostIds = new WeakMap<HTMLElement, string>()
const scopedBrandRules = new Map<string, string>()
let nextScopeId = 0

const scopedRadiusHostIds = new WeakMap<HTMLElement, string>()
const scopedRadiusRules = new Map<string, string>()
let nextRadiusScopeId = 0

function readSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

const mode = ref<ThemeMode>('system')
const systemDark = ref<boolean>(readSystemDark())
const activeNeutral = shallowRef<NeutralTokensConfig | null>(null)
const activeBrand = shallowRef<BrandVariants | null>(null)
const activeRadius = shallowRef<RadiusConfig | null>(null)

let mediaQueryBound = false
let effectInitialized = false

function bindSystemThemeListener(): void {
  if (mediaQueryBound || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return
  }
  mediaQueryBound = true
  const query = window.matchMedia('(prefers-color-scheme: dark)')
  const handleChange = (event: MediaQueryListEvent) => {
    systemDark.value = event.matches
  }
  query.addEventListener('change', handleChange)
}

const resolvedTheme = computed<ResolvedTheme>(() => {
  if (mode.value === 'system') {
    return systemDark.value ? 'dark' : 'light'
  }
  return mode.value
})

function sanitizeCssValue(raw: string): string {
  return raw.replace(/[\r\n{};<>]/g, '')
}

function isNeutralThemeOverrides(config: NeutralTokensConfig): config is NeutralThemeOverrides {
  return 'light' in config || 'dark' in config
}

/**
 * 解析中性色板配置在指定明暗主题下的有效变量映射，过滤非法键名、品牌联动键与空白值
 *
 * @param config 中性色板配置，支持扁平单表或分明暗双表。
 * @param resolved 用于分明暗双表的目标主题，默认跟随当前解析后的主题。
 * @returns 仅包含有效中性 Token 的取值对象，不修改 DOM。
 */
export function resolveNeutralTokens(
  config: NeutralTokensConfig,
  resolved: ResolvedTheme = resolvedTheme.value,
): NeutralTokenOverrides {
  const source = isNeutralThemeOverrides(config) ? config[resolved] : config
  if (!source || typeof source !== 'object') {
    return {}
  }

  const result: NeutralTokenOverrides = {}
  for (const [key, raw] of Object.entries(source)) {
    if (!NEUTRAL_TOKEN_KEYS.has(key) || typeof raw !== 'string') {
      continue
    }
    const cleaned = sanitizeCssValue(raw).trim()
    if (cleaned) {
      result[key as NeutralColorToken] = cleaned
    }
  }
  return result
}

function buildNeutralDeclarations(tokens: NeutralTokenOverrides): string {
  const lines: string[] = []
  for (const [key, value] of Object.entries(tokens)) {
    if (value) {
      lines.push(`    --${key}: ${sanitizeCssValue(value)};`)
    }
  }
  return lines.join('\n')
}

function buildGlobalNeutralCss(config: NeutralTokensConfig, resolved: ResolvedTheme): string | null {
  const blocks: string[] = []

  if (isNeutralThemeOverrides(config)) {
    const lightTokens = resolveNeutralTokens(config, 'light')
    const darkTokens = resolveNeutralTokens(config, 'dark')
    const rootTokens = resolved === 'dark' ? darkTokens : lightTokens
    const rootDecls = buildNeutralDeclarations(rootTokens)
    const lightDecls = buildNeutralDeclarations(lightTokens)
    const darkDecls = buildNeutralDeclarations(darkTokens)

    if (rootDecls) {
      blocks.push(`  :root {\n${rootDecls}\n  }`)
    }
    if (lightDecls) {
      blocks.push(`  [${THEME_ATTR}='light'] {\n${lightDecls}\n  }`)
    }
    if (darkDecls) {
      blocks.push(`  [${THEME_ATTR}='dark'] {\n${darkDecls}\n  }`)
    }
  } else {
    const decls = buildNeutralDeclarations(resolveNeutralTokens(config, resolved))
    if (decls) {
      blocks.push(`  :root,\n  [${THEME_ATTR}='light'],\n  [${THEME_ATTR}='dark'] {\n${decls}\n  }`)
    }
  }

  if (blocks.length === 0) {
    return null
  }
  return [LAYER_DECLARATION, '@layer vfk-neutral {', ...blocks, '}'].join('\n')
}

function syncGlobalNeutralStyle(config: NeutralTokensConfig, resolved: ResolvedTheme): boolean {
  const cssText = buildGlobalNeutralCss(config, resolved)
  if (typeof document === 'undefined' || !document.head) {
    return cssText !== null
  }

  const existing = document.head.querySelector<HTMLStyleElement>(GLOBAL_NEUTRAL_STYLE_SELECTOR)
  if (!cssText) {
    existing?.remove()
    return false
  }

  const scopedStyle = document.head.querySelector<HTMLStyleElement>(SCOPED_NEUTRAL_STYLE_SELECTOR)
  let globalStyle = existing
  if (!globalStyle) {
    globalStyle = document.createElement('style')
    globalStyle.setAttribute(NEUTRAL_STYLE_ATTR, 'global')
    if (scopedStyle) {
      document.head.insertBefore(globalStyle, scopedStyle)
    } else {
      document.head.appendChild(globalStyle)
    }
  } else if (
    scopedStyle &&
    Boolean(globalStyle.compareDocumentPosition(scopedStyle) & Node.DOCUMENT_POSITION_PRECEDING)
  ) {
    document.head.insertBefore(globalStyle, scopedStyle)
  }

  if (globalStyle.textContent !== cssText) {
    globalStyle.textContent = cssText
  }
  return true
}

function syncScopedNeutralStyle(): void {
  if (typeof document === 'undefined' || !document.head) {
    return
  }

  const existing = document.head.querySelector<HTMLStyleElement>(SCOPED_NEUTRAL_STYLE_SELECTOR)
  if (scopedNeutralRules.size === 0) {
    existing?.remove()
    return
  }

  const rules: string[] = []
  for (const [scopeId, decls] of scopedNeutralRules.entries()) {
    rules.push(`  [${NEUTRAL_SCOPE_ATTR}='${scopeId}'] {\n${decls}\n  }`)
  }

  const cssText = [LAYER_DECLARATION, '@layer vfk-neutral-scope {', ...rules, '}'].join('\n')

  let scopedStyle = existing
  if (!scopedStyle) {
    scopedStyle = document.createElement('style')
    scopedStyle.setAttribute(NEUTRAL_STYLE_ATTR, 'scoped')
    document.head.appendChild(scopedStyle)
  }

  if (scopedStyle.textContent !== cssText) {
    scopedStyle.textContent = cssText
  }
}

/**
 * 通过独立 `<style>` 节点与 CSS `@layer` 级联层应用自定义中性色板变量
 *
 * @param tokens 中性色板配置，支持扁平单表或分明暗双表。
 * @param resolved 用于 `:root` 或局部作用域的明暗主题，默认跟随当前解析后的主题。
 * @param target 作用目标元素；省略或传入 `document.documentElement` 时写入全局中性色样式节点。
 */
export function applyNeutralTokens(
  tokens: NeutralTokensConfig,
  resolved: ResolvedTheme = resolvedTheme.value,
  target?: HTMLElement,
): void {
  if (!target || (typeof document !== 'undefined' && target === document.documentElement)) {
    const hasRules = syncGlobalNeutralStyle(tokens, resolved)
    if (!target) {
      activeNeutral.value = hasRules ? tokens : null
    }
    return
  }

  const decls = buildNeutralDeclarations(resolveNeutralTokens(tokens, resolved))
  if (!decls) {
    resetNeutralTokens(target)
    return
  }

  if (typeof document === 'undefined' || !document.head) {
    return
  }

  let scopeId = scopedNeutralHostIds.get(target)
  if (!scopeId) {
    nextNeutralScopeId += 1
    scopeId = String(nextNeutralScopeId)
    scopedNeutralHostIds.set(target, scopeId)
  }
  target.setAttribute(NEUTRAL_SCOPE_ATTR, scopeId)

  scopedNeutralRules.set(scopeId, decls)
  syncScopedNeutralStyle()
}

/**
 * 清除通过 `applyNeutralTokens` 注入的中性色板样式规则
 *
 * @param target 作用目标元素；省略或传入 `document.documentElement` 时移除全局中性色样式节点。
 */
export function resetNeutralTokens(target?: HTMLElement): void {
  if (!target) {
    activeNeutral.value = null
  }
  if (typeof document === 'undefined') {
    return
  }

  if (!target || target === document.documentElement) {
    document.head?.querySelector<HTMLStyleElement>(GLOBAL_NEUTRAL_STYLE_SELECTOR)?.remove()
    return
  }

  target.removeAttribute(NEUTRAL_SCOPE_ATTR)
  const scopeId = scopedNeutralHostIds.get(target)
  if (!scopeId) {
    return
  }
  scopedNeutralHostIds.delete(target)
  scopedNeutralRules.delete(scopeId)
  syncScopedNeutralStyle()
}

function buildBrandDeclarations(theme: Theme): string {
  const lines: string[] = []
  for (const [key, value] of Object.entries(theme)) {
    if (key.includes('Brand')) {
      lines.push(`    --${key}: ${sanitizeCssValue(String(value))};`)
    }
  }
  return lines.join('\n')
}

function syncGlobalBrandStyle(brand: BrandVariants, resolved: ResolvedTheme): void {
  if (typeof document === 'undefined' || !document.head) {
    return
  }

  const lightTheme = createLightTheme(brand)
  const darkTheme = createDarkTheme(brand)
  const rootTheme = resolved === 'dark' ? darkTheme : lightTheme

  const cssText = [
    LAYER_DECLARATION,
    '@layer vfk-brand {',
    '  :root {',
    buildBrandDeclarations(rootTheme),
    '  }',
    "  [data-vfk-theme='light'] {",
    buildBrandDeclarations(lightTheme),
    '  }',
    "  [data-vfk-theme='dark'] {",
    buildBrandDeclarations(darkTheme),
    '  }',
    '}',
  ].join('\n')

  const scopedStyle = document.head.querySelector<HTMLStyleElement>(SCOPED_STYLE_SELECTOR)
  let globalStyle = document.head.querySelector<HTMLStyleElement>(GLOBAL_STYLE_SELECTOR)
  if (!globalStyle) {
    globalStyle = document.createElement('style')
    globalStyle.setAttribute(BRAND_STYLE_ATTR, 'global')
    if (scopedStyle) {
      document.head.insertBefore(globalStyle, scopedStyle)
    } else {
      document.head.appendChild(globalStyle)
    }
  } else if (
    scopedStyle &&
    Boolean(globalStyle.compareDocumentPosition(scopedStyle) & Node.DOCUMENT_POSITION_PRECEDING)
  ) {
    document.head.insertBefore(globalStyle, scopedStyle)
  }

  if (globalStyle.textContent !== cssText) {
    globalStyle.textContent = cssText
  }
}

function syncScopedBrandStyle(): void {
  if (typeof document === 'undefined' || !document.head) {
    return
  }

  const existing = document.head.querySelector<HTMLStyleElement>(SCOPED_STYLE_SELECTOR)
  if (scopedBrandRules.size === 0) {
    existing?.remove()
    return
  }

  const rules: string[] = []
  for (const [scopeId, decls] of scopedBrandRules.entries()) {
    rules.push(`  [${BRAND_SCOPE_ATTR}='${scopeId}'] {\n${decls}\n  }`)
  }

  const cssText = [LAYER_DECLARATION, '@layer vfk-brand-scope {', ...rules, '}'].join('\n')

  let scopedStyle = existing
  if (!scopedStyle) {
    scopedStyle = document.createElement('style')
    scopedStyle.setAttribute(BRAND_STYLE_ATTR, 'scoped')
    document.head.appendChild(scopedStyle)
  }

  if (scopedStyle.textContent !== cssText) {
    scopedStyle.textContent = cssText
  }
}

/**
 * 从 Fluent 2 主题对象中提取品牌色变量，通过 `<style>` 节点与 CSS `@layer` 级联层应用，
 * 不向目标节点写入行内样式，保留消费方未分层样式的覆写能力。
 *
 * @param brand 16 级品牌色阶配置
 * @param resolved 用于 `:root` 或局部作用域的明暗主题，默认跟随当前解析后的主题
 * @param target 作用目标元素；省略或传入 `document.documentElement` 时写入全局品牌样式节点
 */
export function applyBrandTokens(
  brand: BrandVariants,
  resolved: ResolvedTheme = resolvedTheme.value,
  target?: HTMLElement,
): void {
  if (!target) {
    activeBrand.value = brand
  }
  if (typeof document === 'undefined' || !document.head) {
    return
  }

  if (!target || target === document.documentElement) {
    syncGlobalBrandStyle(brand, resolved)
    return
  }

  let scopeId = scopedHostIds.get(target)
  if (!scopeId) {
    nextScopeId += 1
    scopeId = String(nextScopeId)
    scopedHostIds.set(target, scopeId)
  }
  target.setAttribute(BRAND_SCOPE_ATTR, scopeId)

  const theme: Theme = resolved === 'dark' ? createDarkTheme(brand) : createLightTheme(brand)
  scopedBrandRules.set(scopeId, buildBrandDeclarations(theme))
  syncScopedBrandStyle()
}

/**
 * 清除通过 `applyBrandTokens` 注入的品牌色样式规则，恢复默认 Fluent 2 变量。
 *
 * @param target 作用目标元素；省略或传入 `document.documentElement` 时移除全局品牌样式节点
 */
export function resetBrandTokens(target?: HTMLElement): void {
  if (!target) {
    activeBrand.value = null
  }
  if (typeof document === 'undefined') {
    return
  }

  if (!target || target === document.documentElement) {
    document.head?.querySelector<HTMLStyleElement>(GLOBAL_STYLE_SELECTOR)?.remove()
    return
  }

  target.removeAttribute(BRAND_SCOPE_ATTR)
  const scopeId = scopedHostIds.get(target)
  if (!scopeId) {
    return
  }
  scopedHostIds.delete(target)
  scopedBrandRules.delete(scopeId)
  syncScopedBrandStyle()
}

function resolveRadiusFromBasePx(rawPx: number): Record<BorderRadiusToken, string> {
  const basePx = Number.isFinite(rawPx) ? Math.max(0, rawPx) : DEFAULT_RADIUS_BASE_PX
  const tokens: Record<BorderRadiusToken, string> = { ...DEFAULT_RADIUS_TOKENS }
  for (const [token, ratio] of SCALED_RADIUS_RATIOS) {
    tokens[token] = basePx === 0 ? '0' : `${Math.max(1, Math.round(basePx * ratio))}px`
  }
  return tokens
}

/**
 * 将圆角预设名、基准像素数值、CSS 长度字符串或逐档覆写对象解析为完整的 11 档圆角 Token 映射。
 *
 * @param config 圆角配置
 * @returns 包含 11 档官方 `borderRadius*` 键名的取值对象
 */
export function resolveRadiusTokens(config: RadiusConfig): Record<BorderRadiusToken, string> {
  if (typeof config === 'number') {
    return resolveRadiusFromBasePx(config)
  }

  if (typeof config === 'string') {
    const trimmed = config.trim()
    const lower = trimmed.toLowerCase()
    if (Object.prototype.hasOwnProperty.call(RADIUS_PRESETS, lower)) {
      return resolveRadiusFromBasePx(RADIUS_PRESETS[lower as RadiusPreset])
    }
    const pxMatch = PX_LENGTH_RE.exec(trimmed)
    if (pxMatch) {
      return resolveRadiusFromBasePx(Number(pxMatch[1]))
    }
    const sanitized = sanitizeCssValue(trimmed).trim()
    if (!sanitized) {
      return resolveRadiusFromBasePx(DEFAULT_RADIUS_BASE_PX)
    }
    if (ZERO_CSS_LENGTH_RE.test(sanitized)) {
      return resolveRadiusFromBasePx(0)
    }
    const tokens: Record<BorderRadiusToken, string> = { ...DEFAULT_RADIUS_TOKENS }
    for (const [token, ratio] of SCALED_RADIUS_RATIOS) {
      tokens[token] = `calc(${sanitized} * ${ratio})`
    }
    return tokens
  }

  const tokens: Record<BorderRadiusToken, string> = { ...DEFAULT_RADIUS_TOKENS }
  for (const token of Object.keys(DEFAULT_RADIUS_TOKENS) as BorderRadiusToken[]) {
    if (!Object.prototype.hasOwnProperty.call(config, token)) {
      continue
    }
    const raw = config[token]
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw)) {
        continue
      }
      tokens[token] = raw <= 0 ? '0' : `${raw}px`
    } else if (typeof raw === 'string') {
      const cleaned = sanitizeCssValue(raw).trim()
      if (cleaned) {
        tokens[token] = cleaned
      }
    }
  }
  return tokens
}

function buildRadiusDeclarations(tokens: Record<BorderRadiusToken, string>): string {
  const lines: string[] = []
  for (const key of Object.keys(tokens) as BorderRadiusToken[]) {
    lines.push(`    --${key}: ${sanitizeCssValue(tokens[key])};`)
  }
  return lines.join('\n')
}

function syncGlobalRadiusStyle(radius: RadiusConfig): void {
  if (typeof document === 'undefined' || !document.head) {
    return
  }

  const tokens = resolveRadiusTokens(radius)
  const cssText = [
    LAYER_DECLARATION,
    '@layer vfk-radius {',
    '  :root {',
    buildRadiusDeclarations(tokens),
    '  }',
    '}',
  ].join('\n')

  const scopedStyle = document.head.querySelector<HTMLStyleElement>(SCOPED_RADIUS_STYLE_SELECTOR)
  let globalStyle = document.head.querySelector<HTMLStyleElement>(GLOBAL_RADIUS_STYLE_SELECTOR)
  if (!globalStyle) {
    globalStyle = document.createElement('style')
    globalStyle.setAttribute(RADIUS_STYLE_ATTR, 'global')
    if (scopedStyle) {
      document.head.insertBefore(globalStyle, scopedStyle)
    } else {
      document.head.appendChild(globalStyle)
    }
  } else if (
    scopedStyle &&
    Boolean(globalStyle.compareDocumentPosition(scopedStyle) & Node.DOCUMENT_POSITION_PRECEDING)
  ) {
    document.head.insertBefore(globalStyle, scopedStyle)
  }

  if (globalStyle.textContent !== cssText) {
    globalStyle.textContent = cssText
  }
}

function syncScopedRadiusStyle(): void {
  if (typeof document === 'undefined' || !document.head) {
    return
  }

  const existing = document.head.querySelector<HTMLStyleElement>(SCOPED_RADIUS_STYLE_SELECTOR)
  if (scopedRadiusRules.size === 0) {
    existing?.remove()
    return
  }

  const rules: string[] = []
  for (const [scopeId, decls] of scopedRadiusRules.entries()) {
    rules.push(`  [${RADIUS_SCOPE_ATTR}='${scopeId}'] {\n${decls}\n  }`)
  }

  const cssText = [LAYER_DECLARATION, '@layer vfk-radius-scope {', ...rules, '}'].join('\n')

  let scopedStyle = existing
  if (!scopedStyle) {
    scopedStyle = document.createElement('style')
    scopedStyle.setAttribute(RADIUS_STYLE_ATTR, 'scoped')
    document.head.appendChild(scopedStyle)
  }

  if (scopedStyle.textContent !== cssText) {
    scopedStyle.textContent = cssText
  }
}

/**
 * 解析圆角配置并通过 `<style>` 节点与 CSS `@layer` 级联层应用到全局或指定容器，
 * 不向目标节点写入行内样式，保留消费方未分层样式的覆写能力。
 *
 * @param radius 圆角预设名、基准像素数值、CSS 长度字符串或逐档覆写对象
 * @param target 作用目标元素；省略或传入 `document.documentElement` 时写入全局圆角样式节点
 */
export function applyRadiusTokens(radius: RadiusConfig, target?: HTMLElement): void {
  if (!target) {
    activeRadius.value = radius
  }
  if (typeof document === 'undefined' || !document.head) {
    return
  }

  if (!target || target === document.documentElement) {
    syncGlobalRadiusStyle(radius)
    return
  }

  let scopeId = scopedRadiusHostIds.get(target)
  if (!scopeId) {
    nextRadiusScopeId += 1
    scopeId = String(nextRadiusScopeId)
    scopedRadiusHostIds.set(target, scopeId)
  }
  target.setAttribute(RADIUS_SCOPE_ATTR, scopeId)

  scopedRadiusRules.set(scopeId, buildRadiusDeclarations(resolveRadiusTokens(radius)))
  syncScopedRadiusStyle()
}

/**
 * 清除通过 `applyRadiusTokens` 注入的圆角样式规则，恢复默认 Fluent 2 圆角变量。
 *
 * @param target 作用目标元素；省略或传入 `document.documentElement` 时移除全局圆角样式节点
 */
export function resetRadiusTokens(target?: HTMLElement): void {
  if (!target) {
    activeRadius.value = null
  }
  if (typeof document === 'undefined') {
    return
  }

  if (!target || target === document.documentElement) {
    document.head?.querySelector<HTMLStyleElement>(GLOBAL_RADIUS_STYLE_SELECTOR)?.remove()
    return
  }

  target.removeAttribute(RADIUS_SCOPE_ATTR)
  const scopeId = scopedRadiusHostIds.get(target)
  if (!scopeId) {
    return
  }
  scopedRadiusHostIds.delete(target)
  scopedRadiusRules.delete(scopeId)
  syncScopedRadiusStyle()
}

/**
 * 将浅色或深色主题属性写入指定节点或全局根节点；全局切换且存在激活中性色或品牌色时同步刷新对应全局样式
 *
 * @param next 目标主题模式（`'light'`、`'dark'` 或 `'system'`）。
 * @param target 可选的目标容器元素；省略时同步全局主题与 `document.documentElement`。
 */
export function setVfkTheme(next: ThemeMode, target?: HTMLElement): void {
  if (target) {
    const resolved: ResolvedTheme =
      next === 'system' ? (systemDark.value ? 'dark' : 'light') : next
    target.setAttribute(THEME_ATTR, resolved)
    return
  }

  mode.value = next
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute(THEME_ATTR, resolvedTheme.value)
    if (activeNeutral.value) {
      syncGlobalNeutralStyle(activeNeutral.value, resolvedTheme.value)
    }
    if (activeBrand.value) {
      syncGlobalBrandStyle(activeBrand.value, resolvedTheme.value)
    }
  }
}

/**
 * 提供全局响应式主题控制器，首次调用时自动监听系统主题并同步到文档根节点
 *
 * @returns 包含当前模式、解析主题、全局中性色、全局品牌色、全局圆角及操作方法的控制器对象。
 */
export function useTheme() {
  bindSystemThemeListener()

  if (!effectInitialized && typeof document !== 'undefined') {
    effectInitialized = true
    watchEffect(() => {
      const current = resolvedTheme.value
      document.documentElement.setAttribute(THEME_ATTR, current)
      if (activeNeutral.value) {
        syncGlobalNeutralStyle(activeNeutral.value, current)
      }
      if (activeBrand.value) {
        syncGlobalBrandStyle(activeBrand.value, current)
      }
    })
  }

  return {
    /** 当前选择的主题模式（light / dark / system） */
    mode,
    /** 解析后的实际明暗主题（light / dark） */
    resolvedTheme,
    /** 当前全局生效的自定义中性色板配置，null 表示使用默认中性色 */
    activeNeutral,
    /** 当前全局生效的自定义品牌色阶，null 表示使用默认主题色 */
    activeBrand,
    /** 当前全局生效的自定义圆角配置，null 表示使用默认圆角 */
    activeRadius,
    setTheme: (next: ThemeMode) => setVfkTheme(next),
    toggleTheme: () => {
      setVfkTheme(resolvedTheme.value === 'dark' ? 'light' : 'dark')
    },
    applyNeutralTokens,
    resetNeutralTokens,
    applyBrandTokens,
    resetBrandTokens,
    applyRadiusTokens,
    resetRadiusTokens,
  }
}

export { default as VfkThemeProvider } from './VfkThemeProvider.vue'
export type { VfkThemeProviderProps } from './VfkThemeProvider.vue'
