import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';

import ScreenShell from '../../components/ScreenShell';
import { Card, Chip, EmptyText, Field, PrimaryButton, RowItem } from '../../components/ui';
import { batchesRepo, traineesRepo } from '../../data/repos';
import { useAsyncList } from '../../hooks/useAsyncList';
import { colors } from '../../theme';
import type { Batch, Trainee } from '../../types';

export default function Trainees() {
  const loadBatches = useCallback(() => batchesRepo.all(), []);
  const loadTrainees = useCallback(() => traineesRepo.all(), []);
  const { items: batches } = useAsyncList<Batch>(loadBatches);
  const { items: trainees, reload } = useAsyncList<Trainee>(loadTrainees);

  const [name, setName] = useState('');
  const [batchId, setBatchId] = useState<string | null>(null);

  const batchName = (id: string) => batches.find((b) => b.id === id)?.name ?? 'No batch';
  const canAdd = name.trim().length > 0 && batchId !== null;

  async function add() {
    if (!canAdd || !batchId) return;
    await traineesRepo.add({ name: name.trim(), batchId });
    setName('');
    reload();
  }

  async function remove(t: Trainee) {
    await traineesRepo.remove(t.id);
    reload();
  }

  return (
    <ScreenShell title="Trainees">
      <Card>
        <Text style={{ fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 12 }}>
          New trainee
        </Text>
        <Field label="Full name" placeholder="e.g. Juan Dela Cruz" value={name} onChangeText={setName} />

        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 6 }}>
          Batch
        </Text>
        {batches.length === 0 ? (
          <EmptyText>Create a training batch first (Workspace Menu → Training Batches).</EmptyText>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {batches.map((b) => (
              <Chip key={b.id} label={b.name} selected={batchId === b.id} onPress={() => setBatchId(b.id)} />
            ))}
          </View>
        )}

        <View style={{ height: 8 }} />
        <PrimaryButton label="Add trainee" onPress={add} disabled={!canAdd} />
      </Card>

      <Card>
        <Text style={{ fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 4 }}>
          All trainees ({trainees.length})
        </Text>
        {trainees.length === 0 && <EmptyText>No trainees yet.</EmptyText>}
        {trainees.map((t) => (
          <RowItem key={t.id} title={t.name} subtitle={batchName(t.batchId)} onDelete={() => remove(t)} />
        ))}
      </Card>
    </ScreenShell>
  );
}
