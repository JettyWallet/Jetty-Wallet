import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getInitials } from '../../utils/initials'
import { BottomNav } from './BottomNav'
import { FloatingAssistantButton } from './FloatingAssistantButton'
import { Logo } from './Logo'
import { Sidebar } from './Sidebar'

// Estructura de todas las pantallas internas:
// Sidebar (escritorio) + contenido + barra inferior (celular).
export function DashboardLayout() {
    const { user } = useAuth()

    return (
        <div className="min-h-screen bg-cream">
            <Sidebar />

            {/* Cabecera solo en celular: en escritorio el logo y el usuario viven en el sidebar */}
            <header className="flex items-center justify-between px-5 pt-5 lg:hidden">
                <Logo />
                <Link
                    to="/dashboard/profile"
                    aria-label={`Mi perfil: ${user?.name ?? 'tu cuenta'}`}
                    className="grid size-10 place-items-center rounded-full bg-coral font-bold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquoise"
                >
                    {getInitials(user?.name ?? '', 1)}
                </Link>
            </header>

            {/* El padding de abajo deja lugar para que el botón flotante no tape el final de la página */}
            <main className="px-5 pb-40 pt-6 lg:ml-64 lg:px-10 lg:pb-24 lg:pt-10">
                <div className="mx-auto max-w-5xl">
                    <Outlet />
                </div>
            </main>

            <BottomNav />
            <FloatingAssistantButton />
        </div>
    )
}

