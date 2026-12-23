import { useState } from 'react';
import { useRouter } from 'expo-router';

import ScreenShell from '../../components/ScreenShell';
import { Card, Chip, ChipRow, EmptyText, Field, H2, PrimaryButton } from '../../components/ui';
import { examinationsRepo, batchesRepo } from '../../data/repos';
import { useAsyncList } from '../../hooks/useAsyncList';
import { parseAnswers } from '../../lib/grading';
import type { Batch } from '../../types';

export default function NewExam() {
  const router = useRouter();
  const { items: batches } = useAsyncList<Batch>(batchesRepo.all);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<'A' | 'B'>('A');
  const [batchId, setBatchId] = useState<string | null>(null);
  const [itemsText, setItemsText] = useState('20');
  const [keyText, setKeyText] = useState('');

  const total = parseInt(itemsText, 10) || 0;
  const key = parseAnswers(keyText);
  const keyOk = total > 0 && key.length === total && !key.includes('-');
  const canSave = title.trim().length > 0 && batchId !== null && keyOk;

  async function save() {
    if (!canSave || !batchId) return;
    const exam = await examinationsRepo.add({
      title: title.trim(),
      subject,
      batchId,
      date: new Date().toISOString(),
      totalItems: total,
      answerKey: key,
      status: 'draft',
    });
    router.replace(`/exam/${exam.id}` as never);
  }

  return (
    <ScreenShell title="New examination">
      <Card>
        <H2>Details</H2>
        <Field label="Title" placeholder="e.g. FE Subject A · Mock 03" value={title} onChangeText={setTitle} />

        <Field label="Subject" editable={false} value={`PhilNITS FE Subject ${subject}`} />
        <ChipRow>
          <Chip label="Subject A" selected={subject === 'A'} onPress={() => setSubject('A')} />
          <Chip label="Subject B" selected={subject === 'B'} onPress={() => setSubject('B')} />
        </ChipRow>

        <Field label="Batch" editable={false} value={batches.find((b) => b.id === batchId)?.name ?? 'Choose a batch below'} />
        {batches.length === 0 ? (
          <EmptyText>Create a training batch first (menu → Training Batches).</EmptyText>
        ) : (
          <ChipRow>
            {batches.map((b) => (
              <Chip key={b.id} label={b.name} selected={batchId === b.id} onPress={() => setBatchId(b.id)} />
            ))}
          </ChipRow>
        )}

        <Field label="Number of items" keyboardType="number-pad" value={itemsText} onChangeText={setItemsText} />
        <Field
          label="Answer key"
          placeholder="ABCDABCD..."
          autoCapitalize="characters"
          autoCorrect={false}
          multiline
          value={keyText}
          onChangeText={setKeyText}
          hint={`${key.length} of ${total} answers entered. Letters A to E only, spaces are ignored.`}
        />
        <PrimaryButton label="Create examination" onPress={save} disabled={!canSave} />
      </Card>
    </ScreenShell>
  );
}
