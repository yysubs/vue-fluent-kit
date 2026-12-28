<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { isComposingKeyEvent } from '../../utils/escape-stack'
import VfkInput from '../input/VfkInput.vue'
import VfkPopover from '../popover/VfkPopover.vue'
import type { VfkDatePickerProps } from './types'

interface DateParts {
  year: number
  month: number
  day: number
}

interface CalendarCell {
  key: string
  year: number
  month: number
  day: number
  inCurrentMonth: boolean
  isToday: boolean
  isSelected: boolean
  isDisabled: boolean
  isActive: boolean
}

interface VfkInputExpose {
  el: (HTMLElement & { value: string }) | null
  focus: () => void
  blur: () => void
  select: () => void
}

const MIN_YEAR = 1
const MAX_YEAR = 9999
const GRID_WEEK_COUNT = 6
const GRID_DAY_COUNT = 7
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
/** Tomohiko Sakamoto 星期计算算法的月份偏移表（1 月至 12 月） */
const SAKAMOTO_OFFSETS = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4] as const

const props = withDefaults(defineProps<VfkDatePickerProps>(), {
  modelValue: undefined,
  min: undefined,
  max: undefined,
  appearance: 'outline',
  size: 'medium',
  placeholder: 'YYYY-MM-DD',
  disabled: false,
  readonly: false,
  required: false,
  invalid: false,
  clearable: false,
  firstDayOfWeek: 1,
  name: undefined,
  openCalendarLabel: '打开日历',
  clearLabel: '清除日期',
  todayLabel: '今天',
  prevMonthLabel: '上个月',
  nextMonthLabel: '下个月',
  prevYearLabel: '上一年',
  nextYearLabel: '下一年',
  weekdayLabels: () => ['日', '一', '二', '三', '四', '五', '六'] as const,
  formatMonthTitle: (year: number, month: number) => `${year} 年 ${month} 月`,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string, event: Event]
  'open-change': [open: boolean]
}>()

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30
  }
  return 31
}

function isValidDateParts(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false
  }
  if (year < MIN_YEAR || year > MAX_YEAR) {
    return false
  }
  if (month < 1 || month > 12) {
    return false
  }
  return day >= 1 && day <= daysInMonth(year, month)
}

/** 仅按本地整数规则解析 'YYYY-MM-DD'，避免 new Date('YYYY-MM-DD') 引入 UTC 跨天偏移 */
function parseDateString(value: string | undefined): DateParts | null {
  if (typeof value !== 'string') {
    return null
  }
  const match = DATE_PATTERN.exec(value.trim())
  if (!match) {
    return null
  }
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (!isValidDateParts(year, month, day)) {
    return null
  }
  return { year, month, day }
}

function formatDateParts(parts: DateParts): string {
  const year = String(parts.year).padStart(4, '0')
  const month = String(parts.month).padStart(2, '0')
  const day = String(parts.day).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function compareDates(a: DateParts, b: DateParts): number {
  if (a.year !== b.year) {
    return a.year - b.year
  }
  if (a.month !== b.month) {
    return a.month - b.month
  }
  return a.day - b.day
}

function isSameDate(a: DateParts | null, b: DateParts | null): boolean {
  return a !== null && b !== null && a.year === b.year && a.month === b.month && a.day === b.day
}

function getTodayParts(): DateParts {
  const now = new Date()
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  }
}

/** 返回星期索引（0 为周日，6 为周六） */
function getDayOfWeek(year: number, month: number, day: number): number {
  const adjustedYear = month < 3 ? year - 1 : year
  const offset = SAKAMOTO_OFFSETS[month - 1] ?? 0
  return (
    (adjustedYear +
      Math.floor(adjustedYear / 4) -
      Math.floor(adjustedYear / 100) +
      Math.floor(adjustedYear / 400) +
      offset +
      day) %
    7
  )
}

