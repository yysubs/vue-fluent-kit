<script setup lang="ts">
import { computed, ref } from 'vue'
import { VfkSpinner, type SpinnerAppearance, type SpinnerSize } from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'spinner-playground', label: messages.value.controls.playground },
  { id: 'spinner-sizes', label: messages.value.controls.spinner.secSizes },
  { id: 'spinner-appearance', label: messages.value.controls.spinner.secAppearance },
  { id: 'spinner-api', label: 'API' },
])

const size = ref<SpinnerSize>('medium')
const appearance = ref<SpinnerAppearance>('primary')

const sizeOptions: SpinnerSize[] = [
  'tiny',
  'extra-small',
  'small',
  'medium',
  'large',
  'extra-large',
  'huge',
]

const playgroundCode = computed(() => {
  const attrs: string[] = []
  if (size.value !== 'medium') attrs.push(`size="${size.value}"`)
  if (appearance.value !== 'primary') attrs.push(`appearance="${appearance.value}"`)
  const attrText = attrs.length > 0 ? ` ${attrs.join(' ')}` : ''
  return `<VfkSpinner${attrText} :aria-label="${messages.value.controls.spinner.labelLoading}" />`
})

const sizesCode = computed(
  () =>
    `<div class="demo-row">\n${sizeOptions
      .map((item) => `  <VfkSpinner size="${item}" aria-label="${item}" />`)
      .join('\n')}\n</div>`,
)

const appearanceCode = computed(() => {
  const label = messages.value.controls.spinner.labelLoading
  return `<VfkSpinner :aria-label="${label}" />
<div class="demo-spinner-brand">
  <VfkSpinner appearance="inverted" :aria-label="${label}" />
</div>`
})

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'size',
    type: "'tiny' | 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large' | 'huge'",
    defaultValue: "'medium'",
    description: messages.value.controls.spinner.apiSize,
  },
  {
    name: 'appearance',
    type: "'primary' | 'inverted'",
    defaultValue: "'primary'",
    description: messages.value.controls.spinner.apiAppearance,
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.spinner.apiAria,
  },
  {
    name: 'indicator',
    type: 'slot',
    description: messages.value.controls.spinner.apiSlotIndicator,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Spinner</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkSpinner</span>
            <span class="demo-tag">&lt;fluent-spinner&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.spinner.desc }}</p>
      </header>

      <section id="spinner-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkSpinner :size="size" :appearance="appearance" :aria-label="messages.controls.spinner.labelLoading" />
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="spinner-size">size</label>
              <select id="spinner-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizeOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="spinner-appearance">appearance</label>
              <select id="spinner-appearance" v-model="appearance" class="demo-native-select">
                <option value="primary">primary</option>
                <option value="inverted">inverted</option>
              </select>
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="spinner-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.spinner.secSizes }}</h2>
        </div>

        <DemoCard :title="messages.controls.spinner.cardSizesTitle" :code="sizesCode" full>
          <div class="demo-stack">
            <div v-for="item in sizeOptions" :key="item" class="demo-field demo-field--center">
              <span class="demo-field__label">{{ item }}</span>
              <VfkSpinner :size="item" :aria-label="item" />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="spinner-appearance" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.spinner.secAppearance }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.spinner.cardAppearanceTitle"
          :description="messages.controls.spinner.cardAppearanceDesc"
          :code="appearanceCode"
        >
          <div class="demo-row" style="align-items: center">
            <div class="demo-field demo-field--center">
              <span class="demo-field__label">primary</span>
              <VfkSpinner :aria-label="messages.controls.spinner.labelLoading" />
            </div>
            <div class="demo-field demo-field--center">
              <span class="demo-field__label">inverted</span>
              <div class="demo-spinner-brand">
                <VfkSpinner appearance="inverted" :aria-label="messages.controls.spinner.labelLoading" />
              </div>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="spinner-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props / Slots" :rows="propRows" />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
