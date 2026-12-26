/**
 * Shared storage utilities for Nikparvar teacher tools.
 * API key uses `nikparvar_gemini_api_key` and model uses `nikparvar_gemini_model`.
 * When "shared school computer" mode is enabled, the API key is stored ONLY in
 * sessionStorage and any previously persisted copy in localStorage is removed.
 */

export const API_KEY_STORAGE_KEY = 'nikparvar_gemini_api_key';
export const MODEL_STORAGE_KEY = 'nikparvar_gemini_model';
export const SHARED_MODE_STORAGE_KEY = 'nikparvar_shared_computer';
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

function safeStorage(type: 'local' | 'session'): Storage | null {
  try {
    return type === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function isSharedComputerMode(): boolean {
  const session = safeStorage('session');
  const local = safeStorage('local');
  if (session?.getItem(SHARED_MODE_STORAGE_KEY) === 'true') {
    return true;
  }
  if (local?.getItem(SHARED_MODE_STORAGE_KEY) === 'true') {
    return true;
  }
  return false;
}

export function setSharedComputerMode(enabled: boolean): void {
  const session = safeStorage('session');
  const local = safeStorage('local');

  const currentKey = getApiKey();

  if (enabled) {
    local?.removeItem(SHARED_MODE_STORAGE_KEY);
    local?.removeItem(API_KEY_STORAGE_KEY);
    session?.setItem(SHARED_MODE_STORAGE_KEY, 'true');
    if (currentKey) {
      session?.setItem(API_KEY_STORAGE_KEY, currentKey);
    }
  } else {
    session?.removeItem(SHARED_MODE_STORAGE_KEY);
    local?.removeItem(SHARED_MODE_STORAGE_KEY);
    if (currentKey) {
      local?.setItem(API_KEY_STORAGE_KEY, currentKey);
    }
    session?.removeItem(API_KEY_STORAGE_KEY);
  }
}

export function getApiKey(): string {
  const session = safeStorage('session');
  const local = safeStorage('local');

  const sessionValue = session?.getItem(API_KEY_STORAGE_KEY)?.trim();
  if (sessionValue) {
    return sessionValue;
  }

  const localValue = local?.getItem(API_KEY_STORAGE_KEY)?.trim();
  if (localValue) {
    return localValue;
  }

  return '';
}

export function saveApiKey(apiKey: string, sharedComputer: boolean): void {
  const cleaned = apiKey.trim();
  const session = safeStorage('session');
  const local = safeStorage('local');

  if (sharedComputer) {
    local?.removeItem(API_KEY_STORAGE_KEY);
    local?.removeItem(SHARED_MODE_STORAGE_KEY);
    session?.setItem(SHARED_MODE_STORAGE_KEY, 'true');
    if (cleaned) {
      session?.setItem(API_KEY_STORAGE_KEY, cleaned);
    } else {
      session?.removeItem(API_KEY_STORAGE_KEY);
    }
  } else {
    session?.removeItem(SHARED_MODE_STORAGE_KEY);
    session?.removeItem(API_KEY_STORAGE_KEY);
    local?.removeItem(SHARED_MODE_STORAGE_KEY);
    if (cleaned) {
      local?.setItem(API_KEY_STORAGE_KEY, cleaned);
    } else {
      local?.removeItem(API_KEY_STORAGE_KEY);
    }
  }
}

export function clearApiKey(): void {
  const session = safeStorage('session');
  const local = safeStorage('local');
  session?.removeItem(API_KEY_STORAGE_KEY);
  local?.removeItem(API_KEY_STORAGE_KEY);
}

export function getSelectedModel(): string {
  const local = safeStorage('local');
  const value = local?.getItem(MODEL_STORAGE_KEY)?.trim();
  return value || DEFAULT_GEMINI_MODEL;
}

export function saveSelectedModel(model: string): void {
  const local = safeStorage('local');
  const cleaned = normalizeModelName(model);
  if (cleaned) {
    local?.setItem(MODEL_STORAGE_KEY, cleaned);
  } else {
    local?.removeItem(MODEL_STORAGE_KEY);
  }
}

export function normalizeModelName(model: string): string {
  return model.trim().replace(/^models\//i, '');
}
