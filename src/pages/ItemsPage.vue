<template>
  <q-page class="q-pa-md">
    <div class="row items-center q-mb-md">
      <div class="text-h5 text-weight-bold">All Items</div>
      <q-space />
      <q-btn color="primary" icon="add" label="Add Item" @click="openAdd" />
    </div>

    <!-- Search + Filter -->
    <div class="row q-col-gutter-sm q-mb-md">
      <div class="col-12 col-sm-8">
        <q-input v-model="q" filled debounce="300" placeholder="Search items (name/category)...">
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>

      <div class="col-12 col-sm-4">
        <q-select
          v-model="category"
          :options="categoryOptions"
          filled
          label="Category"
          clearable
        />
      </div>
    </div>

    <!-- Add/Edit Dialog -->
    <q-dialog v-model="dialog">
      <q-card style="width: 420px; max-width: 95vw">
        <q-card-section>
          <div class="text-h6">{{ editingId ? 'Edit Item' : 'Add New Item' }}</div>
        </q-card-section>

        <q-card-section class="q-gutter-md">
          <q-input v-model.trim="form.name" label="Item Name" filled />
          <q-input v-model.trim="form.category" label="Category" filled />
          <q-input v-model.number="form.price" label="Price" type="number" filled />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="closeDialog" />
          <q-btn color="primary" :label="editingId ? 'Update' : 'Save'" @click="saveItem" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-separator class="q-mb-md" />

    <!-- Cards -->
    <div v-if="filteredItems.length === 0" class="text-grey-7">
      No items found.
    </div>

    <div v-else class="row q-col-gutter-md">
      <div v-for="it in filteredItems" :key="it.id" class="col-12 col-sm-6 col-md-4">
        <q-card bordered class="q-pa-sm">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold">{{ it.name }}</div>
            <div class="text-caption text-grey-7">Category: {{ it.category }}</div>
            <div class="text-subtitle2 q-mt-sm">৳ {{ it.price }}</div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn dense flat icon="edit" color="primary" @click="openEdit(it)" />
            <q-btn dense flat icon="delete" color="negative" @click="remove(it.id)" />
          </q-card-actions>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useItemsStore } from 'src/stores/items'

const store = useItemsStore()
const items = computed(() => store.items)

// ✅ Search & Filter state
const q = ref('')
const category = ref(null)

// ✅ Category dropdown options
const categoryOptions = computed(() => {
  const set = new Set(items.value.map((i) => i.category).filter(Boolean))
  return Array.from(set).sort()
})

// ✅ Filtered items list
const filteredItems = computed(() => {
  const query = q.value.trim().toLowerCase()

  return items.value.filter((it) => {
    const hitQuery =
      !query ||
      it.name.toLowerCase().includes(query) ||
      it.category.toLowerCase().includes(query)

    const hitCategory = !category.value || it.category === category.value

    return hitQuery && hitCategory
  })
})

const dialog = ref(false)
const editingId = ref(null)

const form = reactive({
  name: '',
  category: '',
  price: 0,
})

function resetForm() {
  form.name = ''
  form.category = ''
  form.price = 0
}

function openAdd() {
  editingId.value = null
  resetForm()
  dialog.value = true
}

function openEdit(it) {
  editingId.value = it.id
  form.name = it.name
  form.category = it.category
  form.price = it.price
  dialog.value = true
}

function closeDialog() {
  dialog.value = false
}

function saveItem() {
  if (!form.name || !form.category) {
    alert('Item name and category are required.')
    return
  }
  if (Number(form.price) <= 0) {
    alert('Price must be greater than 0.')
    return
  }

  const payload = { name: form.name, category: form.category, price: form.price }

  if (editingId.value) {
    store.update(editingId.value, payload)
  } else {
    store.add(payload)
  }

  dialog.value = false
}

function remove(id) {
  store.remove(id)
}
</script>
