import { request } from '@/utils/request'

export function getRoles() {
  return request('/roles')
}

export function createRole(data: any) {
  return request('/roles', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateRole(id: number, data: any) {
  return request(`/roles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteRole(id: number) {
  return request(`/roles/${id}`, {
    method: 'DELETE',
  })
}

