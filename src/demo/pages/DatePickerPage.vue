<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkCheckbox,
  VfkDatePicker,
  type DatePickerFirstDayOfWeek,
  type DatePickerWeekdayLabels,
  type InputAppearance,
  type InputSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'date-picker-playground', label: messages.value.controls.playground },
  { id: 'date-picker-range', label: messages.value.controls.datePicker.secRangeClear },
  { id: 'date-picker-week', label: messages.value.controls.datePicker.secWeekStart },
  { id: 'date-picker-variants', label: messages.value.controls.datePicker.secAppearancesSizes },
  { id: 'date-picker-states', label: messages.value.controls.datePicker.secStatesI18n },
  { id: 'date-picker-api', label: 'API' },
])

const appearances: InputAppearance[] = ['outline', 'underline', 'filled-darker', 'filled-lighter']
const sizes: InputSize[] = ['small', 'medium', 'large']

const modelValue = ref('2026-12-20')
const appearance = ref<InputAppearance>('outline')
const size = ref<InputSize>('medium')
const firstDayOfWeek = ref<DatePickerFirstDayOfWeek>(1)
const clearable = ref(true)
const disabled = ref(false)
const readonly = ref(false)
const required = ref(false)

const rangeDate = ref('2026-12-15')
const clearableDate = ref('2026-12-20')
const mondayDate = ref('2026-12-20')
const sundayDate = ref('2026-12-20')
const customLocaleDate = ref('2026-12-20')

const enWeekdays: DatePickerWeekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const enMonths = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

function formatEnMonthTitle(year: number, month: number): string {
  return `${enMonths[month - 1] ?? String(month)} ${year}`
}

const playgroundCode = computed(() => {
  const attrs = ['v-model="date"']
  if (appearance.value !== 'outline') attrs.push(`appearance="${appearance.value}"`)
  if (size.value !== 'medium') attrs.push(`size="${size.value}"`)
  if (firstDayOfWeek.value !== 1) attrs.push(`:first-day-of-week="${firstDayOfWeek.value}"`)
  if (clearable.value) attrs.push('clearable')
  if (disabled.value) attrs.push('disabled')
  if (readonly.value) attrs.push('readonly')
  if (required.value) attrs.push('required')
  return `<VfkDatePicker ${attrs.join(' ')} />`
})

const rangeCode = `<VfkDatePicker
  v-model="date"
  min="2026-12-05"
  max="2026-12-25"
/>`

const clearableCode = `<VfkDatePicker v-model="date" clearable />`

const weekCode = `<VfkDatePicker v-model="date" :first-day-of-week="1" />
<VfkDatePicker v-model="date" :first-day-of-week="0" />`

const appearanceCode = `<VfkDatePicker appearance="outline" />
<VfkDatePicker appearance="underline" />
<VfkDatePicker appearance="filled-darker" />
<VfkDatePicker appearance="filled-lighter" />`

const sizeCode = `<VfkDatePicker size="small" />
<VfkDatePicker size="medium" />
<VfkDatePicker size="large" />`

const stateCode = `<VfkDatePicker model-value="2026-12-20" readonly />
<VfkDatePicker model-value="2026-12-20" disabled />`

