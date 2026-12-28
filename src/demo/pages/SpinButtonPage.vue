<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkCheckbox,
  VfkSpinButton,
  type SpinButtonAppearance,
  type SpinButtonRejectReason,
  type SpinButtonSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'spin-button-playground', label: messages.value.controls.playground },
  { id: 'spin-button-variants', label: messages.value.controls.spinButton.secAppearancesSizes },
  { id: 'spin-button-precision', label: messages.value.controls.spinButton.secPrecisionBounds },
  { id: 'spin-button-states', label: messages.value.controls.spinButton.secStates },
  { id: 'spin-button-api', label: 'API' },
])

const appearances: SpinButtonAppearance[] = ['outline', 'underline', 'filled-darker', 'filled-lighter']
const sizes: SpinButtonSize[] = ['small', 'medium', 'large']

const modelValue = ref<number | null>(10)
const appearance = ref<SpinButtonAppearance>('outline')
const size = ref<SpinButtonSize>('medium')
const step = ref(1)
const precision = ref(0)
const hideControls = ref(false)
const invalid = ref(false)
const keyboardStep = ref(true)
const strict = ref(false)
const disabled = ref(false)
const readonly = ref(false)

const decimalValue = ref<number | null>(0.1)
const boundedValue = ref<number | null>(40)
const strictValue = ref<number | null>(12)
const lastReject = ref<string>('')
const noControlsValue = ref<number | null>(24)

function handleReject(reason: SpinButtonRejectReason, raw: string) {
  lastReject.value = `${reason} ("${raw}")`
}

const playgroundCode = computed(() => {
  const attrs = ['v-model="value"']
  if (appearance.value !== 'outline') attrs.push(`appearance="${appearance.value}"`)
  if (size.value !== 'medium') attrs.push(`size="${size.value}"`)
  attrs.push(':min="0"', ':max="100"')
  if (step.value !== 1) attrs.push(`:step="${step.value}"`)
  if (precision.value !== 0) attrs.push(`:precision="${precision.value}"`)
  if (hideControls.value) attrs.push('hide-controls')
  if (invalid.value) attrs.push('invalid')
  if (!keyboardStep.value) attrs.push(':keyboard-step="false"')
  if (strict.value) attrs.push('strict')
  if (disabled.value) attrs.push('disabled')
  if (readonly.value) attrs.push('readonly')
  return `<VfkSpinButton ${attrs.join(' ')} />`
})

const appearanceCode = `<VfkSpinButton appearance="outline" :model-value="4" />
<VfkSpinButton appearance="underline" :model-value="4" />
<VfkSpinButton appearance="filled-darker" :model-value="4" />
<VfkSpinButton appearance="filled-lighter" :model-value="4" />`

const sizeCode = `<VfkSpinButton size="small" :model-value="4" />
<VfkSpinButton size="medium" :model-value="4" />
<VfkSpinButton size="large" :model-value="4" />`

const precisionCode = `<VfkSpinButton v-model="decimalValue" :step="0.1" :precision="2" />`

const boundsCode = `<VfkSpinButton
  v-model="boundedValue"
  :min="0"
  :max="100"
  :step="5"
  :step-page="20"
/>`

const hideControlsCode = `<VfkSpinButton v-model="value" hide-controls />`

const strictCode = `<VfkSpinButton
  v-model="strictValue"
  :min="0"
  :max="100"
  :precision="0"
  strict
  :keyboard-step="false"
  @reject="handleReject"
/>`

