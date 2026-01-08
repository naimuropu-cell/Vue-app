import { defineStore } from 'pinia'

const LS_KEY = 'naimurCafe_customers_v1'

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

export const useCustomersStore = defineStore('customers', {
  state: () => ({
    customers: readLS(LS_KEY, []), // { id, name, phone, lastVisitedAt, totalOrders }
  }),

  getters: {
    // recent customers first
    recentCustomers: (state) =>
      [...state.customers].sort((a, b) => (b.lastVisitedAt || 0) - (a.lastVisitedAt || 0)),

    nameOptions: (state) => state.customers.map((c) => c.name).filter(Boolean),
  },

  actions: {
    upsertCustomer({ name, phone }) {
      const cleanName = String(name || '').trim()
      const cleanPhone = String(phone || '').trim()

      if (!cleanName && !cleanPhone) return null

      const now = Date.now()

      // match by phone if possible, else by name
      let idx = -1
      if (cleanPhone) {
        idx = this.customers.findIndex((c) => String(c.phone || '') === cleanPhone)
      }
      if (idx === -1 && cleanName) {
        idx = this.customers.findIndex(
          (c) => String(c.name || '').toLowerCase() === cleanName.toLowerCase()
        )
      }

      if (idx !== -1) {
        const updated = {
          ...this.customers[idx],
          name: cleanName || this.customers[idx].name,
          phone: cleanPhone || this.customers[idx].phone,
          lastVisitedAt: now,
          totalOrders: (this.customers[idx].totalOrders || 0) + 1,
        }
        this.customers.splice(idx, 1, updated)
        writeLS(LS_KEY, this.customers)
        return updated
      }

      const data = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(now),
        name: cleanName,
        phone: cleanPhone,
        lastVisitedAt: now,
        totalOrders: 1,
      }
      this.customers.unshift(data)
      writeLS(LS_KEY, this.customers)
      return data
    },

    findByName(part) {
      const q = String(part || '').trim().toLowerCase()
      if (!q) return []
      return this.customers.filter((c) => String(c.name || '').toLowerCase().includes(q))
    },

    getByPhone(phone) {
      const p = String(phone || '').trim()
      if (!p) return null
      return this.customers.find((c) => String(c.phone || '') === p) || null
    },
  },
})
