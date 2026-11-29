<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  VfkAccordion,
  VfkAccordionItem,
  type AccordionExpandMode,
  type AccordionItemMarkerPosition,
  type AccordionItemSize,
  type AccordionModelValue,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoIcons from '../components/DemoIcons.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'accordion-playground', label: messages.value.controls.playground },
  { id: 'accordion-modes', label: messages.value.controls.accordion.secModes },
  { id: 'accordion-styles', label: messages.value.controls.accordion.secStyles },
  { id: 'accordion-api', label: 'API' },
])

const expandMode = ref<AccordionExpandMode>('single')
const size = ref<AccordionItemSize>('medium')
const markerPosition = ref<AccordionItemMarkerPosition>('start')
/** single 模式下是 string，multi 模式下是 string[] */
const expanded = ref<AccordionModelValue>('general')

/** 切换展开模式时按模式重置为对应类型的值 */
watch(expandMode, (mode) => {
  expanded.value = mode === 'single' ? 'general' : ['general']
})

const expandModeOptions: AccordionExpandMode[] = ['single', 'multi']
const sizeOptions: AccordionItemSize[] = ['small', 'medium', 'large', 'extra-large']
const markerOptions: AccordionItemMarkerPosition[] = ['start', 'end']
const sizeItems: { value: string; size: AccordionItemSize }[] = [
  { value: 'small', size: 'small' },
  { value: 'medium', size: 'medium' },
  { value: 'large', size: 'large' },
  { value: 'extra-large', size: 'extra-large' },
]

const singleActive = ref('general')
const multiExpanded = ref<string[]>(['account'])

const playgroundCode = computed(() => {
  const t = messages.value.controls.accordion
  const itemAttrs = [`size="${size.value}"`, `marker-position="${markerPosition.value}"`]
  return `<VfkAccordion v-model="expanded" expand-mode="${expandMode.value}">
  <VfkAccordionItem value="general" heading="${t.itemGeneral}" ${itemAttrs.join(' ')} block>
    ${t.contentGeneral}
  </VfkAccordionItem>
  <VfkAccordionItem value="account" heading="${t.itemAccount}" ${itemAttrs.join(' ')} block />
  <VfkAccordionItem value="advanced" heading="${t.itemAdvanced}" ${itemAttrs.join(' ')} block />
</VfkAccordion>`
})

const singleCode = computed(() => {
  const t = messages.value.controls.accordion
  return `<VfkAccordion v-model="singleActive" expand-mode="single">
  <VfkAccordionItem value="general" heading="${t.itemGeneral}" block>
    ${t.contentGeneral}
  </VfkAccordionItem>
  <VfkAccordionItem value="account" heading="${t.itemAccount}" block>
    ${t.contentAccount}
  </VfkAccordionItem>
  <VfkAccordionItem value="disabled" heading="${t.itemDisabled}" disabled block />
</VfkAccordion>`
})

const multiCode = computed(() => {
  const t = messages.value.controls.accordion
  return `<VfkAccordion v-model="expanded">
  <VfkAccordionItem value="general" heading="${t.itemGeneral}" block>
    ${t.contentGeneral}
  </VfkAccordionItem>
  <VfkAccordionItem value="account" heading="${t.itemAccount}" block>
    ${t.contentAccount}
  </VfkAccordionItem>
  <VfkAccordionItem value="advanced" heading="${t.itemAdvanced}" block>
    ${t.contentAdvanced}
  </VfkAccordionItem>
</VfkAccordion>`
})

const sizesCode = computed(() => {
  const t = messages.value.controls.accordion
  return (
    '<VfkAccordion expand-mode="multi">\n' +
    sizeItems
      .map(
        (item) =>
          `  <VfkAccordionItem value="${item.value}" heading="${t.itemGeneral}" size="${item.size}" block />`,
      )
      .join('\n') +
    `

  <VfkAccordionItem value="end" heading="${t.itemGeneral}" marker-position="end" block>
    ${t.contentGeneral}
  </VfkAccordionItem>
</VfkAccordion>`
  )
})

