import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DemoApiTable from './DemoApiTable.vue'

const rows = [
  { name: 'value', type: 'string', defaultValue: '—', description: '说明' },
  { name: 'default', type: 'slot', description: '插槽' },
]

describe('DemoApiTable', () => {
  it('把 title 渲染成小标题而不是透传为 DOM 属性', () => {
    const wrapper = mount(DemoApiTable, { props: { title: 'Props', rows } })

    const root = wrapper.find('.demo-api-wrap')
    expect(root.attributes('title')).toBeUndefined()
    expect(root.find('.demo-api-title').text()).toBe('Props')
  })

  it('未声明的属性不会透传到根节点', () => {
    const wrapper = mount(DemoApiTable, { props: { rows }, attrs: { title: 'Props', kind: 'event' } })

    const root = wrapper.find('.demo-api-wrap')
    expect(root.attributes('title')).toBeUndefined()
    expect(root.attributes('kind')).toBeUndefined()
  })

  it('不传 title 时没有小标题，列头使用默认「属性」', () => {
    const wrapper = mount(DemoApiTable, { props: { rows } })

    expect(wrapper.find('.demo-api-title').exists()).toBe(false)
    expect(wrapper.findAll('th').map((th) => th.text())[0]).toBe('属性')
  })

  it('kindLabel 切换首列表头，showDefault 为 false 时隐藏默认值列', () => {
    const wrapper = mount(DemoApiTable, {
      props: { title: '事件 / 插槽', kindLabel: '事件 / 插槽', rows, showDefault: false },
    })

    const headers = wrapper.findAll('th').map((th) => th.text())
    expect(headers).toEqual(['事件 / 插槽', '类型', '说明'])
    expect(wrapper.findAll('tbody tr')[0].findAll('td')).toHaveLength(3)
  })
})
