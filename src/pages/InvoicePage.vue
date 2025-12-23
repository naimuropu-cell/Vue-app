<template>
  <q-page class="q-pa-md">
    <div class="row items-center q-mb-md">
      <div class="text-h5 text-weight-bold">Invoices</div>
      <q-space />
      <div class="text-caption text-grey-7">
        Showing orders from Local Storage
      </div>
    </div>

    <!-- Upcoming Orders -->
    <q-card bordered class="q-pa-md q-mb-md">
      <div class="row items-center q-mb-sm">
        <div class="text-subtitle1 text-weight-bold">
          Upcoming Orders (Latest First)
        </div>
        <q-space />
        <q-badge color="primary" outline>{{ upcoming.length }}</q-badge>
      </div>

      <div v-if="upcoming.length === 0" class="text-grey-7">
        No upcoming orders.
      </div>

      <q-table
        v-else
        flat
        bordered
        :rows="upcoming"
        :columns="columns"
        row-key="id"
        :rows-per-page-options="[5, 10, 20]"
      >
        <template #body-cell-createdAt="props">
          <q-td :props="props">
            {{ formatDate(props.row.createdAt) }}
          </q-td>
        </template>

        <template #body-cell-itemsCount="props">
          <q-td :props="props">
            {{ props.row.items?.length || 0 }}
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props" class="q-gutter-xs">
            <q-btn
              dense
              outline
              icon="visibility"
              label="View"
              @click="viewInvoice(props.row)"
            />
            <q-btn
              dense
              outline
              icon="download"
              label="Download"
              @click="downloadInvoice(props.row)"
            />
            <q-btn
              dense
              color="primary"
              icon="print"
              label="Print"
              @click="printFromList(props.row)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Previous Orders -->
    <q-card bordered class="q-pa-md">
      <div class="row items-center q-mb-sm">
        <div class="text-subtitle1 text-weight-bold">
          Previous Orders (Older Orders)
        </div>
        <q-space />
        <q-badge color="grey" outline>{{ previous.length }}</q-badge>
      </div>

      <div v-if="previous.length === 0" class="text-grey-7">
        No previous orders.
      </div>

      <q-table
        v-else
        flat
        bordered
        :rows="previous"
        :columns="columns"
        row-key="id"
        :rows-per-page-options="[5, 10, 20]"
      >
        <template #body-cell-createdAt="props">
          <q-td :props="props">
            {{ formatDate(props.row.createdAt) }}
          </q-td>
        </template>

        <template #body-cell-itemsCount="props">
          <q-td :props="props">
            {{ props.row.items?.length || 0 }}
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props" class="q-gutter-xs">
            <q-btn
              dense
              outline
              icon="visibility"
              label="View"
              @click="viewInvoice(props.row)"
            />
            <q-btn
              dense
              outline
              icon="download"
              label="Download"
              @click="downloadInvoice(props.row)"
            />
            <q-btn
              dense
              color="primary"
              icon="print"
              label="Print"
              @click="printFromList(props.row)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useOrdersStore } from 'src/stores/orders'

const router = useRouter()
const store = useOrdersStore()

const upcoming = computed(() => store.upcomingOrders)
const previous = computed(() => store.previousOrders)

const columns = [
  { name: 'id', label: 'Invoice ID', field: 'id', align: 'left', sortable: true },
  { name: 'createdAt', label: 'Date', field: 'createdAt', align: 'left', sortable: true },
  { name: 'customer', label: 'Customer', field: 'customer', align: 'left', sortable: true },
  { name: 'phone', label: 'Phone', field: 'phone', align: 'left' },
  { name: 'table', label: 'Table', field: 'table', align: 'left' },
  { name: 'itemsCount', label: 'Items', field: 'itemsCount', align: 'left' },
  { name: 'total', label: 'Total', field: 'total', align: 'left', sortable: true },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'left' },
]

function formatDate(ts) {
  if (!ts) return '-'
  return new Date(ts).toLocaleString()
}

function viewInvoice(order) {
  router.push(`/invoice/${order.id}`)
}

function invoiceToText(o) {
  const lines = []
  lines.push('NaimurCafe - Invoice')
  lines.push(`Invoice ID: ${o.id}`)
  lines.push(`Date: ${formatDate(o.createdAt)}`)
  lines.push('----------------------------')
  lines.push(`Customer: ${o.customer || 'Walk-in'}`)
  lines.push(`Phone: ${o.phone || '-'}`)
  lines.push(`Table: ${o.table || '-'}`)
  lines.push(`Seat: ${o.seat || '-'}`)
  lines.push('----------------------------')
  lines.push('Items:')
  ;(o.items || []).forEach((it) => {
    lines.push(`- ${it.name} (${it.category}) : ৳ ${it.price}`)
  })
  lines.push('----------------------------')
  lines.push(`Total: ৳ ${o.total}`)
  return lines.join('\n')
}

function downloadInvoice(order) {
  const text = invoiceToText(order)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = `invoice_${order.id}.txt`
  a.click()

  URL.revokeObjectURL(url)
}

function printFromList(order) {
  // set current invoice for the view page (optional)
  store.setCurrent(order)

  // open view page then print from there (more reliable)
  router.push(`/invoice/${order.id}`)
}
</script>
