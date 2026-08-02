import { request } from '@/utils/request'

export function getUserProfile() {
  return request('/user/profile')
}

export function updateProfile(data: { email: string; avatar: string }) {
  return request('/user/profile', {
    method: 'PUT',
    body: data,
  })
}

export function updatePassword(data: any) {
  return request('/user/password', {
    method: 'PUT',
    body: data,
  })
}

export function sendEmailCode(data: { newEmail: string }) {
  return request('/user/email/send-code', {
    method: 'POST',
    body: data,
  })
}

export function verifyAndUpdateEmail(data: any) {
  return request('/user/email/verify', {
    method: 'PUT',
    body: data,
  })
}
