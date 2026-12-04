// react-native-reusables (MIT, voir THIRD_PARTY_LICENSES.txt), adapté : tokens du thème, cibles tactiles de 44 pt,
// pilules du thème Saas premium UI (encre noire, accent bleu, pastille blanche) recréées en React Native.
import { cva, type VariantProps } from 'class-variance-authority';
import { Pressable, type ViewStyle } from 'react-native';
import { TextClassContext } from '@/components/ui/text';
import { surface } from '@/lib/theme';
import { cn } from '@/lib/utils';

const buttonVariants = cva('shrink-0 flex-row items-center justify-center gap-2 rounded-full active:scale-[0.97]', {
  variants: {
    variant: {
      default: 'bg-ink active:opacity-90',
      accent: 'bg-brand active:opacity-90',
      inverse: 'bg-white active:bg-white/90',
      destructive: 'bg-destructive active:bg-destructive/90',
      outline: 'border border-border bg-card active:bg-secondary',
      secondary: 'border border-border bg-card active:bg-secondary',
      ghost: 'active:bg-secondary',
      link: '',
    },
    size: {
      default: 'min-h-12 px-5 py-2',
      sm: 'min-h-11 px-4',
      lg: 'min-h-[52px] px-6 py-3',
      icon: 'h-11 w-11',
    },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

const buttonTextVariants = cva('font-medium text-center text-foreground', {
  variants: {
    variant: {
      default: 'text-ink-foreground',
      accent: 'font-semibold text-brand-foreground',
      inverse: 'text-ink',
      destructive: 'text-destructive-foreground',
      outline: 'text-foreground',
      secondary: 'text-foreground',
      ghost: 'text-foreground',
      link: 'text-brand',
    },
    size: { default: 'text-[15px]', sm: 'text-sm', lg: 'font-semibold text-[17px]', icon: '' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

type ButtonProps = React.ComponentProps<typeof Pressable> & React.RefAttributes<typeof Pressable> & VariantProps<typeof buttonVariants>;

// Relief des pilules : dégradé et ombres en style natif (voir surface).
const RELIEF: Partial<Record<NonNullable<ButtonProps['variant']>, ViewStyle>> = {
  default: surface.ink,
  accent: surface.accent,
  secondary: surface.chip,
  inverse: surface.chip,
};

function Button({ className, variant, size, style, ...props }: ButtonProps) {
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant, size })}>
      <Pressable
        className={cn(buttonVariants({ variant, size }), props.disabled && 'opacity-50', className)}
        role="button"
        style={typeof style === 'function' ? style : [RELIEF[variant ?? 'default'], style]}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
