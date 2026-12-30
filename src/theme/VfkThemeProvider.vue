<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  applyBrandTokens,
  applyNeutralTokens,
  applyRadiusTokens,
  resetBrandTokens,
  resetNeutralTokens,
  resetRadiusTokens,
  useTheme,
  type BrandVariants,
  type NeutralTokensConfig,
  type RadiusConfig,
  type ResolvedTheme,
} from './index'

export interface VfkThemeProviderProps {
  /** 局部作用域主题，不传时跟随全局解析后的明暗主题 */
  theme?: ResolvedTheme
  /** 仅作用于当前容器的自定义中性色板配置 */
  neutral?: NeutralTokensConfig
  /** 仅作用于当前容器的自定义品牌色阶 */
  brand?: BrandVariants
  /** 仅作用于当前容器的自定义圆角配置 */
  radius?: RadiusConfig
  /** 容器渲染的 HTML 标签名 */
  as?: string
}

const props = withDefaults(defineProps<VfkThemeProviderProps>(), {
  theme: undefined,
  neutral: undefined,
  brand: undefined,
  radius: undefined,
  as: 'div',
})

const { resolvedTheme } = useTheme()
const containerRef = ref<HTMLElement | null>(null)

const effectiveTheme = computed<ResolvedTheme>(() => props.theme ?? resolvedTheme.value)

/** 仅在传入 neutral 时管理局部中性色板作用域；未传时清理局部覆盖并由 data-vfk-theme 沿用全局中性色层 */
function syncNeutral() {
  if (!containerRef.value) {
    return
  }
  if (props.neutral) {
    applyNeutralTokens(props.neutral, effectiveTheme.value, containerRef.value)
  } else {
    resetNeutralTokens(containerRef.value)
  }
}

/** 仅在传入 brand 时管理局部品牌作用域；未传时清理局部覆盖并由 data-vfk-theme 沿用全局品牌色层 */
function syncBrand() {
  if (!containerRef.value) {
    return
  }
  if (props.brand) {
    applyBrandTokens(props.brand, effectiveTheme.value, containerRef.value)
  } else {
    resetBrandTokens(containerRef.value)
  }
}

/** 仅在传入 radius 时管理局部圆角作用域；未传时清理局部覆盖并沿用全局圆角层 */
function syncRadius() {
  if (!containerRef.value) {
    return
  }
  if (props.radius !== undefined) {
    applyRadiusTokens(props.radius, containerRef.value)
  } else {
    resetRadiusTokens(containerRef.value)
  }
}

onMounted(() => {
  syncNeutral()
  syncBrand()
  syncRadius()
})
watch([() => props.neutral, effectiveTheme], syncNeutral, { deep: true })
watch([() => props.brand, effectiveTheme], syncBrand)
watch(() => props.radius, syncRadius, { deep: true })
watch(containerRef, (nextEl, prevEl) => {
  if (prevEl && prevEl !== nextEl) {
    resetNeutralTokens(prevEl)
    resetBrandTokens(prevEl)
    resetRadiusTokens(prevEl)
  }
  if (prevEl && nextEl) {
    syncNeutral()
    syncBrand()
    syncRadius()
  }
})
onBeforeUnmount(() => {
  if (containerRef.value) {
    resetNeutralTokens(containerRef.value)
    resetBrandTokens(containerRef.value)
    resetRadiusTokens(containerRef.value)
  }
})
</script>

<template>
  <component :is="as" ref="containerRef" :data-vfk-theme="effectiveTheme">
    <slot />
  </component>
</template>
