import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ScreenShell from '../../components/ScreenShell';
import { Bar, Card, Chip, ChipRow, EmptyText, H2 } from '../../components/ui';
import { useAppData } from '../../hooks/useAppData';
import { distribution, missedByQuestion, summarize } from '../../lib/analytics';
import { colors } from '../../theme';

export default function Analytics() {
  const { exams, scores } = useAppData();
  const [pick, setPick] = useState<string | null>(null);

  const list = [...exams].sort((a, b) => b.date.localeCompare(a.date));
  const exam = list.find((e) => e.id === pick) ?? list[0];
  const examScores = exam ? scores.filter((s) => s.examinationId === exam.id) : [];
  const sum = summarize(examScores);
  const dist = distribution(examScores);
  const maxCount = Math.max(1, ...dist.map((d) => d.count));
  const missed = exam && examScores.length ? missedByQuestion(exam, examScores).slice(0, 10) : [];

  return (
    <ScreenShell title="Examination Analytics" showBack={false}>
      {list.length === 0 && <EmptyText>No examinations yet. Create one and enter scores to see analytics.</EmptyText>}

      {list.length > 0 && (
        <Card>
          <H2>Examination</H2>
          <ChipRow>
            {list.map((e) => (
              <Chip key={e.id} label={e.title} selected={exam?.id === e.id} onPress={() => setPick(e.id)} />
            ))}
          </ChipRow>
        </Card>
      )}

      {exam && !sum && <EmptyText>No scores for this examination yet.</EmptyText>}

      {sum && (
        <>
          <View style={styles.stats}>
            {[
              ['Answer sheets', String(sum.count)],
              ['Average', `${sum.avg}%`],
              ['Highest', `${sum.high}%`],
              ['Lowest', `${sum.low}%`],
            ].map(([label, value]) => (
              <View key={label} style={styles.stat}>
                <Text style={styles.statLabel}>{label}</Text>
                <Text style={styles.statValue}>{value}</Text>
              </View>
            ))}
          </View>

          <Card>
            <H2>Score distribution</H2>
            {dist.map((d) => (
              <View key={d.label} style={styles.row}>
                <Text style={styles.rowLabel}>{d.label}</Text>
                <Bar pct={(d.count / maxCount) * 100} />
                <Text style={styles.rowVal}>{d.count}</Text>
              </View>
            ))}
          </Card>

          <Card>
            <H2>Most missed questions</H2>
            {missed.map((m) => (
              <View key={m.number} style={styles.row}>
                <Text style={styles.rowLabel}>Q{m.number}</Text>
                <Bar pct={m.pct} color={m.pct >= 50 ? colors.bad : colors.primary} />
                <Text style={styles.rowVal}>{m.pct}%</Text>
              </View>
            ))}
            <Text style={styles.foot}>Share of trainees who answered wrong or left it blank.</Text>
          </Card>
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  stat: { flexGrow: 1, flexBasis: '22%', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12 },
  statLabel: { fontSize: 11, color: colors.muted },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  rowLabel: { width: 44, fontSize: 12, color: colors.muted },
  rowVal: { width: 40, textAlign: 'right', fontSize: 12, fontWeight: '700', color: colors.text },
  foot: { fontSize: 11, color: colors.muted, marginTop: 4 },
});
