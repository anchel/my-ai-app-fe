import { request } from '@/utils/request'

export function getProducts(params?: Record<string, any>) {
  return request('/products', { params })
}

export function createProduct(data: any) {
  return request('/products', { method: 'POST', body: data })
}

export function updateProduct(id: string, data: any) {
  return request(`/products/${id}`, { method: 'PUT', body: data })
}

export function deleteProduct(id: string) {
  return request(`/products/${id}`, { method: 'DELETE' })
}
