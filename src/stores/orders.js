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
    
    allOrders: (state) => state.orders,

    
    upcomingOrders: (state) => state.orders.slice(0, 5),

    
    previousOrders: (state) => state.orders.slice(5),
  },

  actions: {
   
    create(order) {
      const data = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        ...order,
        createdAt: Date.now(), 
      }

      this.orders.unshift(data)
      this.currentInvoice = data

      writeLS(LS_KEY, this.orders)
      writeLS(LS_CURRENT, data)
    },

   
    getById(id) {
      return this.orders.find(
        (o) => String(o.id) === String(id)
      )
    },

    
    setCurrent(invoice) {
      this.currentInvoice = invoice
      writeLS(LS_CURRENT, invoice)
    },

   
    clearAll() {
      this.orders = []
      this.currentInvoice = null
      writeLS(LS_KEY, [])
      writeLS(LS_CURRENT, null)
    },
  },
})
