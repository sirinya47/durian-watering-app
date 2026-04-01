import { defineStore } from 'pinia'
import api from '../api/axios'

export const useWateringStore = defineStore('watering', {
  state: () => ({
    logs: [],
    gardens: [],
    reportData: [],
    loading: false,
    error: null,
    selectedGardenId: null,
  }),

  getters: {
    totalLitersThisWeek: (state) => {
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
      return state.logs
        .filter(l => new Date(l.watered_at) >= oneWeekAgo)
        .reduce((sum, l) => sum + Number(l.water_amount_liters || 0), 0)
        .toFixed(1)
    },
    totalLogsThisMonth: (state) => {
      const oneMonthAgo = new Date()
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
      return state.logs.filter(l => new Date(l.watered_at) >= oneMonthAgo).length
    },
  },

  actions: {
    async fetchGardens() {
      const res = await api.get('/gardens')
      this.gardens = res.data
    },

    async fetchLogs(params = {}) {
      this.loading = true
      try {
        const res = await api.get('/watering', { params })
        this.logs = res.data
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async addLog(data) {
      const res = await api.post('/watering', data)
      this.logs.unshift(res.data)
      return res.data
    },

    async updateLog(id, data) {
      const res = await api.put(`/watering/${id}`, data)
      const idx = this.logs.findIndex(l => l.id === id)
      if (idx !== -1) this.logs[idx] = res.data
      return res.data
    },

    async deleteLog(id) {
      await api.delete(`/watering/${id}`)
      this.logs = this.logs.filter(l => l.id !== id)
    },

    async fetchReport(period, garden_id) {
      const res = await api.get('/watering/report', { params: { period, garden_id } })
      this.reportData = res.data
      return res.data
    },
  }
})