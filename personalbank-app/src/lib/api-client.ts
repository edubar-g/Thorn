import { Capacitor, CapacitorHttp } from '@capacitor/core'
import { env } from '../config/env'

function extractErrorMessage(status: number, body: string): string {
  if (body) {
    try {
      const parsed = JSON.parse(body) as Record<string, unknown>
      for (const field of ['detail', 'message', 'title']) {
        const value = parsed[field]
        if (typeof value === 'string' && value.trim().length > 0) {
          return value.trim()
        }
      }
    } catch {
      // Non-JSON response body; fall back to raw status + body.
    }
  }
  return `API error ${status}${body ? `: ${body}` : ''}`
}

export class ApiError extends Error {
  status: number
  body: string

  constructor(status: number, body: string) {
    super(extractErrorMessage(status, body))
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

let tokenGetter: () => string | null = () => null
let unauthorizedHandler: (() => void) | null = null

export function configureApiAuth(
  getToken: () => string | null,
  onUnauthorized: () => void,
) {
  tokenGetter = getToken
  unauthorizedHandler = onUnauthorized
}

interface RequestOptions extends RequestInit {
  skipAuth?: boolean
}

function buildPlainHeaders(
  headers?: HeadersInit,
  hasBody?: boolean,
  skipAuth?: boolean,
): Record<string, string> {
  const result: Record<string, string> = {}

  if (headers) {
    const normalized = new Headers(headers)
    normalized.forEach((value, key) => {
      result[key] = value
    })
  }

  if (
    hasBody &&
    !Object.keys(result).some((key) => key.toLowerCase() === 'content-type')
  ) {
    result['Content-Type'] = 'application/json'
  }

  if (!skipAuth) {
    const token = tokenGetter()
    if (token) {
      result['Authorization'] = `Bearer ${token}`
    }
  }

  return result
}

async function nativeApiRequest<T>(
  url: string,
  method: string,
  headers: Record<string, string>,
  body: BodyInit | null | undefined,
  skipAuth: boolean,
): Promise<T> {
  let data: unknown = undefined
  if (typeof body === 'string' && body.length > 0) {
    try {
      data = JSON.parse(body)
    } catch {
      data = body
    }
  } else if (body !== undefined && body !== null) {
    data = body
  }

  const response = await CapacitorHttp.request({
    url,
    method: method.toUpperCase(),
    headers,
    data,
    connectTimeout: 8000,
    readTimeout: 15000,
  })

  if (response.status === 401 && !skipAuth) {
    unauthorizedHandler?.()
  }

  if (response.status < 200 || response.status >= 300) {
    const bodyText =
      typeof response.data === 'string'
        ? response.data
        : response.data
          ? JSON.stringify(response.data)
          : ''
    throw new ApiError(response.status, bodyText)
  }

  if (response.status === 204 || response.data === undefined || response.data === null || response.data === '') {
    return undefined as T
  }

  if (typeof response.data === 'string') {
    return JSON.parse(response.data) as T
  }

  return response.data as T
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { skipAuth = false, headers, ...init } = options
  const url = `${env.apiBaseUrl}${path}`
  const plainHeaders = buildPlainHeaders(headers, Boolean(init.body), skipAuth)

  if (Capacitor.isNativePlatform()) {
    return nativeApiRequest<T>(
      url,
      init.method ?? 'GET',
      plainHeaders,
      init.body,
      skipAuth,
    )
  }

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch(url, {
      ...init,
      headers: plainHeaders,
      signal: init.signal ?? controller.signal,
    })

    if (response.status === 401 && !skipAuth) {
      unauthorizedHandler?.()
    }

    if (!response.ok) {
      const body = await response.text().catch(() => '')
      throw new ApiError(response.status, body)
    }

    if (response.status === 204) {
      return undefined as T
    }

    const text = await response.text()
    return (text ? JSON.parse(text) : undefined) as T
  } finally {
    window.clearTimeout(timeoutId)
  }
}
