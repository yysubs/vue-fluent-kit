<script setup lang="ts">
import { computed, ref, type StyleValue } from 'vue'
import { VfkCheckbox, VfkImage, type ImageFit, type ImageShape } from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'
import { demoLandscapeSrc, demoPortraitSrc } from '../sample-images'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'image-playground', label: messages.value.controls.playground },
  { id: 'image-fit', label: messages.value.controls.image.secFit },
  { id: 'image-shape', label: messages.value.controls.image.secShape },
  { id: 'image-decorations', label: messages.value.controls.image.secDecorations },
  { id: 'image-api', label: 'API' },
])

type PlaygroundFit = ImageFit | 'default'
type PlaygroundShape = ImageShape | 'default'

const fit = ref<PlaygroundFit>('cover')
const shape = ref<PlaygroundShape>('rounded')
const block = ref(false)
const bordered = ref(false)
const shadow = ref(false)

const fitOptions: PlaygroundFit[] = ['default', 'none', 'center', 'contain', 'cover']
const shapeOptions: PlaygroundShape[] = ['default', 'circular', 'rounded', 'square']
const fitExamples: ImageFit[] = ['none', 'center', 'contain', 'cover']
const shapeExamples: ImageShape[] = ['circular', 'rounded', 'square']

const fitValue = computed(() => (fit.value === 'default' ? undefined : fit.value))
const shapeValue = computed(() => (shape.value === 'default' ? undefined : shape.value))

/** block 时撑满舞台，否则固定 240×140 的框 */
const playgroundStyle = computed<StyleValue>(() =>
  block.value ? { width: '100%' } : { width: '240px', height: '140px' },
)

const playgroundCode = computed(() => {
  const attrs: string[] = []
  if (fitValue.value) attrs.push(`fit="${fitValue.value}"`)
  if (shapeValue.value) attrs.push(`shape="${shapeValue.value}"`)
  if (block.value) attrs.push('block')
  if (bordered.value) attrs.push('bordered')
  if (shadow.value) attrs.push('shadow')
  attrs.push(`style="${block.value ? 'width: 100%' : 'width: 240px; height: 140px'}"`)
  const attrText = attrs.length > 0 ? ` ${attrs.join(' ')}` : ''
  return `<VfkImage${attrText}>
  <img src="{landscape}" alt="${messages.value.controls.image.altLandscape}" />
</VfkImage>`
})

const fitCode = `<div class="demo-row">
  <VfkImage fit="none" style="width: 160px; height: 120px"><img src="{landscape}" alt="..." /></VfkImage>
  <VfkImage fit="center" style="width: 160px; height: 120px"><img src="{landscape}" alt="..." /></VfkImage>
  <VfkImage fit="contain" style="width: 160px; height: 120px"><img src="{landscape}" alt="..." /></VfkImage>
  <VfkImage fit="cover" style="width: 160px; height: 120px"><img src="{landscape}" alt="..." /></VfkImage>
</div>`

const shapeCode = `<VfkImage fit="cover" shape="circular" style="width: 96px; height: 96px"><img src="{portrait}" alt="..." /></VfkImage>
<VfkImage fit="cover" shape="rounded" style="width: 96px; height: 96px"><img src="{portrait}" alt="..." /></VfkImage>
<VfkImage fit="cover" shape="square" style="width: 96px; height: 96px"><img src="{portrait}" alt="..." /></VfkImage>`

