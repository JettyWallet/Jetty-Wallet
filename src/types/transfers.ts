import type { Balance, CurrencyCode, Transaction } from './wallet'

// Contrato de docs/api.md del back (versión del 28/11):
// - GET /api/users/lookup: DISPONIBLE.
// - POST /api/transfers: contrato definido, EN DESARROLLO (mientras tanto, mock).

// 200 de GET /api/users/lookup?email= . Nunca trae el id ni otros datos.
export interface Recipient {
    name: string
    email: string
}

// Body de POST /api/transfers. El back normaliza el email (sin espacios, en minúsculas).
export interface TransferRequest {
    email: string
    currency: CurrencyCode
    amount: number
}

// 201 de POST /api/transfers, con la misma forma que el depósito:
// transaction es el transfer_out de quien envía y balance su saldo de esa moneda.
export interface TransferResult {
    transaction: Transaction
    balance: Balance
}

export interface TransferService {
    // 400 si falta el email o es el propio, 404 si no existe, 429 si hay más de 20 búsquedas por minuto
    lookupRecipient: (email: string) => Promise<Recipient>
    // 400 datos inválidos o email propio, 404 destinatario inexistente, 422 saldo insuficiente
    transfer: (request: TransferRequest) => Promise<TransferResult>
}