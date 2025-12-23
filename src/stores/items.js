import { defineStore } from 'pinia'

const LS_KEY = 'naimurCafe_items_v1'

function readLS() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]')
  } catch {
    return []
  }
}
function writeLS(data) {
  localStorage.setItem(LS_KEY, JSON.stringify(data))
}

export const useItemsStore = defineStore('items', {
  state: () => ({
    items: readLS(),
  }),

  actions: {
    add(payload) {
      const item = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        name: payload.name.trim(),
        category: payload.category.trim(),
        price: Number(payload.price) || 0,
        createdAt: Date.now(),
      }
      this.items.unshift(item)
      writeLS(this.items)
    },

    update(id, payload) {
      const idx = this.items.findIndex((x) => x.id === id)
      if (idx === -1) return
      this.items[idx] = {
        ...this.items[idx],
        name: payload.name.trim(),
        category: payload.category.trim(),
        price: Number(payload.price) || 0,
        updatedAt: Date.now(),
      }
      writeLS(this.items)
    },

    remove(id) {
      this.items = this.items.filter((x) => x.id !== id)
      writeLS(this.items)
    },
  },
})
