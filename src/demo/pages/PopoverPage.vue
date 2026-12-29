<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkInput,
  VfkPopover,
  type PopoverAppearance,
  type PopoverPlacement,
  type PopoverSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const t = computed(() => messages.value.controls.popover)

const tocItems = computed<TocItem[]>(() => [
  { id: 'popover-playground', label: messages.value.controls.playground },
  { id: 'popover-appearances', label: t.value.secAppearances },
  { id: 'popover-sizes', label: t.value.secSizes },
  { id: 'popover-placements', label: t.value.secPlacements },
  { id: 'popover-interaction', label: t.value.secInteraction },
  { id: 'popover-api', label: 'API' },
])

const appearances: PopoverAppearance[] = ['normal', 'inverted', 'brand']
const sizes: PopoverSize[] = ['small', 'medium', 'large']
const placements: PopoverPlacement[] = [
  'top-start',
  'top',
  'top-end',
  'start',
  'end',
  'bottom-start',
  'bottom',
  'bottom-end',
]

const open = ref(false)
const placement = ref<PopoverPlacement>('bottom-start')
const appearance = ref<PopoverAppearance>('normal')
const size = ref<PopoverSize>('medium')
const withArrow = ref(true)
const openOnClick = ref(true)
const openOnHover = ref(false)
const hoverCloseDelay = ref(200)

const controlledOpen = ref(false)
const hoverOpen = ref(false)
const customSurfaceOpen = ref(false)
const name = ref('Design notes')
const notify = ref(true)

const appearanceLabels = computed<Record<PopoverAppearance, string>>(() => ({
  normal: t.value.sampleNormal,
  inverted: t.value.sampleInverted,
  brand: t.value.sampleBrand,
}))

const playgroundCode = computed(() => {
  const attrs = ['v-model="open"']
  if (placement.value !== 'bottom-start') {
    attrs.push(`placement="${placement.value}"`)
  }
  if (appearance.value !== 'normal') {
    attrs.push(`appearance="${appearance.value}"`)
  }
  if (size.value !== 'medium') {
    attrs.push(`size="${size.value}"`)
  }
  if (withArrow.value) {
    attrs.push('with-arrow')
  }
  if (!openOnClick.value) {
    attrs.push(':open-on-click="false"')
  }
  if (openOnHover.value) {
    attrs.push('open-on-hover')
  }
  if (hoverCloseDelay.value !== 200) {
    attrs.push(`:hover-close-delay="${hoverCloseDelay.value}"`)
  }
  return `<VfkPopover ${attrs.join(' ')} aria-label="重命名笔记本">
  <VfkButton>打开气泡卡片</VfkButton>
  <template #content="{ close }">
    <strong>重命名笔记本</strong>
    <p>更改会同步到所有登录设备。</p>
    <VfkButton appearance="primary" @click="close">保存</VfkButton>
  </template>
</VfkPopover>`
})

const appearancesCode = `<VfkPopover appearance="normal" aria-label="普通浮层">
  <VfkButton>普通浮层</VfkButton>
  <template #content><p>normal 外观</p></template>
</VfkPopover>

<VfkPopover appearance="inverted" aria-label="反色浮层">...</VfkPopover>
<VfkPopover appearance="brand" aria-label="品牌浮层">...</VfkPopover>`

const sizesCode = `<VfkPopover size="small" with-arrow aria-label="小号浮层">...</VfkPopover>
<VfkPopover size="medium" with-arrow aria-label="中号浮层">...</VfkPopover>
<VfkPopover size="large" with-arrow aria-label="大号浮层">...</VfkPopover>`

const placementsCode = `<VfkPopover placement="top-start">...</VfkPopover>
<VfkPopover placement="top">...</VfkPopover>
<VfkPopover placement="top-end">...</VfkPopover>
<VfkPopover placement="start">...</VfkPopover>
<VfkPopover placement="end">...</VfkPopover>
<VfkPopover placement="bottom-start">...</VfkPopover>
<VfkPopover placement="bottom">...</VfkPopover>
<VfkPopover placement="bottom-end">...</VfkPopover>`

