import { useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

import ScreenShell from '../../components/ScreenShell';
import { Card, Chip, ChipRow, EmptyText, Field, GhostButton, H2, PrimaryButton } from '../../components/ui';
import { saveScore } from '../../data/scores';
import { useAppData } from '../../hooks/useAppData';
import { getApiUrl, recognizeSheet } from '../../lib/api';
import { parseAnswers } from '../../lib/grading';
import { errorMessage, notify } from '../../lib/notify';
import { colors } from '../../theme';

export default function Scan() {
  const { trainees, exams, scores, reload } = useAppData();
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);

  const [examId, setExamId] = useState<string | null>(null);
  const [traineeId, setTraineeId] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [answersText, setAnswersText] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const openExams = exams.filter((e) => e.status !== 'approved').sort((a, b) => b.date.localeCompare(a.date));
  const exam = exams.find((e) => e.id === examId);
  const roster = exam ? trainees.filter((t) => t.batchId === exam.batchId) : [];
  const isScored = (tid: string) => !!exam && scores.some((s) => s.examinationId === exam.id && s.traineeId === tid);
  const parsedCount = parseAnswers(answersText).length;

  function reset() {
    setPhoto(null);
    setAnswersText('');
    setNote('');
  }

  async function capture() {
    if (!camera.current || !exam) return;
    const pic = await camera.current.takePictureAsync({ quality: 0.6 });
    if (!pic) return;
    setPhoto(pic.uri);
    setBusy(true);
    try {
      if (await getApiUrl()) {
        const answers = await recognizeSheet(pic.uri, exam.totalItems);
        setAnswersText(answers.join(''));
        setNote('Answers were read by the sheet-reading service. Check them against the photo before saving.');
      } else {
        setNote('Sheet reading is not set up yet (Settings → backend URL). Type the answers you can see on the photo. Use - for blank.');
      }
    } catch (e) {
      setNote(`Sheet reading failed: ${errorMessage(e)}. Enter the answers manually.`);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!exam || !traineeId) return;
    try {
      const s = await saveScore(exam, traineeId, answersText);
      await reload();
      notify('Saved', `${s.correct}/${s.total} correct (${s.percent}%).`);
      // Move on to the next trainee who has no score yet.
      const next = roster.find((t) => t.id !== traineeId && !isScored(t.id));
      setTraineeId(next ? next.id : null);
      reset();
    } catch (e) {
      notify('Cannot save', errorMessage(e));
    }
  }

  return (
    <ScreenShell title="Answer Sheet Scanner" showBack={false}>
      <Card>
        <H2>1. Choose examination</H2>
        {openExams.length === 0 && <EmptyText>Create an examination first (Examinations tab).</EmptyText>}
        <ChipRow>
          {openExams.map((e) => (
            <Chip
              key={e.id}
              label={e.title}
              selected={examId === e.id}
              onPress={() => {
                setExamId(e.id);
                setTraineeId(null);
                reset();
              }}
            />
          ))}
        </ChipRow>

        {exam && (
          <>
            <View style={{ height: 8 }} />
            <H2>2. Choose trainee</H2>
            {roster.length === 0 && <EmptyText>This batch has no trainees yet.</EmptyText>}
            <ChipRow>
              {roster.map((t) => (
                <Chip
                  key={t.id}
                  label={`${t.name}${isScored(t.id) ? ' ✓' : ''}`}
                  selected={traineeId === t.id}
                  onPress={() => {
                    setTraineeId(t.id);
                    reset();
                  }}
                />
              ))}
            </ChipRow>
          </>
        )}
      </Card>

      {exam && traineeId && !photo && (
        <Card>
          <H2>3. Capture the answer sheet</H2>
          {!permission ? (
            <EmptyText>Checking camera permission...</EmptyText>
          ) : !permission.granted ? (
            <>
              <EmptyText>The camera is needed to capture answer sheets.</EmptyText>
              <PrimaryButton label="Allow camera" onPress={requestPermission} />
            </>
          ) : (
            <>
              <CameraView ref={camera} style={styles.camera} facing="back" />
              <View style={{ height: 12 }} />
              <PrimaryButton label="Capture" onPress={capture} />
            </>
          )}
          <View style={{ height: 8 }} />
          <GhostButton label="Skip the photo and type answers" onPress={() => setPhoto('manual')} />
        </Card>
      )}

      {exam && traineeId && photo && (
        <Card>
          <H2>3. Review and save</H2>
          {photo !== 'manual' && <Image source={{ uri: photo }} style={styles.photo} resizeMode="contain" />}
          {busy ? <Text style={styles.note}>Reading the sheet...</Text> : !!note && <Text style={styles.note}>{note}</Text>}
          <Field
            label="Answers"
            placeholder="ABCD..."
            autoCapitalize="characters"
            autoCorrect={false}
            multiline
            value={answersText}
            onChangeText={setAnswersText}
            hint={`${parsedCount} of ${exam.totalItems} answers`}
          />
          <PrimaryButton label="Save score" onPress={save} disabled={busy || parsedCount !== exam.totalItems} />
          <View style={{ height: 8 }} />
          <GhostButton label="Retake / cancel" onPress={reset} />
        </Card>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  camera: { height: 380, borderRadius: 12, overflow: 'hidden' },
  photo: { height: 260, borderRadius: 10, backgroundColor: '#000', marginBottom: 12 },
  note: { fontSize: 12, color: colors.muted, marginBottom: 12, lineHeight: 18 },
});
