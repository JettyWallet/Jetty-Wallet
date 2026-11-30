import { describe, expect, it } from 'vitest'
import type { Recipient, TransferResult } from '../types/transfers'
import { initialTransferState, transferReducer, type TransferState } from './transferReducer'

const ana: Recipient = { name: 'Ana Gómez', email: 'ana@jetty.com' }

const result: TransferResult = {
    transaction: {
        id: 't1',
        type: 'transfer_out',
        fromCurrency: 'USD',
        toCurrency: 'USD',
        fromAmount: 50,
        toAmount: 50,
        description: 'Transferencia a Ana Gómez',
        createdAt: '2026-11-28T14:30:00.000Z',
    },
    balance: { currency: 'USD', amount: 950 },
}

const searching: TransferState = {
    ...initialTransferState,
    lookupStatus: 'searching',
    lookupEmail: ana.email,
}

const found: TransferState = { ...searching, lookupStatus: 'found', recipient: ana }

const submitting: TransferState = { ...found, transferStatus: 'submitting' }

describe('transferReducer: búsqueda del destinatario', () => {
    it('LOOKUP_START busca y borra el destinatario anterior', () => {
        const next = transferReducer(found, { type: 'LOOKUP_START', email: 'lucas@jetty.com' })
        expect(next.lookupStatus).toBe('searching')
        expect(next.lookupEmail).toBe('lucas@jetty.com')
        expect(next.recipient).toBeNull()
    })

    it('LOOKUP_SUCCESS de la búsqueda en curso guarda el destinatario', () => {
        const next = transferReducer(searching, {
            type: 'LOOKUP_SUCCESS',
            email: ana.email,
            recipient: ana,
        })
        expect(next.lookupStatus).toBe('found')
        expect(next.recipient).toEqual(ana)
    })

    it('ignora la respuesta de una búsqueda vieja', () => {
        const next = transferReducer(searching, {
            type: 'LOOKUP_SUCCESS',
            email: 'lucas@jetty.com',
            recipient: { name: 'Lucas Pérez', email: 'lucas@jetty.com' },
        })
        expect(next).toBe(searching)
    })

    it('LOOKUP_FAILURE guarda el mensaje del back', () => {
        const next = transferReducer(searching, {
            type: 'LOOKUP_FAILURE',
            email: ana.email,
            error: 'No existe un usuario con ese email',
        })
        expect(next.lookupStatus).toBe('error')
        expect(next.lookupError).toBe('No existe un usuario con ese email')
    })

    it('RECIPIENT_CLEAR obliga a buscar de nuevo', () => {
        expect(transferReducer(found, { type: 'RECIPIENT_CLEAR' })).toEqual(initialTransferState)
    })
})

describe('transferReducer: envío', () => {
    it('no envía sin un destinatario confirmado', () => {
        expect(transferReducer(searching, { type: 'TRANSFER_START' })).toBe(searching)
    })

    it('ignora el doble clic mientras envía', () => {
        expect(transferReducer(submitting, { type: 'TRANSFER_START' })).toBe(submitting)
    })

    it('TRANSFER_SUCCESS guarda el resultado', () => {
        const next = transferReducer(submitting, { type: 'TRANSFER_SUCCESS', result })
        expect(next.transferStatus).toBe('success')
        expect(next.result).toEqual(result)
    })

    it('TRANSFER_FAILURE guarda el error y conserva el destinatario', () => {
        const next = transferReducer(submitting, {
            type: 'TRANSFER_FAILURE',
            error: 'No tenés saldo suficiente en USD para esta transferencia',
        })
        expect(next.transferStatus).toBe('error')
        expect(next.transferError).toBe('No tenés saldo suficiente en USD para esta transferencia')
        expect(next.recipient).toEqual(ana)
    })
})
describe('transferReducer: limpiar el error del envío', () => {
    const failed = (): TransferState => {
        let s = transferReducer(initialTransferState, { type: 'LOOKUP_START', email: 'ana@jetty.com' })
        s = transferReducer(s, { type: 'LOOKUP_SUCCESS', email: 'ana@jetty.com', recipient: { name: 'Ana', email: 'ana@jetty.com' } })
        s = transferReducer(s, { type: 'TRANSFER_START' })
        return transferReducer(s, { type: 'TRANSFER_FAILURE', error: 'No tenés saldo suficiente en USD para esta transferencia' })
    }

    it('TRANSFER_ERROR_CLEAR borra el error y conserva el destinatario', () => {
        const next = transferReducer(failed(), { type: 'TRANSFER_ERROR_CLEAR' })
        expect(next.transferError).toBeNull()
        expect(next.transferStatus).toBe('idle')
        expect(next.recipient?.email).toBe('ana@jetty.com')
        expect(next.lookupStatus).toBe('found')
    })

    it('no toca nada si no había error (ni interrumpe un envío en curso)', () => {
        let s = failed()
        s = transferReducer(s, { type: 'TRANSFER_ERROR_CLEAR' })
        s = transferReducer(s, { type: 'TRANSFER_START' })
        expect(transferReducer(s, { type: 'TRANSFER_ERROR_CLEAR' })).toBe(s)
    })
})
