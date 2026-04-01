<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h4 class="fw-bold text-success mb-0">💧 บันทึกการให้น้ำ</h4>
      <button class="btn btn-success" @click="showModal = true">
        <i class="bi bi-plus-lg"></i> เพิ่มบันทึก
      </button>
    </div>

    <!-- Filter -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-2">
          <div class="col-md-4">
            <select class="form-select" v-model="filter.garden_id" @change="applyFilter">
              <option value="">ทุกสวน</option>
              <option v-for="g in store.gardens" :key="g.id" :value="g.id">{{ g.name }}</option>
            </select>
          </div>
          <div class="col-md-3">
            <input type="date" class="form-control" v-model="filter.start_date" @change="applyFilter" placeholder="วันเริ่มต้น">
          </div>
          <div class="col-md-3">
            <input type="date" class="form-control" v-model="filter.end_date" @change="applyFilter" placeholder="วันสิ้นสุด">
          </div>
          <div class="col-md-2">
            <button class="btn btn-outline-secondary w-100" @click="clearFilter">ล้างตัวกรอง</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card">
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-success">
              <tr>
                <th>#</th>
                <th>วันที่/เวลา</th>
                <th>สวน</th>
                <th>ระยะเวลา</th>
                <th>ปริมาณน้ำ</th>
                <th>วิธีการ</th>
                <th>หมายเหตุ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(log, idx) in store.logs" :key="log.id">
                <td class="text-muted">{{ idx + 1 }}</td>
                <td>{{ formatDate(log.watered_at) }}</td>
                <td><span class="badge bg-success">{{ log.garden_name }}</span></td>
                <td>{{ log.duration_minutes }} นาที</td>
                <td>{{ log.water_amount_liters }} ลิตร</td>
                <td>{{ methodLabel(log.method) }}</td>
                <td class="text-muted">{{ log.notes || '-' }}</td>
                <td>
                  <button class="btn btn-sm btn-outline-primary me-1" @click="editLog(log)">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button class="btn btn-sm btn-outline-danger" @click="confirmDelete(log.id)">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal เพิ่ม/แก้ไข -->
    <div class="modal fade" :class="{ show: showModal }" style="display: block" v-if="showModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white">
            <h5 class="modal-title">{{ editingId ? '✏️ แก้ไขบันทึก' : '💧 เพิ่มบันทึกการให้น้ำ' }}</h5>
            <button type="button" class="btn-close btn-close-white" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label fw-bold">สวน *</label>
              <select class="form-select" v-model="form.garden_id" required>
                <option v-for="g in store.gardens" :key="g.id" :value="g.id">{{ g.name }}</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label fw-bold">วันที่และเวลา *</label>
              <input type="datetime-local" class="form-control" v-model="form.watered_at" required>
            </div>
            <div class="row">
              <div class="col-6 mb-3">
                <label class="form-label fw-bold">ระยะเวลา (นาที) *</label>
                <input type="number" class="form-control" v-model="form.duration_minutes" min="1" required>
              </div>
              <div class="col-6 mb-3">
                <label class="form-label fw-bold">ปริมาณน้ำ (ลิตร)</label>
                <input type="number" class="form-control" v-model="form.water_amount_liters" min="0" step="0.1">
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label fw-bold">วิธีการให้น้ำ</label>
              <select class="form-select" v-model="form.method">
                <option value="sprinkler">🌀 สปริงเกลอร์</option>
                <option value="drip">💧 ระบบน้ำหยด</option>
                <option value="hose">🚿 สายยาง</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label fw-bold">หมายเหตุ</label>
              <textarea class="form-control" v-model="form.notes" rows="2"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closeModal">ยกเลิก</button>
            <button class="btn btn-success" @click="submitForm" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
              {{ editingId ? 'บันทึกการแก้ไข' : 'เพิ่มบันทึก' }}
            </button>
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

const store = useWateringStore()
const showModal = ref(false)
const editingId = ref(null)
const saving = ref(false)

const filter = reactive({ garden_id: '', start_date: '', end_date: '' })

const defaultForm = () => ({
  garden_id: store.gardens[0]?.id || '',
  watered_at: new Date().toISOString().slice(0, 16),
  duration_minutes: 30,
  water_amount_liters: '',
  method: 'sprinkler',
  notes: ''
})

const form = reactive(defaultForm())

onMounted(async () => {
  await store.fetchGardens()
  await store.fetchLogs()
  if (store.gardens.length) form.garden_id = store.gardens[0].id
})

const applyFilter = () => store.fetchLogs(filter)
const clearFilter = () => {
  Object.assign(filter, { garden_id: '', start_date: '', end_date: '' })
  store.fetchLogs()
}

const editLog = (log) => {
  editingId.value = log.id
  Object.assign(form, {
    garden_id: log.garden_id,
    watered_at: new Date(log.watered_at).toISOString().slice(0, 16),
    duration_minutes: log.duration_minutes,
    water_amount_liters: log.water_amount_liters,
    method: log.method,
    notes: log.notes
  })
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingId.value = null
  Object.assign(form, defaultForm())
  if (store.gardens.length) form.garden_id = store.gardens[0].id
}

const submitForm = async () => {
  saving.value = true
  try {
    if (editingId.value) {
      await store.updateLog(editingId.value, form)
    } else {
      await store.addLog(form)
    }
    await store.fetchLogs()
    closeModal()
  } finally {
    saving.value = false
  }
}

const confirmDelete = async (id) => {
  if (confirm('ยืนยันการลบบันทึกนี้?')) {
    await store.deleteLog(id)
  }
}

const formatDate = (d) => new Date(d).toLocaleString('th-TH', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
})
const methodLabel = (m) => ({ sprinkler: '🌀 สปริงเกลอร์', drip: '💧 น้ำหยด', hose: '🚿 สายยาง' }[m] || m)
</script>