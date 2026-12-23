import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useMenu } from './MenuContext';
import { colors } from '../theme';

interface Props {
  title: string;
  /** Show a back arrow (used on screens pushed on top of the tabs). */
  showBack?: boolean;
}

export default function TopBar({ title, showBack }: Props) {
  const router = useRouter();
  const { open } = useMenu();

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {showBack && (
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.navigate('/' as never))}
            hitSlop={10}
            accessibilityLabel="Go back"
            style={styles.back}
          >
            <Feather name="chevron-left" size={22} color={colors.text} />
          </Pressable>
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
      {/* The burger button opens the slide-over menu with every module. */}
      <Pressable onPress={open} hitSlop={10} accessibilityLabel="Open menu">
        <Feather name="menu" size={22} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 52,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: { flexDirection: 'row', alignItems: 'center' },
  back: { marginRight: 8 },
  title: { fontSize: 16, fontWeight: '800', color: colors.text },
});
