// react-native-reusables (MIT, voir THIRD_PARTY_LICENSES.txt), adapté aux tokens de police.
import { Slot } from '@rn-primitives/slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Text as RNText, type Role } from 'react-native';
import { cn } from '@/lib/utils';

// Saas premium UI : titre d'affiche en Geist Black capitales, titres de section en semi-gras serré, texte à -0,01 em.
const textVariants = cva('font-sans text-base tracking-[-0.16px] text-foreground', {
  variants: {
    variant: {
      default: '',
      // Interligne à 1,1 plutôt que 1,02 : les accents des capitales (È, É) ne doivent pas être rognés.
      h1: 'font-display text-[40px] uppercase leading-[44px] tracking-[-1.8px]',
      h2: 'font-semibold text-[28px] leading-[31px] tracking-[-1px]',
      h3: 'font-semibold text-2xl leading-[27px] tracking-[-0.8px]',
      h4: 'font-semibold text-xl leading-[24px] tracking-[-0.6px]',
      p: 'leading-7',
      blockquote: 'border-l-2 border-border pl-3',
      code: 'bg-muted font-mono text-sm',
      lead: 'text-[16.5px] leading-[25px] text-muted-foreground',
      large: 'font-semibold text-lg',
      small: 'font-medium text-sm',
      muted: 'text-sm text-muted-foreground',
    },
  },
  defaultVariants: { variant: 'default' },
});

type TextVariantProps = VariantProps<typeof textVariants>;
type TextVariant = NonNullable<TextVariantProps['variant']>;

const ROLE: Partial<Record<TextVariant, Role>> = { h1: 'heading', h2: 'heading', h3: 'heading', h4: 'heading' };

const TextClassContext = React.createContext<string | undefined>(undefined);

function Text({
  className,
  asChild = false,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof RNText> & React.RefAttributes<typeof RNText> & TextVariantProps & { asChild?: boolean }) {
  const textClass = React.useContext(TextClassContext);
  const Component = asChild ? Slot : RNText;
  return (
    <Component className={cn(textVariants({ variant }), textClass, className)} role={variant ? ROLE[variant] : undefined} {...props} />
  );
}

export { Text, TextClassContext };
