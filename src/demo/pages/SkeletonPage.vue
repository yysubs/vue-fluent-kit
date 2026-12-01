<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  VfkSkeleton,
  VfkSkeletonItem,
  type SkeletonAnimation,
  type SkeletonAppearance,
  type SkeletonShape,
  type SkeletonSize,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const t = computed(() => messages.value.controls.skeleton)

const tocItems = computed<TocItem[]>(() => [
  { id: 'skeleton-playground', label: messages.value.controls.playground },
  { id: 'skeleton-shapes', label: t.value.secShapes },
  { id: 'skeleton-sizes', label: t.value.secSizes },
  { id: 'skeleton-animation', label: t.value.secAnimation },
  { id: 'skeleton-composition', label: t.value.secComposition },
  { id: 'skeleton-api', label: 'API' },
])

const animations: SkeletonAnimation[] = ['wave', 'pulse']
const appearances: SkeletonAppearance[] = ['opaque', 'translucent']
const shapes: SkeletonShape[] = ['rectangle', 'circle', 'square']
const sizes: SkeletonSize[] = [
  8, 12, 14, 16, 20, 22, 24, 28, 32, 36, 40, 48, 52, 56, 64, 72, 92, 96, 120, 128,
]

const prefersReducedMotion = ref(false)
let motionQuery: MediaQueryList | undefined

function syncMotionPreference(event: MediaQueryList | MediaQueryListEvent) {
  prefersReducedMotion.value = event.matches
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  syncMotionPreference(motionQuery)
  motionQuery.addEventListener('change', syncMotionPreference)
})

onBeforeUnmount(() => {
  motionQuery?.removeEventListener('change', syncMotionPreference)
})

const animation = ref<SkeletonAnimation>('wave')
const appearance = ref<SkeletonAppearance>('opaque')
const shape = ref<SkeletonShape>('circle')
const size = ref<SkeletonSize>(40)

const playgroundCode = computed(() => {
  const itemStyle = shape.value === 'rectangle' ? ' style="width: 120px"' : ''
  return `<VfkSkeleton animation="${animation.value}" appearance="${appearance.value}" label="${t.value.labelLoading}">
  <div style="display: flex; gap: 12px">
    <VfkSkeletonItem shape="${shape.value}" :size="${size.value}"${itemStyle} />
    <div style="flex: 1; display: flex; flex-direction: column; gap: 8px">
      <VfkSkeletonItem :size="14" style="width: 55%" />
      <VfkSkeletonItem :size="12" style="width: 85%" />
    </div>
  </div>
</VfkSkeleton>`
})

const shapesCode = `<div style="width: 240px">
  <VfkSkeletonItem shape="rectangle" :size="16" />
</div>
<VfkSkeletonItem shape="circle" :size="40" />
<VfkSkeletonItem shape="square" :size="40" />`

const sizesCode = computed(() =>
  sizes.map((item) => `<VfkSkeletonItem shape="circle" :size="${item}" />`).join('\n'),
)

const animationCode = `<VfkSkeleton animation="wave" appearance="opaque">...</VfkSkeleton>
<VfkSkeleton animation="pulse" appearance="opaque">...</VfkSkeleton>
<VfkSkeleton animation="wave" appearance="translucent">...</VfkSkeleton>`

const compositionCode = `<!-- 卡片占位 -->
<VfkSkeleton>
  <div style="display: flex; gap: 12px">
    <VfkSkeletonItem shape="circle" :size="48" />
    <div style="flex: 1; display: flex; flex-direction: column; gap: 8px">
      <VfkSkeletonItem :size="16" style="width: 55%" />
      <VfkSkeletonItem :size="12" style="width: 90%" />
      <VfkSkeletonItem :size="12" style="width: 75%" />
    </div>
  </div>
  <VfkSkeletonItem :size="120" style="margin-top: 16px" />
</VfkSkeleton>`

const skeletonPropRows = computed<ApiRow[]>(() => [
  {
    name: 'animation',
    type: "'wave' | 'pulse'",
    defaultValue: "'wave'",
    description: t.value.apiAnimation,
  },
  {
    name: 'appearance',
    type: "'opaque' | 'translucent'",
    defaultValue: "'opaque'",
    description: t.value.apiAppearance,
  },
  {
    name: 'label',
    type: 'string',
    defaultValue: "'正在加载'",
    description: t.value.apiLabel,
  },
])

