import { Share, Text, View } from 'react-native';

import ScreenShell from '../../components/ScreenShell';
import { Card, EmptyText, GhostButton, H2, PrimaryButton } from '../../components/ui';
import { useAppData } from '../../hooks/useAppData';
import { consolidatedCsv, examCsv } from '../../lib/csv';
import { fmtDate } from '../../lib/format';
import { colors } from '../../theme';

export default function Reports() {
  const { exams, trainees, batches, scores } = useAppData();
  const list = [...exams].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <ScreenShell title="Reports">
      <Card>
        <H2>Consolidated record</H2>
        <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 12, lineHeight: 18 }}>
          One row per trainee with a column for every examination and the average. Share it to save the CSV or open
          it in a spreadsheet.
        </Text>
        <PrimaryButton
          label="Share consolidated CSV"
          disabled={exams.length === 0}
          onPress={() => Share.share({ title: 'ACTION AI consolidated results', message: consolidatedCsv(exams, trainees, batches, scores) })}
        />
      </Card>

      <Card>
        <H2>Per examination</H2>
        {list.length === 0 && <EmptyText>No examinations yet.</EmptyText>}
        {list.map((e) => (
          <View key={e.id} style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>{e.title}</Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 8 }}>
              {fmtDate(e.date)} · {scores.filter((s) => s.examinationId === e.id).length} scored
            </Text>
            <GhostButton
              label="Share CSV"
              onPress={() => Share.share({ title: e.title, message: examCsv(e, trainees, batches, scores) })}
            />
          </View>
        ))}
      </Card>
    </ScreenShell>
  );
}
