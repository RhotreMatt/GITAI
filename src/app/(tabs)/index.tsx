import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import ScreenShell from '../../components/ScreenShell';
import { Bar, Card, EmptyText, GhostButton, H2, ListRow, PrimaryButton, StatusBadge } from '../../components/ui';
import { currentUser } from '../../config/modules';
import { useAppData } from '../../hooks/useAppData';
import { missedByQuestion, summarize } from '../../lib/analytics';
import { fmtDate, fmtShort } from '../../lib/format';
import { colors } from '../../theme';

export default function Dashboard() {
  const router = useRouter();
  const { batches, trainees, exams, scores, loading } = useAppData();
  const go = (href: string) => router.navigate(href as never);

  const newestFirst = [...exams].sort((a, b) => b.date.localeCompare(a.date));
  const processed = exams.filter((e) => e.status === 'completed' || e.status === 'approved').length;
  const overall = summarize(scores);
  const scoresOf = (examId: string) => scores.filter((s) => s.examinationId === examId);

  // The newest exam that has not been completed yet counts as "in progress".
  const inProgress = newestFirst.find((e) => e.status === 'draft' || e.status === 'for_review');
  const rosterSize = inProgress ? trainees.filter((t) => t.batchId === inProgress.batchId).length : 0;
  const done = inProgress ? scoresOf(inProgress.id).length : 0;

  // Average score per exam, oldest to newest, for the trend chart.
  const trend = [...exams]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({ exam: e, s: summarize(scoresOf(e.id)) }))
    .filter((x) => x.s)
    .slice(-6);

  // Most missed questions of the latest exam that has scores.
  const latestScored = newestFirst.find((e) => scoresOf(e.id).length > 0);
  const missed = latestScored ? missedByQuestion(latestScored, scoresOf(latestScored.id)).slice(0, 3) : [];

  const stats = [
    { label: 'Total Trainees', value: String(trainees.length), note: `Across ${batches.length} batches` },
    { label: 'Training Batches', value: String(batches.length), note: 'Active' },
    { label: 'Total Examinations', value: String(exams.length), note: 'All subjects' },
    { label: 'Examinations Processed', value: String(processed), note: 'Completed or approved' },
    { label: 'Average Mock Score', value: overall ? `${overall.avg}%` : '—', note: overall ? `${overall.count} answer sheets` : 'No scores yet' },
  ];

  return (
    <ScreenShell title="Dashboard" showBack={false}>
      <Text style={styles.eyebrow}>INSTRUCTOR WORKSPACE</Text>
      <Text style={styles.h1}>Dashboard</Text>
      <Text style={styles.sub}>Welcome back, {currentUser.name.split(' ')[0]}. Here's where your examinations stand.</Text>

      <View style={styles.actions}>
        <View style={{ flex: 1 }}>
          <GhostButton label="Examination results" onPress={() => go('/results')} />
        </View>
        <View style={{ flex: 1 }}>
          <PrimaryButton label="Create examination" onPress={() => router.push('/exam/new' as never)} />
        </View>
      </View>

      {!loading && exams.length === 0 && trainees.length === 0 && (
        <Card>
          <H2>Nothing here yet</H2>
          <EmptyText>
            Add a batch and trainees from the menu, or open Menu → Settings → Load demo data to see the
            dashboard filled in.
          </EmptyText>
        </Card>
      )}

      {inProgress && (
        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>EXAMINATION IN PROGRESS</Text>
          <Text style={styles.heroTitle}>{inProgress.title}</Text>
          <Text style={styles.heroSub}>
            {batches.find((b) => b.id === inProgress.batchId)?.name} / {done} of {rosterSize} answer sheets processed
          </Text>
          <Pressable style={styles.heroBtn} onPress={() => go('/scan')}>
            <Text style={styles.heroBtnText}>Open scanner  →</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.statGrid}>
        {stats.map((st) => (
          <View key={st.label} style={styles.stat}>
            <Text style={styles.statLabel}>{st.label}</Text>
            <Text style={styles.statValue}>{st.value}</Text>
            <Text style={styles.statNote}>{st.note}</Text>
          </View>
        ))}
      </View>

      <Card>
        <H2>Performance overview</H2>
        <Text style={styles.cardSub}>Average mock score per examination</Text>
        {trend.length === 0 ? (
          <EmptyText>Scores will appear here after the first examination is scored.</EmptyText>
        ) : (
          <View style={styles.chart}>
            {trend.map(({ exam, s }) => (
              <View key={exam.id} style={styles.chartCol}>
                <Text style={styles.chartVal}>{Math.round(s!.avg)}</Text>
                <View style={[styles.chartBar, { height: Math.max(4, (s!.avg / 100) * 90) }]} />
                <Text style={styles.chartLabel}>{fmtShort(exam.date)}</Text>
              </View>
            ))}
          </View>
        )}
      </Card>

      <Card>
        <H2>Frequently missed questions</H2>
        <Text style={styles.cardSub}>{latestScored ? latestScored.title : 'Latest scored examination'}</Text>
        {missed.length === 0 ? (
          <EmptyText>No scored examinations yet.</EmptyText>
        ) : (
          missed.map((m) => (
            <View key={m.number} style={styles.missRow}>
              <Text style={styles.missName}>Question {m.number}</Text>
              <Bar pct={m.pct} />
              <Text style={styles.missPct}>{m.pct}%</Text>
            </View>
          ))
        )}
      </Card>

      <Card>
        <H2>Recent examinations</H2>
        {newestFirst.length === 0 && <EmptyText>No examinations yet.</EmptyText>}
        {newestFirst.slice(0, 4).map((e) => (
          <ListRow
            key={e.id}
            title={e.title}
            subtitle={`Subject ${e.subject} · ${batches.find((b) => b.id === e.batchId)?.name ?? ''} · ${fmtDate(e.date)}`}
            right={<StatusBadge status={e.status} />}
            onPress={() => router.push(`/exam/${e.id}` as never)}
          />
        ))}
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontSize: 10, fontWeight: '700', color: colors.primary, letterSpacing: 0.6 },
  h1: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 4 },
  sub: { fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 14 },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  hero: { backgroundColor: colors.hero, borderRadius: 14, padding: 18, marginBottom: 16 },
  heroEyebrow: { color: '#C9CCF5', fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 6 },
  heroSub: { color: '#C9CCF5', fontSize: 12, marginTop: 4 },
  heroBtn: { backgroundColor: '#fff', borderRadius: 8, paddingVertical: 11, paddingHorizontal: 16, alignSelf: 'flex-start', marginTop: 14 },
  heroBtnText: { color: colors.hero, fontWeight: '700', fontSize: 13 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  stat: { flexGrow: 1, flexBasis: '45%', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14 },
  statLabel: { fontSize: 11, color: colors.muted },
  statValue: { fontSize: 28, fontWeight: '800', color: colors.text, marginVertical: 4 },
  statNote: { fontSize: 11, color: colors.primary },
  cardSub: { fontSize: 12, color: colors.muted, marginTop: -6, marginBottom: 12 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 130 },
  chartCol: { alignItems: 'center', flex: 1 },
  chartVal: { fontSize: 11, fontWeight: '700', color: colors.text, marginBottom: 4 },
  chartBar: { width: 22, borderRadius: 4, backgroundColor: colors.primary },
  chartLabel: { fontSize: 10, color: colors.muted, marginTop: 6 },
  missRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  missName: { width: 96, fontSize: 12, color: colors.muted },
  missPct: { width: 40, textAlign: 'right', fontSize: 12, fontWeight: '700', color: colors.text },
});
