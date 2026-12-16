import {
  Car,
  Laptop,
  Plane,
  Smartphone,
  Sofa,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export interface InstallmentIconOption {
  key: string
  label: string
  icon: LucideIcon
}

export const INSTALLMENT_ICON_OPTIONS: InstallmentIconOption[] = [
  { key: 'smartphone', label: 'Móvil', icon: Smartphone },
  { key: 'laptop', label: 'Portátil', icon: Laptop },
  { key: 'car', label: 'Vehículo', icon: Car },
  { key: 'sofa', label: 'Hogar', icon: Sofa },
  { key: 'plane', label: 'Viaje', icon: Plane },
  { key: 'wrench', label: 'Otros', icon: Wrench },
]

const ICON_BY_KEY = new Map<string, InstallmentIconOption>(
  INSTALLMENT_ICON_OPTIONS.map((o) => [o.key, o]),
)

export function resolveInstallmentIconKey(rawValue?: string | null, name?: string): string {
  const trimmed = rawValue?.trim() ?? ''
  if (trimmed && ICON_BY_KEY.has(trimmed)) return trimmed
  if (name) {
    if (/iphone|movil|móvil|pixel|samsung/i.test(name)) return 'smartphone'
    if (/mac|port|laptop|pc|ipad/i.test(name)) return 'laptop'
    if (/coche|moto|seguro/i.test(name)) return 'car'
    if (/sofa|sofá|mueble|casa|hogar|ikea/i.test(name)) return 'sofa'
    if (/viaje|vuelo|hotel/i.test(name)) return 'plane'
  }
  return 'smartphone'
}

export function resolveInstallmentIcon(rawValue?: string | null, name?: string): LucideIcon {
  const key = resolveInstallmentIconKey(rawValue, name)
  return ICON_BY_KEY.get(key)?.icon ?? Smartphone
}
