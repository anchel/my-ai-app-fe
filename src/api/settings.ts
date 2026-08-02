import { request } from '@/utils/request'

/** GET /api/settings/basic */
export function getBasicSettings() {
  return request('/settings/basic')
}

/** PUT /api/settings/basic */
export function updateBasicSettings(data: { siteName: string; description: string; icp: string }) {
  return request('/settings/basic', { method: 'PUT', body: data })
}

/** GET /api/settings/security */
export function getSecuritySettings() {
  return request('/settings/security')
}

/** PUT /api/settings/security */
export function updateSecuritySettings(data: Record<string, any>) {
  return request('/settings/security', { method: 'PUT', body: data })
}

/** GET /api/settings/notification */
export function getNotificationSettings() {
  return request('/settings/notification')
}

/** PUT /api/settings/notification */
export function updateNotificationSettings(data: Record<string, any>) {
  return request('/settings/notification', { method: 'PUT', body: data })
}
