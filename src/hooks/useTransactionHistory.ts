import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { transactionService } from '../services/transactionService'
import { NO_FILTERS, toQuery, type HistoryFilters } from '../utils/historyFilters'
import {
    initialTransactionHistoryState,
    transactionHistoryReducer,
} from './transactionHistoryReducer'

// Movimientos por pedido (el back acepta de 1 a 100).
const PAGE_SIZE = 20

function getErrorMessage(err: unknown): string {
    return err instanceof Error ? err.message : 'Ocurrió un error inesperado'
}

// Historial completo con filtros y "Cargar más". Es la única capa que habla con
// transactionService: la pantalla solo usa lo que devuelve este hook.
// El 401 no se maneja acá: httpClient avisa y AuthProvider cierra la sesión.
export function useTransactionHistory() {
    const [state, dispatch] = useReducer(transactionHistoryReducer, initialTransactionHistoryState)
    const [filters, setFilters] = useState<HistoryFilters>(NO_FILTERS)

    // Cambia cada vez que se cambia un filtro o se reintenta. Un "Cargar más" que
    // estaba en camino con los filtros anteriores lo mira al volver y, si cambió,
    // descarta su resultado: si no, mezclaría movimientos de otro filtro en la lista nueva.
    const generation = useRef(0)

    // Primera página al abrir la pantalla y cada vez que cambian los filtros.
    // El estado ya está en "loading" (inicial, o lo pone changeFilters), así que
    // acá solo se despacha cuando llega la respuesta.
    useEffect(() => {
        let cancelled = false

        transactionService
            .getTransactions({ limit: PAGE_SIZE, ...toQuery(filters) })
            .then((items) => {
                if (!cancelled) dispatch({ type: 'FIRST_PAGE_SUCCESS', items, pageSize: PAGE_SIZE })
            })
            .catch((err) => {
                if (!cancelled) dispatch({ type: 'FIRST_PAGE_FAILURE', error: getErrorMessage(err) })
            })

        // Si se cambia el filtro (o se cierra la pantalla, o StrictMode la monta
        // dos veces en desarrollo) antes de que responda, se ignora el resultado.
        return () => {
            cancelled = true
        }
    }, [filters])

    // Cambiar un filtro vuelve la lista a cero: sin movimientos, sin cursor `before`
    // y con "Cargando". Así "Cargar más" nunca sigue desde el cursor de otro filtro.
    const changeFilters = useCallback((next: HistoryFilters) => {
        generation.current += 1
        dispatch({ type: 'FIRST_PAGE_START' })
        setFilters(next)
    }, [])

    // "Reintentar" cuando falló la primera página (con los filtros actuales).
    const retry = useCallback(async () => {
        generation.current += 1
        const mine = generation.current
        dispatch({ type: 'FIRST_PAGE_START' })
        try {
            const items = await transactionService.getTransactions({ limit: PAGE_SIZE, ...toQuery(filters) })
            if (mine === generation.current) dispatch({ type: 'FIRST_PAGE_SUCCESS', items, pageSize: PAGE_SIZE })
        } catch (err) {
            if (mine === generation.current) dispatch({ type: 'FIRST_PAGE_FAILURE', error: getErrorMessage(err) })
        }
    }, [filters])

    // "Cargar más": pide los anteriores al último movimiento que ya tenemos, con los mismos filtros.
    const { items, loadingMore, hasMore } = state
    const loadMore = useCallback(async () => {
        const last = items.at(-1)
        if (loadingMore || !hasMore || !last) return

        const mine = generation.current
        dispatch({ type: 'MORE_START' })
        try {
            const next = await transactionService.getTransactions({
                limit: PAGE_SIZE,
                before: last.id,
                ...toQuery(filters),
            })
            if (mine === generation.current) dispatch({ type: 'MORE_SUCCESS', items: next, pageSize: PAGE_SIZE })
        } catch (err) {
            if (mine === generation.current) dispatch({ type: 'MORE_FAILURE', error: getErrorMessage(err) })
        }
    }, [items, loadingMore, hasMore, filters])

    return { ...state, filters, changeFilters, loadMore, retry }
}
