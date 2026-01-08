<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Orders</div>

    <div class="row q-col-gutter-md">
      <!-- LEFT: Items -->
      <div class="col-12 col-md-7">
        <div class="text-subtitle1 q-mb-sm">Select Items</div>

        <div class="row q-col-gutter-md">
          <div v-for="it in items" :key="it.id" class="col-12 col-sm-6">
            <q-card
              bordered
              class="q-pa-sm cursor-pointer"
              :class="{ 'bg-green-1': selected[it.id] }"
              @click="toggle(it)"
            >
              <q-card-section>
                <div class="text-subtitle1">{{ it.name }}</div>
                <div class="text-caption">{{ it.category }}</div>
                <div class="text-weight-bold">৳ {{ it.price }}</div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </div>

      <!-- RIGHT: Order Info -->
      <div class="col-12 col-md-5">
        <q-card class="q-pa-md">
          <div class="text-subtitle1 text-weight-bold q-mb-sm">Order Information</div>

          <!-- ✅ Customer Suggestion + Auto Fill -->
          <q-select
            v-model="form.customer"
            filled
            use-input
            hide-selected
            fill-input
            input-debounce="200"
            label="Customer Name"
            :options="customerOptions"
            @filter="onCustomerFilter"
          />

          <q-input v-model="form.phone" label="Phone Number" filled />
          <q-input v-model="form.table" label="Table Number" filled />
          <q-input v-model="form.seat" label="Seat Number" filled />

          <q-separator class="q-my-md" />

          <div class="text-subtitle2">Total: ৳ {{ total }}</div>

          <q-btn
            class="q-mt-md full-width"
            color="primary"
            label="Confirm Order"
            @click="submit"
          />
        </q-card>
      </div>
    </div>

    <!-- ORDER HISTORY + SEARCH/FILTER -->
    <q-separator class="q-my-lg" />

    <div class="row items-center q-mb-sm">
      <div class="text-subtitle1 text-weight-bold">Order History</div>
    </div>

    <div class="row q-col-gutter-sm q-mb-md">
      <div class="col-12 col-md-8">
        <q-input
          v-model="orderQ"
          filled
          debounce="300"
          placeholder="Search orders (customer / phone / table)..."
        >
          <template #append><q-icon name="search" /></template>
        </q-input>
      </div>

      <div class="col-12 col-md-4">
        <q-select
          v-model="itemFilter"
          :options="itemOptions"
          filled
          label="Filter by Item"
          clearable
        />
      </div>
    </div>

    <div v-if="filteredOrders.length === 0" class="text-grey-7">
      No orders found.
    </div>

    <q-list v-else bordered separator>
      <q-item
        v-for="o in filteredOrders"
        :key="o.id"
        clickable
        v-ripple
        @click="openInvoice(o)"
      >
        <q-item-section>
          <div class="text-weight-medium">
            {{ o.customer || 'Walk-in' }} (Table: {{ o.table || '-' }})
          </div>
          <div class="text-caption text-grey-7">
            {{ o.phone || '-' }} • Items: {{ o.items?.length || 0 }} • Total: ৳ {{ o.total }}
          </div>
        </q-item-section>

        <q-item-section side>
          <q-icon name="chevron_right" />
        </q-item-section>
      </q-item>
    </q-list>
  </q-page>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useItemsStore } from 'src/stores/items'
import { useOrdersStore } from 'src/stores/orders'
import { useCustomersStore } from 'src/stores/customers'

const router = useRouter()
const itemsStore = useItemsStore()
const ordersStore = useOrdersStore()
const customersStore = useCustomersStore()

/* -------------------------
   Items + Select
-------------------------- */
const items = computed(() => itemsStore.items)
const selected = reactive({})

const form = reactive({
  customer: '',
  phone: '',
  table: '',
  seat: '',
})

function toggle(it) {
  if (selected[it.id]) {
    delete selected[it.id]
  } else {
    selected[it.id] = { ...it, qty: 1 }
  }
}

const total = computed(() =>
  Object.values(selected).reduce((sum, it) => sum + it.price * it.qty, 0)
)

/* -------------------------
   Customer Suggestions
-------------------------- */
const customerInput = ref('')

const customerOptions = computed(() => {
  const q = customerInput.value.trim().toLowerCase()
  const list = customersStore.recentCustomers || []

  if (!q) return list.slice(0, 8).map((c) => c.name).filter(Boolean)

  return list
    .filter((c) => String(c.name || '').toLowerCase().includes(q))
    .slice(0, 8)
    .map((c) => c.name)
    .filter(Boolean)
})

function onCustomerFilter(val, update) {
  update(() => {
    customerInput.value = val
  })
}

// auto-fill phone when customer selected/typed matches
watch(
  () => form.customer,
  (val) => {
    const name = String(val || '').trim()
    if (!name) return

    const match = customersStore.findByName(name)?.[0]
    if (match && !form.phone) {
      form.phone = match.phone || ''
    }
  }
)

// auto-fill name when phone matches
watch(
  () => form.phone,
  (val) => {
    const match = customersStore.getByPhone(val)
    if (match && !form.customer) {
      form.customer = match.name || ''
    }
  }
)

/* -------------------------
   Submit Order
-------------------------- */
function submit() {
  const list = Object.values(selected)
  if (!list.length) {
    alert('Select at least one item')
    return
  }

  // ✅ Save/Update customer record
  customersStore.upsertCustomer({
    name: form.customer,
    phone: form.phone,
  })

  ordersStore.create({
    customer: form.customer,
    phone: form.phone,
    table: form.table,
    seat: form.seat,
    items: list,
    total: total.value,
  })

  // clear selected
  Object.keys(selected).forEach((k) => delete selected[k])

  router.push('/invoice')
}

/* -------------------------
   Order History Search/Filter
-------------------------- */
const orderQ = ref('')
const itemFilter = ref(null)
const orders = computed(() => ordersStore.orders || [])

const itemOptions = computed(() => {
  const set = new Set()
  orders.value.forEach((o) => (o.items || []).forEach((it) => set.add(it.name)))
  return Array.from(set).sort()
})

const filteredOrders = computed(() => {
  const query = orderQ.value.trim().toLowerCase()

  return orders.value.filter((o) => {
    const hitQuery =
      !query ||
      String(o.customer || '').toLowerCase().includes(query) ||
      String(o.phone || '').toLowerCase().includes(query) ||
      String(o.table || '').toLowerCase().includes(query)

    const hitItem =
      !itemFilter.value || (o.items || []).some((it) => it.name === itemFilter.value)

    return hitQuery && hitItem
  })
})

function openInvoice(order) {
  // ✅ store method থাকলে সেটাই use করবে
  if (typeof ordersStore.setCurrent === 'function') {
    ordersStore.setCurrent(order)
  } else {
    // fallback
    ordersStore.currentInvoice = order
    localStorage.setItem('naimurCafe_current_invoice_v1', JSON.stringify(order))
  }
  router.push(`/invoice/${order.id}`)
}
</script>
