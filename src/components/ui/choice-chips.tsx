import { RadioGroup } from '@/components/atlas/panelui/radio-group/radio-group';
import { cn } from '@/lib/utils';

export interface Choice<T extends string> {
  value: T;
  label: string;
}

/** Choix unique en pastilles : RadioGroup PanelUI horizontal, variante carte sans pastille radio. Choisie : pilule blanche. */
export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  itemClassName,
}: {
  options: readonly Choice<T>[];
  value: T | undefined;
  // T vient des options : un setState passé ici ne doit pas l'élargir à string.
  onChange(value: NoInfer<T>): void;
  accessibilityLabel?: string;
  /** Ex. : `flex-1` pour des pastilles de même largeur sur une ligne. */
  itemClassName?: string;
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
          className={cn(
            'min-h-11 flex-none items-center justify-center rounded-full px-4 py-2',
            option.value === value && 'border-primary bg-primary',
            itemClassName,
          )}
          labelClassName={cn('text-center text-sm', option.value === value && 'text-primary-foreground')}
        />
      ))}
    </RadioGroup>
  );
}
