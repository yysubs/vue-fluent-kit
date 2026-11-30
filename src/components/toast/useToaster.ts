import { ref } from 'vue'
import type { Ref } from 'vue'
import type { ToastIntent, VfkToastItem } from './types'

export interface ToasterShortcutOptions extends Omit<VfkToastItem, 'intent' | 'title'> {}

export interface UseToasterReturn {
  /** 消息数组，绑定到 VfkToaster 的 v-model */
  toasts: Ref<VfkToastItem[]>
  /** 追加一条消息并返回自动生成的 id */
  toast: (item: VfkToastItem) => string | number
  /** info 语义快捷方法 */
  info: (title: string, options?: ToasterShortcutOptions) => string | number
  /** success 语义快捷方法 */
  success: (title: string, options?: ToasterShortcutOptions) => string | number
  /** warning 语义快捷方法 */
  warning: (title: string, options?: ToasterShortcutOptions) => string | number
  /** error 语义快捷方法 */
  error: (title: string, options?: ToasterShortcutOptions) => string | number
  /** 按 id 移除一条消息 */
  dismiss: (id: string | number) => void
  /** 清空全部消息 */
  clear: () => void
}

let uid = 0

/**
 * 命令式消息控制器：维护自己的消息数组，
 * 绑定到 <VfkToaster v-model="toasts" /> 后即可用平级的 success() / error() 等快捷方法发出消息。
 */
export function useToaster(): UseToasterReturn {
  const toasts = ref<VfkToastItem[]>([])

  function toast(item: VfkToastItem): string | number {
    const id = item.id ?? `vfk-toast-${++uid}`
    toasts.value.push({ ...item, id })
    return id
  }

  function shortcut(intent: ToastIntent) {
    return (title: string, options?: ToasterShortcutOptions) =>
      toast({ intent, title, ...options })
  }

  function dismiss(id: string | number) {
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  function clear() {
    toasts.value = []
  }

  return {
    toasts,
    toast,
    info: shortcut('info'),
    success: shortcut('success'),
    warning: shortcut('warning'),
    error: shortcut('error'),
    dismiss,
    clear,
  }
}
