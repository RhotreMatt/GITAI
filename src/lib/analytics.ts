import type { Examination, Score } from '../types';

const round1 = (n: number) => Math.round(n * 10) / 10;

export function summarize(scores: Score[]) {
  if (scores.length === 0) return null;
  const p = scores.map((s) => s.percent);
  return {
    count: p.length,
    avg: round1(p.reduce((a, b) => a + b, 0) / p.length),
    high: Math.max(...p),
    low: Math.min(...p),
  };
}

/** Per-question miss rate, worst first. A blank answer counts as missed. */
export function missedByQuestion(exam: Examination, scores: Score[]) {
  const attempts = scores.length;
  return exam.answerKey
    .map((key, i) => {
      const missed = scores.filter((s) => s.answers[i] !== key).length;
      return {
        number: i + 1,
        missed,
        attempts,
        pct: attempts ? Math.round((missed / attempts) * 100) : 0,
      };
    })
    .sort((a, b) => b.pct - a.pct || a.number - b.number);
}

const BUCKETS = [
  { label: '<50', min: 0, max: 50 },
  { label: '50s', min: 50, max: 60 },
  { label: '60s', min: 60, max: 70 },
  { label: '70s', min: 70, max: 80 },
  { label: '80s', min: 80, max: 90 },
  { label: '90+', min: 90, max: 101 },
];

export function distribution(scores: Score[]) {
  return BUCKETS.map((b) => ({
    label: b.label,
    count: scores.filter((s) => s.percent >= b.min && s.percent < b.max).length,
  }));
}