function addDays(parts: DateParts, delta: number): DateParts {
  let year = parts.year
  let month = parts.month
  let day = parts.day + delta

  while (day > daysInMonth(year, month)) {
    day -= daysInMonth(year, month)
    month += 1
    if (month > 12) {
      month = 1
      year += 1
    }
    if (year > MAX_YEAR) {
      return { year: MAX_YEAR, month: 12, day: 31 }
    }
  }

  while (day < 1) {
    month -= 1
    if (month < 1) {
      month = 12
      year -= 1
    }
    if (year < MIN_YEAR) {
      return { year: MIN_YEAR, month: 1, day: 1 }
    }
    day += daysInMonth(year, month)
  }

  return { year, month, day }
}

function shiftViewMonth(year: number, month: number, deltaMonths: number): { year: number; month: number } {
  const totalMonths = year * 12 + (month - 1) + deltaMonths
  const nextYear = Math.floor(totalMonths / 12)
  if (nextYear < MIN_YEAR) {
    return { year: MIN_YEAR, month: 1 }
  }
  if (nextYear > MAX_YEAR) {
    return { year: MAX_YEAR, month: 12 }
  }
  return {
    year: nextYear,
    month: totalMonths - nextYear * 12 + 1,
  }
}

function addMonths(parts: DateParts, deltaMonths: number): DateParts {
  const shifted = shiftViewMonth(parts.year, parts.month, deltaMonths)
  return {
    year: shifted.year,
    month: shifted.month,
    day: Math.min(parts.day, daysInMonth(shifted.year, shifted.month)),
  }
}

function isDateInRange(parts: DateParts, minParts: DateParts | null, maxParts: DateParts | null): boolean {
  if (minParts !== null && maxParts !== null && compareDates(minParts, maxParts) > 0) {
    return false
  }
  if (minParts !== null && compareDates(parts, minParts) < 0) {
    return false
  }
  if (maxParts !== null && compareDates(parts, maxParts) > 0) {
    return false
  }
  return true
}

function clampDateToRange(parts: DateParts, minParts: DateParts | null, maxParts: DateParts | null): DateParts {
  if (minParts !== null && maxParts !== null && compareDates(minParts, maxParts) > 0) {
    return parts
  }
  if (minParts !== null && compareDates(parts, minParts) < 0) {
    return minParts
  }
  if (maxParts !== null && compareDates(parts, maxParts) > 0) {
    return maxParts
  }
  return parts
}

const monthHeadingId = `vfk-date-picker-heading-${useId()}`
const inputRef = ref<VfkInputExpose | null>(null)
const gridRef = ref<HTMLDivElement | null>(null)

const todayParts = ref<DateParts>(getTodayParts())
const initialValue = props.modelValue ?? ''
const initialParsed = parseDateString(initialValue)
const initialFocusDate = initialParsed ?? todayParts.value

const internalValue = ref<string>(initialValue)
const draftText = ref<string>(initialValue)
const lastValidValue = ref<string>(initialParsed ? formatDateParts(initialParsed) : '')
const isOpen = ref<boolean>(false)
const viewYear = ref<number>(initialFocusDate.year)
const viewMonth = ref<number>(initialFocusDate.month)
const activeDate = ref<DateParts>(initialFocusDate)

const minParts = computed<DateParts | null>(() => parseDateString(props.min))
const maxParts = computed<DateParts | null>(() => parseDateString(props.max))

const currentCommittedValue = computed<string>(() => {
  return props.modelValue !== undefined ? props.modelValue : internalValue.value
})

const selectedDate = computed<DateParts | null>(() => {
  return parseDateString(currentCommittedValue.value)
})

const isInteractionBlocked = computed<boolean>(() => props.disabled || props.readonly)

const hasValue = computed<boolean>(() => draftText.value.length > 0)

const showClear = computed<boolean>(() => {
  return props.clearable && hasValue.value && !isInteractionBlocked.value
})

const isTodayDisabled = computed<boolean>(() => {
  return !isDateInRange(todayParts.value, minParts.value, maxParts.value)
})

