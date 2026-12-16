import {
  Banknote,
  Car,
  Coffee,
  Dumbbell,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Music,
  Plane,
  Repeat,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Stethoscope,
  Tag,
  Utensils,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export interface BudgetIconOption {
  key: string
  label: string
  icon: LucideIcon
}

export const BUDGET_ICON_OPTIONS: BudgetIconOption[] = [
  { key: 'home', label: 'Vivienda', icon: Home },
  { key: 'food', label: 'Alimentación', icon: Utensils },
  { key: 'cart', label: 'Supermercado', icon: ShoppingCart },
  { key: 'bag', label: 'Compras', icon: ShoppingBag },
  { key: 'repeat', label: 'Recurrentes', icon: Repeat },
  { key: 'heart', label: 'Personal', icon: Heart },
  { key: 'gamepad', label: 'Caprichos', icon: Gamepad2 },
  { key: 'coffee', label: 'Ocio', icon: Coffee },
  { key: 'banknote', label: 'Extraordinarios', icon: Banknote },
  { key: 'car', label: 'Transporte', icon: Car },
  { key: 'zap', label: 'Suministros', icon: Zap },
  { key: 'plane', label: 'Viajes', icon: Plane },
  { key: 'health', label: 'Salud', icon: Stethoscope },
  { key: 'phone', label: 'Tecnología', icon: Smartphone },
  { key: 'gift', label: 'Regalos', icon: Gift },
  { key: 'gym', label: 'Deporte', icon: Dumbbell },
  { key: 'shirt', label: 'Ropa', icon: Shirt },
  { key: 'study', label: 'Formación', icon: GraduationCap },
  { key: 'music', label: 'Cultura', icon: Music },
  { key: 'sparkles', label: 'Otros', icon: Sparkles },
]

const ICON_BY_KEY = new Map<string, BudgetIconOption>(
  BUDGET_ICON_OPTIONS.map((opt) => [opt.key, opt]),
)

const LEGACY_EMOJI_TO_KEY: Record<string, string> = {
  '🏠': 'home',
  '🏡': 'home',
  '🏢': 'home',
  '🍲': 'food',
  '🍽️': 'food',
  '🍽': 'food',
  '🍕': 'food',
  '🍔': 'food',
  '🥗': 'food',
  '🛒': 'cart',
  '🛍️': 'bag',
  '🛍': 'bag',
  '🔁': 'repeat',
  '🔄': 'repeat',
  '❤️': 'heart',
  '❤': 'heart',
  '🩷': 'heart',
  '💕': 'heart',
  '👾': 'gamepad',
  '🎮': 'gamepad',
  '🍺': 'coffee',
  '🍻': 'coffee',
  '☕': 'coffee',
  '🍷': 'coffee',
  '💵': 'banknote',
  '💰': 'banknote',
  '💸': 'banknote',
  '💶': 'banknote',
  '🚗': 'car',
  '⛽': 'car',
  '🚇': 'car',
  '💡': 'zap',
  '⚡': 'zap',
  '✈️': 'plane',
  '✈': 'plane',
  '🏖️': 'plane',
  '🩺': 'health',
  '💊': 'health',
  '🏥': 'health',
  '📱': 'phone',
  '💻': 'phone',
  '🎁': 'gift',
  '🏋️': 'gym',
  '🏋': 'gym',
  '🏃': 'gym',
  '👕': 'shirt',
  '👟': 'shirt',
  '📚': 'study',
  '🎓': 'study',
  '🎵': 'music',
  '🎬': 'music',
  '✨': 'sparkles',
  '⭐': 'sparkles',
}

const NAME_KEYWORD_TO_KEY: Array<{ pattern: RegExp; key: string }> = [
  { pattern: /vivienda|casa|alquiler|hogar|hipoteca/i, key: 'home' },
  { pattern: /aliment|comida|restaurante|cena/i, key: 'food' },
  { pattern: /super|mercado|compra/i, key: 'cart' },
  { pattern: /recurrent|suscrip|fijo|mensual/i, key: 'repeat' },
  { pattern: /capricho|juego|gaming/i, key: 'gamepad' },
  { pattern: /ocio|bar|caf|copa|salida/i, key: 'coffee' },
  { pattern: /extraordinar|imprevist|efectivo/i, key: 'banknote' },
  { pattern: /coche|gasolina|transport|metro|bus|uber/i, key: 'car' },
  { pattern: /luz|agua|gas|internet|suministro|factura/i, key: 'zap' },
  { pattern: /viaje|vuelo|hotel|vacacion/i, key: 'plane' },
  { pattern: /salud|farmacia|medic|dentista/i, key: 'health' },
  { pattern: /movil|móvil|tecnolog|ordenador|app/i, key: 'phone' },
  { pattern: /regalo|cumple/i, key: 'gift' },
  { pattern: /gym|gimnasio|deporte|padel|pádel|futbol|fútbol/i, key: 'gym' },
  { pattern: /ropa|calzado|moda/i, key: 'shirt' },
  { pattern: /curso|estudio|libro|formaci|ingles|inglés/i, key: 'study' },
  { pattern: /musica|música|cine|concierto|cultura/i, key: 'music' },
  { pattern: /pareja|amor|personal|rosi/i, key: 'heart' },
]

const FALLBACK_OPTION: BudgetIconOption = {
  key: 'tag',
  label: 'Categoría',
  icon: Tag,
}

export function resolveBudgetIconKey(rawValue?: string | null, name?: string): string {
  const trimmed = rawValue?.trim() ?? ''
  if (trimmed && ICON_BY_KEY.has(trimmed)) {
    return trimmed
  }
  if (trimmed && LEGACY_EMOJI_TO_KEY[trimmed]) {
    return LEGACY_EMOJI_TO_KEY[trimmed]
  }
  if (name) {
    for (const rule of NAME_KEYWORD_TO_KEY) {
      if (rule.pattern.test(name)) {
        return rule.key
      }
    }
  }
  return 'home'
}

export function resolveBudgetIconOption(
  rawValue?: string | null,
  name?: string,
): BudgetIconOption {
  const trimmed = rawValue?.trim() ?? ''
  if (trimmed && ICON_BY_KEY.has(trimmed)) {
    return ICON_BY_KEY.get(trimmed)!
  }
  if (trimmed && LEGACY_EMOJI_TO_KEY[trimmed]) {
    return ICON_BY_KEY.get(LEGACY_EMOJI_TO_KEY[trimmed]) ?? FALLBACK_OPTION
  }
  if (name) {
    for (const rule of NAME_KEYWORD_TO_KEY) {
      if (rule.pattern.test(name)) {
        return ICON_BY_KEY.get(rule.key) ?? FALLBACK_OPTION
      }
    }
  }
  return FALLBACK_OPTION
}
