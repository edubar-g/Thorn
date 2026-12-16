import { Navigate, useLocation } from 'react-router-dom'
import { LoginForm } from '../../features/auth/components/login-form'
import { useAuth } from '../../features/auth/hooks/use-auth'

export function LoginRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (isAuthenticated) {
    const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'
    return <Navigate to={redirectTo} replace />
  }

  return <LoginForm />
}
