<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkMessageBar,
  type MessageBarIntent,
  type MessageBarLayout,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'message-bar-playground', label: messages.value.controls.playground },
  { id: 'message-bar-intents', label: messages.value.controls.messageBar.secIntents },
  { id: 'message-bar-layouts', label: messages.value.controls.messageBar.secLayouts },
  { id: 'message-bar-dismiss', label: messages.value.controls.messageBar.secDismiss },
  { id: 'message-bar-api', label: 'API' },
])

const intent = ref<MessageBarIntent>('info')
const layout = ref<MessageBarLayout>('singleline')
const icon = ref(true)
const dismissible = ref(true)
const visible = ref(true)
const dismissCount = ref(0)

const playgroundVisible = ref(true)
const playgroundDismissCount = ref(0)

const intents: MessageBarIntent[] = ['info', 'success', 'warning', 'error']

const sampleByIntent = computed<Record<MessageBarIntent, string>>(() => ({
  info: messages.value.controls.messageBar.sampleInfo,
  success: messages.value.controls.messageBar.sampleSuccess,
  warning: messages.value.controls.messageBar.sampleWarning,
  error: messages.value.controls.messageBar.sampleError,
}))

const playgroundCode = computed(() => {
  const attrs = ['v-if="visible"']
  if (intent.value !== 'info') attrs.push(`intent="${intent.value}"`)
  if (layout.value !== 'singleline') attrs.push(`layout="${layout.value}"`)
  if (!icon.value) attrs.push(':icon="false"')
  if (!dismissible.value) attrs.push(':dismissible="false"')
  return `<VfkMessageBar ${attrs.join(' ')} @dismiss="onDismiss">
  ${sampleByIntent.value[intent.value]}
</VfkMessageBar>`
})

const intentsCode = computed(
  () =>
    intents
      .map((item) => `<VfkMessageBar intent="${item}">${sampleByIntent.value[item]}</VfkMessageBar>`)
      .join('\n'),
)

const layoutsCode = computed(
  () => `<VfkMessageBar layout="multiline" intent="warning" dismissible>
  ${messages.value.controls.messageBar.sampleWarning}
  <template #actions>
    <VfkButton size="small">${messages.value.controls.messageBar.actionRetry}</VfkButton>
    <VfkButton size="small" appearance="subtle">${messages.value.controls.messageBar.actionUndo}</VfkButton>
  </template>
</VfkMessageBar>
<VfkMessageBar layout="multiline" intent="error">
  ${messages.value.controls.messageBar.sampleError}
  <template #actions>
    <VfkButton size="small" appearance="primary">${messages.value.controls.messageBar.actionRetry}</VfkButton>
  </template>
</VfkMessageBar>`,
)

const dismissCode = computed(
  () => `<VfkMessageBar v-if="visible" intent="success" dismissible @dismiss="visible = false">
  ${messages.value.controls.messageBar.sampleSuccess}
</VfkMessageBar>`,
)

function handlePlaygroundDismiss() {
  playgroundDismissCount.value += 1
  playgroundVisible.value = false
}

