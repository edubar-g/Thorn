export interface ConnectionAuthorizationRequest {
  bankName: string
  bankCountry: string
  state: string
  redirectUrl: string
  validUntil: string
  customerType?: string
  extendedHistory?: boolean
  language?: string
}

export interface ConnectionAuthorizationResponse {
  url: string
  authorizationId: string
  customerIdHash: string | null
}

export interface ConnectedAccountResponse {
  id: string
  sessionId: string | null
  bankName: string | null
  bankCountry: string | null
  iban: string | null
  holderName: string | null
  description: string | null
  currency: string | null
  accountType: string | null
  validUntil: string | null
}

export interface ConnectionResponse {
  sessionId: string
  validUntil: string | null
  accounts: ConnectedAccountResponse[]
}
