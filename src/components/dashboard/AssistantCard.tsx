import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

// Entrada al chatbot (Gemini, Sprint 2): lleva a la pantalla del asistente.
export function AssistantCard() {
    return (
        <section
            aria-label="Asistente de Jetty"
            className="flex h-full flex-col justify-between gap-4 rounded-3xl bg-turquoise/15 p-5 ring-1 ring-turquoise/30 sm:flex-row sm:items-center sm:p-6 lg:flex-col lg:items-stretch"
        >
            <div className="flex items-start gap-4">
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-turquoise text-navy">
                    <Sparkles size={20} />
                </span>
                <div>
                    <h2 className="font-bold">Asistente Jetty</h2>
                    <p className="text-sm text-navy/70">
                        Preguntale cómo depositar, cambiar monedas o transferir en Jetty.
                    </p>
                </div>
            </div>
            <Link
                to="/dashboard/assistant"
                className="rounded-xl bg-navy px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
                Abrir asistente
            </Link>
        </section>
    )
}