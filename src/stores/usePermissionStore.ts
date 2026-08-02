import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getUserMenus } from '@/api/menu'
import type { Menu } from '@/api/menu'

export const usePermissionStore = defineStore('permission', () => {
  const userMenus = ref<Menu[]>([])
  const isRoutesGenerated = ref(false)

  const generateRoutes = async () => {
    try {
      const res = await getUserMenus()
      if (res.code === 0) {
        userMenus.value = res.data || []
        isRoutesGenerated.value = true
        return userMenus.value
      }
    } catch (error) {
      console.error('Failed to generate routes', error)
    }
    return []
  }

  const clearRoutes = () => {
    userMenus.value = []
    isRoutesGenerated.value = false
  }

  return {
    userMenus,
    isRoutesGenerated,
    generateRoutes,
    clearRoutes
  }
})
