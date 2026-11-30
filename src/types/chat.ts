// Tipos del asistente (chatbot con Gemini).
// Contrato provisorio tomado del PR #30 del back (todavía no está en docs/api.md):
// POST /api/chat, body { message } -> { reply }.
// Errores: 400 (vacío o más de 500 caracteres), 401, 429 (más de 10 por minuto), 503.
// El back NO recibe historial: cada mensaje se responde por separado.

// --- Contrato con el back ---

export interface ChatRequest {
    message: string
}

export interface ChatResponse {
    reply: string
}

export interface ChatService {
    sendMessage(request: ChatRequest): Promise<ChatResponse>
}

// --- Conversación que se muestra en pantalla (solo vive en el front) ---

export type ChatRole = 'user' | 'assistant'

export interface ChatMessage {
    id: string
    role: ChatRole
    text: string
}