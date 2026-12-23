import { batchesRepo, clearAllData, examinationsRepo, scoresRepo, traineesRepo } from './repos';
import { grade } from '../lib/grading';
import type { Batch, ExamStatus, Trainee } from '../types';

// Small deterministic random generator so the demo data is the same every time.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CHOICES = ['A', 'B', 'C', 'D'];
const DAY = 86400000;

/** Replaces all data with a realistic demo set so every screen has something to show. */
export async function loadDemoData(): Promise<void> {
  await clearAllData();
  const rand = rng(42);

  const a = await batchesRepo.add({ name: 'ACTION 26-A' });
  const b = await batchesRepo.add({ name: 'ACTION 26-B' });

  const names = ['Ana Reyes', 'Ben Cruz', 'Carla Santos', 'Diego Lim', 'Elena Tan', 'Felix Ong', 'Gina Lopez', 'Hugo Ramos', 'Iris Chua', 'Jon Bautista'];
  const people: Trainee[] = [];
  for (let i = 0; i < names.length; i++) {
    people.push(await traineesRepo.add({ name: names[i], batchId: i < 6 ? a.id : b.id }));
  }
  const ability = people.map(() => 0.45 + rand() * 0.4);

  const specs: { title: string; subject: 'A' | 'B'; batch: Batch; days: number; status: ExamStatus; scored: number }[] = [
    { title: 'FE Subject A · Mock 01', subject: 'A', batch: a, days: 40, status: 'approved', scored: 6 },
    { title: 'FE Subject B · Mock 01', subject: 'B', batch: a, days: 26, status: 'completed', scored: 6 },
    { title: 'FE Subject A · Mock 02', subject: 'A', batch: a, days: 12, status: 'for_review', scored: 3 },
    { title: 'Network Fundamentals', subject: 'A', batch: b, days: 20, status: 'approved', scored: 4 },
  ];

  for (let si = 0; si < specs.length; si++) {
    const sp = specs[si];
    const key = Array.from({ length: 20 }, () => CHOICES[Math.floor(rand() * 4)]);
    const exam = await examinationsRepo.add({
      title: sp.title,
      subject: sp.subject,
      batchId: sp.batch.id,
      date: new Date(Date.now() - sp.days * DAY).toISOString(),
      totalItems: 20,
      answerKey: key,
      status: sp.status,
    });

    const roster = people.filter((p) => p.batchId === sp.batch.id).slice(0, sp.scored);
    for (const p of roster) {
      const skill = Math.min(0.95, ability[people.indexOf(p)] + si * 0.03);
      const answers = key.map((k, i) => {
        const hard = i % 5 === 0 ? 0.25 : 0; // every 5th question is harder
        if (rand() < 0.03) return '-';
        if (rand() < skill - hard) return k;
        const wrong = CHOICES.filter((c) => c !== k);
        return wrong[Math.floor(rand() * wrong.length)];
      });
      const g = grade(key, answers);
      await scoresRepo.add({
        examinationId: exam.id,
        traineeId: p.id,
        answers,
        correct: g.correct,
        total: g.total,
        percent: g.percent,
        createdAt: exam.date,
      });
    }
  }
}
