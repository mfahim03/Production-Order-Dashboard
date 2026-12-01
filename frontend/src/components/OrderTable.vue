<script setup lang="ts">
import { NEXT_STATUS, type Order } from '@/types/order'

defineProps<{ orders: Order[]; loading: boolean; updatingId: string | null }>()
defineEmits<{ toggle: [order: Order] }>()

// The Mongo ObjectId is shown shortened; the full id is available on hover.
const shortId = (id: string) => `#${id.slice(-6).toUpperCase()}`
const badgeClass = (status: string) => `badge badge--${status.toLowerCase().replace(' ', '-')}`
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
</script>

<template>
  <p v-if="!orders.length" class="empty" role="status">
    {{ loading ? 'Loading orders…' : 'No orders found. Select “Add order” to create one.' }}
  </p>
  <div v-else class="table-wrap" role="region" aria-label="Production orders" tabindex="0" :aria-busy="loading">
    <table class="table" role="table">
      <caption class="sr-only">Production orders, sorted by due date</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">Order ID</th>
          <th role="columnheader" scope="col">Product name</th>
          <th role="columnheader" scope="col">Quantity</th>
          <th role="columnheader" scope="col">Status</th>
          <th role="columnheader" scope="col">Due date</th>
          <th role="columnheader" scope="col">Action</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="order in orders" :key="order._id" role="row">
          <td role="cell" data-label="Order ID" class="order-id" :title="order._id">{{ shortId(order._id) }}</td>
          <td role="cell" data-label="Product name"><strong>{{ order.productName }}</strong></td>
          <td role="cell" data-label="Quantity" class="num">{{ order.quantity }}</td>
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