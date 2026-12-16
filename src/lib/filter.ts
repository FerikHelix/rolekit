import type { BehaviourIndexItem } from '@/lib/content';
import { isCompatibleWithPlatform } from '@/lib/compatibility';

export interface BehaviourFilterState {
  query: string;
  category: string;
  onlyCompatible: boolean;
}

export const DEFAULT_FILTER_STATE: BehaviourFilterState = {
  query: '',
  category: 'all',
  onlyCompatible: false,
};

function matchesQuery(behaviour: BehaviourIndexItem, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  const haystack = [
    behaviour.title,
    behaviour.description,
    behaviour.categoryName,
    behaviour.categorySlug,
    ...behaviour.tags,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(normalized);
}

/**
 * Filter behaviours by search query, category, and optional platform compatibility.
 * Search and category filters combine with AND; platform compatibility uses the selected catalog platform id.
 */
export function filterBehaviours(
  behaviours: readonly BehaviourIndexItem[],
  state: BehaviourFilterState,
  selectedPlatformId?: string | null,
): BehaviourIndexItem[] {
  return behaviours.filter((behaviour) => {
    if (state.category !== 'all' && behaviour.categorySlug !== state.category) return false;
    if (!matchesQuery(behaviour, state.query)) return false;
    if (state.onlyCompatible && selectedPlatformId && !isCompatibleWithPlatform(behaviour, selectedPlatformId)) {
      return false;
    }
    return true;
  });
}

export function isFilterActive(state: BehaviourFilterState): boolean {
  return state.query.trim().length > 0 || state.category !== 'all' || state.onlyCompatible;
}
