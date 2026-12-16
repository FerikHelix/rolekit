import { getPlatformName } from '@/data/platforms';
import type { PlatformSelection } from '@/lib/types';

export type CompatibilityState = 'compatible' | 'not-compatible' | 'non-catalog' | 'no-selection';

export interface CompatibilityInfo {
  state: CompatibilityState;
  label: string;
}

export type CompatibilitySubject = {
  universal: boolean;
  supportedPlatformIds: string[];
};

/** Resolve how a behaviour relates to the currently selected platform. */
export function resolveCompatibility(
  behaviour: CompatibilitySubject,
  selection: PlatformSelection | null | undefined,
): CompatibilityInfo {
  if (!selection) {
    return { state: 'no-selection', label: '' };
  }
  if (selection.kind === 'other') {
    return { state: 'non-catalog', label: 'Compatibility not checked for Other AI' };
  }
  if (selection.kind === 'unsure') {
    return { state: 'non-catalog', label: 'Choose a specific AI to check compatibility' };
  }

  const platformName = getPlatformName(selection.platformId);
  if (behaviour.universal || behaviour.supportedPlatformIds.includes(selection.platformId)) {
    return { state: 'compatible', label: `Compatible with ${platformName}` };
  }
  return { state: 'not-compatible', label: `Not listed for ${platformName}` };
}

/** Whether a behaviour should remain visible when "compatible with selected platform" is enabled. */
export function isCompatibleWithPlatform(
  behaviour: CompatibilitySubject,
  platformId: string | null | undefined,
): boolean {
  if (!platformId) return true;
  return behaviour.universal || behaviour.supportedPlatformIds.includes(platformId);
}
