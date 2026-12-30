<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkCheckbox,
  VfkNavDropdown,
  VfkNavDropdownItem,
  type PopoverPlacement,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoIcons from '../components/DemoIcons.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()
const t = computed(() => messages.value.controls.navDropdown)

const playgroundOpen = ref(false)
const playgroundActive = ref(true)
const playgroundDisabled = ref(false)
const touchFirstTapOpens = ref(true)
const closeOnSelect = ref(true)
const placement = ref<PopoverPlacement>('bottom-start')
const lastAction = ref('')

const placements: PopoverPlacement[] = [
  'bottom-start',
  'bottom',
  'bottom-end',
  'top-start',
  'top',
  'top-end',
]

function recordAction(label: string, event?: MouseEvent) {
  if (event) {
    event.preventDefault()
  }
  lastAction.value = label
}

const tocItems = computed<TocItem[]>(() => [
  { id: 'nav-dropdown-playground', label: messages.value.controls.playground },
  { id: 'nav-dropdown-navbar', label: t.value.secNavbar },
  { id: 'nav-dropdown-button', label: t.value.secButton },
  { id: 'nav-dropdown-api', label: 'API' },
])

const playgroundCode = computed(() => `<VfkNavDropdown
  v-model="open"
  label="${t.value.navProducts}"
  href="#products"
  placement="${placement.value}"${playgroundActive.value ? '\n  active' : ''}${playgroundDisabled.value ? '\n  disabled' : ''}${touchFirstTapOpens.value ? '' : '\n  :touch-first-tap-opens="false"'}${closeOnSelect.value ? '' : '\n  :close-on-select="false"'}
>
  <VfkNavDropdownItem href="#overview" description="${t.value.itemOverviewDesc}">
    ${t.value.itemOverview}
  </VfkNavDropdownItem>
  <VfkNavDropdownItem href="#analytics" description="${t.value.itemAnalyticsDesc}">
    ${t.value.itemAnalytics}
  </VfkNavDropdownItem>
</VfkNavDropdown>`)

const navbarCode = computed(() => `<nav class="nav-bar" aria-label="${t.value.navbarAria}">
  <VfkNavDropdown label="${t.value.navProducts}" href="#products" active>
    <VfkNavDropdownItem href="#overview" active description="${t.value.itemOverviewDesc}">
      <template #start><DemoIcons name="grid" :size="16" /></template>
      ${t.value.itemOverview}
    </VfkNavDropdownItem>
    <VfkNavDropdownItem href="#analytics" description="${t.value.itemAnalyticsDesc}">
      <template #start><DemoIcons name="layers" :size="16" /></template>
      ${t.value.itemAnalytics}
    </VfkNavDropdownItem>
  </VfkNavDropdown>

  <VfkNavDropdown label="${t.value.navSolutions}" href="#solutions">
    <VfkNavDropdownItem href="#enterprise">${t.value.itemEnterprise}</VfkNavDropdownItem>
    <VfkNavDropdownItem href="#teams">${t.value.itemTeams}</VfkNavDropdownItem>
  </VfkNavDropdown>

  <VfkNavDropdown aria-label="${t.value.navResources}">
    <template #trigger>
      <a class="vfk-nav-dropdown__trigger" href="#resources">${t.value.navResources}</a>
    </template>
    <VfkNavDropdownItem href="#docs">${t.value.itemDocs}</VfkNavDropdownItem>
    <VfkNavDropdownItem href="#roadmap" disabled>${t.value.itemRoadmap}</VfkNavDropdownItem>
  </VfkNavDropdown>
</nav>`)

