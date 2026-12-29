/** 匹配库内原生及官方 Fluent 交互控件的可聚焦选择器 */
export const FOCUSABLE_SELECTOR = [
  'button',
  '[href]',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'fluent-button',
  'fluent-anchor-button',
  'fluent-compound-button',
  'fluent-toggle-button',
  'fluent-menu-button',
  'fluent-link',
  'fluent-text-input',
  'fluent-textarea',
  'fluent-checkbox',
  'fluent-switch',
  'fluent-radio',
  'fluent-dropdown',
  '[tabindex]:not([tabindex="-1"])',
]
  .map((selector) => `${selector}:not([disabled]):not([aria-disabled="true"])`)
  .join(', ')
