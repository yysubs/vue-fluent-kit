<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkCheckbox,
  VfkDivider,
  type DividerAlignContent,
  type DividerAppearance,
  type DividerOrientation,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'divider-playground', label: messages.value.controls.playground },
  { id: 'divider-horizontal', label: messages.value.controls.divider.secHorizontal },
  { id: 'divider-vertical', label: messages.value.controls.divider.secVertical },
  { id: 'divider-api', label: 'API' },
])

const orientation = ref<DividerOrientation>('horizontal')
const alignContent = ref<DividerAlignContent>('center')
const appearance = ref<DividerAppearance | 'none'>('none')
const inset = ref(false)
const withContent = ref(true)

const orientationOptions: DividerOrientation[] = ['horizontal', 'vertical']
const alignOptions: DividerAlignContent[] = ['center', 'start', 'end']
const appearanceOptions: DividerAppearance[] = ['strong', 'brand', 'subtle']
const appearanceItems: { value: DividerAppearance | 'none'; label: string }[] = [
  { value: 'none', label: 'default' },
  { value: 'strong', label: 'strong' },
  { value: 'brand', label: 'brand' },
  { value: 'subtle', label: 'subtle' },
]

const playgroundCode = computed(() => {
  const t = messages.value.controls.divider
  const attrs: string[] = []
  if (orientation.value !== 'horizontal') attrs.push(`orientation="${orientation.value}"`)
  if (alignContent.value !== 'center') attrs.push(`align-content="${alignContent.value}"`)
  if (appearance.value !== 'none') attrs.push(`appearance="${appearance.value}"`)
  if (inset.value) attrs.push('inset')
  const attrText = attrs.length > 0 ? ` ${attrs.join(' ')}` : ''
  return withContent.value
    ? `<VfkDivider${attrText}>${t.textStep}</VfkDivider>`
    : `<VfkDivider${attrText} />`
})

const appearanceCode = computed(() => {
  const t = messages.value.controls.divider
  return `<VfkDivider>${t.textOr}</VfkDivider>
<VfkDivider appearance="strong">${t.textOr}</VfkDivider>
<VfkDivider appearance="brand">${t.textOr}</VfkDivider>
<VfkDivider appearance="subtle">${t.textOr}</VfkDivider>`
})

const contentCode = computed(() => {
  const t = messages.value.controls.divider
  return `<VfkDivider align-content="start">${t.textToday}</VfkDivider>
<VfkDivider align-content="end">${t.textToday}</VfkDivider>
<VfkDivider inset>${t.textStep}</VfkDivider>
<VfkDivider inset />`
})

const verticalCode = computed(() => {
  const t = messages.value.controls.divider
  return `<div class="demo-divider-mail">
  <span>${t.mailInbox}</span>
  <VfkDivider orientation="vertical" />
  <span>${t.mailStarred}</span>
  <VfkDivider orientation="vertical" />
  <span>${t.mailSent}</span>
</div>`
})

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    defaultValue: "'horizontal'",
    description: messages.value.controls.divider.apiOrientation,
  },
  {
    name: 'alignContent',
    type: "'center' | 'start' | 'end'",
    defaultValue: "'center'",
    description: messages.value.controls.divider.apiAlignContent,
  },
  {
    name: 'appearance',
    type: "'strong' | 'brand' | 'subtle'",
    defaultValue: 'undefined',
    description: messages.value.controls.divider.apiAppearance,
  },
  {
    name: 'inset',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.divider.apiInset,
  },
  {
    name: 'role',
    type: "'separator' | 'presentation'",
    defaultValue: "'separator'",
    description: messages.value.controls.divider.apiRole,
  },
  {
    name: 'default',
    type: 'slot',
    description: messages.value.controls.divider.apiSlotDefault,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Divider</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkDivider</span>
            <span class="demo-tag">&lt;fluent-divider&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.divider.desc }}</p>
      </header>

      <section id="divider-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div
              class="demo-divider-stage"
              :class="{ 'demo-divider-stage--vertical': orientation === 'vertical' }"
            >
              <VfkDivider
                :orientation="orientation"
                :align-content="alignContent"
                :appearance="appearance === 'none' ? undefined : appearance"
                :inset="inset"
              >
                <template v-if="withContent">{{ messages.controls.divider.textStep }}</template>
              </VfkDivider>
            </div>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="divider-orientation">orientation</label>
              <select id="divider-orientation" v-model="orientation" class="demo-native-select">
                <option v-for="item in orientationOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="divider-align">alignContent</label>
              <select id="divider-align" v-model="alignContent" class="demo-native-select">
                <option v-for="item in alignOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="divider-appearance">appearance</label>
              <select id="divider-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearanceItems" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="inset" label="inset" />
              <VfkCheckbox v-model="withContent" :label="messages.controls.divider.apiSlotDefault" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="divider-horizontal" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.divider.secHorizontal }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard
            :title="messages.controls.divider.cardAppearanceTitle"
            :description="messages.controls.divider.cardAppearanceDesc"
            :code="appearanceCode"
          >
            <div class="demo-stack">
              <VfkDivider>{{ messages.controls.divider.textOr }}</VfkDivider>
              <VfkDivider appearance="strong">{{ messages.controls.divider.textOr }}</VfkDivider>
              <VfkDivider appearance="brand">{{ messages.controls.divider.textOr }}</VfkDivider>
              <VfkDivider appearance="subtle">{{ messages.controls.divider.textOr }}</VfkDivider>
            </div>
          </DemoCard>

          <DemoCard :title="messages.controls.divider.cardContentTitle" :code="contentCode">
            <div class="demo-stack">
              <VfkDivider align-content="start">{{ messages.controls.divider.textToday }}</VfkDivider>
              <VfkDivider align-content="end">{{ messages.controls.divider.textToday }}</VfkDivider>
              <VfkDivider inset>{{ messages.controls.divider.textStep }}</VfkDivider>
              <VfkDivider inset />
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="divider-vertical" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.divider.secVertical }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.divider.cardVerticalTitle"
          :description="messages.controls.divider.cardVerticalDesc"
          :code="verticalCode"
          full
        >
          <div class="demo-divider-mail">
            <span>{{ messages.controls.divider.mailInbox }}</span>
            <VfkDivider orientation="vertical" />
            <span>{{ messages.controls.divider.mailStarred }}</span>
            <VfkDivider orientation="vertical" />
            <span>{{ messages.controls.divider.mailSent }}</span>
          </div>
        </DemoCard>
      </section>

      <section id="divider-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props / Slots" :rows="propRows" />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
