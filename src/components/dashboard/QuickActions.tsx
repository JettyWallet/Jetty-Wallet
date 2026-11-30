import { Link } from 'react-router-dom'
import { ArrowDownToLine, ArrowLeftRight, ArrowUpRight, type LucideIcon } from 'lucide-react'

interface Action {
    label: string
    to: string
    icon: LucideIcon
    style: string
}

// Operaciones que ya existen en el back: depositar, intercambiar y transferir.
const ACTIONS: Action[] = [
    { label: 'Depositar', to: '/dashboard/deposit', icon: ArrowDownToLine, style: 'bg-turquoise text-navy' },
    { label: 'Intercambiar', to: '/dashboard/exchange', icon: ArrowLeftRight, style: 'bg-navy text-white' },
    { label: 'Transferir', to: '/dashboard/transfer', icon: ArrowUpRight, style: 'bg-white text-navy ring-1 ring-navy/15' },
]

export function QuickActions() {
    return (
        <section aria-label="Acciones rápidas" className="grid grid-cols-3 gap-3">
            {ACTIONS.map(({ label, to, icon: Icon, style }) => (
                <Link
                    key={label}
                    to={to}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-4 text-sm sm:flex-row sm:gap-2 sm:px-4 font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${style}`}
                >
                    <Icon size={18} aria-hidden="true" />
                    {label}
                </Link>
            ))}
        </section>
    )
}
