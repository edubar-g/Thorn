import { SplashScreen } from '../components/ui/splash-screen'
import { AppProvider } from './provider'
import { AppRouter } from './router'

export function App() {
  return (
    <AppProvider>
      <SplashScreen />
      <AppRouter />
    </AppProvider>
  )
}
