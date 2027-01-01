<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkDialog,
  VfkDialogBody,
  VfkMessageBubble,
  useMessageBubble,
  type MessageBubbleIntent,
  type MessageBubblePlacement,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const t = computed(() => messages.value.controls.messageBubble)

const tocItems = computed<TocItem[]>(() => [
  { id: 'bubble-intents', label: t.value.secIntents },
  { id: 'bubble-anchors', label: t.value.secAnchors },
  { id: 'bubble-modal', label: t.value.secModal },
  { id: 'bubble-imperative', label: t.value.secImperative },
  { id: 'bubble-api', label: 'API' },
])

const intents: MessageBubbleIntent[] = ['neutral', 'info', 'success', 'warning', 'error']
const placements: MessageBubblePlacement[] = [
  'top',
  'top-start',
  'top-end',
  'bottom',
  'bottom-start',
  'bottom-end',
  'start',
  'end',
]

const placement = ref<MessageBubblePlacement>('top')
const withArrow = ref(true)
const closeOnInteract = ref(true)
const duration = ref(1800)
const modalOpen = ref(false)

const { bubbleProps, show, neutral, info, success, warning, error, hide } = useMessageBubble()

const intentSamples = computed<Record<MessageBubbleIntent, string>>(() => ({
  neutral: t.value.sampleNeutral,
  info: t.value.sampleInfo,
  success: t.value.sampleSuccess,
  warning: t.value.sampleWarning,
  error: t.value.sampleError,
}))

function triggerIntent(intent: MessageBubbleIntent, event: MouseEvent) {
  show(intentSamples.value[intent], {
    intent,
    anchor: event.currentTarget as HTMLElement,
    placement: placement.value,
    withArrow: withArrow.value,
    closeOnInteract: closeOnInteract.value,
    duration: duration.value,
  })
}

function triggerButtonAnchor(event: MouseEvent) {
  success(t.value.sampleSuccess, {
    anchor: event.currentTarget as HTMLElement,
    placement: placement.value,
    withArrow: withArrow.value,
    closeOnInteract: closeOnInteract.value,
    duration: duration.value,
  })
}

function triggerPointAnchor(event: MouseEvent) {
  info(`(${Math.round(event.clientX)}, ${Math.round(event.clientY)})`, {
    anchor: { x: event.clientX, y: event.clientY },
    placement: placement.value,
    withArrow: withArrow.value,
    closeOnInteract: closeOnInteract.value,
    duration: duration.value,
  })
}

function triggerSticky(event: MouseEvent) {
  warning(t.value.sampleWarning, {
    anchor: event.currentTarget as HTMLElement,
    placement: placement.value,
    withArrow: withArrow.value,
    closeOnInteract: false,
    duration: 0,
  })
}

function triggerInModal(event: MouseEvent) {
  error(t.value.modalSampleTip, {
    anchor: event.currentTarget as HTMLElement,
    placement: placement.value,
    withArrow: withArrow.value,
    closeOnInteract: closeOnInteract.value,
    duration: 0,
  })
}

const intentsCode = `<VfkMessageBubble v-bind="bubbleProps" />
// 五档快捷方法：neutral / info / success / warning / error
success('已复制', { anchor: el })
warning('已达到上限', { anchor: el })
error('操作失败', { anchor: el })`

const anchorsCode = `<!-- 锚定到外部 DOM 元素 -->
success('已复制', { anchor: buttonEl })

<!-- 锚定到视口点击坐标 -->
info('坐标提示', { anchor: { x: event.clientX, y: event.clientY } })`

const modalCode = `<VfkDialog v-model="dialogOpen" type="modal">
  <VfkDialogBody title="弹窗内提示验证">
    <VfkButton @click="(e) => error('气泡已显示在模态弹窗上方', { anchor: e.currentTarget })">
      触发提示气泡
    </VfkButton>
  </VfkDialogBody>
</VfkDialog>

<VfkMessageBubble v-bind="bubbleProps" />`

const imperativeCode = `const { bubbleProps, success, hide } = useMessageBubble()

<VfkMessageBubble v-bind="bubbleProps" />
success('已复制', { anchor: targetEl, duration: 1800 })
hide()`

const propRows = computed<ApiRow[]>(() => [
  { name: 'modelValue', type: 'boolean', defaultValue: 'false', description: t.value.apiModelValue },
  { name: 'anchor', type: 'Element | AnchorRect | { x, y } | null', defaultValue: 'null', description: t.value.apiAnchor },
  { name: 'message', type: 'string', defaultValue: "''", description: t.value.apiMessage },
  { name: 'intent', type: "'neutral' | 'info' | 'success' | 'warning' | 'error'", defaultValue: "'neutral'", description: t.value.apiIntent },
  { name: 'placement', type: 'FloatingPlacement', defaultValue: "'top'", description: t.value.apiPlacement },
  { name: 'withArrow', type: 'boolean', defaultValue: 'true', description: t.value.apiWithArrow },
  { name: 'offset', type: 'number', defaultValue: '6', description: t.value.apiOffset },
  { name: 'duration', type: 'number', defaultValue: '1800', description: t.value.apiDuration },
  { name: 'closeOnInteract', type: 'boolean', defaultValue: 'true', description: t.value.apiCloseOnInteract },
  { name: 'closeOnEscape', type: 'boolean', defaultValue: 'true', description: t.value.apiCloseOnEscape },
  { name: 'teleport', type: 'boolean', defaultValue: 'true', description: t.value.apiTeleport },
  { name: 'teleportTo', type: 'string | HTMLElement | null', defaultValue: 'undefined', description: t.value.apiTeleportTo },
  { name: 'role', type: "'status' | 'alert'", defaultValue: 'undefined', description: t.value.apiRole },
  { name: 'surfaceClass / surfaceStyle', type: 'MessageBubbleSurfaceClass / StyleValue', defaultValue: 'undefined', description: t.value.apiSurface },
])