const interactionCode = `<!-- 仅悬停触发并自定义关闭延迟 -->
<VfkPopover open-on-hover :open-on-click="false" :hover-close-delay="450" placement="top" with-arrow aria-label="悬停打开">
  <VfkButton>悬停打开</VfkButton>
  <template #content><p>移出后 450ms 关闭</p></template>
</VfkPopover>

<!-- 开启 teleport 后通过 surfaceClass / surfaceStyle 定制表面 -->
<VfkPopover
  v-model="customSurfaceOpen"
  teleport
  surface-class="demo-custom-surface"
  :surface-style="{ minWidth: '240px', border: '1px solid var(--colorBrandStroke1)' }"
  aria-label="表面定制"
>
  <VfkButton>表面定制</VfkButton>
  <template #content="{ close }">...</template>
</VfkPopover>`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'boolean',
    defaultValue: 'undefined',
    description: t.value.apiModelValue,
  },
  {
    name: 'placement',
    type: "'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'start' | 'end'",
    defaultValue: "'bottom-start'",
    description: t.value.apiPlacement,
  },
  {
    name: 'appearance',
    type: "'normal' | 'inverted' | 'brand'",
    defaultValue: "'normal'",
    description: t.value.apiAppearance,
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    defaultValue: "'medium'",
    description: t.value.apiSize,
  },
  {
    name: 'withArrow',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiWithArrow,
  },
  {
    name: 'openOnClick',
    type: 'boolean',
    defaultValue: 'true',
    description: t.value.apiOpenOnClick,
  },
  {
    name: 'openOnHover',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiOpenOnHover,
  },
  {
    name: 'hoverCloseDelay',
    type: 'number',
    defaultValue: '200',
    description: t.value.apiHoverCloseDelay,
  },
  {
    name: 'closeOnOutsideClick',
    type: 'boolean',
    defaultValue: 'true',
    description: t.value.apiCloseOutside,
  },
  {
    name: 'closeOnEscape',
    type: 'boolean',
    defaultValue: 'true',
    description: t.value.apiCloseEscape,
  },
  {
    name: 'offset',
    type: 'number',
    defaultValue: '4',
    description: t.value.apiOffset,
  },
  {
    name: 'teleport',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiTeleport,
  },
  {
    name: 'surfaceClass',
    type: 'PopoverSurfaceClass',
    defaultValue: 'undefined',
    description: t.value.apiSurfaceClass,
  },
  {
    name: 'surfaceStyle',
    type: 'StyleValue',
    defaultValue: 'undefined',
    description: t.value.apiSurfaceStyle,
  },
  {
    name: 'role',
    type: "'dialog' | 'alertdialog' | 'region' | 'note'",
    defaultValue: "'dialog'",
    description: t.value.apiRole,
  },
  {
    name: 'ariaLabel',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiAriaLabel,
  },
  {
    name: 'ariaLabelledby',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiAriaLabelledby,
  },
])

