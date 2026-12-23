export interface Batch {
  id: string;
  name: string; // e.g. "ACTION 26-A"
}

export interface Trainee {
  id: string;
  name: string;
  batchId: string;
}

export type ExamStatus = 'draft' | 'for_review' | 'completed' | 'approved';

export interface ExtractedQuestion {
  number: number;
  text: string;
  choices?: string[];
  answer?: string | null;
}

export interface Examination {
  id: string;
  title: string;
  subject: 'A' | 'B';
  batchId: string;
  date: string; // ISO
  totalItems: number;
  answerKey: string[]; // one letter per item, e.g. ['A','C','B']
  status: ExamStatus;
  questions?: ExtractedQuestion[]; // filled by AI extraction
}

export interface Score {
  id: string;
  examinationId: string;
  traineeId: string;
  answers: string[]; // '-' means blank
  correct: number;
  total: number;
  percent: number;
  createdAt: string; // ISO
}
