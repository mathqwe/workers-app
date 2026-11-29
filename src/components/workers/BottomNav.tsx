import Feather from '@expo/vector-icons/Feather';
import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/theme/colors';

type NavItem = {
  label: string;
  icon: 'home' | 'grid' | 'user';
  path: '/home' | '/select-track' | '/profile';
  match: string[];
};

const items: NavItem[] = [
  { label: 'Início', icon: 'home', path: '/home', match: ['/home'] },
  { label: 'Trilhas', icon: 'grid', path: '/select-track', match: ['/select-track', '/track', '/module'] },
  { label: 'Perfil', icon: 'user', path: '/profile', match: ['/profile', '/certificates'] },
];

export function BottomNav() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <View style={styles.nav}>
        {items.map((item) => {
          const active = item.match.some((match) => pathname.startsWith(match));
          return (
            <Pressable
              key={item.path}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: active }}
              onPress={() => router.replace(item.path as never)}
              style={({ pressed }) => [styles.item, active && styles.itemActive, pressed && styles.pressed]}>
              <Feather
                name={item.icon}
                size={18}
                color={active ? colors.cyan500 : colors.textMuted}
                style={styles.iconLine}
                aria-hidden
              />
              <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
  },
  nav: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 652,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: radius.xxl,
    padding: 6,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  item: {
    flex: 1,
    minHeight: 58,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  itemActive: {
    backgroundColor: colors.navy900,
  },
  pressed: {
    opacity: 0.85,
  },
  iconLine: {
    lineHeight: 24,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '900',
  },
  labelActive: {
    color: colors.white,
  },
});
