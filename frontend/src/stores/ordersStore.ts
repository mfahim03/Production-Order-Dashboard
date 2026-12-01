import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as api from '@/api/ordersApi'
import {
  NEXT_STATUS,
  ORDER_STATUSES,
  type NewOrder,
  type Order,
  type OrderSortField,
  type OrderStatus,
  type SortDirection,
} from '@/types/order'

const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.')

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const total = ref(0)
  const page = ref(1)
  const limit = 10
  const statusFilter = ref<OrderStatus | ''>('')
  const sortBy = ref<OrderSortField>('dueDate')
  const sortOrder = ref<SortDirection>('asc')
  const counts = ref<Record<OrderStatus, number>>({ Pending: 0, 'In Progress': 0, Completed: 0 })
  const loading = ref(false)
  const updatingId = ref<string | null>(null)
  const error = ref<string | null>(null)

  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / limit)))
  const allCount = computed(() => Object.values(counts.value).reduce((a, b) => a + b, 0))

  async function load() {
    loading.value = true
    error.value = null
    try {
      const result = await api.listOrders({
        page: page.value,
        limit,
        status: statusFilter.value,
        sortBy: sortBy.value,
        sortOrder: sortOrder.value,
      })
      // The last order on a page may have left the filter; step back instead of showing an empty page.
      if (!result.items.length && page.value > 1) {
        page.value -= 1
        return load()
      }
      orders.value = result.items
      total.value = result.total
    } catch (e) {
      error.value = messageOf(e)
    } finally {
      loading.value = false
    }
  }

  async function loadCounts() {
    try {
      const results = await Promise.all(
        ORDER_STATUSES.map((status) => api.listOrders({ page: 1, limit: 1, status })),
      )
      ORDER_STATUSES.forEach((status, i) => (counts.value[status] = results[i]!.total))
    } catch {
      /* summary numbers are non-critical; the table reports its own errors */
    }
  }

  const refresh = () => Promise.all([load(), loadCounts()])

  function setFilter(status: OrderStatus | '') {
    statusFilter.value = status
    page.value = 1
    return load()
  }

  function goToPage(target: number) {
    page.value = Math.min(Math.max(1, target), totalPages.value)
    return load()
  }

  function setSort(field: OrderSortField) {
    if (sortBy.value === field) {
      sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortBy.value = field
      sortOrder.value = field === 'quantity' || field === 'priorityScore' ? 'desc' : 'asc'
    }
    page.value = 1
    return load()
  }

  function reverseSort() {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    page.value = 1
    return load()
  }

  async function createOrder(order: NewOrder) {
    await api.createOrder(order) // errors surface in the form
    page.value = 1
    await refresh()
  }

  async function toggleStatus(order: Order) {
    updatingId.value = order._id
    error.value = null
    try {
      await api.updateStatus(order._id, NEXT_STATUS[order.status].status)
      await refresh()
    } catch (e) {
      error.value = messageOf(e)
    } finally {
      updatingId.value = null
    }
  }

  return {
    orders, total, page, limit, statusFilter, sortBy, sortOrder, counts, loading, updatingId, error,
    totalPages, allCount, refresh, setFilter, setSort, reverseSort, goToPage, createOrder, toggleStatus,
  }
})
