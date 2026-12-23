import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MODULES, currentUser } from '../config/modules';
import { colors } from '../theme';

interface MenuApi {
  open: () => void;
  close: () => void;
}

const MenuContext = createContext<MenuApi>({ open: () => {}, close: () => {} });
export const useMenu = () => useContext(MenuContext);

/** Wraps the app and renders the slide-over menu that the burger button opens. */
export function MenuProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const open = useCallback(() => setVisible(true), []);
  const close = useCallback(() => setVisible(false), []);
  const api = useMemo(() => ({ open, close }), [open, close]);

  return (
    <MenuContext.Provider value={api}>
      {children}
      <SideMenu visible={visible} onClose={close} />
    </MenuContext.Provider>
  );
}

function SideMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  function go(href: string) {
    onClose();
    router.navigate(href as never);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.panel, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.logoRow}>
            <View style={styles.logoBox}>
              <Feather name="triangle" size={16} color="#fff" />
            </View>
            <Text style={styles.logoText}>ACTION AI</Text>
            <Pressable onPress={onClose} hitSlop={10} style={{ marginLeft: 'auto' }} accessibilityLabel="Close menu">
              <Feather name="x" size={22} color="#fff" />
            </Pressable>
          </View>

          <Text style={styles.section}>WORKSPACE</Text>
          <ScrollView style={{ flex: 1 }}>
            {MODULES.map((m) => {
              const active = pathname === m.href;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => go(m.href)}
                  style={[styles.item, active && styles.itemActive]}
                  accessibilityRole="button"
                >
                  <Feather name={m.icon} size={17} color={active ? '#fff' : '#B7BBE6'} />
                  <Text style={[styles.itemText, active && styles.itemTextActive]}>{m.title}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.user}>
            <Text style={styles.userName}>{currentUser.name}</Text>
            <Text style={styles.userRole}>{currentUser.role} · ACTION Training</Text>
          </View>
        </View>
        {/* Tapping the dimmed area closes the menu. */}
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close menu" />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row' },
  backdrop: { flex: 1, backgroundColor: 'rgba(10,14,50,0.5)' },
  panel: { width: 290, maxWidth: '85%', backgroundColor: colors.navy, paddingHorizontal: 14 },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 22, paddingHorizontal: 4 },
  logoBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoText: { color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: 1 },
  section: { color: '#8A90CC', fontSize: 10, fontWeight: '700', marginBottom: 8, paddingHorizontal: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 2,
  },
  itemActive: { backgroundColor: colors.primary },
  itemText: { color: '#B7BBE6', fontSize: 14, marginLeft: 12 },
  itemTextActive: { color: '#fff', fontWeight: '700' },
  user: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 14, paddingHorizontal: 8 },
  userName: { color: '#fff', fontWeight: '700', fontSize: 13 },
  userRole: { color: '#8A90CC', fontSize: 11, marginTop: 2 },
});