const stateCode = `<VfkSpinButton :model-value="10" disabled />
<VfkSpinButton :model-value="10" readonly />`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'number | null',
    defaultValue: 'undefined',
    description: messages.value.controls.spinButton.apiModelValue,
  },
  {
    name: 'min / max',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.spinButton.apiMinMax,
  },
  {
    name: 'step',
    type: 'number',
    defaultValue: '1',
    description: messages.value.controls.spinButton.apiStep,
  },
  {
    name: 'stepPage',
    type: 'number',
    defaultValue: 'step * 10',
    description: messages.value.controls.spinButton.apiStepPage,
  },
  {
    name: 'precision',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.spinButton.apiPrecision,
  },
  {
    name: 'appearance',
    type: "'outline' | 'underline' | 'filled-darker' | 'filled-lighter'",
    defaultValue: "'outline'",
    description: messages.value.controls.spinButton.apiAppearance,
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    defaultValue: "'medium'",
    description: messages.value.controls.spinButton.apiSize,
  },
  {
    name: 'placeholder',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.spinButton.apiPlaceholder,
  },
  {
    name: 'hideControls',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.spinButton.apiHideControls,
  },
  {
    name: 'invalid',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.spinButton.apiInvalid,
  },
  {
    name: 'keyboardStep',
    type: 'boolean',
    defaultValue: 'true',
    description: messages.value.controls.spinButton.apiKeyboardStep,
  },
  {
    name: 'strict',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.spinButton.apiStrict,
  },
  {
    name: 'disabled / readonly / required',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.spinButton.apiFlags,
  },
  {
    name: 'name',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.spinButton.apiName,
  },
  {
    name: 'incrementLabel / decrementLabel',
    type: 'string',
    defaultValue: "'增加' / '减少'",
    description: messages.value.controls.spinButton.apiAriaLabels,
  },
])

