import { useLocalSearchParams } from 'expo-router';

import ModuleScreen from '../../components/ModuleScreen';

// Every menu item opens this route. To build a real module, add a dedicated file such as
// src/app/module/trainees.tsx: Expo Router prefers exact filenames over this [id] route.
export default function ModuleRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ModuleScreen id={id} showBack />;
}
