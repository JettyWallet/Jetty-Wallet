import type { CurrencyCode, UsdRates } from '../types/wallet'

// El máximo por depósito es el equivalente a 1.000.000 USD (regla del backend, docs/api.md).
export const DEPOSIT_MAX_USD = 1_000_000

// Máximo de depósito en `currency`: 1.000.000 / usdRates[currency], truncado a 2 decimales.
// Devuelve null si no hay cotización para esa moneda: en ese caso el front no valida
// el máximo y decide el backend (responde 503 si tampoco la tiene).
// Lo valida siempre el backend (422); acá se calcula solo para avisar antes de enviar.
export function depositMax(currency: CurrencyCode, usdRates: UsdRates): number | null {
    const rate = currency === 'USD' ? (usdRates.USD ?? 1) : usdRates[currency]
    if (!rate || !(rate > 0)) return null
    // El factor mínimo evita que 1599999999.9999998 (error de coma flotante) se trunque a .99
    return Math.floor((DEPOSIT_MAX_USD / rate) * 100 * (1 + 1e-12)) / 100
}

export type AmountParse = { ok: true; value: number } | { ok: false; error: string }

// Convierte lo que escribe el usuario en un número.
// Acepta coma o punto SOLO como separador decimal, con hasta 2 decimales.
// A propósito rechaza "50.000": sería leído como 50, y un monto mal
// interpretado en una billetera es peor que un mensaje de error.
export function parseAmount(raw: string): AmountParse {
    const text = raw.trim().replace(',', '.')

    if (text === '') return { ok: false, error: 'Ingresá un monto.' }

    if (!/^\d+(\.\d+)?$/.test(text)) {
        return {
            ok: false,
            error: 'Escribí solo números. Usá coma o punto únicamente para los decimales.',
        }
    }

    const decimals = text.split('.')[1]?.length ?? 0
    if (decimals > 2) {
        return {
            ok: false,
            error: 'Usá hasta 2 decimales y no uses puntos para separar miles (ej: 50000 o 1250,50).',
        }
    }

    const value = Number(text)
    if (!(value > 0)) return { ok: false, error: 'El monto debe ser mayor a 0.' }

    return { ok: true, value }
}

// Compara en centavos para evitar errores de coma flotante (0.1 + 0.2).
export function exceeds(amount: number, limit: number): boolean {
    return Math.round(amount * 100) > Math.round(limit * 100)
}
