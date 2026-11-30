import { useCallback, useReducer, useRef } from 'react'
import { chatService } from '../services/chatService'
import { chatReducer, initialChatState } from './chatReducer'

// Mismo límite que el back: POST /api/chat responde 400 si el mensaje lo supera.
// La pantalla lo usa para el contador y el maxLength del campo.
export const CHAT_MAX_LENGTH = 500

// Por si Gemini contesta vacío (puede pasar si se queda sin tokens de salida).
const EMPTY_REPLY = 'No pude generar una respuesta. Probá reformular la pregunta.'

function getErrorMessage(err: unknown): string {
    return err instanceof Error ? err.message : 'Ocurrió un error inesperado'
}

// Estado y acciones de la pantalla del asistente. Es la ÚNICA capa del chat que
// habla con chatService. Los errores quedan en el estado (error) y no se lanzan:
// este hook es de una sola pantalla. El 401 no se maneja acá: lo resuelven
// httpClient y AuthProvider.
export function useChat() {
    const [state, dispatch] = useReducer(chatReducer, initialChatState)

    // Freno inmediato del doble envío: el estado de React recién cambia en el
    // próximo render, y dos Enter muy rápidos podrían mandar dos mensajes.
    const sendingRef = useRef(false)

    // Contador para los id de los mensajes (no se usa crypto.randomUUID porque
    // solo existe en https o localhost).
    const lastIdRef = useRef(0)

    // Envía una pregunta (POST /api/chat). Devuelve true si llegó la respuesta y
    // false si no se envió o falló: así la pantalla sabe si devolver el texto al campo.
    const sendMessage = useCallback(async (rawText: string): Promise<boolean> => {
        const text = rawText.trim()
        if (text === '' || text.length > CHAT_MAX_LENGTH || sendingRef.current) return false

        sendingRef.current = true
        lastIdRef.current += 1
        const pendingId = `user-${lastIdRef.current}`
        dispatch({ type: 'SEND_START', message: { id: pendingId, role: 'user', text } })

        try {
            const { reply } = await chatService.sendMessage({ message: text })
            lastIdRef.current += 1
            dispatch({
                type: 'SEND_SUCCESS',
                pendingId,
                reply: {
                    id: `assistant-${lastIdRef.current}`,
                    role: 'assistant',
                    text: reply.trim() || EMPTY_REPLY,
                },
            })
            return true
        } catch (err) {
            dispatch({ type: 'SEND_FAILURE', pendingId, error: getErrorMessage(err) })
            return false
        } finally {
            sendingRef.current = false
        }
    }, [])

    const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), [])

    // "Nueva conversación". Mientras se espera una respuesta no se reinicia.
    const reset = useCallback(() => {
        if (sendingRef.current) return
        dispatch({ type: 'RESET' })
    }, [])

    return { ...state, sendMessage, clearError, reset }
}