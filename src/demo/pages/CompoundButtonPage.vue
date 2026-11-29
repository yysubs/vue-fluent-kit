<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkCheckbox,
  VfkCompoundButton,
  type ButtonAppearance,
  type ButtonShape,
  type ButtonSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoIcons from '../components/DemoIcons.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'compound-playground', label: messages.value.controls.playground },
  { id: 'compound-appearances', label: messages.value.controls.button.secAppearances },
  { id: 'compound-variants', label: messages.value.controls.compoundButton.secVariants },
  { id: 'compound-states', label: messages.value.controls.compoundButton.secStates },
  { id: 'compound-api', label: 'API' },
])

const appearance = ref<ButtonAppearance>('secondary')
const size = ref<ButtonSize>('medium')
const shape = ref<ButtonShape>('rounded')
const disabled = ref(false)
const disabledFocusable = ref(false)
const withIcon = ref(true)
const withDescription = ref(true)

const appearances: ButtonAppearance[] = ['secondary', 'primary', 'outline', 'subtle', 'transparent']
const sizes: ButtonSize[] = ['small', 'medium', 'large']
const shapes: ButtonShape[] = ['rounded', 'circular', 'square']

const clickCount = ref(0)

const playgroundCode = computed(() => {
  const attrs: string[] = []
  if (appearance.value !== 'secondary') attrs.push(`appearance="${appearance.value}"`)
  if (size.value !== 'medium') attrs.push(`size="${size.value}"`)
  if (shape.value !== 'rounded') attrs.push(`shape="${shape.value}"`)
  if (disabled.value) attrs.push('disabled')
  if (disabledFocusable.value) attrs.push('disabled-focusable')
  const openTag = attrs.length ? `<VfkCompoundButton ${attrs.join(' ')}>` : '<VfkCompoundButton>'
  const icon = withIcon.value ? '\n  <template #start><PlusIcon /></template>' : ''
  const description = withDescription.value
    ? `\n  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>`
    : ''
  return `${openTag}${icon}\n  ${messages.value.controls.compoundButton.sampleLabel}${description}\n</VfkCompoundButton>`
})

const appearancesCode = computed(() => `<VfkCompoundButton appearance="secondary">
  Secondary
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton appearance="primary">
  Primary
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton appearance="outline">
  Outline
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton appearance="subtle">
  Subtle
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton appearance="transparent">
  Transparent
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>`)

const variantsCode = computed(() => `<VfkCompoundButton size="small">
  Small
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton size="medium">
  Medium
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton size="large">
  Large
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton shape="circular" aria-label="Add">
  <template #start><PlusIcon /></template>
</VfkCompoundButton>
<VfkCompoundButton shape="square">
  Square
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>`)

const iconCode = computed(() => `<VfkCompoundButton appearance="primary">
  <template #start><PlusIcon /></template>
  ${messages.value.controls.compoundButton.sampleLabel}
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton appearance="outline">
  ${messages.value.controls.compoundButton.sampleLabel}
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
  <template #end><ArrowRightIcon /></template>
</VfkCompoundButton>
<VfkCompoundButton appearance="subtle" aria-label="Add">
  <template #start><PlusIcon /></template>
</VfkCompoundButton>`)

