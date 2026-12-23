import { scoresRepo } from './repos';
import { grade, parseAnswers } from '../lib/grading';
import type { Examination, Score } from '../types';

/**
 * Grades typed answers against the exam's key and stores the result
 * (replacing any earlier score for the same trainee and exam).
 */
export async function saveScore(exam: Examination, traineeId: string, text: string): Promise<Score> {
  const answers = parseAnswers(text);
  if (answers.length !== exam.totalItems) {
    throw new Error(
      `Expected ${exam.totalItems} answers but found ${answers.length}. Use "-" for a blank answer.`,
    );
  }
  const g = grade(exam.answerKey, answers);
  const data = {
    examinationId: exam.id,
    traineeId,
    answers,
    correct: g.correct,
    total: g.total,
    percent: g.percent,
    createdAt: new Date().toISOString(),
  };
  const existing = (await scoresRepo.all()).find(
    (s) => s.examinationId === exam.id && s.traineeId === traineeId,
  );
  if (existing) {
    await scoresRepo.update(existing.id, data);
    return { ...existing, ...data };
  }
  return scoresRepo.add(data);
}
