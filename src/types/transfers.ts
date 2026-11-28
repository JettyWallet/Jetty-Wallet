import type { Balance, CurrencyCode, Transaction } from './wallet'

// CONTRATO PROPUESTO por el front: lookup y transfers todavía no figuran
// en docs/api.md. Si el back define otra forma, se ajusta solo la capa de servicios.

// Lo mínimo para confirmar a quién se le transfiere (sin id ni saldos, por privacidad).
export interface Recipient {
    name: string
    email: string
}

// Body de POST /api/transfers
export interface TransferRequest {
    recipientEmail: string
    currency: CurrencyCode
    amount: number
}

// 201 de POST /api/transfers: el movimiento (transfer_out) y el saldo actualizado
// de la moneda enviada, igual que exchange devuelve { transaction, balances }.
export interface TransferResult {
    transaction: Transaction
    balances: Balance[]
}

export interface TransferService {
    // GET /api/users/lookup?email=  → 404 si no existe, 422 si es el propio email
    lookupRecipient: (email: string) => Promise<Recipient>
    // POST /api/transfers → 422 si no alcanza el saldo o es a uno mismo
    transfer: (request: TransferRequest) => Promise<TransferResult>
}