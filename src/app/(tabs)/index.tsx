import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import TopBar from '../../components/TopBar';
import { MODULES, currentUser } from '../../config/modules';
import { colors } from '../../theme';

export default function WorkspaceMenu() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <TopBar title="Workspace Menu" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>ACTION AI / WORKSPACE</Text>
        <Text style={styles.h1}>Workspace Menu</Text>
        <Text style={styles.sub}>
          {currentUser.name} · {currentUser.role}
        </Text>

        <View style={styles.list}>
          {MODULES.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => router.push({ pathname: '/module/[id]', params: { id: m.id } })}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              accessibilityRole="button"
              accessibilityLabel={m.title}
            >
              <Text style={styles.rowText}>{m.title}</Text>
              <Feather name="chevron-right" size={18} color={colors.text} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.6,
    marginTop: 4,
  },
  h1: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 4 },
  sub: { fontSize: 13, color: colors.muted, marginTop: 4 },
  list: { marginTop: 18, gap: 10 },
  row: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowPressed: { backgroundColor: colors.primarySoft },
  rowText: { fontSize: 14, fontWeight: '700', color: colors.text },
});
