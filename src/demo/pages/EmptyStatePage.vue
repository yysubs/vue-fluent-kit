<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkEmptyState,
  type EmptyStateAlign,
  type EmptyStateAppearance,
  type EmptyStateSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoIcons from '../components/DemoIcons.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const t = computed(() => messages.value.controls.emptyState)

const tocItems = computed<TocItem[]>(() => [
  { id: 'empty-state-playground', label: messages.value.controls.playground },
  { id: 'empty-state-appearance', label: t.value.secAppearance },
  { id: 'empty-state-sizes', label: t.value.secSizes },
  { id: 'empty-state-align', label: t.value.secAlign },
  { id: 'empty-state-actions', label: t.value.secActions },
  { id: 'empty-state-api', label: 'API' },
])

const appearances: EmptyStateAppearance[] = ['dashed', 'plain']
const sizes: EmptyStateSize[] = ['small', 'medium', 'large']
const aligns: EmptyStateAlign[] = ['center', 'start']

const appearance = ref<EmptyStateAppearance>('dashed')
const size = ref<EmptyStateSize>('medium')
const align = ref<EmptyStateAlign>('center')
const showIcon = ref(true)
const showTitle = ref(true)
const showActions = ref(true)

const playgroundCode = computed(() => {
  const attrs: string[] = []
  if (showTitle.value) {
    attrs.push(`title="${t.value.sampleTitle}"`)
  }
  attrs.push(`description="${t.value.sampleDesc}"`)
  if (appearance.value !== 'dashed') {
    attrs.push(`appearance="${appearance.value}"`)
  }
  if (size.value !== 'medium') {
    attrs.push(`size="${size.value}"`)
  }
  if (align.value !== 'center') {
    attrs.push(`align="${align.value}"`)
  }

  const slots: string[] = []
  if (showIcon.value) {
    slots.push(`  <template #icon>\n    <DemoIcons name="empty-state" :size="32" />\n  </template>`)
  }
  if (showActions.value) {
    slots.push(
      `  <template #actions>\n    <VfkButton appearance="primary" size="small">${t.value.samplePrimaryAction}</VfkButton>\n    <VfkButton appearance="subtle" size="small">${t.value.sampleSecondaryAction}</VfkButton>\n  </template>`,
    )
  }

  if (slots.length === 0) {
    return `<VfkEmptyState ${attrs.join(' ')} />`
  }

  return `<VfkEmptyState\n  ${attrs.join('\n  ')}\n>\n${slots.join('\n')}\n</VfkEmptyState>`
})

const appearanceCode = `<VfkEmptyState appearance="dashed" title="No matching results" description="..." />
<VfkEmptyState appearance="plain" title="No matching results" description="..." />
<VfkEmptyState
  appearance="dashed"
  style="--vfk-empty-state-bg: var(--colorNeutralBackground2)"
  title="No matching results"
  description="..."
/>`

const sizesCode = `<VfkEmptyState size="small" title="Small" description="..." />
<VfkEmptyState size="medium" title="Medium" description="..." />
<VfkEmptyState size="large" title="Large" description="..." />`

const alignCode = `<VfkEmptyState align="center" title="Center aligned" description="..." />
<VfkEmptyState align="start" title="Start aligned" description="..." />`

const actionsCode = `<VfkEmptyState title="No matching results" description="...">
  <template #icon>
    <DemoIcons name="search" :size="32" />
  </template>
  <template #actions>
    <VfkButton appearance="primary" size="small">Reset filters</VfkButton>
    <VfkButton appearance="subtle" size="small">Create item</VfkButton>
  </template>
</VfkEmptyState>`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'title',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiTitle,
  },
  {
    name: 'description',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiDescription,
  },
  {
    name: 'appearance',
    type: "'dashed' | 'plain'",
    defaultValue: "'dashed'",
    description: t.value.apiAppearance,
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    defaultValue: "'medium'",
    description: t.value.apiSize,
  },
  {
    name: 'align',
    type: "'center' | 'start'",
    defaultValue: "'center'",
    description: t.value.apiAlign,
  },
])

const slotRows = computed<ApiRow[]>(() => [
  { name: '#icon', type: 'slot', description: t.value.apiSlotIcon },
  { name: '#title', type: 'slot', description: t.value.apiSlotTitle },
  { name: '#default', type: 'slot', description: t.value.apiSlotDefault },
  { name: '#actions', type: 'slot', description: t.value.apiSlotActions },
])

