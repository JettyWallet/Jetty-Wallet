import { useCallback, useReducer, useRef } from 'react'
import { transferService } from '../services/transferService'
import type { CurrencyCode } from '../types/wallet'
import { initialTransferState, transferReducer } from './transferReducer'
import { useWallet } from './useWallet'

function getErrorMessage(err: unknown): string {
    return err instanceof Error ? err.message : 'Ocurrió un error inesperado'
}

// Igual que el back: sin espacios y en minúsculas. Así " Ana@Jetty.com "
// y "ana@jetty.com" se consideran la misma búsqueda.
const normalizeEmail = (email: string) => email.trim().toLowerCase()

// Estado y acciones de la pantalla de transferencia. Es la ÚNICA capa de la
// transferencia que habla con transferService. Los errores quedan en el estado
// (lookupError, transferError) y no se lanzan: este hook es de una sola pantalla.
// El 401 no se maneja acá: lo resuelven httpClient y AuthProvider.
export function useTransfer() {
    const { refresh } = useWallet()
    const [state, dispatch] = useReducer(transferReducer, initialTransferState)

    // Freno inmediato para el doble clic: el estado de React recién cambia en el
    // próximo render, y dos clics muy rápidos podrían mandar dos transferencias.
    const submittingRef = useRef(false)

    // Busca al destinatario (GET /api/users/lookup). La pantalla la llama al
    // confirmar el email (botón o al salir del campo), no en cada tecla:
    // el back limita a 20 búsquedas por minuto.
    const searchRecipient = useCallback(async (rawEmail: string) => {
        const email = normalizeEmail(rawEmail)
        dispatch({ type: 'LOOKUP_START', email })
        try {
            const recipient = await transferService.lookupRecipient(email)
            dispatch({ type: 'LOOKUP_SUCCESS', email, recipient })
        } catch (err) {
            dispatch({ type: 'LOOKUP_FAILURE', email, error: getErrorMessage(err) })
        }
    }, [])

    // El usuario editó el email: el destinatario mostrado ya no vale.
    const clearRecipient = useCallback(() => dispatch({ type: 'RECIPIENT_CLEAR' }), [])

    // Envía la transferencia (POST /api/transfers) al destinatario ya confirmado.
    const transfer = useCallback(
        async (currency: CurrencyCode, amount: number) => {
            const { recipient } = state
            if (!recipient || state.lookupStatus !== 'found' || submittingRef.current) return

            submittingRef.current = true
            dispatch({ type: 'TRANSFER_START' })
            try {
                const result = await transferService.transfer({
                    email: recipient.email,
                    currency,
                    amount,
                })
                dispatch({ type: 'TRANSFER_SUCCESS', result })
                // Actualiza saldos y "Últimos movimientos" del dashboard. Si falla,
                // la transferencia igual salió bien: no se muestra como error.
                refresh().catch(() => undefined)
            } catch (err) {
                dispatch({ type: 'TRANSFER_FAILURE', error: getErrorMessage(err) })
            } finally {
                submittingRef.current = false
            }
        },
        [state, refresh],
    )

    // El usuario editó el monto o la moneda: se borra el error que devolvió el back.
    const clearTransferError = useCallback(() => dispatch({ type: 'TRANSFER_ERROR_CLEAR' }), [])

    // "Hacer otra transferencia": vuelve al inicio.
    const reset = useCallback(() => dispatch({ type: 'RESET' }), [])

    return { ...state, searchRecipient, clearRecipient, clearTransferError, transfer, reset }
}