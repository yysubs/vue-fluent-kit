<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  VfkCheckbox,
  VfkRadio,
  VfkRadioGroup,
  type RadioGroupAppearance,
  type RadioGroupOrientation,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'radio-playground', label: messages.value.controls.playground },
  { id: 'radio-appearance', label: messages.value.controls.radio.secAppearance },
  { id: 'radio-orientation', label: messages.value.controls.radio.secOrientation },
  { id: 'radio-states', label: messages.value.controls.radio.secStates },
  { id: 'radio-api', label: 'API' },
])

const selected = ref('standard')
const appearance = ref<RadioGroupAppearance>('default')
const orientation = ref<RadioGroupOrientation>('vertical')
const disabled = ref(false)
const required = ref(false)

const horizontalVal = ref('fast')
const segmentedVal = ref('standard')
const segmentedFixedVal = ref('fast')
const segmentedVerticalVal = ref('standard')

/** 未显式指定方向时，分段外观按水平排列，默认外观按垂直排列 */
const defaultOrientation = computed<RadioGroupOrientation>(() =>
  appearance.value === 'segmented' ? 'horizontal' : 'vertical',
)

/** 切换外观时把方向带回该外观的默认值，便于对比两种外观的默认排列 */
watch(appearance, () => {
  orientation.value = defaultOrientation.value
})

const playgroundCode = computed(() => {
  const attrs: string[] = ['v-model="selected"']
  if (appearance.value !== 'default') attrs.push(`appearance="${appearance.value}"`)
  if (orientation.value !== defaultOrientation.value) attrs.push(`orientation="${orientation.value}"`)
  if (disabled.value) attrs.push('disabled')
  if (required.value) attrs.push('required')
  return `<VfkRadioGroup ${attrs.join(' ')}>
  <VfkRadio value="standard" label="${messages.value.controls.radio.optStandard}" />
  <VfkRadio value="fast" label="${messages.value.controls.radio.optFast}" />
  <VfkRadio value="custom" label="${messages.value.controls.radio.optCustom}" />
</VfkRadioGroup>`
})

const orientationCode = `<VfkRadioGroup v-model="val" orientation="horizontal">
  <VfkRadio value="standard" label="Standard" />
  <VfkRadio value="fast" label="Fast" />
  <VfkRadio value="custom" label="Custom" />
</VfkRadioGroup>`

const segmentedCode = `<VfkRadioGroup v-model="selected" appearance="segmented">
  <VfkRadio value="standard" label="Standard" />
  <VfkRadio value="fast" label="Fast" />
  <VfkRadio value="custom" label="Custom" />
  <VfkRadio value="legacy" label="Legacy" disabled />
</VfkRadioGroup>`

const segmentedFixedCode = `<VfkRadioGroup v-model="val" appearance="segmented" style="width: 320px">
  <VfkRadio value="standard" label="Standard" />
  <VfkRadio value="fast" label="Fast" />
</VfkRadioGroup>`

const segmentedVerticalCode = `<VfkRadioGroup v-model="val" appearance="segmented" orientation="vertical" disabled>
  <VfkRadio value="standard" label="Standard" />
  <VfkRadio value="fast" label="Fast" />
</VfkRadioGroup>`

