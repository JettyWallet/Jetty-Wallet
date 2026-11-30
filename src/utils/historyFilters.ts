import type { TransactionQuery } from '../types/transactions'
import { CURRENCY_CODES, type CurrencyCode, type TransactionType } from '../types/wallet'

export type TypeFilter = TransactionType | 'all'
export type CurrencyFilter = CurrencyCode | 'all'

export interface HistoryFilters {
    type: TypeFilter
    currency: CurrencyFilter
}

export const NO_FILTERS: HistoryFilters = { type: 'all', currency: 'all' }

// "Enviadas" y "Recibidas" son transfer_out y transfer_in (docs/api.md).
export const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'deposit', label: 'Depósitos' },
    { value: 'exchange', label: 'Intercambios' },
    { value: 'transfer_out', label: 'Enviadas' },
    { value: 'transfer_in', label: 'Recibidas' },
]

export const CURRENCY_OPTIONS: { value: CurrencyFilter; label: string }[] = [
    { value: 'all', label: 'Todas' },
    ...CURRENCY_CODES.map((code) => ({ value: code, label: code })),
]

export const hasActiveFilters = (f: HistoryFilters) => f.type !== 'all' || f.currency !== 'all'

// "all" no se manda: el back devuelve todo cuando no hay filtro.
export function toQuery(filters: HistoryFilters): Pick<TransactionQuery, 'type' | 'currency'> {
    return {
        ...(filters.type !== 'all' && { type: filters.type }),
        ...(filters.currency !== 'all' && { currency: filters.currency }),
    }
}
