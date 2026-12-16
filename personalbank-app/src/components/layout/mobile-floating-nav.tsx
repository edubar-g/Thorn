import type { ComponentType, CSSProperties } from 'react'
import { startTransition, useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'

export type NavIconComponent = ComponentType<{
  className?: string
  strokeWidth?: number
  style?: CSSProperties
}>

export interface MobileNavItem {
  to: string
  label: string
  icon: NavIconComponent
  end: boolean
}

interface MobileFloatingNavProps {
  items: MobileNavItem[]
}

export function MobileFloatingNav({ items }: MobileFloatingNavProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [compact, setCompact] = useState(false)
  const [pendingIndex, setPendingIndex] = useState<number | null>(null)
  const [prevLocationKey, setPrevLocationKey] = useState(location.key)
  const lastScrollYRef = useRef(0)
  const tickingRef = useRef(false)

  // Clear optimistic tab immediately whenever any navigation commits (NavLink, Link, Back/Forward)
  if (prevLocationKey !== location.key) {
    setPrevLocationKey(location.key)
    if (pendingIndex !== null) {
      setPendingIndex(null)
    }
  }

  // Determine active tab index for the sliding frosted glass capsule
  const activeIndex = Math.max(
    0,
    items.findIndex((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to),
    ),
  )

  // Use optimistic tab index immediately on tap so the sliding pill starts moving before route render completes
  const displayIndex = pendingIndex ?? activeIndex

  // Sync compact state on route navigation
  useEffect(() => {
    lastScrollYRef.current = window.scrollY
    const raf = window.requestAnimationFrame(() => {
      setCompact(window.scrollY > 32)
    })
    return () => window.cancelAnimationFrame(raf)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => {
      if (tickingRef.current) return
      tickingRef.current = true

      window.requestAnimationFrame(() => {
        const y = window.scrollY
        const delta = y - lastScrollYRef.current

        if (y <= 16) {
          setCompact(false)
        } else if (delta > 6 && y > 28) {
          setCompact(true)
        } else if (delta < -14) {
          setCompact(false)
        }

        lastScrollYRef.current = y
        tickingRef.current = false
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 pointer-events-none flex justify-center px-4 pb-nav-float">
      <nav
        aria-label="Navegación principal"
        style={{
          transform: compact
            ? 'scale(0.85) translateY(3px)'
            : 'scale(1) translateY(0px)',
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="pointer-events-auto frosted-glass-bar relative w-[240px] h-[52px] rounded-full p-1 will-change-transform origin-bottom"
      >
        {/* Sliding active frosted cobalt pill (snappy GPU transform) */}
        <div
          aria-hidden="true"
          className="absolute inset-y-1 left-1 pointer-events-none will-change-transform"
          style={{
            width: `calc((100% - 8px) / ${items.length})`,
            transform: `translate3d(${displayIndex * 100}%, 0, 0)`,
            transition: 'transform 140ms cubic-bezier(0.2, 0.9, 0.3, 1)',
          }}
        >
          <div className="h-full w-full rounded-full frosted-glass-active" />
        </div>

        <div
          className="relative z-10 grid h-full"
          style={{
            gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
          }}
        >
          {items.map(({ to, label, icon: Icon, end }, index) => {
            const isSelected = displayIndex === index
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                  ) {
                    return
                  }
                  event.preventDefault()
                  if (index === activeIndex) return
                  setPendingIndex(index)
                  startTransition(() => {
                    void navigate(to)
                  })
                }}
                className={`relative flex items-center justify-center rounded-full select-none transition-colors duration-100 ${
                  isSelected
                    ? 'text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon
                  style={{
                    transform: compact
                      ? 'translate3d(0, 0, 0) scale(1.28)'
                      : 'translate3d(0, -6px, 0) scale(1)',
                    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="h-[18px] w-[18px] shrink-0 will-change-transform"
                  strokeWidth={2.1}
                />
                <span
                  style={{
                    transform: compact
                      ? 'translate3d(0, 12px, 0) scale(0.85)'
                      : 'translate3d(0, 10px, 0) scale(1)',
                    opacity: compact ? 0 : 1,
                    transition:
                      'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease-out',
                  }}
                  className="absolute text-[10px] font-medium leading-none tracking-tight pointer-events-none will-change-transform"
                >
                  {label}
                </span>
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
