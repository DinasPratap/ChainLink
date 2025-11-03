export interface ContractAnalysis {
  address: string
  verified: boolean
  risk_flags: string[]
  risk_level: 'Low' | 'Medium' | 'High'
  summary: string
  ai_reason?: string
  ai_recommendation?: string
}

export interface WalletState {
  address: string | null
  isConnected: boolean
  isProtected: boolean
}
