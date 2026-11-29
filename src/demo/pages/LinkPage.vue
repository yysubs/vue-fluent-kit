<script setup lang="ts">
import { computed, ref } from 'vue'
import { VfkCheckbox, VfkLink, type LinkAppearance, type LinkTarget } from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoIcons from '../components/DemoIcons.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'link-playground', label: messages.value.controls.playground },
  { id: 'link-appearance', label: messages.value.controls.link.secAppearance },
  { id: 'link-inline', label: messages.value.controls.link.secInline },
  { id: 'link-api', label: 'API' },
])

const appearance = ref<LinkAppearance | 'default'>('default')
const inline = ref(false)
const target = ref<LinkTarget>('_self')

const targets: LinkTarget[] = ['_self', '_blank', '_parent', '_top']

const playgroundCode = computed(() => {
  const attrs = ['href="https://example.com"']
  if (appearance.value !== 'default') attrs.push(`appearance="${appearance.value}"`)
  if (inline.value) attrs.push('inline')
  if (target.value !== '_self') attrs.push(`target="${target.value}"`)
  return `<VfkLink ${attrs.join(' ')}>${messages.value.controls.link.sampleText}</VfkLink>`
})

const appearanceCode = computed(
  () => `<VfkLink href="https://example.com">${messages.value.controls.link.sampleText}</VfkLink>
<VfkLink href="https://example.com" appearance="subtle">${messages.value.controls.link.sampleText}（subtle）</VfkLink>
<VfkLink href="https://github.com/yysubs/vue-fluent-kit" target="_blank" rel="noopener noreferrer">
  <template #start><DemoIcons name="github" :size="14" /></template>
  GitHub
</VfkLink>
<VfkLink href="https://example.com" target="_blank" rel="noopener noreferrer">
  ${messages.value.controls.link.externalText}
  <template #end><DemoIcons name="arrow-right" :size="14" /></template>
</VfkLink>`,
)

const inlineCode = computed(
  () => `<p>
  ${messages.value.controls.link.inlinePrefix}
  <VfkLink href="https://example.com" inline>${messages.value.controls.link.inlineLinkText}</VfkLink>
  ${messages.value.controls.link.inlineMiddle}
  <VfkLink href="https://example.com" inline appearance="subtle">${messages.value.controls.link.inlineSubtleText}</VfkLink>
  ${messages.value.controls.link.inlineSuffix}
</p>`,
)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'href',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.link.apiHref,
  },
  {
    name: 'target',
    type: "'_self' | '_blank' | '_parent' | '_top'",
    defaultValue: 'undefined',
    description: messages.value.controls.link.apiTarget,
  },
  {
    name: 'appearance',
    type: "'subtle'",
    defaultValue: 'undefined',
    description: messages.value.controls.link.apiAppearance,
  },
  {
    name: 'inline',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.link.apiInline,
  },
  {
    name: 'rel / download / hreflang / type / ping / referrerpolicy',
    type: messages.value.controls.link.apiNativeType,
    defaultValue: '—',
    description: messages.value.controls.link.apiNativeDesc,
  },
])

const slotRows = computed<ApiRow[]>(() => [
  {
    name: '#default / #start / #end',
    type: 'slot',
    description: messages.value.controls.link.apiSlots,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Link</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkLink</span>
            <span class="demo-tag">&lt;fluent-link&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.link.desc }}</p>
      </header>

      <section id="link-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkLink
              href="https://example.com"
              :appearance="appearance === 'default' ? undefined : appearance"
              :inline="inline"
              :target="target"
            >
              {{ messages.controls.link.sampleText }}
            </VfkLink>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="link-appearance-control">appearance</label>
              <select id="link-appearance-control" v-model="appearance" class="demo-native-select">
                <option value="default">default</option>
                <option value="subtle">subtle</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="link-target">target</label>
              <select id="link-target" v-model="target" class="demo-native-select">
                <option v-for="item in targets" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="inline" label="inline" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="link-appearance" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.link.secAppearance }}</h2>
        </div>

        <DemoCard :title="messages.controls.link.secAppearance" :code="appearanceCode" full>
          <div class="demo-stack">
            <div class="demo-row">
              <VfkLink href="https://example.com">{{ messages.controls.link.sampleText }}</VfkLink>
              <VfkLink href="https://example.com" appearance="subtle">
                {{ messages.controls.link.sampleText }}（subtle）
              </VfkLink>
            </div>
            <div class="demo-row">
              <VfkLink href="https://github.com/yysubs/vue-fluent-kit" target="_blank" rel="noopener noreferrer">
                <template #start><DemoIcons name="github" :size="14" /></template>
                GitHub
              </VfkLink>
              <VfkLink href="https://example.com" target="_blank" rel="noopener noreferrer">
                {{ messages.controls.link.externalText }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkLink>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="link-inline" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.link.secInline }}</h2>
        </div>

        <DemoCard :title="messages.controls.link.secInline" :code="inlineCode" full>
          <p style="margin: 0; max-width: 560px">
            {{ messages.controls.link.inlinePrefix }}<VfkLink href="https://example.com" inline>{{ messages.controls.link.inlineLinkText }}</VfkLink>{{ messages.controls.link.inlineMiddle }}<VfkLink href="https://example.com" inline appearance="subtle">{{ messages.controls.link.inlineSubtleText }}</VfkLink>{{ messages.controls.link.inlineSuffix }}
          </p>
        </DemoCard>
      </section>

      <section id="link-api" class="demo-section">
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
