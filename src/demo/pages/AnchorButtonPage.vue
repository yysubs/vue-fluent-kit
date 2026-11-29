<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkAnchorButton,
  VfkCheckbox,
  type AnchorButtonTarget,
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
  { id: 'anchor-playground', label: messages.value.controls.playground },
  { id: 'anchor-appearances', label: messages.value.controls.button.secAppearances },
  { id: 'anchor-links', label: messages.value.controls.anchorButton.secLinks },
  { id: 'anchor-variants', label: messages.value.controls.anchorButton.secVariants },
  { id: 'anchor-api', label: 'API' },
])

/** 演示用链接地址，指向仓库首页 */
const DEMO_HREF = 'https://github.com/yysubs/vue-fluent-kit'
/** 下载演示用的数据地址；浏览器会忽略跨域链接上的 download 属性 */
const DOWNLOAD_HREF =
  'data:text/plain;charset=utf-8,Vue%20Fluent%20Kit%0Ahttps%3A%2F%2Fgithub.com%2Fyysubs%2Fvue-fluent-kit'

const appearance = ref<ButtonAppearance>('secondary')
const size = ref<ButtonSize>('medium')
const shape = ref<ButtonShape>('rounded')
const withIcon = ref(true)

type AnchorTarget = Extract<AnchorButtonTarget, '_self' | '_blank'>
const targetOptions: (AnchorTarget | 'default')[] = ['default', '_self', '_blank']
const target = ref<AnchorTarget | 'default'>('default')

const appearances: ButtonAppearance[] = ['secondary', 'primary', 'outline', 'subtle', 'transparent']
const sizes: ButtonSize[] = ['small', 'medium', 'large']
const shapes: ButtonShape[] = ['rounded', 'circular', 'square']

const clickCount = ref(0)

const targetValue = computed(() => (target.value === 'default' ? undefined : target.value))
const withRel = computed(() => targetValue.value === '_blank')

const playgroundCode = computed(() => {
  const attrs: string[] = [`href="${DEMO_HREF}"`]
  if (appearance.value !== 'secondary') attrs.push(`appearance="${appearance.value}"`)
  if (size.value !== 'medium') attrs.push(`size="${size.value}"`)
  if (shape.value !== 'rounded') attrs.push(`shape="${shape.value}"`)
  if (targetValue.value) attrs.push(`target="${targetValue.value}"`)
  if (withRel.value) attrs.push('rel="noopener noreferrer"')
  const openTag = `<VfkAnchorButton ${attrs.join(' ')}>`
  if (!withIcon.value) {
    return `${openTag}${messages.value.controls.anchorButton.sampleLabel}</VfkAnchorButton>`
  }
  return `${openTag}\n  <template #start><ArrowRightIcon /></template>\n  ${messages.value.controls.anchorButton.sampleLabel}\n</VfkAnchorButton>`
})

const appearancesCode = `<VfkAnchorButton href="/docs" appearance="secondary">Secondary</VfkAnchorButton>
<VfkAnchorButton href="/docs" appearance="primary">Primary</VfkAnchorButton>
<VfkAnchorButton href="/docs" appearance="outline">Outline</VfkAnchorButton>
<VfkAnchorButton href="/docs" appearance="subtle">Subtle</VfkAnchorButton>
<VfkAnchorButton href="/docs" appearance="transparent">Transparent</VfkAnchorButton>`

const linksCode = computed(() => `<VfkAnchorButton href="/docs" target="_self">${messages.value.controls.anchorButton.sameTabLabel}</VfkAnchorButton>
<VfkAnchorButton href="/docs" target="_blank" rel="noopener noreferrer">${messages.value.controls.anchorButton.newTabLabel}</VfkAnchorButton>
<VfkAnchorButton :href="downloadHref" download="README.md">${messages.value.controls.anchorButton.downloadLabel}</VfkAnchorButton>`)

const variantsCode = `<VfkAnchorButton href="/docs" size="small">Small</VfkAnchorButton>
<VfkAnchorButton href="/docs" size="medium">Medium</VfkAnchorButton>
<VfkAnchorButton href="/docs" size="large">Large</VfkAnchorButton>
<VfkAnchorButton href="/docs" shape="circular" aria-label="GitHub">
  <template #start><GitHubIcon /></template>
</VfkAnchorButton>
<VfkAnchorButton href="/docs" shape="square">Square</VfkAnchorButton>`

