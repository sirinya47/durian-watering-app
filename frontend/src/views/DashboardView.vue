<template>
  <div>
    <h4 class="fw-bold text-success mb-4">📊 ภาพรวมการให้น้ำ</h4>

    <!-- Summary Cards -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-md-3" v-for="card in summaryCards" :key="card.title">
        <div class="card h-100">
          <div class="card-body text-center">
            <div class="display-6 mb-2">{{ card.icon }}</div>
            <h5 class="fw-bold" :style="{ color: card.color }">{{ card.value }}</h5>
            <small class="text-muted">{{ card.title }}</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Logs -->
    <div class="card">
      <div class="card-header bg-success text-white d-flex justify-content-between align-items-center">
        <h6 class="mb-0 fw-bold">💧 บันทึกล่าสุด</h6>
        <RouterLink to="/log" class="btn btn-sm btn-light text-success fw-bold">+ เพิ่มบันทึก</RouterLink>
      </div>
      <div class="card-body p-0">
        <div v-if="store.loading" class="text-center py-4">
          <div class="spinner-border text-success" role="status"></div>
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>วันที่/เวลา</th>
                <th>สวน</th>
                <th>ระยะเวลา</th>
                <th>ปริมาณน้ำ</th>
                <th>วิธี</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in store.logs.slice(0, 10)" :key="log.id">
                <td>{{ formatDate(log.watered_at) }}</td>
                <td><span class="badge bg-success">{{ log.garden_name }}</span></td>
                <td>{{ log.duration_minutes }} นาที</td>
                <td>{{ log.water_amount_liters }} ลิตร</td>
                <td>{{ methodLabel(log.method) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useWateringStore } from '../stores/watering'

const store = useWateringStore()

onMounted(async () => {
  await store.fetchGardens()
  await store.fetchLogs()
})

const summaryCards = computed(() => [
  { title: 'ครั้งสัปดาห์นี้', value: store.totalLogsThisMonth, icon: '💧', color: '#2196f3' },
  { title: 'ลิตรสัปดาห์นี้', value: `${store.totalLitersThisWeek} L`, icon: '🪣', color: '#4caf50' },
  { title: 'จำนวนสวน', value: store.gardens.length, icon: '🌳', color: '#ff9800' },
  { title: 'บันทึกทั้งหมด', value: store.logs.length, icon: '📋', color: '#9c27b0' },
])

const formatDate = (d) => new Date(d).toLocaleString('th-TH', {
  year: 'numeric', month: 'short', day: 'numeric',
  hour: '2-digit', minute: '2-digit'
})

const methodLabel = (m) => ({ sprinkler: '🌀 สปริงเกลอร์', drip: '💧 น้ำหยด', hose: '🚿 สายยาง' }[m] || m)
</script>