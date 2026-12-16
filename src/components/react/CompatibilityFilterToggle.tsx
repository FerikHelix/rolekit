interface CompatibilityFilterToggleProps {
  checked: boolean;
  disabled: boolean;
  platformName: string | null;
  selectionKind: 'platform' | 'other' | 'unsure' | null;
  onChange: (checked: boolean) => void;
}

export function CompatibilityFilterToggle({
  checked,
  disabled,
  platformName,
  selectionKind,
  onChange,
}: CompatibilityFilterToggleProps) {
  let label = 'Only compatible with selected platform';
  if (platformName) {
    label = `Only compatible with ${platformName}`;
  } else if (selectionKind === 'other') {
    label = 'Compatibility filter needs a catalog platform (Other AI selected)';
  } else if (selectionKind === 'unsure') {
    label = 'Compatibility filter needs a specific AI (Not sure yet selected)';
  } else {
    label = 'Only compatible with selected platform (choose an AI first)';
  }

  return (
    <label
      htmlFor="compatible-filter"
      className={`flex items-center gap-2 text-xs ${disabled ? 'text-muted-foreground' : 'text-foreground'}`}
    >
      <input
        id="compatible-filter"
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      />
      <span>{label}</span>
    </label>
  );
}