const eventRows = computed<ApiRow[]>(() => [
  { name: '@update:modelValue', type: '(open: boolean) => void', description: t.value.apiUpdate },
  { name: '@close', type: "(reason: 'timeout' | 'interact' | 'escape' | 'programmatic') => void", description: t.value.apiClose },
  { name: '#default / #icon', type: 'slot', description: t.value.apiSlots },
  { name: 'useMessageBubble', type: '() => UseMessageBubbleReturn', description: t.value.apiComposable },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">MessageBubble</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkMessageBubble</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ t.desc }}</p>
      </header>

      <section id="bubble-intents" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secIntents }}</h2>
        </div>

        <DemoCard
          :title="t.cardIntentsTitle"
          :description="t.cardIntentsDesc"
          :code="intentsCode"
        >
          <div class="demo-stack" style="gap: 16px">
            <div class="demo-field-grid">
              <div class="demo-control-field">
                <label class="demo-control-field__label" for="mb-placement">placement</label>
                <select id="mb-placement" v-model="placement" class="demo-native-select">
                  <option v-for="item in placements" :key="item" :value="item">{{ item }}</option>
                </select>
              </div>
              <div class="demo-control-field">
                <label class="demo-control-field__label" for="mb-duration">duration (ms)</label>
                <select id="mb-duration" v-model.number="duration" class="demo-native-select">
                  <option :value="1000">1000</option>
                  <option :value="1800">1800</option>
                  <option :value="3500">3500</option>
                  <option :value="0">0</option>
                </select>
              </div>
            </div>

            <div class="demo-row" style="gap: 16px">
              <VfkCheckbox v-model="withArrow" label="withArrow" />
              <VfkCheckbox v-model="closeOnInteract" label="closeOnInteract" />
            </div>

            <div class="demo-row" style="gap: 10px">
              <VfkButton
                v-for="item in intents"
                :key="item"
                :appearance="item === 'info' ? 'primary' : 'secondary'"
                @click="triggerIntent(item, $event)"
              >
                {{ item }}
              </VfkButton>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="bubble-anchors" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secAnchors }}</h2>
        </div>

        <DemoCard
          :title="t.cardAnchorsTitle"
          :description="t.cardAnchorsDesc"
          :code="anchorsCode"
        >
          <div class="demo-stack" style="gap: 12px">
            <div class="demo-row">
              <VfkButton appearance="primary" @click="triggerButtonAnchor">
                {{ t.btnAnchor }}
              </VfkButton>
            </div>
            <div
              style="
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 96px;
                border: 1px dashed var(--colorNeutralStroke1);
                border-radius: var(--borderRadiusMedium);
                color: var(--colorNeutralForeground3);
                cursor: crosshair;
                user-select: none;
              "
              @click="triggerPointAnchor"
            >
              {{ t.btnPointHint }}
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="bubble-modal" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secModal }}</h2>
        </div>

        <DemoCard
          :title="t.cardModalTitle"
          :description="t.cardModalDesc"
          :code="modalCode"
        >
          <VfkButton appearance="outline" @click="modalOpen = true">
            {{ t.btnOpenModal }}
          </VfkButton>
        </DemoCard>
      </section>

      <section id="bubble-imperative" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secImperative }}</h2>
        </div>

        <DemoCard
          :title="t.cardImperativeTitle"
          :description="t.cardImperativeDesc"
          :code="imperativeCode"
        >
          <div class="demo-row" style="gap: 10px">
            <VfkButton appearance="secondary" @click="neutral(t.sampleNeutral, { anchor: $event.currentTarget as HTMLElement })">
              neutral()
            </VfkButton>
            <VfkButton appearance="secondary" @click="info(t.sampleInfo, { anchor: $event.currentTarget as HTMLElement })">
              info()
            </VfkButton>
            <VfkButton appearance="secondary" @click="success(t.sampleSuccess, { anchor: $event.currentTarget as HTMLElement })">
              success()
            </VfkButton>
            <VfkButton appearance="secondary" @click="error(t.sampleError, { anchor: $event.currentTarget as HTMLElement })">
              error()
            </VfkButton>
            <VfkButton appearance="outline" @click="triggerSticky">
              {{ t.btnSticky }}
            </VfkButton>
            <VfkButton appearance="subtle" @click="hide">
              {{ t.btnHide }}
            </VfkButton>
          </div>
        </DemoCard>
      </section>

      <section id="bubble-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkMessageBubble Props" :rows="propRows" />
          <DemoApiTable
            :title="messages.controls.eventsSlots"
            :kind-label="messages.controls.eventsSlots"
            :rows="eventRows"
            :show-default="false"
          />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />

    <VfkDialog v-model="modalOpen" type="modal">
      <VfkDialogBody :title="t.modalTitle">
        <p style="margin: 0 0 16px">{{ t.modalBody }}</p>
        <VfkButton appearance="primary" @click="triggerInModal">
          {{ t.btnTriggerInModal }}
        </VfkButton>
        <template #actions>
          <VfkButton appearance="secondary" @click="modalOpen = false">
            {{ t.btnModalClose }}
          </VfkButton>
        </template>
      </VfkDialogBody>
    </VfkDialog>

    <VfkMessageBubble v-bind="bubbleProps" />
  </div>
</template>
