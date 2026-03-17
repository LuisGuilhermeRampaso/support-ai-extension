// ============================================
// SupportAI - Core Types
// ============================================

export type Tone = 'technical' | 'friendly' | 'formal' | 'direct';

export type Plan = 'free' | 'pro';

export type Language = 'pt-BR' | 'en';

export type AppView = 'home' | 'history' | 'settings';

// ============================================
// User & Settings
// ============================================

export interface UserPreferences {
  defaultTone: Tone;
  shortcutKey: string;
  autoCapture: boolean;
  language: Language;
  theme: 'dark' | 'light';
}

export interface UserProfile {
  plan: Plan;
  apiKey?: string;
  monthlyUsage: number;
  monthlyLimit: number;
  monthResetDate: string;
  preferences: UserPreferences;
  createdAt: string;
}

// ============================================
// History
// ============================================

export interface HistoryEntry {
  id: string;
  timestamp: string;
  input: string;
  output: string;
  tone: Tone;
  model: string;
  url: string;
  pageTitle: string;
  tokens: number;
  favorite: boolean;
}

// ============================================
// API & Generation
// ============================================

export interface GenerateRequest {
  input: string;
  tone: Tone;
  context?: string;
}

export interface GenerateResponse {
  output: string;
  model: string;
  tokens: number;
  finishReason: string;
}

export interface StreamChunk {
  delta: string;
  done: boolean;
}

// ============================================
// Chrome Messages
// ============================================

export type MessageType =
  | 'GENERATE_RESPONSE'
  | 'CAPTURE_SELECTION'
  | 'GET_SELECTION'
  | 'CHECK_USAGE'
  | 'GET_HISTORY'
  | 'CLEAR_HISTORY'
  | 'UPDATE_SETTINGS'
  | 'STREAM_CHUNK'
  | 'STREAM_DONE'
  | 'STREAM_ERROR'
  | 'SHOW_CAPTURE_TOAST';

export interface ChromeMessage<T = unknown> {
  type: MessageType;
  payload?: T;
}

// ============================================
// Freemium
// ============================================

export interface UsageInfo {
  used: number;
  limit: number;
  plan: Plan;
  resetsAt: string;
  percentage: number;
}

// ============================================
// Constants
// ============================================

export const FREE_MONTHLY_LIMIT = 20;

export const TONE_LABELS: Record<Tone, { label: string; emoji: string; description: string }> = {
  technical: {
    label: 'Técnico',
    emoji: '🔧',
    description: 'Detalhado e preciso, com termos técnicos',
  },
  friendly: {
    label: 'Amigável',
    emoji: '😊',
    description: 'Leve e acolhedor, com emojis moderados',
  },
  formal: {
    label: 'Formal',
    emoji: '📋',
    description: 'Profissional e institucional',
  },
  direct: {
    label: 'Direto',
    emoji: '⚡',
    description: 'Objetivo e sem rodeios',
  },
};

export const MODELS = {
  free: 'gpt-4o-mini',
  pro: 'gpt-4o',
} as const;
