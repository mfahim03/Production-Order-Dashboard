import type { NewOrder, Order, OrderPage, OrderSortField, OrderStatus, SortDirection } from '@/types/order'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}/api/orders${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const details = body?.details?.map((d: { message: string }) => d.message).join(' ')
    throw new Error(details || body?.error || `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export function listOrders(params: {
  page: number
  limit: number
  status?: OrderStatus | ''
  sortBy?: OrderSortField
  sortOrder?: SortDirection
}) {
  const query = new URLSearchParams({ page: String(params.page), limit: String(params.limit) })
  if (params.status) query.set('status', params.status)
  if (params.sortBy) query.set('sortBy', params.sortBy)
  if (params.sortOrder) query.set('sortOrder', params.sortOrder)
  return request<OrderPage>(`?${query}`)
}

export const createOrder = (order: NewOrder) =>
  request<Order>('', { method: 'POST', body: JSON.stringify(order) })

export const updateStatus = (id: string, status: OrderStatus) =>
  request<Order>(`/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
