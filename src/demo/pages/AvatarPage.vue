<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkAvatar,
  VfkBadge,
  VfkCounterBadge,
  VfkInput,
  type AvatarActive,
  type AvatarAppearance,
  type AvatarColor,
  type AvatarShape,
  type AvatarSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'avatar-playground', label: messages.value.controls.playground },
  { id: 'avatar-content', label: messages.value.controls.avatar.secContent },
  { id: 'avatar-colors', label: messages.value.controls.avatar.secColors },
  { id: 'avatar-sizes', label: messages.value.controls.avatar.secSizes },
  { id: 'avatar-active', label: messages.value.controls.avatar.secActive },
  { id: 'avatar-api', label: 'API' },
])

const name = ref('Ada Lovelace')
const size = ref<AvatarSize>(48)
const color = ref<AvatarColor>('colorful')
const shape = ref<AvatarShape>('circular')
const active = ref<AvatarActive | 'none'>('active')
const appearance = ref<AvatarAppearance>('ring')

const sizes: AvatarSize[] = [16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96, 120, 128]
const namedColors: AvatarColor[] = ['red', 'blue', 'purple', 'teal', 'gold', 'plum']
const colorOptions: AvatarColor[] = ['neutral', 'brand', 'colorful', 'red', 'blue', 'purple', 'teal', 'gold']
const activeOptions: AvatarActive[] = ['active', 'inactive']
const appearanceOptions: AvatarAppearance[] = ['ring', 'shadow', 'ring-shadow']

const sampleImage =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f6cbd"/><stop offset="100%" stop-color="#744da9"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="25" r="11" fill="#ffffff" opacity="0.9"/><path d="M12 60c2-13 10-20 20-20s18 7 20 20Z" fill="#ffffff" opacity="0.9"/></svg>',
  )

const playgroundCode = computed(() => {
  const attrs = [`name="${name.value}"`, `:size="${size.value}"`, `color="${color.value}"`]
  if (shape.value !== 'circular') attrs.push(`shape="${shape.value}"`)
  if (active.value !== 'none') attrs.push(`active="${active.value}"`)
  if (active.value !== 'none' && appearance.value !== 'ring') {
    attrs.push(`appearance="${appearance.value}"`)
  }
  return `<VfkAvatar ${attrs.join(' ')} />`
})

const contentCode = computed(
  () => `<VfkAvatar name="${messages.value.controls.avatar.sampleName}" :size="56" />
<VfkAvatar name="${messages.value.controls.avatar.sampleName}" initials="${messages.value.controls.avatar.sampleInitials}" :size="56" color="brand" />
<VfkAvatar src="avatar.png" alt="${messages.value.controls.avatar.sampleName}" :size="56" />
<VfkAvatar :size="56"><span style="font-size: 20px">🎧</span></VfkAvatar>`,
)

const colorsCode = computed(
  () => `<VfkAvatar v-for="c in ['red', 'blue', 'purple', 'teal', 'gold', 'plum']" :key="c" :name="c" :color="c" :size="40" />

<VfkAvatar name="Ada Lovelace" color="colorful" :size="40" />
<VfkAvatar name="Ada Lovelace" color="colorful" color-id="purple" :size="40" />

<VfkAvatar initials="AL" color="neutral" :size="40" />
<VfkAvatar initials="AL" color="brand" :size="40" />
<VfkAvatar initials="AL" color="brand" shape="square" :size="40" />`,
)

const sizesCode = `<VfkAvatar v-for="size in [16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96, 120, 128]" :key="size" :size="size" name="Ada Lovelace" color="colorful" />`

const activeCode = computed(
  () => `<VfkAvatar initials="${messages.value.controls.avatar.sampleInitials}" active="active" appearance="ring" :size="48" color="brand" />
<VfkAvatar initials="${messages.value.controls.avatar.sampleInitials}" active="active" appearance="shadow" :size="48" color="brand" />
<VfkAvatar initials="${messages.value.controls.avatar.sampleInitials}" active="active" appearance="ring-shadow" :size="48" color="brand" />
<VfkAvatar initials="${messages.value.controls.avatar.sampleInitials}" active="inactive" :size="48" color="neutral" />

<VfkAvatar name="Ada Lovelace" :size="48" color="brand">
  <template #badge><VfkBadge color="success">${messages.value.controls.avatar.badgeOnline}</VfkBadge></template>
</VfkAvatar>
<VfkAvatar name="Grace Hopper" :size="56" color="colorful">
  <template #badge><VfkCounterBadge :count="3" /></template>
</VfkAvatar>`,
)

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'name',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.avatar.apiName,
  },
  {
    name: 'initials',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.avatar.apiInitials,
  },
  {
    name: 'src / alt',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.avatar.apiSrc,
  },
  {
    name: 'size',
    type: '16 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 56 | 64 | 72 | 96 | 120 | 128',
    defaultValue: '32',
    description: messages.value.controls.avatar.apiSize,
  },
  {
    name: 'color / colorId',
    type: 'AvatarColor',
    defaultValue: "'neutral'",
    description: messages.value.controls.avatar.apiColor,
  },
  {
    name: 'active / appearance',
    type: "'active' | 'inactive' / 'ring' | 'shadow' | 'ring-shadow'",
    defaultValue: 'undefined',
    description: messages.value.controls.avatar.apiActive,
  },
  {
    name: 'shape',
    type: "'circular' | 'square'",
    defaultValue: "'circular'",
    description: messages.value.controls.avatar.apiShape,
  },
])

