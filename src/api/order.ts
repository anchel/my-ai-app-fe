import { request } from '@/utils/request'

export function getOrders(params?: Record<string, any>) {
  return request('/orders', { params })
}

export function updateOrderStatus(id: string, status: string) {
  return request(`/orders/${id}/status`, { method: 'PUT', body: { status } })
}
