import { request } from '@/utils/request'

export interface LoginResult {
  token: string
  username: string
  role: string
  permissions: string[]
  avatar: string
}

/** POST /api/login */
export function loginApi(data: { username: string; password: string }) {
  return request('/login', { method: 'POST', body: data })
}

/** POST /api/auth/forgot-password/send-code */
export function sendResetCodeApi(data: { email: string }) {
  return request('/auth/forgot-password/send-code', { method: 'POST', body: data })
}

/** PUT /api/auth/forgot-password/reset */
export function resetPasswordApi(data: { email: string; code: string; newPassword: string }) {
  return request('/auth/forgot-password/reset', { method: 'PUT', body: data })
}

/** POST /api/auth/oauth/exchange */
export function exchangeOAuthCodeApi(data: { code: string }) {
  return request<LoginResult>('/auth/oauth/exchange', { method: 'POST', body: data })
}

/** POST /api/auth/wechat/send-code */
export function sendWechatBindingCodeApi(data: { ticket: string; email: string }) {
  return request('/auth/wechat/send-code', { method: 'POST', body: data })
}

/** POST /api/auth/wechat/complete */
export function completeWechatLoginApi(data: { ticket: string; email: string; code: string }) {
  return request<LoginResult>('/auth/wechat/complete', { method: 'POST', body: data })
}
