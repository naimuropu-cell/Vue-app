<template>
  <q-page class="q-pa-md">
    <div v-if="!invoice" class="text-grey-7">
      No invoice found.
    </div>

    <q-card v-else class="q-pa-md print-area">
      <div class="row items-center q-mb-md">
        <div class="text-h5 text-weight-bold">Invoice</div>
        <q-space />

        <!-- These buttons will NOT appear on paper -->
        <div class="no-print row q-gutter-sm">
          <q-btn outline icon="arrow_back" label="Back" @click="goBack" />
          <q-btn color="primary" icon="print" label="Print" @click="printInvoice" />
        </div>
      </div>

      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-md-6">
          <div class="text-caption text-grey-7">Invoice ID</div>
          <div class="text-weight-medium">{{ invoice.id }}</div>
        </div>

        <div class="col-12 col-md-6">
          <div class="text-caption text-grey-7">Date</div>
          <div class="text-weight-medium">{{ formatDate(invoice.createdAt) }}</div>
        </div>
      </div>

      <q-separator class="q-my-md" />

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <div class="text-caption text-grey-7">Customer</div>
          <div class="text-weight-medium">{{ invoice.customer || 'Walk-in' }}</div>
        </div>

        <div class="col-12 col-md-6">
          <div class="text-caption text-grey-7">Phone</div>
          <div class="text-weight-medium">{{ invoice.phone || '-' }}</div>
        </div>

        <div class="col-12 col-md-6 q-mt-sm">
          <div class="text-caption text-grey-7">Table</div>
          <div class="text-weight-medium">{{ invoice.table || '-' }}</div>
        </div>

        <div class="col-12 col-md-6 q-mt-sm">
          <div class="text-caption text-grey-7">Seat</div>
          <div class="text-weight-medium">{{ invoice.seat || '-' }}</div>
        </div>
      </div>

      <q-separator class="q-my-md" />

      <q-list bordered separator>
        <q-item v-for="it in invoice.items" :key="it.id">
          <q-item-section>
            <div class="text-weight-medium">{{ it.name }}</div>
            <div class="text-caption text-grey-7">{{ it.category }}</div>
          </q-item-section>

          <q-item-section side>
            ৳ {{ it.price }}
          </q-item-section>
        </q-item>
      </q-list>

      <q-separator class="q-my-md" />

      <div class="row items-center">
        <q-space />
        <div class="text-h6 text-weight-bold">
          Total: ৳ {{ invoice.total }}
        </div>
      </div>
    </q-card>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useOrdersStore } from 'src/stores/orders'

const router = useRouter()
const route = useRoute()
const store = useOrdersStore()

// ✅ invoice id route param থেকে নিবো
const invoice = computed(() => store.getById(route.params.id))

function printInvoice() {
  window.print()
}

function goBack() {
  router.push('/invoice')
}

function formatDate(ts) {
  if (!ts) return '-'
  const d = new Date(ts)
  return d.toLocaleString()
}
</script>

<style>
@media print {
  .no-print {
    display: none !important;
  }
}
</style>
