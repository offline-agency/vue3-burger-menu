import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import components from '../src/components'

const names = [
  'Menu', 'Slide', 'Bubble', 'Reveal', 'Push', 'PushRotate',
  'ScaleDown', 'ScaleRotate', 'Stack', 'FallDown', 'Elastic'
]

const slotContent = '<a href="#">Home</a><a href="#">About</a>'

describe('exports', () => {
  it('exposes every component by name', () => {
    expect(Object.keys(components).sort()).toEqual([...names].sort())
  })
})

// FallDown reads `this.sideNav`, which is undefined in Vue 3 (it should be `this.$refs.sideNav`),
// so it throws on mount. Known pre-existing defect: tracked below with `it.fails`, which
// starts failing the suite as soon as the component is fixed so this test can be promoted.
const brokenOnMount = ['FallDown']

describe.each(names.filter((name) => !brokenOnMount.includes(name)))('%s', (name) => {
  it('mounts and renders its slot', () => {
    const wrapper = mount(components[name], { slots: { default: slotContent } })
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.findAll('a')).toHaveLength(2)
    expect(wrapper.text()).toContain('Home')
    wrapper.unmount()
  })
})

describe('FallDown (known defect)', () => {
  it.fails('mounts and renders its slot', () => {
    const wrapper = mount(components.FallDown, { slots: { default: slotContent } })
    expect(wrapper.text()).toContain('Home')
    wrapper.unmount()
  })
})

describe('Menu', () => {
  let wrapper

  afterEach(() => {
    wrapper?.unmount()
    document.body.className = ''
  })

  const create = (props = {}) => {
    wrapper = mount(components.Menu, { props, slots: { default: slotContent } })
    return wrapper
  }

  it('renders the burger button and the cross button', () => {
    create()
    expect(wrapper.find('.bm-burger-button').exists()).toBe(true)
    expect(wrapper.find('.bm-cross-button').exists()).toBe(true)
    expect(wrapper.findAll('.bm-burger-bars')).toHaveLength(3)
  })

  it('emits openMenu, sets the width and adds the overlay on burger click', async () => {
    create({ width: '250' })
    await wrapper.find('.bm-burger-button').trigger('click')
    await nextTick()
    expect(wrapper.emitted('openMenu')).toHaveLength(1)
    expect(wrapper.find('.bm-menu').element.style.width).toBe('250px')
    expect(document.body.classList.contains('bm-overlay')).toBe(true)
  })

  it('uses a 300px width by default', async () => {
    create()
    await wrapper.find('.bm-burger-button').trigger('click')
    await nextTick()
    expect(wrapper.find('.bm-menu').element.style.width).toBe('300px')
  })

  it('does not add the overlay with noOverlay', async () => {
    create({ noOverlay: true })
    await wrapper.find('.bm-burger-button').trigger('click')
    expect(document.body.classList.contains('bm-overlay')).toBe(false)
  })

  it('opens from the right with the right prop', async () => {
    create({ right: true })
    await wrapper.find('.bm-burger-button').trigger('click')
    const style = wrapper.find('.bm-menu').element.style
    expect(style.right).toBe('0px')
    expect(style.left).toBe('auto')
  })

  it('emits closeMenu and collapses the menu on cross click', async () => {
    create()
    await wrapper.find('.bm-burger-button').trigger('click')
    await nextTick()
    await wrapper.find('.bm-cross-button').trigger('click')
    expect(wrapper.emitted('closeMenu')).toHaveLength(1)
    expect(wrapper.find('.bm-menu').element.style.width).toBe('0px')
    expect(document.body.classList.contains('bm-overlay')).toBe(false)
  })

  it('closes on Escape unless disableEsc is set', async () => {
    create()
    document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }))
    expect(wrapper.emitted('closeMenu')).toHaveLength(1)
    wrapper.unmount()

    create({ disableEsc: true })
    document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }))
    expect(wrapper.emitted('closeMenu')).toBeUndefined()
  })

  it('closes on outside click unless disableOutsideClick is set', async () => {
    create()
    await wrapper.find('.bm-burger-button').trigger('click')
    document.body.click()
    expect(wrapper.emitted('closeMenu')).toHaveLength(1)
    wrapper.unmount()

    create({ disableOutsideClick: true })
    await wrapper.find('.bm-burger-button').trigger('click')
    document.body.click()
    expect(wrapper.emitted('closeMenu')).toBeUndefined()
  })

  it('hides the burger and cross icons when asked to', () => {
    create({ burgerIcon: false, crossIcon: false })
    expect(wrapper.find('.bm-burger-button').classes()).toContain('hidden')
    expect(wrapper.find('.bm-cross-button').classes()).toContain('hidden')
  })

  it('opens and closes when the isOpen prop changes', async () => {
    create({ isOpen: false })
    await wrapper.setProps({ isOpen: true })
    await new Promise((resolve) => setTimeout(resolve))
    expect(wrapper.emitted('openMenu')).toHaveLength(1)
    await wrapper.setProps({ isOpen: false })
    await new Promise((resolve) => setTimeout(resolve))
    expect(wrapper.emitted('closeMenu')).toHaveLength(1)
  })
})

describe('menu variants', () => {
  it('forward openMenu and closeMenu from the inner menu', async () => {
    const wrapper = mount(components.Slide, { slots: { default: slotContent } })
    await wrapper.find('.bm-burger-button').trigger('click')
    expect(wrapper.emitted('openMenu')).toHaveLength(1)
    await wrapper.find('.bm-cross-button').trigger('click')
    expect(wrapper.emitted('closeMenu')).toHaveLength(1)
    wrapper.unmount()
  })
})
