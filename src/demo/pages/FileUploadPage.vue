<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  VfkButton,
  VfkCheckbox,
  VfkFileUpload,
  type FileUploadRejectedItem,
  type FileUploadRejectReason,
  type FileUploadVariant,
} from '../../index'
import DemoApiTable, { type ApiRow } from '../components/DemoApiTable.vue'
import DemoCard from '../components/DemoCard.vue'
import DemoIcons from '../components/DemoIcons.vue'
import DemoPlayground from '../components/DemoPlayground.vue'
import DemoToc, { type TocItem } from '../components/DemoToc.vue'
import { useDemoI18n } from '../i18n'

const { messages } = useDemoI18n()

const tocItems = computed<TocItem[]>(() => [
  { id: 'file-upload-playground', label: messages.value.controls.playground },
  { id: 'file-upload-variants', label: messages.value.controls.fileUpload.secVariants },
  { id: 'file-upload-validation', label: messages.value.controls.fileUpload.secValidation },
  { id: 'file-upload-states', label: messages.value.controls.fileUpload.secStates },
  { id: 'file-upload-api', label: 'API' },
])

const variants: FileUploadVariant[] = ['dropzone', 'button', 'overlay']
const variant = ref<FileUploadVariant>('dropzone')
const accept = ref('.json,image/*')
const multiple = ref(true)
const disabled = ref(false)
const playgroundDragging = ref(false)

interface FileEntry {
  name: string
  size: number
}

interface RejectedEntry {
  name: string
  size: number
  reason: FileUploadRejectReason
}

const playgroundAccepted = ref<FileEntry[]>([])
const playgroundRejected = ref<RejectedEntry[]>([])
const validationAccepted = ref<FileEntry[]>([])
const validationRejected = ref<RejectedEntry[]>([])
const overlayAccepted = ref<FileEntry[]>([])
const buttonAccepted = ref<FileEntry[]>([])
const overlayDragging = ref(false)

function toFileEntries(files: File[]): FileEntry[] {
  return files.map((file) => ({ name: file.name, size: file.size }))
}

function toRejectedEntries(items: FileUploadRejectedItem[]): RejectedEntry[] {
  return items.map((item) => ({
    name: item.file.name,
    size: item.file.size,
    reason: item.reason,
  }))
}

function formatSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatReason(reason: FileUploadRejectReason): string {
  if (reason === 'accept') {
    return messages.value.controls.fileUpload.reasonAccept
  }
  if (reason === 'max-size') {
    return messages.value.controls.fileUpload.reasonMaxSize
  }
  return messages.value.controls.fileUpload.reasonMaxFiles
}

function handlePlaygroundSelect(files: File[]) {
  playgroundAccepted.value = toFileEntries(files)
}

function handlePlaygroundReject(items: FileUploadRejectedItem[]) {
  playgroundRejected.value = toRejectedEntries(items)
}

function handleValidationSelect(files: File[]) {
  validationAccepted.value = toFileEntries(files)
}

function handleValidationReject(items: FileUploadRejectedItem[]) {
  validationRejected.value = toRejectedEntries(items)
}

function clearValidationLog() {
  validationAccepted.value = []
  validationRejected.value = []
}

const playgroundCode = computed(() => {
  const attrs: string[] = [`variant="${variant.value}"`]
  if (accept.value.trim()) {
    attrs.push(`accept="${accept.value.trim()}"`)
  }
  if (multiple.value) {
    attrs.push('multiple')
  }
  if (disabled.value) {
    attrs.push('disabled')
  }
  attrs.push('@select="onSelect"')
  attrs.push('@reject="onReject"')
  return `<VfkFileUpload ${attrs.join(' ')} />`
})

const dropzoneCode = `<VfkFileUpload
  accept=".json,image/*"
  :max-size="1024 * 1024"
  multiple
  @select="onSelect"
  @reject="onReject"
/>`

const buttonCode = `<VfkFileUpload variant="button" multiple @select="onSelect" />`

const overlayCode = `<VfkFileUpload variant="overlay" accept=".json" @select="onSelect" @reject="onReject">
  <template #default="{ open }">
    <div class="card">
      <p>Drag a .json file anywhere over this card.</p>
      <VfkButton appearance="outline" size="small" @click="open">Choose file</VfkButton>
    </div>
  </template>
</VfkFileUpload>`

const validationCode = `<VfkFileUpload
  accept=".json,.txt"
  :max-size="2048"
  :max-files="2"
  multiple
  @select="onSelect"
  @reject="onReject"
/>`

