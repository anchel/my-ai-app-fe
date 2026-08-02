import { computed } from 'vue'

/**
 * Composable for role-based access control.
 * Reads the user's role from localStorage and exposes helpers.
 */
export function useAuth() {
  const role = computed(() => localStorage.getItem('role') || '')
  const isAdmin = computed(() => role.value === '管理员')

  const permissions = computed<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('permissions') || '[]')
    } catch {
      return []
    }
  })

  function hasPermission(perm: string) {
    if (isAdmin.value) return true
    return permissions.value.includes(perm)
  }

  return { role, isAdmin, permissions, hasPermission }
}