const eventRows = computed<ApiRow[]>(() => [
  {
    name: '@update:modelValue',
    type: '(open: boolean) => void',
    description: t.value.apiUpdate,
  },
  {
    name: '@open-change',
    type: '(open: boolean, event?: Event) => void',
    description: t.value.apiOpenChange,
  },
  {
    name: '#default',
    type: 'slot',
    description: t.value.apiSlotDefault,
  },
  {
    name: '#content',
    type: 'slot ({ close })',
    description: t.value.apiSlotContent,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Popover</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkPopover</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ t.desc }}</p>
      </header>

      <section id="popover-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoCard :title="messages.controls.playground" :code="playgroundCode">
          <template #default>
            <div class="demo-stack" style="gap: 16px">
              <div class="demo-field-grid">
                <div class="demo-control-field">
                  <label class="demo-control-field__label" for="popover-placement">placement</label>
                  <select id="popover-placement" v-model="placement" class="demo-native-select">
                    <option v-for="item in placements" :key="item" :value="item">{{ item }}</option>
                  </select>
                </div>
                <div class="demo-control-field">
                  <label class="demo-control-field__label" for="popover-appearance">appearance</label>
                  <select id="popover-appearance" v-model="appearance" class="demo-native-select">
                    <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
                  </select>
                </div>
                <div class="demo-control-field">
                  <label class="demo-control-field__label" for="popover-size">size</label>
                  <select id="popover-size" v-model="size" class="demo-native-select">
                    <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
                  </select>
                </div>
              </div>

              <div class="demo-row" style="gap: 16px">
                <VfkCheckbox v-model="withArrow" label="withArrow" />
                <VfkCheckbox v-model="openOnClick" label="openOnClick" />
                <VfkCheckbox v-model="openOnHover" label="openOnHover" />
                <div class="demo-control-field" style="flex-direction: row; align-items: center; gap: 8px">
                  <label class="demo-control-field__label" for="popover-hover-delay">hoverCloseDelay</label>
                  <select id="popover-hover-delay" v-model.number="hoverCloseDelay" class="demo-native-select">
                    <option :value="0">0ms</option>
                    <option :value="200">200ms</option>
                    <option :value="500">500ms</option>
                  </select>
                </div>
              </div>

              <div class="demo-row" style="gap: 12px; align-items: center">
                <VfkPopover
                  v-model="open"
                  :placement="placement"
                  :appearance="appearance"
                  :size="size"
                  :with-arrow="withArrow"
                  :open-on-click="openOnClick"
                  :open-on-hover="openOnHover"
                  :hover-close-delay="hoverCloseDelay"
                  :aria-label="t.sampleContentTitle"
                >
                  <VfkButton appearance="primary">{{ t.playgroundTrigger }}</VfkButton>
                  <template #content="{ close }">
                    <div class="demo-stack" style="gap: 8px; min-width: 220px">
                      <strong style="font-size: 14px">{{ t.sampleContentTitle }}</strong>
                      <p style="margin: 0">{{ t.sampleContentBody }}</p>
                      <span class="demo-inline-code">{{ placement }} · {{ appearance }} · {{ size }}</span>
                      <div class="demo-row" style="gap: 8px">
                        <VfkButton appearance="primary" size="small" @click="close">
                          {{ t.sampleSave }}
                        </VfkButton>
                        <VfkButton appearance="subtle" size="small" @click="close">
                          {{ t.sampleCancel }}
                        </VfkButton>
                      </div>
                    </div>
                  </template>
                </VfkPopover>
                <span class="demo-inline-code">
                  {{ open ? t.stateOpen : t.stateClosed }}
                </span>
              </div>
            </div>
          </template>
        </DemoCard>
      </section>

      <section id="popover-appearances" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secAppearances }}</h2>
        </div>

        <DemoCard :title="t.cardAppearancesTitle" :description="t.cardAppearancesDesc" :code="appearancesCode">
          <div class="demo-row" style="gap: 12px">
            <VfkPopover
              v-for="item in appearances"
              :key="item"
              :appearance="item"
              with-arrow
              :aria-label="appearanceLabels[item]"
            >
              <VfkButton :appearance="item === 'brand' ? 'primary' : 'secondary'">
                {{ appearanceLabels[item] }}
              </VfkButton>
              <template #content>
                <div class="demo-stack" style="gap: 6px; min-width: 200px">
                  <strong style="font-size: 14px">{{ appearanceLabels[item] }}</strong>
                  <p style="margin: 0">{{ t.sampleContentBody }}</p>
                </div>
              </template>
            </VfkPopover>
          </div>
        </DemoCard>
      </section>

      <section id="popover-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secSizes }}</h2>
        </div>

        <DemoCard :title="t.cardSizesTitle" :description="t.cardSizesDesc" :code="sizesCode">
          <div class="demo-row" style="gap: 12px">
            <VfkPopover
              v-for="item in sizes"
              :key="item"
              :size="item"
              with-arrow
              :aria-label="`size ${item}`"
            >
              <VfkButton appearance="outline">{{ item }}</VfkButton>
              <template #content>
                <div class="demo-stack" style="gap: 4px; min-width: 180px">
                  <strong style="font-size: 14px">size="{{ item }}"</strong>
                  <p style="margin: 0">{{ t.sampleContentBody }}</p>
                </div>
              </template>
            </VfkPopover>
          </div>
        </DemoCard>
      </section>

      <section id="popover-placements" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secPlacements }}</h2>
        </div>

        <DemoCard :title="t.cardPlacementsTitle" :description="t.cardPlacementsDesc" :code="placementsCode">
          <div class="demo-row" style="gap: 10px">
            <VfkPopover
              v-for="item in placements"
              :key="item"
              :placement="item"
              with-arrow
              :aria-label="`placement ${item}`"
            >
              <VfkButton appearance="secondary" size="small">{{ item }}</VfkButton>
              <template #content>
                <p style="margin: 0; min-width: 160px">{{ item }}</p>
              </template>
            </VfkPopover>
          </div>
        </DemoCard>
      </section>

      <section id="popover-interaction" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secInteraction }}</h2>
        </div>

        <DemoCard :title="t.cardInteractionTitle" :description="t.cardInteractionDesc" :code="interactionCode">
          <div class="demo-stack" style="gap: 16px">
            <div class="demo-row" style="gap: 12px; align-items: center">
              <VfkPopover
                v-model="hoverOpen"
                open-on-hover
                :open-on-click="false"
                :hover-close-delay="450"
                placement="top"
                with-arrow
                :aria-label="t.triggerHover"
              >
                <VfkButton appearance="outline">{{ t.triggerHover }}</VfkButton>
                <template #content>
                  <p style="margin: 0; min-width: 200px">{{ t.sampleContentBody }}</p>
                </template>
              </VfkPopover>
              <span class="demo-inline-code">{{ hoverOpen ? t.stateOpen : t.stateClosed }}</span>
            </div>

            <div class="demo-row" style="gap: 12px; align-items: center">
              <VfkPopover
                v-model="customSurfaceOpen"
                teleport
                surface-class="demo-custom-surface"
                :surface-style="{ minWidth: '240px', border: '1px solid var(--colorBrandStroke1)' }"
                placement="bottom-start"
                with-arrow
                :aria-label="t.triggerCustomSurface"
              >
                <VfkButton appearance="secondary">{{ t.triggerCustomSurface }}</VfkButton>
                <template #content="{ close }">
                  <div class="demo-stack" style="gap: 8px">
                    <strong style="font-size: 14px">{{ t.triggerCustomSurface }}</strong>
                    <p style="margin: 0">{{ t.cardInteractionDesc }}</p>
                    <VfkButton appearance="primary" size="small" @click="close">
                      {{ t.sampleSave }}
                    </VfkButton>
                  </div>
                </template>
              </VfkPopover>
              <span class="demo-inline-code">{{ customSurfaceOpen ? t.stateOpen : t.stateClosed }}</span>
            </div>

            <div class="demo-row" style="gap: 12px; align-items: center">
              <VfkPopover
                v-model="controlledOpen"
                placement="bottom-start"
                with-arrow
                :aria-label="t.sampleContentTitle"
              >
                <VfkButton appearance="primary">{{ t.sampleContentTitle }}</VfkButton>
                <template #content="{ close }">
                  <div class="demo-stack" style="gap: 12px; min-width: 280px">
                    <strong style="font-size: 14px">{{ t.sampleContentTitle }}</strong>
                    <div class="demo-control-field">
                      <label class="demo-control-field__label" for="popover-name">{{ t.sampleName }}</label>
                      <VfkInput id="popover-name" v-model="name" />
                    </div>
                    <VfkCheckbox v-model="notify" :label="t.sampleNotify" />
                    <div class="demo-row" style="gap: 8px">
                      <VfkButton appearance="primary" size="small" @click="close">
                        {{ t.sampleSave }}
                      </VfkButton>
                      <VfkButton appearance="subtle" size="small" @click="close">
                        {{ t.sampleCancel }}
                      </VfkButton>
                    </div>
                  </div>
                </template>
              </VfkPopover>
              <span class="demo-inline-code">{{ controlledOpen ? t.stateOpen : t.stateClosed }}</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="popover-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkPopover Props" :rows="propRows" />
          <DemoApiTable
            :title="`VfkPopover ${messages.controls.eventsSlots}`"
            :kind-label="messages.controls.eventsSlots"
            :rows="eventRows"
            :show-default="false"
          />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
