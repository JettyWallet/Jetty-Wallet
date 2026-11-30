import { describe, expect, it } from 'vitest'
import { FALLBACK_REPLY, findReply } from './chatService.mock'

// Las sugerencias de AssistantPage tienen que tener su respuesta propia:
// son lo primero que se prueba en la demo.
describe('findReply (mock del asistente)', () => {
    it('responde cómo transferir', () => {
        expect(findReply('¿Cómo transfiero dinero?')).toContain('entrá a Transferir')
    })

    it('responde qué monedas hay', () => {
        expect(findReply('¿Qué monedas puedo usar?')).toContain('cuatro monedas')
    })

    it('responde cómo cambiar de moneda (antes que la regla de monedas)', () => {
        expect(findReply('¿Cómo cambio de moneda?')).toContain('entrá a Intercambiar')
    })

    it('responde dónde ver los movimientos', () => {
        expect(findReply('¿Dónde veo mis movimientos?')).toContain('En Historial')
    })

    it('ignora mayúsculas y tildes', () => {
        expect(findReply('DEPÓSITO')).toContain('entrá a Depositar')
    })

    it('responde lo genérico si la pregunta no es sobre Jetty', () => {
        expect(findReply('¿Quién ganó el mundial?')).toBe(FALLBACK_REPLY)
    })
})