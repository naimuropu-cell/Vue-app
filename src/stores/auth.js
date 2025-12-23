import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    users: JSON.parse(localStorage.getItem('users') || '[]'),
    currentUser: JSON.parse(localStorage.getItem('currentUser')),
  }),

  actions: {
    register(user) {
      this.users.push(user)
      localStorage.setItem('users', JSON.stringify(this.users))
    },

    login(data) {
      const found = this.users.find(
        (u) => u.email === data.email && u.password === data.password
      )
      if (!found) return false

      this.currentUser = found
      localStorage.setItem('currentUser', JSON.stringify(found))
      return true
    },

    logout() {
      this.currentUser = null
      localStorage.removeItem('currentUser')
    },
  },
})
