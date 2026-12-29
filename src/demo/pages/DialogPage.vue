<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkDialog,
  VfkDialogBody,
  VfkDialogHost,
  createDialogController,
  type DialogTone,
  type DialogType,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const t = computed(() => messages.value.controls.dialog)

const tocItems = computed<TocItem[]>(() => [
  { id: 'dialog-playground', label: messages.value.controls.playground },
  { id: 'dialog-types', label: t.value.secTypes },
  { id: 'dialog-danger', label: t.value.secDanger },
  { id: 'dialog-body', label: t.value.secBody },
  { id: 'dialog-imperative', label: t.value.secImperative },
  { id: 'dialog-api', label: 'API' },
])

const open = ref(false)
const type = ref<DialogType>('modal')
const tone = ref<DialogTone>('neutral')
const closeOnBackdrop = ref(true)
const closeOnEscape = ref(true)

const modalOpen = ref(false)
const alertOpen = ref(false)
const nonModalOpen = ref(false)

const dangerOpen = ref(false)
const alertEscOpen = ref(false)

const bodyOpen = ref(false)

const dialogController = createDialogController()
const lastResult = ref<string | null>(null)

const typeLabels = computed<Record<DialogType, string>>(() => ({
  modal: t.value.btnModal,
  'non-modal': t.value.btnNonModal,
  alert: t.value.btnAlert,
}))

async function runAlert() {
  await dialogController.alert({
    title: t.value.impAlertTitle,
    message: t.value.impAlertBody,
    confirmText: t.value.confirm,
  })
  lastResult.value = 'alert -> resolved'
}

async function runConfirm() {
  const ok = await dialogController.confirm({
    title: t.value.impConfirmTitle,
    message: t.value.impConfirmBody,
    confirmText: t.value.confirm,
    cancelText: t.value.cancel,
    closeOnEscape: true,
  })
  lastResult.value = `confirm -> ${String(ok)}`
}

async function runDangerConfirm() {
  const ok = await dialogController.confirm({
    title: t.value.impDangerTitle,
    message: t.value.impDangerBody,
    tone: 'danger',
    confirmText: t.value.dangerConfirm,
    cancelText: t.value.cancel,
    focusCancel: true,
    closeOnEscape: true,
  })
  lastResult.value = `danger confirm -> ${String(ok)}`
}

async function runCustomOpen() {
  const result = await dialogController.open<'save' | 'discard' | 'cancel'>({
    title: t.value.impOpenTitle,
    message: t.value.impOpenBody,
    dismissValue: 'cancel',
    actions: [
      { value: 'discard', label: t.value.impOpenDiscard, appearance: 'subtle', danger: true },
      { value: 'save', label: t.value.impOpenSave, appearance: 'primary', autofocus: true },
    ],
  })
  lastResult.value = `open -> ${String(result)}`
}

async function runQueued() {
  const first = dialogController.confirm({
    title: t.value.impQueueTitle1,
    message: t.value.impQueueBody1,
    confirmText: t.value.confirm,
    cancelText: t.value.cancel,
  })
  const second = dialogController.alert({
    title: t.value.impQueueTitle2,
    message: t.value.impQueueBody2,
    confirmText: t.value.confirm,
  })
  const ok = await first
  await second
  lastResult.value = `queue -> [${String(ok)}, done]`
}

const playgroundCode = computed(() => {
  const attrs = ['v-model="open"', `type="${type.value}"`]
  if (tone.value !== 'neutral') {
    attrs.push(`tone="${tone.value}"`)
  }
  attrs.push(`:close-on-backdrop="${closeOnBackdrop.value}"`)
  attrs.push(`:close-on-escape="${closeOnEscape.value}"`)
  return `<VfkDialog ${attrs.join(' ')}>
  <VfkDialogBody :title="title">
    {{ body }}
    <template #action>
      <VfkButton appearance="secondary">${t.value.cancel}</VfkButton>
      <VfkButton appearance="primary">${t.value.confirm}</VfkButton>
    </template>
  </VfkDialogBody>
</VfkDialog>`
})

const typesCode = `<VfkDialog v-model="modalOpen" type="modal">...</VfkDialog>
<VfkDialog v-model="alertOpen" type="alert">...</VfkDialog>
<VfkDialog v-model="nonModalOpen" type="non-modal">...</VfkDialog>`

const dangerCode = `<VfkDialog v-model="dangerOpen" type="alert" tone="danger" :close-on-escape="true">
  <VfkDialogBody title="..." />
</VfkDialog>
<VfkDialog v-model="alertEscOpen" type="alert" :close-on-backdrop="true" :close-on-escape="true">
  <VfkDialogBody title="..." />
</VfkDialog>`

const bodyCode = `<VfkDialog v-model="bodyOpen" type="alert" max-width="720px">
  <VfkDialogBody title="Release notes" close-label="Close">
    <template #title-action><span class="demo-tag">beta</span></template>
    <p>...</p>
    <template #action>
      <VfkButton appearance="secondary">Cancel</VfkButton>
      <VfkButton appearance="primary">Publish</VfkButton>
    </template>
  </VfkDialogBody>
</VfkDialog>`

