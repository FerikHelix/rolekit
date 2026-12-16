// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PLATFORM_STORAGE_KEY,
  clearSelectedPlatform,
  getSelectedPlatform,
  parseStoredSelection,
  setSelectedPlatform,
  subscribePlatform,
} from '@/lib/platform-store';

describe('platform store', () => {
  beforeEach(() => {
    localStorage.clear();
    clearSelectedPlatform();
    vi.restoreAllMocks();
  });

  it('starts with no selection', () => {
    expect(getSelectedPlatform()).toBeNull();
  });

  it('persists a catalog platform selection and restores it', () => {
    setSelectedPlatform({ kind: 'platform', platformId: 'claude' });
    expect(JSON.parse(localStorage.getItem(PLATFORM_STORAGE_KEY) ?? 'null')).toEqual({
      kind: 'platform',
      platformId: 'claude',
    });
    expect(getSelectedPlatform()).toEqual({ kind: 'platform', platformId: 'claude' });
  });

  it('persists other and unsure options', () => {
    setSelectedPlatform({ kind: 'other' });
    expect(getSelectedPlatform()).toEqual({ kind: 'other' });
    setSelectedPlatform({ kind: 'unsure' });
    expect(getSelectedPlatform()).toEqual({ kind: 'unsure' });
  });

  it('notifies subscribers on set, change, and clear', () => {
    const listener = vi.fn();
    const unsubscribe = subscribePlatform(listener);

    setSelectedPlatform({ kind: 'platform', platformId: 'cursor' });
    expect(listener).toHaveBeenCalledTimes(1);

    setSelectedPlatform({ kind: 'platform', platformId: 'opencode' });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(getSelectedPlatform()).toEqual({ kind: 'platform', platformId: 'opencode' });

    clearSelectedPlatform();
    expect(listener).toHaveBeenCalledTimes(3);
    expect(getSelectedPlatform()).toBeNull();
    expect(localStorage.getItem(PLATFORM_STORAGE_KEY)).toBeNull();

    unsubscribe();
    setSelectedPlatform({ kind: 'other' });
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it('clears the selection with an explicit clear action', () => {
    setSelectedPlatform({ kind: 'unsure' });
    clearSelectedPlatform();
    expect(getSelectedPlatform()).toBeNull();
    expect(localStorage.getItem(PLATFORM_STORAGE_KEY)).toBeNull();
  });

  it('falls back to no selection for corrupted stored values', () => {
    expect(parseStoredSelection('not-json')).toBeNull();
    expect(parseStoredSelection('{"kind":"platform","platformId":"ollama"}')).toBeNull();
    expect(parseStoredSelection('{"kind":"platform"}')).toBeNull();
    expect(parseStoredSelection('{"kind":"mystery"}')).toBeNull();
    expect(parseStoredSelection('null')).toBeNull();

    localStorage.setItem(PLATFORM_STORAGE_KEY, '{broken');
    expect(getSelectedPlatform()).toBeNull();
  });

  it('ignores invalid platform ids when writing', () => {
    setSelectedPlatform({ kind: 'platform', platformId: 'ollama' });
    expect(getSelectedPlatform()).toBeNull();
    expect(localStorage.getItem(PLATFORM_STORAGE_KEY)).toBeNull();
  });

  it('returns a stable snapshot while the stored value has not changed', () => {
    setSelectedPlatform({ kind: 'platform', platformId: 'jan' });
    const first = getSelectedPlatform();
    const second = getSelectedPlatform();
    expect(first).toBe(second);
  });

  it('survives unavailable localStorage', () => {
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(getSelectedPlatform()).toBeNull();
    expect(() => setSelectedPlatform({ kind: 'other' })).not.toThrow();
    expect(() => clearSelectedPlatform()).not.toThrow();
    getItemSpy.mockRestore();
    setItemSpy.mockRestore();
  });
});
