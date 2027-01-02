/** 官方 BaseAnchor 支持转发至内部 <a part="control"> 的 17 个标准 aria-* 属性映射表 */
export const ANCHOR_CONTROL_ARIA_MAP: Readonly<Record<string, string>> = {
  'aria-atomic': 'control-aria-atomic',
  'aria-braillelabel': 'control-aria-braillelabel',
  'aria-brailleroledescription': 'control-aria-brailleroledescription',
  'aria-busy': 'control-aria-busy',
  'aria-controls': 'control-aria-controls',
  'aria-current': 'control-aria-current',
  'aria-describedby': 'control-aria-describedby',
  'aria-description': 'control-aria-description',
  'aria-details': 'control-aria-details',
  'aria-flowto': 'control-aria-flowto',
  'aria-keyshortcuts': 'control-aria-keyshortcuts',
  'aria-label': 'control-aria-label',
  'aria-labelledby': 'control-aria-labelledby',
  'aria-live': 'control-aria-live',
  'aria-owns': 'control-aria-owns',
  'aria-relevant': 'control-aria-relevant',
  'aria-roledescription': 'control-aria-roledescription',
}

/**
 * 将宿主属性中的标准 aria-* 映射为 BaseAnchor 对应的 control-aria-* 属性
 *
 * @param attrs 组件接收到的非 prop 属性对象。
 * @returns 移除已映射标准 aria-* 并保留其余宿主属性的新对象；同名 control-aria-* 显式值优先于映射值。
 */
export function mapAnchorControlAriaAttrs(
  attrs: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(attrs)) {
    if (Object.hasOwn(ANCHOR_CONTROL_ARIA_MAP, key)) {
      const controlAttr = ANCHOR_CONTROL_ARIA_MAP[key]
      const explicitValue = attrs[controlAttr]
      if (explicitValue === undefined || explicitValue === null) {
        if (value !== undefined && value !== null) {
          result[controlAttr] = value
        }
      }
      continue
    }

    if (Object.hasOwn(result, key) && (value === undefined || value === null)) {
      continue
    }

    result[key] = value
  }

  return result
}
