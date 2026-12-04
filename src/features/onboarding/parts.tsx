import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientBackground } from '@/components/layout/ambient-background';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { texts } from '@/config/texts';
import { cn } from '@/lib/utils';

export interface StepProps {
  step: number;
  total: number;
  canContinue?: boolean;
  onBack(): void;
  onNext(): void;
}

export function StepHeader({ step, total, onBack }: StepProps) {
  return (
    <View className="min-h-14 flex-row items-center gap-stack px-gutter">
      {step > 0 ? (
        <Button testID="onboarding-back" size="icon" variant="link" accessibilityLabel={texts.onboarding.back} onPress={onBack}>
          <Icon as={ArrowLeft} className="text-foreground" />
        </Button>
      ) : null}
      <View accessible role="progressbar" accessibilityLabel={texts.onboarding.progress(step + 1, total)} className="flex-1 flex-row gap-1">
        {Array.from({ length: total }, (_, i) => (
          <View key={i} className={cn('h-1 flex-1 rounded-full', i <= step ? 'bg-primary' : 'bg-border')} />
        ))}
      </View>
    </View>
  );
}

export function StepFooter({ step, total, canContinue = true, onNext, label }: StepProps & { label?: string }) {
  return (
    <View className="px-gutter pb-pad pt-tight">
      <Button testID="onboarding-next" size="lg" disabled={!canContinue} onPress={onNext}>
        <Text>{label ?? (step === total - 1 ? texts.onboarding.finish : texts.onboarding.next)}</Text>
      </Button>
    </View>
  );
}

/** Une étape : progression, titre, contenu qui défile, bouton principal au-dessus du clavier. */
export function StepScreen({
  title,
  description,
  cta,
  testID,
  children,
  ...nav
}: StepProps & { title: string; description?: string; cta?: string; testID?: string; children?: ReactNode }) {
  return (
    <View testID={testID} className="flex-1 bg-background">
      <AmbientBackground />
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          <StepHeader {...nav} />
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="grow gap-stack px-gutter py-section">
            <Text variant="h2">{title}</Text>
            {description ? <Text className="text-muted-foreground">{description}</Text> : null}
            {children}
          </ScrollView>
          <StepFooter {...nav} label={cta} />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
