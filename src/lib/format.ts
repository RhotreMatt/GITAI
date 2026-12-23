import type { ExamStatus } from '../types';

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const fmtShort = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export const STATUS_LABEL: Record<ExamStatus, string> = {
  draft: 'Draft',
  for_review: 'For Review',
  completed: 'Completed',
  approved: 'Approved',
};

export const STATUS_ORDER: ExamStatus[] = ['draft', 'for_review', 'completed', 'approved'];
