import { ArrowLeft, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { formatLongDate } from '../utils/dateTime'
import { getInitials } from '../utils/initials'

const cardClass = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 sm:p-6'
const fieldClass = 'rounded-2xl bg-cream px-4 py-3'
const labelClass = 'text-xs font-semibold text-navy/70'
const valueClass = 'mt-0.5 break-all text-sm font-bold text-navy sm:text-base'

// Pantalla de perfil: solo lectura. Muestra los datos del usuario que ya
// están en el contexto de autenticación (no hace ningún pedido al back).
export function ProfilePage() {
    const { user, logout } = useAuth()

    if (!user) return null

    return (
        <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold sm:text-3xl">Mi perfil</h1>
                    <p className="mt-1 text-sm text-navy/70">Los datos de tu cuenta en JettyWallet.</p>
                </div>
                <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-xl border border-navy px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquoise"
                >
                    <ArrowLeft size={16} aria-hidden="true" />
                    Volver al inicio
                </Link>
            </div>

            <section aria-label="Resumen" className={`mt-6 flex items-center gap-4 sm:gap-5 ${cardClass}`}>
                <span
                    aria-hidden="true"
                    className="grid size-16 shrink-0 place-items-center rounded-full bg-coral text-2xl font-bold text-navy sm:size-20 sm:text-3xl"
                >
                    {getInitials(user.name)}
                </span>
                <div className="min-w-0">
                    <p className="break-words text-lg font-bold text-navy sm:text-xl">{user.name}</p>
                    <p className="break-all text-sm text-navy/70">{user.email}</p>
                </div>
            </section>

            <section aria-labelledby="profile-data-title" className={`mt-4 ${cardClass}`}>
                <h2 id="profile-data-title" className="text-lg font-bold">
                    Datos personales y de acceso
                </h2>
                <p className="mt-0.5 text-sm text-navy/70">Con estos datos te registraste en JettyWallet.</p>
                <hr className="my-4 border-navy/10" />

                <dl className="grid gap-3 sm:grid-cols-2">
                    <div className={`${fieldClass} sm:col-span-2`}>
                        <dt className={labelClass}>Nombre y apellido</dt>
                        <dd className={valueClass}>{user.name}</dd>
                    </div>
                    <div className={fieldClass}>
                        <dt className={labelClass}>Correo electrónico registrado</dt>
                        <dd className={valueClass}>{user.email}</dd>
                    </div>
                    <div className={fieldClass}>
                        <dt className={labelClass}>Miembro de JettyWallet desde</dt>
                        <dd className={valueClass}>{formatLongDate(user.createdAt)}</dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl bg-turquoise/10 px-4 py-3 ring-1 ring-turquoise/40 sm:col-span-2">
                        <div>
                            <dt className={labelClass}>Modalidad de la cuenta</dt>
                            <dd className={valueClass}>Simulador financiero · Fondos ficticios</dd>
                        </div>
                        <p className="text-sm text-navy/70">No se mueve dinero real.</p>
                    </div>
                </dl>
            </section>

            {/* Solo en celular: en escritorio "Cerrar sesión" está en el sidebar */}
            <button
                type="button"
                onClick={logout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-navy/20 px-4 py-3 text-sm font-semibold text-navy transition hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquoise lg:hidden"
            >
                <LogOut size={16} aria-hidden="true" />
                Cerrar sesión
            </button>
        </div>
    )
}
