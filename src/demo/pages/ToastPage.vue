<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkInput,
  VfkToast,
  VfkToaster,
  useToaster,
  type ToastAppearance,
  type ToastIntent,
  type ToastPosition,
  type VfkToastItem,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const t = computed(() => messages.value.controls.toast)

const tocItems = computed<TocItem[]>(() => [
  { id: 'toast-playground', label: messages.value.controls.playground },
  { id: 'toast-intents', label: t.value.secIntents },
  { id: 'toast-appearances', label: t.value.secAppearances },
  { id: 'toast-positions', label: t.value.secPositions },
  { id: 'toast-lifecycle', label: t.value.secLifecycle },
  { id: 'toast-imperative', label: t.value.secImperative },
  { id: 'toast-slots', label: t.value.cardSlotsTitle },
  { id: 'toast-api', label: 'API' },
])

const intents: ToastIntent[] = ['info', 'success', 'warning', 'error']
const appearances: ToastAppearance[] = ['bar', 'body']

const title = ref('')
const body = ref('')
const intent = ref<ToastIntent>('info')
const appearance = ref<ToastAppearance>('bar')
const position = ref<ToastPosition>('bottom-end')
const timeout = ref(3000)
const pauseOnHover = ref(true)
const teleport = ref(false)

const timeouts: { label: string; value: number }[] = [
  { label: '3000ms', value: 3000 },
  { label: '5000ms', value: 5000 },
  { label: '0', value: 0 },
]

const positions: ToastPosition[] = ['top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end']

const playgroundItems = ref<VfkToastItem[]>([])
let uid = 0

function pushTo(target: VfkToastItem[], overrides: Partial<VfkToastItem> = {}) {
  target.push({
    id: `demo-toast-${++uid}`,
    title: title.value || t.value.playgroundTitle,
    body: body.value || undefined,
    intent: intent.value,
    appearance: appearance.value,
    timeout: timeout.value,
    ...overrides,
  })
}

const burstLabels = computed(() => ({
  info: t.value.playgroundTitle,
  success: t.value.cardIntentsTitle,
  warning: t.value.cardLifecycleTitle,
  error: t.value.cardIntentsDesc,
}))

const playgroundCode = computed(() => {
  const attrs: string[] = ['v-model="toasts"']
  if (position.value !== 'bottom-end') attrs.push(`position="${position.value}"`)
  if (timeout.value !== 3000) attrs.push(`:timeout="${timeout.value}"`)
  if (!pauseOnHover.value) attrs.push(':pause-on-hover="false"')
  if (teleport.value) attrs.push('teleport')
  return `<VfkToaster ${attrs.join(' ')} />

toasts.value.push({
  id: 'saved',
  title: '${title.value}',${body.value ? `\n  body: '${body.value}',` : ''}
  intent: '${intent.value}',
  appearance: '${appearance.value}',
})`
})

const intentsCode = `<VfkToaster v-model="toasts" />
toasts.value.push({ title: '...', intent: 'info' })
toasts.value.push({ title: '...', intent: 'success' })
toasts.value.push({ title: '...', intent: 'warning' })
toasts.value.push({ title: '...', intent: 'error' })`

const appearancesCode = `<VfkToast title="..." intent="success" appearance="bar" />
<VfkToast title="..." intent="warning" appearance="body" />`

const positionsCode = `<!-- 每个 Toaster 负责一个屏幕位置 -->
<VfkToaster v-model="topItems" position="top-center" />
<VfkToaster v-model="startItems" position="bottom-start" />
<VfkToaster v-model="endItems" position="bottom-end" />`

const lifecycleCode = `<VfkToaster v-model="toasts" :timeout="3000" :pause-on-hover="true" />
toasts.value.push({ title: '...', timeout: 0 })`

const imperativeCode = `const { toasts, info, success, warning, error, dismiss, clear } = useToaster()

<VfkToaster v-model="toasts" />
success('已保存', { body: '更改已同步到云端' })
dismiss(id)
clear()`

const slotsCode = `<VfkToaster v-model="toasts">
  <template #default="{ item, dismiss }">
    <VfkToast v-bind="item" @dismiss="dismiss">
      <template #actions>
        <VfkButton appearance="subtle" size="small" @click="undo">撤销</VfkButton>
      </template>
    </VfkToast>
  </template>
</VfkToaster>`

