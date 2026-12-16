import { useMutation } from '@tanstack/react-query'
import { AlertCircle, ExternalLink, Loader2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { env } from '../../../config/env'
import { useBackHandler } from '../../../lib/back-handler'
import { useScrollLock } from '../../../lib/scroll-lock'
import {
  OAUTH_STATE_STORAGE_KEY,
  startConnectionAuthorizationRequest,
} from '../api/connections-api'

interface ConnectBankModalProps {
  open: boolean
  onClose: () => void
}

export function ConnectBankModal({ open, onClose }: ConnectBankModalProps) {
  useBackHandler(open, onClose)
  useScrollLock(open)

  const [bankName, setBankName] = useState('')
  const [bankCountry, setBankCountry] = useState('ES')
  const [validityDays, setValidityDays] = useState(89)
  const [extendedHistory, setExtendedHistory] = useState(true)

  const mutation = useMutation({
    mutationFn: startConnectionAuthorizationRequest,
    onSuccess: (response) => {
      window.location.assign(response.url)
    },
  })

  if (!open) return null

  const callbackOrigin = (env.apiBaseUrl || window.location.origin).replace(
    /\/+$/,
    '',
  )
  const redirectUrl = `${callbackOrigin}/callback`

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const state = crypto.randomUUID()
    sessionStorage.setItem(OAUTH_STATE_STORAGE_KEY, state)

    // Subtract a 10-minute safety margin so exact 90-day PSD2 limits (7,776,000s)
    // are never exceeded by client/server clock skew.
    const validityMs = Math.max(
      60 * 60 * 1000,
      validityDays * 24 * 60 * 60 * 1000 - 10 * 60 * 1000,
    )
    const validUntil = new Date(Date.now() + validityMs).toISOString()

    mutation.mutate({
      bankName: bankName.trim(),
      bankCountry: bankCountry.trim().toUpperCase(),
      state,
      redirectUrl,
      validUntil,
      customerType: 'personal',
      extendedHistory,
      language: 'es',
    })
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 touch-none overscroll-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-bank-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="connect-bank-title"
              className="text-base font-semibold text-slate-900"
            >
              Conectar banco
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Autorización segura mediante Enable Banking
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {mutation.isError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {mutation.error instanceof Error
                  ? mutation.error.message
                  : `No se pudo iniciar la autorización. Verifica el nombre exacto del banco y la redirect URL (${redirectUrl}) en Enable Banking.`}
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="bankName"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Nombre del banco (ASPSP)
            </label>
            <input
              id="bankName"
              type="text"
              required
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Ej. Santander, BBVA, Revolut..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="bankCountry"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                País (ISO 2)
              </label>
              <input
                id="bankCountry"
                type="text"
                required
                maxLength={2}
                value={bankCountry}
                onChange={(e) => setBankCountry(e.target.value.toUpperCase())}
                placeholder="ES"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 uppercase focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label
                htmlFor="validityDays"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Validez (días)
              </label>
              <input
                id="validityDays"
                type="number"
                min={1}
                max={180}
                required
                value={validityDays}
                onChange={(e) => setValidityDays(Number(e.target.value) || 90)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={extendedHistory}
              onChange={(e) => setExtendedHistory(e.target.checked)}
              className="rounded border-slate-300 bg-white accent-slate-900 text-slate-900 focus:ring-slate-900/20"
            />
            <span className="text-xs text-slate-700">
              Solicitar historial extendido de movimientos
            </span>
          </label>

          <p className="text-[11px] text-slate-500">
            Redirect URL: <code className="text-slate-700">{redirectUrl}</code>
          </p>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-100 px-4 py-2 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {mutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ExternalLink className="h-3.5 w-3.5" />
              )}
              {mutation.isPending ? 'Redirigiendo...' : 'Continuar al banco'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
