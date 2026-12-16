import { PLATFORM_ID_SET } from '@/data/platforms';
import type { PlatformSelection } from '@/lib/types';

export const PLATFORM_STORAGE_KEY = 'rolekit:platform';
export const PLATFORM_CHANGE_EVENT = 'rolekit:platform-change';
export const OPEN_PLATFORM_SELECTOR_EVENT = 'rolekit:open-platform-selector';

const listeners = new Set<() => void>();

let hasCachedSnapshot = false;
let cachedRaw: string | null = null;
let cachedSelection: PlatformSelection | null = null;

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Parse a persisted value defensively; anything malformed falls back to no selection. */
export function parseStoredSelection(raw: string | null): PlatformSelection | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const record = value as Record<string, unknown>;
    if (record.kind === 'other' || record.kind === 'unsure') {
      return { kind: record.kind };
    }
    if (record.kind === 'platform' && typeof record.platformId === 'string' && PLATFORM_ID_SET.has(record.platformId)) {
      return { kind: 'platform', platformId: record.platformId };
    }
    return null;
  } catch {
    return null;
  }
}

export function serializeSelection(selection: PlatformSelection): string {
  return JSON.stringify(selection);
}

export function isValidSelection(selection: PlatformSelection): boolean {
  if (selection.kind === 'other' || selection.kind === 'unsure') return true;
  return selection.kind === 'platform' && PLATFORM_ID_SET.has(selection.platformId);
}

function readRaw(): string | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    return storage.getItem(PLATFORM_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Read the active selection. Returns a referentially stable snapshot while the
 * persisted value is unchanged, which keeps React's useSyncExternalStore happy.
 */
export function getSelectedPlatform(): PlatformSelection | null {
  const raw = readRaw();
  if (hasCachedSnapshot && raw === cachedRaw) return cachedSelection;
  cachedRaw = raw;
  cachedSelection = parseStoredSelection(raw);
  hasCachedSnapshot = true;
  return cachedSelection;
}

export function getServerSelectedPlatform(): PlatformSelection | null {
  return null;
}

function emitChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLATFORM_CHANGE_EVENT, { detail: getSelectedPlatform() }));
  } else {
    for (const listener of listeners) listener();
  }
}

export function setSelectedPlatform(selection: PlatformSelection): void {
  const storage = getStorage();
  const normalized = isValidSelection(selection) ? selection : null;
  if (storage) {
    try {
      if (normalized) storage.setItem(PLATFORM_STORAGE_KEY, serializeSelection(normalized));
      else storage.removeItem(PLATFORM_STORAGE_KEY);
    } catch {
      // Storage can be unavailable (private mode/quota); keep the UI usable without persistence.
    }
  }
  cachedRaw = normalized ? serializeSelection(normalized) : null;
  cachedSelection = normalized;
  hasCachedSnapshot = true;
  emitChange();
}

export function clearSelectedPlatform(): void {
  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(PLATFORM_STORAGE_KEY);
    } catch {
      // Ignore unavailable storage; the in-memory cache is still cleared.
    }
  }
  cachedRaw = null;
  cachedSelection = null;
  hasCachedSnapshot = true;
  emitChange();
}

export function subscribePlatform(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleCustomChange = () => listener();
  const handleStorage = (event: StorageEvent) => {
    if (event.key === PLATFORM_STORAGE_KEY || event.key === null) listener();
  };

  window.addEventListener(PLATFORM_CHANGE_EVENT, handleCustomChange);
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener(PLATFORM_CHANGE_EVENT, handleCustomChange);
    window.removeEventListener('storage', handleStorage);
  };
}

export function requestOpenPlatformSelector(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_PLATFORM_SELECTOR_EVENT));
}
