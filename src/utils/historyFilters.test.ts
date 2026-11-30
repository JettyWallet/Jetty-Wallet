import { describe, expect, it } from 'vitest'
import { NO_FILTERS, hasActiveFilters, toQuery } from './historyFilters'

describe('historyFilters', () => {
    it('sin filtros no manda type ni currency', () => {
        expect(toQuery(NO_FILTERS)).toEqual({})
        expect(hasActiveFilters(NO_FILTERS)).toBe(false)
    })
    it('manda solo lo que está filtrado', () => {
        expect(toQuery({ type: 'transfer_out', currency: 'all' })).toEqual({ type: 'transfer_out' })
        expect(toQuery({ type: 'all', currency: 'COP' })).toEqual({ currency: 'COP' })
        expect(toQuery({ type: 'deposit', currency: 'USD' })).toEqual({ type: 'deposit', currency: 'USD' })
        expect(hasActiveFilters({ type: 'deposit', currency: 'all' })).toBe(true)
    })
})