function handleDismiss() {
  dismissCount.value += 1
  visible.value = false
}

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'intent',
    type: "'info' | 'success' | 'warning' | 'error'",
    defaultValue: "'info'",
    description: messages.value.controls.messageBar.apiIntent,
  },
  {
    name: 'layout',
    type: "'singleline' | 'multiline'",
    defaultValue: "'singleline'",
    description: messages.value.controls.messageBar.apiLayout,
  },
  {
    name: 'shape',
    type: "'rounded' | 'square'",
    defaultValue: "'rounded'",
    description: messages.value.controls.messageBar.apiShape,
  },
  {
    name: 'icon',
    type: 'boolean',
    defaultValue: 'true',
    description: messages.value.controls.messageBar.apiIcon,
  },
  {
    name: 'dismissible',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.messageBar.apiDismissible,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@dismiss',
    type: '(event: Event) => void',
    description: messages.value.controls.messageBar.apiDismiss,
  },
  {
    name: '#default / #icon / #actions / #dismiss',
    type: 'slot',
    description: messages.value.controls.messageBar.apiSlots,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">MessageBar</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkMessageBar</span>
            <span class="demo-tag">&lt;fluent-message-bar&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.messageBar.desc }}</p>
      </header>

      <section id="message-bar-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div class="demo-stack" style="width: 100%">
              <VfkMessageBar
                v-if="playgroundVisible"
                :intent="intent"
                :layout="layout"
                :icon="icon"
                :dismissible="dismissible"
                :dismiss-label="messages.controls.messageBar.dismissLabel"
                @dismiss="handlePlaygroundDismiss"
              >
                {{ sampleByIntent[intent] }}
              </VfkMessageBar>
              <div v-else class="demo-row">
                <VfkButton appearance="subtle" size="small" @click="playgroundVisible = true">
                  {{ messages.controls.messageBar.actionRetry }}
                </VfkButton>
              </div>
            </div>
          </template>

          <template #readout>
            <span>dismiss:</span>
            <code class="demo-inline-code">{{ playgroundDismissCount }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="mb-intent">intent</label>
              <select id="mb-intent" v-model="intent" class="demo-native-select">
                <option v-for="item in intents" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="mb-layout">layout</label>
              <select id="mb-layout" v-model="layout" class="demo-native-select">
                <option value="singleline">singleline</option>
                <option value="multiline">multiline</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="icon" label="icon" />
              <VfkCheckbox v-model="dismissible" label="dismissible" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="message-bar-intents" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.messageBar.secIntents }}</h2>
        </div>

        <DemoCard :title="messages.controls.messageBar.secIntents" :code="intentsCode" full>
          <div class="demo-stack">
            <VfkMessageBar v-for="item in intents" :key="item" :intent="item">
              {{ sampleByIntent[item] }}
            </VfkMessageBar>
          </div>
        </DemoCard>
      </section>

      <section id="message-bar-layouts" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.messageBar.secLayouts }}</h2>
        </div>

        <DemoCard :title="messages.controls.messageBar.secLayouts" :code="layoutsCode" full>
          <div class="demo-stack">
            <VfkMessageBar layout="multiline" intent="warning" dismissible>
              {{ messages.controls.messageBar.sampleWarning }}
              <template #actions>
                <VfkButton size="small">{{ messages.controls.messageBar.actionRetry }}</VfkButton>
                <VfkButton size="small" appearance="subtle">
                  {{ messages.controls.messageBar.actionUndo }}
                </VfkButton>
              </template>
            </VfkMessageBar>
            <VfkMessageBar layout="multiline" intent="error">
              {{ messages.controls.messageBar.sampleError }}
              <template #actions>
                <VfkButton size="small" appearance="primary">
                  {{ messages.controls.messageBar.actionRetry }}
                </VfkButton>
              </template>
            </VfkMessageBar>
          </div>
        </DemoCard>
      </section>

      <section id="message-bar-dismiss" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.messageBar.secDismiss }}</h2>
        </div>

        <DemoCard :title="messages.controls.messageBar.secDismiss" :code="dismissCode" full>
          <div class="demo-stack">
            <VfkMessageBar
              v-if="visible"
              intent="success"
              dismissible
              :dismiss-label="messages.controls.messageBar.dismissLabel"
              @dismiss="handleDismiss"
            >
              {{ messages.controls.messageBar.sampleSuccess }}
            </VfkMessageBar>
            <div v-else class="demo-row">
              <span class="demo-inline-code">已关闭 {{ dismissCount }} 次</span>
              <VfkButton appearance="subtle" size="small" @click="visible = true">
                {{ messages.controls.messageBar.actionRetry }}
              </VfkButton>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="message-bar-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props" :rows="propRows" />
          <DemoApiTable
            :title="messages.controls.eventsSlots"
            :kind-label="messages.controls.eventsSlots"
            :rows="eventSlotRows"
            :show-default="false"
          />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
