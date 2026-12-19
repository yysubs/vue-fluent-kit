// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { build } from 'vite'
import { describe, expect, it } from 'vitest'

interface CssDeclaration {
  property: string
  value: string
}

const surfacesCssPath = resolve(process.cwd(), 'src/styles/surfaces.css')
const indexCssPath = resolve(process.cwd(), 'src/styles/index.css')
const demoCssPath = resolve(process.cwd(), 'src/demo/styles.css')

const surfacesCss = readFileSync(surfacesCssPath, 'utf8')
const demoCss = readFileSync(demoCssPath, 'utf8')

/** 按声明分号拆分规则体，返回精确的属性名与取值列表。 */
function parseDeclarations(blockBody: string): CssDeclaration[] {
  const declarations: CssDeclaration[] = []
  for (const part of blockBody.split(';')) {
    const colonIndex = part.indexOf(':')
    if (colonIndex === -1) {
      continue
    }
    const property = part.slice(0, colonIndex).trim().toLowerCase()
    const value = part.slice(colonIndex + 1).trim()
    if (property !== '') {
      declarations.push({ property, value })
    }
  }
  return declarations
}

/** 提取指定外层括号块（如 @media ... { ... }）的内部文本。 */
function extractBlockBody(css: string, startIndex: number): string {
  const openIndex = css.indexOf('{', startIndex)
  if (openIndex === -1) {
    return ''
  }
  let depth = 0
  for (let i = openIndex; i < css.length; i += 1) {
    if (css[i] === '{') {
      depth += 1
    } else if (css[i] === '}') {
      depth -= 1
      if (depth === 0) {
        return css.slice(openIndex + 1, i)
      }
    }
  }
  return ''
}

/** 从 CSS 文本中提取匹配选择器的首个规则声明列表。 */
function findRuleDeclarations(css: string, selector: string): CssDeclaration[] {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{`)
  const match = pattern.exec(css)
  if (!match) {
    return []
  }
  return parseDeclarations(extractBlockBody(css, match.index))
}

/** 从指定 @media 条件块中提取匹配选择器的规则声明列表。 */
function findMediaRuleDeclarations(css: string, mediaPattern: RegExp, selector: string): CssDeclaration[] {
  const match = mediaPattern.exec(css)
  if (!match) {
    return []
  }
  return findRuleDeclarations(extractBlockBody(css, match.index), selector)
}

/** 断言规则声明中同时存在前缀与标准 backdrop-filter，且前缀属性位于标准属性之前。 */
function expectPrefixedBeforeStandard(declarations: CssDeclaration[]): void {
  const webkitIndex = declarations.findIndex((item) => item.property === '-webkit-backdrop-filter')
  const standardIndex = declarations.findIndex((item) => item.property === 'backdrop-filter')
  expect(webkitIndex).toBeGreaterThanOrEqual(0)
  expect(standardIndex).toBeGreaterThanOrEqual(0)
  expect(webkitIndex).toBeLessThan(standardIndex)
}

/** 使用 Vite 8 + LightningCSS 在内存中压缩 CSS 入口并返回输出的 CSS 文本。 */
async function buildMinifiedCss(
  inputPath: string,
  targets?: { safari: number; chrome: number; firefox: number },
): Promise<string> {
  const output = await build({
    configFile: false,
    logLevel: 'silent',
    css: targets
      ? {
          transformer: 'lightningcss',
          lightningcss: { targets },
        }
      : undefined,
    build: {
      write: false,
      cssMinify: 'lightningcss',
      rollupOptions: {
        input: inputPath,
      },
    },
  })
  const results = Array.isArray(output) ? output : [output]
  const cssParts: string[] = []
  for (const result of results) {
    if (!('output' in result)) {
      continue
    }
    for (const chunk of result.output) {
      if (chunk.type === 'asset' && chunk.fileName.endsWith('.css')) {
        cssParts.push(typeof chunk.source === 'string' ? chunk.source : Buffer.from(chunk.source).toString('utf8'))
      }
    }
  }
  return cssParts.join('\n')
}

describe('surfaces acrylic backdrop-filter declarations', () => {
  it('surfaces.css 中 -webkit-backdrop-filter 均位于标准 backdrop-filter 之前', () => {
    const baseDecls = findRuleDeclarations(surfacesCss, '.vfk-surface-acrylic')
    expectPrefixedBeforeStandard(baseDecls)

    const reducedDecls = findMediaRuleDeclarations(
      surfacesCss,
      /@media\s*\(prefers-reduced-transparency:\s*reduce\)\s*\{/,
      '.vfk-surface-acrylic',
    )
    expectPrefixedBeforeStandard(reducedDecls)
  })

  it('demo/styles.css 中 -webkit-backdrop-filter 均位于标准 backdrop-filter 之前', () => {
    const topbarDecls = findRuleDeclarations(demoCss, '.demo-topbar')
    expectPrefixedBeforeStandard(topbarDecls)

    const reducedDecls = findMediaRuleDeclarations(
      demoCss,
      /@media\s*\(prefers-reduced-transparency:\s*reduce\)\s*\{/,
      '.demo-topbar',
    )
    expectPrefixedBeforeStandard(reducedDecls)

    const forcedColorsDecls = findMediaRuleDeclarations(
      demoCss,
      /@media\s*\(forced-colors:\s*active\)\s*\{/,
      '.demo-link-btn',
    )
    expectPrefixedBeforeStandard(forcedColorsDecls)
  })

  it.each([
    { label: 'surfaces.css 默认目标', inputPath: surfacesCssPath, targets: undefined },
    {
      label: 'surfaces.css 指定浏览器目标',
      inputPath: surfacesCssPath,
      targets: { safari: 16 << 16, chrome: 111 << 16, firefox: 113 << 16 },
    },
    { label: 'index.css 默认目标', inputPath: indexCssPath, targets: undefined },
    {
      label: 'index.css 指定浏览器目标',
      inputPath: indexCssPath,
      targets: { safari: 16 << 16, chrome: 111 << 16, firefox: 113 << 16 },
    },
  ])('LightningCSS 压缩构建后同时保留双前缀属性（$label）', async ({ inputPath, targets }) => {
    const minified = await buildMinifiedCss(inputPath, targets)
    const blurPattern = /^blur\(var\(--vfkSurfaceAcrylicBlur\)\)\s*saturate\(var\(--vfkSurfaceAcrylicSaturate\)\)$/

    const baseDecls = findRuleDeclarations(minified, '.vfk-surface-acrylic')
    const baseWebkit = baseDecls.find((item) => item.property === '-webkit-backdrop-filter')
    const baseStandard = baseDecls.find((item) => item.property === 'backdrop-filter')
    expect(baseWebkit?.value).toMatch(blurPattern)
    expect(baseStandard?.value).toMatch(blurPattern)

    const reducedDecls = findMediaRuleDeclarations(
      minified,
      /@media\s*\(prefers-reduced-transparency:\s*reduce\)\s*\{/,
      '.vfk-surface-acrylic',
    )
    const reducedWebkit = reducedDecls.find((item) => item.property === '-webkit-backdrop-filter')
    const reducedStandard = reducedDecls.find((item) => item.property === 'backdrop-filter')
    expect(reducedWebkit?.value).toBe('none')
    expect(reducedStandard?.value).toBe('none')
  })
})
