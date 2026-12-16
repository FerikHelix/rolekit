import { Badge } from '@/components/ui/badge';
import { CopyButton } from '@/components/react/CopyButton';
import { getPlatformName } from '@/data/platforms';
import { resolveActivePrompt } from '@/lib/content';
import type { PromptVariation } from '@/lib/schema';
import { usePlatformSelection } from '@/lib/use-platform-selection';

interface PromptPanelProps {
  universalPrompt: string;
  variations: PromptVariation[];
}

export function PromptPanel({ universalPrompt, variations }: PromptPanelProps) {
  const selection = usePlatformSelection();
  const active = resolveActivePrompt({ prompt: universalPrompt, variations }, selection);
  const variationPlatformName = active.variationPlatformId ? getPlatformName(active.variationPlatformId) : null;
  const isVariation = active.kind === 'variation';

  return (
    <section aria-labelledby="prompt-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="prompt-heading" className="text-lg font-semibold tracking-tight">
          Prompt preview
        </h2>
        <Badge variant={isVariation ? 'default' : 'secondary'}>
          {isVariation ? `Platform-specific${variationPlatformName ? `: ${variationPlatformName}` : ''}` : 'Universal prompt'}
        </Badge>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        This is the exact text the copy button copies. It switches to a platform-specific version only when the AI you selected has one for this behaviour.
      </p>

      <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b bg-muted/40 px-4 py-3">
          <div className="min-w-0 space-y-0.5 text-xs">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Active prompt</p>
            <p className="font-medium text-foreground">
              {isVariation ? active.label : 'Universal prompt'}
              {isVariation && variationPlatformName ? ` · ${variationPlatformName}` : ''}
            </p>
            <p className="text-muted-foreground">Readable Markdown · selectable</p>
          </div>
          <CopyButton
            text={active.text}
            promptLabel={active.label}
            isVariation={isVariation}
            platformName={variationPlatformName}
          />
        </div>
        <pre
          tabIndex={0}
          aria-label="Prompt text"
          data-prompt-preview
          data-prompt-kind={active.kind}
          className="max-h-[30rem] overflow-auto bg-background/40 p-4 font-sans text-sm leading-relaxed break-words whitespace-pre-wrap select-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
        >
          {active.text}
        </pre>
      </div>
    </section>
  );
}