const buttonCode = computed(() => `<VfkNavDropdown label="${t.value.btnActions}">
  <VfkNavDropdownItem @click="onAction('create')">${t.value.actionCreate}</VfkNavDropdownItem>
  <VfkNavDropdownItem @click="onAction('export')">${t.value.actionExport}</VfkNavDropdownItem>
  <VfkNavDropdownItem disabled>${t.value.actionArchive}</VfkNavDropdownItem>
</VfkNavDropdown>`)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'boolean',
    defaultValue: 'undefined',
    description: t.value.apiModelValue,
  },
  {
    name: 'label',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiLabel,
  },
  {
    name: 'href / target / rel',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiHref,
  },
  {
    name: 'active',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiActive,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiDisabled,
  },
  {
    name: 'placement',
    type: 'PopoverPlacement',
    defaultValue: "'bottom-start'",
    description: t.value.apiPlacement,
  },
  {
    name: 'offset',
    type: 'number',
    defaultValue: '4',
    description: t.value.apiOffset,
  },
  {
    name: 'hoverCloseDelay',
    type: 'number',
    defaultValue: '160',
    description: t.value.apiHoverCloseDelay,
  },
  {
    name: 'touchFirstTapOpens',
    type: 'boolean',
    defaultValue: 'true',
    description: t.value.apiTouchFirstTapOpens,
  },
  {
    name: 'closeOnSelect',
    type: 'boolean',
    defaultValue: 'true',
    description: t.value.apiCloseOnSelect,
  },
  {
    name: 'teleport',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiTeleport,
  },
  {
    name: 'surfaceClass / surfaceStyle',
    type: 'PopoverSurfaceClass / StyleValue',
    defaultValue: 'undefined',
    description: t.value.apiSurface,
  },
  {
    name: 'ariaLabel',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiAriaLabel,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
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
    name: '@trigger-click',
    type: '(event: MouseEvent) => void',
    description: t.value.apiTriggerClick,
  },
  {
    name: '#trigger',
    type: 'slot ({ open, toggle, close })',
    description: t.value.apiSlotTrigger,
  },
  {
    name: '#start',
    type: 'slot',
    description: t.value.apiSlotStart,
  },
  {
    name: '#default',
    type: 'slot ({ close })',
    description: t.value.apiSlotDefault,
  },
])

const itemPropRows = computed<ApiRow[]>(() => [
  {
    name: 'href / target / rel',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiItemHref,
  },
  {
    name: 'active',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiItemActive,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: t.value.apiItemDisabled,
  },
  {
    name: 'description',
    type: 'string',
    defaultValue: 'undefined',
    description: t.value.apiItemDescription,
  },
])

const itemEventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@click',
    type: '(event: MouseEvent) => void',
    description: t.value.apiItemClick,
  },
  {
    name: '#start / #default / #description / #end',
    type: 'slots',
    description: t.value.apiItemSlots,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">NavDropdown</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkNavDropdown</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ t.desc }}</p>
      </header>

      <section id="nav-dropdown-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div class="demo-row" style="gap: 12px; align-items: center; flex-wrap: wrap">
              <VfkNavDropdown
                v-model="playgroundOpen"
                :label="t.navProducts"
                href="#products"
                :active="playgroundActive"
                :disabled="playgroundDisabled"
                :placement="placement"
                :touch-first-tap-opens="touchFirstTapOpens"
                :close-on-select="closeOnSelect"
                @trigger-click="recordAction(t.navProducts, $event)"
              >
                <template #start>
                  <DemoIcons name="grid" :size="15" />
                </template>
                <VfkNavDropdownItem
                  href="#overview"
                  active
                  :description="t.itemOverviewDesc"
                  @click="recordAction(t.itemOverview, $event)"
                >
                  <template #start><DemoIcons name="grid" :size="16" /></template>
                  {{ t.itemOverview }}
                </VfkNavDropdownItem>
                <VfkNavDropdownItem
                  href="#analytics"
                  :description="t.itemAnalyticsDesc"
                  @click="recordAction(t.itemAnalytics, $event)"
                >
                  <template #start><DemoIcons name="layers" :size="16" /></template>
                  {{ t.itemAnalytics }}
                </VfkNavDropdownItem>
              </VfkNavDropdown>
            </div>
          </template>

          <template #readout>
            <span>{{ t.stateLabel }}:</span>
            <code class="demo-inline-code">{{ playgroundOpen ? t.stateOpen : t.stateClosed }}</code>
            <span>{{ t.lastActionLabel }}:</span>
            <code class="demo-inline-code">{{ lastAction || t.lastActionNone }}</code>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="nav-dropdown-placement">placement</label>
              <select id="nav-dropdown-placement" v-model="placement" class="demo-native-select">
                <option v-for="item in placements" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>
            <VfkCheckbox v-model="playgroundActive" label="active" />
            <VfkCheckbox v-model="playgroundDisabled" label="disabled" />
            <VfkCheckbox v-model="touchFirstTapOpens" label="touchFirstTapOpens" />
            <VfkCheckbox v-model="closeOnSelect" label="closeOnSelect" />
          </template>
        </DemoPlayground>
      </section>

      <section id="nav-dropdown-navbar" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secNavbar }}</h2>
        </div>

        <DemoCard :title="t.cardNavbarTitle" :description="t.cardNavbarDesc" :code="navbarCode" full>
          <nav class="demo-nav-bar" :aria-label="t.navbarAria">
            <VfkNavDropdown
              :label="t.navProducts"
              href="#products"
              active
              @trigger-click="recordAction(t.navProducts, $event)"
            >
              <VfkNavDropdownItem
                href="#overview"
                active
                :description="t.itemOverviewDesc"
                @click="recordAction(t.itemOverview, $event)"
              >
                <template #start><DemoIcons name="grid" :size="16" /></template>
                {{ t.itemOverview }}
                <template #end>
                  <span class="demo-tag demo-tag--brand">{{ t.badgeCurrent }}</span>
                </template>
              </VfkNavDropdownItem>
              <VfkNavDropdownItem
                href="#analytics"
                :description="t.itemAnalyticsDesc"
                @click="recordAction(t.itemAnalytics, $event)"
              >
                <template #start><DemoIcons name="layers" :size="16" /></template>
                {{ t.itemAnalytics }}
              </VfkNavDropdownItem>
            </VfkNavDropdown>

            <VfkNavDropdown
              :label="t.navSolutions"
              href="#solutions"
              @trigger-click="recordAction(t.navSolutions, $event)"
            >
              <VfkNavDropdownItem
                href="#enterprise"
                :description="t.itemEnterpriseDesc"
                @click="recordAction(t.itemEnterprise, $event)"
              >
                {{ t.itemEnterprise }}
              </VfkNavDropdownItem>
              <VfkNavDropdownItem
                href="#teams"
                :description="t.itemTeamsDesc"
                @click="recordAction(t.itemTeams, $event)"
              >
                {{ t.itemTeams }}
              </VfkNavDropdownItem>
            </VfkNavDropdown>

            <VfkNavDropdown
              :aria-label="t.navResources"
              @trigger-click="recordAction(t.navResources, $event)"
            >
              <template #trigger>
                <a
                  class="vfk-nav-dropdown__trigger"
                  href="#resources"
                  @click.prevent
                >
                  <span class="vfk-nav-dropdown__label">{{ t.navResources }}</span>
                </a>
              </template>
              <VfkNavDropdownItem
                href="#docs"
                @click="recordAction(t.itemDocs, $event)"
              >
                <template #start><DemoIcons name="file" :size="16" /></template>
                {{ t.itemDocs }}
              </VfkNavDropdownItem>
              <VfkNavDropdownItem href="#roadmap" disabled>
                <template #start><DemoIcons name="sparkle" :size="16" /></template>
                {{ t.itemRoadmap }}
              </VfkNavDropdownItem>
            </VfkNavDropdown>
          </nav>
        </DemoCard>
      </section>

      <section id="nav-dropdown-button" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secButton }}</h2>
        </div>

        <DemoCard :title="t.cardButtonTitle" :description="t.cardButtonDesc" :code="buttonCode" full>
          <div class="demo-row" style="gap: 12px; align-items: center; flex-wrap: wrap">
            <VfkNavDropdown :label="t.btnActions">
              <VfkNavDropdownItem @click="recordAction(t.actionCreate)">
                <template #start><DemoIcons name="plus" :size="16" /></template>
                {{ t.actionCreate }}
              </VfkNavDropdownItem>
              <VfkNavDropdownItem @click="recordAction(t.actionExport)">
                <template #start><DemoIcons name="copy" :size="16" /></template>
                {{ t.actionExport }}
              </VfkNavDropdownItem>
              <VfkNavDropdownItem disabled>
                {{ t.actionArchive }}
              </VfkNavDropdownItem>
            </VfkNavDropdown>

            <span class="demo-inline-code">
              {{ t.lastActionLabel }}: {{ lastAction || t.lastActionNone }}
            </span>
          </div>
        </DemoCard>
      </section>

      <section id="nav-dropdown-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkNavDropdown Props" :rows="propRows" />
          <DemoApiTable
            :title="`VfkNavDropdown ${messages.controls.eventsSlots}`"
            :kind-label="messages.controls.eventsSlots"
            :rows="eventSlotRows"
            :show-default="false"
          />
          <DemoApiTable title="VfkNavDropdownItem Props" :rows="itemPropRows" />
          <DemoApiTable
            :title="`VfkNavDropdownItem ${messages.controls.eventsSlots}`"
            :kind-label="messages.controls.eventsSlots"
            :rows="itemEventSlotRows"
            :show-default="false"
          />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
