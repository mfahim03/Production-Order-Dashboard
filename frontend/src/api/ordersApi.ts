import type { NewOrder, Order, OrderPage, OrderStatus } from '@/types/order'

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

export function listOrders(params: { page: number; limit: number; status?: OrderStatus | '' }) {
  const query = new URLSearchParams({ page: String(params.page), limit: String(params.limit) })
  if (params.status) query.set('status', params.status)
  return request<OrderPage>(`?${query}`)
}

export const createOrder = (order: NewOrder) =>
  request<Order>('', { method: 'POST', body: JSON.stringify(order) })

export const updateStatus = (id: string, status: OrderStatus) =>
  request<Order>(`/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })