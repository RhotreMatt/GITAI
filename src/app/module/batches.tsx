import { useState } from 'react';
import { Text } from 'react-native';

import ScreenShell from '../../components/ScreenShell';
import { Card, EmptyText, Field, PrimaryButton, RowItem } from '../../components/ui';
import { batchesRepo, traineesRepo } from '../../data/repos';
import { useAsyncList } from '../../hooks/useAsyncList';
import { notify } from '../../lib/notify';
import { colors } from '../../theme';
import type { Batch } from '../../types';

export default function Batches() {
  const { items, reload } = useAsyncList<Batch>(batchesRepo.all);
  const [name, setName] = useState('');

  async function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await batchesRepo.add({ name: trimmed });
    setName('');
    reload();
  }

  async function remove(batch: Batch) {
    const trainees = await traineesRepo.all();
    if (trainees.some((t) => t.batchId === batch.id)) {
      notify('Cannot delete', 'This batch still has trainees. Move or delete them first.');
      return;
    }
    await batchesRepo.remove(batch.id);
    reload();
  }

  return (
    <ScreenShell title="Training Batches">
      <Card>
        <Text style={{ fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 12 }}>
          New batch
        </Text>
        <Field
          label="Batch name"
          placeholder="e.g. ACTION 26-A"
          value={name}
          onChangeText={setName}
          onSubmitEditing={add}
        />
        <PrimaryButton label="Add batch" onPress={add} disabled={!name.trim()} />
      </Card>

      <Card>
        <Text style={{ fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 4 }}>
          All batches ({items.length})
        </Text>
        {items.length === 0 && <EmptyText>No batches yet. Add your first one above.</EmptyText>}
        {items.map((b) => (
          <RowItem key={b.id} title={b.name} onDelete={() => remove(b)} />
        ))}
      </Card>
    </ScreenShell>
  );
}
