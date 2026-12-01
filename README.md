# Jetty Wallet

Billetera virtual multimoneda (ARS, COP, EUR, USD) para viajeros y personas que necesitan administrar y convertir divisas desde un solo lugar. Este repositorio contiene el **frontend**: una SPA para registrarse, iniciar sesión, depositar, intercambiar monedas, transferir a otros usuarios, ver el historial y consultar a un asistente.

> Proyecto académico del bootcamp Henry. Los fondos son **simulados**: no se mueve dinero real.

**Producción:** https://jetty-wallet.vercel.app

## Estado del proyecto

| Sprint | Alcance | Estado |
|---|---|---|
| 1 – Fundamentos | Registro, login y dashboard inicial | Finalizado (Demo 1) |
| 2 – Funcionalidad core | Datos reales, depósito, intercambio, cotizaciones, historial con filtros, transferencias, asistente, tests | En curso (Demo 2) |

## Funcionalidades

- **Registro e inicio de sesión** con sesión por cookie `httpOnly`. Si la sesión vence, la app vuelve al login con el aviso "Tu sesión venció".
- **Dashboard:** total en la moneda que elija el usuario, saldo por moneda, cotizaciones del día y últimos movimientos.
- **Depósito** en cualquier moneda. El máximo por depósito equivale a 1.000.000 USD, calculado con la cotización de cada moneda.
- **Intercambio** entre monedas con tasas reales.
- **Transferencia** a otro usuario por email: primero se busca al destinatario y se muestra su nombre para confirmar.
- **Historial** completo con "Cargar más" y filtros por tipo y moneda.
- **Asistente:** chatbot que responde dudas sobre el uso de la billetera. No ejecuta operaciones ni accede a datos privados.
- **Emails de confirmación** después de cada operación (los envía el backend con AWS SES).

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router 7
- lucide-react (íconos)
- Vitest (tests)

## Cómo correrlo

Requisitos: Node.js 20.19 o superior (o 22.12 o superior).

```bash
git clone https://github.com/jettywallet/jetty-wallet.git
cd jetty-wallet
git checkout dev
npm install
cp .env.example .env
npm run dev
```

La app queda en http://localhost:5173.

### Variables de entorno

| Variable | Descripción | Valor |
|---|---|---|
| `VITE_API_URL` | Base de la API. En local la redirige el proxy de Vite; en producción, un rewrite de Vercel hacia Railway. | `/api` |
| `VITE_USE_MOCK` | `true` usa los servicios simulados; `false`, el backend real | `true` en local, `false` en producción |

### Modo mock

Con `VITE_USE_MOCK=true` no hace falta backend. Usuario de prueba:

- **Correo:** `demo@jetty.com`
- **Contraseña:** `12345678`

Destinatarios para probar transferencias: `ana@jetty.com`, `lucas@jetty.com` y `sofia@jetty.com`.

En el asistente, escribir **"probar error"** simula una falla del servicio, para ver cómo se muestra un error.

> El estado del mock vive en memoria: si se recarga la página (F5) o se escribe una URL a mano, se pierde y hay que iniciar sesión de nuevo. Conviene navegar con el menú y los botones.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Corre los tests con Vitest |
| `npm run lint` | Corre ESLint |
| `npm run build` | Revisa tipos y genera la versión de producción |
| `npm run preview` | Sirve el build localmente |

## Arquitectura

El código se organiza en tres capas, y cada una solo habla con la de abajo:

1. **UI** (`components/`, `pages/`): renderiza y maneja eventos. Usa hooks como `useAuth()`, `useWallet()`, `useTransactionHistory()`, `useTransfer()` o `useChat()`; no llama a servicios ni hace `fetch`.
2. **Contexto** (`context/`, `hooks/`): maneja el estado y es la única capa que habla con los servicios.
3. **Servicios** (`services/`): hablan con el backend a través de un cliente HTTP único (`httpClient.ts`). No conocen React.

Flujo: **UI → Contexto → Servicio → Backend**.

> **Excepción acordada por el equipo:** las cotizaciones (`RatesBar`, depósito e intercambio) se leen directo del servicio, porque son datos públicos y no viaja información sensible.

Cada servicio tiene una versión **mock** y una **real** con el mismo contrato (`src/types/`), y un selector elige cuál usar según `VITE_USE_MOCK`. Así, pasar del mock al backend es cambiar una variable de entorno, sin tocar la interfaz.

Otras decisiones:

