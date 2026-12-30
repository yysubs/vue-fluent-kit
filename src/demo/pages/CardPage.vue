<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCard,
  VfkCardFooter,
  VfkCardHeader,
  VfkCardPreview,
  VfkCheckbox,
  type CardAppearance,
  type CardSelectionIndicator,
  type CardSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'
import { demoLandscapeSrc, demoPortraitSrc } from '../sample-images'

const { messages } = useDemoI18n()

const t = computed(() => messages.value.controls.card)

const tocItems = computed<TocItem[]>(() => [
  { id: 'card-playground', label: messages.value.controls.playground },
  { id: 'card-appearances', label: t.value.secAppearances },
  { id: 'card-sizes', label: t.value.secSizes },
  { id: 'card-composition', label: t.value.secComposition },
  { id: 'card-interactive', label: t.value.secInteractive },
  { id: 'card-api', label: 'API' },
])

const appearances: CardAppearance[] = ['filled', 'filled-alternative', 'outline', 'subtle']
const sizes: CardSize[] = ['small', 'medium', 'large']
const indicatorOptions: Array<{ value: string; label: string }> = [
  { value: 'false', label: 'false' },
  { value: 'true', label: 'true (left)' },
  { value: 'left', label: "'left'" },
  { value: 'right', label: "'right'" },
  { value: 'top', label: "'top'" },
  { value: 'bottom', label: "'bottom'" },
]

const appearance = ref<CardAppearance>('filled')
const size = ref<CardSize>('medium')
const selected = ref(false)
const selectionIndicatorKey = ref('false')
const interactive = ref(true)
const showPreview = ref(true)

const selectionIndicator = computed<CardSelectionIndicator>(() => {
  if (selectionIndicatorKey.value === 'false') return false
  if (selectionIndicatorKey.value === 'true') return true
  return selectionIndicatorKey.value as CardSelectionIndicator
})

const clicks = ref(0)
const cardSelected = ref(false)

const playgroundCode = computed(() => {
  const attrs = [`appearance="${appearance.value}"`, `size="${size.value}"`]
  if (selected.value) attrs.push('selected')
  if (selectionIndicator.value === true) {
    attrs.push('selection-indicator')
  } else if (typeof selectionIndicator.value === 'string') {
    attrs.push(`selection-indicator="${selectionIndicator.value}"`)
  }
  if (interactive.value) attrs.push('interactive', `aria-label="${t.value.sampleTitle}"`)
  const preview = showPreview.value
    ? `\n  <VfkCardPreview>
    <img src="cover.svg" alt="${t.value.samplePreviewAlt}" />
  </VfkCardPreview>`
    : ''
  return `<VfkCard ${attrs.join(' ')} style="width: 300px">
  <VfkCardHeader header="${t.value.sampleTitle}" description="${t.value.sampleDesc}">
    <template #image>
      <img src="avatar.svg" alt="" width="32" height="32" />
    </template>
  </VfkCardHeader>${preview}
  <VfkCardFooter>
    <VfkButton appearance="primary" size="small">${t.value.samplePrimary}</VfkButton>
    <VfkButton appearance="subtle" size="small">${t.value.sampleSecondary}</VfkButton>
  </VfkCardFooter>
</VfkCard>`
})

const appearancesCode = `<VfkCard v-for="item in ['filled', 'filled-alternative', 'outline', 'subtle']" :key="item" :appearance="item">
  <VfkCardHeader :header="item" description="Fluent 2 Card" />
  <VfkCardFooter>
    <VfkButton appearance="subtle" size="small">Action</VfkButton>
  </VfkCardFooter>
</VfkCard>`

const sizesCode = `<VfkCard size="small">
  <VfkCardHeader header="Small" description="8px padding" />
</VfkCard>
<VfkCard size="medium">
  <VfkCardHeader header="Medium" description="12px padding" />
</VfkCard>
<VfkCard size="large">
  <VfkCardHeader header="Large" description="16px padding" />
</VfkCard>`

const compositionCode = `<VfkCard>
  <VfkCardPreview>
    <img src="cover.svg" alt="封面图" />
  </VfkCardPreview>
  <VfkCardHeader header="Fluent 2 设计规范" description="更新于 3 天前">
    <template #action>
      <VfkButton appearance="subtle" size="small">更多</VfkButton>
    </template>
  </VfkCardHeader>
  <VfkCardFooter>
    <VfkButton appearance="primary" size="small">查看详情</VfkButton>
    <VfkButton appearance="subtle" size="small">稍后</VfkButton>
  </VfkCardFooter>
</VfkCard>`

const interactiveCode = `const selected = ref(false)
const clicks = ref(0)

<VfkCard
  interactive
  :selected="selected"
  selection-indicator
  aria-label="选择 Fluent 2 设计规范"
  @click="selected = !selected; clicks++"
>
  <VfkCardHeader header="Fluent 2 设计规范" description="点击或按 Enter / Space 选择" />
</VfkCard>`

function handleInteractiveClick() {
  clicks.value += 1
  cardSelected.value = !cardSelected.value
}

function resetClicks() {
  clicks.value = 0
  cardSelected.value = false
}

const cardPropRows = computed<ApiRow[]>(() => [
  {
    name: 'appearance',
    type: "'filled' | 'filled-alternative' | 'outline' | 'subtle'",
    defaultValue: "'filled'",
    description: t.value.apiAppearance,
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    defaultValue: "'medium'",
    description: t.value.apiSize,
  },
  {
    name: 'selected',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiSelected,
  },
  {
    name: 'selectionIndicator',
    type: "boolean | 'left' | 'right' | 'top' | 'bottom'",
    defaultValue: 'false',
    description: t.value.apiSelectionIndicator,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiDisabled,
  },
  {
    name: 'interactive',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiInteractive,
  },
])

const headerPropRows = computed<ApiRow[]>(() => [
  {
    name: 'header',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiHeader,
  },
  {
    name: 'description',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiDescription,
  },
])

