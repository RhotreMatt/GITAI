import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ScreenShell from '../../components/ScreenShell';
import { Bar, Card, Chip, ChipRow, EmptyText, H2 } from '../../components/ui';
import { useAppData } from '../../hooks/useAppData';
import { predictPass } from '../../lib/predict';
import { colors } from '../../theme';

const LEVEL = {
  likely: { label: 'Likely to pass', color: colors.good },
  borderline: { label: 'Borderline', color: colors.warn },
  at_risk: { label: 'At risk', color: colors.bad },
} as const;

export default function Predictions() {
  const { trainees, batches, exams, scores } = useAppData();
  const [subject, setSubject] = useState<'A' | 'B'>('A');

  const rows = trainees
    .map((t) => {
      // This trainee's percent scores for the chosen subject, oldest exam first.
      const percents = exams
        .filter((e) => e.subject === subject)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((e) => scores.find((s) => s.examinationId === e.id && s.traineeId === t.id)?.percent)
        .filter((p): p is number => p !== undefined);
      return { trainee: t, prediction: predictPass(percents) };
    })
    .sort((a, b) => (a.prediction?.probability ?? 2) - (b.prediction?.probability ?? 2));

  return (
    <ScreenShell title="Predictions">
      <Card>
        <H2>PhilNITS FE subject</H2>
        <ChipRow>
          <Chip label="Subject A" selected={subject === 'A'} onPress={() => setSubject('A')} />
          <Chip label="Subject B" selected={subject === 'B'} onPress={() => setSubject('B')} />
        </ChipRow>
        <Text style={styles.note}>
          Estimates come from each trainee's mock-exam history (recent exams count more, pass mark 60%). This is a
          simple estimate, not a trained machine-learning model. Trainees most at risk are listed first.
        </Text>
      </Card>

      <Card>
        <H2>Trainees</H2>
        {trainees.length === 0 && <EmptyText>No trainees yet.</EmptyText>}
        {rows.map(({ trainee, prediction }) => (
          <View key={trainee.id} style={styles.row}>
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{trainee.name}</Text>
                <Text style={styles.sub}>{batches.find((b) => b.id === trainee.batchId)?.name}</Text>
              </View>
              {prediction ? (
                <Text style={[styles.level, { color: LEVEL[prediction.level].color }]}>
                  {Math.round(prediction.probability * 100)}% · {LEVEL[prediction.level].label}
                </Text>
              ) : (
                <Text style={styles.sub}>No Subject {subject} scores</Text>
              )}
            </View>
            {prediction && (
              <>
                <Bar pct={prediction.probability * 100} color={LEVEL[prediction.level].color} />
                <Text style={styles.sub}>
                  Average {prediction.average}% · trend {prediction.trend >= 0 ? '+' : ''}
                  {prediction.trend} pts/exam · {prediction.samples} exam(s) · {prediction.confidence} confidence
                </Text>
              </>
            )}
          </View>
        ))}
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 12, color: colors.muted, lineHeight: 18, marginTop: 6 },
  row: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 12 },
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  name: { fontSize: 14, fontWeight: '700', color: colors.text },
  sub: { fontSize: 11, color: colors.muted, marginTop: 4 },
  level: { fontSize: 12, fontWeight: '800' },
});
