<script setup lang="ts">
import { computed, ref, type StyleValue } from 'vue'
import { VfkCheckbox, VfkSlider, type SliderOrientation, type SliderSize } from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'slider-playground', label: messages.value.controls.playground },
  { id: 'slider-sizes', label: messages.value.controls.slider.secSizes },
  { id: 'slider-orientation', label: messages.value.controls.slider.secOrientation },
  { id: 'slider-step', label: messages.value.controls.slider.secStep },
  { id: 'slider-states', label: messages.value.controls.slider.secStates },
  { id: 'slider-thumb', label: messages.value.controls.slider.secThumb },
  { id: 'slider-api', label: 'API' },
])

const value = ref(30)
const size = ref<SliderSize>('medium')
const orientation = ref<SliderOrientation>('horizontal')
const disabled = ref(false)
const step = ref<'none' | '1' | '5' | '10'>('none')

const sizeOptions: SliderSize[] = ['small', 'medium']
const orientationOptions: SliderOrientation[] = ['horizontal', 'vertical']
const stepOptions = ['none', '1', '5', '10']

const stepValue = computed(() => (step.value === 'none' ? undefined : Number(step.value)))

/** 垂直方向由调用方指定高度，水平方向限制最大宽度 */
const playgroundStyle = computed<StyleValue>(() => ({
  width: orientation.value === 'vertical' ? undefined : '100%',
  maxWidth: orientation.value === 'vertical' ? undefined : '420px',
  height: orientation.value === 'vertical' ? '200px' : undefined,
}))

const playgroundCode = computed(() => {
  const attrs = ['v-model="volume"', `aria-label="${messages.value.controls.slider.labelVolume}"`]
  if (size.value !== 'medium') attrs.push(`size="${size.value}"`)
  if (orientation.value !== 'horizontal') attrs.push(`orientation="${orientation.value}"`)
  if (stepValue.value !== undefined) attrs.push(`:step="${stepValue.value}"`)
  if (disabled.value) attrs.push('disabled')
  return `<VfkSlider ${attrs.join(' ')} />`
})

const sizesCode = computed(
  () => `<VfkSlider v-model="smallValue" size="small" aria-label="${messages.value.controls.slider.labelVolume}" />
<VfkSlider v-model="mediumValue" size="medium" aria-label="${messages.value.controls.slider.labelVolume}" />`,
)

const orientationCode = `<VfkSlider v-model="horizontalValue" aria-label="Horizontal" />
<VfkSlider v-model="verticalValue" orientation="vertical" style="height: 200px" aria-label="Vertical" />`

const stepCode = computed(
  () => `<VfkSlider v-model="percent" :step="10" :value-text-formatter="(v) => \`\${v}%\`" aria-label="${messages.value.controls.slider.labelVolume}" />
<VfkSlider v-model="rating" :min="0" :max="1" :step="0.1" aria-label="Rating" />`,
)

const statesCode = `<VfkSlider :model-value="60" disabled aria-label="Disabled" />`

const thumbCode = `<VfkSlider v-model="customValue" aria-label="Custom thumb">
  <template #thumb><span class="demo-slider-thumb" /></template>
</VfkSlider>`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue (v-model)',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.slider.apiModelValue,
  },
  {
    name: 'min / max',
    type: 'number',
    defaultValue: '0 / 100',
    description: messages.value.controls.slider.apiMinMax,
  },
  {
    name: 'step',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.slider.apiStep,
  },
  {
    name: 'size',
    type: "'small' | 'medium'",
    defaultValue: "'medium'",
    description: messages.value.controls.slider.apiSize,
  },
  {
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    defaultValue: "'horizontal'",
    description: messages.value.controls.slider.apiOrientation,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.slider.apiDisabled,
  },
  {
    name: 'valueTextFormatter',
    type: '(value: number) => string',
    defaultValue: 'undefined',
    description: messages.value.controls.slider.apiValueTextFormatter,
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.slider.apiAria,
  },
  {
    name: 'thumb',
    type: 'slot',
    description: messages.value.controls.slider.apiSlotThumb,
  },
])

const eventRows = computed<ApiRow[]>(() => [
  {
    name: 'update:modelValue',
    type: '(value: number)',
    description: messages.value.controls.slider.apiUpdate,
  },
  {
    name: 'change',
    type: '(value: number, event: Event)',
    description: messages.value.controls.slider.apiChange,
  },
])

