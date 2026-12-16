import { useEffect, useState } from 'react'
import { markSplashDone } from '../../lib/splash-state'
import { RoseLogo } from './rose-logo'

const BRAND_LETTERS = Array.from('Thorn')
const LETTER_START_MS = 260
const LETTER_STEP_MS = 52
const EXIT_START_MS = 1080
const UNMOUNT_MS = 1460

export function SplashScreen() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>('visible')

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const exitDelay = reduced ? 320 : EXIT_START_MS
    const unmountDelay = reduced ? 560 : UNMOUNT_MS

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting')
    }, exitDelay)

    const doneTimer = window.setTimeout(() => {
      setPhase('done')
      markSplashDone()
    }, unmountDelay)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
    }
  }, [])

  if (phase === 'done') return null

  const isExiting = phase === 'exiting'

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] bg-white pt-safe pb-safe flex items-center justify-center select-none transition-opacity duration-[380ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div
        className={`flex flex-col items-center gap-4 will-change-transform transition-transform duration-[380ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isExiting ? 'scale-[1.03]' : 'scale-100'
        }`}
      >
        <div className="splash-logo-in text-slate-900">
          <RoseLogo className="h-16 w-16" strokeWidth={1.65} />
        </div>

        <p
          className="text-2xl font-bold tracking-tight text-slate-900 leading-none"
          aria-label="Thorn"
        >
          {BRAND_LETTERS.map((char, index) => (
            <span
              key={`${char}-${index}`}
              className="splash-letter-in"
              style={{
                animationDelay: `${LETTER_START_MS + index * LETTER_STEP_MS}ms`,
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </p>
      </div>
    </div>
  )
}
