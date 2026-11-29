<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkBadge,
  VfkButton,
  VfkCheckbox,
  VfkCounterBadge,
  type CounterBadgeAppearance,
  type CounterBadgeColor,
  type CounterBadgeSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'counter-playground', label: messages.value.controls.playground },
  { id: 'counter-overflow', label: messages.value.controls.counterBadge.secOverflow },
  { id: 'counter-appearances', label: messages.value.controls.counterBadge.secAppearances },
  { id: 'counter-api', label: 'API' },
])

const count = ref(42)
const overflowCount = ref(99)
const showZero = ref(false)
const dot = ref(false)
const appearance = ref<CounterBadgeAppearance>('filled')
const color = ref<CounterBadgeColor>('brand')
const size = ref<CounterBadgeSize>('medium')

const countOptions = [0, 5, 42, 99, 150, 1000]
const appearances: CounterBadgeAppearance[] = ['filled', 'tint', 'outline', 'ghost']
const colors: CounterBadgeColor[] = ['brand', 'danger', 'important', 'informative', 'success', 'warning']
const sizes: CounterBadgeSize[] = ['small', 'medium', 'large', 'extra-large']

const playgroundCode = computed(() => {
  const attrs = [`count="${count.value}"`]
  if (overflowCount.value !== 99) attrs.push(`overflow-count="${overflowCount.value}"`)
  if (showZero.value) attrs.push('show-zero')
  if (dot.value) attrs.push('dot')
  if (appearance.value !== 'filled') attrs.push(`appearance="${appearance.value}"`)
  if (color.value !== 'brand') attrs.push(`color="${color.value}"`)
  if (size.value !== 'medium') attrs.push(`size="${size.value}"`)
  return `<VfkCounterBadge ${attrs.join(' ')} />`
})

const overflowCode = `<VfkCounterBadge :count="0" show-zero />
<VfkCounterBadge :count="5" />
<VfkCounterBadge :count="150" :overflow-count="99" />
<VfkCounterBadge :count="3" dot />
<VfkCounterBadge :count="0" />`

const appearancesCode = computed(
  () => `<VfkCounterBadge v-for="a in ['filled', 'tint', 'outline', 'ghost']" :key="a" :count="12" :appearance="a" />

<VfkCounterBadge v-for="c in ['brand', 'danger', 'important', 'informative', 'success', 'warning']" :key="c" :count="12" :color="c" />

<VfkCounterBadge v-for="s in ['small', 'medium', 'large', 'extra-large']" :key="s" :count="12" :size="s" />

<VfkBadge>
  通知
  <template #end><VfkCounterBadge :count="unread" /></template>
</VfkBadge>`,
)

const unread = ref(7)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'count',
    type: 'number',
    defaultValue: '0',
    description: messages.value.controls.counterBadge.apiCount,
  },
  {
    name: 'overflowCount',
    type: 'number',
    defaultValue: '99',
    description: messages.value.controls.counterBadge.apiOverflowCount,
  },
  {
    name: 'showZero',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.counterBadge.apiShowZero,
  },
  {
    name: 'dot',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.counterBadge.apiDot,
  },
  {
    name: 'appearance',
    type: "'filled' | 'tint' | 'outline' | 'ghost'",
    defaultValue: "'filled'",
    description: messages.value.controls.counterBadge.apiAppearance,
  },
  {
    name: 'color',
    type: "'brand' | 'danger' | 'important' | 'informative' | 'severe' | 'subtle' | 'success' | 'warning'",
    defaultValue: "'brand'",
    description: messages.value.controls.counterBadge.apiColor,
  },
  {
    name: 'size',
    type: "'tiny' | 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large'",
    defaultValue: "'medium'",
    description: messages.value.controls.counterBadge.apiSize,
  },
  {
    name: 'shape',
    type: "'circular' | 'rounded' | 'square'",
    defaultValue: "'circular'",
    description: messages.value.controls.counterBadge.apiShape,
  },
])

const slotRows = computed<ApiRow[]>(() => [
  {
    name: '#start / #end',
    type: 'slot',
    description: messages.value.controls.counterBadge.apiSlots,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">CounterBadge</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkCounterBadge</span>
            <span class="demo-tag">&lt;fluent-counter-badge&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.counterBadge.desc }}</p>
      </header>

      <section id="counter-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div class="demo-row">
              <VfkCounterBadge
                :count="count"
                :overflow-count="overflowCount"
                :show-zero="showZero"
                :dot="dot"
                :appearance="appearance"
                :color="color"
                :size="size"
              />
            </div>
          </template>

          <template #readout>
            <span>count:</span>
            <code class="demo-inline-code">{{ count }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="counter-count">count</label>
              <select id="counter-count" v-model.number="count" class="demo-native-select">
                <option v-for="item in countOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="counter-overflow-control">overflowCount</label>
              <select id="counter-overflow-control" v-model.number="overflowCount" class="demo-native-select">
                <option :value="9">9</option>
                <option :value="99">99</option>
                <option :value="999">999</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="counter-appearance">appearance</label>
              <select id="counter-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="counter-color">color</label>
              <select id="counter-color" v-model="color" class="demo-native-select">
                <option v-for="item in colors" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="counter-size">size</label>
              <select id="counter-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="showZero" label="showZero" />
              <VfkCheckbox v-model="dot" label="dot" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="counter-overflow" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.counterBadge.secOverflow }}</h2>
        </div>

        <DemoCard :title="messages.controls.counterBadge.secOverflow" :code="overflowCode" full>
          <div class="demo-row">
            <VfkCounterBadge :count="0" show-zero />
            <VfkCounterBadge :count="5" />
            <VfkCounterBadge :count="150" :overflow-count="99" />
            <VfkCounterBadge :count="3" dot />
            <VfkCounterBadge :count="0" />
          </div>
        </DemoCard>
      </section>

      <section id="counter-appearances" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.counterBadge.secAppearances }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.counterBadge.secAppearances"
          :code="appearancesCode"
          full
        >
          <div class="demo-stack">
            <div class="demo-row">
              <VfkCounterBadge
                v-for="item in appearances"
                :key="item"
                :count="12"
                :appearance="item"
                :color="item === 'ghost' ? 'informative' : item === 'outline' ? 'danger' : item === 'tint' ? 'success' : 'brand'"
              />
              <span class="demo-inline-code">appearance</span>
            </div>
            <div class="demo-row">
              <VfkCounterBadge v-for="item in colors" :key="item" :count="12" :color="item" />
              <span class="demo-inline-code">color</span>
            </div>
            <div class="demo-row">
              <VfkCounterBadge v-for="item in sizes" :key="item" :count="12" :size="item" />
              <span class="demo-inline-code">size</span>
            </div>
            <div class="demo-row">
              <VfkBadge>
                通知
                <template #end><VfkCounterBadge :count="unread" /></template>
              </VfkBadge>
              <VfkButton appearance="subtle" size="small" @click="unread += 1">
                +1
              </VfkButton>
              <span class="demo-inline-code">套在 VfkBadge 的 end 插槽里</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="counter-api" class="demo-section">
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