const smallValue = ref(40)
const mediumValue = ref(70)
const horizontalValue = ref(60)
const verticalValue = ref(40)
const percent = ref(70)
const rating = ref(0.7)
const customValue = ref(45)

/** 步进刻度演示用的读屏文案 */
function percentText(value: number) {
  return `${value}%`
}
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Slider</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkSlider</span>
            <span class="demo-tag">&lt;fluent-slider&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.slider.desc }}</p>
      </header>

      <section id="slider-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkSlider
              v-model="value"
              :size="size"
              :orientation="orientation"
              :step="stepValue"
              :disabled="disabled"
              :aria-label="messages.controls.slider.labelVolume"
              :style="playgroundStyle"
            />
          </template>

          <template #readout>
            <span>value:</span>
            <code class="demo-inline-code">{{ value }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="slider-size">size</label>
              <select id="slider-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizeOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="slider-orientation">orientation</label>
              <select id="slider-orientation" v-model="orientation" class="demo-native-select">
                <option v-for="item in orientationOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="slider-step">step</label>
              <select id="slider-step" v-model="step" class="demo-native-select">
                <option v-for="item in stepOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="disabled" label="disabled" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="slider-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.slider.secSizes }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.slider.cardSizesTitle"
          :description="messages.controls.slider.cardSizesDesc"
          :code="sizesCode"
        >
          <div class="demo-stack" style="width: 100%; max-width: 360px">
            <div class="demo-field">
              <span class="demo-field__label">small</span>
              <VfkSlider
                v-model="smallValue"
                size="small"
                :aria-label="messages.controls.slider.labelVolume"
                style="width: 100%"
              />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">medium</span>
              <VfkSlider
                v-model="mediumValue"
                size="medium"
                :aria-label="messages.controls.slider.labelVolume"
                style="width: 100%"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="slider-orientation" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.slider.secOrientation }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.slider.cardOrientationTitle"
          :description="messages.controls.slider.cardOrientationDesc"
          :code="orientationCode"
        >
          <div class="demo-row" style="align-items: center">
            <div class="demo-field" style="width: 100%; max-width: 280px">
              <span class="demo-field__label">horizontal</span>
              <VfkSlider v-model="horizontalValue" style="width: 100%" aria-label="Horizontal" />
            </div>
            <div class="demo-field demo-field--center">
              <span class="demo-field__label">vertical</span>
              <VfkSlider v-model="verticalValue" orientation="vertical" style="height: 200px" aria-label="Vertical" />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="slider-step" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.slider.secStep }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.slider.cardStepTitle"
          :description="messages.controls.slider.cardStepDesc"
          :code="stepCode"
        >
          <div class="demo-stack" style="width: 100%; max-width: 360px">
            <div class="demo-field">
              <span class="demo-field__label">
                {{ messages.controls.slider.labelVolume }}：<code class="demo-inline-code">{{ percent }}%</code>
              </span>
              <VfkSlider
                v-model="percent"
                :step="10"
                :value-text-formatter="percentText"
                style="width: 100%"
                :aria-label="messages.controls.slider.labelVolume"
              />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">
                0 - 1 / step 0.1：<code class="demo-inline-code">{{ rating.toFixed(1) }}</code>
              </span>
              <VfkSlider v-model="rating" :min="0" :max="1" :step="0.1" style="width: 100%" aria-label="Rating" />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="slider-states" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.slider.secStates }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.slider.cardDisabledTitle"
          :description="messages.controls.slider.cardDisabledDesc"
          :code="statesCode"
        >
          <div style="width: 100%; max-width: 320px">
            <VfkSlider :model-value="60" disabled style="width: 100%" aria-label="Disabled" />
          </div>
        </DemoCard>
      </section>

      <section id="slider-thumb" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.slider.secThumb }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.slider.cardThumbTitle"
          :description="messages.controls.slider.cardThumbDesc"
          :code="thumbCode"
        >
          <div style="width: 100%; max-width: 320px">
            <VfkSlider v-model="customValue" style="width: 100%" aria-label="Custom thumb">
              <template #thumb><span class="demo-slider-thumb" /></template>
            </VfkSlider>
          </div>
        </DemoCard>
      </section>

      <section id="slider-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props / Slots" :rows="propRows" />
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
