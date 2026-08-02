/**
 * HTTP request utility wrapping fetch for API calls.
 * - Auto-prepends /api base path
 * - Attaches Authorization token from localStorage
 * - Serializes JSON body and query params
 */

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export async function request<T = any>(
  url: string,
  options: {
    method?: string
    body?: any
    params?: Record<string, string | number>
  } = {},
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, params } = options

  let fullUrl = `/api${url}`
  if (params) {
    const sp = new URLSearchParams()
    for (const [k, v] of Object.entries(params)) {
      if (v !== '' && v !== undefined && v !== null) {
        sp.append(k, String(v))
      }
    }
    const qs = sp.toString()
    if (qs) fullUrl += `?${qs}`
  }

  const headers: Record<string, string> = {}
  const token = localStorage.getItem('token')
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const init: RequestInit = { method, headers }
  if (body) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  const res = await fetch(fullUrl, init)
  
  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    window.location.href = '/login'
    return { code: 401, message: '认证已过期，请重新登录', data: null as any }
  }

  return res.json()
}
