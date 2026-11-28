import {
    ArrowDownToLine,
    ArrowLeftRight,
    ArrowUpRight,
    History,
    LayoutGrid,
    type LucideIcon,
} from 'lucide-react'

export interface NavItem {
    to: string
    label: string
    icon: LucideIcon
    end?: boolean
}

// Única fuente del menú: lo usan el sidebar (escritorio) y la barra inferior (celular).
export const NAV_ITEMS: NavItem[] = [
    { to: '/dashboard', label: 'Inicio', icon: LayoutGrid, end: true },
    { to: '/dashboard/deposit', label: 'Depositar', icon: ArrowDownToLine },
    { to: '/dashboard/exchange', label: 'Intercambiar', icon: ArrowLeftRight },
    // Mismo ícono que el transfer_out en el historial (TransactionItem)
    { to: '/dashboard/transfer', label: 'Transferir', icon: ArrowUpRight },
    { to: '/dashboard/history', label: 'Historial', icon: History },
]