const cssVarRows = computed<ApiRow[]>(() => [
  {
    name: '--vfk-empty-state-bg',
    type: 'CSS color',
    defaultValue: 'transparent',
    description: t.value.apiCssBg,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">EmptyState</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkEmptyState</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ t.desc }}</p>
      </header>

      <section id="empty-state-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div style="width: 100%; max-width: 520px">
              <VfkEmptyState
                :title="showTitle ? t.sampleTitle : undefined"
                :description="t.sampleDesc"
                :appearance="appearance"
                :size="size"
                :align="align"
              >
                <template v-if="showIcon" #icon>
                  <DemoIcons name="empty-state" :size="32" />
                </template>
                <template v-if="showActions" #actions>
                  <VfkButton appearance="primary" size="small">
                    {{ t.samplePrimaryAction }}
                  </VfkButton>
                  <VfkButton appearance="subtle" size="small">
                    {{ t.sampleSecondaryAction }}
                  </VfkButton>
                </template>
              </VfkEmptyState>
            </div>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="es-appearance">appearance</label>
              <select id="es-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="es-size">size</label>
              <select id="es-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="es-align">align</label>
              <select id="es-align" v-model="align" class="demo-native-select">
                <option v-for="item in aligns" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <VfkCheckbox v-model="showIcon" :label="t.labelShowIcon" />
              <VfkCheckbox v-model="showTitle" :label="t.labelShowTitle" />
              <VfkCheckbox v-model="showActions" :label="t.labelShowActions" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="empty-state-appearance" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secAppearance }}</h2>
        </div>

        <DemoCard
          :title="t.cardAppearanceTitle"
          :description="t.cardAppearanceDesc"
          :code="appearanceCode"
          full
        >
          <div class="demo-stack">
            <div class="demo-field">
              <span class="demo-field__label">{{ t.labelDashed }}</span>
              <VfkEmptyState
                appearance="dashed"
                :title="t.sampleTitle"
                :description="t.sampleDesc"
              />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">{{ t.labelPlain }}</span>
              <VfkEmptyState
                appearance="plain"
                :title="t.sampleTitle"
                :description="t.sampleDesc"
              />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">{{ t.labelSurfaceBg }}</span>
              <VfkEmptyState
                appearance="dashed"
                style="--vfk-empty-state-bg: var(--colorNeutralBackground2)"
                :title="t.sampleSurfaceTitle"
                :description="t.sampleSurfaceDesc"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="empty-state-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secSizes }}</h2>
        </div>

        <DemoCard
          :title="t.cardSizesTitle"
          :description="t.cardSizesDesc"
          :code="sizesCode"
          full
        >
          <div class="demo-stack">
            <div class="demo-field">
              <span class="demo-field__label">small</span>
              <VfkEmptyState
                size="small"
                :title="t.sampleCompactTitle"
                :description="t.sampleCompactDesc"
              />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">medium</span>
              <VfkEmptyState
                size="medium"
                :title="t.sampleTitle"
                :description="t.sampleDesc"
              />
            </div>
            <div class="demo-field">
              <span class="demo-field__label">large</span>
              <VfkEmptyState
                size="large"
                :title="t.sampleLargeTitle"
                :description="t.sampleLargeDesc"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="empty-state-align" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secAlign }}</h2>
        </div>

        <DemoCard
          :title="t.cardAlignTitle"
          :description="t.cardAlignDesc"
          :code="alignCode"
          full
        >
          <div class="demo-stack">
            <div class="demo-field">
              <span class="demo-field__label">center</span>
              <VfkEmptyState
                align="center"
                :title="t.sampleTitle"
                :description="t.sampleDesc"
              >
                <template #actions>
                  <VfkButton appearance="primary" size="small">
                    {{ t.samplePrimaryAction }}
                  </VfkButton>
                </template>
              </VfkEmptyState>
            </div>
            <div class="demo-field">
              <span class="demo-field__label">start</span>
              <VfkEmptyState
                align="start"
                :title="t.sampleStartTitle"
                :description="t.sampleStartDesc"
              >
                <template #actions>
                  <VfkButton appearance="primary" size="small">
                    {{ t.samplePrimaryAction }}
                  </VfkButton>
                  <VfkButton appearance="subtle" size="small">
                    {{ t.sampleSecondaryAction }}
                  </VfkButton>
                </template>
              </VfkEmptyState>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="empty-state-actions" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secActions }}</h2>
        </div>

        <DemoCard
          :title="t.cardActionsTitle"
          :description="t.cardActionsDesc"
          :code="actionsCode"
          full
        >
          <VfkEmptyState
            style="--vfk-empty-state-bg: var(--colorNeutralBackground2)"
            :title="t.sampleTitle"
            :description="t.sampleDesc"
          >
            <template #icon>
              <DemoIcons name="search" :size="32" />
            </template>
            <template #actions>
              <VfkButton appearance="primary" size="small">
                {{ t.samplePrimaryAction }}
              </VfkButton>
              <VfkButton appearance="subtle" size="small">
                {{ t.sampleSecondaryAction }}
              </VfkButton>
            </template>
          </VfkEmptyState>
        </DemoCard>
      </section>

      <section id="empty-state-api" class="demo-section">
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
          <DemoApiTable title="CSS Variables" kind-label="CSS Variable" :rows="cssVarRows" />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
