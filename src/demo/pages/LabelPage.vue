<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkCheckbox,
  VfkField,
  VfkInput,
  VfkLabel,
  type LabelSize,
  type LabelWeight,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'label-playground', label: messages.value.controls.playground },
  { id: 'label-sizes', label: messages.value.controls.label.secSizes },
  { id: 'label-states', label: messages.value.controls.label.secStates },
  { id: 'label-api', label: 'API' },
])

const size = ref<LabelSize>('medium')
const weight = ref<LabelWeight>('regular')
const required = ref(false)
const disabled = ref(false)

const fieldValue = ref('Fluent 蓝')

const sizes: LabelSize[] = ['small', 'medium', 'large']
const weights: LabelWeight[] = ['regular', 'semibold']

const playgroundCode = computed(() => {
  const attrs = ['size="' + size.value + '"']
  if (weight.value !== 'regular') attrs.push(`weight="${weight.value}"`)
  if (required.value) attrs.push('required')
  if (disabled.value) attrs.push('disabled')
  return `<VfkLabel ${attrs.join(' ')}>${messages.value.controls.label.sampleText}</VfkLabel>`
})

const sizesCode = computed(() => {
  const text = messages.value.controls.label.sampleText
  return sizes
    .map(
      (item) => `<VfkLabel size="${item}">${text}</VfkLabel>
<VfkLabel size="${item}" weight="semibold">${text}（semibold）</VfkLabel>`,
    )
    .join('\n')
})

const statesCode = computed(
  () => `<VfkLabel required>${messages.value.controls.label.sampleText}</VfkLabel>
<VfkLabel disabled>${messages.value.controls.label.sampleText}</VfkLabel>

<VfkField label="${messages.value.controls.label.fieldLabel}" required>
  <VfkInput v-model="value" />
</VfkField>
<VfkField label="${messages.value.controls.label.fieldLabel}" disabled>
  <VfkInput v-model="value" disabled />
</VfkField>`,
)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    defaultValue: "'medium'",
    description: messages.value.controls.label.apiSize,
  },
  {
    name: 'weight',
    type: "'regular' | 'semibold'",
    defaultValue: "'regular'",
    description: messages.value.controls.label.apiWeight,
  },
  {
    name: 'required',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.label.apiRequired,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.label.apiDisabled,
  },
])

const slotRows = computed<ApiRow[]>(() => [
  {
    name: '#default',
    type: 'slot',
    description: messages.value.controls.label.apiSlotDefault,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Label</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkLabel</span>
            <span class="demo-tag">&lt;fluent-label&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.label.desc }}</p>
      </header>

      <section id="label-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkLabel
              :size="size"
              :weight="weight"
              :required="required"
              :disabled="disabled"
            >
              {{ messages.controls.label.sampleText }}
            </VfkLabel>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="label-size">size</label>
              <select id="label-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="label-weight">weight</label>
              <select id="label-weight" v-model="weight" class="demo-native-select">
                <option v-for="item in weights" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="required" label="required" />
              <VfkCheckbox v-model="disabled" label="disabled" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="label-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.label.secSizes }}</h2>
        </div>

        <DemoCard :title="messages.controls.label.secSizes" :code="sizesCode" full>
          <div class="demo-stack">
            <div v-for="item in sizes" :key="item" class="demo-row">
              <VfkLabel :size="item">{{ messages.controls.label.sampleText }}</VfkLabel>
              <VfkLabel :size="item" weight="semibold">
                {{ messages.controls.label.sampleText }}（semibold）
              </VfkLabel>
              <span class="demo-inline-code">{{ item }}</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="label-states" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.label.secStates }}</h2>
        </div>

        <DemoCard :title="messages.controls.label.secStates" :code="statesCode" full>
          <div class="demo-stack">
            <div class="demo-row">
              <VfkLabel required>{{ messages.controls.label.sampleText }}</VfkLabel>
              <VfkLabel disabled>{{ messages.controls.label.sampleText }}</VfkLabel>
            </div>
            <div style="max-width: 320px">
              <VfkField :label="messages.controls.label.fieldLabel" required>
                <VfkInput v-model="fieldValue" />
              </VfkField>
            </div>
            <div style="max-width: 320px">
              <VfkField :label="messages.controls.label.fieldLabel" disabled>
                <VfkInput v-model="fieldValue" disabled />
              </VfkField>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="label-api" class="demo-section">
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