const disabledCode = `<VfkFileUpload disabled />
<VfkFileUpload variant="button" disabled />`

const propRows = computed<ApiRow[]>(() => [
  {
    name: 'variant',
    type: "'dropzone' | 'button' | 'overlay'",
    defaultValue: "'dropzone'",
    description: messages.value.controls.fileUpload.apiVariant,
  },
  {
    name: 'accept',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.fileUpload.apiAccept,
  },
  {
    name: 'multiple',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.fileUpload.apiMultiple,
  },
  {
    name: 'disabled',
    type: 'boolean',
    defaultValue: 'false',
    description: messages.value.controls.fileUpload.apiDisabled,
  },
  {
    name: 'maxSize',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.fileUpload.apiMaxSize,
  },
  {
    name: 'maxFiles',
    type: 'number',
    defaultValue: 'undefined',
    description: messages.value.controls.fileUpload.apiMaxFiles,
  },
  {
    name: 'name',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.fileUpload.apiName,
  },
  {
    name: 'label',
    type: 'string',
    defaultValue: "'点击或拖放文件到此处'",
    description: messages.value.controls.fileUpload.apiLabel,
  },
  {
    name: 'description',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.fileUpload.apiDescription,
  },
  {
    name: 'buttonLabel',
    type: 'string',
    defaultValue: "'选择文件'",
    description: messages.value.controls.fileUpload.apiButtonLabel,
  },
  {
    name: 'dragOverlayLabel',
    type: 'string',
    defaultValue: "'释放以上传文件'",
    description: messages.value.controls.fileUpload.apiDragOverlayLabel,
  },
  {
    name: 'ariaLabel',
    type: 'string',
    defaultValue: 'undefined',
    description: messages.value.controls.fileUpload.apiAriaLabel,
  },
])

const eventSlotRows = computed<ApiRow[]>(() => [
  {
    name: '@select',
    type: '(files: File[], event: Event) => void',
    description: messages.value.controls.fileUpload.apiSelect,
  },
  {
    name: '@reject',
    type: '(rejected: FileUploadRejectedItem[], event: Event) => void',
    description: messages.value.controls.fileUpload.apiReject,
  },
  {
    name: '@drag-change',
    type: '(dragging: boolean) => void',
    description: messages.value.controls.fileUpload.apiDragChange,
  },
  {
    name: '#default',
    type: '{ open: () => void; isDragging: boolean; disabled: boolean }',
    description: messages.value.controls.fileUpload.apiSlotDefault,
  },
  {
    name: '#overlay',
    type: '{ isDragging: boolean }',
    description: messages.value.controls.fileUpload.apiSlotOverlay,
  },
  {
    name: 'expose',
    type: '{ el, inputEl, open, reset }',
    description: messages.value.controls.fileUpload.apiExpose,
  },
])
</script>

