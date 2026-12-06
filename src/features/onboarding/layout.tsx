import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Reveal } from '@/components/daymark/motion';
import { Footer } from '@/components/daymark/screen';
import { gutter, space, type } from '@/theme/daymark';

export { Footer };

/** Place de l'orbe du parcours dans un écran : centre (contenu non défilé) et taille. */
export type OrbSlot = { x: number; y: number; size: number };

/**
 * L'orbe du parcours est dessinée sous les écrans (app/onboarding.tsx) pour voler de l'un à l'autre : cette vue vide
 * lui réserve sa place dans l'écran, la signale et porte sa description.
 */
export function OrbPlace({ label, style, onPlace }: { label: string; style: StyleProp<ViewStyle>; onPlace(slot: OrbSlot): void }) {
  return (
    <View
      style={style}
      accessible
      role="img"
      accessibilityLabel={label}
      onLayout={(e) => {
        const { x, y, width, height } = e.nativeEvent.layout;
        onPlace({ x: x + width / 2, y: y + height / 2, size: Math.floor(Math.min(width, height)) });
      }}
    />
  );
}

/**
 * Une étape à question : surtitre, titre, description, contenu qui défile si besoin, CTA toujours visible. Le fondu du
 * pied n'apparaît que si le contenu défile sous lui : sinon il assombrirait le fond pour rien.
 */
export function StepLayout({
  eyebrow,
  title,
  description,
  footer,
  notice,
  error,
  testID,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  footer: ReactNode;
  notice?: ReactNode;
  error?: string | null;
  testID?: string;
  children: ReactNode;
}) {
  const [box, setBox] = useState({ view: 0, content: 0 });
  return (
    <View style={styles.root} testID={testID}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onLayout={(e) => {
          const view = e.nativeEvent.layout.height;
          setBox((b) => ({ ...b, view }));
        }}
        onContentSizeChange={(_, content) => setBox((b) => ({ ...b, content }))}
      >
        <View style={styles.intro}>
          <Reveal index={0}>
            <Text style={type.eyebrow}>{eyebrow}</Text>
          </Reveal>
          <Reveal index={1}>
            <Text style={type.displayMedium} role="heading" maxFontSizeMultiplier={1.25}>
              {title}
            </Text>
          </Reveal>
          <Reveal index={2}>
            <Text style={type.body} maxFontSizeMultiplier={1.4}>
              {description}
            </Text>
          </Reveal>
        </View>
        {children}
      </ScrollView>
      <Footer notice={notice} error={error} fade={box.content > box.view + 1}>
        {footer}
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: gutter, paddingTop: space.xl, paddingBottom: space.xxl, gap: space.xl },
  intro: { gap: space.sm },
});
