import { NavLink } from 'react-router-dom'
import { ChevronRight, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getInitials } from '../../utils/initials'
import { Logo } from './Logo'
import { NAV_ITEMS } from './navItems'

export function Sidebar() {
    const { user, logout } = useAuth()

    return (
        <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-navy p-6 text-white lg:flex">
            <Logo light />

            <nav aria-label="Principal" className="mt-10 flex flex-1 flex-col gap-1">
                {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive
                                ? 'bg-turquoise text-navy'
                                : 'text-white/70 hover:bg-white/10 hover:text-white'
                            }`
                        }
                    >
                        <Icon size={18} aria-hidden="true" />
                        {label}
                    </NavLink>
                ))}
            </nav>

            <div>
                {/* El bloque del usuario es un link al perfil. El botón de cerrar sesión
                    queda afuera: no se puede poner un botón dentro de un link. */}
                <NavLink
                    to="/dashboard/profile"
                    aria-label={`Mi perfil: ${user?.name ?? ''}`}
                    className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquoise ${isActive
                            ? 'border-turquoise bg-white/15'
                            : 'border-transparent bg-white/10 hover:bg-white/15'
                        }`
                    }
                >
                    <span
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-full bg-coral text-sm font-bold text-navy"
                    >
                        {getInitials(user?.name ?? '', 1)}
                    </span>
                    {/* Nombre y email siempre completos: si no entran, saltan de renglón */}
                    <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold">{user?.name}</p>
                        {/* Si el email no entra, el salto cae después de la @ y no a mitad de palabra */}
                        <p className="break-words text-xs text-white/60">
                            {user?.email.split('@')[0]}
                            {user?.email.includes('@') && (
                                <>
                                    @<wbr />
                                    {user.email.split('@').slice(1).join('@')}
                                </>
                            )}
                        </p>
                    </div>
                    <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-white/60" />
                </NavLink>

                <button
                    type="button"
                    onClick={logout}
                    className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-1 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquoise"
                >
                    <LogOut size={14} aria-hidden="true" />
                    Cerrar sesión
                </button>
            </div>
        </aside>
    )
}
