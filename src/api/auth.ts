import { request } from '@/utils/request'

/** POST /api/login */
export function loginApi(data: { username: string; password: string }) {
  return request('/login', { method: 'POST', body: data })
}
