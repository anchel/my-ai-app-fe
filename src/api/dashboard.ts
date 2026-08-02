import { request } from '@/utils/request'

/** GET /api/dashboard/stats */
export function getStats() {
  return request('/dashboard/stats')
}

/** GET /api/dashboard/revenue-trend?range=week|month */
export function getRevenueTrend(range: string) {
  return request('/dashboard/revenue-trend', { params: { range } })
}

/** GET /api/dashboard/traffic-source */
export function getTrafficSource() {
  return request('/dashboard/traffic-source')
}

/** GET /api/dashboard/recent-orders */
export function getRecentOrders() {
  return request('/dashboard/recent-orders')
}