<template>
  <div class="demo-docs-layout">
    <div class="demo-docs-body">
      <header class="demo-page-header">
        <p class="demo-page-header__eyebrow">{{ messages.shell.groupComponents }}</p>
        <div class="demo-page-header__title-row">
          <h1 class="demo-page-header__title">FileUpload</h1>
          <div class="demo-page-header__tags">
            <span class="demo-tag demo-tag--brand">VfkFileUpload</span>
            <span class="demo-tag">Light DOM</span>
          </div>
        </div>
        <p class="demo-page-header__desc">{{ messages.controls.fileUpload.desc }}</p>
      </header>

      <section id="file-upload-playground" class="demo-section demo-section--first">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.playground }}</h2>
        </div>

        <DemoPlayground :code="playgroundCode">
          <template #stage>
            <div style="width: 100%; max-width: 420px">
              <VfkFileUpload
                :variant="variant"
                :accept="accept || undefined"
                :multiple="multiple"
                :disabled="disabled"
                :label="messages.controls.fileUpload.dropzoneLabel"
                :description="messages.controls.fileUpload.dropzoneDesc"
                :button-label="messages.controls.fileUpload.buttonLabel"
                :drag-overlay-label="messages.controls.fileUpload.overlayLabel"
                @select="handlePlaygroundSelect"
                @reject="handlePlaygroundReject"
                @drag-change="playgroundDragging = $event"
              >
                <template v-if="variant === 'overlay'" #default="{ open }">
                  <div
                    style="
                      padding: 20px;
                      border: 1px solid var(--colorNeutralStroke2);
                      border-radius: var(--borderRadiusMedium);
                      background: var(--colorNeutralBackground1);
                      display: grid;
                      gap: 8px;
                    "
                  >
                    <strong>{{ messages.controls.fileUpload.overlayCardTitle }}</strong>
                    <p style="margin: 0; font-size: var(--fontSizeBase200); color: var(--colorNeutralForeground2)">
                      {{ messages.controls.fileUpload.overlayCardDesc }}
                    </p>
                    <div>
                      <VfkButton appearance="outline" size="small" :disabled="disabled" @click="open">
                        {{ messages.controls.fileUpload.buttonLabel }}
                      </VfkButton>
                    </div>
                  </div>
                </template>
              </VfkFileUpload>
            </div>
          </template>

          <template #readout>
            <span>{{ messages.controls.fileUpload.dragStateLabel }}:</span>
            <code class="demo-inline-code">
              {{
                playgroundDragging
                  ? messages.controls.fileUpload.draggingYes
                  : messages.controls.fileUpload.draggingNo
              }}
            </code>
            <template v-if="playgroundAccepted.length > 0">
              <span>{{ messages.controls.fileUpload.lastSelected }}:</span>
              <code class="demo-inline-code">
                {{ playgroundAccepted.map((f) => f.name).join(', ') }}
              </code>
            </template>
            <template v-if="playgroundRejected.length > 0">
              <span>{{ messages.controls.fileUpload.lastRejected }}:</span>
              <code class="demo-inline-code">
                {{ playgroundRejected.map((r) => `${r.name} (${r.reason})`).join(', ') }}
              </code>
            </template>
          </template>

          <template #controls>
            <div class="demo-control-field">
              <label class="demo-control-field__label" for="fu-variant">variant</label>
              <select id="fu-variant" v-model="variant" class="demo-native-select">
                <option v-for="item in variants" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>

            <div class="demo-control-field">
              <label class="demo-control-field__label" for="fu-accept">accept</label>
              <input
                id="fu-accept"
                v-model="accept"
                class="demo-native-select"
                type="text"
                placeholder=".json,image/*"
              />
            </div>

            <div class="demo-control-checks">
              <VfkCheckbox v-model="multiple" label="multiple" />
              <VfkCheckbox v-model="disabled" label="disabled" />
            </div>
          </template>
        </DemoPlayground>
      </section>

      <section id="file-upload-variants" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.fileUpload.secVariants }}</h2>
        </div>

        <div class="demo-stack">
          <DemoCard
            :title="messages.controls.fileUpload.cardDropzoneTitle"
            :description="messages.controls.fileUpload.cardDropzoneDesc"
            :code="dropzoneCode"
          >
            <VfkFileUpload
              accept=".json,image/*"
              :max-size="1024 * 1024"
              multiple
              :label="messages.controls.fileUpload.dropzoneLabel"
              :description="messages.controls.fileUpload.dropzoneDesc"
              style="max-width: 480px"
            />
          </DemoCard>

          <DemoCard
            :title="messages.controls.fileUpload.cardButtonTitle"
            :description="messages.controls.fileUpload.cardButtonDesc"
            :code="buttonCode"
          >
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
              <VfkFileUpload
                variant="button"
                multiple
                :button-label="messages.controls.fileUpload.buttonLabel"
                @select="(files) => (buttonAccepted = toFileEntries(files))"
              />
              <VfkFileUpload
                variant="button"
                @select="(files) => (buttonAccepted = toFileEntries(files))"
              >
                <template #default="{ open }">
                  <VfkButton appearance="primary" size="small" @click="open">
                    <template #start><DemoIcons name="file-upload" :size="14" /></template>
                    {{ messages.controls.fileUpload.customTrigger }}
                  </VfkButton>
                </template>
              </VfkFileUpload>
              <code v-if="buttonAccepted.length > 0" class="demo-inline-code">
                {{ buttonAccepted.map((f) => `${f.name} (${formatSize(f.size)})`).join(', ') }}
              </code>
            </div>
          </DemoCard>

          <DemoCard
            :title="messages.controls.fileUpload.cardOverlayTitle"
            :description="messages.controls.fileUpload.cardOverlayDesc"
            :code="overlayCode"
          >
            <VfkFileUpload
              variant="overlay"
              accept=".json"
              :drag-overlay-label="messages.controls.fileUpload.overlayLabel"
              style="max-width: 480px"
              @select="(files) => (overlayAccepted = toFileEntries(files))"
              @drag-change="overlayDragging = $event"
            >
              <template #default="{ open }">
                <div
                  style="
                    padding: 20px;
                    border: 1px solid var(--colorNeutralStroke2);
                    border-radius: var(--borderRadiusMedium);
                    background: var(--colorNeutralBackground1);
                    display: grid;
                    gap: 8px;
                  "
                >
                  <strong>{{ messages.controls.fileUpload.overlayCardTitle }}</strong>
                  <p style="margin: 0; font-size: var(--fontSizeBase200); color: var(--colorNeutralForeground2)">
                    {{ messages.controls.fileUpload.overlayCardDesc }}
                  </p>
                  <p style="margin: 0; font-size: var(--fontSizeBase200); color: var(--colorNeutralForeground3)">
                    {{ messages.controls.fileUpload.overlayCardHint }}
                  </p>
                  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px">
                    <VfkButton appearance="outline" size="small" @click="open">
                      {{ messages.controls.fileUpload.buttonLabel }}
                    </VfkButton>
                    <code class="demo-inline-code">
                      {{
                        overlayDragging
                          ? messages.controls.fileUpload.draggingYes
                          : overlayAccepted.length > 0
                            ? overlayAccepted.map((f) => f.name).join(', ')
                            : messages.controls.fileUpload.emptyLog
                      }}
                    </code>
                  </div>
                </div>
              </template>
            </VfkFileUpload>
          </DemoCard>
        </div>
      </section>

      <section id="file-upload-validation" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.fileUpload.secValidation }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.fileUpload.cardValidationTitle"
          :description="messages.controls.fileUpload.cardValidationDesc"
          :code="validationCode"
        >
          <div style="display: grid; gap: 12px; max-width: 520px">
            <VfkFileUpload
              accept=".json,.txt"
              :max-size="2048"
              :max-files="2"
              multiple
              :label="messages.controls.fileUpload.dropzoneLabel"
              :description="messages.controls.fileUpload.acceptHint"
              @select="handleValidationSelect"
              @reject="handleValidationReject"
            />
            <div style="display: grid; gap: 6px; font-size: var(--fontSizeBase200)">
              <div>
                <span>{{ messages.controls.fileUpload.lastSelected }}: </span>
                <code class="demo-inline-code">
                  {{
                    validationAccepted.length > 0
                      ? validationAccepted.map((f) => `${f.name} (${formatSize(f.size)})`).join(', ')
                      : messages.controls.fileUpload.emptyLog
                  }}
                </code>
              </div>
              <div>
                <span>{{ messages.controls.fileUpload.lastRejected }}: </span>
                <code class="demo-inline-code">
                  {{
                    validationRejected.length > 0
                      ? validationRejected
                          .map((r) => `${r.name} (${formatSize(r.size)}) - ${formatReason(r.reason)}`)
                          .join(' | ')
                      : messages.controls.fileUpload.emptyLog
                  }}
                </code>
              </div>
              <div>
                <VfkButton appearance="subtle" size="small" @click="clearValidationLog">
                  {{ messages.controls.fileUpload.clearLog }}
                </VfkButton>
              </div>
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="file-upload-states" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">{{ messages.controls.fileUpload.secStates }}</h2>
        </div>

        <DemoCard
          :title="messages.controls.fileUpload.cardDisabledTitle"
          :description="messages.controls.fileUpload.cardDisabledDesc"
          :code="disabledCode"
        >
          <div style="display: grid; gap: 12px; max-width: 480px">
            <VfkFileUpload
              disabled
              :label="messages.controls.fileUpload.dropzoneLabel"
              :description="messages.controls.fileUpload.dropzoneDesc"
            />
            <div>
              <VfkFileUpload
                variant="button"
                disabled
                :button-label="messages.controls.fileUpload.buttonLabel"
              />
            </div>
          </div>
        </DemoCard>
      </section>

      <section id="file-upload-api" class="demo-section">
        <div class="demo-section__head">
          <h2 class="demo-section__title">API</h2>
        </div>

        <div class="demo-stack">
          <DemoApiTable title="VfkFileUpload Props" :rows="propRows" />
          <DemoApiTable
            :title="`VfkFileUpload ${messages.controls.eventsSlots}`"
            :kind-label="messages.controls.eventsSlots"
            :rows="eventSlotRows"
            :show-default="false"
          />
        </div>
      </section>
    </div>

    <DemoToc :items="tocItems" />
  </div>
</template>
