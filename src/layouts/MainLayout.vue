<template>
  <q-layout view="lHh Lpr lFf">
    <!-- TOP BAR (only when logged in) -->
    <q-header
      v-if="isLoggedIn"
      elevated
      :class="ui.dark ? 'bg-grey-9 text-white' : 'bg-teal-8 text-white'"
    >
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />

        <q-toolbar-title>Restaurant Management System</q-toolbar-title>

        <q-space />

        <!-- Theme toggle -->
        <q-btn
          flat
          :icon="ui.dark ? 'dark_mode' : 'light_mode'"
          :label="ui.dark ? 'Dark' : 'Light'"
          @click="ui.toggleTheme()"
        />

        <!-- Logout -->
        <q-btn flat icon="logout" label="Logout" @click="doLogout" />
      </q-toolbar>
    </q-header>

    <!-- LEFT NAV (only when logged in) -->
    <q-drawer
      v-if="isLoggedIn"
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :class="ui.dark ? 'bg-grey-10 text-white' : 'bg-grey-2 text-black'"
    >
      <div class="q-pa-md">
        <div class="text-subtitle1 text-weight-bold q-mb-md">Navigation Panel</div>

        <q-list bordered separator :class="ui.dark ? 'text-white' : 'text-black'">
          <q-item-label header :class="ui.dark ? 'text-grey-4' : 'text-grey-7'">
            Billing Panel
          </q-item-label>

          <q-item
            clickable
            v-ripple
            to="/setup"
            :active-class="ui.dark ? 'bg-teal-9 text-white' : 'bg-teal-2 text-black'"
          >
            <q-item-section avatar><q-icon name="store" /></q-item-section>
            <q-item-section>Restaurant Setup</q-item-section>
          </q-item>

          <q-item
            clickable
            v-ripple
            to="/items"
            :active-class="ui.dark ? 'bg-teal-9 text-white' : 'bg-teal-2 text-black'"
          >
            <q-item-section avatar><q-icon name="inventory_2" /></q-item-section>
            <q-item-section>All Items</q-item-section>
          </q-item>

          <q-item
            clickable
            v-ripple
            to="/orders"
            :active-class="ui.dark ? 'bg-teal-9 text-white' : 'bg-teal-2 text-black'"
          >
            <q-item-section avatar><q-icon name="receipt_long" /></q-item-section>
            <q-item-section>Orders</q-item-section>
          </q-item>

          <q-item
            clickable
            v-ripple
            to="/invoice"
            :active-class="ui.dark ? 'bg-teal-9 text-white' : 'bg-teal-2 text-black'"
          >
            <q-item-section avatar><q-icon name="description" /></q-item-section>
            <q-item-section>Invoice</q-item-section>
          </q-item>
        </q-list>
      </div>
    </q-drawer>

    <!-- PAGE CONTENT (ONLY ONE router-view) -->
    <q-page-container>
      <router-view />
    </q-page-container>

    <!-- FOOTER -->
    <q-footer
      v-if="isLoggedIn"
      bordered
      class="text-center q-pa-sm"
      :class="ui.dark ? 'bg-grey-9 text-grey-4' : 'bg-grey-2 text-grey-7'"
    >
      © 2025 Naimur--Restaurant Management System
    </q-footer>
  </q-layout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import { useUiStore } from 'src/stores/ui'

const ui = useUiStore()
const router = useRouter()
const auth = useAuthStore()

const isLoggedIn = computed(() => !!auth.currentUser)
const leftDrawerOpen = ref(false)

watch(
  isLoggedIn,
  (val) => {
    leftDrawerOpen.value = val
  },
  { immediate: true }
)

function doLogout() {
  auth.logout()
  router.push('/')
}
</script>
