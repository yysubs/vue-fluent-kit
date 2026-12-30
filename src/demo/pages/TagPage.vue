<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkInteractionTag,
  VfkTag,
  VfkTagGroup,
  type TagAppearance,
  type TagSelectedStyle,
  type TagShape,
  type TagSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'tag-playground', label: messages.value.controls.playground },
  { id: 'tag-appearance', label: messages.value.controls.tag.secAppearance },
  { id: 'tag-sizes-shapes', label: messages.value.controls.tag.secSizesShapes },
  { id: 'tag-dismiss', label: messages.value.controls.tag.secDismiss },
  { id: 'tag-selection', label: messages.value.controls.tag.secSelection },
  { id: 'tag-segmented', label: messages.value.controls.tag.secSegmented },
  { id: 'tag-api', label: 'API' },
])

type TagVariant = 'tag' | 'interaction'

const appearances: TagAppearance[] = ['filled', 'outline', 'brand']
const sizes: TagSize[] = ['extra-small', 'small', 'medium']
const shapes: TagShape[] = ['rounded', 'circular']
const selectedStyles: TagSelectedStyle[] = ['filled', 'tint-outline']

const variant = ref<TagVariant>('interaction')
const appearance = ref<TagAppearance>('filled')
const size = ref<TagSize>('medium')
const shape = ref<TagShape>('rounded')
const selectedStyle = ref<TagSelectedStyle>('filled')
const withAside = ref(false)
const selected = ref(false)
const dismissible = ref(true)
const disabled = ref(false)
const lastAction = ref('')

const removableTags = ref(['JavaScript', 'TypeScript', 'Vue 3', 'Fluent 2'])
const defaultTags = ['JavaScript', 'TypeScript', 'Vue 3', 'Fluent 2']

const filters = [
  { value: 'fluent-2', label: 'Fluent 2', count: 12 },
  { value: 'vue-3', label: 'Vue 3', count: 8 },
  { value: 'accessibility', label: 'Accessibility', count: 5 },
  { value: 'tokens', label: 'Design Tokens', count: 3 },
]
const activeFilters = ref<string[]>(['vue-3'])

const rangeValue = ref('30d')
const segmentedSelectedStyle = ref<TagSelectedStyle>('filled')
const rangeOptions = computed(() => [
  { value: '7d', label: messages.value.controls.tag.range7d },
  { value: '30d', label: messages.value.controls.tag.range30d },
  { value: '90d', label: messages.value.controls.tag.range90d },
  { value: 'all', label: messages.value.controls.tag.rangeAll },
])

const playgroundCode = computed(() => {
  const attrs = [`appearance="${appearance.value}"`, `size="${size.value}"`, `shape="${shape.value}"`]
  if (selectedStyle.value !== 'filled') {
    attrs.push(`selected-style="${selectedStyle.value}"`)
  }
  if (dismissible.value) {
    attrs.push('dismissible')
  }
  if (disabled.value) {
    attrs.push('disabled')
  }
  const body = withAside.value
    ? '\n  Fluent 2\n  <template #aside>12</template>\n'
    : 'Fluent 2'
  if (variant.value === 'interaction') {
    attrs.unshift('v-model:selected="selected"')
    return `<VfkInteractionTag ${attrs.join(' ')}>${body}</VfkInteractionTag>`
  }
  if (selected.value) {
    attrs.push('selected')
  }
  return `<VfkTag ${attrs.join(' ')}>${body}</VfkTag>`
})

const appearancesCode = `<VfkTag v-for="item in ['filled', 'outline', 'brand']" :key="item" :appearance="item">Fluent 2</VfkTag>

<VfkTag appearance="brand" selected>Fluent 2</VfkTag>
<VfkTag appearance="outline" selected selected-style="tint-outline">Fluent 2</VfkTag>
<VfkTag appearance="outline" dismissible>Vue 3</VfkTag>
<VfkInteractionTag appearance="brand">Fluent 2</VfkInteractionTag>`

