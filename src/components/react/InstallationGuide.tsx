import { ExternalLink, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPlatformById } from '@/data/platforms';
import { requestOpenPlatformSelector } from '@/lib/platform-store';
import { INSTRUCTION_METHOD_LABELS, VERIFICATION_STATUS_LABELS, type Platform } from '@/lib/types';
import { usePlatformSelection } from '@/lib/use-platform-selection';

interface InstallationGuideProps {
  installationNotes?: string;
}

function GenericManualSteps() {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">Generic manual steps</h3>
      <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
        <li>Copy the behaviour prompt using the copy button above.</li>
        <li>Open your AI app and find where it accepts instructions for a chat, project, assistant, or profile. Check its official documentation for the exact location.</li>
        <li>Paste or configure the prompt manually in that place, or paste it as your first message in a new conversation.</li>
        <li>Review the response and adjust the prompt yourself if the behaviour needs refinement.</li>
      </ol>
      <p className="text-xs leading-relaxed text-muted-foreground">
        RoleKit does not change a chatbot's system prompt or settings automatically. You stay in control of pasting or configuring the prompt.
      </p>
    </div>
  );
}

function SelectedPlatformGuidance({ platform }: { platform: Platform }) {
  const isUnverified = platform.verificationStatus !== 'verified' || platform.instructionMethods.includes('unknown');

  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <div className="space-y-4 rounded-lg border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">{platform.name}</h3>
            <p className="text-xs text-muted-foreground">
              {platform.provider} · {platform.group}
            </p>
          </div>
          <Badge variant={platform.verificationStatus === 'verified' ? 'success' : 'warning'}>
            {VERIFICATION_STATUS_LABELS[platform.verificationStatus]}
          </Badge>
        </div>

        {isUnverified && (
          <div role="note" className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <p className="font-medium">Platform-specific steps are not documented yet</p>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              RoleKit has not verified how {platform.name} handles custom instructions or configuration against official
              documentation, so no platform-specific steps are invented here. The generic manual guidance below works as a
              starting point.
            </p>
          </div>
        )}

        <dl className="space-y-1.5 text-sm">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <dt className="text-muted-foreground">Instruction methods:</dt>
            <dd className="flex flex-wrap gap-1.5">
              {platform.instructionMethods.map((method) => (
                <Badge key={method} variant="outline">
                  {INSTRUCTION_METHOD_LABELS[method]}
                </Badge>
              ))}
            </dd>
          </div>
        </dl>

        <p className="text-sm leading-relaxed text-muted-foreground">{platform.installationGuidance}</p>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={platform.documentationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Official documentation for {platform.name}
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
          <Button type="button" variant="outline" size="sm" onClick={requestOpenPlatformSelector}>
            Change AI
          </Button>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-5">
        <GenericManualSteps />
      </div>
    </div>
  );
}

export function InstallationGuide({ installationNotes }: InstallationGuideProps) {
  const selection = usePlatformSelection();
  const platform = selection?.kind === 'platform' ? getPlatformById(selection.platformId) : undefined;

  let contextMessage = '';
  if (!selection) {
    contextMessage = 'No AI selected yet. Pick the AI you use for tailored guidance — this is optional and never blocks copying or browsing.';
  } else if (selection.kind === 'other') {
    contextMessage = "Other AI isn't in the RoleKit catalog, so there are no platform-specific steps to show. You can still use the generic manual guidance below.";
  } else if (selection.kind === 'unsure') {
    contextMessage = 'Not sure yet is saved as your choice. There is no platform-specific guidance attached to it, so use the generic manual steps below.';
  }

  return (
    <section aria-labelledby="installation-heading" className="space-y-4">
      <h2 id="installation-heading" className="text-lg font-semibold tracking-tight">
        Installation guidance
      </h2>

      {installationNotes && (
        <p className="flex gap-2 rounded-md border bg-muted/30 p-3 text-sm leading-relaxed">
          <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>
            <span className="font-medium">Behaviour note: </span>
            {installationNotes}
          </span>
        </p>
      )}

      {platform ? (
        <SelectedPlatformGuidance platform={platform} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 md:items-start">
          <div className="space-y-4 rounded-lg border bg-card p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">{contextMessage}</p>
            <Button type="button" size="sm" variant="outline" onClick={requestOpenPlatformSelector}>
              Choose your AI
            </Button>
          </div>
          <div className="rounded-lg border bg-card p-5">
            <GenericManualSteps />
          </div>
        </div>
      )}
    </section>
  );
}
