import { defineStore } from 'pinia'

const LS_KEY = 'naimurCafe_restaurants_v1'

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

export const useRestaurantStore = defineStore('restaurant', {
  state: () => ({
    restaurants: readLS(),
  }),

  actions: {
    add(payload) {
      const item = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        ...payload,
        createdAt: Date.now(),
      }
      this.restaurants.unshift(item)
      writeLS(this.restaurants)
    },

    update(id, payload) {
      const idx = this.restaurants.findIndex((r) => r.id === id)
      if (idx === -1) return
      this.restaurants[idx] = { ...this.restaurants[idx], ...payload, updatedAt: Date.now() }
      writeLS(this.restaurants)
    },

    remove(id) {
      this.restaurants = this.restaurants.filter((r) => r.id !== id)
      writeLS(this.restaurants)
    },
  },
})
