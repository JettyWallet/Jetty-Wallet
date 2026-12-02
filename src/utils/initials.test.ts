import { describe, expect, it } from 'vitest'
import { getInitials } from './initials'

describe('getInitials', () => {
    it('devuelve dos iniciales para nombre y apellido', () => {
        expect(getInitials('Ana Pérez')).toBe('AP')
    })

    it('devuelve una sola inicial si se pide count = 1', () => {
        expect(getInitials('Ana Pérez', 1)).toBe('A')
    })

    it('usa la primera y la última palabra si hay más de dos', () => {
        expect(getInitials('Ana María Pérez')).toBe('AP')
    })

    it('devuelve una sola letra si el nombre tiene una palabra', () => {
        expect(getInitials('ana')).toBe('A')
    })

    it('ignora espacios de más y pasa a mayúscula', () => {
        expect(getInitials('  ana   pérez  ')).toBe('AP')
    })

    it('devuelve vacío si el nombre está vacío', () => {
        expect(getInitials('   ')).toBe('')
    })
})
