import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CATEGORIES } from '@/data/categories';
import { getPlatformName } from '@/data/platforms';
import { CompatibilityFilterToggle } from '@/components/react/CompatibilityFilterToggle';
import { BehaviourCard } from '@/components/react/BehaviourCard';
import type { BehaviourIndexItem } from '@/lib/content';
import { DEFAULT_FILTER_STATE, filterBehaviours, isFilterActive } from '@/lib/filter';
import { usePlatformSelection } from '@/lib/use-platform-selection';

interface ExplorerProps {
  behaviours: BehaviourIndexItem[];
}

export function Explorer({ behaviours }: ExplorerProps) {
  const selection = usePlatformSelection();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [onlyCompatible, setOnlyCompatible] = useState(false);

  // Support links such as /?q=trading#explore from behaviour tag links.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get('q');
    if (initialQuery) setQuery(initialQuery);
    const initialCategory = params.get('category');
    if (initialCategory && CATEGORIES.some((item) => item.slug === initialCategory)) {
      setCategory(initialCategory);
    }
  }, []);

  const selectedPlatformId = selection?.kind === 'platform' ? selection.platformId : null;
  const selectedPlatformName = selectedPlatformId ? getPlatformName(selectedPlatformId) : null;
  const effectiveOnlyCompatible = onlyCompatible && Boolean(selectedPlatformId);

  const state = useMemo(
    () => ({ query, category, onlyCompatible: effectiveOnlyCompatible }),
    [query, category, effectiveOnlyCompatible],
  );
  const results = useMemo(() => filterBehaviours(behaviours, state, selectedPlatformId), [behaviours, state, selectedPlatformId]);
  const active = isFilterActive(state);

  function resetFilters() {
    setQuery(DEFAULT_FILTER_STATE.query);
    setCategory(DEFAULT_FILTER_STATE.category);
    setOnlyCompatible(false);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-lg border bg-card p-4">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_14rem]">
          <div>
            <label htmlFor="behaviour-search" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Search behaviours
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="behaviour-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, description, tag, or category..."
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="category-filter" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Category
            </label>
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <select
                id="category-filter"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 pl-9 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">All categories</option>
                {CATEGORIES.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <CompatibilityFilterToggle
            checked={effectiveOnlyCompatible}
            disabled={!selectedPlatformId}
            platformName={selectedPlatformName}
            selectionKind={selection?.kind ?? null}
            onChange={setOnlyCompatible}
          />
          <div className="flex items-center gap-3">
            <p className="text-xs text-muted-foreground" aria-live="polite">
              Showing {results.length} of {behaviours.length} {behaviours.length === 1 ? 'behaviour' : 'behaviours'}
            </p>
            {active && (
              <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      {results.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((behaviour) => (
            <BehaviourCard key={behaviour.slug} behaviour={behaviour} selectedPlatform={selection} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed p-8 text-center" role="status">
          <h3 className="text-base font-semibold">No behaviours match your filters</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Try a different search term, choose another category, or clear the filters to see the full library again.
          </p>
          <Button type="button" variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
            <RotateCcw aria-hidden="true" />
            Clear search and filters
          </Button>
        </div>
      )}
    </div>
  );
}
