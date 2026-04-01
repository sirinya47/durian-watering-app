<template>
  <div>
    <h4 class="fw-bold text-success mb-4">📈 รายงานการให้น้ำ</h4>

    <!-- Filter -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-2 align-items-end">
          <div class="col-md-4">
            <label class="form-label fw-bold">ช่วงเวลา</label>
            <select class="form-select" v-model="period" @change="loadReport">
              <option value="week">รายสัปดาห์ (7 วันล่าสุด)</option>
              <option value="month">รายเดือน (30 วันล่าสุด)</option>
              <option value="year">รายปี (365 วันล่าสุด)</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-bold">สวน</label>
            <select class="form-select" v-model="gardenId" @change="loadReport">
              <option value="">ทุกสวน</option>
              <option v-for="g in store.gardens" :key="g.id" :value="g.id">{{ g.name }}</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Summary -->
    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <div class="card border-start border-success border-4 h-100">
          <div class="card-body">
            <h6 class="text-muted">จำนวนครั้งรวม</h6>
            <h2 class="text-success fw-bold">{{ totalCount }} ครั้ง</h2>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-start border-primary border-4 h-100">
          <div class="card-body">
            <h6 class="text-muted">ปริมาณน้ำรวม</h6>
            <h2 class="text-primary fw-bold">{{ totalLiters }} ลิตร</h2>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-start border-warning border-4 h-100">
          <div class="card-body">
            <h6 class="text-muted">เวลาเฉลี่ยต่อครั้ง</h6>
            <h2 class="text-warning fw-bold">{{ avgMinutes }} นาที</h2>
          </div>
        </div>
      </div>
    </div>

    <!-- Table Report -->
    <div class="card">
      <div class="card-header bg-success text-white">
        <h6 class="mb-0 fw-bold">📋 ตารางสรุป</h6>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>ช่วงเวลา</th>
                <th>จำนวนครั้ง</th>
                <th>เวลารวม (นาที)</th>
                <th>น้ำรวม (ลิตร)</th>
                <th>เวลาเฉลี่ย (นาที)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in store.reportData" :key="row.period">
                <td class="fw-bold">{{ row.period }}</td>
                <td>{{ row.count }} ครั้ง</td>
                <td>{{ row.total_minutes }}</td>
                <td>{{ Number(row.total_liters).toFixed(1) }}</td>
                <td>{{ Number(row.avg_minutes).toFixed(0) }}</td>
              </tr>
              <tr v-if="!store.reportData.length">
                <td colspan="5" class="text-center text-muted py-4">ไม่พบข้อมูลในช่วงเวลานี้</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useWateringStore } from '../stores/watering'

const store = useWateringStore()
const period = ref('week')
const gardenId = ref('')

onMounted(async () => {
  await store.fetchGardens()
  await loadReport()
})

const loadReport = () => store.fetchReport(period.value, gardenId.value || undefined)

const totalCount = computed(() =>
  store.reportData.reduce((s, r) => s + Number(r.count), 0))
const totalLiters = computed(() =>
  store.reportData.reduce((s, r) => s + Number(r.total_liters || 0), 0).toFixed(1))
const avgMinutes = computed(() => {
  if (!store.reportData.length) return 0
  return (store.reportData.reduce((s, r) => s + Number(r.avg_minutes || 0), 0) / store.reportData.length).toFixed(0)
})
</script>