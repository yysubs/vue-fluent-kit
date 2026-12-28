<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import VfkButton from '../button/VfkButton.vue'
import type { FileUploadRejectedItem, VfkFileUploadProps } from './types'

const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  'fluent-button',
  'fluent-anchor-button',
  'fluent-compound-button',
  'fluent-toggle-button',
  'fluent-menu-button',
  'fluent-link',
  'fluent-checkbox',
  'fluent-switch',
  'fluent-radio',
  'fluent-text-input',
  'fluent-textarea',
  'fluent-dropdown',
  'fluent-slider',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="switch"]',
].join(', ')

const props = withDefaults(defineProps<VfkFileUploadProps>(), {
  variant: 'dropzone',
  accept: undefined,
  multiple: false,
  disabled: false,
  maxSize: undefined,
  maxFiles: undefined,
  name: undefined,
  label: '点击或拖放文件到此处',
  description: undefined,
  buttonLabel: '选择文件',
  dragOverlayLabel: '释放以上传文件',
  ariaLabel: undefined,
})

const emit = defineEmits<{
  select: [files: File[], event: Event]
  reject: [rejected: FileUploadRejectedItem[], event: Event]
  'drag-change': [dragging: boolean]
}>()

defineSlots<{
  /** 自定义主体或触发器内容 */
  default?: (props: { open: () => void; isDragging: boolean; disabled: boolean }) => unknown
  /** overlay 形态下拖入文件时展示的蒙层内容 */
  overlay?: (props: { isDragging: boolean }) => unknown
}>()

const el = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
let dragDepth = 0

const acceptTokens = computed(() => {
  if (!props.accept) {
    return []
  }
  return props.accept
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length > 0)
})

const effectiveMaxSize = computed<number | undefined>(() => {
  if (typeof props.maxSize === 'number' && Number.isFinite(props.maxSize) && props.maxSize > 0) {
    return props.maxSize
  }
  return undefined
})

const effectiveMaxFiles = computed<number | undefined>(() => {
  if (!props.multiple) {
    return 1
  }
  if (
    typeof props.maxFiles === 'number' &&
    Number.isInteger(props.maxFiles) &&
    props.maxFiles > 0
  ) {
    return props.maxFiles
  }
  return undefined
})

function setDragging(next: boolean) {
  if (isDragging.value === next) {
    return
  }
  isDragging.value = next
  emit('drag-change', next)
}

function resetDragState() {
  dragDepth = 0
  setDragging(false)
}

watch(
  () => [props.disabled, props.variant] as const,
  ([disabled], prev) => {
    if (disabled || (prev && prev[1] !== props.variant)) {
      resetDragState()
    }
  },
)

function hasDraggedFiles(event: DragEvent): boolean {
  const dt = event.dataTransfer
  if (!dt) {
    return false
  }
  if (dt.types && dt.types.length > 0) {
    return Array.from(dt.types).includes('Files')
  }
  return Boolean(dt.files && dt.files.length > 0)
}

function matchesAccept(file: File): boolean {
  const tokens = acceptTokens.value
  if (tokens.length === 0) {
    return true
  }
  const fileName = file.name.toLowerCase()
  const mimeType = file.type.split(';')[0].trim().toLowerCase()
  for (const token of tokens) {
    if (token === '*' || token === '*/*') {
      return true
    }
    if (token.startsWith('.')) {
      if (fileName.endsWith(token)) {
        return true
      }
      continue
    }
    if (token.endsWith('/*')) {
      const prefix = token.slice(0, -1)
      if (mimeType.startsWith(prefix)) {
        return true
      }
      continue
    }
    if (mimeType === token) {
      return true
    }
  }
  return false
}

function processFiles(files: File[], event: Event) {
  if (props.disabled || files.length === 0) {
    return
  }
  const accepted: File[] = []
  const rejected: FileUploadRejectedItem[] = []
  const maxSize = effectiveMaxSize.value
  const maxFiles = effectiveMaxFiles.value

  for (const file of files) {
    if (!matchesAccept(file)) {
      rejected.push({ file, reason: 'accept' })
      continue
    }
    if (maxSize !== undefined && file.size > maxSize) {
      rejected.push({ file, reason: 'max-size' })
      continue
    }
    if (maxFiles !== undefined && accepted.length >= maxFiles) {
      rejected.push({ file, reason: 'max-files' })
      continue
    }
    accepted.push(file)
  }

  if (rejected.length > 0) {
    emit('reject', rejected, event)
  }
  if (accepted.length > 0) {
    emit('select', accepted, event)
  }
}

/** 编程式打开系统文件选择对话框 */
function open() {
  if (props.disabled) {
    return
  }
  inputEl.value?.click()
}

/** 清空隐藏文件输入框的当前值，以便再次选择同名文件 */
function reset() {
  if (inputEl.value) {
    inputEl.value.value = ''
  }
}

function handleInputChange(event: Event) {
  const input = event.target as HTMLInputElement | null
  const files = Array.from(input?.files ?? [])
  // 读取文件列表后立即清空 value，允许连续选择同一文件
  if (input) {
    input.value = ''
  }
  processFiles(files, event)
}

