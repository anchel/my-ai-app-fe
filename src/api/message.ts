import { request } from '@/utils/request'

export function getMessages(params?: Record<string, any>) {
  return request('/messages', { params })
}

export function markMessageRead(id: number) {
  return request(`/messages/${id}/read`, { method: 'PUT' })
}

export function markAllMessagesRead() {
  return request('/messages/read-all', { method: 'PUT' })
}