const sizesCode = `<VfkTag v-for="size in ['extra-small', 'small', 'medium']" :key="size" :size="size">Fluent 2</VfkTag>

<VfkTag size="small" appearance="brand" dismissible>Vue 3</VfkTag>
<VfkInteractionTag size="medium" selected>Fluent 2</VfkInteractionTag>`

const shapesCode = `<VfkTag shape="rounded">Fluent 2</VfkTag>
<VfkTag shape="circular" dismissible>Fluent 2</VfkTag>
<VfkInteractionTag shape="circular" selected>Selected</VfkInteractionTag>`

const dismissCode = `<VfkTag
  v-for="(tag, index) in tags"
  :key="tag"
  appearance="outline"
  dismissible
  @dismiss="tags.splice(index, 1)"
>
  {{ tag }}
</VfkTag>`

const selectionCode = `<VfkTagGroup
  v-model="activeFilters"
  multiple
  appearance="outline"
  selected-style="tint-outline"
  aria-label="Filters"
>
  <VfkInteractionTag v-for="item in filters" :key="item.value" :value="item.value">
    {{ item.label }}
    <template #aside>{{ item.count }}</template>
  </VfkInteractionTag>
</VfkTagGroup>`

const segmentedCode = computed(() => `<VfkTagGroup
  v-model="rangeValue"
  variant="segmented"
  selected-style="${segmentedSelectedStyle.value}"
  aria-label="Time range"
>
  <VfkInteractionTag value="7d">${messages.value.controls.tag.range7d}</VfkInteractionTag>
  <VfkInteractionTag value="30d">${messages.value.controls.tag.range30d}</VfkInteractionTag>
  <VfkInteractionTag value="90d">${messages.value.controls.tag.range90d}</VfkInteractionTag>
  <VfkInteractionTag value="all">${messages.value.controls.tag.rangeAll}</VfkInteractionTag>
</VfkTagGroup>`)

function handlePlaygroundSelect(next: boolean) {
  lastAction.value = `select(${next})`
}

function handlePlaygroundDismiss() {
  lastAction.value = 'dismiss'
}

function removeTag(index: number) {
  removableTags.value.splice(index, 1)
}

function resetTags() {
  removableTags.value = [...defaultTags]
}

const tagPropRows = computed<ApiRow[]>(() => [
  {
    name: 'appearance',
    type: "'filled' | 'outline' | 'brand'",
    defaultValue: "'filled'",
    description: messages.value.controls.tag.apiAppearance,
  },
  {
    name: 'size',
    type: "'extra-small' | 'small' | 'medium'",
    defaultValue: "'medium'",
    description: messages.value.controls.tag.apiSize,
  },
  {
    name: 'shape',
    type: "'rounded' | 'circular'",
    defaultValue: "'rounded'",
    description: messages.value.controls.tag.apiShape,
  },
  {
    name: 'selected',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.tag.apiSelected,
  },
  {
    name: 'selectedStyle',
    type: "'filled' | 'tint-outline'",
    defaultValue: "'filled'",
    description: messages.value.controls.tag.apiSelectedStyle,
  },
  {
    name: 'dismissible',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.tag.apiDismissible,
  },
  {
    name: 'dismissLabel',
    type: 'string',
    defaultValue: "'关闭'",
    description: messages.value.controls.tag.apiDismissLabel,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.tag.apiDisabled,
  },
])

const tagEventRows = computed<ApiRow[]>(() => [
  {
    name: '@dismiss',
    type: '(event: MouseEvent) => void',
    description: messages.value.controls.tag.apiDismiss,
  },
  {
    name: '#default',
    type: 'slot',
    description: messages.value.controls.tag.apiSlotDefault,
  },
  {
    name: '#aside',
    type: 'slot',
    description: messages.value.controls.tag.apiSlotAside,
  },
])