const itemPropRows = computed<ApiRow[]>(() => [
  {
    name: 'shape',
    type: "'rectangle' | 'circle' | 'square'",
    defaultValue: "'rectangle'",
    description: t.value.apiShape,
  },
  {
    name: 'size',
    type: '8 | 12 | 14 | 16 | 20 | 22 | 24 | 28 | 32 | 36 | 40 | 48 | 52 | 56 | 64 | 72 | 92 | 96 | 120 | 128',
    defaultValue: '16',
    description: t.value.apiSize,
  },
  {
    name: 'animation',
    type: "'wave' | 'pulse'",
    defaultValue: t.value.inheritParent,
    description: t.value.apiAnimation,
  },
  {
    name: 'appearance',
    type: "'opaque' | 'translucent'",
    defaultValue: t.value.inheritParent,
    description: t.value.apiAppearance,
  },
])

const slotRows = computed<ApiRow[]>(() => [
  {
    name: '#default',
    type: 'slot',
    description: t.value.apiSlotDefault,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">Skeleton</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkSkeleton</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ t.desc }}</p>
      </header>

      <section id="skeleton-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div style="width: 100%; max-width: 360px">
              <VfkSkeleton :animation="animation" :appearance="appearance" :label="t.labelLoading">
                <div style="display: flex; gap: 12px; align-items: flex-start">
                  <VfkSkeletonItem
                    :shape="shape"
                    :size="size"
                    :style="shape === 'rectangle' ? 'width: 120px' : undefined"
                  />
                  <div style="flex: 1; display: flex; flex-direction: column; gap: 8px">
                    <VfkSkeletonItem :size="14" style="width: 55%" />
                    <VfkSkeletonItem :size="12" style="width: 85%" />
                  </div>
                </div>
              </VfkSkeleton>
            </div>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="skeleton-animation">animation</label>
              <select id="skeleton-animation" v-model="animation" class="demo-native-select">
                <option v-for="item in animations" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="skeleton-appearance">appearance</label>
              <select id="skeleton-appearance" v-model="appearance" class="demo-native-select">
                <option v-for="item in appearances" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="skeleton-shape">shape</label>
              <select id="skeleton-shape" v-model="shape" class="demo-native-select">
                <option v-for="item in shapes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="skeleton-size">size</label>
              <select id="skeleton-size" v-model="size" class="demo-native-select">
                <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="skeleton-shapes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secShapes }}</h2>
        </div>

        <DemoCard :title="t.cardShapesTitle" :description="t.cardShapesDesc" :code="shapesCode">
          <div class="demo-row" style="gap: 32px; align-items: flex-end">
            <div class="demo-field demo-field--center">
              <div style="width: 240px">
                <VfkSkeletonItem shape="rectangle" :size="16" />
              </div>
              <span class="demo-field__label">rectangle</span>
            </div>
            <div class="demo-field demo-field--center">
              <VfkSkeletonItem shape="circle" :size="40" />
              <span class="demo-field__label">circle</span>
            </div>
            <div class="demo-field demo-field--center">
              <VfkSkeletonItem shape="square" :size="40" />
              <span class="demo-field__label">square</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="skeleton-sizes" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secSizes }}</h2>
        </div>

        <DemoCard :title="t.cardSizesTitle" :description="t.cardSizesDesc" :code="sizesCode" full>
          <div class="demo-row" style="gap: 20px; align-items: flex-end">
            <div v-for="item in sizes" :key="item" class="demo-field demo-field--center">
              <VfkSkeletonItem shape="circle" :size="item" />
              <span class="demo-field__label">{{ item }}</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="skeleton-animation" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secAnimation }}</h2>
        </div>

        <DemoCard :title="t.cardAnimationTitle" :description="t.cardAnimationDesc" :code="animationCode">
          <p
            v-if="prefersReducedMotion"
            style="
              margin: 0 0 16px;
              font-size: var(--fontSizeBase200);
              line-height: var(--lineHeightBase200);
              color: var(--colorNeutralForeground3);
            "
          >
            {{ t.reducedMotionHint }}
          </p>
          <div
            style="
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
              gap: 24px;
              width: 100%;
            "
          >
            <div class="demo-field demo-field--center">
              <VfkSkeleton animation="wave" appearance="opaque" :label="t.labelLoading" style="width: 100%">
                <div style="display: flex; flex-direction: column; gap: 8px; width: 100%">
                  <VfkSkeletonItem :size="14" style="width: 60%" />
                  <VfkSkeletonItem :size="120" />
                </div>
              </VfkSkeleton>
              <span class="demo-field__label">wave · opaque</span>
            </div>

            <div class="demo-field demo-field--center">
              <VfkSkeleton animation="pulse" appearance="opaque" :label="t.labelLoading" style="width: 100%">
                <div style="display: flex; flex-direction: column; gap: 8px; width: 100%">
                  <VfkSkeletonItem :size="14" style="width: 60%" />
                  <VfkSkeletonItem :size="120" />
                </div>
              </VfkSkeleton>
              <span class="demo-field__label">pulse · opaque</span>
            </div>

            <div class="demo-field demo-field--center">
              <div
                style="
                  width: 100%;
                  padding: 16px;
                  border-radius: var(--borderRadiusMedium);
                  background: linear-gradient(
                    135deg,
                    var(--colorBrandBackground2),
                    var(--colorNeutralBackground3)
                  );
                "
              >
                <VfkSkeleton animation="wave" appearance="translucent" :label="t.labelLoading">
                  <div style="display: flex; flex-direction: column; gap: 8px">
                    <VfkSkeletonItem :size="14" style="width: 60%" />
                    <VfkSkeletonItem :size="120" />
                  </div>
                </VfkSkeleton>
              </div>
              <span class="demo-field__label">wave · translucent</span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="skeleton-composition" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ t.secComposition }}</h2>
        </div>

        <DemoCard
          :title="t.cardCompositionTitle"
          :description="t.cardCompositionDesc"
          :code="compositionCode"
          full
        >
          <div
            style="
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
              gap: 24px;
              width: 100%;
            "
          >
            <div
              style="
                padding: 16px;
                border: var(--strokeWidthThin) solid var(--colorNeutralStroke2);
                border-radius: var(--borderRadiusLarge);
                background: var(--colorNeutralBackground1);
              "
            >
              <VfkSkeleton :label="t.labelLoading">
                <div style="display: flex; gap: 12px; align-items: flex-start">
                  <VfkSkeletonItem shape="circle" :size="48" />
                  <div style="flex: 1; display: flex; flex-direction: column; gap: 8px">
                    <VfkSkeletonItem :size="16" style="width: 55%" />
                    <VfkSkeletonItem :size="12" style="width: 90%" />
                    <VfkSkeletonItem :size="12" style="width: 75%" />
                  </div>
                </div>
                <VfkSkeletonItem :size="120" style="margin-top: 16px" />
              </VfkSkeleton>
              <span class="demo-field__label" style="display: block; margin-top: 12px">
                {{ t.sampleCardTitle }}
              </span>
            </div>

            <div
              style="
                padding: 16px;
                border: var(--strokeWidthThin) solid var(--colorNeutralStroke2);
                border-radius: var(--borderRadiusLarge);
                background: var(--colorNeutralBackground1);
              "
            >
              <VfkSkeleton animation="pulse" :label="t.labelLoading">
                <div
                  v-for="row in 3"
                  :key="row"
                  style="
                    display: flex;
                    gap: 12px;
                    align-items: center;
                    padding: 10px 0;
                    border-bottom: var(--strokeWidthThin) solid var(--colorNeutralStroke2);
                  "
                >
                  <VfkSkeletonItem shape="circle" :size="32" />
                  <div style="flex: 1; display: flex; flex-direction: column; gap: 6px">
                    <VfkSkeletonItem :size="12" style="width: 40%" />
                    <VfkSkeletonItem :size="12" style="width: 65%" />
                  </div>
                </div>
              </VfkSkeleton>
              <span class="demo-field__label" style="display: block; margin-top: 12px">
                {{ t.sampleListRow }}
              </span>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="skeleton-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkSkeleton Props" :rows="skeletonPropRows" />
          <DemoApiTable title="VfkSkeletonItem Props" :rows="itemPropRows" />
          <DemoApiTable
            :title="`${messages.controls.eventsSlots}`"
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
