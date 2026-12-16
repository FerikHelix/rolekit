import { useSyncExternalStore } from 'react';
import { getSelectedPlatform, getServerSelectedPlatform, subscribePlatform } from '@/lib/platform-store';

export function usePlatformSelection() {
  return useSyncExternalStore(subscribePlatform, getSelectedPlatform, getServerSelectedPlatform);
}
