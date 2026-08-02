import { request } from '@/utils/request'

export interface Menu {
  id: number
  parentId: number | null
  name: string
  type: number // 1: Menu, 2: Button
  permissionKey?: string
  path?: string
  icon?: string
  component?: string
  sort: number
  children?: Menu[]
}

export function getMenuTree() {
  return request<Menu[]>('/menus/tree')
}

export function getUserMenus() {
  return request<Menu[]>('/user/menus')
}

export function createMenu(data: Partial<Menu>) {
  return request('/menus', { method: 'POST', body: data })
}

export function updateMenu(id: number, data: Partial<Menu>) {
  return request(`/menus/${id}`, { method: 'PUT', body: data })
}

export function deleteMenu(id: number) {
  return request(`/menus/${id}`, { method: 'DELETE' })
}
