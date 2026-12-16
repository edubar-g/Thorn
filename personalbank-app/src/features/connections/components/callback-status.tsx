import { useQueryClient } from '@tanstack/react-query'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../../../components/ui/card'
import {
  connectBankRequest,
  OAUTH_STATE_STORAGE_KEY,
} from '../api/connections-api'

interface ValidationResult {
  code: string | null
  errorMessage: string | null
}

function validateCallbackParams(searchParams: URLSearchParams): ValidationResult {
  const errorParam = searchParams.get('error')
  if (errorParam) {
    return {
      code: null,
      errorMessage: `El banco canceló o rechazó la autorización (${errorParam}).`,
    }
  }

  const code = searchParams.get('code')
  if (!code) {
    return {
      code: null,
      errorMessage:
        'No se recibió el código de autorización en la URL de retorno.',
    }
  }

  const state = searchParams.get('state')
  const expectedState = sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY)
  if (expectedState && state && expectedState !== state) {
    return {
      code: null,
      errorMessage:
        'El parámetro de seguridad state no coincide. Vuelve a iniciar la conexión.',
    }
  }

  return { code, errorMessage: null }
}

export function CallbackStatus() {
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const executedRef = useRef(false)

  const [validation] = useState<ValidationResult>(() =>
    validateCallbackParams(searchParams),
  )
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(() =>
    validation.errorMessage ? 'error' : 'loading',
  )
  const [message, setMessage] = useState(
    () =>
      validation.errorMessage ??
      'Completando conexión con tu banco y sincronizando movimientos...',
  )

  useEffect(() => {
    if (!validation.code || executedRef.current) return
    executedRef.current = true
    sessionStorage.removeItem(OAUTH_STATE_STORAGE_KEY)

    connectBankRequest(validation.code)
      .then((connection) => {
        void queryClient.invalidateQueries({ queryKey: ['accounts'] })
        void queryClient.invalidateQueries({ queryKey: ['transactions'] })
        setStatus('success')
        setMessage(
          `Se han vinculado ${connection.accounts.length} cuenta(s) y descargado sus movimientos iniciales.`,
        )
      })
      .catch((err: unknown) => {
        setStatus('error')
        setMessage(
          err instanceof Error
            ? `No se pudo completar la conexión: ${err.message}`
            : 'No se pudo completar la conexión bancaria.',
        )
      })
  }, [validation.code, queryClient])

  return (
    <div className="max-w-lg mx-auto py-10">
      <Card className="p-8 text-center space-y-4">
        {status === 'loading' && (
          <Loader2 className="h-10 w-10 text-slate-900 animate-spin mx-auto" />
        )}
        {status === 'success' && (
          <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
        )}
        {status === 'error' && (
          <AlertCircle className="h-10 w-10 text-rose-600 mx-auto" />
        )}

        <h1 className="text-xl font-semibold text-slate-900">
          {status === 'loading' && 'Conectando cuenta bancaria'}
          {status === 'success' && '¡Banco conectado!'}
          {status === 'error' && 'Error en la conexión'}
        </h1>

        <p className="text-sm text-slate-600">{message}</p>

        {status !== 'loading' && (
          <div className="pt-3 flex items-center justify-center gap-3">
            <Link
              to="/accounts"
              className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm px-4 py-2 transition-colors"
            >
              Ver cuentas
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-sm px-4 py-2 transition-colors"
            >
              Ir al resumen
            </Link>
          </div>
        )}
      </Card>
    </div>
  )
}