const eventRows = computed<ApiRow[]>(() => [
  {
    name: '@update:modelValue',
    type: '(value: number | null) => void',
    description: messages.value.controls.spinButton.apiUpdate,
  },
  {
    name: '@change',
    type: '(value: number | null, event: Event) => void',
    description: messages.value.controls.spinButton.apiChange,
  },
  {
    name: '@input',
    type: '(value: number | null, raw: string, event: Event) => void',
    description: messages.value.controls.spinButton.apiInput,
  },
  {
    name: '@reject',
    type: "(reason: 'invalid' | 'min' | 'max', raw: string, value: number | null, event: Event) => void",
    description: messages.value.controls.spinButton.apiReject,
  },
  {
    name: '#default / #start',
    type: 'slot',
    description: messages.value.controls.spinButton.apiSlots,
  },
  {
    name: 'expose',
    type: '{ el, inputRef, focus, blur, select, stepUp, stepDown }',
    description: messages.value.controls.spinButton.apiExpose,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">SpinButton</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkSpinButton</span>
            <span class="demo-tag">&lt;fluent-text-input&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.spinButton.desc }}</p>
      </header>

      <section id="spin-button-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div style="width: 100%; max-width: 220px">
              <VfkSpinButton
                v-model="modelValue"
                :appearance="appearance"
                :size="size"
                :min="0"
                :max="100"
                :step="step"
                :precision="precision"
                :hide-controls="hideControls"
                :invalid="invalid"
                :keyboard-step="keyboardStep"
                :strict="strict"
                :disabled="disabled"
                :readonly="readonly"
                :increment-label="messages.controls.spinButton.labelIncrement"
                :decrement-label="messages.controls.spinButton.labelDecrement"
              />
            </div>
          </template>

          <template #readout>
            <span>v-model: <code class="demo-inline-code">{{ String(modelValue) }}</code></span>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="sb-appearance">appearance</label>
              <select id="sb-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="sb-size">size</label>
              <select id="sb-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="sb-step">step</label>
              <select id="sb-step" v-model.number="step" class="demo-native-select">
                <option :value="1">1</option>
                <option :value="0.5">0.5</option>
                <option :value="0.1">0.1</option>
                <option :value="5">5</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="sb-precision">precision</label>
              <select id="sb-precision" v-model.number="precision" class="demo-native-select">
                <option :value="0">0</option>
                <option :value="1">1</option>
                <option :value="2">2</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="hideControls" label="hideControls" />
              <VfkCheckbox v-model="invalid" label="invalid" />
              <VfkCheckbox v-model="keyboardStep" label="keyboardStep" />
              <VfkCheckbox v-model="strict" label="strict" />
              <VfkCheckbox v-model="disabled" label="disabled" />
              <VfkCheckbox v-model="readonly" label="readonly" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="spin-button-variants" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.spinButton.secAppearancesSizes }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard :title="messages.controls.spinButton.cardAppearancesTitle" :code="appearanceCode">
            <div class="demo-stack" style="max-width: 220px">
              <VfkSpinButton appearance="outline" :model-value="4" />
              <VfkSpinButton appearance="underline" :model-value="4" />
              <VfkSpinButton appearance="filled-darker" :model-value="4" />
              <VfkSpinButton appearance="filled-lighter" :model-value="4" />
            </div>
          </DemoCard>

          <DemoCard :title="messages.controls.spinButton.cardSizesTitle" :code="sizeCode">
            <div class="demo-stack" style="max-width: 220px">
              <VfkSpinButton size="small" :model-value="4" />
              <VfkSpinButton size="medium" :model-value="4" />
              <VfkSpinButton size="large" :model-value="4" />
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="spin-button-precision" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.spinButton.secPrecisionBounds }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard
            :title="messages.controls.spinButton.cardPrecisionTitle"
            :description="messages.controls.spinButton.cardPrecisionDesc"
            :code="precisionCode"
          >
            <div class="demo-field" style="max-width: 220px">
              <span class="demo-field__label">{{ messages.controls.spinButton.labelDecimal }}</span>
              <VfkSpinButton v-model="decimalValue" :step="0.1" :precision="2" />
              <span class="demo-card__desc">
                <code class="demo-inline-code">{{ String(decimalValue) }}</code>
              </span>
            </div>
          </DemoCard>

          <DemoCard
            :title="messages.controls.spinButton.cardBoundsTitle"
            :description="messages.controls.spinButton.cardBoundsDesc"
            :code="boundsCode"
          >
            <div class="demo-field" style="max-width: 220px">
              <span class="demo-field__label">{{ messages.controls.spinButton.labelBounds }}</span>
              <VfkSpinButton
                v-model="boundedValue"
                :min="0"
                :max="100"
                :step="5"
                :step-page="20"
              />
              <span class="demo-card__desc">
                <code class="demo-inline-code">{{ String(boundedValue) }}</code>
              </span>
            </div>
          </DemoCard>

          <DemoCard
            :title="messages.controls.spinButton.cardStrictTitle"
            :description="messages.controls.spinButton.cardStrictDesc"
            :code="strictCode"
          >
            <div class="demo-field" style="max-width: 260px">
              <span class="demo-field__label">{{ messages.controls.spinButton.labelStrict }}</span>
              <VfkSpinButton
                v-model="strictValue"
                :min="0"
                :max="100"
                :precision="0"
                strict
                :keyboard-step="false"
                @reject="handleReject"
              />
              <span class="demo-card__desc">
                {{ messages.controls.spinButton.labelLastReject }}:
                <code class="demo-inline-code">{{ lastReject || messages.controls.spinButton.labelNoReject }}</code>
              </span>
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="spin-button-states" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.spinButton.secStates }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard :title="messages.controls.spinButton.cardHideControlsTitle" :code="hideControlsCode">
            <div class="demo-field" style="max-width: 220px">
              <span class="demo-field__label">{{ messages.controls.spinButton.labelNoControls }}</span>
              <VfkSpinButton v-model="noControlsValue" hide-controls />
            </div>
          </DemoCard>

          <DemoCard :title="messages.controls.spinButton.cardStatesTitle" :code="stateCode">
            <div class="demo-stack" style="max-width: 220px">
              <div class="demo-field">
                <span class="demo-field__label">{{ messages.controls.spinButton.labelDisabled }}</span>
                <VfkSpinButton :model-value="10" disabled />
              </div>
              <div class="demo-field">
                <span class="demo-field__label">{{ messages.controls.spinButton.labelReadonly }}</span>
                <VfkSpinButton :model-value="10" readonly />
              </div>
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="spin-button-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props" :rows="propRows" />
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
  </div>
</template>
