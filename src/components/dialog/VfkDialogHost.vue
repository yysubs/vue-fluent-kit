<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, provide, ref, watch } from 'vue'
import VfkButton from '../button/VfkButton.vue'
import { DIALOG_CONTROLLER_KEY } from './context'
import type { DialogAction, DialogQueueItem, VfkDialogHostProps } from './types'
import { createDialogController, resolveDialogItem } from './useDialog'
import VfkDialog from './VfkDialog.vue'
import VfkDialogBody from './VfkDialogBody.vue'

const props = withDefaults(defineProps<VfkDialogHostProps>(), {
  controller: undefined,
  closeLabel: '关闭',
  confirmLabel: '确定',
  cancelLabel: '取消',
})

defineSlots<{
  /** 页面或子树内容，可通过 useDialog() 获取当前宿主控制器 */
  default?: () => unknown
  /** 自定义队首弹窗正文，作用域为 { item, resolve, dismiss } */
  content?: (scope: {
    item: DialogQueueItem
    resolve: (value: unknown) => void
    dismiss: () => void
  }) => unknown
}>()

const ownsController = !props.controller
const activeController = props.controller ?? createDialogController()

provide(DIALOG_CONTROLLER_KEY, activeController)

const current = computed(() => activeController.current.value)
const dialogOpen = ref(false)
const dialogRef = ref<{ show: () => void; hide: () => void } | null>(null)
let reopenToken = 0
let reopenPending = false

function needsModalBoundaryRestart(prev: DialogQueueItem | null, next: DialogQueueItem | null): boolean {
  if (!prev || !next) {
    return false
  }
  return (prev.type === 'non-modal') !== (next.type === 'non-modal')
}

function reopenNext() {
  const token = ++reopenToken
  reopenPending = true
  dialogOpen.value = false
  void nextTick(() => {
    if (token !== reopenToken) {
      return
    }
    reopenPending = false
    if (!current.value) {
      return
    }
    dialogOpen.value = true
    void nextTick(() => {
      if (token !== reopenToken || !current.value) {
        return
      }
      dialogRef.value?.show()
    })
  })
}

watch(
  current,
  (next, prev) => {
    if (!next) {
      reopenToken += 1
      reopenPending = false
      dialogOpen.value = false
      return
    }
    if (reopenPending) {
      return
    }
    if (!prev) {
      reopenToken += 1
      dialogOpen.value = true
      return
    }
    if (needsModalBoundaryRestart(prev, next) || !dialogOpen.value) {
      reopenNext()
    }
  },
  { immediate: true },
)

function resolveCurrent(value: unknown) {
  const item = current.value
  if (!item) {
    return
  }
  resolveDialogItem(activeController, item.id, value)
}

function dismissCurrent() {
  const item = current.value
  if (!item) {
    return
  }
  activeController.close(item.id)
  if (current.value) {
    reopenNext()
  } else {
    reopenToken += 1
    reopenPending = false
    dialogOpen.value = false
  }
}

function handleModelUpdate(open: boolean) {
  if (open) {
    dialogOpen.value = true
    return
  }
  dialogOpen.value = false
  if (!current.value) {
    return
  }
  activeController.close(current.value.id)
  if (current.value) {
    reopenNext()
  } else {
    reopenToken += 1
    reopenPending = false
  }
}

function handleAction(action: DialogAction<unknown>) {
  resolveCurrent(action.value)
}

onBeforeUnmount(() => {
  reopenToken += 1
  reopenPending = false
  if (ownsController) {
    activeController.clear()
  }
})
</script>

<template>
  <slot />

  <VfkDialog
    ref="dialogRef"
    :model-value="dialogOpen"
    :type="current?.type ?? 'modal'"
    :tone="current?.tone ?? 'neutral'"
    :max-width="current?.maxWidth"
    :aria-label="current?.ariaLabel"
    :close-on-backdrop="current?.closeOnBackdrop"
    :close-on-escape="current?.closeOnEscape"
    :focus-key="current?.id"
    @update:model-value="handleModelUpdate"
  >
    <VfkDialogBody
      v-if="current"
      :title="current.title"
      :closable="current.closable"
      :close-label="current.closeLabel ?? closeLabel"
    >
      <slot
        name="content"
        :item="current"
        :resolve="resolveCurrent"
        :dismiss="dismissCurrent"
      >
        <p v-if="current.message" class="vfk-dialog-host__message">
          {{ current.message }}
        </p>
      </slot>

      <template #action>
        <template v-if="current.kind === 'alert'">
          <VfkButton
            appearance="primary"
            :class="{ 'vfk-dialog-action--danger': current.tone === 'danger' }"
            autofocus
            @click="resolveCurrent(undefined)"
          >
            {{ current.confirmText ?? confirmLabel }}
          </VfkButton>
        </template>

        <template v-else-if="current.kind === 'confirm'">
          <VfkButton
            appearance="secondary"
            :autofocus="current.focusCancel ? true : undefined"
            @click="resolveCurrent(false)"
          >
            {{ current.cancelText ?? cancelLabel }}
          </VfkButton>
          <VfkButton
            appearance="primary"
            :class="{ 'vfk-dialog-action--danger': current.tone === 'danger' }"
            :autofocus="!current.focusCancel ? true : undefined"
            @click="resolveCurrent(true)"
          >
            {{ current.confirmText ?? confirmLabel }}
          </VfkButton>
        </template>

        <template v-else>
          <template v-if="current.actions.length > 0">
            <VfkButton
              v-for="(action, idx) in current.actions"
              :key="`${current.id}-action-${idx}`"
              :appearance="action.appearance ?? 'secondary'"
              :class="{ 'vfk-dialog-action--danger': action.danger }"
              :disabled="action.disabled"
              :autofocus="action.autofocus ? true : undefined"
              @click="handleAction(action)"
            >
              {{ action.label }}
            </VfkButton>
          </template>
          <VfkButton
            v-else
            appearance="primary"
            :class="{ 'vfk-dialog-action--danger': current.tone === 'danger' }"
            autofocus
            @click="dismissCurrent"
          >
            {{ confirmLabel }}
          </VfkButton>
        </template>
      </template>
    </VfkDialogBody>
  </VfkDialog>
</template>