const isPrevYearDisabled = computed<boolean>(() => viewYear.value <= MIN_YEAR)
const isNextYearDisabled = computed<boolean>(() => viewYear.value >= MAX_YEAR)
const isPrevMonthDisabled = computed<boolean>(() => viewYear.value <= MIN_YEAR && viewMonth.value <= 1)
const isNextMonthDisabled = computed<boolean>(() => viewYear.value >= MAX_YEAR && viewMonth.value >= 12)

const monthTitle = computed<string>(() => props.formatMonthTitle(viewYear.value, viewMonth.value))

const weekdayHeaders = computed<string[]>(() => {
  const labels = props.weekdayLabels
  const headers: string[] = []
  for (let i = 0; i < GRID_DAY_COUNT; i += 1) {
    headers.push(labels[(props.firstDayOfWeek + i) % GRID_DAY_COUNT] ?? '')
  }
  return headers
})

const calendarRows = computed<CalendarCell[][]>(() => {
  const firstOfMonth: DateParts = { year: viewYear.value, month: viewMonth.value, day: 1 }
  const firstWeekday = getDayOfWeek(firstOfMonth.year, firstOfMonth.month, 1)
  const leadingDays = (firstWeekday - props.firstDayOfWeek + GRID_DAY_COUNT) % GRID_DAY_COUNT
  const gridStart = addDays(firstOfMonth, -leadingDays)

  const rows: CalendarCell[][] = []
  for (let week = 0; week < GRID_WEEK_COUNT; week += 1) {
    const row: CalendarCell[] = []
    for (let weekday = 0; weekday < GRID_DAY_COUNT; weekday += 1) {
      const offset = week * GRID_DAY_COUNT + weekday
      const date = addDays(gridStart, offset)
      row.push({
        key: formatDateParts(date),
        year: date.year,
        month: date.month,
        day: date.day,
        inCurrentMonth: date.year === viewYear.value && date.month === viewMonth.value,
        isToday: isSameDate(date, todayParts.value),
        isSelected: isSameDate(date, selectedDate.value),
        isDisabled: !isDateInRange(date, minParts.value, maxParts.value),
        isActive: isSameDate(date, activeDate.value),
      })
    }
    rows.push(row)
  }
  return rows
})

const iconSize = computed<number>(() => {
  if (props.size === 'small') {
    return 14
  }
  if (props.size === 'large') {
    return 18
  }
  return 16
})

const clearIconSize = computed<number>(() => {
  if (props.size === 'small') {
    return 12
  }
  if (props.size === 'large') {
    return 16
  }
  return 14
})

const el = computed(() => inputRef.value?.el ?? null)

function syncInputElementValue() {
  if (inputRef.value?.el && inputRef.value.el.value !== draftText.value) {
    inputRef.value.el.value = draftText.value
  }
}

watch(
  () => props.modelValue,
  (next) => {
    if (next === undefined) {
      return
    }
    internalValue.value = next
    draftText.value = next
    if (next === '') {
      lastValidValue.value = ''
      return
    }
    const parsed = parseDateString(next)
    if (parsed) {
      lastValidValue.value = formatDateParts(parsed)
      viewYear.value = parsed.year
      viewMonth.value = parsed.month
      activeDate.value = parsed
    }
  },
)

watch(isInteractionBlocked, (blocked) => {
  if (blocked && isOpen.value) {
    closePanel()
  }
})

function resolvePanelFocusDate(): DateParts {
  const draftParsed = parseDateString(draftText.value)
  if (draftParsed && isDateInRange(draftParsed, minParts.value, maxParts.value)) {
    return draftParsed
  }
  if (selectedDate.value) {
    return selectedDate.value
  }
  return clampDateToRange(todayParts.value, minParts.value, maxParts.value)
}

function openPanel() {
  if (isInteractionBlocked.value || isOpen.value) {
    return
  }
  todayParts.value = getTodayParts()
  const target = resolvePanelFocusDate()
  viewYear.value = target.year
  viewMonth.value = target.month
  activeDate.value = target
  isOpen.value = true
  emit('open-change', true)
}

