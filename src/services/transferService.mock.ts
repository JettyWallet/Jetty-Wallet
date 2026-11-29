import type { Recipient, TransferService } from '../types/transfers'
import { HttpError } from './httpClient'
import { transferOutMock } from './walletService.mock'

// Servicio MOCK de transferencias (VITE_USE_MOCK=true). Imita GET /api/users/lookup
// y POST /api/transfers según docs/api.md del back, con los mismos mensajes de error.
const DELAY_MS = 600
const wait = (ms = DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms))

// Email del usuario logueado en el mock. Simplificación: si se registra otro
// usuario con el mock, la regla de "no transferirse a uno mismo" no lo detecta.
const MOCK_SELF_EMAIL = 'demo@jetty.com'

// Destinatarios de prueba para la demo.
const MOCK_USERS: readonly Recipient[] = [
    { name: 'Ana Gómez', email: 'ana@jetty.com' },
    { name: 'Lucas Pérez', email: 'lucas@jetty.com' },
    { name: 'Sofía Martínez', email: 'sofia@jetty.com' },
]

// Mismas reglas en el lookup y en la transferencia: el back vuelve a validar
// al destinatario al transferir, aunque el front ya lo haya buscado.
// El email se normaliza como en el back: sin espacios y en minúsculas.
function findRecipient(rawEmail: string): Recipient {
    const email = rawEmail.trim().toLowerCase()
    if (email === '') throw new HttpError('Ingresá un email para buscar', 400)
    if (email === MOCK_SELF_EMAIL) throw new HttpError('No podés transferirte a vos mismo', 400)
    const user = MOCK_USERS.find((u) => u.email === email)
    if (!user) throw new HttpError('No existe un usuario con ese email', 404)
    return { ...user }
}

export const transferServiceMock: TransferService = {
    async lookupRecipient(email) {
        await wait()
        return findRecipient(email)
    },

    async transfer({ email, currency, amount }) {
        await wait()
        const recipient = findRecipient(email)
        return transferOutMock(currency, amount, `Transferencia a ${recipient.name}`)
    },
}