const topCenterItems = ref<VfkToastItem[]>([])
const bottomStartItems = ref<VfkToastItem[]>([])
const bottomEndItems = ref<VfkToastItem[]>([])
const lifecycleItems = ref<VfkToastItem[]>([])
const slotItems = ref<VfkToastItem[]>([])

const imperative = useToaster()

function pushPosition(target: VfkToastItem[], pos: ToastPosition, toastIntent: ToastIntent) {
  target.push({ id: `demo-position-${++uid}`, title: pos, intent: toastIntent, timeout: 0 })
}

function pushLifecycle() {
  lifecycleItems.value.push({
    id: `demo-lifecycle-${++uid}`,
    title: t.value.cardLifecycleTitle,
    body: t.value.cardLifecycleDesc,
    intent: 'info',
    appearance: 'body',
  })
}

function pushUndoToast() {
  slotItems.value.push({
    id: `demo-slot-${++uid}`,
    title: t.value.undoToast,
    intent: 'success',
    appearance: 'body',
    timeout: 0,
  })
}

function handleUndo(item: VfkToastItem) {
  slotItems.value = slotItems.value.filter((entry) => entry.id !== item.id)
}

const toasterPropRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'VfkToastItem[]',
    defaultValue: 'undefined',
    description: t.value.apiModelValue,
  },
  {
    name: 'position',
    type: "'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end'",
    defaultValue: "'bottom-end'",
    description: t.value.apiPosition,
  },
  {
    name: 'timeout',
    type: 'number',
    defaultValue: '3000',
    description: t.value.apiTimeout,
  },
  {
    name: 'pauseOnHover',
    type: 'boolean',
    defaultValue: 'true',
    description: t.value.apiPauseOnHover,
  },
  {
    name: 'teleport',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiTeleport,
  },
  {
    name: 'closeLabel',
    type: 'string',
    defaultValue: "'关闭'",
    description: t.value.apiCloseLabel,
  },
])

const toasterEventRows = computed<ApiRow[]>(() => [
  {
    name: '@update:modelValue',
    type: '(items: VfkToastItem[]) => void',
    description: t.value.apiUpdate,
  },
  {
    name: '@dismiss',
    type: '(item: VfkToastItem) => void',
    description: t.value.apiDismiss,
  },
  {
    name: '#default',
    type: 'slot ({ item, dismiss })',
    description: t.value.apiSlotDefault,
  },
])

const itemRows = computed<ApiRow[]>(() => [
  { name: 'id', type: 'string | number', defaultValue: 'undefined', description: t.value.apiItemId },
  { name: 'title', type: 'string', description: t.value.apiItemTitle, defaultValue: 'undefined' },
  { name: 'body', type: 'string', description: t.value.apiItemBody, defaultValue: 'undefined' },
  { name: 'intent', type: "'info' | 'success' | 'warning' | 'error'", defaultValue: "'info'", description: t.value.apiItemIntent },
  { name: 'appearance', type: "'bar' | 'body'", defaultValue: "'bar'", description: t.value.apiItemAppearance },
  { name: 'timeout', type: 'number', defaultValue: t.value.apiItemTimeoutDefault, description: t.value.apiItemTimeout },
  { name: 'closable', type: 'boolean', defaultValue: 'true', description: t.value.apiItemClosable },
  { name: 'closeLabel', type: 'string', defaultValue: "'关闭'", description: t.value.apiItemCloseLabel },
])

const toastRows = computed<ApiRow[]>(() => [
  { name: 'title', type: 'string', defaultValue: 'undefined', description: t.value.apiToastTitle },
  { name: 'body', type: 'string', defaultValue: 'undefined', description: t.value.apiToastBody },
  { name: 'intent', type: "'info' | 'success' | 'warning' | 'error'", defaultValue: "'info'", description: t.value.apiToastIntent },
  { name: 'appearance', type: "'bar' | 'body'", defaultValue: "'bar'", description: t.value.apiToastAppearance },
  { name: 'closable', type: 'boolean', defaultValue: 'true', description: t.value.apiToastClosable },
  { name: 'closeLabel', type: 'string', defaultValue: "'关闭'", description: t.value.apiToastCloseLabel },
  { name: '@dismiss', type: '() => void', description: t.value.apiToastDismiss },
  { name: '#title / #default / #actions', type: 'slot', description: t.value.apiToastSlots },
])