const interactionPropRows = computed<ApiRow[]>(() => [
  {
    name: 'value',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.tag.apiValue,
  },
  {
    name: 'appearance',
    type: "'filled' | 'outline' | 'brand'",
    defaultValue: "'filled'",
    description: messages.value.controls.tag.apiAppearance,
  },
  {
    name: 'size',
    type: "'extra-small' | 'small' | 'medium'",
    defaultValue: "'medium'",
    description: messages.value.controls.tag.apiSize,
  },
  {
    name: 'shape',
    type: "'rounded' | 'circular'",
    defaultValue: "'rounded'",
    description: messages.value.controls.tag.apiShape,
  },
  {
    name: 'selected',
    type: 'boolean',
    defaultValue: 'undefined',
    description: messages.value.controls.tag.apiSelected,
  },
  {
    name: 'selectedStyle',
    type: "'filled' | 'tint-outline'",
    defaultValue: "'filled'",
    description: messages.value.controls.tag.apiSelectedStyle,
  },
  {
    name: 'dismissible',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.tag.apiDismissible,
  },
  {
    name: 'dismissLabel',
    type: 'string',
    defaultValue: "'关闭'",
    description: messages.value.controls.tag.apiDismissLabel,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.tag.apiDisabled,
  },
])

const interactionEventRows = computed<ApiRow[]>(() => [
  {
    name: '@update:selected',
    type: '(selected: boolean) => void',
    description: messages.value.controls.tag.apiUpdateSelected,
  },
  {
    name: '@select',
    type: '(selected: boolean, event: MouseEvent) => void',
    description: messages.value.controls.tag.apiSelect,
  },
  {
    name: '@dismiss',
    type: '(event: MouseEvent) => void',
    description: messages.value.controls.tag.apiDismiss,
  },
  {
    name: '#default',
    type: 'slot',
    description: messages.value.controls.tag.apiSlotDefault,
  },
  {
    name: '#aside',
    type: 'slot',
    description: messages.value.controls.tag.apiSlotAside,
  },
])

const groupPropRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'string | string[]',
    defaultValue: 'undefined',
    description: messages.value.controls.tag.apiGroupModelValue,
  },
  {
    name: 'multiple',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.tag.apiGroupMultiple,
  },
  {
    name: 'allowDeselect',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.tag.apiGroupAllowDeselect,
  },
  {
    name: 'variant',
    type: "'chips' | 'segmented'",
    defaultValue: "'chips'",
    description: messages.value.controls.tag.apiGroupVariant,
  },
  {
    name: 'appearance',
    type: "'filled' | 'outline' | 'brand'",
    defaultValue: 'undefined',
    description: messages.value.controls.tag.apiGroupAppearance,
  },
  {
    name: 'selectedStyle',
    type: "'filled' | 'tint-outline'",
    defaultValue: "'filled'",
    description: messages.value.controls.tag.apiGroupSelectedStyle,
  },
  {
    name: 'size / shape',
    type: "'extra-small' | 'small' | 'medium' / 'rounded' | 'circular'",
    defaultValue: "'medium' / 'rounded'",
    description: messages.value.controls.tag.apiGroupSizeShape,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.tag.apiGroupDisabled,
  },
  {
    name: 'ariaLabel',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.tag.apiGroupAriaLabel,
  },
])

