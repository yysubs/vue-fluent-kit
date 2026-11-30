<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import VfkToast from './VfkToast.vue'
import type { VfkToastItem, VfkToasterProps } from './types'

const props = withDefaults(defineProps<VfkToasterProps>(), {
  modelValue: undefined,
  position: 'bottom-end',
  timeout: 3000,
  pauseOnHover: true,
  teleport: false,
  closeLabel: '关闭',
})

const emit = defineEmits<{
  'update:modelValue': [items: VfkToastItem[]]
  dismiss: [item: VfkToastItem]
}>()

defineSlots<{
  /** 自定义单条消息的渲染（回退为内置 VfkToast）；作用域为 { item, dismiss } */
  default?: (scope: { item: VfkToastItem; dismiss: () => void }) => unknown
}>()

/** 离场动画时长，对应 durationNormal（200ms） */
const LEAVE_DURATION_MS = 200

const el = ref<HTMLDivElement | null>(null)
const uncontrolledItems = ref<VfkToastItem[]>([])
const leavingKeys = ref<Set<string>>(new Set())

/** 父级传入 modelValue 时以其为准，否则使用组件内部维护的消息列表 */
const items = computed(() => props.modelValue ?? uncontrolledItems.value)

type TimerRecord = { timer: number; remaining: number; startedAt: number }
const timers = new Map<string, TimerRecord>()
const startedKeys = new Set<string>()

/** 渲染 key 与计时器 key：优先取消息 id，否则回退到数组下标 */
function keyOf(item: VfkToastItem, index: number): string {
  return item.id !== undefined ? String(item.id) : `vfk-toast-idx-${index}`
}

function startTimer(key: string, item: VfkToastItem) {
  if (startedKeys.has(key)) return
  const timeout = item.timeout ?? props.timeout
  startedKeys.add(key)
  if (timeout <= 0) return
  const record: TimerRecord = {
    timer: window.setTimeout(() => dismissByKey(key), timeout),
    remaining: timeout,
    startedAt: Date.now(),
  }
  timers.set(key, record)
}

function stopTimer(key: string) {
  const record = timers.get(key)
  if (record) window.clearTimeout(record.timer)
  timers.delete(key)
  startedKeys.delete(key)
}

function scheduleRemoval(key: string) {
  stopTimer(key)
  leavingKeys.value = new Set(leavingKeys.value).add(key)
  window.setTimeout(() => {
    const nextLeaving = new Set(leavingKeys.value)
    nextLeaving.delete(key)
    leavingKeys.value = nextLeaving
    removeByKey(key)
  }, LEAVE_DURATION_MS)
}

function removeByKey(key: string) {
  if (!props.modelValue) {
    uncontrolledItems.value = uncontrolledItems.value.filter(
      (item, index) => keyOf(item, index) !== key,
    )
    return
  }
  emit('update:modelValue', props.modelValue.filter((item, index) => keyOf(item, index) !== key))
}

function dismiss(item: VfkToastItem, index: number) {
  const key = keyOf(item, index)
  if (leavingKeys.value.has(key)) return
  scheduleRemoval(key)
  emit('dismiss', item)
}

function dismissByKey(key: string) {
  const index = items.value.findIndex((item, i) => keyOf(item, i) === key)
  if (index === -1) return
  dismiss(items.value[index], index)
}

/** 悬停暂停：记录剩余时间并停表；移出后按剩余时间续表 */
function pause(key: string) {
  if (!props.pauseOnHover) return
  const record = timers.get(key)
  if (!record) return
  window.clearTimeout(record.timer)
  record.remaining = Math.max(record.remaining - (Date.now() - record.startedAt), 0)
}

function resume(key: string, item: VfkToastItem) {
  if (!props.pauseOnHover) return
  const record = timers.get(key)
  if (!record) return
  record.startedAt = Date.now()
  record.timer = window.setTimeout(() => dismissByKey(key), record.remaining)
}

watch(
  items,
  (current) => {
    const keys = new Set(current.map((item, index) => keyOf(item, index)))
    for (const key of [...timers.keys()]) {
      if (!keys.has(key)) stopTimer(key)
    }
    const nextLeaving = new Set(leavingKeys.value)
    for (const key of nextLeaving) {
      if (!keys.has(key)) nextLeaving.delete(key)
    }
    leavingKeys.value = nextLeaving
    current.forEach((item, index) => startTimer(keyOf(item, index), item))
  },
  { deep: true, immediate: true },
)

onBeforeUnmount(() => {
  for (const key of [...timers.keys()]) stopTimer(key)
})
</script>

<template>
  <Teleport to="body" :disabled="!teleport">
    <div
      ref="el"
      class="vfk-toaster"
      :class="`vfk-toaster--${position}`"
      aria-live="polite"
    >
      <template v-for="(item, index) in items" :key="keyOf(item, index)">
        <slot :item="item" :dismiss="() => dismiss(item, index)">
          <VfkToast
            :title="item.title"
            :body="item.body"
            :intent="item.intent ?? 'info'"
            :appearance="item.appearance ?? 'bar'"
            :closable="item.closable ?? true"
            :close-label="item.closeLabel ?? closeLabel"
            :leaving="leavingKeys.has(keyOf(item, index))"
            @mouseenter="pause(keyOf(item, index))"
            @mouseleave="resume(keyOf(item, index), item)"
            @dismiss="dismiss(item, index)"
          />
        </slot>
      </template>
    </div>
  </Teleport>
</template>
