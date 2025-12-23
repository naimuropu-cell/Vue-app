<template>
  <q-page class="row items-center justify-center bg-grey-2">
    <q-card style="width: 360px" class="q-pa-lg">
      <q-card-section class="text-center">
        <div class="text-h6">{{ isRegister ? 'Register' : 'Login' }}</div>
      </q-card-section>

      <!-- LOGIN -->
      <q-card-section v-if="!isRegister" class="q-gutter-md">
        <q-input v-model="login.email" label="Email" filled />
        <q-input v-model="login.password" label="Password" type="password" filled />
      </q-card-section>

      <!-- REGISTER -->
      <q-card-section v-else class="q-gutter-md">
        <q-input v-model="register.name" label="Name" filled />
        <q-input v-model="register.email" label="Email" filled />
        <q-input v-model="register.phone" label="Phone" filled />
        <q-input v-model="register.password" label="Password" type="password" filled />
        <q-input v-model="register.confirm" label="Confirm Password" type="password" filled />
      </q-card-section>

      <q-card-actions align="between">
        <q-btn
          flat
          color="primary"
          :label="isRegister ? 'Back to Login' : 'Register'"
          @click="toggle"
        />
        <q-btn
          color="primary"
          :label="isRegister ? 'Create Account' : 'Login'"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const isRegister = ref(false)

const login = ref({
  email: '',
  password: '',
})

const register = ref({
  name: '',
  email: '',
  phone: '',
  password: '',
  confirm: '',
})

function toggle() {
  isRegister.value = !isRegister.value
}

function submit() {
  if (isRegister.value) {
    if (register.value.password !== register.value.confirm) {
      alert('Password mismatch')
      return
    }
    auth.register(register.value)
    isRegister.value = false
  } else {
    const ok = auth.login(login.value)
    if (!ok) {
      alert('Invalid credentials')
      return
    }
    router.push('/setup')
  }
}
</script>
