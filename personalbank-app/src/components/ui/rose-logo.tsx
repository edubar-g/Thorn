import type { CSSProperties } from 'react'

interface RoseLogoProps {
  className?: string
  strokeWidth?: number
  style?: CSSProperties
}

/**
 * Minimalist geometric rose brand emblem (24x24 viewBox).
 * Inherits currentColor so it renders cleanly in graphite (#0f172a)
 * across the bottom navigation bar, desktop sidebar, and login screen.
 */
export function RoseLogo({
  className = 'h-5 w-5',
  strokeWidth = 1.9,
  style,
}: RoseLogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Cupped rose bloom */}
      <path d="M6.4 6.8C5.9 10.9 8.3 14.2 12 14.2C15.7 14.2 18.1 10.9 17.6 6.8C16.9 5.3 15.4 4.8 14.4 5.4C13.8 3.8 12.9 3 12 3C11.1 3 10.2 3.8 9.6 5.4C8.6 4.8 7.1 5.3 6.4 6.8Z" />
      {/* Inner spiral petals */}
      <path d="M12 7.5C12.9 7.5 13.4 6.7 13 5.9C12.5 5 11.1 5 10.5 5.9C9.8 7 10.4 8.8 12.1 9.2C13.9 9.6 15.3 8.2 15.2 6.5" />
      <path d="M8.3 9.9C9.4 11.5 11.1 12.1 12.8 11.8" />
      {/* Stem */}
      <path d="M12 14.2V21.4" />
      {/* Leaves */}
      <path d="M12 19.3C9.3 19.3 7.4 17.9 7.2 16.1C9.3 16 11.2 17.1 12 19.3Z" />
      <path d="M12 17.7C14.4 17.7 16.1 16.5 16.5 14.9C14.6 14.9 12.9 15.9 12 17.7Z" />
    </svg>
  )
}
