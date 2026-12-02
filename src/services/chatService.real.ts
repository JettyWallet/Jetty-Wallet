import type { ChatResponse, ChatService } from '../types/chat'
import { request } from './httpClient'

export const chatServiceReal: ChatService = {
    // POST /api/chat.
    // Requiere sesión: si vence, el 401 lo maneja httpClient como en el resto de la app.
    async sendMessage(body) {
        return request<ChatResponse>('/chat', { method: 'POST', body })
    },
}