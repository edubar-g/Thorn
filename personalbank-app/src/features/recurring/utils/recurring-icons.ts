import {
  Dumbbell,
  Music,
  Repeat,
  Shield,
  Tv,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export interface RecurringIconOption {
  key: string
  label: string
  icon: LucideIcon
}

export const RECURRING_ICON_OPTIONS: RecurringIconOption[] = [
  { key: 'wifi', label: 'Fibra o internet', icon: Wifi },
  { key: 'dumbbell', label: 'Deporte', icon: Dumbbell },
  { key: 'music', label: 'Música', icon: Music },
  { key: 'tv', label: 'Streaming', icon: Tv },
  { key: 'zap', label: 'Suministros', icon: Zap },
  { key: 'shield', label: 'Seguros', icon: Shield },
]

const ICON_BY_KEY = new Map<string, RecurringIconOption>(
  RECURRING_ICON_OPTIONS.map((o) => [o.key, o]),
)

const LEGACY_EMOJI_TO_KEY: Record<string, string> = {
  '📶': 'wifi',
  '📱': 'wifi',
  '🏋️': 'dumbbell',
  '🏋': 'dumbbell',
  '🎵': 'music',
  '📺': 'tv',
  '🎬': 'tv',
  '⚡': 'zap',
  '💡': 'zap',
  '🛡️': 'shield',
  '🛡': 'shield',
}

export function resolveRecurringIconKey(rawValue?: string | null, name?: string): string {
  const trimmed = rawValue?.trim() ?? ''
  if (trimmed && ICON_BY_KEY.has(trimmed)) return trimmed
  if (trimmed && LEGACY_EMOJI_TO_KEY[trimmed]) return LEGACY_EMOJI_TO_KEY[trimmed]
  if (name) {
    if (/fibra|internet|movil|móvil|wifi|digi|o2/i.test(name)) return 'wifi'
    if (/gym|gimnasio|deporte|crossfit/i.test(name)) return 'dumbbell'
    if (/spotify|music|música|icloud|apple/i.test(name)) return 'music'
    if (/netflix|hbo|disney|prime|tv|stream/i.test(name)) return 'tv'
    if (/luz|agua|gas|energ/i.test(name)) return 'zap'
    if (/seguro|salud|coche/i.test(name)) return 'shield'
  }
  return 'wifi'
}

export function resolveRecurringIcon(rawValue?: string | null, name?: string): LucideIcon {
  const key = resolveRecurringIconKey(rawValue, name)
  return ICON_BY_KEY.get(key)?.icon ?? Repeat
}
