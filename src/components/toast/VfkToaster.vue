<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import VfkToast from './VfkToast.vue'
import type { VfkToastItem, VfkToasterProps } from './types'

const props = withDefaults(defineProps<VfkToasterProps>(), {
  modelValue: () => [],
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
  /** 自定义单条消息的渲染（回退为内置 VfkToast）；作用域为 { item, dismiss, leaving } */
  default?: (scope: { item: VfkToastItem; dismiss: () => void; leaving: boolean }) => unknown
}>()

/** 离场动画时长，对应 durationNormal（200ms） */
const LEAVE_DURATION_MS = 200

const el = ref<HTMLDivElement | null>(null)
const leavingKeys = ref<Set<string>>(new Set())

type TimerRecord = { timer: number; remaining: number; startedAt: number; paused: boolean }

const timers = new Map<string, TimerRecord>()
const startedKeys = new Set<string>()
const leaveTimers = new Map<string, number>()
const removalQueue = new Set<string>()
let flushScheduled = false

/** 渲染 key 与计时器 key：优先取消息 id，否则回退到数组下标 */
function keyOf(item: VfkToastItem, index: number): string {
  return item.id !== undefined ? String(item.id) : `vfk-toast-idx-${index}`
}

function startTimer(key: string, item: VfkToastItem) {
  if (startedKeys.has(key)) return
  startedKeys.add(key)
  const timeout = item.timeout ?? props.timeout
  if (timeout <= 0) return
  timers.set(key, {
    timer: window.setTimeout(() => dismissByKey(key), timeout),
    remaining: timeout,
    startedAt: Date.now(),
    paused: false,
  })
}

function stopTimer(key: string) {
  const record = timers.get(key)
  if (record) window.clearTimeout(record.timer)
  timers.delete(key)
  startedKeys.delete(key)
}

function clearLeaveTimer(key: string) {
  const timer = leaveTimers.get(key)
  if (timer !== undefined) window.clearTimeout(timer)
  leaveTimers.delete(key)
}

/** 同一批离场的消息合并为一次 update:modelValue，避免基于旧快照多次过滤互相覆盖 */
function flushRemovals() {
  flushScheduled = false
  if (!removalQueue.size) return
  const keys = new Set(removalQueue)
  removalQueue.clear()
  const next = props.modelValue.filter((item, index) => !keys.has(keyOf(item, index)))
  if (next.length !== props.modelValue.length) emit('update:modelValue', next)
}

function scheduleRemoval(key: string) {
  stopTimer(key)
  const nextLeaving = new Set(leavingKeys.value)
  nextLeaving.add(key)
  leavingKeys.value = nextLeaving
  clearLeaveTimer(key)
  leaveTimers.set(
    key,
    window.setTimeout(() => {
      leaveTimers.delete(key)
      const nextLeaving = new Set(leavingKeys.value)
      nextLeaving.delete(key)
      leavingKeys.value = nextLeaving
      // 动画播完才入队，后一条尚未播完离场动画的消息不会被提前移除
      removalQueue.add(key)
      if (!flushScheduled) {
        flushScheduled = true
        Promise.resolve().then(flushRemovals)
      }
    }, LEAVE_DURATION_MS),
  )
}

function dismiss(item: VfkToastItem, index: number) {
  const key = keyOf(item, index)
  if (leavingKeys.value.has(key) || removalQueue.has(key)) return
  scheduleRemoval(key)
  emit('dismiss', item)
}

function dismissByKey(key: string) {
  const index = props.modelValue.findIndex((item, i) => keyOf(item, i) === key)
  if (index === -1) return
  dismiss(props.modelValue[index], index)
}

/** 悬停或键盘聚焦时暂停倒计时：记录剩余时间并停表；移出或失焦后按剩余时间续表 */
function pause(key: string) {
  if (!props.pauseOnHover) return
  const record = timers.get(key)
  if (!record || record.paused) return
  window.clearTimeout(record.timer)
  record.remaining = Math.max(record.remaining - (Date.now() - record.startedAt), 0)
  record.paused = true
}

function resume(key: string) {
  if (!props.pauseOnHover) return
  const record = timers.get(key)
  if (!record || !record.paused) return
  window.clearTimeout(record.timer)
  record.startedAt = Date.now()
  record.paused = false
  record.timer = window.setTimeout(() => dismissByKey(key), record.remaining)
}

watch(
  () => props.modelValue,
  (current) => {
    const keys = new Set(current.map((item, index) => keyOf(item, index)))
    for (const key of [...startedKeys]) {
      if (!keys.has(key)) {
        stopTimer(key)
        clearLeaveTimer(key)
      }
    }
    const nextLeaving = new Set(leavingKeys.value)
    for (const key of nextLeaving) {
      if (!keys.has(key)) {
        nextLeaving.delete(key)
        removalQueue.delete(key)
      }
    }
    leavingKeys.value = nextLeaving
    current.forEach((item, index) => startTimer(keyOf(item, index), item))
  },
  { deep: true, immediate: true },
)

onBeforeUnmount(() => {
  for (const key of [...timers.keys()]) stopTimer(key)
  for (const key of [...leaveTimers.keys()]) clearLeaveTimer(key)
  // 清空离场队列，避免卸载瞬间已排入的 microtask 仍向外 emit
  removalQueue.clear()
  flushScheduled = false
})

defineExpose({ el })
</script>

<template>
  <Teleport to="body" :disabled="!teleport">
    <div ref="el" class="vfk-toaster" :class="`vfk-toaster--${position}`">
      <div
        v-for="(item, index) in modelValue"
        :key="keyOf(item, index)"
        class="vfk-toaster__item"
        :class="{ 'vfk-toaster__item--leaving': leavingKeys.has(keyOf(item, index)) }"
        @mouseenter="pause(keyOf(item, index))"
        @mouseleave="resume(keyOf(item, index))"
        @focusin="pause(keyOf(item, index))"
        @focusout="resume(keyOf(item, index))"
      >
        <slot
          :item="item"
          :dismiss="() => dismiss(item, index)"
          :leaving="leavingKeys.has(keyOf(item, index))"
        >
          <VfkToast
            :title="item.title"
            :body="item.body"
            :intent="item.intent ?? 'info'"
            :appearance="item.appearance ?? 'bar'"
            :closable="item.closable ?? true"
            :close-label="item.closeLabel ?? closeLabel"
            @dismiss="dismiss(item, index)"
          />
        </slot>
      </div>
    </div>
  </Teleport>
</template>