const slotsCode = computed(() => {
  const t = messages.value.controls.accordion
  return `<VfkAccordionItem value="icon" block>
  <template #start><DemoIcons name="layers" :size="18" /></template>
  <template #heading>${t.iconItem}</template>
  ${t.contentIcon}
</VfkAccordionItem>

<VfkAccordionItem value="marker" heading="${t.markerItem}" block>
  <template #marker-expanded><DemoIcons name="eye" :size="16" /></template>
  <template #marker-collapsed><DemoIcons name="eye-off" :size="16" /></template>
  ${t.contentMarker}
</VfkAccordionItem>`
})

const accordionRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'string | string[]',
    defaultValue: 'undefined',
    description: messages.value.controls.accordion.apiModelValue,
  },
  {
    name: 'expandMode',
    type: "'single' | 'multi'",
    defaultValue: "'multi'",
    description: messages.value.controls.accordion.apiExpandMode,
  },
  {
    name: 'update:modelValue',
    type: '(value: string | string[]) => void',
    description: messages.value.controls.accordion.apiUpdate,
  },
  {
    name: 'change',
    type: '(value: string | string[], event: Event) => void',
    description: messages.value.controls.accordion.apiChange,
  },
  {
    name: 'default',
    type: 'slot',
    description: messages.value.controls.accordion.apiSlotDefault,
  },
])