const statesCode = computed(() => `<VfkCompoundButton appearance="primary" disabled>
  Disabled
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>
<VfkCompoundButton disabled-focusable>
  Disabled focusable
  <template #description>${messages.value.controls.compoundButton.sampleDescription}</template>
</VfkCompoundButton>`)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'appearance',
    type: "'secondary' | 'primary' | 'outline' | 'subtle' | 'transparent'",
    defaultValue: "'secondary'",
    description: messages.value.controls.button.apiAppearance,
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    defaultValue: "'medium'",
    description: messages.value.controls.button.apiSize,
  },
  {
    name: 'shape',
    type: "'rounded' | 'circular' | 'square'",
    defaultValue: "'rounded'",
    description: messages.value.controls.button.apiShape,
  },
  {
    name: 'type',
    type: "'button' | 'submit' | 'reset'",
    defaultValue: "'button'",
    description: messages.value.controls.button.apiType,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.button.apiDisabled,
  },
  {
    name: 'disabledFocusable',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.button.apiDisabledFocusable,
  },
  {
    name: 'iconOnly',
    type: 'boolean',
    defaultValue: 'auto',
    description: messages.value.controls.button.apiIconOnly,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@click',
    type: '(event: MouseEvent) => void',
    description: messages.value.controls.button.apiClick,
  },
  {
    name: '#default / #description / #start / #end',
    type: 'slot',
    description: messages.value.controls.compoundButton.apiSlots,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">CompoundButton</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkCompoundButton</span>
            <span class="demo-tag">&lt;fluent-compound-button&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.compoundButton.desc }}</p>
      </header>

      <section id="compound-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkCompoundButton
              :appearance="appearance"
              :size="size"
              :shape="shape"
              :disabled="disabled"
              :disabled-focusable="disabledFocusable"
              @click="clickCount++"
            >
              <template v-if="withIcon" #start><DemoIcons name="plus" :size="15" /></template>
              {{ messages.controls.compoundButton.sampleLabel }}
              <template v-if="withDescription" #description>
                {{ messages.controls.compoundButton.sampleDescription }}
              </template>
            </VfkCompoundButton>
          </template>

          <template #readout>
            <span>{{ messages.controls.button.clickCountLabel }}:</span>
            <code class="demo-inline-code">{{ clickCount }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="cb-appearance">appearance</label>
              <select id="cb-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="cb-size">size</label>
              <select id="cb-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="cb-shape">shape</label>
              <select id="cb-shape" v-model="shape" class="demo-native-select">
                <option v-for="item in shapes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="withIcon" label="#start" />
              <VfkCheckbox v-model="withDescription" label="#description" />
              <VfkCheckbox v-model="disabled" label="disabled" />
              <VfkCheckbox v-model="disabledFocusable" label="disabledFocusable" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="compound-appearances" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.button.secAppearances }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.button.cardAppearancesTitle"
          :description="messages.controls.button.cardAppearancesDesc"
          :code="appearancesCode"
          full
        >
          <div class="demo-row" style="align-items: flex-start">
            <VfkCompoundButton v-for="item in appearances" :key="item" :appearance="item">
              {{ item }}
              <template #description>{{ messages.controls.compoundButton.sampleDescription }}</template>
            </VfkCompoundButton>
          </div>
        </DemoCard>
      </section>

      <section id="compound-variants" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.compoundButton.secVariants }}</h2>
        </div>

        <div class="demo-stack">
          <DemoCard :title="messages.controls.compoundButton.cardVariantsTitle" :code="variantsCode">
            <div class="demo-row" style="align-items: flex-start">
              <VfkCompoundButton v-for="item in sizes" :key="item" :size="item">
                {{ item }}
                <template #description>{{ messages.controls.compoundButton.sampleDescription }}</template>
              </VfkCompoundButton>
              <VfkCompoundButton shape="circular" aria-label="Add">
                <template #start><DemoIcons name="plus" :size="15" /></template>
              </VfkCompoundButton>
              <VfkCompoundButton shape="square">
                {{ messages.controls.compoundButton.sampleLabel }}
                <template #description>{{ messages.controls.compoundButton.sampleDescription }}</template>
              </VfkCompoundButton>
            </div>
          </DemoCard>

          <DemoCard :title="messages.controls.compoundButton.cardIconTitle" :code="iconCode">
            <div class="demo-row" style="align-items: flex-start">
              <VfkCompoundButton appearance="primary">
                <template #start><DemoIcons name="plus" :size="15" /></template>
                {{ messages.controls.compoundButton.sampleLabel }}
                <template #description>{{ messages.controls.compoundButton.sampleDescription }}</template>
              </VfkCompoundButton>
              <VfkCompoundButton appearance="outline">
                {{ messages.controls.compoundButton.sampleLabel }}
                <template #description>{{ messages.controls.compoundButton.sampleDescription }}</template>
                <template #end><DemoIcons name="arrow-right" :size="15" /></template>
              </VfkCompoundButton>
              <VfkCompoundButton appearance="subtle" aria-label="Add">
                <template #start><DemoIcons name="plus" :size="15" /></template>
              </VfkCompoundButton>
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="compound-states" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.compoundButton.secStates }}</h2>
        </div>

        <DemoCard :title="messages.controls.button.cardDisabledTitle" :code="statesCode">
          <div class="demo-row" style="align-items: flex-start">
            <VfkCompoundButton appearance="primary" disabled>
              Disabled
              <template #description>{{ messages.controls.compoundButton.sampleDescription }}</template>
            </VfkCompoundButton>
            <VfkCompoundButton disabled-focusable>
              Disabled focusable
              <template #description>{{ messages.controls.compoundButton.sampleDescription }}</template>
            </VfkCompoundButton>
          </div>
        </DemoCard>
      </section>

      <section id="compound-api" class="demo-section">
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
