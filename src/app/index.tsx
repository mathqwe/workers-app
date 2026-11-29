import { router } from 'expo-router';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';

import { AppButton } from '@/components/workers/AppButton';
import { useProgress } from '@/context/progress-context';
import { hasFirebaseEnvironment, firebaseConfigError } from '@/services/firebase';
import { colors, radius, spacing } from '@/theme/colors';

export default function LoginScreen() {
  const { isReady, login, selectedTrackId, user, notice } = useProgress();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const demo = !hasFirebaseEnvironment;

  useEffect(() => {
    if (!isReady || !user) return;
    router.replace((selectedTrackId ? '/home' : '/select-track') as never);
  }, [isReady, selectedTrackId, user]);

  async function handleLogin() {
    setSubmitting(true);
    setErrorMessage('');
    try {
      await login({ email, password });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Revise os dados e tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.logoArea}>
          <Image accessibilityLabel="Workers" source={require('../../assets/images/workers/logo-full-light.png')} style={styles.logo} />
          <Text style={styles.subtitle}>Cresça além do seu limite.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>{demo ? 'Experimente o Workers' : 'Entrar'}</Text>
          <Text style={styles.description}>
            {demo ? 'Demonstração local. Use um e-mail fictício para salvar seu progresso neste dispositivo.' : 'Acesse sua trilha, veja os próximos passos e registre sua evolução.'}
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              accessibilityLabel="E-mail"
              placeholder={demo ? 'aprendiz@example.com' : 'Digite seu e-mail'}
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          {!demo && <View style={styles.fieldGroup}>
            <Text style={styles.label}>Senha</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              accessibilityLabel="Senha"
              placeholder="Digite sua senha"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              style={styles.input}
            />
          </View>}

          {Boolean(errorMessage || notice || firebaseConfigError) && (
            <Text accessibilityRole="alert" style={styles.error}>
              {errorMessage || notice || firebaseConfigError}
            </Text>
          )}
          <AppButton
            title={submitting ? 'Entrando…' : demo ? 'Entrar na demonstração' : 'Entrar'}
            onPress={handleLogin}
            disabled={submitting || !isReady}
          />

          <View style={styles.linksRow}>
            <Pressable onPress={() => router.push('/register' as never)}>
              <Text style={styles.link}>{demo ? 'Personalizar nome' : 'Criar minha conta'}</Text>
            </Pressable>
            {!demo && <>
              <Text style={styles.dot}>•</Text>
              <Pressable onPress={() => router.push('/forgot-password' as never)}>
                <Text style={styles.linkMuted}>Esqueci minha senha</Text>
              </Pressable>
            </>}
          </View>
        </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.navy950,
  },
  keyboardView: { flex: 1 },
  content: {
    flexGrow: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 490,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    width: 214,
    height: 58,
    resizeMode: 'contain',
  },
  subtitle: {
    color: colors.onDark,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
    marginTop: spacing.md,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.xxl,
    padding: spacing.lg,
    gap: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 8,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
  },
  description: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
  },
  error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  fieldGroup: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    color: colors.text,
    backgroundColor: colors.white,
    fontSize: 15,
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  link: {
    color: colors.cyan600,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '900',
  },
  linkMuted: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '800',
  },
  dot: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '900',
  },
});