const itemRows = computed<ApiRow[]>(() => [
  {
    name: 'value',
    type: 'string',
    defaultValue: 'required',
    description: messages.value.controls.accordion.apiItemValue,
  },
  {
    name: 'heading',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.accordion.apiItemHeading,
  },
  {
    name: 'expanded',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.accordion.apiItemExpanded,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.accordion.apiItemDisabled,
  },
  {
    name: 'headingLevel',
    type: '1 | 2 | 3 | 4 | 5 | 6',
    defaultValue: '2',
    description: messages.value.controls.accordion.apiItemHeadingLevel,
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large' | 'extra-large'",
    defaultValue: 'medium',
    description: messages.value.controls.accordion.apiItemSize,
  },
  {
    name: 'markerPosition',
    type: "'start' | 'end'",
    defaultValue: 'start',
    description: messages.value.controls.accordion.apiItemMarkerPosition,
  },
  {
    name: 'block',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.accordion.apiItemBlock,
  },
  {
    name: 'default / heading / start / marker-expanded / marker-collapsed',
    type: 'slot',
    description: messages.value.controls.accordion.apiItemSlots,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Accordion</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkAccordion / VfkAccordionItem</span>
            <span class="demo-tag">&lt;fluent-accordion&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.accordion.desc }}</p>
      </header>

      <section id="accordion-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkAccordion v-model="expanded" :expand-mode="expandMode" style="width: 100%; max-width: 460px">
              <VfkAccordionItem
                value="general"
                :heading="messages.controls.accordion.itemGeneral"
                :size="size"
                :marker-position="markerPosition"
                block
              >
                {{ messages.controls.accordion.contentGeneral }}
              </VfkAccordionItem>
              <VfkAccordionItem
                value="account"
                :heading="messages.controls.accordion.itemAccount"
                :size="size"
                :marker-position="markerPosition"
                block
              >
                {{ messages.controls.accordion.contentAccount }}
              </VfkAccordionItem>
              <VfkAccordionItem
                value="advanced"
                :heading="messages.controls.accordion.itemAdvanced"
                :size="size"
                :marker-position="markerPosition"
                block
              >
                {{ messages.controls.accordion.contentAdvanced }}
              </VfkAccordionItem>
            </VfkAccordion>
          </template>

          <template #readout>
            <span>expanded:</span>
            <code class="demo-inline-code">{{ JSON.stringify(expanded) }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="accordion-mode">expandMode</label>
              <select id="accordion-mode" v-model="expandMode" class="demo-native-select">
                <option v-for="item in expandModeOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="accordion-size">size</label>
              <select id="accordion-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizeOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="accordion-marker">markerPosition</label>
              <select id="accordion-marker" v-model="markerPosition" class="demo-native-select">
                <option v-for="item in markerOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="accordion-modes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.accordion.secModes }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard
            :title="messages.controls.accordion.cardModesTitle"
            :description="messages.controls.accordion.cardModesDesc"
            :code="singleCode"
          >
            <div class="demo-stack">
              <VfkAccordion v-model="singleActive" expand-mode="single" style="width: 100%">
                <VfkAccordionItem value="general" :heading="messages.controls.accordion.itemGeneral" block>
                  {{ messages.controls.accordion.contentGeneral }}
                </VfkAccordionItem>
                <VfkAccordionItem value="account" :heading="messages.controls.accordion.itemAccount" block>
                  {{ messages.controls.accordion.contentAccount }}
                </VfkAccordionItem>
                <VfkAccordionItem
                  value="disabled"
                  :heading="messages.controls.accordion.itemDisabled"
                  disabled
                  block
                />
              </VfkAccordion>
            </div>
          </DemoCard>

          <DemoCard title="multi" :code="multiCode">
            <div class="demo-stack">
              <VfkAccordion v-model="multiExpanded" style="width: 100%">
                <VfkAccordionItem value="general" :heading="messages.controls.accordion.itemGeneral" block>
                  {{ messages.controls.accordion.contentGeneral }}
                </VfkAccordionItem>
                <VfkAccordionItem value="account" :heading="messages.controls.accordion.itemAccount" block>
                  {{ messages.controls.accordion.contentAccount }}
                </VfkAccordionItem>
                <VfkAccordionItem value="advanced" :heading="messages.controls.accordion.itemAdvanced" block>
                  {{ messages.controls.accordion.contentAdvanced }}
                </VfkAccordionItem>
              </VfkAccordion>
              <code class="demo-inline-code">expanded = {{ JSON.stringify(multiExpanded) }}</code>
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="accordion-styles" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.accordion.secStyles }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.accordion.cardSizesTitle"
          :code="sizesCode"
          full
        >
          <div style="width: 100%">
            <VfkAccordion expand-mode="multi">
              <VfkAccordionItem
                v-for="item in sizeItems"
                :key="item.value"
                :value="item.value"
                :heading="`${item.size} - ${messages.controls.accordion.itemGeneral}`"
                :size="item.size"
                block
              >
                {{ messages.controls.accordion.contentGeneral }}
              </VfkAccordionItem>
              <VfkAccordionItem
                value="end"
                :heading="`end - ${messages.controls.accordion.itemGeneral}`"
                marker-position="end"
                block
              >
                {{ messages.controls.accordion.contentGeneral }}
              </VfkAccordionItem>
            </VfkAccordion>
          </div>
        </DemoCard>

        <DemoCard
          :title="messages.controls.accordion.cardSlotsTitle"
          :description="messages.controls.accordion.cardSlotsDesc"
          :code="slotsCode"
          full
        >
          <div style="width: 100%">
            <VfkAccordion>
              <VfkAccordionItem value="icon" block>
                <template #start><DemoIcons name="layers" :size="18" /></template>
                <template #heading>{{ messages.controls.accordion.iconItem }}</template>
                {{ messages.controls.accordion.contentIcon }}
              </VfkAccordionItem>
              <VfkAccordionItem value="marker" :heading="messages.controls.accordion.markerItem" block>
                <template #marker-expanded><DemoIcons name="eye" :size="16" /></template>
                <template #marker-collapsed><DemoIcons name="eye-off" :size="16" /></template>
                {{ messages.controls.accordion.contentMarker }}
              </VfkAccordionItem>
            </VfkAccordion>
          </div>
        </DemoCard>
      </section>

      <section id="accordion-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkAccordion" :rows="accordionRows" />
          <DemoApiTable title="VfkAccordionItem" :rows="itemRows" />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
