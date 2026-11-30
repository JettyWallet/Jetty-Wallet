import type { ChatService } from '../types/chat'
import { HttpError } from './httpClient'

// Servicio MOCK del asistente (VITE_USE_MOCK=true). Imita POST /api/chat del PR #30 del back.
// No llama a Gemini: responde con textos armados a mano según palabras clave, y solo
// sobre el uso de la billetera (mismo alcance que se le pide al bot real).
// Los mensajes de error son provisorios: el back todavía no los documentó en docs/api.md.
// No imita el 429 (más de 10 mensajes por minuto).
const DELAY_MS = 1000
const wait = (ms = DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms))

// Misma regla que el back: mensaje obligatorio y de hasta 500 caracteres.
const MAX_LENGTH = 500

// Escribiendo exactamente esto se simula que Gemini falla (503), para probar la UI.
const FORCE_ERROR_MESSAGE = 'probar error'

interface MockRule {
    keywords: readonly string[]
    reply: string
}

// Se usa la primera regla que coincide, así que el orden importa.
// Las palabras clave van en minúsculas y sin tildes (se comparan con el texto normalizado)
// y son raíces cortas para cubrir las conjugaciones: 'transfi' encuentra "transfiero",
// 'cambi' encuentra "cambio", "cambiar" e "intercambio".
const RULES: readonly MockRule[] = [
    {
        keywords: ['transfer', 'transfi', 'enviar', 'mandar'],
        reply: 'Para transferir, entrá a Transferir, escribí el email de otro usuario de Jetty y tocá Buscar. Cuando aparezca su nombre, elegí la moneda y el monto, y confirmá. El dinero sale y llega en la misma moneda.',
    },
    {
        keywords: ['deposit', 'cargar'],
        reply: 'Para depositar, entrá a Depositar y elegí la moneda y el monto. Es un depósito simulado: el saldo se actualiza al instante.',
    },
    {
        keywords: ['cambi', 'convert'],
        reply: 'Para cambiar monedas, entrá a Intercambiar, elegí la moneda de origen y la de destino e ingresá el monto. Se usa la cotización actual y, al confirmar, se actualiza el saldo de las dos monedas.',
    },
    {
        keywords: ['cotiz', 'tasa', 'precio'],
        reply: 'Las cotizaciones están en el inicio. Se toman de una API externa y, si no responde, se muestra la última tasa guardada.',
    },
    {
        keywords: ['moneda', 'divisa'],
        reply: 'Jetty maneja cuatro monedas: pesos argentinos (ARS), pesos colombianos (COP), euros (EUR) y dólares (USD).',
    },
    {
        keywords: ['historial', 'movimiento'],
        reply: 'En Historial ves tus movimientos del más reciente al más antiguo: depósitos, intercambios y transferencias. Si tenés muchos, podés cargar los anteriores al final de la lista.',
    },
    {
        keywords: ['mail', 'correo'],
        reply: 'Después de cada operación exitosa te llega un email de confirmación con el tipo de operación, el monto, las monedas y la fecha.',
    },
    {
        keywords: ['hola', 'buenas', 'buen dia'],
        reply: '¡Hola! Soy el asistente de Jetty. Puedo explicarte cómo depositar, cambiar monedas, transferir o ver tu historial.',
    },
]

export const FALLBACK_REPLY =
    'Solo puedo ayudarte con el uso de Jetty Wallet: depósitos, intercambios, transferencias, cotizaciones e historial. ¿Qué querés saber?'

// Minúsculas y sin tildes: "Depósito" y "deposito" se tratan igual.
function normalize(text: string): string {
    return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

// Exportada solo para los tests (es pura: no espera ni lanza errores).
export function findReply(message: string): string {
    const text = normalize(message)
    const rule = RULES.find((r) => r.keywords.some((keyword) => text.includes(keyword)))
    return rule ? rule.reply : FALLBACK_REPLY
}

export const chatServiceMock: ChatService = {
    async sendMessage({ message }) {
        await wait()
        const text = message.trim()
        if (text === '') throw new HttpError('Escribí un mensaje', 400)
        if (text.length > MAX_LENGTH) {
            throw new HttpError('El mensaje puede tener hasta 500 caracteres', 400)
        }
        if (normalize(text) === FORCE_ERROR_MESSAGE) {
            throw new HttpError('El asistente no está disponible en este momento. Probá de nuevo en unos minutos.', 503)
        }
        return { reply: findReply(text) }
    },
}