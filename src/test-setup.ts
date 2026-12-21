import { config } from '@vue/test-utils'
import { isFluentCustomElement } from './custom-elements'

/* 为测试运行时模板编译声明 fluent-* 自定义元素，避免字符串模板触发 Vue 组件解析告警 */
config.global.config.compilerOptions = {
  ...config.global.config.compilerOptions,
  isCustomElement: isFluentCustomElement,
}

/* 为 jsdom 补齐 ElementInternals 缺失的标准方法，仅供 Vitest 测试环境使用 */
if (typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.attachInternals === 'function') {
  const originalAttachInternals = HTMLElement.prototype.attachInternals
  HTMLElement.prototype.attachInternals = function attachInternalsPatched() {
    const internals = originalAttachInternals.call(this) as ElementInternals & {
      setFormValue?: (...args: unknown[]) => void
      setValidity?: (...args: unknown[]) => void
      states?: Set<string>
    }
    if (typeof internals.setFormValue !== 'function') {
      internals.setFormValue = () => {}
    }
    if (typeof internals.setValidity !== 'function') {
      internals.setValidity = () => {}
    }
    if (!internals.states) {
      internals.states = new Set<string>()
    }
    return internals
  }
}

/* jsdom 尚未实现 HTMLDialogElement 的 show / showModal / close，测试环境补一份最小实现 */
if (typeof HTMLDialogElement !== 'undefined') {
  const dialogProto = HTMLDialogElement.prototype
  if (typeof dialogProto.showModal !== 'function') {
    dialogProto.show = function showDialog(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    }
    dialogProto.showModal = function showModalDialog(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    }
    dialogProto.close = function closeDialog(this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  }
}