const decorationsCode = `<VfkImage block style="max-width: 360px"><img src="{landscape}" alt="..." /></VfkImage>
<VfkImage bordered style="width: 160px; height: 120px"><img src="{landscape}" alt="..." /></VfkImage>
<VfkImage shadow shape="rounded" style="width: 160px; height: 120px"><img src="{landscape}" alt="..." /></VfkImage>`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'fit',
    type: "'none' | 'center' | 'contain' | 'cover'",
    defaultValue: 'undefined',
    description: messages.value.controls.image.apiFit,
  },
  {
    name: 'shape',
    type: "'circular' | 'rounded' | 'square'",
    defaultValue: "'square'",
    description: messages.value.controls.image.apiShape,
  },
  {
    name: 'block',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.image.apiBlock,
  },
  {
    name: 'bordered',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.image.apiBordered,
  },
  {
    name: 'shadow',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.image.apiShadow,
  },
  {
    name: 'default',
    type: 'slot',
    description: messages.value.controls.image.apiSlotDefault,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Image</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkImage</span>
            <span class="demo-tag">&lt;fluent-image&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.image.desc }}</p>
      </header>

      <section id="image-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div style="width: 100%; max-width: 360px">
              <VfkImage
                :fit="fitValue"
                :shape="shapeValue"
                :block="block"
                :bordered="bordered"
                :shadow="shadow"
                :style="playgroundStyle"
              >
                <img :src="demoLandscapeSrc" :alt="messages.controls.image.altLandscape" />
              </VfkImage>
            </div>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="image-fit">fit</label>
              <select id="image-fit" v-model="fit" class="demo-native-select">
                <option v-for="item in fitOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="image-shape">shape</label>
              <select id="image-shape" v-model="shape" class="demo-native-select">
                <option v-for="item in shapeOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="block" label="block" />
              <VfkCheckbox v-model="bordered" label="bordered" />
              <VfkCheckbox v-model="shadow" label="shadow" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="image-fit" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.image.secFit }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.image.cardFitTitle"
          :description="messages.controls.image.cardFitDesc"
          :code="fitCode"
        >
          <div class="demo-row" style="align-items: flex-start; gap: var(--spacingHorizontalL)">
            <div v-for="item in fitExamples" :key="item" class="demo-field">
              <span class="demo-field__label">{{ item }}</span>
              <VfkImage :fit="item" class="demo-image-frame">
                <img :src="demoLandscapeSrc" :alt="messages.controls.image.altLandscape" />
              </VfkImage>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="image-shape" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.image.secShape }}</h2>
        </div>

        <DemoCard :title="messages.controls.image.cardShapeTitle" :code="shapeCode">
          <div class="demo-row" style="align-items: flex-start; gap: var(--spacingHorizontalL)">
            <div v-for="item in shapeExamples" :key="item" class="demo-field demo-field--center">
              <span class="demo-field__label">{{ item }}</span>
              <VfkImage fit="cover" :shape="item" class="demo-image-tile">
                <img :src="demoPortraitSrc" :alt="messages.controls.image.altPortrait" />
              </VfkImage>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="image-decorations" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.image.secDecorations }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.image.cardDecorationsTitle"
          :description="messages.controls.image.cardDecorationsDesc"
          :code="decorationsCode"
        >
          <div class="demo-stack">
            <div class="demo-field">
              <span class="demo-field__label">block</span>
              <VfkImage block class="demo-image-block">
                <img :src="demoLandscapeSrc" :alt="messages.controls.image.altLandscape" />
              </VfkImage>
            </div>
            <div class="demo-row" style="align-items: flex-start; gap: var(--spacingHorizontalL)">
              <div class="demo-field">
                <span class="demo-field__label">bordered</span>
                <VfkImage fit="cover" bordered class="demo-image-frame">
                  <img :src="demoLandscapeSrc" :alt="messages.controls.image.altLandscape" />
                </VfkImage>
              </div>
              <div class="demo-field">
                <span class="demo-field__label">shadow</span>
                <VfkImage fit="cover" shadow shape="rounded" class="demo-image-frame">
                  <img :src="demoLandscapeSrc" :alt="messages.controls.image.altLandscape" />
                </VfkImage>
              </div>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="image-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props / Slots" :rows="propRows" />
          <p class="demo-card__desc">{{ messages.controls.image.apiLayout }}</p>
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
