import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import OrderTable from '../OrderTable.vue'
import type { Order } from '../../types/order'

const orders: Order[] = [
  { _id: '64b7f0c2a1b2c3d4e5f60001', productName: 'Widget A', quantity: 50, priorityScore: 21, status: 'Pending', dueDate: '2026-12-20T00:00:00.000Z', createdAt: '', updatedAt: '' },
  { _id: '64b7f0c2a1b2c3d4e5f60002', productName: 'Gear B', quantity: 120, priorityScore: 6, status: 'In Progress', dueDate: '2027-01-05T00:00:00.000Z', createdAt: '', updatedAt: '' },
]

const mountTable = (list = orders) => mount(OrderTable, {
  props: { orders: list, loading: false, updatingId: null, sortBy: 'dueDate', sortOrder: 'asc' },
})

describe('OrderTable', () => {
  it('renders one row per order with its details', () => {
    const wrapper = mountTable()
    const rows = wrapper.findAll('tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows[0]!.text()).toContain('Widget A')
    expect(rows[0]!.text()).toContain('50')
    expect(rows[0]!.text()).toContain('Pending')
    expect(rows[0]!.text()).toContain('20 Dec 2026')
  })

  it('offers the next status action and emits toggle when clicked', async () => {
    const wrapper = mountTable()
    const startButton = wrapper.get('button[aria-label="Start order #F60001"]')
    const completeButton = wrapper.get('button[aria-label="Complete order #F60002"]')
    expect(startButton.text()).toBe('Start')
    expect(completeButton.text()).toBe('Complete')
    await startButton.trigger('click')
    expect(wrapper.emitted('toggle')![0]).toEqual([orders[0]])
  })

  it('shows an empty state instead of a table when there are no orders', () => {
    const wrapper = mountTable([])
    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.text()).toContain('No orders found')
  })
})