const i18nCode = `<VfkDatePicker
  v-model="date"
  :first-day-of-week="0"
  :weekday-labels="['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']"
  :format-month-title="(year, month) => \`\${enMonths[month - 1]} \${year}\`"
  today-label="Today"
  placeholder="Select a date"
  open-calendar-label="Open calendar"
  clear-label="Clear date"
  prev-month-label="Previous month"
  next-month-label="Next month"
  prev-year-label="Previous year"
  next-year-label="Next year"
/>`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'modelValue',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.datePicker.apiModelValue,
  },
  {
    name: 'min / max',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.datePicker.apiMinMax,
  },
  {
    name: 'appearance',
    type: "'outline' | 'underline' | 'filled-darker' | 'filled-lighter'",
    defaultValue: "'outline'",
    description: messages.value.controls.datePicker.apiAppearance,
  },
  {
    name: 'size',
    type: "'small' | 'medium' | 'large'",
    defaultValue: "'medium'",
    description: messages.value.controls.datePicker.apiSize,
  },
  {
    name: 'placeholder',
    type: 'string',
    defaultValue: "'YYYY-MM-DD'",
    description: messages.value.controls.datePicker.apiPlaceholder,
  },
  {
    name: 'clearable',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.datePicker.apiClearable,
  },
  {
    name: 'firstDayOfWeek',
    type: '0 | 1',
    defaultValue: '1',
    description: messages.value.controls.datePicker.apiFirstDayOfWeek,
  },
  {
    name: 'disabled / readonly / required',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.datePicker.apiFlags,
  },
  {
    name: 'invalid',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.datePicker.apiInvalid,
  },
  {
    name: 'name',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.datePicker.apiName,
  },
  {
    name: 'openCalendarLabel / clearLabel / todayLabel / prev* / next*',
    type: 'string',
    defaultValue: '简体中文默认',
    description: messages.value.controls.datePicker.apiLocaleLabels,
  },
  {
    name: 'weekdayLabels',
    type: 'DatePickerWeekdayLabels',
    defaultValue: "['日', '一', '二', '三', '四', '五', '六']",
    description: messages.value.controls.datePicker.apiWeekdayLabels,
  },
  {
    name: 'formatMonthTitle',
    type: '(year: number, month: number) => string',
    defaultValue: '`${year} 年 ${month} 月`',
    description: messages.value.controls.datePicker.apiFormatMonthTitle,
  },
])

