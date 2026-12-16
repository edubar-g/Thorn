import {
  Car,
  Home,
  Laptop,
  PiggyBank,
  Plane,
  Receipt,
  ShieldCheck,
  Target,
  type LucideIcon,
} from 'lucide-react'

export interface GoalIconOption {
  key: string
  label: string
  icon: LucideIcon
}

export const GOAL_ICON_OPTIONS: GoalIconOption[] = [
  { key: 'shield-check', label: 'Escudo', icon: ShieldCheck },
  { key: 'plane', label: 'Viaje', icon: Plane },
  { key: 'home', label: 'Hogar', icon: Home },
  { key: 'car', label: 'Coche', icon: Car },
  { key: 'laptop', label: 'Tecnología', icon: Laptop },
  { key: 'piggy-bank', label: 'Ahorro', icon: PiggyBank },
]

const EXTRA_GOAL_ICONS: Record<string, GoalIconOption> = {
  receipt: { key: 'receipt', label: 'Impuestos', icon: Receipt },
  target: { key: 'target', label: 'Meta', icon: Target },
}

const ICON_BY_KEY = new Map<string, GoalIconOption>([
  ...GOAL_ICON_OPTIONS.map((o) => [o.key, o] as const),
  ...Object.entries(EXTRA_GOAL_ICONS),
])

const LEGACY_EMOJI_TO_KEY: Record<string, string> = {
  '🛡️': 'shield-check',
  '🛡': 'shield-check',
  '✈️': 'plane',
  '✈': 'plane',
  '🏠': 'home',
  '🚗': 'car',
  '💻': 'laptop',
  '💰': 'piggy-bank',
  '🏦': 'piggy-bank',
  '🧾': 'receipt',
  '🎯': 'target',
}

export function resolveGoalIconKey(rawValue?: string | null, name?: string): string {
  const trimmed = rawValue?.trim() ?? ''
  if (trimmed && ICON_BY_KEY.has(trimmed)) return trimmed
  if (trimmed && LEGACY_EMOJI_TO_KEY[trimmed]) return LEGACY_EMOJI_TO_KEY[trimmed]
  if (name) {
    if (/hacienda|impuesto|fiscal/i.test(name)) return 'receipt'
    if (/emergencia|colch|fondo/i.test(name)) return 'shield-check'
    if (/viaje|vuelo|vacacion|jap/i.test(name)) return 'plane'
    if (/casa|piso|vivienda|hogar/i.test(name)) return 'home'
    if (/coche|moto|vehic/i.test(name)) return 'car'
    if (/mac|port|pc|movil|móvil|tech/i.test(name)) return 'laptop'
  }
  return 'shield-check'
}

export function resolveGoalIconOption(
  rawValue?: string | null,
  name?: string,
): GoalIconOption {
  const key = resolveGoalIconKey(rawValue, name)
  return ICON_BY_KEY.get(key) ?? GOAL_ICON_OPTIONS[0]
}