function handleDropzoneClick(event: MouseEvent) {
  if (props.disabled) {
    return
  }
  const target = event.target
  if (target instanceof Element && target !== el.value) {
    const interactive = target.closest(INTERACTIVE_SELECTOR)
    if (interactive && interactive !== el.value && el.value?.contains(interactive)) {
      return
    }
  }
  open()
}

function handleDropzoneKeydown(event: KeyboardEvent) {
  if (props.disabled || event.target !== el.value) {
    return
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    open()
  }
}

function handleDragEnter(event: DragEvent) {
  if (!hasDraggedFiles(event)) {
    return
  }
  event.preventDefault()
  if (props.disabled) {
    return
  }
  dragDepth += 1
  setDragging(true)
}

function handleDragOver(event: DragEvent) {
  if (!hasDraggedFiles(event)) {
    return
  }
  event.preventDefault()
  if (props.disabled) {
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'none'
    }
    return
  }
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
  if (dragDepth === 0) {
    dragDepth = 1
  }
  if (!isDragging.value) {
    setDragging(true)
  }
}

function handleDragLeave(event: DragEvent) {
  if (props.disabled || !hasDraggedFiles(event)) {
    return
  }
  const related = event.relatedTarget
  if (related === null || (related instanceof Node && !el.value?.contains(related))) {
    resetDragState()
    return
  }
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) {
    setDragging(false)
  }
}

function handleDrop(event: DragEvent) {
  const hasFiles = hasDraggedFiles(event)
  if (hasFiles) {
    event.preventDefault()
  }
  resetDragState()
  if (props.disabled || !hasFiles) {
    return
  }
  const files = Array.from(event.dataTransfer?.files ?? [])
  processFiles(files, event)
}

defineExpose({
  el,
  inputEl,
  open,
  reset,
})
</script>

<template>
  <span
    v-if="variant === 'button'"
    ref="el"
    class="vfk-file-upload vfk-file-upload--button"
    :class="{ 'vfk-file-upload--disabled': disabled }"
  >
    <input
      ref="inputEl"
      type="file"
      class="vfk-file-upload__input"
      tabindex="-1"
      aria-hidden="true"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      :name="name"
      @change="handleInputChange"
    />
    <slot :open="open" :is-dragging="isDragging" :disabled="disabled">
      <VfkButton :disabled="disabled" :aria-label="ariaLabel" @click="open">
        <template #start>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 13V4.5m0 0L6.5 8M10 4.5 13.5 8M4 13.5v1.25A1.25 1.25 0 0 0 5.25 16h9.5A1.25 1.25 0 0 0 16 14.75V13.5"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </template>
        {{ buttonLabel }}
      </VfkButton>
    </slot>
  </span>

  <div
    v-else-if="variant === 'overlay'"
    ref="el"
    class="vfk-file-upload vfk-file-upload--overlay"
    :class="{
      'vfk-file-upload--dragging': isDragging && !disabled,
      'vfk-file-upload--disabled': disabled,
    }"
    @dragenter="handleDragEnter"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <input
      ref="inputEl"
      type="file"
      class="vfk-file-upload__input"
      tabindex="-1"
      aria-hidden="true"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      :name="name"
      @change="handleInputChange"
    />
    <slot :open="open" :is-dragging="isDragging" :disabled="disabled" />
    <div v-if="isDragging && !disabled" class="vfk-file-upload__overlay" aria-hidden="true">
      <slot name="overlay" :is-dragging="isDragging">
        <span class="vfk-file-upload__overlay-content">
          <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 13V4.5m0 0L6.5 8M10 4.5 13.5 8M4 13.5v1.25A1.25 1.25 0 0 0 5.25 16h9.5A1.25 1.25 0 0 0 16 14.75V13.5"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span class="vfk-file-upload__overlay-label">{{ dragOverlayLabel }}</span>
        </span>
      </slot>
    </div>
  </div>

  <div
    v-else
    ref="el"
    role="button"
    class="vfk-file-upload vfk-file-upload--dropzone"
    :class="{
      'vfk-file-upload--dragging': isDragging && !disabled,
      'vfk-file-upload--disabled': disabled,
    }"
    :tabindex="disabled ? -1 : 0"
    :aria-disabled="disabled ? 'true' : undefined"
    :aria-label="ariaLabel"
    @click="handleDropzoneClick"
    @keydown="handleDropzoneKeydown"
    @dragenter="handleDragEnter"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <input
      ref="inputEl"
      type="file"
      class="vfk-file-upload__input"
      tabindex="-1"
      aria-hidden="true"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      :name="name"
      @change="handleInputChange"
    />
    <slot :open="open" :is-dragging="isDragging" :disabled="disabled">
      <span class="vfk-file-upload__icon" aria-hidden="true">
        <svg
          width="24"
          height="24"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10 13V4.5m0 0L6.5 8M10 4.5 13.5 8M4 13.5v1.25A1.25 1.25 0 0 0 5.25 16h9.5A1.25 1.25 0 0 0 16 14.75V13.5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <span class="vfk-file-upload__label">{{ label }}</span>
      <span v-if="description" class="vfk-file-upload__desc">{{ description }}</span>
    </slot>
  </div>
</template>