const slotRows = computed<ApiRow[]>(() => [
  {
    name: '#default / #badge',
    type: 'slot',
    description: messages.value.controls.avatar.apiSlots,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Avatar</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkAvatar</span>
            <span class="demo-tag">&lt;fluent-avatar&gt;</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.avatar.desc }}</p>
      </header>

      <section id="avatar-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <VfkAvatar
              :name="name"
              :size="size"
              :color="color"
              :shape="shape"
              :active="active === 'none' ? undefined : active"
              :appearance="active === 'none' ? undefined : appearance"
            />
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="avatar-name">name</label>
              <VfkInput id="avatar-name" v-model="name" />
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="avatar-size">size</label>
              <select id="avatar-size" v-model.number="size" class="demo-native-select">
                <option v-for="item in [32, 40, 48, 64, 96]" :key="item" :value="item">
                  {{ item }}
                </option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="avatar-color">color</label>
              <select id="avatar-color" v-model="color" class="demo-native-select">
                <option v-for="item in colorOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="avatar-shape">shape</label>
              <select id="avatar-shape" v-model="shape" class="demo-native-select">
                <option value="circular">circular</option>
                <option value="square">square</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="avatar-active-control">active</label>
              <select id="avatar-active-control" v-model="active" class="demo-native-select">
                <option value="none">none</option>
                <option v-for="item in activeOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="avatar-appearance">appearance</label>
              <select id="avatar-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearanceOptions" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="avatar-content" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.avatar.secContent }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.avatar.secContent"
          :description="messages.controls.avatar.cardContentDesc"
          :code="contentCode"
          full
        >
          <div class="demo-row">
            <div class="demo-field demo-field--center">
              <VfkAvatar :name="messages.controls.avatar.sampleName" :size="56" />
              <span class="demo-field__label">name</span>
            </div>
            <div class="demo-field demo-field--center">
              <VfkAvatar
                :name="messages.controls.avatar.sampleName"
                :initials="messages.controls.avatar.sampleInitials"
                :size="56"
                color="brand"
              />
              <span class="demo-field__label">initials</span>
            </div>
            <div class="demo-field demo-field--center">
              <VfkAvatar :src="sampleImage" :alt="messages.controls.avatar.sampleName" :size="56" />
              <span class="demo-field__label">src</span>
            </div>
            <div class="demo-field demo-field--center">
              <VfkAvatar :size="56">
                <span style="font-size: 20px">🎧</span>
              </VfkAvatar>
              <span class="demo-field__label">slot</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="avatar-colors" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.avatar.secColors }}</h2>
        </div>

        <DemoCard :title="messages.controls.avatar.secColors" :code="colorsCode" full>
          <div class="demo-stack">
            <div class="demo-row">
              <VfkAvatar
                v-for="item in namedColors"
                :key="String(item)"
                :name="String(item)"
                :color="item"
                :size="40"
              />
              <span class="demo-inline-code">{{ messages.controls.avatar.labelNamedColors }}</span>
            </div>
            <div class="demo-row">
              <VfkAvatar name="Ada Lovelace" color="colorful" :size="40" />
              <VfkAvatar name="Grace Hopper" color="colorful" :size="40" />
              <VfkAvatar name="Linus Torvalds" color="colorful" :size="40" />
              <VfkAvatar name="Ada Lovelace" color="colorful" color-id="purple" :size="40" />
              <span class="demo-inline-code">{{ messages.controls.avatar.labelColorfulHash }}</span>
            </div>
            <div class="demo-row">
              <VfkAvatar initials="AL" color="neutral" :size="40" />
              <VfkAvatar initials="AL" color="brand" :size="40" />
              <VfkAvatar initials="AL" color="brand" shape="square" :size="40" />
              <span class="demo-inline-code">neutral / brand / square</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="avatar-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.avatar.secSizes }}</h2>
        </div>

        <DemoCard :title="messages.controls.avatar.secSizes" :code="sizesCode" full>
          <div class="demo-row">
            <VfkAvatar
              v-for="item in sizes"
              :key="item"
              :size="item"
              name="Ada Lovelace"
              color="colorful"
            />
          </div>
        </DemoCard>
      </section>

      <section id="avatar-active" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.avatar.secActive }}</h2>
        </div>

        <DemoCard :title="messages.controls.avatar.secActive" :code="activeCode" full>
          <div class="demo-stack">
            <div class="demo-row">
              <div v-for="item in appearanceOptions" :key="item" class="demo-field demo-field--center">
                <VfkAvatar
                  :initials="messages.controls.avatar.sampleInitials"
                  active="active"
                  :appearance="item"
                  :size="48"
                  color="brand"
                />
                <span class="demo-field__label">{{ item }}</span>
              </div>
              <div class="demo-field demo-field--center">
                <VfkAvatar
                  :initials="messages.controls.avatar.sampleInitials"
                  active="inactive"
                  :size="48"
                  color="neutral"
                />
                <span class="demo-field__label">inactive</span>
              </div>
            </div>
            <div class="demo-row">
              <VfkAvatar name="Ada Lovelace" :size="48" color="brand">
                <template #badge><VfkBadge color="success">{{ messages.controls.avatar.badgeOnline }}</VfkBadge></template>
              </VfkAvatar>
              <VfkAvatar name="Grace Hopper" :size="56" color="colorful">
                <template #badge><VfkCounterBadge :count="3" /></template>
              </VfkAvatar>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="avatar-api" class="demo-section">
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
