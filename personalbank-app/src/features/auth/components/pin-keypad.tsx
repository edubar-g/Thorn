import {
  ArrowLeft,
  ChevronRight,
  Fingerprint,
  Loader2,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { RoseLogo } from '../../../components/ui/rose-logo'
import { useSplashDone } from '../../../lib/splash-state'

interface PinKeypadProps {
  username: string
  pinLength: number
  submitting: boolean
  error: string | null
  biometricReady: boolean
  onSubmitPin: (pin: string) => Promise<boolean>
  onBiometricPress: () => Promise<void>
  onSwitchToCredentials: () => void
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export function PinKeypad({
  username,
  pinLength,
  submitting,
  error,
  biometricReady,
  onSubmitPin,
  onBiometricPress,
  onSwitchToCredentials,
}: PinKeypadProps) {
  const [pin, setPin] = useState('')
  const splashDone = useSplashDone()
  const autoBiometricTriggeredRef = useRef(false)

  useEffect(() => {
    if (
      splashDone &&
      biometricReady &&
      !autoBiometricTriggeredRef.current &&
      !submitting
    ) {
      autoBiometricTriggeredRef.current = true
      void onBiometricPress()
    }
  }, [splashDone, biometricReady, submitting, onBiometricPress])

  const handleDigit = useCallback(
    (digit: string) => {
      if (submitting || pin.length >= pinLength) return
      const nextPin = `${pin}${digit}`
      setPin(nextPin)

      if (nextPin.length === pinLength) {
        void onSubmitPin(nextPin).then((ok) => {
          if (!ok) {
            setPin('')
          }
        })
      }
    },
    [pin, pinLength, submitting, onSubmitPin],
  )

  const handleBackspace = useCallback(() => {
    if (submitting) return
    setPin((current) => current.slice(0, -1))
  }, [submitting])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '0' && event.key <= '9') {
        event.preventDefault()
        handleDigit(event.key)
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        handleBackspace()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleDigit, handleBackspace])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-safe pb-safe flex flex-col justify-between px-6 py-8 max-w-md mx-auto w-full">
      {/* Top Title (Trade Republic style) */}
      <div className="pt-4 sm:pt-8">
        <div className="inline-flex items-center gap-2 text-slate-900">
          <RoseLogo className="h-5 w-5" />
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            Thorn · {username}
          </p>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
          Introduce tu PIN
        </h1>
      </div>

      {/* Center PIN Dots + Fallback Link */}
      <div className="flex flex-col items-center justify-center my-8 space-y-6">
        <div
          className="flex items-center justify-center gap-4 h-8"
          aria-label={`PIN de ${pinLength} dígitos`}
        >
          {submitting ? (
            <Loader2 className="h-7 w-7 text-slate-900 animate-spin" />
          ) : (
            Array.from({ length: pinLength }).map((_, idx) => {
              const filled = idx < pin.length
              return (
                <span
                  key={idx}
                  className={`h-3.5 w-3.5 rounded-full transition-all duration-150 ${
                    error && pin.length === 0
                      ? 'bg-rose-500/60 ring-2 ring-rose-500/30'
                      : filled
                        ? 'bg-slate-900 scale-115 shadow-sm shadow-slate-900/30'
                        : 'bg-slate-300'
                  }`}
                />
              )
            })
          )}
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={onSwitchToCredentials}
          className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-50"
        >
          <span>Usar otro usuario o contraseña</span>
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="min-h-5 text-center px-2">
          {error && <p className="text-xs font-medium text-rose-700">{error}</p>}
        </div>
      </div>

      {/* Bottom Numeric Keypad */}
      <div className="pb-4 sm:pb-6">
        <div className="grid grid-cols-3 gap-y-3 gap-x-6 max-w-xs mx-auto">
          {DIGITS.map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={submitting}
              onClick={() => handleDigit(digit)}
              className="h-16 w-16 mx-auto rounded-full text-2xl font-semibold text-slate-900 hover:bg-slate-200/70 active:bg-slate-200 active:scale-95 transition-all flex items-center justify-center cursor-pointer disabled:opacity-40 select-none"
            >
              {digit}
            </button>
          ))}

          {/* Bottom-left: Biometric Fingerprint button */}
          <div className="flex items-center justify-center">
            {biometricReady && (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void onBiometricPress()}
                aria-label="Iniciar sesión con huella"
                className="h-16 w-16 rounded-full text-slate-900 hover:bg-slate-100 active:bg-slate-200 active:scale-95 transition-all flex items-center justify-center cursor-pointer disabled:opacity-40"
              >
                <Fingerprint className="h-7 w-7" />
              </button>
            )}
          </div>

          {/* Bottom-center: 0 */}
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDigit('0')}
            className="h-16 w-16 mx-auto rounded-full text-2xl font-semibold text-slate-900 hover:bg-slate-200/70 active:bg-slate-200 active:scale-95 transition-all flex items-center justify-center cursor-pointer disabled:opacity-40 select-none"
          >
            0
          </button>

          {/* Bottom-right: Backspace */}
          <button
            type="button"
            disabled={submitting || pin.length === 0}
            onClick={handleBackspace}
            aria-label="Borrar último dígito"
            className="h-16 w-16 mx-auto rounded-full text-slate-600 hover:bg-slate-200/70 active:bg-slate-200 active:scale-95 transition-all flex items-center justify-center cursor-pointer disabled:opacity-30"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  )
}
