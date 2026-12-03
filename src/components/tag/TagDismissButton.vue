<script setup lang="ts">
withDefaults(
  defineProps<{
    /** 关闭按钮的无障碍名称 */
    label: string
    /** 是否禁用关闭按钮 */
    disabled?: boolean
  }>(),
  {
    disabled: false,
  },
)

const emit = defineEmits<{
  dismiss: [event: MouseEvent]
}>()

function handleClick(event: MouseEvent) {
  emit('dismiss', event)
}
</script>

<template>
  <button
    type="button"
    class="vfk-tag__dismiss"
    :aria-label="label"
    :disabled="disabled"
    @click.stop="handleClick"
  >
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="m5.25 5.25 9.5 9.5M14.75 5.25l-9.5 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    </svg>
  </button>
</template>
