import { ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Category } from '@/data/categories';
import { withBase } from '@/lib/paths';
import { CategoryIcon } from '@/components/react/CategoryIcon';

interface CategoryCardProps {
  category: Category;
  count?: number;
  /** Compact directory cards are used on discovery and category index pages. */
  variant?: 'default' | 'compact';
}

export function CategoryCard({ category, count, variant = 'default' }: CategoryCardProps) {
  const href = withBase(`/categories/${category.slug}/`);
  const countLabel = typeof count === 'number' ? `${count} ${count === 1 ? 'behaviour' : 'behaviours'}` : null;

  if (variant === 'compact') {
    return (
      <Card className="group h-full bg-card/80 transition-colors hover:border-primary/50">
        <a
          href={href}
          data-category-slug={category.slug}
          data-category-variant="compact"
          className="flex h-full items-start gap-3 rounded-lg p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/60 text-primary">
            <CategoryIcon icon={category.icon} className="size-4" />
          </span>
          <span className="min-w-0 flex-1 space-y-1">
            <span className="flex items-start justify-between gap-2">
              <CardTitle className="text-sm leading-snug sm:text-base">{category.name}</CardTitle>
              <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
            <span className="line-clamp-2 block text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {category.description}
            </span>
            {countLabel && (
              <span className="block pt-0.5 text-xs font-medium text-muted-foreground">{countLabel}</span>
            )}
          </span>
        </a>
      </Card>
    );
  }

  return (
    <Card className="group h-full transition-colors hover:border-primary/50">
      <a
        href={href}
        data-category-slug={category.slug}
        data-category-variant="default"
        className="flex h-full flex-col rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <CardHeader className="gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex size-9 items-center justify-center rounded-md border bg-muted/60 text-primary">
              <CategoryIcon icon={category.icon} className="size-4" />
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
          <CardTitle className="text-base">{category.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">{category.description}</p>
          {countLabel && (
            <p className="mt-3 text-xs font-medium text-muted-foreground">{countLabel}</p>
          )}
        </CardContent>
      </a>
    </Card>
  );
}
