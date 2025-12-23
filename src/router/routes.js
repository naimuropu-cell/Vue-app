const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      // Login page
      { path: '', component: () => import('pages/AuthPage.vue') },

      // Protected pages
      {
        path: 'setup',
        component: () => import('pages/RestaurantSetupPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'items',
        component: () => import('pages/ItemsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'orders',
        component: () => import('pages/OrdersPage.vue'),
        meta: { requiresAuth: true },
      },

      // Invoice list page
      {
        path: 'invoice',
        component: () => import('pages/InvoicePage.vue'),
        meta: { requiresAuth: true },
      },

      // Single invoice view page
      {
        path: 'invoice/:id',
        component: () => import('pages/InvoiceViewPage.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },

  // 404
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes
