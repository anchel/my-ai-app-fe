import { request } from '@/utils/request'

/** GET /api/users */
export function getUsers(params: {
  username?: string
  status?: string
  page?: number
  pageSize?: number
}) {
  return request('/users', { params: params as Record<string, string | number> })
}

/** POST /api/users */
export function createUser(data: { username: string; email: string; role: string }) {
  return request('/users', { method: 'POST', body: data })
}

/** PUT /api/users/:id */
export function updateUser(id: number, data: { username: string; email: string; role: string }) {
  return request(`/users/${id}`, { method: 'PUT', body: data })
}

/** DELETE /api/users/:id */
export function deleteUser(id: number) {
  return request(`/users/${id}`, { method: 'DELETE' })
}