const useToasterRows = computed<ApiRow[]>(() => [
  { name: 'toasts', type: 'Ref<VfkToastItem[]>', description: t.value.apiUseToasts },
  { name: 'toast()', type: '(item: VfkToastItem) => string | number', description: t.value.apiUseToast },
  { name: 'info() / success() / warning() / error()', type: '(title: string, options?) => string | number', description: t.value.apiUseShortcuts },
  { name: 'dismiss()', type: '(id: string | number) => void', description: t.value.apiUseDismiss },
  { name: 'clear()', type: '() => void', description: t.value.apiUseClear },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Toast</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkToaster / VfkToast</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ t.desc }}</p>
      </header>

      <!-- 全局消息容器 -->
      <VfkToaster
        v-model="playgroundItems"
        :position="position"
        :timeout="timeout"
        :pause-on-hover="pauseOnHover"
        :teleport="teleport"
      />

      <section id="toast-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoCard :title="messages.controls.playground" :code="playgroundCode">
          <template #default>
            <div class="demo-stack" style="gap: 12px">
              <div class="demo-row" style="gap: 12px">
                <div class="demo-control-field" style="flex: 1">
                  <label class="demo-control-field__label" for="toast-title">{{ t.playgroundTitle }}</label>
                  <VfkInput id="toast-title" v-model="title" :placeholder="t.playgroundTitle" />
                </div>
                <div class="demo-control-field" style="flex: 1">
                  <label class="demo-control-field__label" for="toast-body">{{ t.playgroundBody }}</label>
                  <VfkInput id="toast-body" v-model="body" />
                </div>
              </div>

              <div class="demo-row" style="gap: 12px">
                <div class="demo-control-field">
                  <label class="demo-control-field__label" for="toast-intent">intent</label>
                  <select id="toast-intent" v-model="intent" class="demo-native-select">
                    <option v-for="item in intents" :key="item" :value="item">{{ item }}</option>
                  </select>
                </div>
                <div class="demo-control-field">
                  <label class="demo-control-field__label" for="toast-appearance">appearance</label>
                  <select id="toast-appearance" v-model="appearance" class="demo-native-select">
                    <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
                  </select>
                </div>
                <div class="demo-control-field">
                  <label class="demo-control-field__label" for="toast-position">position</label>
                  <select id="toast-position" v-model="position" class="demo-native-select">
                    <option v-for="item in positions" :key="item" :value="item">{{ item }}</option>
                  </select>
                </div>
                <div class="demo-control-field">
                  <label class="demo-control-field__label" for="toast-timeout">timeout</label>
                  <select id="toast-timeout" v-model.number="timeout" class="demo-native-select">
                    <option v-for="item in timeouts" :key="item.value" :value="item.value">{{ item.label }}</option>
                  </select>
                </div>
              </div>

              <div class="demo-row" style="gap: 16px">
                <VfkCheckbox v-model="pauseOnHover" label="pauseOnHover" />
                <VfkCheckbox v-model="teleport" label="teleport" />
              </div>

              <div class="demo-row" style="gap: 12px; align-items: center">
                <VfkButton appearance="primary" @click="pushTo(playgroundItems)">
                  {{ t.playgroundSend }}
                </VfkButton>
                <VfkButton
                  appearance="secondary"
                  @click="intents.forEach((item) => pushTo(playgroundItems, { intent: item, title: burstLabels[item] }))"
                >
                  {{ t.playgroundBurst }}
                </VfkButton>
                <span class="demo-inline-code">
                  {{ t.currentCount }}: {{ playgroundItems.length ? playgroundItems.length : t.emptyList }}
                </span>
              </div>
            </div>
          </template>
        </DemoCard>
      </section>

      <section id="toast-intents" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secIntents }}</h2>
        </div>

        <DemoCard :title="t.cardIntentsTitle" :description="t.cardIntentsDesc" :code="intentsCode">
          <div class="demo-stack" style="gap: 10px">
            <div
              v-for="item in intents"
              :key="item"
              style="display: flex; align-items: center; gap: 12px"
            >
              <code class="demo-inline-code" style="min-width: 72px">{{ item }}</code>
              <VfkToast :title="t.cardIntentsTitle" :intent="item" :closable="false" style="width: 360px" />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="toast-appearances" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secAppearances }}</h2>
        </div>

        <DemoCard :title="t.cardAppearancesTitle" :code="appearancesCode">
          <div class="demo-stack" style="gap: 12px">
            <div style="display: flex; flex-direction: column; gap: 10px">
              <VfkToast title="bar" body="Fluent 2" intent="info" appearance="bar" />
              <VfkToast title="body" body="Fluent 2" intent="warning" appearance="body" />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="toast-positions" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secPositions }}</h2>
        </div>

        <DemoCard :title="t.cardPositionsTitle" :code="positionsCode">
          <template #default>
            <div class="demo-stack" style="gap: 12px">
              <VfkToaster v-model="topCenterItems" position="top-center" :timeout="0" />
              <VfkToaster v-model="bottomStartItems" position="bottom-start" :timeout="0" />
              <VfkToaster v-model="bottomEndItems" position="bottom-end" :timeout="0" />
              <div class="demo-row" style="gap: 12px">
                <VfkButton appearance="secondary" @click="pushPosition(topCenterItems, 'top-center', 'info')">top-center</VfkButton>
                <VfkButton appearance="secondary" @click="pushPosition(bottomStartItems, 'bottom-start', 'success')">bottom-start</VfkButton>
                <VfkButton appearance="secondary" @click="pushPosition(bottomEndItems, 'bottom-end', 'warning')">bottom-end</VfkButton>
              </div>
            </div>
          </template>
        </DemoCard>
      </section>

      <section id="toast-lifecycle" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secLifecycle }}</h2>
        </div>

        <DemoCard :title="t.cardLifecycleTitle" :description="t.cardLifecycleDesc" :code="lifecycleCode">
          <template #default>
            <div class="demo-stack" style="gap: 12px">
              <VfkToaster v-model="lifecycleItems" position="bottom-center" :timeout="3000" :pause-on-hover="true" />
              <VfkButton appearance="primary" @click="pushLifecycle">
                {{ t.cardLifecycleTitle }}
              </VfkButton>
            </div>
          </template>
        </DemoCard>
      </section>

      <section id="toast-imperative" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secImperative }}</h2>
        </div>

        <DemoCard :title="t.cardImperativeTitle" :description="t.cardImperativeDesc" :code="imperativeCode">
          <template #default>
            <div class="demo-stack" style="gap: 12px">
              <VfkToaster v-model="imperative.toasts.value" position="bottom-end" />
              <div class="demo-row" style="gap: 12px">
                <VfkButton appearance="secondary" @click="imperative.info(t.cardImperativeTitle, { timeout: 0 })">info</VfkButton>
                <VfkButton appearance="secondary" @click="imperative.success(t.cardImperativeTitle, { timeout: 0 })">success</VfkButton>
                <VfkButton appearance="secondary" @click="imperative.warning(t.cardImperativeTitle, { timeout: 0 })">warning</VfkButton>
                <VfkButton appearance="secondary" @click="imperative.error(t.cardImperativeTitle, { timeout: 0 })">error</VfkButton>
                <VfkButton appearance="subtle" @click="imperative.clear()">clear</VfkButton>
              </div>
            </div>
          </template>
        </DemoCard>
      </section>

      <section id="toast-slots" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.cardSlotsTitle }}</h2>
        </div>

        <DemoCard :title="t.cardSlotsTitle" :description="t.cardSlotsDesc" :code="slotsCode">
          <template #default>
            <div class="demo-stack" style="gap: 12px">
              <VfkToaster v-model="slotItems" position="bottom-start" :timeout="0">
                <template #default="{ item, dismiss }">
                  <VfkToast
                    :title="item.title"
                    :body="item.body"
                    :intent="item.intent ?? 'info'"
                    :appearance="item.appearance ?? 'bar'"
                    :closable="item.closable ?? true"
                    @dismiss="dismiss"
                  >
                    <template #actions>
                      <VfkButton appearance="subtle" size="small" @click="handleUndo(item)">
                        {{ t.undoLabel }}
                      </VfkButton>
                    </template>
                  </VfkToast>
                </template>
              </VfkToaster>
              <VfkButton appearance="primary" @click="pushUndoToast">{{ t.undoToast }}</VfkButton>
            </div>
          </template>
        </DemoCard>
      </section>

      <section id="toast-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkToaster Props" :rows="toasterPropRows" />
          <DemoApiTable
            :title="`VfkToaster ${messages.controls.eventsSlots}`"
            :kind-label="messages.controls.eventsSlots"
            :rows="toasterEventRows"
            :show-default="false"
          />
          <DemoApiTable title="VfkToastItem（v-model 数组元素）" :rows="itemRows" />
          <DemoApiTable title="VfkToast Props / Slots" :rows="toastRows" />
          <DemoApiTable title="useToaster() 返回值" :rows="useToasterRows" />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