const eventRows = computed<ApiRow[]>(() => [
  {
    name: '@update:modelValue',
    type: '(value: string) => void',
    description: messages.value.controls.datePicker.apiUpdate,
  },
  {
    name: '@change',
    type: '(value: string, event: Event) => void',
    description: messages.value.controls.datePicker.apiChange,
  },
  {
    name: '@open-change',
    type: '(open: boolean) => void',
    description: messages.value.controls.datePicker.apiOpenChange,
  },
  {
    name: 'expose',
    type: '{ el, inputRef, focus, blur, open, close, clear }',
    description: messages.value.controls.datePicker.apiExpose,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">DatePicker</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkDatePicker</span>
            <span class="demo-tag">VfkInput + VfkPopover</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.datePicker.desc }}</p>
      </header>

      <section id="date-picker-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div style="width: 100%; max-width: 260px">
              <VfkDatePicker
                v-model="modelValue"
                :appearance="appearance"
                :size="size"
                :first-day-of-week="firstDayOfWeek"
                :clearable="clearable"
                :disabled="disabled"
                :readonly="readonly"
                :required="required"
                :open-calendar-label="messages.controls.datePicker.openBtnLabel"
                :clear-label="messages.controls.datePicker.clearBtnLabel"
                :placeholder="messages.controls.datePicker.sampleLabel"
              />
            </div>
          </template>

          <template #readout>
            <span>v-model: <code class="demo-inline-code">{{ JSON.stringify(modelValue) }}</code></span>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="dp-appearance">appearance</label>
              <select id="dp-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="dp-size">size</label>
              <select id="dp-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="dp-week">firstDayOfWeek</label>
              <select id="dp-week" v-model.number="firstDayOfWeek" class="demo-native-select">
                <option :value="1">1 (Monday)</option>
                <option :value="0">0 (Sunday)</option>
              </select>
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="clearable" label="clearable" />
              <VfkCheckbox v-model="disabled" label="disabled" />
              <VfkCheckbox v-model="readonly" label="readonly" />
              <VfkCheckbox v-model="required" label="required" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="date-picker-range" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.datePicker.secRangeClear }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard
            :title="messages.controls.datePicker.cardRangeTitle"
            :description="messages.controls.datePicker.cardRangeDesc"
            :code="rangeCode"
          >
            <div style="max-width: 260px">
              <VfkDatePicker v-model="rangeDate" min="2026-12-05" max="2026-12-25" />
            </div>
          </DemoCard>

          <DemoCard
            :title="messages.controls.datePicker.cardClearableTitle"
            :description="messages.controls.datePicker.cardClearableDesc"
            :code="clearableCode"
          >
            <div class="demo-stack" style="max-width: 260px">
              <VfkDatePicker v-model="clearableDate" clearable />
              <span class="demo-card__desc">
                <code class="demo-inline-code">{{ JSON.stringify(clearableDate) }}</code>
              </span>
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="date-picker-week" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.datePicker.secWeekStart }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard :title="messages.controls.datePicker.cardWeekMondayTitle" :code="weekCode">
            <div style="max-width: 260px">
              <VfkDatePicker v-model="mondayDate" :first-day-of-week="1" />
            </div>
          </DemoCard>

          <DemoCard :title="messages.controls.datePicker.cardWeekSundayTitle" :code="weekCode">
            <div style="max-width: 260px">
              <VfkDatePicker v-model="sundayDate" :first-day-of-week="0" />
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="date-picker-variants" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.datePicker.secAppearancesSizes }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard :title="messages.controls.datePicker.cardAppearancesTitle" :code="appearanceCode">
            <div class="demo-stack" style="max-width: 260px">
              <VfkDatePicker appearance="outline" model-value="2026-12-20" />
              <VfkDatePicker appearance="underline" model-value="2026-12-20" />
              <VfkDatePicker appearance="filled-darker" model-value="2026-12-20" />
              <VfkDatePicker appearance="filled-lighter" model-value="2026-12-20" />
            </div>
          </DemoCard>

          <DemoCard :title="messages.controls.datePicker.cardSizesTitle" :code="sizeCode">
            <div class="demo-stack" style="max-width: 260px">
              <VfkDatePicker size="small" model-value="2026-12-20" />
              <VfkDatePicker size="medium" model-value="2026-12-20" />
              <VfkDatePicker size="large" model-value="2026-12-20" />
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="date-picker-states" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.datePicker.secStatesI18n }}</h2>
        </div>

        <div class="demo-cards-grid">
          <DemoCard :title="messages.controls.datePicker.cardStatesTitle" :code="stateCode">
            <div class="demo-stack" style="max-width: 260px">
              <div class="demo-field">
                <span class="demo-field__label">{{ messages.controls.datePicker.labelDisabled }}</span>
                <VfkDatePicker model-value="2026-12-20" disabled />
              </div>
              <div class="demo-field">
                <span class="demo-field__label">{{ messages.controls.datePicker.labelReadonly }}</span>
                <VfkDatePicker model-value="2026-12-20" readonly />
              </div>
            </div>
          </DemoCard>

          <DemoCard
            :title="messages.controls.datePicker.cardI18nTitle"
            :description="messages.controls.datePicker.cardI18nDesc"
            :code="i18nCode"
          >
            <div style="max-width: 260px">
              <VfkDatePicker
                v-model="customLocaleDate"
                :first-day-of-week="0"
                clearable
                :weekday-labels="enWeekdays"
                :format-month-title="formatEnMonthTitle"
                :today-label="messages.controls.datePicker.todayEnLabel"
                :placeholder="messages.controls.datePicker.placeholderEn"
                open-calendar-label="Open calendar"
                clear-label="Clear date"
                :prev-month-label="messages.controls.datePicker.prevMonthEn"
                :next-month-label="messages.controls.datePicker.nextMonthEn"
                :prev-year-label="messages.controls.datePicker.prevYearEn"
                :next-year-label="messages.controls.datePicker.nextYearEn"
              />
            </div>
          </DemoCard>
        </div>
      </section>

      <section id="date-picker-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="Props" :rows="propRows" />
          <DemoApiTable
            :title="messages.controls.eventsSlots"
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
