import type { UserProfile, HistoryEntry } from './types';

const STORAGE_KEYS = {
  PROFILE: 'supportai_profile',
  HISTORY: 'supportai_history',
} as const;

const DEFAULT_PROFILE: UserProfile = {
  plan: 'free',
  monthlyUsage: 0,
  monthlyLimit: 20,
  monthResetDate: getNextResetDate(),
  preferences: {
    defaultTone: 'friendly',
    shortcutKey: 'Ctrl+Shift+S',
    autoCapture: false,
    language: 'pt-BR',
    theme: 'dark',
  },
  createdAt: new Date().toISOString(),
};

function getNextResetDate(): string {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return nextMonth.toISOString();
}

// ============================================
// Profile
// ============================================

export async function getProfile(): Promise<UserProfile> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.PROFILE);
  return result[STORAGE_KEYS.PROFILE] || { ...DEFAULT_PROFILE };
}

export async function updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
  const current = await getProfile();
  const updated = { ...current, ...updates };
  await chrome.storage.local.set({ [STORAGE_KEYS.PROFILE]: updated });
  return updated;
}

export async function setApiKey(key: string): Promise<void> {
  await updateProfile({ apiKey: key, plan: 'pro' });
}

export async function clearApiKey(): Promise<void> {
  const profile = await getProfile();
  delete profile.apiKey;
  profile.plan = 'free';
  await chrome.storage.local.set({ [STORAGE_KEYS.PROFILE]: profile });
}

// ============================================
// Usage Tracking
// ============================================

export async function incrementUsage(): Promise<number> {
  const profile = await getProfile();

  // Check if we need to reset the monthly counter
  if (new Date() >= new Date(profile.monthResetDate)) {
    profile.monthlyUsage = 0;
    profile.monthResetDate = getNextResetDate();
  }

  profile.monthlyUsage += 1;
  await chrome.storage.local.set({ [STORAGE_KEYS.PROFILE]: profile });
  return profile.monthlyUsage;
}

export async function canUse(): Promise<boolean> {
  const profile = await getProfile();

  // Pro users always can use
  if (profile.plan === 'pro' && profile.apiKey) return true;

  // Check reset
  if (new Date() >= new Date(profile.monthResetDate)) {
    return true; // Will be reset on next increment
  }

  return profile.monthlyUsage < profile.monthlyLimit;
}

export async function getUsageInfo() {
  const profile = await getProfile();

  // Auto-reset if needed
  if (new Date() >= new Date(profile.monthResetDate)) {
    profile.monthlyUsage = 0;
    profile.monthResetDate = getNextResetDate();
    await chrome.storage.local.set({ [STORAGE_KEYS.PROFILE]: profile });
  }

  return {
    used: profile.monthlyUsage,
    limit: profile.plan === 'pro' ? Infinity : profile.monthlyLimit,
    plan: profile.plan,
    resetsAt: profile.monthResetDate,
    percentage:
      profile.plan === 'pro' ? 0 : (profile.monthlyUsage / profile.monthlyLimit) * 100,
  };
}

// ============================================
// History
// ============================================

const MAX_HISTORY = 50;

export async function getHistory(): Promise<HistoryEntry[]> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.HISTORY);
  return result[STORAGE_KEYS.HISTORY] || [];
}

export async function addToHistory(entry: HistoryEntry): Promise<void> {
  const history = await getHistory();
  history.unshift(entry); // Add to beginning

  // Keep only last MAX_HISTORY entries
  if (history.length > MAX_HISTORY) {
    history.splice(MAX_HISTORY);
  }

  await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: history });
}

export async function removeFromHistory(id: string): Promise<void> {
  const history = await getHistory();
  const filtered = history.filter((entry) => entry.id !== id);
  await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: filtered });
}

export async function toggleFavorite(id: string): Promise<void> {
  const history = await getHistory();
  const entry = history.find((e) => e.id === id);
  if (entry) {
    entry.favorite = !entry.favorite;
    await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: history });
  }
}

export async function clearHistory(): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: [] });
}

export async function searchHistory(query: string): Promise<HistoryEntry[]> {
  const history = await getHistory();
  const lower = query.toLowerCase();
  return history.filter(
    (entry) =>
      entry.input.toLowerCase().includes(lower) ||
      entry.output.toLowerCase().includes(lower)
  );
}
