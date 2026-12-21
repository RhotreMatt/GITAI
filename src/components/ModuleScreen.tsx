import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import TopBar from './TopBar';
import { getModule } from '../config/modules';
import { colors } from '../theme';

interface Props {
  id: string;
  /** True when this screen was pushed from the menu and needs a back arrow. */
  showBack?: boolean;
}

/**
 * Generic placeholder used by every module.
 * When you build a real feature, replace <ModuleScreen id="..." /> in the matching
 * route file with your own screen and keep using <TopBar /> for a consistent header.
 */
export default function ModuleScreen({ id, showBack }: Props) {
  const mod = getModule(id);

  if (!mod) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <TopBar title="Not found" showBack={showBack} />
        <View style={styles.content}>
          <Text style={styles.summary}>No module is registered with the id "{id}".</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <TopBar title={mod.title} showBack={showBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.iconBox}>
          <Feather name={mod.icon} size={26} color={colors.primary} />
        </View>
        <Text style={styles.eyebrow}>MODULE</Text>
        <Text style={styles.h1}>{mod.title}</Text>
        <Text style={styles.summary}>{mod.summary}</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Planned features</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Coming soon</Text>
            </View>
          </View>
          {mod.planned.map((item) => (
            <View key={item} style={styles.item}>
              <Feather name="circle" size={12} color={colors.primary} style={styles.bullet} />
              <Text style={styles.itemText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.devNote}>
          <Text style={styles.devTitle}>Developer note</Text>
          <Text style={styles.devText}>
            This is a placeholder. Replace it by editing the route file for this module and
            rendering your own screen there. Feature text lives in src/config/modules.ts.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  eyebrow: { fontSize: 10, fontWeight: '700', color: colors.primary, letterSpacing: 0.6 },
  h1: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 4 },
  summary: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 20 },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginTop: 22,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  badge: { backgroundColor: '#FFF3D6', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#9A6700' },
  item: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 10 },
  bullet: { marginTop: 4, marginRight: 10 },
  itemText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  devNote: {
    marginTop: 18,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
  },
  devTitle: { fontSize: 12, fontWeight: '800', color: colors.muted },
  devText: { fontSize: 12, color: colors.muted, marginTop: 4, lineHeight: 18 },
});
