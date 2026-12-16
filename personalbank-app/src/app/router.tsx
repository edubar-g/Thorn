import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/app-layout'
import { AndroidBackListener } from '../components/navigation/android-back-listener'
import type { ExpandOrigin } from '../components/ui/corner-expand-overlay'
import { ProtectedRoute } from '../features/auth/components/protected-route'
import { useAuth } from '../features/auth/hooks/use-auth'
import { DailyActivityModal } from '../features/dashboard/components/daily-activity-modal'
import { PlanningModal } from '../features/dashboard/components/planning-modal'
import { AccountsRoute } from './routes/accounts'
import { CallbackRoute } from './routes/callback'
import { DashboardRoute } from './routes/dashboard'
import { LoginRoute } from './routes/login'
import { TransactionsRoute } from './routes/transactions'

function AuthenticatedShell() {
  const { session, logout } = useAuth()
  const [dailyActivityState, setDailyActivityState] = useState<{
    open: boolean
    origin: ExpandOrigin | null
  }>({ open: false, origin: null })
  const [planningState, setPlanningState] = useState<{
    open: boolean
    origin: ExpandOrigin | null
  }>({ open: false, origin: null })

  return (
    <>
      <AppLayout
        username={session?.username}
        onLogout={() => void logout()}
        onOpenDailyActivity={(origin) =>
          setDailyActivityState({ open: true, origin })
        }
        onOpenPlanning={(origin) => setPlanningState({ open: true, origin })}
      />
      <DailyActivityModal
        open={dailyActivityState.open}
        origin={dailyActivityState.origin}
        onClose={() => setDailyActivityState((s) => ({ ...s, open: false }))}
      />
      <PlanningModal
        open={planningState.open}
        origin={planningState.origin}
        onClose={() => setPlanningState((s) => ({ ...s, open: false }))}
      />
    </>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AndroidBackListener />
      <Routes>
        <Route path="/login" element={<LoginRoute />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AuthenticatedShell />}>
            <Route index element={<DashboardRoute />} />
            <Route path="/transactions" element={<TransactionsRoute />} />
            <Route path="/accounts" element={<AccountsRoute />} />
            <Route path="/callback" element={<CallbackRoute />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
