import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {/* Every screen draws its own TopBar, so the native header stays hidden. */}
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}