const iconCode = `<VfkAnchorButton href="/docs" aria-label="GitHub">
  <template #start><GitHubIcon /></template>
</VfkAnchorButton>
<VfkAnchorButton href="/docs" appearance="subtle" aria-label="GitHub">
  <template #end><ArrowRightIcon /></template>
</VfkAnchorButton>`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'href',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.anchorButton.apiHref,
  },
  {
    name: 'target',
    type: "'_self' | '_blank' | '_parent' | '_top'",
    defaultValue: 'undefined',
    description: messages.value.controls.anchorButton.apiTarget,
  },
  {
    name: 'rel / download / hreflang / type / ping / referrerpolicy',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.anchorButton.apiAnchorAttrs,
  },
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
    name: 'iconOnly',
    type: 'boolean',
    defaultValue: 'auto',
    description: messages.value.controls.anchorButton.apiIconOnly,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@click',
    type: '(event: MouseEvent) => void',
    description: messages.value.controls.button.apiClick,
  },
  {
    name: '#default / #start / #end',
    type: 'slot',
    description: messages.value.controls.anchorButton.apiSlots,
  },
  {
    name: 'disabled',
    type: 'unsupported',
    defaultValue: '-',
    description: messages.value.controls.anchorButton.apiNoDisabled,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">AnchorButton</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkAnchorButton</span>
            <span class="demo-tag">&lt;fluent-anchor-button&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.anchorButton.desc }}</p>
      </header>

      <section id="anchor-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkAnchorButton
              :href="DEMO_HREF"
              :target="targetValue"
              :rel="withRel ? 'noopener noreferrer' : undefined"
              :appearance="appearance"
              :size="size"
              :shape="shape"
              @click="clickCount++"
            >
              <template v-if="withIcon" #start><DemoIcons name="arrow-right" :size="15" /></template>
              {{ messages.controls.anchorButton.sampleLabel }}
            </VfkAnchorButton>
          </template>

          <template #readout>
            <span>{{ messages.controls.anchorButton.clickCountLabel }}:</span>
            <code class="demo-inline-code">{{ clickCount }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="ab-appearance">appearance</label>
              <select id="ab-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="ab-size">size</label>
              <select id="ab-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="ab-shape">shape</label>
              <select id="ab-shape" v-model="shape" class="demo-native-select">
                <option v-for="item in shapes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="ab-target">target</label>
              <select id="ab-target" v-model="target" class="demo-native-select">
                <option v-for="item in targetOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="withIcon" label="#start" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="anchor-appearances" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.button.secAppearances }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.button.cardAppearancesTitle"
          :description="messages.controls.button.cardAppearancesDesc"
          :code="appearancesCode"
        >
          <div class="demo-row">
            <VfkAnchorButton
              v-for="item in appearances"
              :key="item"
              :href="DEMO_HREF"
              :appearance="item"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ item }}
            </VfkAnchorButton>
          </div>
        </DemoCard>
      </section>

      <section id="anchor-links" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.anchorButton.secLinks }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.anchorButton.cardLinksTitle"
          :description="messages.controls.anchorButton.cardLinksDesc"
          :code="linksCode"
        >
          <div class="demo-row">
            <VfkAnchorButton :href="DEMO_HREF" target="_self">
              {{ messages.controls.anchorButton.sameTabLabel }}
            </VfkAnchorButton>
            <VfkAnchorButton :href="DEMO_HREF" target="_blank" rel="noopener noreferrer">
              <template #end><DemoIcons name="arrow-right" :size="15" /></template>
              {{ messages.controls.anchorButton.newTabLabel }}
            </VfkAnchorButton>
            <VfkAnchorButton :href="DOWNLOAD_HREF" download="README.md">
              {{ messages.controls.anchorButton.downloadLabel }}
            </VfkAnchorButton>
          </div>
        </DemoCard>
      </section>

      <section id="anchor-variants" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.anchorButton.secVariants }}</h2>
        </div>

        <div class="demo-stack">
          <DemoCard :title="messages.controls.anchorButton.cardVariantsTitle" :code="variantsCode">
            <div class="demo-row">
              <VfkAnchorButton v-for="item in sizes" :key="item" :href="DEMO_HREF" :size="item" target="_blank" rel="noopener noreferrer">
                {{ item }}
              </VfkAnchorButton>
              <VfkAnchorButton :href="DEMO_HREF" shape="circular" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <template #start><DemoIcons name="github" :size="15" /></template>
              </VfkAnchorButton>
              <VfkAnchorButton :href="DEMO_HREF" shape="square" target="_blank" rel="noopener noreferrer">
                {{ messages.controls.anchorButton.sampleLabel }}
              </VfkAnchorButton>
            </div>
          </DemoCard>

          <DemoCard :title="messages.controls.anchorButton.cardIconTitle" :code="iconCode">
            <div class="demo-row">
              <VfkAnchorButton :href="DEMO_HREF" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <template #start><DemoIcons name="github" :size="15" /></template>
              </VfkAnchorButton>
              <VfkAnchorButton :href="DEMO_HREF" appearance="subtle" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <template #end><DemoIcons name="arrow-right" :size="15" /></template>
              </VfkAnchorButton>
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="anchor-api" class="demo-section">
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
