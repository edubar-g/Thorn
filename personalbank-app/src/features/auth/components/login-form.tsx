import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { RoseLogo } from '../../../components/ui/rose-logo'
import { ApiError } from '../../../lib/api-client'
import { useAuth } from '../hooks/use-auth'
import {
  authenticateWithBiometrics,
  checkBiometricStatus,
  clearBiometricCredentials,
  clearRememberedProfile,
  readRememberedProfile,
  type RememberedProfile,
} from '../services/biometric-auth'
import { PinKeypad } from './pin-keypad'

function formatAuthError(err: unknown, isPinMode: boolean): string {
  if (err instanceof ApiError) {
    if (err.status === 401 || err.status === 403) {
      return isPinMode ? 'PIN incorrecto.' : 'Usuario o PIN incorrectos.'
    }
    return `Error del servidor (${err.status}). Revisa el backend.`
  }
  const detail = err instanceof Error ? err.message : ''
  return `No se pudo conectar con el backend.${detail ? ` (${detail})` : ''}`
}

export function LoginForm() {
  const { login } = useAuth()
  const [profile, setProfile] = useState<RememberedProfile | null>(() =>
    readRememberedProfile(),
  )
  const [mode, setMode] = useState<'pin' | 'credentials'>(() =>
    readRememberedProfile() ? 'pin' : 'credentials',
  )
  const [username, setUsername] = useState(() => profile?.username ?? '')
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [biometricReady, setBiometricReady] = useState(false)

  useEffect(() => {
    let active = true
    void checkBiometricStatus().then((status) => {
      if (active) {
        setBiometricReady(status.available && status.hasSavedCredentials)
      }
    })
    return () => {
      active = false
    }
  }, [profile])

  const handlePinSubmit = useCallback(
    async (enteredPin: string): Promise<boolean> => {
      if (!profile) return false
      setError(null)
      setSubmitting(true)
      try {
        await login(profile.username, enteredPin)
        return true
      } catch (err) {
        setError(formatAuthError(err, true))
        return false
      } finally {
        setSubmitting(false)
      }
    },
    [login, profile],
  )

  const handleBiometricLogin = useCallback(async () => {
    setError(null)
    try {
      const credentials = await authenticateWithBiometrics()
      if (!credentials) return
      setSubmitting(true)
      await login(credentials.username, credentials.password)
    } catch (err) {
      // Ignore user cancellation / fallback to PIN silently
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? Number((err as { code?: unknown }).code)
          : null
      if (code === 16 || code === 17 || code === 15) {
        return
      }
      if (err instanceof ApiError) {
        setError(formatAuthError(err, true))
      }
    } finally {
      setSubmitting(false)
    }
  }, [login])

  const handleCredentialsSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const cleanUser = username.trim()
      if (profile && profile.username !== cleanUser) {
        clearRememberedProfile()
        await clearBiometricCredentials()
      }
      await login(cleanUser, pin)
    } catch (err) {
      setError(formatAuthError(err, false))
    } finally {
      setSubmitting(false)
    }
  }

  if (mode === 'pin' && profile) {
    return (
      <PinKeypad
        username={profile.username}
        pinLength={profile.pinLength}
        submitting={submitting}
        error={error}
        biometricReady={biometricReady}
        onSubmitPin={handlePinSubmit}
        onBiometricPress={handleBiometricLogin}
        onSwitchToCredentials={() => {
          setError(null)
          setPin('')
          setMode('credentials')
        }}
      />
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-safe pb-safe flex flex-col justify-between px-6 py-8 max-w-md mx-auto w-full">
      <div className="pt-4 sm:pt-8 space-y-6">
        {profile && (
          <button
            type="button"
            onClick={() => {
              setError(null)
              setMode('pin')
            }}
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al PIN de {profile.username}
          </button>
        )}

        <div>
          <div className="inline-flex items-center gap-2 text-slate-900">
            <RoseLogo className="h-5 w-5" />
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Thorn
            </p>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
            Inicia sesión
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Introduce tu usuario y tu PIN numérico. La próxima vez solo te pediremos el PIN o tu huella.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleCredentialsSubmit}
        className="flex-1 flex flex-col justify-between pt-8 pb-4 gap-6"
      >
        <div className="space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="username"
              className="block text-xs font-medium text-slate-600 mb-2"
            >
              Usuario
            </label>
            <input
              id="username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej. Edu"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          <div>
            <label
              htmlFor="pin"
              className="block text-xs font-medium text-slate-600 mb-2"
            >
              PIN numérico
            </label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              required
              autoComplete="current-password"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-base tracking-[0.35em] text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="submit"
            disabled={submitting || !username.trim() || !pin}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-base py-3.5 px-4 transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
            {submitting ? 'Verificando...' : 'Continuar'}
          </button>

          {profile && (
            <button
              type="button"
              onClick={() => {
                clearRememberedProfile()
                void clearBiometricCredentials()
                setProfile(null)
                setUsername('')
                setPin('')
              }}
              className="w-full py-2 text-xs text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
            >
              Olvidar usuario guardado en este dispositivo
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
