// Pass-likelihood ESTIMATE from a trainee's mock-exam history.
//
// This is a transparent heuristic, not a trained machine-learning model: it needs real
// historical outcomes (mock scores AND whether each trainee actually passed PhilNITS FE)
// before a model can be trained. Keep this function's signature and swap the body for a
// call to your trained model once you have that data.

const PASS_MARK = 60; // PhilNITS FE passes at 600/1000 per subject

export interface Prediction {
  probability: number; // 0..1
  average: number; // recency-weighted average percent
  trend: number; // points gained per exam
  samples: number;
  level: 'likely' | 'borderline' | 'at_risk';
  confidence: 'low' | 'medium' | 'high';
}

/** @param percents a trainee's scores for one subject, oldest first */
export function predictPass(percents: number[]): Prediction | null {
  const n = percents.length;
  if (n === 0) return null;

  let weighted = 0;
  let weights = 0;
  percents.forEach((p, i) => {
    weighted += p * (i + 1); // newer exams count more
    weights += i + 1;
  });
  const average = weighted / weights;
  const trend = n >= 2 ? (percents[n - 1] - percents[0]) / (n - 1) : 0;
  const projected = average + trend * 0.5;

  const probability = 1 / (1 + Math.exp(-(projected - PASS_MARK) / 8));
  const level = probability >= 0.7 ? 'likely' : probability >= 0.4 ? 'borderline' : 'at_risk';
  const confidence = n >= 5 ? 'high' : n >= 3 ? 'medium' : 'low';

  return {
    probability,
    average: Math.round(average * 10) / 10,
    trend: Math.round(trend * 10) / 10,
    samples: n,
    level,
    confidence,
  };
}
