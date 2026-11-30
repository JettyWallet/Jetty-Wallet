import type { ChatMessage } from '../types/chat'

// Estado de la pantalla del asistente (función PURA, sin React ni servicios).
// Los errores se guardan en el estado y no se lanzan: este estado es de una sola
// pantalla, como el de transferencias. Los id de los mensajes los genera el hook.

export type ChatStatus = 'idle' | 'sending'

export interface ChatState {
    messages: ChatMessage[]
    status: ChatStatus
    // Id del mensaje del usuario que espera respuesta: sirve para ignorar respuestas viejas.
    pendingId: string | null
    error: string | null
}

export type ChatAction =
    | { type: 'SEND_START'; message: ChatMessage }
    | { type: 'SEND_SUCCESS'; pendingId: string; reply: ChatMessage }
    | { type: 'SEND_FAILURE'; pendingId: string; error: string }
    | { type: 'CLEAR_ERROR' }
    | { type: 'RESET' }

export const initialChatState: ChatState = {
    messages: [],
    status: 'idle',
    pendingId: null,
    error: null,
}

// Una respuesta vale solo si es la del mensaje que se está esperando.
const isCurrentSend = (state: ChatState, pendingId: string) =>
    state.status === 'sending' && state.pendingId === pendingId

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
    switch (action.type) {
        case 'SEND_START':
            // Con un envío en curso (doble clic o Enter repetido) no se hace nada.
            if (state.status === 'sending') return state
            return {
                ...state,
                messages: [...state.messages, action.message],
                status: 'sending',
                pendingId: action.message.id,
                error: null,
            }

        case 'SEND_SUCCESS':
            if (!isCurrentSend(state, action.pendingId)) return state
            return {
                ...state,
                messages: [...state.messages, action.reply],
                status: 'idle',
                pendingId: null,
            }

        case 'SEND_FAILURE':
            // Se saca la pregunta que falló: el hook devuelve el texto al campo para reintentar.
            if (!isCurrentSend(state, action.pendingId)) return state
            return {
                ...state,
                messages: state.messages.filter((m) => m.id !== action.pendingId),
                status: 'idle',
                pendingId: null,
                error: action.error,
            }

        case 'CLEAR_ERROR':
            if (state.error === null) return state
            return { ...state, error: null }

        case 'RESET':
            return initialChatState

        default:
            return state
    }
}