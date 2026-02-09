
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Profile {
  id: string
  role: 'admin' | 'viewer'
  created_at: string
}

export interface Wallet {
  id: string
  name: string
  created_by: string
  created_at: string
}

export interface WalletMember {
  wallet_id: string
  user_id: string
  joined_at: string
}

export interface Transaction {
  id: string
  wallet_id: string
  amount: number
  type: 'debit' | 'credit'
  status: 'pending' | 'processed' | 'completed'
  source: string | null
  transaction_date: string
  created_by: string
  created_at: string
  wallets?: Wallet // Joined
}

export interface WalletBalanceView {
  wallet_id: string
  wallet_name: string
  balance: number
}
