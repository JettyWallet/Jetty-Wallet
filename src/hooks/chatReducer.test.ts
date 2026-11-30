import { describe, expect, it } from 'vitest'
import type { ChatMessage } from '../types/chat'
import { chatReducer, initialChatState, type ChatState } from './chatReducer'

const oldQuestion: ChatMessage = { id: 'u0', role: 'user', text: 'Hola' }
const oldAnswer: ChatMessage = { id: 'a0', role: 'assistant', text: '¡Hola! Soy el asistente de Jetty.' }
const question: ChatMessage = { id: 'u1', role: 'user', text: '¿Cómo transfiero?' }
const answer: ChatMessage = { id: 'a1', role: 'assistant', text: 'Entrá a Transferir.' }

// Ya hubo un intercambio y la segunda pregunta espera respuesta.
const sending: ChatState = {
    ...initialChatState,
    messages: [oldQuestion, oldAnswer, question],
    status: 'sending',
    pendingId: question.id,
}

describe('chatReducer', () => {
    it('SEND_START agrega la pregunta, pasa a sending y borra el error anterior', () => {
        const state = chatReducer(
            { ...initialChatState, error: 'Falló' },
            { type: 'SEND_START', message: question },
        )
        expect(state.messages).toEqual([question])
        expect(state.status).toBe('sending')
        expect(state.pendingId).toBe('u1')
        expect(state.error).toBeNull()
    })

    it('SEND_START no hace nada si ya hay un envío en curso (doble envío)', () => {
        const other: ChatMessage = { id: 'u2', role: 'user', text: 'Otra' }
        expect(chatReducer(sending, { type: 'SEND_START', message: other })).toBe(sending)
    })

    it('SEND_SUCCESS agrega la respuesta y vuelve a idle', () => {
        const state = chatReducer(sending, { type: 'SEND_SUCCESS', pendingId: 'u1', reply: answer })
        expect(state.messages).toEqual([oldQuestion, oldAnswer, question, answer])
        expect(state.status).toBe('idle')
        expect(state.pendingId).toBeNull()
    })

    it('SEND_SUCCESS ignora la respuesta de otro mensaje (respuesta vieja)', () => {
        expect(
            chatReducer(sending, { type: 'SEND_SUCCESS', pendingId: 'u0', reply: answer }),
        ).toBe(sending)
    })

    it('SEND_FAILURE saca la pregunta que falló, conserva el resto y guarda el error', () => {
        const state = chatReducer(sending, {
            type: 'SEND_FAILURE',
            pendingId: 'u1',
            error: 'El asistente no está disponible',
        })
        expect(state.messages).toEqual([oldQuestion, oldAnswer])
        expect(state.status).toBe('idle')
        expect(state.pendingId).toBeNull()
        expect(state.error).toBe('El asistente no está disponible')
    })

    it('ignora una respuesta que llega después de RESET', () => {
        const reset = chatReducer(sending, { type: 'RESET' })
        expect(
            chatReducer(reset, { type: 'SEND_SUCCESS', pendingId: 'u1', reply: answer }),
        ).toBe(reset)
        expect(
            chatReducer(reset, { type: 'SEND_FAILURE', pendingId: 'u1', error: 'Falló' }),
        ).toBe(reset)
    })

    it('CLEAR_ERROR borra el error y no cambia nada si no había', () => {
        const withError: ChatState = { ...initialChatState, messages: [oldQuestion], error: 'Falló' }
        expect(chatReducer(withError, { type: 'CLEAR_ERROR' })).toEqual({ ...withError, error: null })
        expect(chatReducer(initialChatState, { type: 'CLEAR_ERROR' })).toBe(initialChatState)
    })

    it('RESET vuelve al estado inicial', () => {
        expect(chatReducer(sending, { type: 'RESET' })).toEqual(initialChatState)
    })
})