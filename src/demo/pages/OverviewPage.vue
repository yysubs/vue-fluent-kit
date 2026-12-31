<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkAccordion,
  VfkAccordionItem,
  VfkAnchorButton,
  VfkAvatar,
  VfkBadge,
  VfkButton,
  VfkCard,
  VfkCardFooter,
  VfkCardHeader,
  VfkCardPreview,
  VfkCheckbox,
  VfkColorSwatch,
  VfkCombobox,
  VfkCompoundButton,
  VfkCounterBadge,
  VfkDatePicker,
  VfkDialog,
  VfkDialogBody,
  VfkDrawer,
  VfkDrawerBody,
  VfkDivider,
  VfkEmptyState,
  VfkField,
  VfkFileUpload,
  VfkImage,
  VfkInput,
  VfkInteractionTag,
  VfkLabel,
  VfkLink,
  VfkMenu,
  VfkMenuButton,
  VfkMenuItem,
  VfkMenuList,
  VfkMessageBar,
  VfkNavDropdown,
  VfkNavDropdownItem,
  VfkOption,
  VfkPopover,
  VfkProgressBar,
  VfkRadio,
  VfkRadioGroup,
  VfkRatingDisplay,
  VfkSearchBox,
  VfkSelect,
  VfkSkeleton,
  VfkSkeletonItem,
  VfkSlider,
  VfkSpinButton,
  VfkSpinner,
  VfkSwatchPicker,
  VfkSwitch,
  VfkTab,
  VfkTabList,
  VfkTable,
  VfkTag,
  VfkTextarea,
  VfkThemeProvider,
  VfkToggleButton,
  VfkTooltip,
  VfkTree,
  VfkTreeItem,
  resolveRadiusTokens,
  useTheme,
  version,
  type RadiusPreset,
} from '../../index'
import { demoBrandPresets, type BrandPreset } from '../brand-presets'
import DemoIcons from '../components/DemoIcons.vue'
import DemoLogo from '../components/DemoLogo.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'
import {
  RADIUS_PREVIEW_KEYS,
  demoRadiusPresets,
  resolveActiveRadiusBasePx,
  resolveActiveRadiusPresetId,
} from '../radius-presets'
import { demoLandscapeSrc } from '../sample-images'
import type { TableColumn } from '../../index'

export type DemoPageId =
  | 'overview'
  | 'accordion'
  | 'anchor-button'
  | 'avatar'
  | 'badge'
  | 'button'
  | 'card'
  | 'checkbox'
  | 'combobox'
  | 'compound-button'
  | 'counter-badge'
  | 'date-picker'
  | 'dialog'
  | 'divider'
  | 'drawer'
  | 'empty-state'
  | 'field'
  | 'file-upload'
  | 'image'
  | 'input'
  | 'label'
  | 'link'
  | 'menu'
  | 'message-bar'
  | 'message-bubble'
  | 'nav-drawer'
  | 'nav-dropdown'
  | 'popover'
  | 'progress-bar'
  | 'radio'
  | 'rating-display'
  | 'search-box'
  | 'select'
  | 'skeleton'
  | 'slider'
  | 'spin-button'
  | 'spinner'
  | 'swatch-picker'
  | 'switch'
  | 'tabs'
  | 'table'
  | 'tag'
  | 'textarea'
  | 'toast'
  | 'toggle-button'
  | 'tooltip'
  | 'tree'
  | 'tokens'

const emit = defineEmits<{
  navigate: [page: DemoPageId]
}>()

const {
  resolvedTheme,
  activeBrand,
  activeRadius,
  applyBrandTokens,
  resetBrandTokens,
  applyRadiusTokens,
  resetRadiusTokens,
} = useTheme()
const { messages } = useDemoI18n()
const activePresetId = computed<BrandPreset['id']>(() => {
  const current = activeBrand.value
  if (!current) return 'default'
  return (
    demoBrandPresets.find((preset) => preset.brand && preset.brand[80] === current[80])?.id ??
    'default'
  )
})
const activeRadiusPresetId = computed<RadiusPreset | null>(() =>
  resolveActiveRadiusPresetId(activeRadius.value),
)
const activeRadiusBasePx = computed<number>(() => resolveActiveRadiusBasePx(activeRadius.value))
const resolvedRadiusPreview = computed(() => {
  const resolved = resolveRadiusTokens(activeRadius.value ?? 'medium')
  return RADIUS_PREVIEW_KEYS.map((key) => ({
    key,
    label: key.replace('borderRadius', ''),
    value: resolved[key],
  }))
})

