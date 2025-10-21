import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ForecastTable from '../components/ForecastTable.vue'

describe('ForecastTable.vue', () => {
  it('should mount the component', () => {
    const wrapper = mount(ForecastTable)
    expect(wrapper.exists()).toBe(true)
  })
})
