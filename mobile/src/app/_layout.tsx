import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="transactions/[id]" options={{ title: 'Détail' }} />
      <Stack.Screen name="transactions/form" options={{ title: 'Transaction' }} />
    </Stack>
  );
}