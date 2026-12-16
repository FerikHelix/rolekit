import { ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Category } from '@/data/categories';
import { withBase } from '@/lib/paths';
import { CategoryIcon } from '@/components/react/CategoryIcon';

interface CategoryCardProps {
  category: Category;
  count?: number;
}

export function CategoryCard({ category, count }: CategoryCardProps) {
  const href = withBase(`/categories/${category.slug}/`);
  return (
    <Card className="group h-full transition-colors hover:border-primary/50">
      <a
        href={href}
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
          {typeof count === 'number' && (
            <p className="mt-3 text-xs font-medium text-muted-foreground">
              {count} {count === 1 ? 'behaviour' : 'behaviours'}
            </p>
          )}
        </CardContent>
      </a>
    </Card>
  );
}
