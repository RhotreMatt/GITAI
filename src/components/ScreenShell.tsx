import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TopBar from './TopBar';
import { colors } from '../theme';

interface Props {
  title: string;
  children: ReactNode;
  /** Back arrow: true for pushed screens, false for the main tab screens. */
  showBack?: boolean;
}

/** Standard page frame: safe area, top bar with burger button, scrolling content. */
export default function ScreenShell({ title, children, showBack = true }: Props) {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <TopBar title={title} showBack={showBack} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 40 },
});
