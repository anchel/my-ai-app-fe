import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { usePermissionStore } from '@/stores/usePermissionStore'

// Load all views eagerly or lazily using import.meta.glob
const modules = import.meta.glob('../views/**/*.vue')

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
      name: 'admin',
      component: AdminLayout,
      redirect: '/dashboard',
      children: [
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
    // 404 fallback
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/error/404.vue').catch(() => {
        // If no 404 page exists, just fallback to something simple or admin layout
        return { template: '<div style="padding: 20px;">404 Not Found</div>' }
      }),
    }
  ],
})

// Helper to add routes recursively
const addDynamicRoutes = (menus: any[]) => {
  menus.forEach(menu => {
    if (menu.type === 1) { // Menu type
      if (menu.component && menu.path) {
        // strip leading slash for children of admin layout
        const routePath = menu.path.startsWith('/') ? menu.path.slice(1) : menu.path
        
        // Find component using glob
        // Component path is like 'system/RoleView'
        const compPath = `../views/${menu.component}.vue`
        const loadComponent = modules[compPath]

        if (loadComponent) {
          const route: RouteRecordRaw = {
            path: routePath,
            name: menu.component.replace(/\//g, '-'), // e.g. system-RoleView
            component: loadComponent,
            meta: { title: menu.name, icon: menu.icon }
          }
          // Add as child of 'admin'
          router.addRoute('admin', route)
        } else {
          console.warn(`Component not found for path: ${compPath}`)
        }
      }
      
      if (menu.children && menu.children.length > 0) {
        addDynamicRoutes(menu.children)
      }
    }
  })
}

router.beforeEach(async (to, from) => {
  const token = localStorage.getItem('token')
  
  if (to.path !== '/login' && !token) {
    return '/login'
  } else if (to.path === '/login' && token) {
    return '/dashboard'
  }

  if (token && to.path !== '/login') {
    const permissionStore = usePermissionStore()
    if (!permissionStore.isRoutesGenerated) {
      const menus = await permissionStore.generateRoutes()
      addDynamicRoutes(menus)
      // Return the new path to force Vue Router to re-evaluate the route against the newly added routes
      return { path: to.fullPath, replace: true }
    }
  }

  return true
})

export default router
