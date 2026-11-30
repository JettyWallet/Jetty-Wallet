import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { CHAT_MAX_LENGTH, useChat } from '../hooks/useChat'
import type { ChatMessage } from '../types/chat'

const cardClass = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 sm:p-6'
const focusClass =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy'

// Preguntas de ejemplo: todas sobre el uso de la billetera (el alcance del bot).
const SUGGESTIONS = [
    '¿Cómo transfiero dinero?',
    '¿Qué monedas puedo usar?',
    '¿Cómo cambio de moneda?',
    '¿Dónde veo mis movimientos?',
] as const

function MessageBubble({ message }: { message: ChatMessage }) {
    const isUser = message.role === 'user'
    return (
        <li className={isUser ? 'flex justify-end' : 'flex justify-start'}>
            <div
                className={`max-w-[85%] whitespace-pre-line break-words rounded-2xl px-4 py-3 text-sm ${isUser ? 'bg-navy text-white' : 'bg-cream text-navy ring-1 ring-navy/10'
                    }`}
            >
                <span className="sr-only">{isUser ? 'Vos: ' : 'Asistente: '}</span>
                {message.text}
            </div>
        </li>
    )
}

// Pantalla del asistente. Solo dibuja y maneja eventos: la conversación y las
// llamadas al back pasan por useChat.
export function AssistantPage() {
    const { messages, status, error, sendMessage, clearError, reset } = useChat()
    const [draft, setDraft] = useState('')
    const endRef = useRef<HTMLDivElement>(null)

    const sending = status === 'sending'
    const canSend = !sending && draft.trim() !== ''

    // Al llegar un mensaje nuevo (o el "escribiendo…"), se baja hasta el final.
    useEffect(() => {
        endRef.current?.scrollIntoView({ block: 'nearest' })
    }, [messages.length, sending])

    // fromDraft: true si el texto sale del campo (hay que vaciarlo), false si es una sugerencia.
    async function send(text: string, fromDraft: boolean) {
        if (sending || text.trim() === '') return
        if (fromDraft) setDraft('')
        const ok = await sendMessage(text)
        // Si falló, la pregunta vuelve al campo para reintentar,
        // salvo que mientras tanto se haya empezado a escribir otra.
        if (!ok) setDraft((current) => (current.trim() === '' ? text : current))
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void send(draft, true)
    }

    // Enter envía; Shift + Enter hace un salto de línea.
    // isComposing evita enviar mientras se escribe con un teclado de acentos o IME.
    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            void send(draft, true)
        }
    }

    function handleChange(value: string) {
        setDraft(value)
        if (error) clearError()
    }

    function startOver() {
        reset()
        setDraft('')
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold sm:text-3xl">Asistente</h1>
                    <p className="mt-1 text-sm text-navy/70">
                        Respondo dudas sobre cómo usar Jetty. Cada pregunta se responde por separado y no
                        tengo acceso a tus datos.
                    </p>
                </div>
                {messages.length > 0 && (
                    <Button type="button" variant="secondary" onClick={startOver} disabled={sending}>
                        Nueva conversación
                    </Button>
                )}
            </div>

            <section aria-label="Conversación con el asistente" className={cardClass}>
                {messages.length === 0 ? (
                    <div>
                        <p className="text-sm text-navy/70">Probá con alguna de estas preguntas:</p>
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {SUGGESTIONS.map((suggestion) => (
                                <li key={suggestion}>
                                    <button
                                        type="button"
                                        onClick={() => void send(suggestion, false)}
                                        disabled={sending}
                                        className={`rounded-full bg-turquoise/10 px-4 py-2 text-sm text-navy ring-1 ring-turquoise/40 transition hover:bg-turquoise/20 disabled:cursor-not-allowed disabled:opacity-60 ${focusClass}`}
                                    >
                                        {suggestion}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <div role="log" className="max-h-[55vh] space-y-3 overflow-y-auto">
                        <ol className="space-y-3">
                            {messages.map((message) => (
                                <MessageBubble key={message.id} message={message} />
                            ))}
                        </ol>
                        {sending && (
                            <p role="status" className="flex items-center gap-2 text-sm text-navy/70">
                                <Sparkles size={16} aria-hidden="true" />
                                El asistente está escribiendo…
                            </p>
                        )}
                        <div ref={endRef} />
                    </div>
                )}
            </section>

            {error && (
                <p
                    role="alert"
                    className="rounded-xl bg-coral/10 px-4 py-3 text-sm text-navy ring-1 ring-coral/40"
                >
                    {error}
                </p>
            )}

            <form onSubmit={handleSubmit} className={`${cardClass} space-y-3`}>
                <label htmlFor="chat-message" className="block text-sm font-semibold">
                    Tu pregunta
                </label>
                <textarea
                    id="chat-message"
                    value={draft}
                    onChange={(event) => handleChange(event.target.value)}
                    onKeyDown={handleKeyDown}
                    maxLength={CHAT_MAX_LENGTH}
                    rows={2}
                    aria-describedby="chat-message-help"
                    placeholder="Ej.: ¿Cómo deposito dólares?"
                    className={`w-full resize-none rounded-lg border border-navy/20 bg-white px-4 py-3 text-navy ${focusClass}`}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p id="chat-message-help" className="text-xs text-navy/70">
                        Enter para enviar, Shift + Enter para un salto de línea. {draft.length}/
                        {CHAT_MAX_LENGTH}
                    </p>
                    <Button type="submit" disabled={!canSend} loading={sending}>
                        Enviar
                    </Button>
                </div>
            </form>
        </div>
    )
}