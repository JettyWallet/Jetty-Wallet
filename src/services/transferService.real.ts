import type { Balance, Transaction } from '../types/wallet'
import type { Recipient, TransferResult, TransferService } from '../types/transfers'
import { request } from './httpClient'

// Misma normalización que walletService.real y transactionService.real: el back
// puede devolver los montos como texto (pg entrega NUMERIC como string).
const toTransaction = (t: Transaction): Transaction => ({
    ...t,
    fromAmount: t.fromAmount === null ? null : Number(t.fromAmount),
    toAmount: Number(t.toAmount),
    description: t.description ?? null,
})

const toBalance = (b: Balance): Balance => ({ ...b, amount: Number(b.amount) })

export const transferServiceReal: TransferService = {
    // GET /api/users/lookup (DISPONIBLE). El email va encodeado en la URL,
    // como pide docs/api.md: así un "+" o un espacio no rompen la búsqueda.
    async lookupRecipient(email) {
        return request<Recipient>(`/users/lookup?email=${encodeURIComponent(email.trim())}`)
    },

    // POST /api/transfers (EN DESARROLLO en el back: hasta que esté, responde 404).
    async transfer(body) {
        const result = await request<TransferResult>('/transfers', { method: 'POST', body })
        return { transaction: toTransaction(result.transaction), balance: toBalance(result.balance) }
    },
}