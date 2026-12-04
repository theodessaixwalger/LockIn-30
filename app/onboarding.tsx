import { useSQLiteContext } from 'expo-sqlite';
import Lock from 'lucide-react-native/icons/lock';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/atlas/panelui/card/card';
import { AmbientBackground } from '@/components/layout/ambient-background';
import { Button } from '@/components/ui/button';
import { DateTimeField } from '@/components/ui/date-time-field';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { appConfig } from '@/config/app';
import { illustrations } from '@/config/illustrations';
import type { OnboardingQuestion } from '@/config/types';
import { DEFAULT_PLANNING_TIME } from '@/constants';
import { completeOnboarding, getProfile } from '@/database/repositories/profile';
import { StepScreen } from '@/features/onboarding/parts';
import { Question } from '@/features/onboarding/question';
import { useQuery } from '@/hooks/use-query';
import { surface } from '@/lib/theme';
import { dateToTime, timeToDate } from '@/utils/dates';

const [welcome, ...method] = appConfig.onboarding.slides;
const { questions } = appConfig.onboarding;
// Accueil, prénom, questions, heure de planification, engagement.
const TOTAL = questions.length + 4;

type Answers = Record<OnboardingQuestion['id'], string | null>;

export default function Onboarding() {
  const db = useSQLiteContext();
  // Pré-rempli quand l'utilisateur revoit l'introduction depuis les réglages.
  const profile = useQuery(getProfile, []);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile?.name ?? '');
  const [answers, setAnswers] = useState<Answers>({
    goal: profile?.main_goal ?? null,
    obstacle: profile?.main_obstacle ?? null,
    availability: profile?.daily_availability ?? null,
  });
  const [time, setTime] = useState(profile?.planning_time ?? DEFAULT_PLANNING_TIME);

  const nav = {
    step,
    total: TOTAL,
    onBack: () => setStep((s) => Math.max(0, s - 1)),
    // La dernière étape enregistre le profil : la garde de app/_layout.tsx ouvre alors l'app.
    onNext: () =>
      step < TOTAL - 1
        ? setStep(step + 1)
        : completeOnboarding(db, {
            name,
            main_goal: answers.goal,
            main_obstacle: answers.obstacle,
            daily_availability: answers.availability,
            planning_time: time,
          }),
  };

  if (step === 0) return <Welcome onNext={nav.onNext} />;

  if (step === 1)
    return (
      <StepScreen
        {...nav}
        testID="onboarding-name"
        title="Comment veux-tu qu’on t’appelle ?"
        description="Ton prénom sert seulement à personnaliser ton accueil. Tu peux passer cette étape."
      >
        <Input
          testID="onboarding-name-input"
          value={name}
          onChangeText={setName}
          placeholder="Ton prénom"
          autoComplete="given-name"
          textContentType="givenName"
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={nav.onNext}
          maxLength={40}
          accessibilityLabel="Prénom"
          className="h-14 text-lg"
        />
      </StepScreen>
    );

  const question = questions[step - 2];
  if (question) {
    const answer = answers[question.id];
    return (
      <Question
        {...nav}
        question={question}
        value={answer ? [answer] : []}
        onChange={(value) => setAnswers((all) => ({ ...all, [question.id]: value[0] ?? null }))}
      />
    );
  }

  if (step === TOTAL - 2)
    return (
      <StepScreen
        {...nav}
        testID="onboarding-time"
        title="Quand veux-tu planifier ta journée ?"
        description="Chaque jour, à cette heure-là, prends deux minutes pour choisir tes priorités. Tu pourras la changer dans les réglages."
      >
        <View className="items-center">
          <DateTimeField
            mode="time"
            display="spinner"
            value={timeToDate(time)}
            onChange={(date) => setTime(dateToTime(date))}
            accessibilityLabel="Heure de planification"
          />
        </View>
      </StepScreen>
    );

  return (
    <StepScreen
      {...nav}
      testID="onboarding-commitment"
      title="Ta méthode : 3 + 1 + 1"
      description="Chaque jour, trois gestes simples pour avancer, sans viser la perfection."
      cta="Commencer mon parcours"
    >
      <View className="gap-tight">
        {method.map((slide, i) => (
          <Animated.View key={slide.title} entering={FadeInDown.delay(120 * i).duration(450)}>
            <Card className="flex-row items-start gap-stack p-pad shadow-none" style={surface.card}>
              <View className="h-11 w-11 items-center justify-center rounded-lg bg-accent">
                <Icon as={illustrations[slide.illustration].icon} size={20} className="text-brand" />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-lg font-semibold tracking-[-0.4px]">{slide.title}</Text>
                <Text className="text-sm text-muted-foreground">{slide.text}</Text>
              </View>
            </Card>
          </Animated.View>
        ))}
      </View>
    </StepScreen>
  );
}

function Welcome({ onNext }: { onNext(): void }) {
  return (
    <View testID="onboarding-welcome" className="flex-1 bg-background">
      <AmbientBackground />
      <SafeAreaView className="flex-1 justify-between px-gutter pb-pad">
        <View className="flex-row items-center gap-tight pt-stack">
          <View className="h-9 w-9 items-center justify-center rounded-lg bg-ink" style={surface.ink}>
            <Icon as={Lock} size={18} className="text-ink-foreground" />
          </View>
          <Text className="text-xl font-semibold tracking-[-0.6px]">{appConfig.name}</Text>
        </View>
        <Animated.View entering={FadeInDown.duration(600)} style={{ gap: 16 }}>
          <Text variant="h1" className="text-[46px] leading-[50px] tracking-[-2px]">
            {welcome.title}
          </Text>
          <Text variant="lead">{welcome.text}</Text>
        </Animated.View>
        <Button testID="onboarding-start" size="lg" onPress={onNext}>
          <Text>Commencer</Text>
        </Button>
      </SafeAreaView>
    </View>
  );
}
