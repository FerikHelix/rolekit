import { ArrowRight, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { resolveCompatibility } from '@/lib/compatibility';
import type { BehaviourIndexItem } from '@/lib/content';
import type { PlatformSelection } from '@/lib/types';

interface BehaviourCardProps {
  behaviour: BehaviourIndexItem;
  /**
   * When provided (including null), the card renders the compatibility state
   * directly from this selection (used inside hydrated React islands).
   * When omitted, the card renders a placeholder badge that the global
   * browser script updates from the local platform store.
   */
  selectedPlatform?: PlatformSelection | null;
  /** Compact cards are used in supporting discovery sections. */
  variant?: 'default' | 'compact';
}

function difficultyLabel(difficulty: string): string {
  return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
}

export function BehaviourCard({ behaviour, selectedPlatform, variant = 'default' }: BehaviourCardProps) {
  const isHydratedCompat = selectedPlatform !== undefined;
  const compatibility = isHydratedCompat ? resolveCompatibility(behaviour, selectedPlatform) : null;
  const platformSummary = behaviour.universal
    ? 'Works with any AI'
    : behaviour.supportedPlatformNames.join(', ');
  const visibleTags = behaviour.tags.slice(0, 4);
  const hiddenTagCount = behaviour.tags.length - visibleTags.length;

  const compatibilityVariant =
    compatibility?.state === 'compatible'
      ? 'success'
      : compatibility?.state === 'not-compatible'
        ? 'warning'
        : 'muted';

  const compatibilityBadge =
    isHydratedCompat && compatibility && compatibility.state !== 'no-selection' ? (
      <Badge variant={compatibilityVariant} className="w-fit" data-compat-state={compatibility.state}>
        {compatibility.label}
      </Badge>
    ) : null;

  const staticCompatBadge = !isHydratedCompat ? (
    <Badge
      variant="outline"
      className="hidden w-fit"
      data-compat-badge
      data-universal={behaviour.universal ? 'true' : 'false'}
      data-platform-ids={behaviour.supportedPlatformIds.join(',')}
    />
  ) : null;

  if (variant === 'compact') {
    return (
      <Card className="h-full bg-card/80 transition-colors hover:border-primary/50">
        <a
          href={behaviour.href}
          data-behaviour-slug={behaviour.slug}
          data-card-variant="compact"
          className="group flex h-full flex-col gap-3 rounded-lg p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary">{behaviour.categoryName}</Badge>
                {behaviour.featured && (
                  <Badge variant="default" className="gap-1">
                    <Sparkles className="size-3" aria-hidden="true" />
                    Featured
                  </Badge>
                )}
              </div>
              <CardTitle className="text-sm leading-snug sm:text-base">{behaviour.title}</CardTitle>
            </div>
            <ArrowRight
              className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">{behaviour.description}</p>

          {behaviour.tags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
              {visibleTags.map((tag) => (
                <li key={tag}>
                  <Badge variant="muted">#{tag}</Badge>
                </li>
              ))}
              {hiddenTagCount > 0 && (
                <li>
                  <Badge variant="muted">+{hiddenTagCount}</Badge>
                </li>
              )}
            </ul>
          )}

          <dl className="mt-auto space-y-1 text-xs text-muted-foreground">
            <div className="flex gap-1.5">
              <dt className="font-medium text-foreground">Platforms:</dt>
              <dd>{platformSummary}</dd>
            </div>
            {(behaviour.difficulty || behaviour.audience) && (
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {behaviour.difficulty && (
                  <div className="flex gap-1.5">
                    <dt className="font-medium text-foreground">Level:</dt>
                    <dd>{difficultyLabel(behaviour.difficulty)}</dd>
                  </div>
                )}
                {behaviour.audience && (
                  <div className="flex gap-1.5">
                    <dt className="font-medium text-foreground">For:</dt>
                    <dd>{behaviour.audience}</dd>
                  </div>
                )}
              </div>
            )}
          </dl>

          {compatibilityBadge}
          {staticCompatBadge}
        </a>
      </Card>
    );
  }

  return (
    <Card className="h-full transition-colors hover:border-primary/50">
      <a
        href={behaviour.href}
        data-behaviour-slug={behaviour.slug}
        data-card-variant="default"
        className="flex h-full flex-col rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <CardHeader className="gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary">{behaviour.categoryName}</Badge>
            {behaviour.featured && (
              <Badge variant="default" className="gap-1">
                <Sparkles className="size-3" aria-hidden="true" />
                Featured
              </Badge>
            )}
          </div>
          <CardTitle className="text-base sm:text-lg">{behaviour.title}</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-3">
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{behaviour.description}</p>

          {behaviour.tags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
              {visibleTags.map((tag) => (
                <li key={tag}>
                  <Badge variant="muted">#{tag}</Badge>
                </li>
              ))}
              {hiddenTagCount > 0 && (
                <li>
                  <Badge variant="muted">+{hiddenTagCount}</Badge>
                </li>
              )}
            </ul>
          )}

          <dl className="mt-auto space-y-1 text-xs text-muted-foreground">
            <div className="flex gap-1.5">
              <dt className="font-medium text-foreground">Platforms:</dt>
              <dd>{platformSummary}</dd>
            </div>
            {(behaviour.difficulty || behaviour.audience) && (
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {behaviour.difficulty && (
                  <div className="flex gap-1.5">
                    <dt className="font-medium text-foreground">Level:</dt>
                    <dd>{difficultyLabel(behaviour.difficulty)}</dd>
                  </div>
                )}
                {behaviour.audience && (
                  <div className="flex gap-1.5">
                    <dt className="font-medium text-foreground">For:</dt>
                    <dd>{behaviour.audience}</dd>
                  </div>
                )}
              </div>
            )}
          </dl>

          {compatibilityBadge}
          {staticCompatBadge}
        </CardContent>

        <CardFooter className="mt-auto justify-between border-t pt-4 text-xs font-medium text-muted-foreground">
          <span className="text-muted-foreground">Updated {behaviour.addedAt}</span>
          <span className="inline-flex items-center gap-1 text-primary">
            View behaviour
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
        </CardFooter>
      </a>
    </Card>
  );
}
