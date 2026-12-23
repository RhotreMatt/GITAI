import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { STATUS_LABEL } from '../lib/format';
import { colors } from '../theme';
import type { ExamStatus } from '../types';

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function H2({ children }: { children: ReactNode }) {
  return <Text style={styles.h2}>{children}</Text>;
}

export function Field(props: TextInputProps & { label: string; hint?: string }) {
  const { label, hint, ...rest } = props;
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput {...rest} placeholderTextColor={colors.muted} style={[styles.input, rest.multiline && { minHeight: 80, textAlignVertical: 'top' }]} />
      {!!hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

export function PrimaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.btn, disabled && { opacity: 0.5 }]}>
      <Text style={styles.btnText}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.ghost, disabled && { opacity: 0.5 }]}>
      <Text style={styles.ghostText}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{children}</View>;
}

/** Row with a delete button. */
export function RowItem({ title, subtitle, onDelete }: { title: string; subtitle?: string; onDelete: () => void }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.rowSub}>{subtitle}</Text>}
      </View>
      <Pressable onPress={onDelete} hitSlop={10} accessibilityLabel={`Delete ${title}`}>
        <Feather name="trash-2" size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}

/** Tappable row with an optional right-hand element. */
export function ListRow({ title, subtitle, right, onPress }: { title: string; subtitle?: string; right?: ReactNode; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.rowSub}>{subtitle}</Text>}
      </View>
      {right}
      {onPress && <Feather name="chevron-right" size={18} color={colors.muted} style={{ marginLeft: 8 }} />}
    </Pressable>
  );
}

export function EmptyText({ children }: { children: string }) {
  return <Text style={styles.empty}>{children}</Text>;
}

const BADGE: Record<ExamStatus, { bg: string; fg: string }> = {
  draft: { bg: '#ECEEF5', fg: colors.muted },
  for_review: { bg: colors.warnSoft, fg: colors.warn },
  completed: { bg: colors.goodSoft, fg: colors.good },
  approved: { bg: colors.primarySoft, fg: colors.primary },
};

export function StatusBadge({ status }: { status: ExamStatus }) {
  return (
    <View style={[styles.badge, { backgroundColor: BADGE[status].bg }]}>
      <Text style={[styles.badgeText, { color: BADGE[status].fg }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

export function Bar({ pct, color = colors.primary }: { pct: number; color?: string }) {
  const w = Math.max(0, Math.min(100, pct));
  return (
    <View style={styles.track}>
      <View style={{ height: 8, borderRadius: 4, width: `${w}%`, backgroundColor: color }} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  h2: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 10 },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 6 },
  hint: { fontSize: 11, color: colors.muted, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    backgroundColor: '#fff',
  },
  btn: { backgroundColor: colors.primary, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  ghost: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 14, alignItems: 'center' },
  ghostText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8, marginBottom: 8, backgroundColor: '#fff' },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border },
  rowTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  empty: { fontSize: 13, color: colors.muted, paddingVertical: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#EBEDFA', overflow: 'hidden', flex: 1 },
});
