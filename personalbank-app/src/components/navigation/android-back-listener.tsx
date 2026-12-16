import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { consumeTopBackHandler } from '../../lib/back-handler'

/**
 * Intercepts Android hardware/gesture back events via @capacitor/app:
 * 1. Closes the topmost open modal / bottom sheet / full-screen overlay (LIFO).
 * 2. Navigates back in React Router history when available.
 * 3. Falls back to Resumen ('/') if on a secondary screen with no history.
 * 4. Minimizes the app only when already on the root screen with nothing open.
 */
export function AndroidBackListener() {
  const navigate = useNavigate()
  const location = useLocation()
  const pathnameRef = useRef(location.pathname)

  useEffect(() => {
    pathnameRef.current = location.pathname
  }, [location.pathname])

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    let disposed = false
    let cleanup: (() => Promise<void>) | null = null

    void App.addListener('backButton', ({ canGoBack }) => {
      if (consumeTopBackHandler()) {
        return
      }

      const historyState = window.history.state as { idx?: number } | null
      const hasRouterHistory =
        typeof historyState?.idx === 'number' ? historyState.idx > 0 : canGoBack

      if (hasRouterHistory) {
        void navigate(-1)
        return
      }

      const currentPath = pathnameRef.current
      if (currentPath !== '/' && currentPath !== '/login') {
        void navigate('/', { replace: true })
        return
      }

      void App.minimizeApp()
    }).then((handle) => {
      if (disposed) {
        void handle.remove()
      } else {
        cleanup = () => handle.remove()
      }
    })

    return () => {
      disposed = true
      if (cleanup) {
        void cleanup()
      }
    }
  }, [navigate])

  return null
}