const statesCode = `<VfkRadioGroup model-value="standard" disabled>
  <VfkRadio value="standard" label="Standard" />
  <VfkRadio value="fast" label="Fast" />
</VfkRadioGroup>`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.radio.apiModelValue,
  },
  {
    name: 'appearance',
    type: "'default' | 'segmented'",
    defaultValue: "'default'",
    description: messages.value.controls.radio.apiAppearance,
  },
  {
    name: 'orientation',
    type: "'vertical' | 'horizontal'",
    defaultValue: messages.value.controls.radio.apiOrientationDefault,
    description: messages.value.controls.radio.apiOrientation,
  },
  {
    name: 'disabled / required',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.radio.apiFlags,
  },
  {
    name: 'name',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.radio.apiName,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@update:modelValue',
    type: '(value: string) => void',
    description: messages.value.controls.radio.apiUpdate,
  },
  {
    name: '@change',
    type: '(value: string, event: Event) => void',
    description: messages.value.controls.radio.apiChange,
  },
  {
    name: 'VfkRadio (value / label / disabled)',
    type: 'component',
    description: messages.value.controls.radio.apiRadioProps,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">RadioGroup</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkRadioGroup / VfkRadio</span>
            <span class="demo-tag">&lt;fluent-radio-group&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.radio.desc }}</p>
      </header>

      <section id="radio-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkRadioGroup
              v-model="selected"
              :appearance="appearance"
              :orientation="orientation"
              :disabled="disabled"
              :required="required"
              name="demo-strategy"
            >
              <VfkRadio value="standard" :label="messages.controls.radio.optStandard" />
              <VfkRadio value="fast" :label="messages.controls.radio.optFast" />
              <VfkRadio value="custom" :label="messages.controls.radio.optCustom" />
              <VfkRadio value="legacy" :label="messages.controls.radio.optDisabled" disabled />
            </VfkRadioGroup>
          </template>

          <template #readout>
            <span>{{ messages.controls.radio.currentValue }}:</span>
            <code class="demo-inline-code">{{ selected }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="rg-appearance">appearance</label>
              <select id="rg-appearance" v-model="appearance" class="demo-native-select">
                <option value="default">default</option>
                <option value="segmented">segmented</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="rg-orientation">orientation</label>
              <select id="rg-orientation" v-model="orientation" class="demo-native-select">
                <option value="vertical">vertical</option>
                <option value="horizontal">horizontal</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="disabled" label="disabled" />
              <VfkCheckbox v-model="required" label="required" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="radio-appearance" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.radio.secAppearance }}</h2>
        </div>

        <div class="demo-stack">
          <DemoCard
            :title="messages.controls.radio.cardSegmentedTitle"
            :description="messages.controls.radio.cardSegmentedDesc"
            :code="segmentedCode"
          >
            <VfkRadioGroup
              v-model="segmentedVal"
              appearance="segmented"
              name="demo-segmented"
              :aria-label="messages.controls.radio.cardSegmentedTitle"
            >
              <VfkRadio value="standard" :label="messages.controls.radio.optStandard" />
              <VfkRadio value="fast" :label="messages.controls.radio.optFast" />
              <VfkRadio value="custom" :label="messages.controls.radio.optCustom" />
              <VfkRadio value="legacy" :label="messages.controls.radio.optDisabled" disabled />
            </VfkRadioGroup>
          </DemoCard>

          <DemoCard
            :title="messages.controls.radio.cardSegmentedFixedTitle"
            :description="messages.controls.radio.cardSegmentedFixedDesc"
            :code="segmentedFixedCode"
          >
            <VfkRadioGroup
              v-model="segmentedFixedVal"
              appearance="segmented"
              name="demo-segmented-fixed"
              style="width: 320px"
              :aria-label="messages.controls.radio.cardSegmentedFixedTitle"
            >
              <VfkRadio value="standard" :label="messages.controls.radio.optStandard" />
              <VfkRadio value="fast" :label="messages.controls.radio.optFast" />
            </VfkRadioGroup>
          </DemoCard>

          <DemoCard
            :title="messages.controls.radio.cardSegmentedVerticalTitle"
            :description="messages.controls.radio.cardSegmentedVerticalDesc"
            :code="segmentedVerticalCode"
          >
            <VfkRadioGroup
              v-model="segmentedVerticalVal"
              appearance="segmented"
              orientation="vertical"
              name="demo-segmented-vertical"
              disabled
              :aria-label="messages.controls.radio.cardSegmentedVerticalTitle"
            >
              <VfkRadio value="standard" :label="messages.controls.radio.optStandard" />
              <VfkRadio value="fast" :label="messages.controls.radio.optFast" />
            </VfkRadioGroup>
          </DemoCard>
        </div>
      </section>

      <section id="radio-orientation" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.radio.secOrientation }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.radio.cardOrientationTitle"
          :description="messages.controls.radio.cardOrientationDesc"
          :code="orientationCode"
        >
          <VfkRadioGroup v-model="horizontalVal" orientation="horizontal" name="demo-horizontal">
            <VfkRadio value="standard" :label="messages.controls.radio.optStandard" />
            <VfkRadio value="fast" :label="messages.controls.radio.optFast" />
            <VfkRadio value="custom" :label="messages.controls.radio.optCustom" />
          </VfkRadioGroup>
        </DemoCard>
      </section>

      <section id="radio-states" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.radio.secStates }}</h2>
        </div>

        <DemoCard :title="messages.controls.radio.cardStatesTitle" :code="statesCode">
          <VfkRadioGroup model-value="standard" orientation="horizontal" disabled>
            <VfkRadio value="standard" :label="messages.controls.radio.optStandard" />
            <VfkRadio value="fast" :label="messages.controls.radio.optFast" />
          </VfkRadioGroup>
        </DemoCard>
      </section>

      <section id="radio-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkRadioGroup Props" :rows="propRows" />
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