const imperativeCode = `const dialog = useDialog()

const ok = await dialog.confirm({
  title: '...',
  message: '...',
  tone: 'danger',
  focusCancel: true,
})
const action = await dialog.open({
  title: '...',
  dismissValue: 'cancel',
  actions: [
    { value: 'discard', label: 'Discard', appearance: 'subtle', danger: true },
    { value: 'save', label: 'Save', appearance: 'primary', autofocus: true },
  ],
})`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiModelValue,
  },
  {
    name: 'type',
    type: "'modal' | 'non-modal' | 'alert'",
    defaultValue: "'modal'",
    description: t.value.apiType,
  },
  {
    name: 'tone',
    type: "'neutral' | 'danger'",
    defaultValue: "'neutral'",
    description: t.value.apiTone,
  },
  {
    name: 'closeOnBackdrop',
    type: 'boolean',
    defaultValue: 'undefined',
    description: t.value.apiCloseOnBackdrop,
  },
  {
    name: 'closeOnEscape',
    type: 'boolean',
    defaultValue: 'undefined',
    description: t.value.apiCloseOnEscape,
  },
  {
    name: 'focusKey',
    type: 'string | number',
    defaultValue: 'undefined',
    description: t.value.apiFocusKey,
  },
  {
    name: 'ariaLabel / ariaLabelledby / ariaDescribedby',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiAria,
  },
  {
    name: 'maxWidth',
    type: 'string',
    defaultValue: "'600px'",
    description: t.value.apiMaxWidth,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@update:modelValue',
    type: '(open: boolean) => void',
    description: t.value.apiUpdate,
  },
  {
    name: '@open-change',
    type: '(open: boolean, event: Event) => void',
    description: t.value.apiOpenChange,
  },
  {
    name: '#default',
    type: 'slot',
    description: t.value.apiSlots,
  },
  {
    name: 'VfkDialogBody',
    type: 'props + slots',
    description: t.value.apiBody,
  },
  {
    name: 'VfkDialogHost',
    type: 'component',
    description: t.value.apiHost,
  },
  {
    name: 'useDialog / createDialogController',
    type: '() => DialogController',
    description: t.value.apiUseDialog,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Dialog</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkDialog</span>
            <span class="demo-tag">&lt;fluent-dialog&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ t.desc }}</p>
      </header>

      <section id="dialog-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkButton appearance="primary" @click="open = true">
              {{ typeLabels[type] }}
            </VfkButton>

            <VfkDialog
              v-model="open"
              :type="type"
              :tone="tone"
              :close-on-backdrop="closeOnBackdrop"
              :close-on-escape="closeOnEscape"
            >
              <VfkDialogBody
                :title="t.sampleTitle"
                :close-label="t.cancel"
              >
                <p>{{ t.sampleBody }}</p>
                <template #action>
                  <VfkButton appearance="secondary" @click="open = false">
                    {{ t.cancel }}
                  </VfkButton>
                  <VfkButton
                    appearance="primary"
                    :class="{ 'vfk-dialog-action--danger': tone === 'danger' }"
                    @click="open = false"
                  >
                    {{ t.confirm }}
                  </VfkButton>
                </template>
              </VfkDialogBody>
            </VfkDialog>
          </template>

          <template #readout>
            <span>{{ t.stateLabel }}:</span>
            <code class="demo-inline-code">
              {{ open ? t.stateOpen : t.stateClosed }}
            </code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="dlg-type">type</label>
              <select id="dlg-type" v-model="type" class="demo-native-select">
                <option value="modal">modal</option>
                <option value="non-modal">non-modal</option>
                <option value="alert">alert</option>
              </select>
            </div>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="dlg-tone">tone</label>
              <select id="dlg-tone" v-model="tone" class="demo-native-select">
                <option value="neutral">neutral</option>
                <option value="danger">danger</option>
              </select>
            </div>
            <VfkCheckbox v-model="closeOnBackdrop" label="closeOnBackdrop" />
            <VfkCheckbox v-model="closeOnEscape" label="closeOnEscape" />
          </template>
        </DemoPlayground>
      </section>

      <section id="dialog-types" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secTypes }}</h2>
        </div>

        <DemoCard
          :title="t.cardTypesTitle"
          :description="t.cardTypesDesc"
          :code="typesCode"
        >
          <div class="demo-row">
            <VfkButton appearance="primary" @click="modalOpen = true">
              {{ t.btnModal }}
            </VfkButton>
            <VfkButton appearance="secondary" @click="alertOpen = true">
              {{ t.btnAlert }}
            </VfkButton>
            <VfkButton appearance="outline" @click="nonModalOpen = true">
              {{ t.btnNonModal }}
            </VfkButton>
          </div>

          <VfkDialog v-model="modalOpen">
            <VfkDialogBody
              :title="t.cardTypesTitle"
              :close-label="t.cancel"
            >
              <p>{{ t.cardTypesDesc }}</p>
              <template #action>
                <VfkButton appearance="primary" @click="modalOpen = false">
                  {{ t.confirm }}
                </VfkButton>
              </template>
            </VfkDialogBody>
          </VfkDialog>

          <VfkDialog v-model="alertOpen" type="alert">
            <VfkDialogBody
              :title="t.sampleTitle"
              :close-label="t.cancel"
            >
              <p>{{ t.sampleBody }}</p>
              <template #action>
                <VfkButton appearance="secondary" @click="alertOpen = false">
                  {{ t.cancel }}
                </VfkButton>
                <VfkButton appearance="primary" @click="alertOpen = false">
                  {{ t.confirm }}
                </VfkButton>
              </template>
            </VfkDialogBody>
          </VfkDialog>

          <VfkDialog v-model="nonModalOpen" type="non-modal">
            <VfkDialogBody
              :title="t.cardBodyTitle"
              :close-label="t.cancel"
            >
              <p>{{ t.cardBodyDesc }}</p>
            </VfkDialogBody>
          </VfkDialog>
        </DemoCard>
      </section>

      <section id="dialog-danger" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secDanger }}</h2>
        </div>

        <DemoCard
          :title="t.cardDangerTitle"
          :description="t.cardDangerDesc"
          :code="dangerCode"
        >
          <div class="demo-row">
            <VfkButton appearance="primary" @click="dangerOpen = true">
              {{ t.btnDanger }}
            </VfkButton>
            <VfkButton appearance="outline" @click="alertEscOpen = true">
              {{ t.btnAlertEsc }}
            </VfkButton>
          </div>

          <VfkDialog v-model="dangerOpen" type="alert" tone="danger" :close-on-escape="true">
            <VfkDialogBody
              :title="t.dangerTitle"
              :close-label="t.cancel"
            >
              <p>{{ t.dangerBody }}</p>
              <template #action>
                <VfkButton appearance="secondary" autofocus @click="dangerOpen = false">
                  {{ t.cancel }}
                </VfkButton>
                <VfkButton
                  appearance="primary"
                  class="vfk-dialog-action--danger"
                  @click="dangerOpen = false"
                >
                  {{ t.dangerConfirm }}
                </VfkButton>
              </template>
            </VfkDialogBody>
          </VfkDialog>

          <VfkDialog
            v-model="alertEscOpen"
            type="alert"
            :close-on-backdrop="true"
            :close-on-escape="true"
          >
            <VfkDialogBody
              :title="t.btnAlertEsc"
              :close-label="t.cancel"
            >
              <p>{{ t.cardDangerDesc }}</p>
              <template #action>
                <VfkButton appearance="primary" @click="alertEscOpen = false">
                  {{ t.confirm }}
                </VfkButton>
              </template>
            </VfkDialogBody>
          </VfkDialog>
        </DemoCard>
      </section>

      <section id="dialog-body" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secBody }}</h2>
        </div>

        <DemoCard
          :title="t.bodyTitle"
          :description="t.bodyDesc"
          :code="bodyCode"
        >
          <div class="demo-row">
            <VfkButton appearance="primary" @click="bodyOpen = true">
              {{ t.btnAlert }}
            </VfkButton>
          </div>

          <VfkDialog v-model="bodyOpen" type="alert" max-width="720px">
            <VfkDialogBody
              :title="t.sampleTitle"
              :close-label="t.cancel"
            >
              <template #title-action>
                <span class="demo-tag demo-tag--brand">beta</span>
              </template>
              <p>{{ t.sampleBody }}</p>
              <template #action>
                <VfkButton appearance="secondary" @click="bodyOpen = false">
                  {{ t.cancel }}
                </VfkButton>
                <VfkButton appearance="primary" @click="bodyOpen = false">
                  {{ t.confirm }}
                </VfkButton>
              </template>
            </VfkDialogBody>
          </VfkDialog>
        </DemoCard>
      </section>

      <section id="dialog-imperative" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secImperative }}</h2>
        </div>

        <DemoCard
          :title="t.cardImperativeTitle"
          :description="t.cardImperativeDesc"
          :code="imperativeCode"
        >
          <VfkDialogHost
            :controller="dialogController"
            :close-label="t.cancel"
            :confirm-label="t.confirm"
            :cancel-label="t.cancel"
          >
            <div class="demo-row">
              <VfkButton appearance="secondary" @click="runAlert">
                {{ t.btnImpAlert }}
              </VfkButton>
              <VfkButton appearance="primary" @click="runConfirm">
                {{ t.btnImpConfirm }}
              </VfkButton>
              <VfkButton appearance="outline" @click="runDangerConfirm">
                {{ t.btnImpDanger }}
              </VfkButton>
              <VfkButton appearance="outline" @click="runCustomOpen">
                {{ t.btnImpOpen }}
              </VfkButton>
              <VfkButton appearance="subtle" @click="runQueued">
                {{ t.btnImpQueue }}
              </VfkButton>
            </div>
            <p class="demo-muted">
              {{ t.impResultLabel }}:
              <code class="demo-inline-code">{{ lastResult ?? t.impResultNone }}</code>
            </p>
          </VfkDialogHost>
        </DemoCard>
      </section>

      <section id="dialog-api" class="demo-section">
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
