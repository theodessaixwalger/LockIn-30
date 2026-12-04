import { RadioGroup } from '@/components/atlas/panelui/radio-group/radio-group';

export interface Choice<T extends string> {
  value: T;
  label: string;
}

/** Choix unique en pastilles : RadioGroup PanelUI horizontal, variante carte sans pastille radio. */
export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: {
  options: readonly Choice<T>[];
  value: T | undefined;
  // T vient des options : un setState passé ici ne doit pas l'élargir à string.
  onChange(value: NoInfer<T>): void;
  accessibilityLabel?: string;
}) {
  return (
    <RadioGroup
      variant="card"
      orientation="horizontal"
      value={value}
      onValueChange={(next) => onChange(next as T)}
      accessibilityLabel={accessibilityLabel}
      className="gap-x-2 gap-y-2"
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          label={option.label}
          hideIndicator
          className="min-h-11 flex-none items-center justify-center rounded-full px-4 py-2"
          labelClassName="text-sm"
        />
      ))}
    </RadioGroup>
  );
}
