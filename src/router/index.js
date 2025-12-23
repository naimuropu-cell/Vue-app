import { route } from 'quasar/wrappers'
import { createRouter, createWebHashHistory } from 'vue-router'
import routes from './routes'
import { useAuthStore } from 'src/stores/auth'

export default route(function () {
  const Router = createRouter({
    history: createWebHashHistory(),
    routes,
  })

  // ✅ Route Guard
  Router.beforeEach((to) => {
    const auth = useAuthStore()

    if (to.matched.some((r) => r.meta?.requiresAuth)) {
      if (!auth.currentUser) {
        return { path: '/' }
      }
    }

    return true
  })

  return Router
})