const miniDate = ref('2026-12-20')
const miniSpin = ref<number | null>(4)
const miniToggle = ref(true)
const miniInput = ref('')
const miniCombobox = ref('vue')
const miniSearch = ref('Fluent 2')
const miniSelect = ref('overview')
const miniSwatch = ref('#0f6cbd')
const miniChecked = ref(true)
const miniSwitch = ref(true)
const miniRadio = ref('standard')
const miniField = ref('vue-fluent-kit')
const miniTab = ref('overview')
const miniTextarea = ref('')
const miniTree = ref('tree-a')

interface MiniTableRow {
  id: number
  name: string
  score: number
}

const miniTableRows: MiniTableRow[] = [
  { id: 1, name: 'Ada', score: 92 },
  { id: 2, name: 'Grace', score: 98 },
]
const miniTableColumns = computed<TableColumn<MiniTableRow>[]>(() => [
  { key: 'name', title: messages.value.controls.table.colName },
  { key: 'score', title: messages.value.controls.table.colScore, align: 'end', width: '64px' },
])
const cardDialogOpen = ref(false)
const cardDrawerOpen = ref(false)
const cardNavDropdownOpen = ref(false)
const cardPopoverOpen = ref(false)
const scopedLightInput = ref('Fluent 2 Light')
const scopedDarkInput = ref('Fluent 2 Dark')
const scopedLightCheck = ref(true)
const scopedDarkCheck = ref(true)

const tocItems = computed<TocItem[]>(() => [
  { id: 'intro-highlights', label: messages.value.overview.tocHighlights },
  { id: 'intro-catalog', label: messages.value.controls.implementedTitle },
  { id: 'intro-theming', label: messages.value.overview.tocTheming },
  { id: 'intro-shadow-rules', label: messages.value.overview.tocShadowRules },
  { id: 'intro-roadmap', label: messages.value.overview.tocRoadmap },
])

function selectBrand(preset: BrandPreset) {
  if (preset.brand) {
    applyBrandTokens(preset.brand)
  } else {
    resetBrandTokens()
  }
}

function selectRadiusPreset(preset: RadiusPreset) {
  applyRadiusTokens(preset)
}

function handleRadiusBaseChange(next: number | null) {
  if (typeof next === 'number' && Number.isFinite(next)) {
    applyRadiusTokens(next)
  }
}