function closePanel(options?: { restoreFocus?: boolean }) {
  if (!isOpen.value) {
    return
  }
  if (options?.restoreFocus) {
    inputRef.value?.focus()
  }
  isOpen.value = false
  emit('open-change', false)
  if (options?.restoreFocus) {
    void nextTick(() => {
      const target = inputRef.value?.el
      if (target && document.activeElement !== target) {
        target.focus()
      }
    })
  }
}

function togglePanel() {
  if (isInteractionBlocked.value) {
    return
  }
  if (isOpen.value) {
    closePanel({ restoreFocus: true })
  } else {
    openPanel()
  }
}

function handlePopoverOpenChange(next: boolean, event?: Event) {
  if (next === isOpen.value) {
    return
  }
  if (next) {
    openPanel()
  } else if (event instanceof KeyboardEvent && event.key === 'Escape') {
    closePanel({ restoreFocus: true })
  } else {
    closePanel()
  }
}

function commitValue(next: string, event: Event) {
  const previous = currentCommittedValue.value
  if (props.modelValue === undefined) {
    internalValue.value = next
    lastValidValue.value = next
    draftText.value = next
    syncInputElementValue()
  }
  if (next !== previous) {
    emit('update:modelValue', next)
    emit('change', next, event)
  }
  if (props.modelValue !== undefined) {
    void nextTick(() => {
      draftText.value = currentCommittedValue.value
      const committedParsed = parseDateString(currentCommittedValue.value)
      lastValidValue.value = committedParsed ? formatDateParts(committedParsed) : ''
      syncInputElementValue()
    })
  }
}

function handleInputUpdate(value: string) {
  if (isInteractionBlocked.value) {
    syncInputElementValue()
    return
  }
  draftText.value = value
}

function commitDraft(event: Event) {
  if (isInteractionBlocked.value) {
    return
  }
  const raw = draftText.value.trim()
  if (raw === '') {
    draftText.value = ''
    if (currentCommittedValue.value !== '') {
      commitValue('', event)
    } else {
      lastValidValue.value = ''
      syncInputElementValue()
    }
    return
  }

  const parsed = parseDateString(raw)
  if (!parsed || !isDateInRange(parsed, minParts.value, maxParts.value)) {
    draftText.value = lastValidValue.value
    syncInputElementValue()
    return
  }

  const formatted = formatDateParts(parsed)
  draftText.value = formatted
  viewYear.value = parsed.year
  viewMonth.value = parsed.month
  activeDate.value = parsed
  if (formatted !== currentCommittedValue.value) {
    commitValue(formatted, event)
  } else {
    lastValidValue.value = formatted
    syncInputElementValue()
  }
}

function handleInputBlur(event: FocusEvent) {
  commitDraft(event)
}

function clear(event?: Event) {
  if (isInteractionBlocked.value) {
    return
  }
  const clearEvent = event ?? new Event('clear')
  draftText.value = ''
  if (currentCommittedValue.value !== '') {
    commitValue('', clearEvent)
  } else {
    lastValidValue.value = ''
    syncInputElementValue()
  }
  void nextTick(() => {
    inputRef.value?.focus()
  })
}

async function focusActiveCell() {
  await nextTick()
  const key = formatDateParts(activeDate.value)
  const target = gridRef.value?.querySelector<HTMLButtonElement>(`button[data-date="${key}"]`)
  target?.focus()
}

function handleInputKeydown(event: KeyboardEvent) {
  if (isInteractionBlocked.value) {
    return
  }
  if (event.key === 'Escape' && isOpen.value && !isComposingKeyEvent(event)) {
    event.preventDefault()
    event.stopPropagation()
    closePanel({ restoreFocus: true })
    return
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!isOpen.value) {
      openPanel()
    }
    void focusActiveCell()
    return
  }
  if (event.key === 'Enter' && !isComposingKeyEvent(event)) {
    event.preventDefault()
    commitDraft(event)
  }
}

function handlePanelKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && !isComposingKeyEvent(event)) {
    event.preventDefault()
    event.stopPropagation()
    closePanel({ restoreFocus: true })
  }
}

function shiftView(deltaMonths: number) {
  const next = shiftViewMonth(viewYear.value, viewMonth.value, deltaMonths)
  viewYear.value = next.year
  viewMonth.value = next.month
  const clampedDay = Math.min(activeDate.value.day, daysInMonth(next.year, next.month))
  activeDate.value = { year: next.year, month: next.month, day: clampedDay }
}

function selectDateParts(parts: DateParts, event: Event) {
  if (isInteractionBlocked.value) {
    return
  }
  if (!isDateInRange(parts, minParts.value, maxParts.value)) {
    return
  }
  const formatted = formatDateParts(parts)
  viewYear.value = parts.year
  viewMonth.value = parts.month
  activeDate.value = parts
  commitValue(formatted, event)
  closePanel({ restoreFocus: true })
}

function handleDayClick(cell: CalendarCell, event: MouseEvent) {
  selectDateParts({ year: cell.year, month: cell.month, day: cell.day }, event)
}

function selectToday(event: MouseEvent) {
  todayParts.value = getTodayParts()
  selectDateParts(todayParts.value, event)
}

function moveActiveDate(next: DateParts) {
  activeDate.value = next
  if (next.year !== viewYear.value || next.month !== viewMonth.value) {
    viewYear.value = next.year
    viewMonth.value = next.month
  }
  void focusActiveCell()
}

function handleGridKeydown(event: KeyboardEvent) {
  const current = activeDate.value
  let next: DateParts | null = null

  if (event.key === 'ArrowLeft') {
    next = addDays(current, -1)
  } else if (event.key === 'ArrowRight') {
    next = addDays(current, 1)
  } else if (event.key === 'ArrowUp') {
    next = addDays(current, -GRID_DAY_COUNT)
  } else if (event.key === 'ArrowDown') {
    next = addDays(current, GRID_DAY_COUNT)
  } else if (event.key === 'Home') {
    const weekday = getDayOfWeek(current.year, current.month, current.day)
    const offset = (weekday - props.firstDayOfWeek + GRID_DAY_COUNT) % GRID_DAY_COUNT
    next = addDays(current, -offset)
  } else if (event.key === 'End') {
    const weekday = getDayOfWeek(current.year, current.month, current.day)
    const offset = (weekday - props.firstDayOfWeek + GRID_DAY_COUNT) % GRID_DAY_COUNT
    next = addDays(current, GRID_DAY_COUNT - 1 - offset)
  } else if (event.key === 'PageUp') {
    next = addMonths(current, event.shiftKey ? -12 : -1)
  } else if (event.key === 'PageDown') {
    next = addMonths(current, event.shiftKey ? 12 : 1)
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    event.stopPropagation()
    selectDateParts(current, event)
    return
  }

  if (next !== null) {
    event.preventDefault()
    event.stopPropagation()
    moveActiveDate(next)
  }
}

defineExpose({
  el,
  inputRef,
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
  open: openPanel,
  close: () => closePanel(),
  clear: () => clear(),
})
</script>