- **Sesión:** cookie `httpOnly` (`jetty_session`, vence en 1 hora). El front manda `credentials: 'include'` y nunca la lee. Un 401 se maneja en un solo lugar: `httpClient` avisa y `AuthProvider` cierra la sesión.
- **Estado:** reducers puros (con tests) y hooks que los usan. Los reducers ignoran respuestas viejas y frenan el doble envío.
- **Errores:** lo compartido (`WalletProvider`) lanza el error; lo de una sola pantalla lo guarda en su estado.

## Estructura

```
src/
├── components/
│   ├── auth/          # Formularios de login y registro
│   ├── dashboard/     # Layout, balance, monedas, cotizaciones, acciones y movimientos
│   ├── transactions/  # Ítem de movimiento del historial
│   ├── wallet/        # Selector de moneda
│   └── ui/            # Componentes base (Button, FormField, BrandLogo)
├── context/           # AuthProvider, WalletProvider y sus reducers
├── hooks/             # Hooks y reducers de cada funcionalidad
├── pages/             # Una página por ruta
├── routes/            # ProtectedRoute
├── services/          # Cliente HTTP y servicios (mock y real)
├── types/             # Tipos compartidos con el contrato de la API
└── utils/             # Validaciones, montos, fechas y filtros
```

### Rutas

| Ruta | Acceso | Pantalla |
|---|---|---|
| `/login`, `/register` | Pública | Autenticación |
| `/dashboard` | Protegida | Resumen: total, saldos, cotizaciones y últimos movimientos |
| `/dashboard/deposit` | Protegida | Depositar |
| `/dashboard/exchange` | Protegida | Intercambiar entre monedas |
| `/dashboard/transfer` | Protegida | Transferir a otro usuario por email |
| `/dashboard/history` | Protegida | Historial completo con filtros |
| `/dashboard/assistant` | Protegida | Asistente |

### Endpoints que consume el front

El contrato está en `docs/api.md` del repositorio del backend.

| Endpoint | Uso | Estado |
|---|---|---|
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` | Autenticación | Disponible |
| `GET /api/me` | Recuperar la sesión al abrir la app | Disponible |
| `GET /api/wallet/summary` | Saldos del dashboard | Disponible |
| `GET /api/rates` | Cotizaciones | Disponible |
| `POST /api/deposits` | Depositar | Disponible |
| `POST /api/exchange` | Intercambiar | Disponible |
| `GET /api/transactions` | Historial y últimos movimientos | Disponible |
| `GET /api/users/lookup` | Buscar destinatario por email | Disponible |
| `POST /api/transfers` | Transferir | Disponible |
| `POST /api/chat` | Asistente | En desarrollo (PR #30 del backend): hasta que se publique, responde 404 |

## Tests

Con Vitest, junto a cada archivo (`nombre.test.ts`). Cubren las funciones puras: reducers (auth, historial, transferencias, chat), validaciones, montos, fechas, filtros del historial y las respuestas del mock del asistente.

```bash
npm test
```

## Diseño

| Color | Hex | Uso |
|---|---|---|
| Navy | `#0b2a4a` | Sidebar, tarjeta de balance, textos |
| Turquesa | `#19b5a5` | Elemento activo, acciones positivas |
| Coral | `#ff7a59` | Acciones de venta, alertas |
| Crema | `#f6f3ec` | Fondo |

Tipografía: Sora. Los colores y la fuente se definen en `src/index.css`.

Accesibilidad: labels reales en los campos, foco visible, errores con `role="alert"` y avisos con `role="status"`. Responsive desde 320 px.

## Flujo de trabajo

- La rama de integración es `dev`. No se trabaja directo en ella.
- Cada tarea va en una rama propia (`feat/...`, `fix/...`, `chore/...`, `docs/...`) y se integra con un Pull Request hacia `dev`, con al menos una aprobación de otra persona.
- Commits en español con prefijo (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `test:`).
- Antes de abrir el PR: `npm test`, `npm run lint` y `npm run build` deben pasar.
- El repo tiene `.editorconfig`: el editor agrega la línea vacía al final de cada archivo al guardar.

## Despliegue

- **Frontend:** Vercel. Publica producción desde la rama `dev`, así que cada PR mergeado sale en vivo. `vercel.json` redirige `/api` al backend en Railway y el resto de las rutas a `index.html`, para que React Router funcione al recargar.
- **Backend:** Railway (repositorio aparte).
- Por la protección CSRF del backend, solo el dominio de producción puede iniciar sesión: las vistas previas (Preview) de Vercel no.