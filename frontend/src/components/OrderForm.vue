<script setup lang="ts">
import { ref, watch } from 'vue'
import { useOrdersStore } from '@/stores/ordersStore'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const store = useOrdersStore()

const dialog = ref<HTMLDialogElement>()
const productName = ref('')
const quantity = ref<number | string>('')
const dueDate = ref('')
const errors = ref<Record<string, string>>({})
const formError = ref('')
const submitting = ref(false)

// A native <dialog> opened with showModal() traps focus, closes on Escape and restores focus.
watch(() => props.open, (open) => {
  if (open) {
    productName.value = ''
    quantity.value = ''
    dueDate.value = ''
    errors.value = {}
    formError.value = ''
    dialog.value?.showModal()
  } else {
    dialog.value?.close()
  }
})

function validate() {
  const next: Record<string, string> = {}
  if (!productName.value.trim()) next.productName = 'Enter a product name.'
  const qty = Number(quantity.value)
  if (quantity.value === '' || !Number.isInteger(qty) || qty < 1) next.quantity = 'Enter a whole number of 1 or more.'
  if (!dueDate.value) next.dueDate = 'Choose a due date.'
  errors.value = next
  return Object.keys(next).length === 0
}

async function submit() {
  formError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    await store.createOrder({
      productName: productName.value.trim(),
      quantity: Number(quantity.value),
      dueDate: dueDate.value,
    })
    emit('close')
  } catch (e) {
    formError.value = e instanceof Error ? e.message : 'The order could not be saved.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <dialog ref="dialog" class="dialog" aria-labelledby="order-form-title" @close="emit('close')" @click.self="emit('close')">
    <form novalidate @submit.prevent="submit">
      <h2 id="order-form-title">Add production order</h2>

      <div class="field-group">
        <label for="product-name">Product name</label>
        <input
          id="product-name" v-model="productName" class="field" type="text" autocomplete="off" autofocus
          :aria-invalid="!!errors.productName" :aria-describedby="errors.productName ? 'product-name-error' : undefined"
        />
        <p v-if="errors.productName" id="product-name-error" class="error-text">{{ errors.productName }}</p>
      </div>

      <div class="field-group">
        <label for="quantity">Quantity</label>
        <input
          id="quantity" v-model.number="quantity" class="field" type="number" min="1" step="1" inputmode="numeric"
          :aria-invalid="!!errors.quantity" :aria-describedby="errors.quantity ? 'quantity-error' : undefined"
        />
        <p v-if="errors.quantity" id="quantity-error" class="error-text">{{ errors.quantity }}</p>
      </div>

      <div class="field-group">
        <label for="due-date">Due date</label>
        <input
          id="due-date" v-model="dueDate" class="field" type="date"
          :aria-invalid="!!errors.dueDate" :aria-describedby="errors.dueDate ? 'due-date-error' : undefined"
        />
        <p v-if="errors.dueDate" id="due-date-error" class="error-text">{{ errors.dueDate }}</p>
      </div>

      <p v-if="formError" class="error-text" role="alert">{{ formError }}</p>

      <div class="form-actions">
        <button type="button" class="btn" @click="emit('close')">Cancel</button>
        <button type="submit" class="btn btn--primary" :disabled="submitting">
          {{ submitting ? 'Saving…' : 'Save order' }}
        </button>
      </div>
    </form>
  </dialog>
</template>