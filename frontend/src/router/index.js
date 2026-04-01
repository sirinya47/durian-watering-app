import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('../views/DashboardView.vue'),
      meta: { title: 'หน้าหลัก' }
    },
    {
      path: '/log',
      component: () => import('../views/WateringLogView.vue'),
      meta: { title: 'บันทึกการให้น้ำ' }
    },
    {
      path: '/report',
      component: () => import('../views/ReportView.vue'),
      meta: { title: 'รายงาน' }
    },
    {
      path: '/gardens',
      component: () => import('../views/GardensView.vue'),
      meta: { title: 'จัดการสวน' }
    },
  ],
})

router.afterEach((to) => {
  document.title = `${to.meta.title || 'หน้าหลัก'} | 🌳 สวนทุเรียน`
})

export default router