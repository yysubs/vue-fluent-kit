<script setup lang="ts">
import { computed, ref } from 'vue'
import { version, VfkButton, VfkNavDrawer, VfkNavItem } from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoIcons from '../components/DemoIcons.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const selected = ref('overview')
const nestedSelected = ref('overview')

const tocItems = computed<TocItem[]>(() => [
  { id: 'nav-drawer-playground', label: messages.value.controls.playground },
  { id: 'nav-drawer-basic', label: messages.value.controls.navDrawer.secBasic },
  { id: 'nav-drawer-nested', label: messages.value.controls.navDrawer.secNested },
  { id: 'nav-drawer-api', label: 'API' },
])

const playgroundCode = computed(() => `<VfkNavDrawer v-model="selected" title="Fluent 示例">
  <VfkNavItem value="overview" label="${messages.value.controls.navDrawer.itemOverview}" />
  <VfkNavItem value="components" label="${messages.value.controls.navDrawer.itemComponents}" />
  <VfkNavItem value="tokens" label="${messages.value.controls.navDrawer.itemTokens}" />
  <template #footer>v${version}</template>
</VfkNavDrawer>`)

const basicCode = computed(() => `<VfkNavDrawer v-model="selected" :title="title">
  <template #header-actions>
    <VfkButton appearance="subtle" icon-only aria-label="${messages.value.controls.navDrawer.headerActionLabel}">…</VfkButton>
  </template>
  <VfkNavItem value="overview" label="概览">
    <template #start><DemoIcons name="grid" /></template>
  </VfkNavItem>
  <VfkNavItem value="settings" label="设置">
    <template #aside><span class="count">3</span></template>
  </VfkNavItem>
</VfkNavDrawer>`)

const nestedCode = computed(() => `<VfkNavDrawer v-model="current" title="Fluent 示例">
  <VfkNavItem value="components" :label="components" :selectable="false">
    <template #items>
      <VfkNavItem value="button" label="Button" />
      <VfkNavItem value="input" label="Input" />
    </template>
  </VfkNavItem>
</VfkNavDrawer>`)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.navDrawer.apiModelValue,
  },
  {
    name: 'title',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.navDrawer.apiTitle,
  },
  {
    name: 'width',
    type: 'string',
    defaultValue: "'260px'",
    description: messages.value.controls.navDrawer.apiWidth,
  },
  {
    name: 'ariaLabel',
    type: 'string',
    defaultValue: "'主导航'",
    description: messages.value.controls.navDrawer.apiAriaLabel,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@update:modelValue',
    type: '(value: string) => void',
    description: messages.value.controls.navDrawer.apiUpdate,
  },
  {
    name: '@change',
    type: '(value: string, event: Event) => void',
    description: messages.value.controls.navDrawer.apiChange,
  },
  {
    name: '#header / #header-actions / #default / #footer',
    type: 'slots',
    description: messages.value.controls.navDrawer.apiSlots,
  },
])

