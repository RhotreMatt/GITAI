import type { Batch, Examination, Score, Trainee } from '../types';

const esc = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const line = (cells: (string | number)[]) => cells.map(esc).join(',');

export function examCsv(exam: Examination, trainees: Trainee[], batches: Batch[], scores: Score[]) {
  const batch = batches.find((b) => b.id === exam.batchId)?.name ?? '';
  const rows = [line(['Trainee', 'Batch', 'Correct', 'Total', 'Percent', 'Answers'])];
  trainees
    .filter((t) => t.batchId === exam.batchId)
    .forEach((t) => {
      const s = scores.find((x) => x.examinationId === exam.id && x.traineeId === t.id);
      rows.push(
        s
          ? line([t.name, batch, s.correct, s.total, s.percent, s.answers.join('')])
          : line([t.name, batch, '', exam.totalItems, '', '(not scored)']),
      );
    });
  return rows.join('\n');
}

export function consolidatedCsv(exams: Examination[], trainees: Trainee[], batches: Batch[], scores: Score[]) {
  const sorted = [...exams].sort((a, b) => a.date.localeCompare(b.date));
  const rows = [line(['Trainee', 'Batch', ...sorted.map((e) => e.title), 'Average'])];
  trainees.forEach((t) => {
    const cells = sorted.map((e) => scores.find((s) => s.examinationId === e.id && s.traineeId === t.id)?.percent);
    const present = cells.filter((c): c is number => c !== undefined);
    const avg = present.length ? Math.round((present.reduce((a, b) => a + b, 0) / present.length) * 10) / 10 : '';
    rows.push(
      line([
        t.name,
        batches.find((b) => b.id === t.batchId)?.name ?? '',
        ...cells.map((c) => (c === undefined ? '' : c)),
        avg,
      ]),
    );
  });
  return rows.join('\n');
}
