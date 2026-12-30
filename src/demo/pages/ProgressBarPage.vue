<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkProgressBar,
  type ProgressBarShape,
  type ProgressBarThickness,
  type ProgressBarValidationState,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'progress-playground', label: messages.value.controls.playground },
  { id: 'progress-determinate', label: messages.value.controls.progressBar.secDeterminate },
  { id: 'progress-thickness', label: messages.value.controls.progressBar.secThickness },
  { id: 'progress-indeterminate', label: messages.value.controls.progressBar.secIndeterminate },
  { id: 'progress-api', label: 'API' },
])

const value = ref(42)
const thickness = ref<ProgressBarThickness>('medium')
const shape = ref<ProgressBarShape>('rounded')
const validationState = ref<ProgressBarValidationState | 'none'>('none')

const valueOptions = [0, 15, 42, 75, 100]
const thicknessOptions: ProgressBarThickness[] = ['medium', 'large', 'extra-large']
const validationOptions: ProgressBarValidationState[] = ['success', 'warning', 'error']
const validationBars: { state: ProgressBarValidationState; value: number }[] = [
  { state: 'success', value: 100 },
  { state: 'warning', value: 65 },
  { state: 'error', value: 30 },
]

const playgroundCode = computed(() => {
  const attrs = [`:value="${value.value}"`]
  if (thickness.value !== 'medium') attrs.push(`thickness="${thickness.value}"`)
  if (shape.value !== 'rounded') attrs.push(`shape="${shape.value}"`)
  if (validationState.value !== 'none') attrs.push(`validation-state="${validationState.value}"`)
  return `<VfkProgressBar ${attrs.join(' ')} aria-label="Uploading" />`
})

const determinateCode = computed(() =>
  valueOptions
    .map((item) => `<VfkProgressBar :value="${item}" aria-label="${item}%" />`)
    .join('\n') +
  `

<VfkProgressBar :value="7" :min="0" :max="10" thickness="large" aria-label="${messages.value.controls.progressBar.labelInstall}" />`,
)

const thicknessCode = `<VfkProgressBar :value="45" thickness="medium" aria-label="medium" />
<VfkProgressBar :value="60" thickness="large" aria-label="large" />
<VfkProgressBar :value="75" thickness="extra-large" aria-label="extra-large" />
<VfkProgressBar
  :value="85"
  thickness="extra-large"
  style="--vfk-progress-bar-height: 12px"
  aria-label="custom height"
/>`

const indeterminateCode = computed(
  () => `<VfkProgressBar aria-label="${messages.value.controls.progressBar.labelUpload}" />
<VfkProgressBar :value="100" validation-state="success" aria-label="success" />
<VfkProgressBar :value="65" validation-state="warning" aria-label="warning" />
<VfkProgressBar :value="30" validation-state="error" aria-label="error" />`,
)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'value',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.progressBar.apiValue,
  },
  {
    name: 'min / max',
    type: 'number',
    defaultValue: '0 / 100',
    description: messages.value.controls.progressBar.apiMinMax,
  },
  {
    name: 'thickness',
    type: "'medium' | 'large' | 'extra-large'",
    defaultValue: "'medium'",
    description: messages.value.controls.progressBar.apiThickness,
  },
  {
    name: 'shape',
    type: "'rounded' | 'square'",
    defaultValue: "'rounded'",
    description: messages.value.controls.progressBar.apiShape,
  },
  {
    name: 'validationState',
    type: "'success' | 'warning' | 'error'",
    defaultValue: 'undefined',
    description: messages.value.controls.progressBar.apiValidation,
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.progressBar.apiAria,
  },
])

const cssVarRows = computed<ApiRow[]>(() => [
  {
    name: '--vfk-progress-bar-height',
    type: 'CSS length',
    defaultValue: '2px / 4px / 8px',
    description: messages.value.controls.progressBar.apiCssHeight,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">ProgressBar</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkProgressBar</span>
            <span class="demo-tag">&lt;fluent-progress-bar&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.progressBar.desc }}</p>
      </header>

      <section id="progress-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div style="width: 100%; max-width: 420px">
              <VfkProgressBar
                :value="value"
                :thickness="thickness"
                :shape="shape"
                :validation-state="validationState === 'none' ? undefined : validationState"
                :aria-label="`${value}%`"
              />
            </div>
          </template>

          <template #readout>
            <span>value:</span>
            <code class="demo-inline-code">{{ value }}%</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="pb-value">value</label>
              <select id="pb-value" v-model.number="value" class="demo-native-select">
                <option v-for="item in valueOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="pb-thickness">thickness</label>
              <select id="pb-thickness" v-model="thickness" class="demo-native-select">
                <option v-for="item in thicknessOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="pb-shape">shape</label>
              <select id="pb-shape" v-model="shape" class="demo-native-select">
                <option value="rounded">rounded</option>
                <option value="square">square</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="pb-validation">validationState</label>
              <select id="pb-validation" v-model="validationState" class="demo-native-select">
                <option value="none">none</option>
                <option v-for="item in validationOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="progress-determinate" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.progressBar.secDeterminate }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.progressBar.secDeterminate"
          :code="determinateCode"
          full
        >
          <div class="demo-stack">
            <div v-for="item in valueOptions" :key="item" class="demo-field">
              <span class="demo-field__label">{{ item }}%</span>
              <VfkProgressBar :value="item" :aria-label="`${item}%`" />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">{{ messages.controls.progressBar.labelInstall }}</span>
              <VfkProgressBar
                :value="7"
                :min="0"
                :max="10"
                thickness="large"
                :aria-label="messages.controls.progressBar.labelInstall"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="progress-thickness" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.progressBar.secThickness }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.progressBar.secThickness"
          :description="messages.controls.progressBar.cardThicknessDesc"
          :code="thicknessCode"
          full
        >
          <div class="demo-stack">
            <div class="demo-field">
              <span class="demo-field__label">medium (2px)</span>
              <VfkProgressBar :value="45" thickness="medium" aria-label="medium" />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">large (4px)</span>
              <VfkProgressBar :value="60" thickness="large" aria-label="large" />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">{{ messages.controls.progressBar.labelExtraLarge }}</span>
              <VfkProgressBar :value="75" thickness="extra-large" aria-label="extra-large" />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">{{ messages.controls.progressBar.labelCustomHeight }}</span>
              <VfkProgressBar
                :value="85"
                thickness="extra-large"
                style="--vfk-progress-bar-height: 12px"
                :aria-label="messages.controls.progressBar.labelCustomHeight"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="progress-indeterminate" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.progressBar.secIndeterminate }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.progressBar.secIndeterminate"
          :code="indeterminateCode"
          full
        >
          <div class="demo-stack">
            <div class="demo-field">
              <span class="demo-field__label">{{ messages.controls.progressBar.labelUpload }}</span>
              <VfkProgressBar :aria-label="messages.controls.progressBar.labelUpload" />
            </div>
            <div v-for="item in validationBars" :key="item.state" class="demo-field">
              <span class="demo-field__label">{{ item.state }}</span>
              <VfkProgressBar
                :value="item.value"
                :validation-state="item.state"
                :aria-label="item.state"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="progress-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props" :rows="propRows" />
          <DemoApiTable title="CSS Variables" kind-label="CSS Variable" :rows="cssVarRows" />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
