<script setup lang="ts">
import { NEXT_STATUS, type Order, type OrderSortField, type SortDirection } from '@/types/order'

const props = defineProps<{
  orders: Order[]
  loading: boolean
  updatingId: string | null
  sortBy: OrderSortField
  sortOrder: SortDirection
}>()
const emit = defineEmits<{
  toggle: [order: Order]
  sort: [field: OrderSortField]
  reverseSort: []
}>()

// The Mongo ObjectId is shown shortened; the full id is available on hover.
const shortId = (id: string) => `#${id.slice(-6).toUpperCase()}`
const badgeClass = (status: string) => `badge badge--${status.toLowerCase().replace(' ', '-')}`
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
const sortAria = (field: OrderSortField) =>
  props.sortBy === field ? (props.sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'
const nextSortDirection = (field: OrderSortField) =>
  props.sortBy === field
    ? props.sortOrder === 'asc' ? 'descending' : 'ascending'
    : field === 'quantity' || field === 'priorityScore' ? 'descending' : 'ascending'
const sortIndicator = (field: OrderSortField) =>
  props.sortBy !== field ? '↕' : props.sortOrder === 'asc' ? '↑' : '↓'
const onMobileSort = (event: Event) => emit('sort', (event.target as HTMLSelectElement).value as OrderSortField)
</script>

<template>
  <p v-if="!orders.length" class="empty" role="status">
    {{ loading ? 'Loading orders…' : 'No orders found. Select “Add order” to create one.' }}
  </p>
  <div v-else class="table-wrap" role="region" aria-label="Production orders" tabindex="0" :aria-busy="loading">
    <div class="mobile-sort-controls">
      <label for="mobile-sort">Sort by</label>
      <select id="mobile-sort" class="field" :value="sortBy" :disabled="loading" @change="onMobileSort">
        <option value="quantity">Quantity</option>
        <option value="priorityScore">Priority score</option>
        <option value="dueDate">Due date</option>
        <option value="status">Status</option>
      </select>
      <button
        type="button"
        class="btn btn--sm"
        :disabled="loading"
        :aria-label="`Reverse sort direction (currently ${sortOrder === 'asc' ? 'ascending' : 'descending'})`"
        @click="emit('reverseSort')"
      >{{ sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending' }}</button>
    </div>
    <table class="table" role="table">
      <caption class="sr-only">Production orders. Sort by quantity, priority score, status, or due date.</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">Order ID</th>
          <th role="columnheader" scope="col">Product name</th>
          <th role="columnheader" scope="col" :aria-sort="sortAria('quantity')">
            <button type="button" class="sort-button" :disabled="loading" :aria-label="`Sort by quantity ${nextSortDirection('quantity')}`" @click="$emit('sort', 'quantity')">
              Quantity <span class="sort-indicator" aria-hidden="true">{{ sortIndicator('quantity') }}</span>
            </button>
          </th>
          <th role="columnheader" scope="col" :aria-sort="sortAria('priorityScore')">
            <button type="button" class="sort-button" :disabled="loading" :aria-label="`Sort by priority score ${nextSortDirection('priorityScore')}`" @click="$emit('sort', 'priorityScore')">
              Priority score <span class="sort-indicator" aria-hidden="true">{{ sortIndicator('priorityScore') }}</span>
            </button>
          </th>
          <th role="columnheader" scope="col" :aria-sort="sortAria('status')">
            <button type="button" class="sort-button" :disabled="loading" :aria-label="`Sort by status ${nextSortDirection('status')}`" @click="$emit('sort', 'status')">
              Status <span class="sort-indicator" aria-hidden="true">{{ sortIndicator('status') }}</span>
            </button>
          </th>
          <th role="columnheader" scope="col" :aria-sort="sortAria('dueDate')">
            <button type="button" class="sort-button" :disabled="loading" :aria-label="`Sort by due date ${nextSortDirection('dueDate')}`" @click="$emit('sort', 'dueDate')">
              Due date <span class="sort-indicator" aria-hidden="true">{{ sortIndicator('dueDate') }}</span>
            </button>
          </th>
          <th role="columnheader" scope="col">Action</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="order in orders" :key="order._id" role="row">
          <td role="cell" data-label="Order ID" class="order-id" :title="order._id">{{ shortId(order._id) }}</td>
          <td role="cell" data-label="Product name"><strong>{{ order.productName }}</strong></td>
          <td role="cell" data-label="Quantity" class="num">{{ order.quantity }}</td>
          <td role="cell" data-label="Priority">
            <span
              class="priority-score"
              :class="{ 'priority-score--high': order.priorityScore >= 70, 'priority-score--medium': order.priorityScore >= 40 && order.priorityScore < 70 }"
              :aria-label="`Priority score ${order.priorityScore} out of 100`"
              :title="`Priority score: ${order.priorityScore} / 100`"
            >{{ order.priorityScore }}<small>/100</small></span>
          </td>
          <td role="cell" data-label="Status"><span :class="badgeClass(order.status)">{{ order.status }}</span></td>
          <td role="cell" data-label="Due date">{{ formatDate(order.dueDate) }}</td>
          <td role="cell" data-label="Action">
            <button
              type="button"
              class="btn btn--sm"
              :disabled="updatingId === order._id"
              :aria-label="`${NEXT_STATUS[order.status].label} order ${shortId(order._id)}`"
              @click="$emit('toggle', order)"
            >
              {{ NEXT_STATUS[order.status].label }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
