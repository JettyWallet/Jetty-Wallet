import { MessageCircle } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const ASSISTANT_PATH = '/dashboard/assistant'

// Botón flotante que LLEVA a la pantalla del asistente (no abre un panel).
// Se oculta en la propia pantalla del asistente, donde no tendría sentido.
export function FloatingAssistantButton() {
    const { pathname } = useLocation()

    if (pathname === ASSISTANT_PATH) {
        return null
    }

    return (
        <Link
            to={ASSISTANT_PATH}
            className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] right-4 z-30 flex items-center gap-2 rounded-full bg-navy px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy lg:bottom-6 lg:right-6"
        >
            <MessageCircle size={20} className="text-turquoise" aria-hidden="true" />
            Asistente
        </Link>
    )
}
