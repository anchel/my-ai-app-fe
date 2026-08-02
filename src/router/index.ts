import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/LoginView.vue'),
      meta: { title: '登录' },
    },
    {
      path: '/',
      component: AdminLayout,
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/dashboard/DashboardView.vue'),
          meta: { title: '仪表盘', icon: 'Odometer' },
        },
        {
          path: 'users',
          name: 'users',
          component: () => import('@/views/user/UserView.vue'),
          meta: { title: '用户管理', icon: 'User' },
        },
        {
          path: 'system/settings',
          name: 'system-settings',
          component: () => import('@/views/system/SettingsView.vue'),
          meta: { title: '系统设置', icon: 'Setting' },
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('@/views/profile/ProfileView.vue'),
          meta: { title: '个人中心' },
        },
        {
          path: 'profile/settings',
          name: 'account-settings',
          component: () => import('@/views/profile/SettingsView.vue'),
          meta: { title: '账号设置' },
        }
      ],
    },
  ],
})

router.beforeEach((to, from) => {
  const token = localStorage.getItem('token')
  if (to.path !== '/login' && !token) {
    return '/login'
  } else if (to.path === '/login' && token) {
    return '/dashboard'
  }
  return true
})

export default router