const slotRows = computed<ApiRow[]>(() => [
  {
    name: '@click',
    type: '(event: MouseEvent) => void',
    description: t.value.apiClick,
  },
  {
    name: '#default',
    type: 'slot',
    description: t.value.apiSlotDefault,
  },
  {
    name: '#image',
    type: 'slot · VfkCardHeader',
    description: t.value.apiSlotImage,
  },
  {
    name: '#header',
    type: 'slot · VfkCardHeader',
    description: t.value.apiSlotHeader,
  },
  {
    name: '#description',
    type: 'slot · VfkCardHeader',
    description: t.value.apiSlotDescription,
  },
  {
    name: '#action',
    type: 'slot · VfkCardHeader',
    description: t.value.apiSlotAction,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Card</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkCard</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ t.desc }}</p>
      </header>

      <section id="card-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkCard
              :appearance="appearance"
              :size="size"
              :selected="selected"
              :selection-indicator="selectionIndicator"
              :interactive="interactive"
              :aria-label="interactive ? t.sampleTitle : undefined"
              style="width: 300px"
            >
              <VfkCardHeader :header="t.sampleTitle" :description="t.sampleDesc">
                <template #image>
                  <img
                    :src="demoPortraitSrc"
                    alt=""
                    width="32"
                    height="32"
                    style="border-radius: 50%"
                  />
                </template>
              </VfkCardHeader>
              <VfkCardPreview v-if="showPreview">
                <img :src="demoLandscapeSrc" :alt="t.samplePreviewAlt" />
              </VfkCardPreview>
              <VfkCardFooter>
                <VfkButton appearance="primary" size="small">{{ t.samplePrimary }}</VfkButton>
                <VfkButton appearance="subtle" size="small">{{ t.sampleSecondary }}</VfkButton>
              </VfkCardFooter>
            </VfkCard>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="card-appearance">appearance</label>
              <select id="card-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="card-size">size</label>
              <select id="card-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="card-indicator">selectionIndicator</label>
              <select id="card-indicator" v-model="selectionIndicatorKey" class="demo-native-select">
                <option v-for="item in indicatorOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="selected" label="selected" />
              <VfkCheckbox v-model="interactive" label="interactive" />
              <VfkCheckbox v-model="showPreview" label="CardPreview" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="card-appearances" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secAppearances }}</h2>
        </div>

        <DemoCard
          :title="t.cardAppearancesTitle"
          :description="t.cardAppearancesDesc"
          :code="appearancesCode"
          full
        >
          <div class="demo-field-grid">
            <div v-for="item in appearances" :key="item" class="demo-field">
              <VfkCard :appearance="item" style="height: 100%">
                <VfkCardHeader :header="t.sampleTitle" :description="t.sampleDesc" />
                <VfkCardFooter>
                  <VfkButton appearance="subtle" size="small">{{ t.sampleSecondary }}</VfkButton>
                </VfkCardFooter>
              </VfkCard>
              <span class="demo-field__label">{{ item }}</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="card-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secSizes }}</h2>
        </div>

        <DemoCard
          :title="t.cardSizesTitle"
          :description="t.cardSizesDesc"
          :code="sizesCode"
          full
        >
          <div class="demo-field-grid">
            <div v-for="item in sizes" :key="item" class="demo-field">
              <VfkCard :size="item" style="width: 100%; min-height: 132px">
                <VfkCardHeader :header="t.sampleTitle" :description="t.sampleDesc" />
                <VfkCardFooter>
                  <VfkButton appearance="subtle" size="small">{{ t.sampleSecondary }}</VfkButton>
                </VfkCardFooter>
              </VfkCard>
              <span class="demo-field__label">{{ item }}</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="card-composition" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secComposition }}</h2>
        </div>

        <DemoCard
          :title="t.cardCompositionTitle"
          :description="t.cardCompositionDesc"
          :code="compositionCode"
          full
        >
          <div
            class="demo-field-grid"
            style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))"
          >
            <VfkCard>
              <VfkCardPreview>
                <img :src="demoLandscapeSrc" :alt="t.samplePreviewAlt" />
              </VfkCardPreview>
              <VfkCardHeader :header="t.sampleTitle" :description="t.sampleDesc">
                <template #action>
                  <VfkButton appearance="subtle" size="small" icon-only :aria-label="t.sampleMore">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                      <circle cx="3" cy="7" r="1.2" />
                      <circle cx="7" cy="7" r="1.2" />
                      <circle cx="11" cy="7" r="1.2" />
                    </svg>
                  </VfkButton>
                </template>
              </VfkCardHeader>
              <VfkCardFooter>
                <VfkButton appearance="primary" size="small">{{ t.samplePrimary }}</VfkButton>
                <VfkButton appearance="subtle" size="small">{{ t.sampleSecondary }}</VfkButton>
              </VfkCardFooter>
            </VfkCard>

            <VfkCard>
              <VfkCardHeader :header="t.sampleAuthor" :description="t.sampleUpdated">
                <template #image>
                  <img
                    :src="demoPortraitSrc"
                    alt=""
                    width="40"
                    height="40"
                    style="border-radius: 50%"
                  />
                </template>
                <template #action>
                  <VfkButton appearance="primary" size="small">{{ t.sampleFollow }}</VfkButton>
                </template>
              </VfkCardHeader>
              <p style="margin: 0; color: var(--colorNeutralForeground2)">{{ t.sampleBody }}</p>
              <VfkCardFooter>
                <VfkButton appearance="subtle" size="small">{{ t.samplePrimary }}</VfkButton>
              </VfkCardFooter>
            </VfkCard>

            <VfkCard appearance="filled-alternative" size="small">
              <VfkCardHeader :header="t.sampleTitle" />
              <p style="margin: 0; color: var(--colorNeutralForeground2)">{{ t.sampleLongDesc }}</p>
            </VfkCard>
          </div>
        </DemoCard>
      </section>

      <section id="card-interactive" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secInteractive }}</h2>
        </div>

        <DemoCard
          :title="t.cardInteractiveTitle"
          :description="t.cardInteractiveDesc"
          :code="interactiveCode"
          full
        >
          <div class="demo-stack">
            <div
              class="demo-field-grid"
              style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))"
            >
              <VfkCard
                interactive
                :selected="cardSelected"
                selection-indicator
                :aria-label="t.sampleTitle"
                @click="handleInteractiveClick"
              >
                <VfkCardHeader :header="t.sampleTitle" :description="t.sampleIndicatorDesc" />
                <VfkCardFooter>
                  <span class="demo-field__label">
                    {{ t.clickCount }}: {{ clicks }} ·
                    {{ t.selectedState }}: {{ cardSelected ? 'true' : 'false' }}
                  </span>
                </VfkCardFooter>
              </VfkCard>

              <VfkCard appearance="outline" selected selection-indicator="right">
                <VfkCardHeader :header="t.sampleTitle" :description="t.sampleSelectedDesc" />
              </VfkCard>

              <VfkCard interactive disabled :aria-label="t.sampleTitle">
                <VfkCardHeader :header="t.sampleTitle" :description="t.sampleDisabledDesc" />
              </VfkCard>
            </div>

            <div class="demo-row">
              <span class="demo-field__label">{{ t.keyboardHint }}</span>
              <VfkButton appearance="subtle" size="small" @click="resetClicks">
                {{ t.reset }}
              </VfkButton>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="card-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkCard" :rows="cardPropRows" />
          <DemoApiTable title="VfkCardHeader" :rows="headerPropRows" />
          <DemoApiTable
            :title="`${t.slotsTitle}`"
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
