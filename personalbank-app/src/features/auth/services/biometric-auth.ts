import { Capacitor } from '@capacitor/core'
import { NativeBiometric } from '@capgo/capacitor-native-biometric'

const PROFILE_STORAGE_KEY = 'personalbank.auth.profile.v1'
const BIOMETRIC_SERVER = 'com.edubarg.personalbank'

export interface RememberedProfile {
  username: string
  pinLength: number
}

export interface BiometricStatus {
  available: boolean
  hasSavedCredentials: boolean
}

export function readRememberedProfile(): RememberedProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<RememberedProfile>
    if (!parsed.username || typeof parsed.username !== 'string') return null
    const length =
      typeof parsed.pinLength === 'number' &&
      parsed.pinLength >= 3 &&
      parsed.pinLength <= 8
        ? parsed.pinLength
        : 4
    return { username: parsed.username, pinLength: length }
  } catch {
    localStorage.removeItem(PROFILE_STORAGE_KEY)
    return null
  }
}

export function saveRememberedProfile(username: string, pin: string): void {
  const numericOnly = /^\d+$/.test(pin)
  const pinLength =
    numericOnly && pin.length >= 3 && pin.length <= 8 ? pin.length : 4
  const profile: RememberedProfile = { username, pinLength }
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
}

export function clearRememberedProfile(): void {
  localStorage.removeItem(PROFILE_STORAGE_KEY)
}

export async function checkBiometricStatus(): Promise<BiometricStatus> {
  if (!Capacitor.isNativePlatform()) {
    return { available: false, hasSavedCredentials: false }
  }
  try {
    const availability = await NativeBiometric.isAvailable({
      useFallback: false,
    })
    if (!availability.isAvailable) {
      return { available: false, hasSavedCredentials: false }
    }
    const saved = await NativeBiometric.isCredentialsSaved({
      server: BIOMETRIC_SERVER,
    })
    return { available: true, hasSavedCredentials: saved.isSaved }
  } catch {
    return { available: false, hasSavedCredentials: false }
  }
}

export async function saveBiometricCredentials(
  username: string,
  password: string,
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try {
    const availability = await NativeBiometric.isAvailable({
      useFallback: false,
    })
    if (!availability.isAvailable) return
    await NativeBiometric.setCredentials({
      server: BIOMETRIC_SERVER,
      username,
      password,
    })
  } catch {
    // Biometric credential storage is best-effort
  }
}

export async function authenticateWithBiometrics(): Promise<{
  username: string
  password: string
} | null> {
  if (!Capacitor.isNativePlatform()) return null
  await NativeBiometric.verifyIdentity({
    title: 'Thorn',
    subtitle: 'Desbloquea con tu huella',
    negativeButtonText: 'Usar PIN',
    maxAttempts: 3,
  })
  const credentials = await NativeBiometric.getCredentials({
    server: BIOMETRIC_SERVER,
  })
  if (!credentials.username || !credentials.password) {
    return null
  }
  return credentials
}

export async function clearBiometricCredentials(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try {
    await NativeBiometric.deleteCredentials({ server: BIOMETRIC_SERVER })
  } catch {
    // Ignore if no credentials were saved
  }
}
