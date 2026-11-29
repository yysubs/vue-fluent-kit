<script setup lang="ts">
import { computed, ref } from 'vue'
import { VfkCheckbox, VfkRatingDisplay, type RatingDisplayColor, type RatingDisplaySize } from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'rating-playground', label: messages.value.controls.playground },
  { id: 'rating-values', label: messages.value.controls.ratingDisplay.secValues },
  { id: 'rating-colors', label: messages.value.controls.ratingDisplay.secColors },
  { id: 'rating-sizes', label: messages.value.controls.ratingDisplay.secSizes },
  { id: 'rating-compact', label: messages.value.controls.ratingDisplay.secCompact },
  { id: 'rating-custom', label: messages.value.controls.ratingDisplay.secCustom },
  { id: 'rating-api', label: 'API' },
])

const value = ref(3.5)
const max = ref(5)
const color = ref<RatingDisplayColor>('marigold')
const size = ref<RatingDisplaySize>('medium')
const compact = ref(false)
const withCount = ref(false)

const valueOptions = [0, 1, 2.5, 3.5, 5]
const maxOptions = [3, 5, 10]
const colorOptions: RatingDisplayColor[] = ['neutral', 'brand', 'marigold']
const sizeOptions: RatingDisplaySize[] = ['small', 'medium', 'large']

const SAMPLE_COUNT = 1234
const compactItems = [
  { name: 'Surface Laptop', value: 4.5 },
  { name: 'Surface Pro', value: 4 },
  { name: 'Surface Studio', value: 3.5 },
]

const sampleAria = computed(
  () => `${messages.value.controls.ratingDisplay.ratingWord} ${value.value} / ${max.value}`,
)

const playgroundCode = computed(() => {
  const attrs = [
    `:value="${value.value}"`,
    `:max="${max.value}"`,
    `aria-label="${messages.value.controls.ratingDisplay.ratingWord} ${value.value} / ${max.value}"`,
  ]
  if (color.value !== 'marigold') attrs.push(`color="${color.value}"`)
  if (size.value !== 'medium') attrs.push(`size="${size.value}"`)
  if (compact.value) attrs.push('compact')
  if (withCount.value) attrs.push(`:count="${SAMPLE_COUNT}"`)
  return `<VfkRatingDisplay ${attrs.join(' ')} />`
})

const valuesCode = computed(() =>
  valueOptions
    .map(
      (item) =>
        `<VfkRatingDisplay :value="${item}" aria-label="${messages.value.controls.ratingDisplay.ratingWord} ${item} / 5" />`,
    )
    .join('\n'),
)

const colorsCode = computed(
  () => `<VfkRatingDisplay :value="3.5" color="neutral" aria-label="3.5 / 5" />
<VfkRatingDisplay :value="3.5" color="brand" aria-label="3.5 / 5" />
<VfkRatingDisplay :value="3.5" color="marigold" aria-label="3.5 / 5" />`,
)

const sizesCode = `<VfkRatingDisplay :value="4.5" size="small" aria-label="4.5 / 5" />
<VfkRatingDisplay :value="4.5" size="medium" aria-label="4.5 / 5" />
<VfkRatingDisplay :value="4.5" size="large" aria-label="4.5 / 5" />`

const compactCode = `<VfkRatingDisplay :value="compactItems[0].value" compact aria-label="4.5 / 5" />
<VfkRatingDisplay :value="compactItems[0].value" compact :count="1234" aria-label="4.5 / 5" />`

const customCode = `<VfkRatingDisplay :value="4" :count="1234" aria-label="4 / 5">
  <template #icon><path d="M10 17.35 3.9 11.25a4.33 4.33 0 0 1 6.1-6.1 4.33 4.33 0 0 1 6.1 6.1Z" /></template>
</VfkRatingDisplay>

<VfkRatingDisplay :value="4" :count="1234" aria-label="4 / 5">
  <template #value><b>4 / 5</b></template>
  <template #count>(1,234)</template>
</VfkRatingDisplay>`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'value',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.ratingDisplay.apiValue,
  },
  {
    name: 'max',
    type: 'number',
    defaultValue: '5',
    description: messages.value.controls.ratingDisplay.apiMax,
  },
  {
    name: 'count',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.ratingDisplay.apiCount,
  },
  {
    name: 'color',
    type: "'neutral' | 'brand' | 'marigold'",
    defaultValue: "'marigold'",
    description: messages.value.controls.ratingDisplay.apiColor,
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    defaultValue: "'medium'",
    description: messages.value.controls.ratingDisplay.apiSize,
  },
  {
    name: 'compact',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.ratingDisplay.apiCompact,
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.ratingDisplay.apiAria,
  },
])

