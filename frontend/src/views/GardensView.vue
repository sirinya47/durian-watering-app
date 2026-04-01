<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h4 class="fw-bold text-success mb-0">🌳 จัดการสวนทุเรียน</h4>
      <button class="btn btn-success" @click="showModal = true">+ เพิ่มสวน</button>
    </div>

    <div class="row g-3">
      <div class="col-md-4" v-for="garden in store.gardens" :key="garden.id">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="fw-bold text-success">🌳 {{ garden.name }}</h5>
            <p class="text-muted mb-1">พื้นที่: {{ garden.area_rai }} ไร่</p>
            <p class="text-muted mb-2">จำนวนต้น: {{ garden.tree_count }} ต้น</p>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-primary" @click="editGarden(garden)">แก้ไข</button>
              <button class="btn btn-sm btn-outline-danger" @click="deleteGarden(garden.id)">ลบ</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal fade show" style="display:block" v-if="showModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white">
            <h5 class="modal-title">{{ editingId ? 'แก้ไขสวน' : 'เพิ่มสวน' }}</h5>
            <button class="btn-close btn-close-white" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label fw-bold">ชื่อสวน *</label>
              <input class="form-control" v-model="form.name" required>
            </div>
            <div class="row">
              <div class="col-6 mb-3">
                <label class="form-label fw-bold">พื้นที่ (ไร่)</label>
                <input type="number" class="form-control" v-model="form.area_rai" step="0.1">
              </div>
              <div class="col-6 mb-3">
                <label class="form-label fw-bold">จำนวนต้น</label>
                <input type="number" class="form-control" v-model="form.tree_count">
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closeModal">ยกเลิก</button>
            <button class="btn btn-success" @click="submitForm">บันทึก</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" v-if="showModal" @click="closeModal"></div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useWateringStore } from '../stores/watering'
import api from '../api/axios'

const store = useWateringStore()
const showModal = ref(false)
const editingId = ref(null)
const form = reactive({ name: '', area_rai: '', tree_count: '' })

onMounted(() => store.fetchGardens())

const editGarden = (g) => {
  editingId.value = g.id
  Object.assign(form, { name: g.name, area_rai: g.area_rai, tree_count: g.tree_count })
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingId.value = null
  Object.assign(form, { name: '', area_rai: '', tree_count: '' })
}

const submitForm = async () => {
  if (editingId.value) {
    await api.put(`/gardens/${editingId.value}`, form)
  } else {
    await api.post('/gardens', form)
  }
  await store.fetchGardens()
  closeModal()
}

const deleteGarden = async (id) => {
  if (confirm('ยืนยันการลบสวนนี้? บันทึกทั้งหมดจะถูกลบด้วย')) {
    await api.delete(`/gardens/${id}`)
    await store.fetchGardens()
  }
}
</script>