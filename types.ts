
export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
  FOUNDER = 'FOUNDER'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  ESCROW = 'ESCROW',
  PAID = 'PAID'
}

export enum TransactionType {
  MINING = 'MINING',
  DEPOSIT = 'DEPOSIT',
  P2P_BUY = 'P2P_BUY',
  P2P_SELL = 'P2P_SELL',
  REVENUE_COLLECTION = 'REVENUE_COLLECTION',
  TREASURY_LIQUIDATION = 'TREASURY_LIQUIDATION',
  SYSTEM_LOG = 'SYSTEM_LOG'
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  content?: string; 
  type: 'WELCOME' | 'SYSTEM' | 'P2P' | 'BONUS';
  read: boolean;
  timestamp: string;
}

export enum SupportTicketStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  PENDING = 'PENDING'
}

export interface SystemSettings {
  gcn_to_rwf_rate: number;
  daily_mining_limit: number;
  withdrawal_minimum: number;
  founder_commission: number; 
  user_tax_percent: number;   
  p2p_fee_percent: number;    
  global_tax_enabled: boolean;
}

export interface FounderFund {
  total_collected_gcn: number;
  total_collected_rwf: number;
  last_distribution_date?: string;
}

export interface SupportTicket {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  timestamp: string;
  reply?: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  referral_code: string;
  role: Role;
  language: 'rw' | 'en';
  balance_gcn: number;
  balance_rwf: number;
  mining_level: number;
  referral_count: number;
  last_mining_start?: string;
  last_mining_notified?: string; // Track notification for the current mining cycle
  tax_enabled: boolean;
  unread_notifications?: number;
  profile_image?: string;
  is_online?: boolean;
  cooldown_until?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount_gcn: number;
  amount_rwf: number;
  status: TransactionStatus;
  timestamp: string;
  description: string;
  proof_image?: string;
  other_party_name?: string;
  payment_method?: string;
}

export interface P2PMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  text: string;
  timestamp: string;
}

export interface P2PBuyOrder {
  id: string;
  buyer_id: string;
  buyer_name: string;
  amount_gcn: number;
  price_per_gcn: number;
  payment_method: 'MTN' | 'AIRTEL' | 'BANK';
  status: 'OPEN' | 'MATCHED' | 'PAID' | 'COMPLETED';
  timestamp: string;
}

export interface P2POffer {
  id: string;
  seller_id: string;
  seller_name: string;
  seller_phone: string;
  amount_gcn: number;
  min_amount_gcn: number; 
  price_per_gcn: number;
  payment_method: 'MTN' | 'AIRTEL' | 'BANK';
  status: 'OPEN' | 'REQUESTED' | 'ESCROW' | 'PAID' | 'COMPLETED' | 'CANCELLED';
  buyer_id?: string;
  buyer_name?: string;
  buyer_payment_method?: 'MTN' | 'AIRTEL' | 'BANK';
  requested_amount_gcn?: number; 
  proof_image?: string;
  proof_text?: string;
  messages: P2PMessage[];
  expires_at?: string;
  security_token?: string;
}

export type Language = 'rw' | 'en';

export interface TranslationSet {
  welcome: string;
  description: string;
  login: string;
  register: string;
  dashboard: string;
  wallet: string;
  mining: string;
  p2p: string;
  withdraw: string;
  profile: string;
  support: string;
  start_mining: string;
  mining_active: string;
  balance: string;
  history: string;
  motto: string;
}