const slotRows = computed<ApiRow[]>(() => [
  {
    name: 'icon',
    type: 'slot',
    description: messages.value.controls.ratingDisplay.apiSlotIcon,
  },
  {
    name: 'value',
    type: 'slot',
    description: messages.value.controls.ratingDisplay.apiSlotValue,
  },
  {
    name: 'count',
    type: 'slot',
    description: messages.value.controls.ratingDisplay.apiSlotCount,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">RatingDisplay</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkRatingDisplay</span>
            <span class="demo-tag">&lt;fluent-rating-display&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.ratingDisplay.desc }}</p>
      </header>

      <section id="rating-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkRatingDisplay
              :value="value"
              :max="max"
              :count="withCount ? SAMPLE_COUNT : undefined"
              :color="color"
              :size="size"
              :compact="compact"
              :aria-label="sampleAria"
            />
          </template>

          <template #readout>
            <span>value:</span>
            <code class="demo-inline-code">{{ value }} / {{ max }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="rating-value">value</label>
              <select id="rating-value" v-model.number="value" class="demo-native-select">
                <option v-for="item in valueOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="rating-max">max</label>
              <select id="rating-max" v-model.number="max" class="demo-native-select">
                <option v-for="item in maxOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="rating-color">color</label>
              <select id="rating-color" v-model="color" class="demo-native-select">
                <option v-for="item in colorOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="rating-size">size</label>
              <select id="rating-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizeOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="compact" label="compact" />
              <VfkCheckbox v-model="withCount" :label="messages.controls.ratingDisplay.sampleCountLabel" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="rating-values" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.ratingDisplay.secValues }}</h2>
        </div>

        <DemoCard :title="messages.controls.ratingDisplay.cardValuesTitle" :code="valuesCode" full>
          <div class="demo-stack">
            <div v-for="item in valueOptions" :key="item" class="demo-row" style="gap: var(--spacingHorizontalM)">
              <span class="demo-field__label" style="min-width: 32px">{{ item }}</span>
              <VfkRatingDisplay
                :value="item"
                :aria-label="`${messages.controls.ratingDisplay.ratingWord} ${item} / 5`"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="rating-colors" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.ratingDisplay.secColors }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.ratingDisplay.cardColorsTitle"
          :description="messages.controls.ratingDisplay.cardColorsDesc"
          :code="colorsCode"
        >
          <div class="demo-stack">
            <div v-for="item in colorOptions" :key="item" class="demo-row" style="gap: var(--spacingHorizontalM)">
              <span class="demo-field__label" style="min-width: 72px">{{ item }}</span>
              <VfkRatingDisplay
                :value="3.5"
                :color="item"
                :aria-label="`${messages.controls.ratingDisplay.ratingWord} 3.5 / 5`"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="rating-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.ratingDisplay.secSizes }}</h2>
        </div>

        <DemoCard :title="messages.controls.ratingDisplay.cardSizesTitle" :code="sizesCode">
          <div class="demo-stack">
            <div v-for="item in sizeOptions" :key="item" class="demo-row" style="gap: var(--spacingHorizontalM)">
              <span class="demo-field__label" style="min-width: 72px">{{ item }}</span>
              <VfkRatingDisplay
                :value="4.5"
                :size="item"
                :aria-label="`${messages.controls.ratingDisplay.ratingWord} 4.5 / 5`"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="rating-compact" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.ratingDisplay.secCompact }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.ratingDisplay.cardCompactTitle"
          :description="messages.controls.ratingDisplay.cardCompactDesc"
          :code="compactCode"
        >
          <div class="demo-stack">
            <div v-for="item in compactItems" :key="item.name" class="demo-rating-row">
              <span>{{ item.name }}</span>
              <VfkRatingDisplay
                :value="item.value"
                compact
                :aria-label="`${messages.controls.ratingDisplay.ratingWord} ${item.value} / 5`"
              />
            </div>
            <div class="demo-rating-row">
              <span>{{ messages.controls.ratingDisplay.sampleCountLabel }}</span>
              <VfkRatingDisplay
                :value="4.5"
                compact
                :count="SAMPLE_COUNT"
                :aria-label="`${messages.controls.ratingDisplay.ratingWord} 4.5 / 5, ${SAMPLE_COUNT} ${messages.controls.ratingDisplay.countUnit}`"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="rating-custom" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.ratingDisplay.secCustom }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.ratingDisplay.cardCustomTitle"
          :description="messages.controls.ratingDisplay.cardCustomDesc"
          :code="customCode"
        >
          <div class="demo-stack">
            <VfkRatingDisplay
              :value="4"
              :count="SAMPLE_COUNT"
              :aria-label="`${messages.controls.ratingDisplay.ratingWord} 4 / 5, ${SAMPLE_COUNT} ${messages.controls.ratingDisplay.countUnit}`"
            >
              <template #icon>
                <path d="M10 17.35 3.9 11.25a4.33 4.33 0 0 1 6.1-6.1 4.33 4.33 0 0 1 6.1 6.1Z" />
              </template>
            </VfkRatingDisplay>
            <VfkRatingDisplay
              :value="4"
              :count="SAMPLE_COUNT"
              :aria-label="`${messages.controls.ratingDisplay.ratingWord} 4 / 5, ${SAMPLE_COUNT} ${messages.controls.ratingDisplay.countUnit}`"
            >
              <template #icon>
                <path d="M10 17.35 3.9 11.25a4.33 4.33 0 0 1 6.1-6.1 4.33 4.33 0 0 1 6.1 6.1Z" />
              </template>
              <template #value><b>4 / 5</b></template>
              <template #count>(1,234)</template>
            </VfkRatingDisplay>
          </div>
        </DemoCard>
      </section>

      <section id="rating-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props" :rows="propRows" />
          <DemoApiTable
            :title="messages.controls.eventsSlots"
            :kind-label="messages.controls.eventsSlots"
            :rows="slotRows"
            :show-default="false"
          />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
