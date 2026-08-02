import { request } from '@/utils/request'

/** POST /api/login */
export function loginApi(data: { username: string; password: string }) {
  return request('/login', { method: 'POST', body: data })
}

/** POST /api/auth/forgot-password/send-code */
export function sendResetCodeApi(data: { email: string }) {
  return request('/auth/forgot-password/send-code', { method: 'POST', body: data })
}

/** PUT /api/auth/forgot-password/reset */
export function resetPasswordApi(data: any) {
  return request('/auth/forgot-password/reset', { method: 'PUT', body: data })
}
