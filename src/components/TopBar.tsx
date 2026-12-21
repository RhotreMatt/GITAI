import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { colors } from '../theme';

interface Props {
  title: string;
  /** Show a back arrow (used on screens pushed on top of the tabs). */
  showBack?: boolean;
}

export default function TopBar({ title, showBack }: Props) {
  const router = useRouter();

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {showBack && (
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityLabel="Go back"
            style={styles.back}
          >
            <Feather name="chevron-left" size={22} color={colors.text} />
          </Pressable>
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
      {/* The menu icon takes the user back to the Workspace Menu (home tab). */}
      <Pressable
        onPress={() => router.navigate('/')}
        hitSlop={10}
        accessibilityLabel="Open workspace menu"
      >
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
