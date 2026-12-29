import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { VfkFileUpload, type FileUploadRejectedItem } from './index'

enableAutoUnmount(afterEach)

function makeFile(name: string, size: number, type: string): File {
  const content = new Uint8Array(size)
  return new File([content], name, { type })
}

function createDragEvent(
  type: string,
  options: { types?: string[]; files?: File[]; relatedTarget?: EventTarget | null } = {},
): Event {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const dt = {
    types: options.types ?? [],
    files: options.files ?? [],
    dropEffect: 'none',
  }
  Object.defineProperty(event, 'dataTransfer', {
    configurable: true,
    value: dt,
  })
  if ('relatedTarget' in options) {
    Object.defineProperty(event, 'relatedTarget', {
      configurable: true,
      value: options.relatedTarget,
    })
  }
  return event
}

function dispatchInputChange(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: files,
  })
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

describe('VfkFileUpload', () => {
  it('dropzone 形态支持点击、Enter / Space 键盘激活，仅在显式传入 ariaLabel 时绑定，并忽略内部交互控件冒泡', async () => {
    const wrapper = mount(VfkFileUpload, {
      props: {
        label: '上传备份文件',
        description: '仅支持 JSON 文件',
      },
    })

    const root = wrapper.find('.vfk-file-upload--dropzone')
    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {})

    expect(root.attributes('role')).toBe('button')
    expect(root.attributes('tabindex')).toBe('0')
    expect(root.attributes('aria-label')).toBeUndefined()
    expect(root.text()).toContain('上传备份文件')
    expect(root.text()).toContain('仅支持 JSON 文件')

    await wrapper.setProps({ ariaLabel: '自定义上传区' })
    expect(root.attributes('aria-label')).toBe('自定义上传区')

    await root.trigger('click')
    expect(clickSpy).toHaveBeenCalledTimes(1)

    await root.trigger('keydown', { key: 'Enter' })
    await root.trigger('keydown', { key: ' ' })
    expect(clickSpy).toHaveBeenCalledTimes(3)

    // 自定义插槽内按钮、库内交互元素与 ARIA 角色控件点击不应再次触发外层 open()
    const slotWrapper = mount(
      defineComponent({
        components: { VfkFileUpload },
        template: `
          <VfkFileUpload>
            <template #default="{ open }">
              <button class="inner-btn" type="button" @click="open">内层触发</button>
              <button class="other-btn" type="button">其他操作</button>
              <fluent-link class="inner-link">查看说明</fluent-link>
              <fluent-checkbox class="inner-checkbox">记住选项</fluent-checkbox>
              <span class="inner-role-btn" role="button">自定义角色操作</span>
            </template>
          </VfkFileUpload>
        `,
      }),
    )
    const slotInput = slotWrapper.find('input[type="file"]').element as HTMLInputElement
    const slotClickSpy = vi.spyOn(slotInput, 'click').mockImplementation(() => {})

    await slotWrapper.find('.other-btn').trigger('click')
    await slotWrapper.find('.inner-link').trigger('click')
    await slotWrapper.find('.inner-checkbox').trigger('click')
    await slotWrapper.find('.inner-role-btn').trigger('click')
    expect(slotClickSpy).not.toHaveBeenCalled()

    await slotWrapper.find('.inner-btn').trigger('click')
    expect(slotClickSpy).toHaveBeenCalledTimes(1)
  })

  it('button 形态渲染默认 VfkButton，并支持自定义触发插槽', async () => {
    const wrapper = mount(VfkFileUpload, {
      props: {
        variant: 'button',
        buttonLabel: '导入快照',
        ariaLabel: '选择快照文件',
      },
    })

    const btn = wrapper.find('fluent-button')
    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {})

    expect(btn.exists()).toBe(true)
    expect(btn.attributes('aria-label')).toBe('选择快照文件')
    expect(btn.text()).toContain('导入快照')

    await btn.trigger('click')
    expect(clickSpy).toHaveBeenCalledTimes(1)

    const customWrapper = mount(
      defineComponent({
        components: { VfkFileUpload },
        template: `
          <VfkFileUpload variant="button">
            <template #default="{ open }">
              <button class="custom-trigger" type="button" @click="open">自定义按钮</button>
            </template>
          </VfkFileUpload>
        `,
      }),
    )
    const customInput = customWrapper.find('input[type="file"]').element as HTMLInputElement
    const customSpy = vi.spyOn(customInput, 'click').mockImplementation(() => {})
    await customWrapper.find('.custom-trigger').trigger('click')
    expect(customSpy).toHaveBeenCalledTimes(1)
  })

  it('overlay 形态支持嵌套 dragenter/dragleave 防闪烁、忽略非文件拖拽并在 disabled 时收起蒙层', async () => {
    const wrapper = mount(
      defineComponent({
        components: { VfkFileUpload },
        props: { disabled: Boolean },
        template: `
          <VfkFileUpload variant="overlay" :disabled="disabled" drag-overlay-label="松开导入">
            <div class="card-body">
              <span class="card-child">卡片内容</span>
            </div>
          </VfkFileUpload>
        `,
      }),
      { props: { disabled: false } },
    )

    const upload = wrapper.findComponent(VfkFileUpload)
    const root = wrapper.find('.vfk-file-upload--overlay').element
    const child = wrapper.find('.card-child').element

    // 非文件拖拽不显示蒙层
    root.dispatchEvent(createDragEvent('dragenter', { types: ['text/plain'] }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(false)
    expect(upload.emitted('drag-change')).toBeUndefined()

    // 文件拖拽进入根元素及子元素，再离开子元素，蒙层保持显示
    root.dispatchEvent(createDragEvent('dragenter', { types: ['Files'] }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(true)
    expect(wrapper.find('.vfk-file-upload__overlay').text()).toContain('松开导入')
    expect(upload.emitted('drag-change')?.at(-1)).toEqual([true])

    child.dispatchEvent(createDragEvent('dragenter', { types: ['Files'] }))
    child.dispatchEvent(createDragEvent('dragleave', { types: ['Files'] }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(true)

    // 全部离开后关闭蒙层
    root.dispatchEvent(createDragEvent('dragleave', { types: ['Files'] }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(false)
    expect(upload.emitted('drag-change')?.at(-1)).toEqual([false])

    // 拖入态切换为 disabled 时自动收起蒙层
    root.dispatchEvent(createDragEvent('dragenter', { types: ['Files'] }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(true)

    await wrapper.setProps({ disabled: true })
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(false)
    expect(upload.emitted('drag-change')?.at(-1)).toEqual([false])

    // 恢复启用后 drop 关闭蒙层并触发 select
    await wrapper.setProps({ disabled: false })
    root.dispatchEvent(createDragEvent('dragenter', { types: ['Files'] }))
    await nextTick()
    const file = makeFile('backup.json', 10, 'application/json')
    root.dispatchEvent(createDragEvent('drop', { types: ['Files'], files: [file] }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(false)
    expect(upload.emitted('select')?.[0]?.[0]).toEqual([file])
  })

  it('处理拖放边界：禁用态阻止默认打开并置 dropEffect=none、dragover 同步 dragDepth、切换 variant 与 relatedTarget 离开重置', async () => {
    const wrapper = mount(
      defineComponent({
        components: { VfkFileUpload },
        props: {
          disabled: Boolean,
          variant: {
            type: String as () => 'dropzone' | 'button' | 'overlay',
            default: 'overlay',
          },
        },
        template: `
          <VfkFileUpload :variant="variant" :disabled="disabled" drag-overlay-label="松开导入">
            <div class="card-body">
              <span class="card-child">卡片内容</span>
            </div>
          </VfkFileUpload>
        `,
      }),
      {
        props: { disabled: true, variant: 'overlay' },
        attachTo: document.body,
      },
    )

    const upload = wrapper.findComponent(VfkFileUpload)
    const root = wrapper.find('.vfk-file-upload').element
    const child = wrapper.find('.card-child').element

    // 禁用态 dragover 仍阻止默认打开文件，且 dropEffect 为 none
    const disabledDragOver = createDragEvent('dragover', { types: ['Files'] }) as DragEvent
    root.dispatchEvent(disabledDragOver)
    expect(disabledDragOver.defaultPrevented).toBe(true)
    expect(disabledDragOver.dataTransfer?.dropEffect).toBe('none')
    expect(upload.emitted('drag-change')).toBeUndefined()

    // 拖拽悬停期间从 disabled 切为启用，dragover 同步 dragDepth=1，内部切换不误关
    await wrapper.setProps({ disabled: false })
    const enabledDragOver = createDragEvent('dragover', { types: ['Files'] }) as DragEvent
    root.dispatchEvent(enabledDragOver)
    await nextTick()
    expect(enabledDragOver.dataTransfer?.dropEffect).toBe('copy')
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(true)
    expect(upload.emitted('drag-change')?.at(-1)).toEqual([true])

    child.dispatchEvent(createDragEvent('dragenter', { types: ['Files'] }))
    child.dispatchEvent(createDragEvent('dragleave', { types: ['Files'], relatedTarget: root }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(true)

    // relatedTarget 离开组件到外部节点时立即重置 dragDepth 并收起蒙层
    child.dispatchEvent(createDragEvent('dragleave', { types: ['Files'], relatedTarget: document.body }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(false)
    expect(upload.emitted('drag-change')?.at(-1)).toEqual([false])

    // relatedTarget 为 null（离开视口）时即使 dragDepth > 1 也立即收起
    root.dispatchEvent(createDragEvent('dragenter', { types: ['Files'] }))
    child.dispatchEvent(createDragEvent('dragenter', { types: ['Files'] }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(true)

    root.dispatchEvent(createDragEvent('dragleave', { types: ['Files'], relatedTarget: null }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(false)

    // 拖入态切换 variant 自动重置拖入态
    root.dispatchEvent(createDragEvent('dragenter', { types: ['Files'] }))
    await nextTick()
    expect(wrapper.find('.vfk-file-upload__overlay').exists()).toBe(true)

    await wrapper.setProps({ variant: 'dropzone' })
    await nextTick()
    expect(wrapper.find('.vfk-file-upload--dragging').exists()).toBe(false)
    expect(upload.emitted('drag-change')?.at(-1)).toEqual([false])
  })

  it('校验 accept、maxSize 与 maxFiles，支持通配符 */*、* 及带参数 MIME，并支持部分通过同时派发 select 与 reject', () => {
    const wrapper = mount(VfkFileUpload, {
      props: {
        accept: '.json, image/*, text/csv',
        multiple: true,
        maxSize: 100,
        maxFiles: 2,
      },
    })

    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const validJson = makeFile('DATA.JSON', 50, 'application/octet-stream')
    const validImg = makeFile('pic.png', 60, 'image/png')
    const validCsv = makeFile('table.csv', 40, 'text/csv')
    const badType = makeFile('doc.txt', 20, 'text/plain')
    const tooLarge = makeFile('huge.png', 200, 'image/png')

    dispatchInputChange(input, [validJson, badType, tooLarge, validImg, validCsv])

    const selected = wrapper.emitted('select')?.[0]?.[0] as File[]
    const rejected = wrapper.emitted('reject')?.[0]?.[0] as FileUploadRejectedItem[]
    expect(selected).toEqual([validJson, validImg])
    expect(rejected.map((item) => [item.file.name, item.reason])).toEqual([
      ['doc.txt', 'accept'],
      ['huge.png', 'max-size'],
      ['table.csv', 'max-files'],
    ])
    // 读完文件列表后自动清空 input.value，允许重复选择同一文件
    expect(input.value).toBe('')

    // accept="*/*" 与 accept="*" 放行全部文件
    for (const wildcard of ['*/*', '*']) {
      const wildcardWrapper = mount(VfkFileUpload, {
        props: {
          accept: wildcard,
          multiple: true,
        },
      })
      const wildcardInput = wildcardWrapper.find('input[type="file"]').element as HTMLInputElement
      dispatchInputChange(wildcardInput, [validJson, badType, validImg])
      expect(wildcardWrapper.emitted('reject')).toBeUndefined()
      expect(wildcardWrapper.emitted('select')?.[0]?.[0]).toEqual([validJson, badType, validImg])
    }

    // 带参数 MIME 忽略参数后精确匹配
    const mimeParamWrapper = mount(VfkFileUpload, {
      props: { accept: 'text/plain' },
    })
    const mimeParamInput = mimeParamWrapper.find('input[type="file"]').element as HTMLInputElement
    const utf8Text = makeFile('note.log', 12, 'text/plain;charset=utf-8')
    dispatchInputChange(mimeParamInput, [utf8Text])
    expect(mimeParamWrapper.emitted('reject')).toBeUndefined()
    expect(mimeParamWrapper.emitted('select')?.[0]?.[0]).toEqual([utf8Text])

    // 非法 maxSize / maxFiles 值被忽略
    const looseWrapper = mount(VfkFileUpload, {
      props: {
        multiple: true,
        maxSize: Number.NaN,
        maxFiles: 0,
      },
    })
    const looseInput = looseWrapper.find('input[type="file"]').element as HTMLInputElement
    dispatchInputChange(looseInput, [validJson, validImg, validCsv])
    expect(looseWrapper.emitted('reject')).toBeUndefined()
    expect(looseWrapper.emitted('select')?.[0]?.[0]).toHaveLength(3)

    // multiple 为 false 时 maxFiles 固定上限为 1
    const singleWrapper = mount(VfkFileUpload, {
      props: {
        multiple: false,
        maxFiles: 5,
      },
    })
    const singleInput = singleWrapper.find('input[type="file"]').element as HTMLInputElement
    dispatchInputChange(singleInput, [validJson, validImg])
    expect(singleWrapper.emitted('select')?.[0]?.[0]).toEqual([validJson])
    expect(
      (singleWrapper.emitted('reject')?.[0]?.[0] as FileUploadRejectedItem[]).map(
        (i) => i.reason,
      ),
    ).toEqual(['max-files'])
  })

  it('disabled 阻断点击、键盘、open() 与拖放，并暴露 el / inputEl / open / reset', async () => {
    const wrapper = mount(VfkFileUpload, {
      props: { disabled: true },
    })

    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {})
    const root = wrapper.find('.vfk-file-upload--dropzone')
    const exposed = wrapper.vm.$.exposed as {
      el: { value: HTMLElement | null }
      inputEl: { value: HTMLInputElement | null }
      open: () => void
      reset: () => void
    }

    expect(exposed.el.value).toBe(root.element)
    expect(exposed.inputEl.value).toBe(input)
    expect(root.attributes('tabindex')).toBe('-1')
    expect(root.attributes('aria-disabled')).toBe('true')

    await root.trigger('click')
    await root.trigger('keydown', { key: 'Enter' })
    exposed.open()
    expect(clickSpy).not.toHaveBeenCalled()

    const file = makeFile('a.json', 5, 'application/json')
    root.element.dispatchEvent(createDragEvent('drop', { types: ['Files'], files: [file] }))
    expect(wrapper.emitted('select')).toBeUndefined()

    await wrapper.setProps({ disabled: false })
    exposed.open()
    expect(clickSpy).toHaveBeenCalledTimes(1)
    exposed.reset()
    expect(input.value).toBe('')
  })
})
