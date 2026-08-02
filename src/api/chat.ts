import { request } from '@/utils/request'

export function sendChatMessage(message: string) {
  return request('/chat', {
    method: 'POST',
    body: { message }
  })
}
