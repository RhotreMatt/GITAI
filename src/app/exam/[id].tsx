import { useState } from 'react';
import { Share, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';

import ScreenShell from '../../components/ScreenShell';
import { Card, Chip, ChipRow, EmptyText, GhostButton, H2, PrimaryButton } from '../../components/ui';
import { examinationsRepo, scoresRepo } from '../../data/repos';
import { saveScore } from '../../data/scores';
import { useAppData } from '../../hooks/useAppData';
import { extractQuestions } from '../../lib/api';
import { examCsv } from '../../lib/csv';
import { STATUS_LABEL, STATUS_ORDER, fmtDate } from '../../lib/format';
import { confirmAction, errorMessage, notify } from '../../lib/notify';
import { colors } from '../../theme';
import type { Trainee } from '../../types';

export default function ExamDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { batches, trainees, exams, scores, reload } = useAppData();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const exam = exams.find((e) => e.id === id);
  if (!exam) {
    return (
      <ScreenShell title="Examination">
        <EmptyText>Loading, or this examination no longer exists.</EmptyText>
      </ScreenShell>
    );
  }

  const roster = trainees.filter((t) => t.batchId === exam.batchId);
  const scoreOf = (traineeId: string) => scores.find((s) => s.examinationId === exam.id && s.traineeId === traineeId);

  async function setStatus(status: (typeof STATUS_ORDER)[number]) {
    await examinationsRepo.update(exam!.id, { status });
    reload();
  }

  async function saveFor(t: Trainee) {
    const text = drafts[t.id] ?? scoreOf(t.id)?.answers.join('') ?? '';
    try {
      await saveScore(exam!, t.id, text);
      setDrafts((d) => {
        const { [t.id]: _removed, ...rest } = d;
        return rest;
      });
      reload();
    } catch (e) {
      notify('Cannot save', errorMessage(e));
    }
  }

  async function extract() {
    const res = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
    if (res.canceled) return;
    const f = res.assets[0];
    setBusy(true);
    try {
      const questions = await extractQuestions({ uri: f.uri, name: f.name, type: f.mimeType ?? 'application/pdf' });
      await examinationsRepo.update(exam!.id, { questions });
      reload();
      notify('Done', `${questions.length} questions extracted. Review them below.`);
    } catch (e) {
      notify('Extraction failed', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    confirmAction('Delete examination', 'This also deletes all its scores.', async () => {
      for (const s of scores.filter((x) => x.examinationId === exam!.id)) await scoresRepo.remove(s.id);
      await examinationsRepo.remove(exam!.id);
      router.back();
    });
  }

  return (
    <ScreenShell title="Examination">
      <Card>
        <Text style={styles.title}>{exam.title}</Text>
        <Text style={styles.meta}>
          Subject {exam.subject} · {batches.find((b) => b.id === exam.batchId)?.name} · {fmtDate(exam.date)} · {exam.totalItems} items
        </Text>
        <Text style={styles.label}>Status</Text>
        <ChipRow>
          {STATUS_ORDER.map((s) => (
            <Chip key={s} label={STATUS_LABEL[s]} selected={exam.status === s} onPress={() => setStatus(s)} />
          ))}
        </ChipRow>
      </Card>

      <Card>
        <H2>Scores ({roster.filter((t) => scoreOf(t.id)).length} of {roster.length})</H2>
        <Text style={styles.meta}>
          Type each trainee's answers as letters, for example ABCDDCBA. Use - for a blank answer. You can also use the Scan tab.
        </Text>
        {roster.length === 0 && <EmptyText>No trainees in this batch yet.</EmptyText>}
        {roster.map((t) => {
          const s = scoreOf(t.id);
          const value = drafts[t.id] ?? s?.answers.join('') ?? '';
          const dirty = drafts[t.id] !== undefined;
          return (
            <View key={t.id} style={styles.scoreRow}>
              <View style={styles.scoreHead}>
                <Text style={styles.name}>{t.name}</Text>
                {s && !dirty && <Text style={styles.pct}>{s.correct}/{s.total} · {s.percent}%</Text>}
              </View>
              <TextInput
                value={value}
                onChangeText={(v) => setDrafts((d) => ({ ...d, [t.id]: v }))}
                placeholder="Answers"
                placeholderTextColor={colors.muted}
                autoCapitalize="characters"
                autoCorrect={false}
                style={styles.input}
              />
              {dirty && (
                <View style={{ marginTop: 8 }}>
                  <PrimaryButton label="Save score" onPress={() => saveFor(t)} />
                </View>
              )}
            </View>
          );
        })}
      </Card>

      <Card>
        <H2>Questions (AI extraction)</H2>
        <Text style={styles.meta}>
          Upload the examination as a PDF or image and the backend extracts the questions. Needs the backend URL in Settings.
        </Text>
        <GhostButton label={busy ? 'Working...' : 'Extract questions from file'} onPress={extract} disabled={busy} />
        {!!exam.questions?.length && (
          <View style={{ marginTop: 12 }}>
            <Text style={styles.label}>{exam.questions.length} questions extracted</Text>
            {exam.questions.slice(0, 5).map((q) => (
              <Text key={q.number} style={styles.q} numberOfLines={2}>
                {q.number}. {q.text}
              </Text>
            ))}
          </View>
        )}
      </Card>

      <GhostButton
        label="Share results (CSV)"
        onPress={() => Share.share({ title: exam.title, message: examCsv(exam, trainees, batches, scores) })}
      />
      <View style={{ height: 10 }} />
      <GhostButton label="Delete examination" onPress={remove} />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  meta: { fontSize: 12, color: colors.muted, marginTop: 4, marginBottom: 10, lineHeight: 18 },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 6, marginTop: 4 },
  scoreRow: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 12 },
  scoreHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  name: { fontSize: 14, fontWeight: '700', color: colors.text },
  pct: { fontSize: 12, fontWeight: '700', color: colors.primary },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: colors.text,
    backgroundColor: '#fff',
    letterSpacing: 1,
  },
  q: { fontSize: 12, color: colors.text, marginTop: 6, lineHeight: 17 },
});
