import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ProgressProvider, useProgress } from '@/context/progress-context';

export default function RootLayout() {
  return (
    <ProgressProvider>
      <StatusBar style="auto" />
      <AppStack />
    </ProgressProvider>
  );
}

function AppStack() {
  const { isReady, user } = useProgress();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isReady || Boolean(user)}>
        <Stack.Screen name="home" />
        <Stack.Screen name="select-track" />
        <Stack.Screen name="track/[id]" />
        <Stack.Screen name="module/[id]" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="certificates" />
        <Stack.Screen name="explore" />
      </Stack.Protected>
    </Stack>
  );
}
