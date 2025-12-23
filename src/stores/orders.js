import { defineStore } from 'pinia'

const LS_KEY = 'naimurCafe_orders_v1'
const LS_CURRENT = 'naimurCafe_current_invoice_v1'

function readLS(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback))
  } catch {
    return fallback
  }
}

function writeLS(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: readLS(LS_KEY, []),           // all orders
    currentInvoice: readLS(LS_CURRENT, null), // last created invoice
  }),

  getters: {
    // ✅ Latest first
    allOrders: (state) => state.orders,

    // ✅ Upcoming orders (latest 5)
    upcomingOrders: (state) => state.orders.slice(0, 5),

    // ✅ Previous orders (older)
    previousOrders: (state) => state.orders.slice(5),
  },

  actions: {
    // ✅ Create new order / invoice
    create(order) {
      const data = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        ...order,
        createdAt: Date.now(), // important for sorting
      }

      this.orders.unshift(data)
      this.currentInvoice = data

      writeLS(LS_KEY, this.orders)
      writeLS(LS_CURRENT, data)
    },

    // ✅ Get invoice by id (for InvoiceViewPage)
    getById(id) {
      return this.orders.find(
        (o) => String(o.id) === String(id)
      )
    },

    // ✅ Set current invoice manually (optional)
    setCurrent(invoice) {
      this.currentInvoice = invoice
      writeLS(LS_CURRENT, invoice)
    },

    // ✅ Clear all orders (optional / future use)
    clearAll() {
      this.orders = []
      this.currentInvoice = null
      writeLS(LS_KEY, [])
      writeLS(LS_CURRENT, null)
    },
  },
})
