import type { Recipient, TransferService } from '../types/transfers'
import { HttpError } from './httpClient'
import { transferOutMock } from './walletService.mock'

// Servicio MOCK de transferencias (VITE_USE_MOCK=true). Imita el contrato
// PROPUESTO por el front para GET /api/users/lookup y POST /api/transfers.
const DELAY_MS = 600
const wait = (ms = DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms))
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Email del usuario logueado en el mock. Simplificación: si se registra otro
// usuario con el mock, la regla de "no transferirse a uno mismo" no lo detecta.
const MOCK_SELF_EMAIL = 'demo@jetty.com'

// Destinatarios de prueba para la demo.
const MOCK_USERS: readonly Recipient[] = [
    { name: 'Ana Gómez', email: 'ana@jetty.com' },
    { name: 'Lucas Pérez', email: 'lucas@jetty.com' },
    { name: 'Sofía Martínez', email: 'sofia@jetty.com' },
]

// Mismas reglas en el lookup y en la transferencia: el back también vuelve
// a validar al destinatario al transferir, aunque el front ya lo haya buscado.
function findRecipient(rawEmail: string): Recipient {
    const email = rawEmail.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(email)) throw new HttpError('Ingresá un email válido.', 400)
    if (email === MOCK_SELF_EMAIL) {
        throw new HttpError('No podés transferirte a vos mismo.', 422)
    }
    const user = MOCK_USERS.find((u) => u.email === email)
    if (!user) throw new HttpError('No encontramos un usuario con ese email.', 404)
    return { ...user }
}

export const transferServiceMock: TransferService = {
    async lookupRecipient(email) {
        await wait()
        return findRecipient(email)
    },

    async transfer({ recipientEmail, currency, amount }) {
        await wait()
        const recipient = findRecipient(recipientEmail)
        return transferOutMock(currency, amount, `Transferencia a ${recipient.name}`)
    },
}