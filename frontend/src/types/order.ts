export const ORDER_STATUSES = ['Pending', 'In Progress', 'Completed'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]
export type OrderSortField = 'quantity' | 'priorityScore' | 'dueDate' | 'status'
export type SortDirection = 'asc' | 'desc'

export interface Order {
  _id: string
  productName: string
  quantity: number
  priorityScore: number
  status: OrderStatus
  dueDate: string
  createdAt: string
  updatedAt: string
}

export interface NewOrder {
  productName: string
  quantity: number
  dueDate: string
}

export interface OrderPage {
  items: Order[]
  total: number
  page: number
  limit: number
}

/** The status button moves an order to its next stage; Completed can be reopened. */
export const NEXT_STATUS: Record<OrderStatus, { status: OrderStatus; label: string }> = {
  Pending: { status: 'In Progress', label: 'Start' },
  'In Progress': { status: 'Completed', label: 'Complete' },
  Completed: { status: 'Pending', label: 'Reopen' },
}
