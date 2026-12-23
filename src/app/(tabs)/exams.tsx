import { useRouter } from 'expo-router';

import ScreenShell from '../../components/ScreenShell';
import { Card, EmptyText, H2, ListRow, PrimaryButton, StatusBadge } from '../../components/ui';
import { useAppData } from '../../hooks/useAppData';
import { fmtDate } from '../../lib/format';

export default function Examinations() {
  const router = useRouter();
  const { exams, batches, scores } = useAppData();
  const list = [...exams].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <ScreenShell title="Examinations" showBack={false}>
      <PrimaryButton label="+ New examination" onPress={() => router.push('/exam/new' as never)} />
      <Card>
        <H2>All examinations ({list.length})</H2>
        {list.length === 0 && <EmptyText>No examinations yet. Create one to get started.</EmptyText>}
        {list.map((e) => (
          <ListRow
            key={e.id}
            title={e.title}
            subtitle={`Subject ${e.subject} · ${batches.find((b) => b.id === e.batchId)?.name ?? ''} · ${fmtDate(e.date)} · ${scores.filter((s) => s.examinationId === e.id).length} scored`}
            right={<StatusBadge status={e.status} />}
            onPress={() => router.push(`/exam/${e.id}` as never)}
          />
        ))}
      </Card>
    </ScreenShell>
  );
}
