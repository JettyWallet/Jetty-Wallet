import { describe, expect, it } from 'vitest'
import { depositMax } from './amount'

describe('depositMax', () => {
    it('en USD es 1.000.000', () => {
        expect(depositMax('USD', { USD: 1 })).toBe(1_000_000)
        expect(depositMax('USD', {})).toBe(1_000_000)
    })
    it('con 1 USD = 1.600 ARS, el máximo en ARS es 1.600.000.000', () => {
        expect(depositMax('ARS', { ARS: 1 / 1600 })).toBe(1_600_000_000)
    })
    it('en EUR (1 EUR = 1,16 USD) es menor a 1.000.000', () => {
        const max = depositMax('EUR', { EUR: 1.16 })
        expect(max).toBe(862068.96) // 1.000.000 / 1,16 = 862068,9655… truncado, no redondeado
    })
    it('sin cotización devuelve null', () => {
        expect(depositMax('COP', { USD: 1 })).toBeNull()
    })
})
