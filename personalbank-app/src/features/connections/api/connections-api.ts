import { apiRequest } from '../../../lib/api-client'
import type {
  ConnectionAuthorizationRequest,
  ConnectionAuthorizationResponse,
  ConnectionResponse,
} from '../types/connection.types'

export const OAUTH_STATE_STORAGE_KEY = 'personalbank.enablebanking.state'

export function startConnectionAuthorizationRequest(
  payload: ConnectionAuthorizationRequest,
): Promise<ConnectionAuthorizationResponse> {
  return apiRequest<ConnectionAuthorizationResponse>(
    '/api/connections/authorization',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}

export function connectBankRequest(code: string): Promise<ConnectionResponse> {
  return apiRequest<ConnectionResponse>('/api/connections', {
    method: 'POST',
    body: JSON.stringify({ code }),
  })
}
