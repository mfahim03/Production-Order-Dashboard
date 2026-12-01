<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useOrdersStore } from '@/stores/ordersStore'
import { ORDER_STATUSES, type OrderStatus } from '@/types/order'
import OrderTable from '@/components/OrderTable.vue'
import OrderForm from '@/components/OrderForm.vue'

const store = useOrdersStore()
const formOpen = ref(false)

onMounted(() => store.refresh())

const onFilter = (event: Event) => store.setFilter((event.target as HTMLSelectElement).value as OrderStatus | '')
</script>

<template>
  <nav aria-label="Breadcrumb" class="breadcrumb">
    <span>Production</span><span aria-hidden="true">/</span><span aria-current="page">Orders</span>
  </nav>

  <header class="page-head">
    <div>
      <h1>Production orders</h1>
      <p class="muted">Track what is being built and when it is due.</p>
    </div>
    <button type="button" class="btn btn--primary" @click="formOpen = true">Add order</button>
  </header>

  <section class="stats" aria-label="Order summary">
    <dl class="stat"><dt>Total orders</dt><dd>{{ store.allCount }}</dd></dl>
    <dl v-for="status in ORDER_STATUSES" :key="status" class="stat">
      <dt>{{ status }}</dt><dd>{{ store.counts[status] }}</dd>
    </dl>
  </section>

  <p v-if="store.error" class="alert" role="alert">{{ store.error }}</p>

  <section class="card" aria-label="Order list">
    <div class="toolbar">
      <div class="toolbar-filter">
        <label for="status-filter">Status</label>
        <select id="status-filter" class="field" :value="store.statusFilter" @change="onFilter">
          <option value="">All statuses</option>
          <option v-for="status in ORDER_STATUSES" :key="status" :value="status">{{ status }}</option>
        </select>
      </div>
      <p class="muted" aria-live="polite">{{ store.total }} {{ store.total === 1 ? 'order' : 'orders' }}</p>
    </div>

    <OrderTable
      :orders="store.orders"
      :loading="store.loading"
      :updating-id="store.updatingId"
      :sort-by="store.sortBy"
      :sort-order="store.sortOrder"
      @toggle="store.toggleStatus"
      @sort="store.setSort"
      @reverse-sort="store.reverseSort"
    />

    <nav class="pagination" aria-label="Pagination">
      <button type="button" class="btn btn--sm" :disabled="store.page <= 1 || store.loading" @click="store.goToPage(store.page - 1)">Previous</button>
      <span>Page {{ store.page }} of {{ store.totalPages }}</span>
      <button type="button" class="btn btn--sm" :disabled="store.page >= store.totalPages || store.loading" @click="store.goToPage(store.page + 1)">Next</button>
    </nav>
  </section>

  <OrderForm :open="formOpen" @close="formOpen = false" />
</template>
