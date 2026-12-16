import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { getPlatformsByGroup, getPlatformName } from '@/data/platforms';
import { cn } from '@/lib/cn';
import {
  OPEN_PLATFORM_SELECTOR_EVENT,
  clearSelectedPlatform,
  setSelectedPlatform,
} from '@/lib/platform-store';
import type { PlatformSelection } from '@/lib/types';
import { usePlatformSelection } from '@/lib/use-platform-selection';

interface PlatformSelectorProps {
  variant?: 'compact' | 'panel';
  listenForOpen?: boolean;
}

function selectionLabel(selection: PlatformSelection | null): string {
  if (!selection) return 'Choose your AI';
  if (selection.kind === 'platform') return getPlatformName(selection.platformId);
  if (selection.kind === 'other') return 'Other AI';
  return 'Not sure yet';
}

function selectionAria(selection: PlatformSelection | null): string {
  if (!selection) return 'No AI platform selected';
  if (selection.kind === 'platform') return getPlatformName(selection.platformId);
  if (selection.kind === 'other') return 'Other AI';
  return 'Not sure yet';
}

export function PlatformSelector({ variant = 'compact', listenForOpen = true }: PlatformSelectorProps) {
  const selection = usePlatformSelection();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!listenForOpen) return;
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_PLATFORM_SELECTOR_EVENT, handler);
    return () => window.removeEventListener(OPEN_PLATFORM_SELECTOR_EVENT, handler);
  }, [listenForOpen]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const normalizedQuery = query.trim().toLowerCase();
  const groups = getPlatformsByGroup()
    .map((group) => ({
      ...group,
      platforms: group.platforms.filter((platform) =>
        [platform.name, platform.provider, group.label].some((value) => value.toLowerCase().includes(normalizedQuery)),
      ),
    }))
    .filter((group) => group.platforms.length > 0);

  const hasCatalogMatches = groups.length > 0;
  const showOtherOptions =
    normalizedQuery === '' ||
    !hasCatalogMatches ||
    ['other', 'not sure', 'unsure'].some((label) => label.includes(normalizedQuery));
  const currentLabel = selectionLabel(selection);

  function choose(next: PlatformSelection) {
    setSelectedPlatform(next);
    setOpen(false);
  }

  function clear() {
    clearSelectedPlatform();
    setOpen(false);
  }

  const trigger =
    variant === 'panel' ? (
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Your AI</p>
          <p className="mt-1 truncate text-sm font-semibold" data-selected-platform={selection?.kind === 'platform' ? selection.platformId : selection?.kind ?? 'none'}>
            {currentLabel}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {selection ? 'Saved in this browser. You can change or clear it at any time.' : 'Optional. Pick your AI for tailored guidance, or keep browsing.'}
          </p>
        </div>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="shrink-0" aria-label={`Choose your AI platform. Current selection: ${selectionAria(selection)}`}>
            {selection ? 'Change AI' : 'Choose your AI'}
            <ChevronDown aria-hidden="true" />
          </Button>
        </DialogTrigger>
      </div>
    ) : (
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="max-w-[10.5rem] gap-1.5 sm:max-w-[13rem]"
          aria-label={`Choose your AI platform. Current selection: ${selectionAria(selection)}`}
        >
          <span className="truncate">{currentLabel}</span>
          <ChevronDown aria-hidden="true" />
        </Button>
      </DialogTrigger>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger}
      <DialogContent
        className="max-w-xl"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          searchRef.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Choose your AI</DialogTitle>
          <DialogDescription>
            Pick the AI app you use. Your choice is saved only in this browser and never blocks browsing, search, or copying prompts.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search platforms by name or provider..."
            aria-label="Search platforms"
            className="pl-9"
          />
        </div>

        {selection && (
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Current: <span className="font-medium text-foreground">{currentLabel}</span>
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={clear}>
              Clear selection
            </Button>
          </div>
        )}

        <div className="max-h-[48vh] space-y-5 overflow-y-auto pr-1" role="group" aria-label="AI platforms">
          {!hasCatalogMatches && (
            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground" role="status">
              No catalog platforms match “{query.trim()}”. You can still pick Other AI or Not sure yet below.
            </p>
          )}

          {groups.map((group) => {
            const headingId = `platform-group-${group.type}`;
            return (
              <section key={group.type} aria-labelledby={headingId} className="space-y-2">
                <h3 id={headingId} className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {group.label}
                </h3>
                <div className="grid gap-1.5">
                  {group.platforms.map((platform) => {
                    const selected = selection?.kind === 'platform' && selection.platformId === platform.id;
                    return (
                      <button
                        key={platform.id}
                        type="button"
                        onClick={() => choose({ kind: 'platform', platformId: platform.id })}
                        aria-pressed={selected}
                        className={cn(
                          'flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          selected && 'border-primary bg-accent',
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{platform.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{platform.provider}</span>
                        </span>
                        {selected && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {showOtherOptions && (
            <section aria-labelledby="platform-group-other" className="space-y-2">
              <h3 id="platform-group-other" className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Not in the catalog
              </h3>
              <div className="grid gap-1.5">
                <button
                  type="button"
                  onClick={() => choose({ kind: 'other' })}
                  aria-pressed={selection?.kind === 'other'}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    selection?.kind === 'other' && 'border-primary bg-accent',
                  )}
                >
                  <span>
                    <span className="block font-medium">Other AI</span>
                    <span className="block text-xs text-muted-foreground">An app that is not in this list. Browsing stays fully available.</span>
                  </span>
                  {selection?.kind === 'other' && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => choose({ kind: 'unsure' })}
                  aria-pressed={selection?.kind === 'unsure'}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    selection?.kind === 'unsure' && 'border-primary bg-accent',
                  )}
                >
                  <span>
                    <span className="block font-medium">Not sure yet</span>
                    <span className="block text-xs text-muted-foreground">Skip platform-specific guidance for now.</span>
                  </span>
                  {selection?.kind === 'unsure' && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
                </button>
              </div>
            </section>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="muted">No account</Badge>
          <Badge variant="muted">Saved locally</Badge>
          <span>Platform guidance is provided only after you choose an app.</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
