<script setup></script>
<template>
  <div class="d-flex" id="wrapper">
    <!-- Sidebar -->
    <div class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-header d-flex align-items-center">
        <span class="sidebar-logo">🌳</span>
        <span class="sidebar-title" v-if="!sidebarCollapsed">สวนทุเรียน</span>
      </div>

      <nav class="sidebar-nav">
        <RouterLink to="/" class="nav-item" active-class="active">
          <i class="bi bi-speedometer2"></i>
          <span v-if="!sidebarCollapsed">หน้าหลัก</span>
        </RouterLink>
        <RouterLink to="/log" class="nav-item" active-class="active">
          <i class="bi bi-droplet-fill"></i>
          <span v-if="!sidebarCollapsed">บันทึกการให้น้ำ</span>
        </RouterLink>
        <RouterLink to="/report" class="nav-item" active-class="active">
          <i class="bi bi-bar-chart-fill"></i>
          <span v-if="!sidebarCollapsed">รายงาน</span>
        </RouterLink>
        <RouterLink to="/gardens" class="nav-item" active-class="active">
          <i class="bi bi-tree-fill"></i>
          <span v-if="!sidebarCollapsed">จัดการสวน</span>
        </RouterLink>
      </nav>
    </div>

    <!-- Main content -->
    <div class="main-content flex-grow-1">
      <nav class="navbar navbar-expand-lg top-navbar">
        <div class="container-fluid">
          <button class="btn btn-sm toggle-btn" @click="sidebarCollapsed = !sidebarCollapsed">
            <i class="bi bi-list fs-5"></i>
          </button>
          <span class="navbar-brand ms-2 fw-bold text-success">
            🌳 ระบบบันทึกการให้น้ำสวนทุเรียน
          </span>
          <span class="ms-auto text-muted small">{{ currentDate }}</span>
        </div>
      </nav>

      <div class="page-content">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink, RouterView } from 'vue-router'

const sidebarCollapsed = ref(false)
const currentDate = computed(() => new Date().toLocaleDateString('th-TH', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
}))
</script>

<style>
:root {
  --primary: #2d7a3a;
  --primary-light: #4caf50;
  --accent: #8bc34a;
  --sidebar-width: 240px;
  --sidebar-collapsed: 64px;
  --bg: #f0f7f1;
}

body { background-color: var(--bg); font-family: 'Sarabun', sans-serif; }

.sidebar {
  width: var(--sidebar-width);
  min-height: 100vh;
  background: linear-gradient(180deg, #1b5e20, #2e7d32);
  transition: width 0.3s;
  position: fixed;
  z-index: 100;
  top: 0; left: 0;
  overflow: hidden;
}
.sidebar.collapsed { width: var(--sidebar-collapsed); }

.sidebar-header {
  padding: 20px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  color: white;
  gap: 12px;
}
.sidebar-logo { font-size: 1.8rem; }
.sidebar-title { font-size: 1.1rem; font-weight: 600; white-space: nowrap; }

.sidebar-nav { padding: 12px 0; }
.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: rgba(255,255,255,0.8);
  text-decoration: none;
  transition: all 0.2s;
  gap: 14px;
  white-space: nowrap;
}
.nav-item:hover, .nav-item.active {
  background: rgba(255,255,255,0.15);
  color: white;
}
.nav-item i { font-size: 1.2rem; min-width: 24px; }

.main-content {
  margin-left: var(--sidebar-width);
  transition: margin 0.3s;
  min-height: 100vh;
}
.sidebar.collapsed ~ .main-content { margin-left: var(--sidebar-collapsed); }

.top-navbar {
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  padding: 12px 20px;
}
.toggle-btn { border: none; background: none; color: var(--primary); }
.page-content { padding: 24px; }

/* Cards */
.card { border: none; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
.card-header { border-radius: 12px 12px 0 0 !important; }

@media (max-width: 768px) {
  .sidebar { width: var(--sidebar-collapsed); }
  .main-content { margin-left: var(--sidebar-collapsed); }
  .sidebar-title { display: none; }
}
</style>