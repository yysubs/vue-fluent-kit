/** 官方 getInitials 不支持的中日韩字符范围：假名、谚文、CJK 统一表意文字及其扩展 */
const CJK_CHAR_PATTERN = /[\u3040-\u30FF\u3130-\u318F\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/

/**
 * 官方 getInitials 对中日韩字符不生成首字母，这里取名称中第一个中日韩字符作为首字母。
 * 名称不含中日韩字符时返回 undefined，交回官方按拉丁字母规则处理。
 */
export function getCjkInitial(name: string | undefined): string | undefined {
  if (!name) return undefined
  return name.match(CJK_CHAR_PATTERN)?.[0]
}
