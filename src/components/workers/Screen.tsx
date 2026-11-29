import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProgress } from '@/context/progress-context';
import { colors, radius, spacing } from '@/theme/colors';
import { BottomNav } from './BottomNav';

type ScreenProps = PropsWithChildren<{
  withNav?: boolean;
  scroll?: boolean;
  dark?: boolean;
}>;

export function Screen({ children, withNav = true, scroll = true, dark }: ScreenProps) {
  const { notice, user } = useProgress();
  const Container = scroll ? ScrollView : View;

  return (
    <SafeAreaView style={[styles.safe, dark && styles.safeDark]}>
      <Container
        style={styles.container}
        contentContainerStyle={scroll ? [styles.content, withNav && styles.contentWithNav] : undefined}>
        {user && notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
        {children}
      </Container>
      {withNav && <BottomNav />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeDark: {
    backgroundColor: colors.navy950,
  },
  container: {
    flex: 1,
  },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 700,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  notice: { backgroundColor: colors.warningSoft, color: colors.text, borderRadius: radius.md, padding: spacing.md },
  contentWithNav: {
    paddingBottom: 124,
  },
});
