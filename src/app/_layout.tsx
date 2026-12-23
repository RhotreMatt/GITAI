import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MenuProvider } from '../components/MenuContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <MenuProvider>
        {/* Every screen draws its own TopBar, so the native header stays hidden. */}
        <Stack screenOptions={{ headerShown: false }} />
      </MenuProvider>
    </SafeAreaProvider>
  );
}
