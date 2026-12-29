import { computed, getCurrentInstance, inject, readonly, ref } from 'vue'
import { DIALOG_CONTROLLER_KEY } from './context'
import type {
  DialogAction,
  DialogAlertOptions,
  DialogConfirmOptions,
  DialogController,
  DialogOpenOptions,
  DialogQueueItem,
} from './types'

interface InternalDialogEntry {
  item: DialogQueueItem
  dismissValue: unknown
  resolve: (value: unknown) => void
  settled: boolean
}

const internalResolvers = new WeakMap<DialogController, (id: string, value: unknown) => void>()

let dialogUid = 0

function nextDialogId(customId?: string): string {
  if (customId && customId.trim().length > 0) {
    return customId
  }
  dialogUid += 1
  return `vfk-dialog-${dialogUid}`
}

function resolveControllerEntry(controller: DialogController, id: string, value: unknown): void {
  internalResolvers.get(controller)?.(id, value)
}

/** 供 VfkDialogHost 调用以按指定结果结束队列项 */
export function resolveDialogItem(controller: DialogController, id: string, value: unknown): void {
  resolveControllerEntry(controller, id, value)
}

/** 创建独立的命令式对话框队列控制器 */
export function createDialogController(): DialogController {
  const entries = ref<InternalDialogEntry[]>([])

  const queue = computed<readonly DialogQueueItem[]>(() => entries.value.map((entry) => entry.item))
  const current = computed<DialogQueueItem | null>(() => entries.value[0]?.item ?? null)
  const count = computed<number>(() => entries.value.length)

  function settleEntry(id: string, value: unknown): void {
    const index = entries.value.findIndex((entry) => entry.item.id === id)
    if (index < 0) {
      return
    }
    const target = entries.value[index]
    if (target.settled) {
      return
    }
    target.settled = true
    entries.value = entries.value.filter((_, idx) => idx !== index)
    target.resolve(value)
  }

  function enqueue<T>(
    item: DialogQueueItem,
    dismissValue: unknown,
  ): Promise<T> {
    return new Promise<T>((resolve) => {
      entries.value = [
        ...entries.value,
        {
          item,
          dismissValue,
          resolve: (value: unknown) => resolve(value as T),
          settled: false,
        },
      ]
    })
  }

  function alert(messageOrOptions: string | DialogAlertOptions): Promise<void> {
    const options: DialogAlertOptions =
      typeof messageOrOptions === 'string' ? { message: messageOrOptions } : messageOrOptions
    const item: DialogQueueItem = {
      id: nextDialogId(options.id),
      kind: 'alert',
      title: options.title,
      message: options.message,
      type: options.type ?? 'alert',
      tone: options.tone ?? 'neutral',
      maxWidth: options.maxWidth,
      closable: options.closable ?? true,
      closeLabel: options.closeLabel,
      closeOnBackdrop: options.closeOnBackdrop,
      closeOnEscape: options.closeOnEscape,
      ariaLabel: options.ariaLabel,
      actions: [],
      confirmText: options.confirmText,
      cancelText: undefined,
      focusCancel: false,
    }
    return enqueue<void>(item, undefined)
  }

  function confirm(messageOrOptions: string | DialogConfirmOptions): Promise<boolean> {
    const options: DialogConfirmOptions =
      typeof messageOrOptions === 'string' ? { message: messageOrOptions } : messageOrOptions
    const item: DialogQueueItem = {
      id: nextDialogId(options.id),
      kind: 'confirm',
      title: options.title,
      message: options.message,
      type: options.type ?? 'alert',
      tone: options.tone ?? 'neutral',
      maxWidth: options.maxWidth,
      closable: options.closable ?? true,
      closeLabel: options.closeLabel,
      closeOnBackdrop: options.closeOnBackdrop,
      closeOnEscape: options.closeOnEscape,
      ariaLabel: options.ariaLabel,
      actions: [],
      confirmText: options.confirmText,
      cancelText: options.cancelText,
      focusCancel: Boolean(options.focusCancel),
    }
    return enqueue<boolean>(item, false)
  }

  function open<T = string>(options: DialogOpenOptions<T>): Promise<T | undefined> {
    const actions: readonly DialogAction<unknown>[] = (options.actions ?? []).map((action) => ({
      ...action,
    }))
    const item: DialogQueueItem = {
      id: nextDialogId(options.id),
      kind: 'open',
      title: options.title,
      message: options.message,
      type: options.type ?? 'modal',
      tone: options.tone ?? 'neutral',
      maxWidth: options.maxWidth,
      closable: options.closable ?? true,
      closeLabel: options.closeLabel,
      closeOnBackdrop: options.closeOnBackdrop,
      closeOnEscape: options.closeOnEscape,
      ariaLabel: options.ariaLabel,
      actions,
      confirmText: undefined,
      cancelText: undefined,
      focusCancel: false,
    }
    return enqueue<T | undefined>(item, options.dismissValue)
  }

  function close(id?: string): void {
    const target = id ? entries.value.find((entry) => entry.item.id === id) : entries.value[0]
    if (!target) {
      return
    }
    settleEntry(target.item.id, target.dismissValue)
  }

  function clear(): void {
    const snapshot = entries.value.slice()
    entries.value = []
    for (const entry of snapshot) {
      if (entry.settled) {
        continue
      }
      entry.settled = true
      entry.resolve(entry.dismissValue)
    }
  }

  const controller: DialogController = {
    current,
    queue: readonly(queue),
    count,
    alert,
    confirm,
    open,
    close,
    clear,
  }

  internalResolvers.set(controller, settleEntry)
  return controller
}

/** 获取祖先 VfkDialogHost 注入的控制器；未命中时返回独立控制器实例 */
export function useDialog(): DialogController {
  if (getCurrentInstance()) {
    const injected = inject(DIALOG_CONTROLLER_KEY, null)
    if (injected) {
      return injected
    }
  }
  return createDialogController()
}
