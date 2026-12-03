<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkInteractionTag,
  VfkTag,
  type TagAppearance,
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
  { id: 'tag-api', label: 'API' },
])

type TagVariant = 'tag' | 'interaction'

const appearances: TagAppearance[] = ['filled', 'outline', 'brand']
const sizes: TagSize[] = ['extra-small', 'small', 'medium']
const shapes: TagShape[] = ['rounded', 'circular']

const variant = ref<TagVariant>('interaction')
const appearance = ref<TagAppearance>('filled')
const size = ref<TagSize>('medium')
const shape = ref<TagShape>('rounded')
const selected = ref(false)
const dismissible = ref(true)
const disabled = ref(false)
const lastAction = ref('')

const removableTags = ref(['JavaScript', 'TypeScript', 'Vue 3', 'Fluent 2'])
const defaultTags = ['JavaScript', 'TypeScript', 'Vue 3', 'Fluent 2']

const filters = ['Fluent 2', 'Vue 3', 'Accessibility', 'Design Tokens']
const activeFilters = ref<string[]>(['Vue 3'])

const playgroundCode = computed(() => {
  const attrs = [`appearance="${appearance.value}"`, `size="${size.value}"`, `shape="${shape.value}"`]
  if (dismissible.value) attrs.push('dismissible')
  if (disabled.value) attrs.push('disabled')
  if (variant.value === 'interaction') {
    attrs.unshift('v-model:selected="selected"')
    return `<VfkInteractionTag ${attrs.join(' ')}>Fluent 2</VfkInteractionTag>`
  }
  if (selected.value) attrs.push('selected')
  return `<VfkTag ${attrs.join(' ')}>Fluent 2</VfkTag>`
})

const appearancesCode = `<VfkTag v-for="item in ['filled', 'outline', 'brand']" :key="item" :appearance="item">Fluent 2</VfkTag>

<VfkTag appearance="brand" selected>Fluent 2</VfkTag>
<VfkTag appearance="outline" dismissible>Vue 3</VfkTag>`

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

const selectionCode = `<VfkInteractionTag
  v-for="filter in filters"
  :key="filter"
  :selected="activeFilters.includes(filter)"
  dismissible
  @select="toggleFilter(filter, $event)"
  @dismiss="removeFilter(filter)"
>
  {{ filter }}
</VfkInteractionTag>`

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

function toggleFilter(filter: string, next: boolean) {
  if (next) {
    if (!activeFilters.value.includes(filter)) activeFilters.value.push(filter)
    return
  }
  activeFilters.value = activeFilters.value.filter((item) => item !== filter)
}

function removeFilter(filter: string) {
  activeFilters.value = activeFilters.value.filter((item) => item !== filter)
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
])

const interactionPropRows = computed<ApiRow[]>(() => [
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
            <span class="demo-tag demo-tag--brand">VfkTag / VfkInteractionTag</span>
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
              :dismissible="dismissible"
              :disabled="disabled"
              @select="handlePlaygroundSelect"
              @dismiss="handlePlaygroundDismiss"
            >
              Fluent 2
            </VfkInteractionTag>
            <VfkTag
              v-else
              :appearance="appearance"
              :size="size"
              :shape="shape"
              :selected="selected"
              :dismissible="dismissible"
              :disabled="disabled"
              @dismiss="handlePlaygroundDismiss"
            >
              Fluent 2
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
              <code class="demo-inline-code" style="min-width: 64px">{{ item }}</code>
              <VfkTag :appearance="item">Fluent 2</VfkTag>
              <VfkTag :appearance="item" selected>Fluent 2</VfkTag>
              <VfkTag :appearance="item" dismissible>Fluent 2</VfkTag>
              <VfkInteractionTag :appearance="item" dismissible>Fluent 2</VfkInteractionTag>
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
                <code class="demo-inline-code" style="min-width: 96px">{{ item }}</code>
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
                <code class="demo-inline-code" style="min-width: 80px">{{ item }}</code>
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
            <div class="demo-row">
              <VfkInteractionTag
                v-for="filter in filters"
                :key="filter"
                :selected="activeFilters.includes(filter)"
                dismissible
                :dismiss-label="`${messages.controls.tag.removeLabel} ${filter}`"
                @select="toggleFilter(filter, $event)"
                @dismiss="removeFilter(filter)"
              >
                {{ filter }}
              </VfkInteractionTag>
            </div>
            <div class="demo-row">
              <span>{{ messages.controls.tag.activeFilters }}:</span>
              <code class="demo-inline-code">
                {{ activeFilters.length ? activeFilters.join(' / ') : messages.controls.tag.emptyFilters }}
              </code>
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
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
