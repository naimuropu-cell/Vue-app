<template>
  <q-page class="q-pa-md">
    <div class="row q-col-gutter-md">
      <!-- Left: Form -->
      <div class="col-12 col-md-5">
        <q-card class="q-pa-md">
          <div class="text-h6 text-weight-bold">My Restaurant Setup</div>
          <div class="text-caption text-grey-7 q-mb-md">
            Add / Edit restaurant information
          </div>

          <q-form @submit.prevent="onSubmit" class="q-gutter-md">
            <q-input v-model.trim="form.name" label="Restaurant Name" filled />

            <!-- Logo Upload -->
            <div>
              <div class="text-caption text-grey-7 q-mb-xs">Logo Upload</div>
              <q-file
                v-model="logoFile"
                filled
                accept="image/*"
                label="Choose Logo"
                @update:model-value="onLogoPick"
              />
              <div v-if="form.logoDataUrl" class="q-mt-sm">
                <q-img
                  :src="form.logoDataUrl"
                  style="max-width: 140px; border-radius: 10px"
                  ratio="1"
                />
              </div>
            </div>

            <q-input v-model.trim="form.address" label="Address" filled type="textarea" />
            <q-input v-model.trim="form.phone" label="Phone Number" filled />

            <!-- Branches -->
            <div>
              <div class="row items-center q-mb-sm">
                <div class="text-subtitle2">Branch Name(s)</div>
                <q-space />
                <q-btn
                  dense
                  flat
                  icon="add"
                  label="Add Branch"
                  color="primary"
                  @click="addBranch"
                />
              </div>

              <div class="q-gutter-sm">
                <div
                  v-for="(b, idx) in form.branches"
                  :key="idx"
                  class="row items-center q-col-gutter-sm"
                >
                  <div class="col">
                    <q-input
                      v-model.trim="form.branches[idx]"
                      :label="`Branch ${idx + 1}`"
                      filled
                      dense
                    />
                  </div>
                  <div class="col-auto">
                    <q-btn
                      dense
                      flat
                      color="negative"
                      icon="close"
                      @click="removeBranch(idx)"
                      :disable="form.branches.length === 1"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div class="row q-col-gutter-sm">
              <div class="col">
                <q-btn
                  type="submit"
                  :label="editingId ? 'Update Restaurant' : 'Add Restaurant'"
                  color="primary"
                  unelevated
                  class="full-width"
                />
              </div>
              <div class="col" v-if="editingId">
                <q-btn
                  label="Cancel Edit"
                  color="grey-7"
                  flat
                  class="full-width"
                  @click="resetForm"
                />
              </div>
            </div>
          </q-form>
        </q-card>

        <!-- Navigation Buttons -->
        <q-card class="q-pa-md q-mt-md">
          <div class="text-subtitle1 text-weight-medium q-mb-sm">Navigation</div>
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-4">
              <q-btn label="All Items" class="full-width" outline color="primary" @click="go('/items')" />
            </div>
            <div class="col-12 col-sm-4">
              <q-btn label="Orders" class="full-width" outline color="primary" @click="go('/orders')" />
            </div>
            <div class="col-12 col-sm-4">
              <q-btn label="Invoice" class="full-width" outline color="primary" @click="go('/invoice')" />
            </div>
          </div>
        </q-card>
      </div>

      <!-- Right: List -->
      <div class="col-12 col-md-7">
        <q-card class="q-pa-md">
          <div class="row items-center q-mb-md">
            <div class="text-h6 text-weight-bold">Saved Restaurants</div>
            <q-space />
            <q-btn flat color="negative" icon="logout" label="Logout" @click="logout" />
          </div>

          <q-separator class="q-mb-md" />

          <div v-if="restaurants.length === 0" class="text-grey-7">
            No restaurant added yet.
          </div>

          <div class="q-gutter-md" v-else>
            <q-card
              v-for="r in restaurants"
              :key="r.id"
              bordered
              class="q-pa-sm"
            >
              <q-card-section class="row items-center q-col-gutter-md">
                <div class="col-auto">
                  <q-avatar size="64px" square>
                    <img v-if="r.logoDataUrl" :src="r.logoDataUrl" />
                    <div v-else class="bg-grey-3" style="width: 64px; height: 64px"></div>
                  </q-avatar>
                </div>

                <div class="col">
                  <div class="text-subtitle1 text-weight-bold">{{ r.name }}</div>
                  <div class="text-caption text-grey-7">{{ r.address }}</div>
                  <div class="text-caption">📞 {{ r.phone }}</div>
                  <div class="text-caption">
                    Branches:
                    <span class="text-grey-8">{{ (r.branches || []).join(', ') }}</span>
                  </div>
                </div>

                <div class="col-auto">
                  <q-btn dense flat icon="edit" color="primary" @click="startEdit(r)" />
                  <q-btn dense flat icon="delete" color="negative" @click="remove(r.id)" />
                </div>
              </q-card-section>
            </q-card>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useRestaurantStore } from 'src/stores/restaurant'
import { useAuthStore } from 'src/stores/auth'

const router = useRouter()
const store = useRestaurantStore()
const auth = useAuthStore()

const restaurants = computed(() => store.restaurants)

const editingId = ref(null)
const logoFile = ref(null)

const form = reactive({
  name: '',
  logoDataUrl: '',
  address: '',
  phone: '',
  branches: ['Main Branch'],
})

function addBranch() {
  form.branches.push(`Branch ${form.branches.length + 1}`)
}

function removeBranch(idx) {
  if (form.branches.length === 1) return
  form.branches.splice(idx, 1)
}

function resetForm() {
  editingId.value = null
  logoFile.value = null
  form.name = ''
  form.logoDataUrl = ''
  form.address = ''
  form.phone = ''
  form.branches = ['Main Branch']
}

function onSubmit() {
  if (!form.name || !form.phone) {
    alert('Restaurant name and phone are required.')
    return
  }

  const payload = {
    name: form.name,
    logoDataUrl: form.logoDataUrl,
    address: form.address,
    phone: form.phone,
    branches: form.branches.filter(Boolean),
  }

  if (editingId.value) {
    store.update(editingId.value, payload)
  } else {
    store.add(payload)
  }

  resetForm()
}

function startEdit(r) {
  editingId.value = r.id
  logoFile.value = null
  form.name = r.name
  form.logoDataUrl = r.logoDataUrl || ''
  form.address = r.address || ''
  form.phone = r.phone || ''
  form.branches = (r.branches && r.branches.length ? [...r.branches] : ['Main Branch'])
}

function remove(id) {
  store.remove(id)
  if (editingId.value === id) resetForm()
}

function go(path) {
  router.push(path)
}

function logout() {
  auth.logout()
  router.push('/')
}

// Convert image file -> base64 for LocalStorage
function onLogoPick(file) {
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    form.logoDataUrl = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}
</script>