<template>
  <VfkPopover
    class="vfk-date-picker"
    :class="`vfk-date-picker--${size}`"
    :model-value="isOpen"
    placement="bottom-start"
    size="small"
    :close-on-outside-click="true"
    :close-on-escape="true"
    :aria-labelledby="monthHeadingId"
    @open-change="handlePopoverOpenChange"
  >
    <VfkInput
      ref="inputRef"
      class="vfk-date-picker__input"
      :model-value="draftText"
      :appearance="appearance"
      :size="size"
      type="text"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :name="name"
      :invalid="invalid"
      autocomplete="off"
      @click.stop
      @update:model-value="handleInputUpdate"
      @blur="handleInputBlur"
      @keydown="handleInputKeydown"
    >
      <template #end>
        <span class="vfk-date-picker__end">
          <button
            v-if="showClear"
            type="button"
            class="vfk-date-picker__clear"
            :aria-label="clearLabel"
            @mousedown.prevent
            @click.stop="clear($event)"
          >
            <svg
              aria-hidden="true"
              :width="clearIconSize"
              :height="clearIconSize"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="m5.25 5.25 9.5 9.5M14.75 5.25l-9.5 9.5"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
              />
            </svg>
          </button>
          <button
            type="button"
            class="vfk-date-picker__trigger-btn"
            :disabled="isInteractionBlocked"
            :aria-label="openCalendarLabel"
            :aria-expanded="isOpen ? 'true' : 'false'"
            @mousedown.prevent
            @click.stop="togglePanel"
          >
            <svg
              aria-hidden="true"
              :width="iconSize"
              :height="iconSize"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="3"
                y="4.5"
                width="14"
                height="12.5"
                rx="2"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <path
                d="M3 8.5h14M7 2.5v3M13 2.5v3"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </span>
      </template>
    </VfkInput>

    <template #content>
      <div class="vfk-date-picker__panel" @keydown="handlePanelKeydown">
        <div class="vfk-date-picker__header">
          <div class="vfk-date-picker__nav-group">
            <button
              type="button"
              class="vfk-date-picker__nav-btn"
              :aria-label="prevYearLabel"
              :disabled="isPrevYearDisabled"
              @click="shiftView(-12)"
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9.75 4 5.75 8l4 4M13 4 9 8l4 4"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              class="vfk-date-picker__nav-btn"
              :aria-label="prevMonthLabel"
              :disabled="isPrevMonthDisabled"
              @click="shiftView(-1)"
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10 3.75 5.75 8 10 12.25"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>

          <div :id="monthHeadingId" class="vfk-date-picker__month-title" aria-live="polite">
            {{ monthTitle }}
          </div>

          <div class="vfk-date-picker__nav-group">
            <button
              type="button"
              class="vfk-date-picker__nav-btn"
              :aria-label="nextMonthLabel"
              :disabled="isNextMonthDisabled"
              @click="shiftView(1)"
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 3.75 10.25 8 6 12.25"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              class="vfk-date-picker__nav-btn"
              :aria-label="nextYearLabel"
              :disabled="isNextYearDisabled"
              @click="shiftView(12)"
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 4l4 4-4 4M6.25 4l4 4-4 4"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref="gridRef"
          role="grid"
          class="vfk-date-picker__grid"
          :aria-labelledby="monthHeadingId"
          @keydown="handleGridKeydown"
        >
          <div role="row" class="vfk-date-picker__weekdays">
            <div
              v-for="(label, idx) in weekdayHeaders"
              :key="idx"
              role="columnheader"
              class="vfk-date-picker__weekday"
            >
              {{ label }}
            </div>
          </div>

          <!-- 使用固定行列索引作为 key，确保翻月与翻年时按钮节点不被销毁重建，避免外部点击判定误关闭 -->
          <div
            v-for="(row, rowIndex) in calendarRows"
            :key="rowIndex"
            role="row"
            class="vfk-date-picker__week"
          >
            <button
              v-for="(cell, colIndex) in row"
              :key="colIndex"
              type="button"
              role="gridcell"
              class="vfk-date-picker__day"
              :class="{
                'vfk-date-picker__day--outside': !cell.inCurrentMonth,
                'vfk-date-picker__day--today': cell.isToday,
                'vfk-date-picker__day--selected': cell.isSelected,
                'vfk-date-picker__day--disabled': cell.isDisabled,
              }"
              :data-date="cell.key"
              :tabindex="cell.isActive ? 0 : -1"
              :aria-label="cell.key"
              :aria-selected="cell.isSelected ? 'true' : 'false'"
              :aria-disabled="cell.isDisabled ? 'true' : undefined"
              :aria-current="cell.isToday ? 'date' : undefined"
              @click="handleDayClick(cell, $event)"
            >
              {{ cell.day }}
            </button>
          </div>
        </div>

        <div class="vfk-date-picker__footer">
          <button
            type="button"
            class="vfk-date-picker__today-btn"
            :disabled="isTodayDisabled"
            @click="selectToday($event)"
          >
            {{ todayLabel }}
          </button>
        </div>
      </div>
    </template>
  </VfkPopover>
</template>
