import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { batchesRepo, examinationsRepo, scoresRepo, traineesRepo } from '../data/repos';
import type { Batch, Examination, Score, Trainee } from '../types';

interface AppData {
  batches: Batch[];
  trainees: Trainee[];
  exams: Examination[];
  scores: Score[];
}

/** Loads every collection, and reloads whenever the screen regains focus. */
export function useAppData() {
  const [data, setData] = useState<AppData>({ batches: [], trainees: [], exams: [], scores: [] });
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [batches, trainees, exams, scores] = await Promise.all([
      batchesRepo.all(),
      traineesRepo.all(),
      examinationsRepo.all(),
      scoresRepo.all(),
    ]);
    setData({ batches, trainees, exams, scores });
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { ...data, loading, reload };
}
