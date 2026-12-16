import {
  ArrowLeftRight,
  Building2,
  LogOut,
} from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnalyticsBubble, PlanningBubble } from '../ui/analytics-bubble'
import type { ExpandOrigin } from '../ui/corner-expand-overlay'
import { RoseLogo } from '../ui/rose-logo'
import { MobileFloatingNav, type MobileNavItem } from './mobile-floating-nav'

interface AppLayoutProps {
  username?: string
  onLogout: () => void
  onOpenDailyActivity?: (origin: ExpandOrigin) => void
  onOpenPlanning?: (origin: ExpandOrigin) => void
}

const navItems: MobileNavItem[] = [
  { to: '/', label: 'Inicio', icon: RoseLogo, end: true },
  { to: '/transactions', label: 'Movimientos', icon: ArrowLeftRight, end: false },
  { to: '/accounts', label: 'Cuentas', icon: Building2, end: false },
]

export function AppLayout({
  username,
  onLogout,
  onOpenDailyActivity,
  onOpenPlanning,
}: AppLayoutProps) {
  const location = useLocation()
  const isDashboard = location.pathname === '/'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 bg-white">
        <div className="flex items-center gap-3 px-6 h-16 border-b border-slate-200 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-slate-900 flex items-center justify-center text-white">
            <RoseLogo className="h-5 w-5" />
          </div>
          <div>
            <span className="font-semibold tracking-tight text-slate-900 block leading-tight">
              Thorn
            </span>
            <span className="text-xs text-slate-500">Control financiero</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-100 text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 shrink-0">
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Sesión activa</p>
              <p className="text-sm font-medium text-slate-900 truncate">
                {username ?? 'Usuario'}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Cerrar sesión"
              className="p-2 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top 3-Band Progressive Blur Veil & Floating Bubbles (Dashboard only) */}
      {isDashboard && (
        <>
          <div
            aria-hidden="true"
            className="md:hidden fixed top-0 inset-x-0 z-20 pointer-events-none top-progressive-blur-wrap"
          >
            <div className="absolute inset-x-0 top-0 h-[54%] top-blur-band-1" />
            <div className="absolute inset-x-0 top-[54%] h-[25%] top-blur-band-2" />
            <div className="absolute inset-x-0 top-[79%] h-[21%] top-blur-band-3" />
          </div>

          {(onOpenDailyActivity || onOpenPlanning) && (
            <div className="md:hidden fixed top-0 right-0 z-30 pt-safe px-3.5 mt-2 flex items-center gap-2 pointer-events-none">
              {onOpenDailyActivity && (
                <AnalyticsBubble
                  onOpen={onOpenDailyActivity}
                  className="pointer-events-auto"
                />
              )}
              {onOpenPlanning && (
                <PlanningBubble
                  onOpen={onOpenPlanning}
                  className="pointer-events-auto"
                />
              )}
            </div>
          )}
        </>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 md:pl-64 ${
          isDashboard ? 'pt-mobile-top-safe' : 'pt-safe'
        } md:pt-0 pb-mobile-nav-safe md:pb-6 min-w-0`}
      >
        <div
          className={`w-full px-3.5 sm:px-5 lg:px-6 pb-4 ${
            isDashboard ? 'pt-1' : 'pt-3'
          } sm:py-5`}
        >
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Floating Metallic Navigation */}
      <MobileFloatingNav items={navItems} />
    </div>
  )
}
