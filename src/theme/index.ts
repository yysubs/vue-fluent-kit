import {
  createDarkTheme,
  createLightTheme,
  type BrandVariants,
  type Theme,
} from '@fluentui/tokens'
import { computed, ref, shallowRef, watchEffect } from 'vue'

export type { BrandVariants } from '@fluentui/tokens'

/** 主题模式：浅色、深色或跟随系统 */
export type ThemeMode = 'light' | 'dark' | 'system'

/** 解析后的实际明暗主题 */
export type ResolvedTheme = 'light' | 'dark'

const THEME_ATTR = 'data-vfk-theme'
const BRAND_STYLE_ATTR = 'data-vfk-brand-tokens'
const BRAND_SCOPE_ATTR = 'data-vfk-brand-scope'
const GLOBAL_STYLE_SELECTOR = `style[${BRAND_STYLE_ATTR}="global"]`
const SCOPED_STYLE_SELECTOR = `style[${BRAND_STYLE_ATTR}="scoped"]`
const LAYER_DECLARATION = '@layer vfk-tokens, vfk-brand, vfk-brand-scope;'

const scopedHostIds = new WeakMap<HTMLElement, string>()
const scopedBrandRules = new Map<string, string>()
let nextScopeId = 0

function readSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

const mode = ref<ThemeMode>('system')
const systemDark = ref<boolean>(readSystemDark())
const activeBrand = shallowRef<BrandVariants | null>(null)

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

/**
 * 将浅色或深色主题属性写入指定节点或全局根节点；全局切换且存在激活品牌色时同步刷新全局品牌样式。
 *
 * @param next 目标主题模式（`'light'`、`'dark'` 或 `'system'`）
 * @param target 可选的目标容器元素；省略时同步全局主题与 `document.documentElement`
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
    if (activeBrand.value) {
      syncGlobalBrandStyle(activeBrand.value, resolvedTheme.value)
    }
  }
}

/**
 * 全局响应式主题控制器，首次调用时自动监听系统主题并同步到文档根节点。
 *
 * @returns 包含当前模式、解析主题、全局品牌色及主题/品牌操作方法的控制器对象
 */
export function useTheme() {
  bindSystemThemeListener()

  if (!effectInitialized && typeof document !== 'undefined') {
    effectInitialized = true
    watchEffect(() => {
      const current = resolvedTheme.value
      document.documentElement.setAttribute(THEME_ATTR, current)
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
    /** 当前全局生效的自定义品牌色阶，null 表示使用默认主题色 */
    activeBrand,
    setTheme: (next: ThemeMode) => setVfkTheme(next),
    toggleTheme: () => {
      setVfkTheme(resolvedTheme.value === 'dark' ? 'light' : 'dark')
    },
    applyBrandTokens,
    resetBrandTokens,
  }
}

export { default as VfkThemeProvider } from './VfkThemeProvider.vue'
export type { VfkThemeProviderProps } from './VfkThemeProvider.vue'