const groupEventRows = computed<ApiRow[]>(() => [
  {
    name: '@update:modelValue',
    type: '(value: string | string[]) => void',
    description: messages.value.controls.tag.apiGroupUpdate,
  },
  {
    name: '@change',
    type: '(value: string | string[], event: Event) => void',
    description: messages.value.controls.tag.apiGroupChange,
  },
  {
    name: '#default',
    type: 'slot',
    description: messages.value.controls.tag.apiGroupSlotDefault,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Tag</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkTag / VfkInteractionTag / VfkTagGroup</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.tag.desc }}</p>
      </header>

      <section id="tag-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkInteractionTag
              v-if="variant === 'interaction'"
              v-model:selected="selected"
              :appearance="appearance"
              :size="size"
              :shape="shape"
              :selected-style="selectedStyle"
              :dismissible="dismissible"
              :disabled="disabled"
              @select="handlePlaygroundSelect"
              @dismiss="handlePlaygroundDismiss"
            >
              Fluent 2
              <template v-if="withAside" #aside>12</template>
            </VfkInteractionTag>
            <VfkTag
              v-else
              :appearance="appearance"
              :size="size"
              :shape="shape"
              :selected="selected"
              :selected-style="selectedStyle"
              :dismissible="dismissible"
              :disabled="disabled"
              @dismiss="handlePlaygroundDismiss"
            >
              Fluent 2
              <template v-if="withAside" #aside>12</template>
            </VfkTag>
          </template>

          <template #readout>
            <span>{{ messages.controls.tag.lastAction }}:</span>
            <code class="demo-inline-code">{{ lastAction || '—' }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="tag-variant">component</label>
              <select id="tag-variant" v-model="variant" class="demo-native-select">
                <option value="tag">{{ messages.controls.tag.variantTag }}</option>
                <option value="interaction">{{ messages.controls.tag.variantInteraction }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="tag-appearance">appearance</label>
              <select id="tag-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="tag-selected-style">selectedStyle</label>
              <select id="tag-selected-style" v-model="selectedStyle" class="demo-native-select">
                <option v-for="item in selectedStyles" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="tag-size">size</label>
              <select id="tag-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="tag-shape">shape</label>
              <select id="tag-shape" v-model="shape" class="demo-native-select">
                <option v-for="item in shapes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="selected" label="selected" />
              <VfkCheckbox v-model="withAside" label="#aside" />
              <VfkCheckbox v-model="dismissible" label="dismissible" />
              <VfkCheckbox v-model="disabled" label="disabled" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="tag-appearance" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.tag.secAppearance }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.tag.cardAppearanceTitle"
          :description="messages.controls.tag.cardAppearanceDesc"
          :code="appearancesCode"
          full
        >
          <div class="demo-stack">
            <div v-for="item in appearances" :key="item" class="demo-row">
              <code class="demo-inline-code demo-inline-code--center" style="min-width: 64px">{{ item }}</code>
              <VfkTag :appearance="item">Fluent 2</VfkTag>
              <VfkTag :appearance="item" selected>Fluent 2</VfkTag>
              <VfkTag :appearance="item" selected selected-style="tint-outline">Fluent 2</VfkTag>
              <VfkTag :appearance="item" dismissible>Fluent 2</VfkTag>
              <VfkInteractionTag :appearance="item">Fluent 2</VfkInteractionTag>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="tag-sizes-shapes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.tag.secSizesShapes }}</h2>
        </div>

        <div class="demo-stack">
          <DemoCard
            :title="messages.controls.tag.cardSizesTitle"
            :description="messages.controls.tag.cardSizesDesc"
            :code="sizesCode"
          >
            <div class="demo-stack" style="gap: 14px">
              <div
                v-for="item in sizes"
                :key="item"
                class="demo-row"
                style="align-items: center; gap: 12px"
              >
                <code class="demo-inline-code demo-inline-code--center" style="min-width: 96px">{{ item }}</code>
                <VfkTag :size="item">Fluent 2</VfkTag>
                <VfkTag :size="item" appearance="brand" dismissible>Vue 3</VfkTag>
                <VfkInteractionTag :size="item" selected>selected</VfkInteractionTag>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            :title="messages.controls.tag.cardShapesTitle"
            :description="messages.controls.tag.cardShapesDesc"
            :code="shapesCode"
          >
            <div class="demo-stack" style="gap: 14px">
              <div
                v-for="item in shapes"
                :key="item"
                class="demo-row"
                style="align-items: center; gap: 12px"
              >
                <code class="demo-inline-code demo-inline-code--center" style="min-width: 80px">{{ item }}</code>
                <VfkTag :shape="item">Fluent 2</VfkTag>
                <VfkTag :shape="item" dismissible>Fluent 2</VfkTag>
                <VfkInteractionTag :shape="item" selected>selected</VfkInteractionTag>
              </div>
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="tag-dismiss" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.tag.secDismiss }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.tag.cardDismissTitle"
          :description="messages.controls.tag.cardDismissDesc"
          :code="dismissCode"
          full
        >
          <div class="demo-stack">
            <div v-if="removableTags.length" class="demo-row">
              <VfkTag
                v-for="(tag, index) in removableTags"
                :key="tag"
                appearance="outline"
                dismissible
                :dismiss-label="`${messages.controls.tag.removeLabel} ${tag}`"
                @dismiss="removeTag(index)"
              >
                {{ tag }}
              </VfkTag>
            </div>
            <p v-else style="margin: 0; color: var(--colorNeutralForeground3)">
              {{ messages.controls.tag.emptyTags }}
            </p>
            <div>
              <VfkButton appearance="subtle" size="small" @click="resetTags">
                {{ messages.controls.tag.reset }}
              </VfkButton>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="tag-selection" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.tag.secSelection }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.tag.cardSelectionTitle"
          :description="messages.controls.tag.cardSelectionDesc"
          :code="selectionCode"
          full
        >
          <div class="demo-stack">
            <VfkTagGroup
              v-model="activeFilters"
              multiple
              appearance="outline"
              selected-style="tint-outline"
              :aria-label="messages.controls.tag.secSelection"
            >
              <VfkInteractionTag
                v-for="filter in filters"
                :key="filter.value"
                :value="filter.value"
              >
                {{ filter.label }}
                <template #aside>{{ filter.count }}</template>
              </VfkInteractionTag>
            </VfkTagGroup>
            <div class="demo-row">
              <span>{{ messages.controls.tag.activeFilters }}:</span>
              <code class="demo-inline-code">
                {{ activeFilters.length ? activeFilters.join(' / ') : messages.controls.tag.emptyFilters }}
              </code>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="tag-segmented" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.tag.secSegmented }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.tag.cardSegmentedTitle"
          :description="messages.controls.tag.cardSegmentedDesc"
          :code="segmentedCode"
          full
        >
          <div class="demo-stack">
            <div class="demo-row">
              <div class="demo-control-field">
                <label class="demo-control-field__label" for="seg-selected-style">selectedStyle</label>
                <select
                  id="seg-selected-style"
                  v-model="segmentedSelectedStyle"
                  class="demo-native-select"
                >
                  <option v-for="item in selectedStyles" :key="item" :value="item">{{ item }}</option>
                </select>
              </div>
            </div>

            <div>
              <VfkTagGroup
                v-model="rangeValue"
                variant="segmented"
                :selected-style="segmentedSelectedStyle"
                :aria-label="messages.controls.tag.secSegmented"
              >
                <VfkInteractionTag
                  v-for="opt in rangeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </VfkInteractionTag>
              </VfkTagGroup>
            </div>

            <div class="demo-row">
              <span>{{ messages.controls.tag.activeRange }}:</span>
              <code class="demo-inline-code">{{ rangeValue }}</code>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="tag-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkTag" :rows="tagPropRows" />
          <DemoApiTable
            :title="`VfkTag · ${messages.controls.eventsSlots}`"
            :rows="tagEventRows"
            :show-default="false"
          />
          <DemoApiTable title="VfkInteractionTag" :rows="interactionPropRows" />
          <DemoApiTable
            :title="`VfkInteractionTag · ${messages.controls.eventsSlots}`"
            :rows="interactionEventRows"
            :show-default="false"
          />
          <DemoApiTable title="VfkTagGroup" :rows="groupPropRows" />
          <DemoApiTable
            :title="`VfkTagGroup · ${messages.controls.eventsSlots}`"
            :rows="groupEventRows"
            :show-default="false"
          />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
