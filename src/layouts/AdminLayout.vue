<template>
  <el-container class="admin-layout">
    <!-- Sidebar -->
    <el-aside :width="appStore.sidebarCollapsed ? '64px' : '200px'" class="admin-sidebar">
      <div class="sidebar-logo">
        <el-icon :size="28" color="#409eff"><Monitor /></el-icon>
        <transition name="fade">
          <span v-show="!appStore.sidebarCollapsed" class="logo-text">Admin Pro</span>
        </transition>
      </div>

      <el-menu
        :default-active="route.path"
        :collapse="appStore.sidebarCollapsed"
        :collapse-transition="false"
        router
        class="sidebar-menu"
        background-color="transparent"
        text-color="#515154"
        active-text-color="#0066cc"
      >
        <SidebarItem v-for="menu in userMenus" :key="menu.id" :menu="menu" />
      </el-menu>
    </el-aside>

    <!-- Main Area -->
    <el-container class="admin-main-container">
      <!-- Header -->
      <el-header class="admin-header" height="48px">
        <div class="header-left">
          <el-icon
            class="collapse-btn"
            :size="20"
            @click="appStore.toggleSidebar"
          >
            <Fold v-if="!appStore.sidebarCollapsed" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/" class="header-breadcrumb">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="route.meta.title">
              {{ route.meta.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-tooltip content="全屏" placement="bottom">
            <el-icon class="header-action" :size="18" @click="toggleFullscreen">
              <FullScreen />
            </el-icon>
          </el-tooltip>
          <el-dropdown trigger="click">
            <div class="user-info">
              <el-avatar :size="32" class="user-avatar" :src="userAvatar">
                {{ userAvatar ? '' : username.charAt(0).toUpperCase() }}
              </el-avatar>
              <span class="username">{{ username }}</span>
              <el-icon :size="12"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :icon="User" @click="router.push('/profile')">个人中心</el-dropdown-item>
                <el-dropdown-item :icon="Setting" @click="router.push('/profile/settings')">账号设置</el-dropdown-item>
                <el-dropdown-item divided :icon="SwitchButton" @click="handleLogout">
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- Content -->
      <el-main class="admin-content">
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
    
    <!-- AI Chat Widget -->
    <ChatWidget />
  </el-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/useAppStore'
import { useAuth } from '@/composables/useAuth'
import ChatWidget from '@/components/ChatWidget.vue'
import SidebarItem from './SidebarItem.vue'
import { request } from '@/utils/request'
import * as Icons from '@element-plus/icons-vue'
import {
  Monitor,
  User,
  Setting,
  Fold,
  Expand,
  FullScreen,
  ArrowDown,
  SwitchButton,
} from '@element-plus/icons-vue'
import { usePermissionStore } from '@/stores/usePermissionStore'
import { storeToRefs } from 'pinia'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const { hasPermission } = useAuth()

const username = ref(localStorage.getItem('username') || 'Admin')
const userAvatar = ref(localStorage.getItem('avatar') || '')

const permissionStore = usePermissionStore()
const { userMenus } = storeToRefs(permissionStore)

// Fetch role from profile API if not yet stored (e.g. OAuth login)
onMounted(async () => {
  if (!localStorage.getItem('role')) {
    try {
      const res = await request('/user/profile')
      if (res.code === 0 && res.data?.role) {
        localStorage.setItem('role', res.data.role)
      }
      if (res.code === 0 && res.data?.permissions) {
        localStorage.setItem('permissions', JSON.stringify(res.data.permissions))
      }
    } catch {
      // ignore
    }
  }
})

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function handleLogout() {
  localStorage.removeItem('token')
  localStorage.removeItem('username')
  localStorage.removeItem('avatar')
  localStorage.removeItem('role')
  
  const permissionStore = usePermissionStore()
  permissionStore.clearRoutes()
  
  router.push('/login')
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f7;
}

/* ── Sidebar ── */
.admin-sidebar {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-right: 1px solid rgba(0, 0, 0, 0.05);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  z-index: 20;
}

.sidebar-logo {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
  flex-shrink: 0;
}

.logo-text {
  color: #1d1d1f;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.5px;
  white-space: nowrap;
}

.sidebar-menu {
  border-right: none;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px 8px;
}

.sidebar-menu::-webkit-scrollbar {
  width: 0;
}

/* Active menu item highlight */
.sidebar-menu :deep(.el-menu-item.is-active) {
  background: rgba(0, 102, 204, 0.08) !important;
  border-radius: 8px;
  font-weight: 600;
}

.sidebar-menu :deep(.el-menu-item) {
  border-radius: 8px;
  margin-bottom: 4px;
  transition: all 0.2s;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background: rgba(0, 0, 0, 0.04) !important;
}

.sidebar-menu :deep(.el-sub-menu__title) {
  border-radius: 8px;
  margin-bottom: 4px;
}

.sidebar-menu :deep(.el-sub-menu__title:hover) {
  background: rgba(0, 0, 0, 0.04) !important;
}

/* ── Header ── */
.admin-header {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  cursor: pointer;
  color: #515154;
  transition: color 0.2s;
  padding: 4px;
  border-radius: 6px;
}

.collapse-btn:hover {
  color: #1d1d1f;
  background: rgba(0, 0, 0, 0.04);
}

.header-breadcrumb {
  line-height: 1;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-action {
  cursor: pointer;
  color: #515154;
  transition: all 0.2s;
  padding: 4px;
  border-radius: 6px;
}

.header-action:hover {
  color: #1d1d1f;
  background: rgba(0, 0, 0, 0.04);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 20px;
  transition: background 0.2s;
}

.user-info:hover {
  background: rgba(0, 0, 0, 0.04);
}

.user-avatar {
  background: #e5e5ea;
  color: #1d1d1f;
  font-weight: 500;
}

.username {
  font-size: 14px;
  color: #1d1d1f;
  font-weight: 500;
}

/* ── Content ── */
.admin-main-container {
  flex-direction: column;
  overflow: hidden;
}

.admin-content {
  background: transparent;
  overflow-y: auto;
  padding: 16px;
}

/* ── Transitions ── */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
