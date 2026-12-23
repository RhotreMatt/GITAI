import AsyncStorage from '@react-native-async-storage/async-storage';

import { createCollection } from './collection';
import type { Batch, Examination, Score, Trainee } from '../types';

const KEYS = {
  batches: 'actionai.batches',
  trainees: 'actionai.trainees',
  examinations: 'actionai.examinations',
  scores: 'actionai.scores',
};

// One repository per kind of record.
export const batchesRepo = createCollection<Batch>(KEYS.batches);
export const traineesRepo = createCollection<Trainee>(KEYS.trainees);
export const examinationsRepo = createCollection<Examination>(KEYS.examinations);
export const scoresRepo = createCollection<Score>(KEYS.scores);

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
