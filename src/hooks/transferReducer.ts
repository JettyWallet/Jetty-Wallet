import type { Recipient, TransferResult } from '../types/transfers'

// Estado de la pantalla de transferencia (función PURA, sin React ni servicios).
// Los errores se guardan en el estado y no se lanzan: este estado es de una sola
// pantalla (a diferencia de WalletProvider, que lanza porque lo usan varias).

export type LookupStatus = 'idle' | 'searching' | 'found' | 'error'
export type TransferStatus = 'idle' | 'submitting' | 'success' | 'error'

export interface TransferState {
    lookupStatus: LookupStatus
    // Email de la última búsqueda: sirve para ignorar respuestas viejas.
    lookupEmail: string | null
    recipient: Recipient | null
    lookupError: string | null
    transferStatus: TransferStatus
    result: TransferResult | null
    transferError: string | null
}

export type TransferAction =
    | { type: 'LOOKUP_START'; email: string }
    | { type: 'LOOKUP_SUCCESS'; email: string; recipient: Recipient }
    | { type: 'LOOKUP_FAILURE'; email: string; error: string }
    | { type: 'RECIPIENT_CLEAR' }
    | { type: 'TRANSFER_START' }
    | { type: 'TRANSFER_SUCCESS'; result: TransferResult }
    | { type: 'TRANSFER_FAILURE'; error: string }
    | { type: 'TRANSFER_ERROR_CLEAR' }
    | { type: 'RESET' }

export const initialTransferState: TransferState = {
    lookupStatus: 'idle',
    lookupEmail: null,
    recipient: null,
    lookupError: null,
    transferStatus: 'idle',
    result: null,
    transferError: null,
}

// Una respuesta de búsqueda vale solo si es la de la búsqueda en curso.
const isCurrentLookup = (state: TransferState, email: string) =>
    state.lookupStatus === 'searching' && state.lookupEmail === email

export function transferReducer(state: TransferState, action: TransferAction): TransferState {
    switch (action.type) {
        case 'LOOKUP_START':
            // Mientras se envía una transferencia no se cambia el destinatario.
            if (state.transferStatus === 'submitting') return state
            return {
                ...initialTransferState,
                lookupStatus: 'searching',
                lookupEmail: action.email,
            }

        case 'LOOKUP_SUCCESS':
            if (!isCurrentLookup(state, action.email)) return state
            return { ...state, lookupStatus: 'found', recipient: action.recipient }

        case 'LOOKUP_FAILURE':
            if (!isCurrentLookup(state, action.email)) return state
            return { ...state, lookupStatus: 'error', lookupError: action.error }

        case 'RECIPIENT_CLEAR':
            // El usuario editó el email: hay que volver a buscar.
            if (state.transferStatus === 'submitting') return state
            return initialTransferState

        case 'TRANSFER_START':
            // Sin destinatario confirmado, o con un envío en curso (doble clic), no se hace nada.
            if (state.lookupStatus !== 'found' || state.transferStatus === 'submitting') {
                return state
            }
            return { ...state, transferStatus: 'submitting', transferError: null }

        case 'TRANSFER_SUCCESS':
            if (state.transferStatus !== 'submitting') return state
            return { ...state, transferStatus: 'success', result: action.result }

        case 'TRANSFER_FAILURE':
            // Se conserva el destinatario para poder corregir el monto y reintentar.
            if (state.transferStatus !== 'submitting') return state
            return { ...state, transferStatus: 'error', transferError: action.error }

        case 'TRANSFER_ERROR_CLEAR':
            // El usuario editó el monto o la moneda: el error del intento anterior ya no aplica.
            // Se conserva el destinatario.
            if (state.transferStatus !== 'error') return state
            return { ...state, transferStatus: 'idle', transferError: null }

        case 'RESET':
            return initialTransferState

        default:
            return state
    }
}