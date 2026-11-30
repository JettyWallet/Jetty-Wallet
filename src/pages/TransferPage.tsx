import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, UserCheck } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { CurrencyRadioGroup } from '../components/wallet/CurrencyRadioGroup'
import { useTransfer } from '../hooks/useTransfer'
import { useWallet } from '../hooks/useWallet'
import type { CurrencyCode } from '../types/wallet'
import { exceeds, parseAmount } from '../utils/amount'
import { CURRENCIES, formatMoney } from '../utils/format'

const cardClass = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 sm:p-6'

// Pantalla de transferencia. Solo dibuja y maneja eventos: los datos y las
// llamadas al back pasan por useTransfer (y los saldos por useWallet).
export function TransferPage() {
    const { status, balances, refresh } = useWallet()
    const {
        lookupStatus,
        recipient,
        lookupError,
        transferStatus,
        result,
        transferError,
        searchRecipient,
        clearRecipient,
        clearTransferError,
        transfer,
        reset,
    } = useTransfer()

    const [emailText, setEmailText] = useState('')
    const [currency, setCurrency] = useState<CurrencyCode>('USD')
    const [amountText, setAmountText] = useState('')
    const [fieldError, setFieldError] = useState<string | null>(null)
    // Error del propio formulario (email vacío): se frena antes de llamar al back
    const [emailError, setEmailError] = useState<string | null>(null)

    const available = balances.find((b) => b.currency === currency)?.amount ?? 0
    const parsed = parseAmount(amountText)
    const searching = lookupStatus === 'searching'
    const submitting = transferStatus === 'submitting'

    // Busca solo al confirmar el email (botón, Enter o al salir del campo),
    // nunca en cada tecla: el back limita a 20 búsquedas por minuto.
    function search() {
        if (lookupStatus !== 'idle' && lookupStatus !== 'error') return
        // Con el email vacío el back responde 400, pero la búsqueda igual cuenta para el límite
        if (emailText.trim() === '') {
            setEmailError('Ingresá un email.')
            return
        }
        setEmailError(null)
        void searchRecipient(emailText)
    }

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        search()
    }

    function handleEmailBlur() {
        if (emailText.trim() !== '' && lookupStatus === 'idle') search()
    }

    // Si se edita el email, el destinatario mostrado ya no vale: hay que buscar de nuevo.
    function handleEmailChange(value: string) {
        setEmailText(value)
        setEmailError(null)
        if (lookupStatus !== 'idle') clearRecipient()
    }

    async function handleTransfer(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (submitting) return
        if (!parsed.ok) {
            setFieldError(parsed.error)
            return
        }
        if (exceeds(parsed.value, available)) {
            setFieldError(`No tenés saldo suficiente. Disponible: ${formatMoney(available)} ${currency}.`)
            return
        }
        setFieldError(null)
        await transfer(currency, parsed.value)
    }

    function startOver() {
        reset()
        setEmailText('')
        setAmountText('')
        setFieldError(null)
        setEmailError(null)
    }

    if (transferStatus === 'success' && result) {
        const { transaction, balance } = result
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-bold sm:text-3xl">Transferir</h1>
                <section role="status" className={`${cardClass} text-center`}>
                    <CheckCircle2 size={48} className="mx-auto text-turquoise" aria-hidden="true" />
                    <h2 className="mt-4 text-xl font-bold">¡Transferencia realizada!</h2>
                    <p className="mt-2 text-3xl font-bold">
                        {formatMoney(transaction.toAmount)} {transaction.toCurrency}
                    </p>
                    {recipient && (
                        <p className="mt-1 text-sm text-navy/70">
                            para {recipient.name} ({recipient.email})
                        </p>
                    )}
                    <p className="mt-4 text-sm text-navy/70">
                        Saldo en {balance.currency}: {CURRENCIES[balance.currency].symbol}{' '}
                        {formatMoney(balance.amount)}
                    </p>
                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                        <Button onClick={startOver}>Hacer otra transferencia</Button>
                        <Link
                            to="/dashboard"
                            className="rounded-lg border border-navy bg-white px-4 py-3 text-center font-semibold text-navy transition hover:bg-navy/5"
                        >
                            Volver al inicio
                        </Link>
                    </div>
                </section>
            </div>
        )
    }

    // Sin saldos cargados no se puede validar el monto
    if (status !== 'ready') {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-bold sm:text-3xl">Transferir</h1>
                {status === 'error' ? (
                    <div role="alert" className="rounded-2xl border border-coral/40 bg-coral/10 p-4">
                        <p className="text-sm font-semibold">No pudimos cargar tus saldos.</p>
                        <Button variant="secondary" onClick={() => void refresh()} className="mt-3">
                            Reintentar
                        </Button>
                    </div>
                ) : (
                    <p role="status" className="text-sm text-navy/70">
                        Cargando tus saldos...
                    </p>
                )}
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold sm:text-3xl">Transferir</h1>
                <p className="mt-1 text-sm text-navy/70">
                    Enviá dinero a otra persona de Jetty con su email. Los fondos son simulados.
                </p>
            </div>

            {/* Paso 1: destinatario */}
            <form onSubmit={handleSearch} noValidate className={`${cardClass} space-y-4`}>
                <FormField
                    label="Email del destinatario"
                    type="email"
                    inputMode="email"
                    autoComplete="off"
                    placeholder="nombre@mail.com"
                    value={emailText}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    onBlur={handleEmailBlur}
                    error={emailError ?? lookupError ?? undefined}
                    disabled={submitting}
                />
                {lookupStatus !== 'found' && (
                    <Button type="submit" variant="secondary" loading={searching} className="w-full sm:w-auto">
                        Buscar
                    </Button>
                )}
                {lookupStatus === 'found' && recipient && (
                    <p
                        role="status"
                        className="flex items-center gap-3 rounded-2xl bg-turquoise/10 p-4 text-sm"
                    >
                        <UserCheck size={20} className="shrink-0" aria-hidden="true" />
                        <span>
                            Vas a transferirle a <strong>{recipient.name}</strong>
                        </span>
                    </p>
                )}
            </form>

            {/* Paso 2: moneda y monto (solo con un destinatario confirmado) */}
            {lookupStatus === 'found' && recipient && (
                <form onSubmit={handleTransfer} noValidate className={`${cardClass} space-y-5`}>
                    <CurrencyRadioGroup
                        label="Moneda"
                        name="transfer-currency"
                        value={currency}
                        onChange={(next) => {
                            setCurrency(next)
                            setFieldError(null)
                            clearTransferError()
                        }}
                        disabled={submitting}
                    />

                    <div>
                        <FormField
                            label={`Monto en ${currency}`}
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="0,00"
                            value={amountText}
                            onChange={(e) => {
                                setAmountText(e.target.value)
                                setFieldError(null)
                                clearTransferError()
                            }}
                            error={fieldError ?? undefined}
                            disabled={submitting}
                        />
                        <p className="mt-2 text-xs text-navy/60">
                            Disponible: {CURRENCIES[currency].symbol} {formatMoney(available)} {currency}
                        </p>
                    </div>

                    {transferError && (
                        <p role="alert" className="rounded-xl border border-coral/40 bg-coral/10 p-3 text-sm font-semibold">
                            {transferError}
                        </p>
                    )}

                    <Button type="submit" loading={submitting} className="w-full sm:w-auto">
                        Transferir
                    </Button>
                </form>
            )}
        </div>
    )
}