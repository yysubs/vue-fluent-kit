<script setup lang="ts">
import '@fluentui/web-components/progress-bar.js'
import { ref } from 'vue'
import type { VfkProgressBarProps } from './types'

withDefaults(defineProps<VfkProgressBarProps>(), {
  value: undefined,
  min: undefined,
  max: undefined,
  thickness: 'medium',
  shape: 'rounded',
  validationState: undefined,
})

const el = ref<HTMLElement | null>(null)

defineExpose({ el })
</script>

<template>
  <fluent-progress-bar
    ref="el"
    class="vfk-progress-bar"
    :class="{ 'vfk-progress-bar--extra-large': thickness === 'extra-large' }"
    :value.attr="value"
    :min.attr="min"
    :max.attr="max"
    :thickness.attr="thickness === 'extra-large' ? 'large' : thickness"
    :shape.attr="shape"
    :validation-state.attr="validationState"
  />
</template>