function resetThemeOverrides() {
  resetBrandTokens()
  resetRadiusTokens()
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <h1 class="demo-page-header__title">
          vue-fluent-kit
          <span class="demo-page-header__version">v{{ version }}</span>
        </h1>
        <p class="demo-page-header__desc">
          {{ messages.overview.descBeforeCode }}
          <code class="demo-inline-code">@fluentui/web-components</code>
          {{ messages.overview.descMidCode }}
          <code class="demo-inline-code">v-model</code>
          {{ messages.overview.descAfterCode }}
        </p>
      </header>

      <!-- Storybook Introduction 顶部横幅 + 新 F Logo -->
      <div class="demo-intro-banner">
        <div class="demo-intro-banner__brand">
          <DemoLogo :size="52" />
          <div>
            <h2 class="demo-intro-banner__title">{{ messages.overview.bannerTitle }}</h2>
            <p class="demo-intro-banner__sub">{{ messages.overview.bannerSub }}</p>
          </div>
        </div>
        <div class="demo-row">
          <VfkButton appearance="primary" @click="scrollToSection('intro-catalog')">
            {{ messages.controls.implementedTitle }}
          </VfkButton>
          <VfkButton appearance="outline" @click="emit('navigate', 'tokens')">
            {{ messages.overview.ctaTokens }}
          </VfkButton>
        </div>
      </div>

      <!-- 核心架构（仿 What's new 三列卡） -->
      <section id="intro-highlights" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.overview.highlightsTitle }}</h2>
        </div>

        <div class="demo-whatsnew-grid">
          <div class="demo-whatsnew-box">
            <span class="demo-whatsnew-box__icon demo-whatsnew-box__icon--vue">
              <DemoIcons name="sparkle" :size="18" />
            </span>
            <h3 class="demo-whatsnew-box__title">{{ messages.overview.highlights.thinTitle }}</h3>
            <p class="demo-whatsnew-box__desc">
              {{ messages.overview.highlights.thinDescBefore }}
              <code class="demo-inline-code">v-model</code>
              {{ messages.overview.highlights.thinDescAfter }}
            </p>
          </div>

          <div class="demo-whatsnew-box">
            <span class="demo-whatsnew-box__icon">
              <DemoIcons name="palette" :size="18" />
            </span>
            <h3 class="demo-whatsnew-box__title">{{ messages.overview.highlights.tokensTitle }}</h3>
            <p class="demo-whatsnew-box__desc">
              {{ messages.overview.highlights.tokensDescBefore }}
              <code class="demo-inline-code">Light / Dark / System</code>
              {{ messages.overview.highlights.tokensDescAfter }}
            </p>
          </div>

          <div class="demo-whatsnew-box">
            <span class="demo-whatsnew-box__icon demo-whatsnew-box__icon--vue">
              <DemoIcons name="layers" :size="18" />
            </span>
            <h3 class="demo-whatsnew-box__title">{{ messages.overview.highlights.reuseTitle }}</h3>
            <p class="demo-whatsnew-box__desc">
              {{ messages.overview.highlights.reuseDescBefore }}
              <code class="demo-inline-code">isCustomElement</code>
              {{ messages.overview.highlights.reuseDescAfter }}
            </p>
          </div>
        </div>
      </section>

      <!-- 已封装控件目录 -->
      <section id="intro-catalog" class="demo-section">
        <div class="demo-section__head">
          <div>
            <h2 class="demo-section__title">{{ messages.controls.implementedTitle }}</h2>
            <p class="demo-section__sub">{{ messages.controls.implementedSub }}</p>
          </div>
        </div>

        <div class="demo-catalog-grid">
          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div style="width: 100%; max-width: 260px">
                <VfkAccordion expand-mode="single">
                  <VfkAccordionItem value="general" :heading="messages.controls.accordion.itemGeneral" block>
                    {{ messages.controls.accordion.contentGeneral }}
                  </VfkAccordionItem>
                  <VfkAccordionItem value="account" :heading="messages.controls.accordion.itemAccount" block>
                    {{ messages.controls.accordion.contentAccount }}
                  </VfkAccordionItem>
                </VfkAccordion>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkAccordion</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.accordion.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'accordion')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkAvatar initials="AL" color="brand" :size="40" />
                <VfkAvatar name="Ada Lovelace" color="colorful" :size="40" />
                <VfkAvatar name="Ada Lovelace" color="colorful" color-id="purple" :size="40" active="active" appearance="ring">
                  <template #badge><VfkBadge color="success"></VfkBadge></template>
                </VfkAvatar>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkAvatar</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.avatar.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'avatar')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkAnchorButton href="https://github.com/yysubs/vue-fluent-kit" target="_blank" rel="noopener noreferrer">
                  {{ messages.controls.anchorButton.sampleLabel }}
                </VfkAnchorButton>
                <VfkAnchorButton appearance="subtle" href="https://github.com/yysubs/vue-fluent-kit" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <template #end><DemoIcons name="github" :size="16" /></template>
                </VfkAnchorButton>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkAnchorButton</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.anchorButton.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'anchor-button')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkBadge color="brand">3</VfkBadge>
                <VfkBadge appearance="tint" color="success">Done</VfkBadge>
                <VfkBadge appearance="outline" color="danger">!</VfkBadge>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkBadge</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.badge.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'badge')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkButton appearance="primary" size="medium">Primary</VfkButton>
                <VfkButton appearance="outline" size="medium">Outline</VfkButton>
                <VfkButton appearance="subtle" size="medium">Subtle</VfkButton>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkButton</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.button.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'button')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkCard size="small" style="width: 220px">
                <VfkCardHeader
                  :header="messages.controls.card.sampleTitle"
                  :description="messages.controls.card.sampleDesc"
                />
                <VfkCardPreview>
                  <img :src="demoLandscapeSrc" :alt="messages.controls.card.samplePreviewAlt" />
                </VfkCardPreview>
                <VfkCardFooter>
                  <VfkButton appearance="subtle" size="small">
                    {{ messages.controls.card.sampleSecondary }}
                  </VfkButton>
                </VfkCardFooter>
              </VfkCard>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkCard</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.card.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'card')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkCheckbox v-model="miniChecked" :label="messages.controls.checkbox.optA" />
                <VfkCheckbox model-value="mixed" :label="messages.controls.checkbox.optB" />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkCheckbox</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.checkbox.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'checkbox')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkCombobox
                v-model="miniCombobox"
                :placeholder="messages.controls.combobox.placeholder"
                style="width: 100%; max-width: 240px"
              >
                <VfkOption value="vue">{{ messages.controls.combobox.optVue }}</VfkOption>
                <VfkOption value="vite">{{ messages.controls.combobox.optVite }}</VfkOption>
                <VfkOption value="react">{{ messages.controls.combobox.optReact }}</VfkOption>
              </VfkCombobox>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkCombobox</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.combobox.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'combobox')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>
          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkCompoundButton appearance="primary">
                {{ messages.controls.compoundButton.sampleLabel }}
                <template #description>{{ messages.controls.compoundButton.sampleDescription }}</template>
              </VfkCompoundButton>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkCompoundButton</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.compoundButton.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'compound-button')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkCounterBadge :count="7" />
                <VfkCounterBadge :count="150" :overflow-count="99" color="danger" />
                <VfkCounterBadge :count="3" dot color="success" />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkCounterBadge</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.counterBadge.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'counter-badge')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div style="width: 100%; max-width: 220px">
                <VfkDatePicker
                  v-model="miniDate"
                  clearable
                  :open-calendar-label="messages.controls.datePicker.openBtnLabel"
                  :clear-label="messages.controls.datePicker.clearBtnLabel"
                />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkDatePicker</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.datePicker.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'date-picker')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkButton appearance="secondary" @click="cardDialogOpen = true">
                  {{ messages.controls.dialog.btnModal }}
                </VfkButton>
              </div>
              <VfkDialog v-model="cardDialogOpen">
                <VfkDialogBody :title="messages.controls.dialog.sampleTitle">
                  <p>{{ messages.controls.dialog.sampleBody }}</p>
                </VfkDialogBody>
              </VfkDialog>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkDialog</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.dialog.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'dialog')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-stack" style="width: 100%; max-width: 240px">
                <VfkDivider>{{ messages.controls.divider.textOr }}</VfkDivider>
                <VfkDivider appearance="brand" />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkDivider</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.divider.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'divider')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkButton appearance="secondary" @click="cardDrawerOpen = true">
                  {{ messages.controls.drawer.btnModal }}
                </VfkButton>
              </div>
              <VfkDrawer v-model="cardDrawerOpen" size="small">
                <VfkDrawerBody :title="messages.controls.drawer.sampleTitle">
                  <p>{{ messages.controls.drawer.sampleBody }}</p>
                </VfkDrawerBody>
              </VfkDrawer>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkDrawer</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.drawer.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'drawer')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkEmptyState
                size="small"
                :title="messages.controls.emptyState.sampleCompactTitle"
                :description="messages.controls.emptyState.sampleCompactDesc"
                style="max-width: 240px"
              >
                <template #icon>
                  <DemoIcons name="empty-state" :size="20" />
                </template>
              </VfkEmptyState>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkEmptyState</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.emptyState.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'empty-state')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkField
                :label="messages.controls.field.sampleLabel"
                validation-state="success"
                :validation-message="messages.controls.field.sampleSuccess"
                style="max-width: 240px"
              >
                <VfkInput v-model="miniField" size="small" style="width: 100%" />
              </VfkField>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkField</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.field.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'field')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkFileUpload
                variant="dropzone"
                :label="messages.controls.fileUpload.dropzoneLabel"
                style="width: 100%; max-width: 240px"
              />
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkFileUpload</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.fileUpload.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'file-upload')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkImage fit="cover" shape="rounded" style="width: 96px; height: 64px">
                  <img :src="demoLandscapeSrc" :alt="messages.controls.image.altLandscape" />
                </VfkImage>
                <VfkImage fit="cover" shape="circular" style="width: 64px; height: 64px">
                  <img :src="demoLandscapeSrc" alt="" />
                </VfkImage>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkImage</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.image.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'image')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkInput
                v-model="miniInput"
                :placeholder="messages.controls.input.searchPlaceholder"
                style="width: 100%; max-width: 260px"
              >
                <template #start><DemoIcons name="search" :size="15" /></template>
              </VfkInput>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkInput</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.input.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'input')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-stack">
                <VfkLabel required>{{ messages.controls.label.fieldLabel }}</VfkLabel>
                <VfkLabel size="small" weight="semibold">Small & semibold</VfkLabel>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkLabel</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.label.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'label')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-stack">
                <VfkLink href="https://example.com">{{ messages.controls.link.sampleText }}</VfkLink>
                <VfkLink href="https://example.com" appearance="subtle">
                  {{ messages.controls.link.sampleText }}
                  <template #end><DemoIcons name="arrow-right" :size="14" /></template>
                </VfkLink>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkLink</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.link.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'link')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkMenu>
                <template #trigger>
                  <VfkMenuButton size="medium">
                    <template #start><DemoIcons name="menu" :size="14" /></template>
                    {{ messages.controls.menu.triggerLabel }}
                  </VfkMenuButton>
                </template>
                <VfkMenuList>
                  <VfkMenuItem value="new" :label="messages.controls.menu.itemNew" />
                  <VfkMenuItem value="copy" :label="messages.controls.menu.itemCopy" />
                </VfkMenuList>
              </VfkMenu>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkMenu</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.menu.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'menu')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkMessageBar intent="success" :icon="true">
                {{ messages.controls.messageBar.sampleSuccess }}
              </VfkMessageBar>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkMessageBar</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.messageBar.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'message-bar')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="vfk-message-bubble vfk-message-bubble--success" style="position: static; filter: none">
                <span class="vfk-message-bubble__text">{{ messages.controls.messageBubble.sampleSuccess }}</span>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkMessageBubble</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.messageBubble.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'message-bubble')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkNavDropdown
                  v-model="cardNavDropdownOpen"
                  :label="messages.controls.navDropdown.navProducts"
                  href="#products"
                  active
                  @trigger-click="$event.preventDefault()"
                >
                  <VfkNavDropdownItem
                    href="#overview"
                    active
                    @click="$event.preventDefault()"
                  >
                    {{ messages.controls.navDropdown.itemOverview }}
                  </VfkNavDropdownItem>
                  <VfkNavDropdownItem
                    href="#analytics"
                    @click="$event.preventDefault()"
                  >
                    {{ messages.controls.navDropdown.itemAnalytics }}
                  </VfkNavDropdownItem>
                </VfkNavDropdown>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkNavDropdown</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.navDropdown.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'nav-dropdown')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkPopover v-model="cardPopoverOpen" with-arrow aria-label="Popover">
                  <VfkButton appearance="secondary">
                    {{ messages.controls.popover.playgroundTrigger }}
                  </VfkButton>
                  <template #content>
                    <div class="demo-stack" style="gap: 6px; max-width: 220px">
                      <strong style="font-size: 14px">{{ messages.controls.popover.sampleContentTitle }}</strong>
                      <p style="margin: 0; color: var(--colorNeutralForeground3)">
                        {{ messages.controls.popover.sampleContentBody }}
                      </p>
                    </div>
                  </template>
                </VfkPopover>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkPopover</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.popover.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'popover')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div style="width: 100%; max-width: 220px">
                <VfkProgressBar :value="64" thickness="large" aria-label="64%" />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkProgressBar</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.progressBar.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'progress-bar')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkRatingDisplay :value="4.5" aria-label="4.5 / 5" />
                <VfkRatingDisplay :value="3.5" color="brand" :count="1234" aria-label="3.5 / 5" />
                <VfkRatingDisplay :value="5" size="small" compact aria-label="5 / 5" />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkRatingDisplay</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.ratingDisplay.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'rating-display')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkRadioGroup v-model="miniRadio" orientation="horizontal">
                <VfkRadio value="standard" :label="messages.controls.radio.optStandard" />
                <VfkRadio value="fast" :label="messages.controls.radio.optFast" />
              </VfkRadioGroup>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkRadioGroup</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.radio.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'radio')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkSearchBox
                v-model="miniSearch"
                :placeholder="messages.controls.searchBox.placeholder"
                :dismiss-label="messages.controls.searchBox.dismissLabel"
                style="width: 100%; max-width: 260px"
              />
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkSearchBox</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.searchBox.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'search-box')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkSelect
                v-model="miniSelect"
                :placeholder="messages.controls.select.placeholder"
                style="width: 100%; max-width: 240px"
              >
                <VfkOption value="overview">{{ messages.controls.select.optOverview }}</VfkOption>
                <VfkOption value="components">{{ messages.controls.select.optComponents }}</VfkOption>
                <VfkOption value="tokens">{{ messages.controls.select.optTokens }}</VfkOption>
              </VfkSelect>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkSelect</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.select.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'select')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div style="width: 100%; max-width: 240px">
                <VfkSkeleton animation="wave" :label="messages.controls.skeleton.labelLoading">
                  <div style="display: flex; gap: 10px; align-items: flex-start">
                    <VfkSkeletonItem shape="circle" :size="32" />
                    <div style="flex: 1; display: flex; flex-direction: column; gap: 6px">
                      <VfkSkeletonItem :size="12" style="width: 55%" />
                      <VfkSkeletonItem :size="12" style="width: 85%" />
                      <VfkSkeletonItem :size="12" style="width: 70%" />
                    </div>
                  </div>
                </VfkSkeleton>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkSkeleton</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.skeleton.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'skeleton')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div style="width: 100%; max-width: 220px">
                <VfkSlider :model-value="45" style="width: 100%" aria-label="Slider" />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkSlider</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.slider.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'slider')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div style="width: 100%; max-width: 180px">
                <VfkSpinButton
                  v-model="miniSpin"
                  :min="0"
                  :max="32"
                  :increment-label="messages.controls.spinButton.labelIncrement"
                  :decrement-label="messages.controls.spinButton.labelDecrement"
                />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkSpinButton</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.spinButton.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'spin-button')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkSpinner size="small" :aria-label="messages.controls.spinner.labelLoading" />
                <VfkSpinner size="medium" :aria-label="messages.controls.spinner.labelLoading" />
                <div class="demo-spinner-brand">
                  <VfkSpinner size="small" appearance="inverted" :aria-label="messages.controls.spinner.labelLoading" />
                </div>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkSpinner</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.spinner.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'spinner')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkSwatchPicker
                v-model="miniSwatch"
                shape="rounded"
                :aria-label="messages.controls.swatchPicker.ariaLabel"
              >
                <VfkColorSwatch value="#d13438" :label="messages.controls.swatchPicker.colorRed" />
                <VfkColorSwatch value="#107c10" :label="messages.controls.swatchPicker.colorGreen" />
                <VfkColorSwatch value="#0f6cbd" :label="messages.controls.swatchPicker.colorBlue" />
                <VfkColorSwatch value="#744da9" :label="messages.controls.swatchPicker.colorViolet" />
              </VfkSwatchPicker>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkSwatchPicker</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.swatchPicker.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'swatch-picker')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkSwitch v-model="miniSwitch" :label="messages.controls.switch.sampleLabel" />
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkSwitch</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.switch.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'switch')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkTabList v-model="miniTab" size="small">
                <VfkTab value="overview" :label="messages.controls.tabs.tabOverview" />
                <VfkTab value="specs" :label="messages.controls.tabs.tabSpecs" />
              </VfkTabList>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkTabList</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.tabs.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'tabs')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkTable
                :columns="miniTableColumns"
                :items="miniTableRows"
                row-key="id"
                size="extra-small"
                :selected-keys="[2]"
                selected-appearance="brand"
              />
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkTable</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.table.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'table')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row" style="justify-content: center">
                <VfkTag appearance="filled">Fluent 2</VfkTag>
                <VfkTag appearance="brand">Vue 3</VfkTag>
                <VfkInteractionTag selected>Accessibility</VfkInteractionTag>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkTag</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.tag.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'tag')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <VfkTextarea
                v-model="miniTextarea"
                size="small"
                block
                :placeholder="messages.controls.textarea.placeholder"
              />
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkTextarea</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.textarea.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'textarea')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkToggleButton v-model="miniToggle" appearance="primary" size="medium">
                  <template #start><DemoIcons name="sparkle" :size="14" /></template>
                  {{ messages.controls.toggleButton.sampleLabel }}
                </VfkToggleButton>
                <VfkToggleButton :model-value="false" appearance="outline" size="medium">
                  {{ messages.controls.toggleButton.toolbarFilter }}
                </VfkToggleButton>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkToggleButton</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.toggleButton.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'toggle-button')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div class="demo-row">
                <VfkTooltip :text="messages.controls.tooltip.triggerLabel">
                  <VfkButton appearance="secondary" size="small">
                    {{ messages.controls.tooltip.triggerLabel }}
                  </VfkButton>
                </VfkTooltip>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkTooltip</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.tooltip.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'tooltip')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>

          <article class="demo-catalog-card">
            <div class="demo-catalog-card__preview">
              <div style="width: 100%; max-width: 240px">
                <VfkTree v-model="miniTree" size="small">
                  <VfkTreeItem
                    value="tree-root"
                    :label="messages.controls.tree.groupComponents"
                    :selectable="false"
                    expanded
                  >
                    <VfkTreeItem value="tree-a" :label="messages.controls.tree.nodeButton" />
                    <VfkTreeItem value="tree-b" :label="messages.controls.tree.nodeTree" />
                  </VfkTreeItem>
                </VfkTree>
              </div>
            </div>
            <div class="demo-catalog-card__body">
              <div>
                <h3 class="demo-catalog-card__title">VfkTree</h3>
                <p class="demo-catalog-card__desc">{{ messages.controls.tree.catalogDesc }}</p>
              </div>
              <VfkButton appearance="subtle" size="small" @click="emit('navigate', 'tree')">
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>
        </div>
      </section>

      <!-- 主题、品牌色与材质实时预览 -->
      <section id="intro-theming" class="demo-section">
        <div class="demo-section__head">
          <div>
            <h2 class="demo-section__title">{{ messages.overview.themingTitle }}</h2>
            <p class="demo-section__sub">
              {{ messages.overview.themingSubPrefix }}
              <code class="demo-inline-code">{{ resolvedTheme }}</code>
              {{ messages.overview.themingSubMid }}
              <code class="demo-inline-code">VfkThemeProvider</code>
              {{ messages.overview.themingSubSuffix }}
            </p>
          </div>
        </div>

        <div class="demo-composite-card">
          <div class="demo-stack">
            <div
              class="demo-brand-pills"
              role="group"
              :aria-label="messages.overview.brandGroupAriaLabel"
            >
              <button
                v-for="preset in demoBrandPresets"
                :key="preset.id"
                type="button"
                class="demo-brand-pill"
                :class="{ 'demo-brand-pill--active': activePresetId === preset.id }"
                :aria-pressed="activePresetId === preset.id"
                @click="selectBrand(preset)"
              >
                <span class="demo-brand-pill__dot" :style="{ background: preset.swatch }" />
                <span>{{ messages.brands[preset.id] }}</span>
              </button>
            </div>

            <div class="demo-radius-controls">
              <div
                class="demo-brand-pills"
                role="group"
                :aria-label="messages.overview.radiusGroupAriaLabel"
              >
                <button
                  v-for="preset in demoRadiusPresets"
                  :key="preset.id"
                  type="button"
                  class="demo-brand-pill"
                  :class="{ 'demo-brand-pill--active': activeRadiusPresetId === preset.id }"
                  :aria-pressed="activeRadiusPresetId === preset.id"
                  @click="selectRadiusPreset(preset.id)"
                >
                  <span>{{ messages.radiusPresets[preset.id] }}</span>
                </button>
              </div>

              <div class="demo-radius-spin-group">
                <span class="demo-radius-spin-label">{{ messages.overview.radiusCustomLabel }}</span>
                <VfkSpinButton
                  class="demo-radius-spin-input"
                  :model-value="activeRadiusBasePx"
                  :min="0"
                  :max="32"
                  :step="1"
                  :precision="0"
                  size="small"
                  :aria-label="messages.overview.radiusCustomLabel"
                  @update:model-value="handleRadiusBaseChange"
                />
                <VfkButton
                  appearance="subtle"
                  size="small"
                  :disabled="activeBrand === null && activeRadius === null"
                  @click="resetThemeOverrides()"
                >
                  {{ messages.overview.radiusResetLabel }}
                </VfkButton>
              </div>
            </div>

            <div class="demo-radius-readout">
              <span>{{ messages.overview.radiusResolvedLabel }}:</span>
              <span
                v-for="item in resolvedRadiusPreview"
                :key="item.key"
                class="demo-radius-readout__item"
              >
                <span>{{ item.label }}</span>
                <span class="demo-radius-readout__value">{{ item.value }}</span>
              </span>
            </div>

            <div class="demo-theme-split">
              <VfkThemeProvider theme="light" class="demo-theme-pane vfk-surface-mica">
                <div class="demo-theme-pane__head">
                  <span class="demo-theme-pane__title">VfkThemeProvider · Light</span>
                  <span class="demo-tag demo-tag--brand">{{ messages.overview.scopedLightTag }}</span>
                </div>
                <div class="demo-stack">
                  <VfkInput v-model="scopedLightInput" size="small" />
                  <div class="demo-row" style="justify-content: space-between; align-items: center">
                    <VfkCheckbox v-model="scopedLightCheck" :label="messages.controls.checkbox.optA" />
                    <VfkButton appearance="primary" size="small">Primary</VfkButton>
                  </div>
                </div>
              </VfkThemeProvider>

              <VfkThemeProvider theme="dark" class="demo-theme-pane vfk-surface-mica">
                <div class="demo-theme-pane__head">
                  <span class="demo-theme-pane__title">VfkThemeProvider · Dark</span>
                  <span class="demo-tag demo-tag--brand">{{ messages.overview.scopedDarkTag }}</span>
                </div>
                <div class="demo-stack">
                  <VfkInput v-model="scopedDarkInput" size="small" />
                  <div class="demo-row" style="justify-content: space-between; align-items: center">
                    <VfkCheckbox v-model="scopedDarkCheck" :label="messages.controls.checkbox.optA" />
                    <VfkButton appearance="primary" size="small">Primary</VfkButton>
                  </div>
                </div>
              </VfkThemeProvider>
            </div>
          </div>
        </div>
      </section>

      <!-- Shadow DOM 样式覆盖规范 -->
      <section id="intro-shadow-rules" class="demo-section">
        <div class="demo-section__head">
          <div>
            <h2 class="demo-section__title">{{ messages.overview.shadowTitle }}</h2>
            <p class="demo-section__sub">{{ messages.overview.shadowSub }}</p>
          </div>
        </div>

        <div class="demo-spec-grid">
          <article
            v-for="rule in messages.overview.shadowRules"
            :key="rule.level"
            class="demo-spec-card"
          >
            <div class="demo-spec-card__head">
              <span class="demo-tag demo-tag--brand">{{ rule.level }}</span>
              <h3 class="demo-catalog-card__title">{{ rule.title }}</h3>
            </div>
            <p class="demo-catalog-card__desc">{{ rule.desc }}</p>
            <code class="demo-inline-code demo-spec-card__code">{{ rule.sample }}</code>
          </article>
        </div>
      </section>

      <!-- 按需封装路线 -->
      <section id="intro-roadmap" class="demo-section">
        <div class="demo-section__head">
          <div>
            <h2 class="demo-section__title">{{ messages.overview.roadmapTitle }}</h2>
            <p class="demo-section__sub">{{ messages.overview.roadmapSub }}</p>
          </div>
        </div>

        <div class="demo-roadmap-grid">
          <article
            v-for="item in messages.overview.roadmapItems"
            :key="item.name"
            class="demo-roadmap-card"
            :class="{ 'demo-roadmap-card--done': item.status === 'done' }"
          >
            <div class="demo-roadmap-card__top">
              <span class="demo-catalog-card__title">{{ item.name }}</span>
              <span
                class="demo-tag"
                :class="item.status === 'done' ? 'demo-tag--success' : undefined"
              >
                {{
                  item.status === 'done'
                    ? messages.overview.roadmapStatusDone
                    : messages.overview.roadmapStatusPlanned
                }}
              </span>
            </div>
            <p class="demo-catalog-card__desc">{{ item.desc }}</p>
            <div class="demo-roadmap-card__foot">
              <code class="demo-inline-code">{{ item.tag }}</code>
              <VfkButton
                v-if="item.page"
                appearance="subtle"
                size="small"
                @click="emit('navigate', item.page)"
              >
                {{ messages.controls.viewDocs }}
                <template #end><DemoIcons name="arrow-right" :size="14" /></template>
              </VfkButton>
            </div>
          </article>
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
