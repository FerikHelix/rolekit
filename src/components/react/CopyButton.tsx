import { useEffect, useState } from 'react';
import { Check, ClipboardX, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CopyButtonProps {
  text: string;
  promptLabel: string;
  isVariation?: boolean;
  platformName?: string | null;
}

type CopyStatus = 'idle' | 'copied' | 'error';

export function CopyButton({ text, promptLabel, isVariation = false, platformName = null }: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setStatus('idle');
    setMessage('');
  }, [text, promptLabel]);

  const successMessage = isVariation
    ? `Copied the platform-specific prompt${platformName ? ` for ${platformName}` : ''}${promptLabel && promptLabel !== 'Universal prompt' ? ` (${promptLabel})` : ''}. Paste it manually where your AI accepts instructions.`
    : 'Copied the universal prompt. Paste it manually where your AI accepts instructions.';
  const failureMessage = "Couldn't access the clipboard. Select the prompt text above and copy it manually.";

  async function handleCopy() {
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      setMessage(successMessage);
    } catch {
      setStatus('error');
      setMessage(failureMessage);
    }
  }

  const ariaLabel = isVariation
    ? `Copy platform-specific prompt${platformName ? ` for ${platformName}` : ''}`
    : 'Copy universal prompt';

  const buttonText = status === 'copied' ? 'Copied' : status === 'error' ? 'Copy failed' : 'Copy prompt';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant={status === 'error' ? 'outline' : 'default'}
        aria-label={ariaLabel}
        onClick={() => {
          void handleCopy();
        }}
        data-copy-button
      >
        {status === 'copied' ? (
          <Check aria-hidden="true" />
        ) : status === 'error' ? (
          <ClipboardX aria-hidden="true" />
        ) : (
          <Copy aria-hidden="true" />
        )}
        {buttonText}
      </Button>
      <p
        role="status"
        aria-live="polite"
        data-copy-status={status}
        className={
          status === 'error'
            ? 'text-xs font-medium text-destructive'
            : status === 'copied'
              ? 'text-xs font-medium text-emerald-700 dark:text-emerald-300'
              : 'text-xs text-muted-foreground'
        }
      >
        {message}
      </p>
    </div>
  );
}
