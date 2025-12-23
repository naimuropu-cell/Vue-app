import { defineStore } from 'pinia'
import { Dark } from 'quasar'

const LS_THEME_KEY = 'naimurCafe_theme_v1'

export const useUiStore = defineStore('ui', {
  state: () => ({
    dark: localStorage.getItem(LS_THEME_KEY) === 'dark',
  }),

  actions: {
    applyTheme() {
      Dark.set(this.dark)
      localStorage.setItem(LS_THEME_KEY, this.dark ? 'dark' : 'light')
    },
    toggleTheme() {
      this.dark = !this.dark
      this.applyTheme()
    },
  },
})
