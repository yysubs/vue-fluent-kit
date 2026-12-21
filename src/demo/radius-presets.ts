import type { BorderRadiusToken, RadiusConfig, RadiusPreset } from '../index'

export interface RadiusPresetOption {
  /** 圆角预设标识 */
  id: RadiusPreset
  /** 对应的基准像素值（borderRadiusMedium） */
  basePx: number
}

export const DEFAULT_RADIUS_BASE_PX = 4

export const demoRadiusPresets: RadiusPresetOption[] = [
  { id: 'none', basePx: 0 },
  { id: 'small', basePx: 2 },
  { id: 'medium', basePx: 4 },
  { id: 'large', basePx: 6 },
  { id: 'xlarge', basePx: 8 },
  { id: '2xlarge', basePx: 12 },
]

export const RADIUS_TOKEN_KEYS: BorderRadiusToken[] = [
  'borderRadiusNone',
  'borderRadiusSmall',
  'borderRadiusMedium',
  'borderRadiusLarge',
  'borderRadiusXLarge',
  'borderRadius2XLarge',
  'borderRadius3XLarge',
  'borderRadius4XLarge',
  'borderRadius5XLarge',
  'borderRadius6XLarge',
  'borderRadiusCircular',
]

export const RADIUS_PREVIEW_KEYS: BorderRadiusToken[] = [
  'borderRadiusSmall',
  'borderRadiusMedium',
  'borderRadiusLarge',
  'borderRadiusXLarge',
  'borderRadius2XLarge',
]

const PX_RE = /^(\d+(?:\.\d+)?)\s*(?:px)?$/i

/** 从当前生效的圆角配置中解析出用于步进输入框显示的基准像素值 */
export function resolveActiveRadiusBasePx(active: RadiusConfig | null): number {
  if (active === null) {
    return DEFAULT_RADIUS_BASE_PX
  }
  if (typeof active === 'number') {
    return Number.isFinite(active) ? Math.max(0, Math.round(active)) : DEFAULT_RADIUS_BASE_PX
  }
  if (typeof active === 'string') {
    const trimmed = active.trim().toLowerCase()
    const preset = demoRadiusPresets.find((item) => item.id === trimmed)
    if (preset) {
      return preset.basePx
    }
    const match = PX_RE.exec(trimmed)
    if (match) {
      return Math.max(0, Math.round(Number(match[1])))
    }
  }
  return DEFAULT_RADIUS_BASE_PX
}

/** 根据当前生效的圆角配置返回匹配的预设档位，不匹配时返回 null */
export function resolveActiveRadiusPresetId(active: RadiusConfig | null): RadiusPreset | null {
  if (active === null) {
    return 'medium'
  }
  if (typeof active === 'string') {
    const trimmed = active.trim().toLowerCase()
    const matched = demoRadiusPresets.find((item) => item.id === trimmed)
    if (matched) {
      return matched.id
    }
  }
  const basePx = resolveActiveRadiusBasePx(active)
  return demoRadiusPresets.find((item) => item.basePx === basePx)?.id ?? null
}