const itemRows = computed<ApiRow[]>(() => [
  {
    name: 'value',
    type: 'string',
    defaultValue: '—',
    description: messages.value.controls.navDrawer.apiItemValue,
  },
  {
    name: 'label',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.navDrawer.apiItemLabel,
  },
  {
    name: 'selectable',
    type: 'boolean',
    defaultValue: 'true',
    description: messages.value.controls.navDrawer.apiItemSelectable,
  },
  {
    name: 'expanded',
    type: 'boolean',
    defaultValue: 'undefined',
    description: messages.value.controls.navDrawer.apiItemExpanded,
  },
  {
    name: '#start / #end / #aside / #items / #chevron',
    type: 'slots',
    defaultValue: '—',
    description: messages.value.controls.navDrawer.apiItemSlots,
  },
  {
    name: '@select',
    type: '(selected: boolean, event: Event) => void',
    defaultValue: '—',
    description: messages.value.controls.navDrawer.apiItemSelect,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">NavDrawer</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkNavDrawer</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.navDrawer.desc }}</p>
      </header>

      <section id="nav-drawer-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div class="demo-nav-drawer-stage">
              <VfkNavDrawer v-model="selected" :title="messages.controls.navDrawer.sampleTitle">
                <VfkNavItem value="overview" :label="messages.controls.navDrawer.itemOverview">
                  <template #start><DemoIcons name="grid" /></template>
                </VfkNavItem>
                <VfkNavItem value="components" :label="messages.controls.navDrawer.itemComponents">
                  <template #start><DemoIcons name="layers" /></template>
                </VfkNavItem>
                <VfkNavItem value="tokens" :label="messages.controls.navDrawer.itemTokens">
                  <template #start><DemoIcons name="palette" /></template>
                </VfkNavItem>
                <template #footer>
                  <span class="demo-nav-drawer__footer-text">
                    {{ messages.controls.navDrawer.sampleFooter }}
                  </span>
                </template>
              </VfkNavDrawer>
              <div class="demo-nav-drawer-stage__content">
                <span>{{ messages.controls.navDrawer.stateLabel }}</span>
                <code class="demo-inline-code">{{ selected }}</code>
              </div>
            </div>
          </template>

          <template #readout>
            <span>{{ messages.controls.navDrawer.stateLabel }}:</span>
            <code class="demo-inline-code">{{ selected || messages.controls.navDrawer.stateNone }}</code>
          </template>
        </DemoPlayground>
      </section>

      <section id="nav-drawer-basic" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.navDrawer.secBasic }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.navDrawer.cardBasicTitle"
          :description="messages.controls.navDrawer.cardBasicDesc"
          :code="basicCode"
          full
        >
          <div class="demo-nav-drawer-stage">
            <VfkNavDrawer v-model="selected" :title="messages.controls.navDrawer.sampleTitle">
              <template #header-actions>
                <VfkButton
                  appearance="subtle"
                  icon-only
                  :aria-label="messages.controls.navDrawer.headerActionLabel"
                >
                  <DemoIcons name="plus" />
                </VfkButton>
              </template>
              <VfkNavItem value="overview" :label="messages.controls.navDrawer.itemOverview">
                <template #start><DemoIcons name="grid" /></template>
              </VfkNavItem>
              <VfkNavItem value="components" :label="messages.controls.navDrawer.itemComponents">
                <template #start><DemoIcons name="layers" /></template>
              </VfkNavItem>
              <VfkNavItem value="tokens" :label="messages.controls.navDrawer.itemTokens">
                <template #start><DemoIcons name="palette" /></template>
              </VfkNavItem>
              <VfkNavItem value="settings" :label="messages.controls.navDrawer.itemSettings">
                <template #start><DemoIcons name="menu" /></template>
                <template #aside><span class="demo-nav-drawer__badge">3</span></template>
              </VfkNavItem>
            </VfkNavDrawer>
            <div class="demo-nav-drawer-stage__content">
              <span>{{ messages.controls.navDrawer.stateLabel }}</span>
              <code class="demo-inline-code">{{ selected }}</code>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="nav-drawer-nested" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.navDrawer.secNested }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.navDrawer.cardNestedTitle"
          :description="messages.controls.navDrawer.cardNestedDesc"
          :code="nestedCode"
          full
        >
          <div class="demo-nav-drawer-stage">
            <VfkNavDrawer v-model="nestedSelected" :title="messages.controls.navDrawer.sampleTitle">
              <VfkNavItem value="overview" :label="messages.controls.navDrawer.itemOverview">
                <template #start><DemoIcons name="grid" /></template>
              </VfkNavItem>
              <VfkNavItem
                value="resources"
                :label="messages.controls.navDrawer.groupResources"
                :selectable="false"
              >
                <template #start><DemoIcons name="folder" /></template>
                <template #items>
                  <VfkNavItem value="docs" :label="messages.controls.navDrawer.itemDocs" />
                  <VfkNavItem
                    value="changelog"
                    :label="messages.controls.navDrawer.itemChangelog"
                  />
                </template>
              </VfkNavItem>
              <VfkNavItem value="profile" :label="messages.controls.navDrawer.itemProfile">
                <template #start><DemoIcons name="avatar" /></template>
              </VfkNavItem>
              <VfkNavItem value="security" :label="messages.controls.navDrawer.itemSecurity">
                <template #start><DemoIcons name="label" /></template>
              </VfkNavItem>
              <template #footer>
                <span class="demo-nav-drawer__footer-text">
                  {{ messages.controls.navDrawer.sampleFooter }}
                </span>
              </template>
            </VfkNavDrawer>
            <div class="demo-nav-drawer-stage__content">
              <span>{{ messages.controls.navDrawer.stateLabel }}</span>
              <code class="demo-inline-code">{{ nestedSelected }}</code>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="nav-drawer-api" class="demo-section">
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
          <DemoApiTable title="VfkNavItem" :rows="itemRows" />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
