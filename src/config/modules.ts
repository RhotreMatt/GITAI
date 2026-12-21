import type { ComponentProps } from 'react';
import type { Feather } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof Feather>['name'];

export interface AppModule {
  id: string;
  title: string;
  icon: IconName;
  /** One-line description shown on the placeholder screen. */
  summary: string;
  /** Planned features, taken from the project overview. */
  planned: string[];
}

// Placeholder user until real authentication is added.
export const currentUser = { name: 'Maria Santos', role: 'Instructor' };

/**
 * Single registry for every module in the workspace.
 * The menu list, the placeholder screens and the tab shortcuts all read from here,
 * so adding a module means adding one entry to this array.
 */
export const MODULES: AppModule[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: 'grid',
    summary: 'A snapshot of trainees, batches and examination progress.',
    planned: [
      'Summary cards: trainees, batches, examinations processed',
      'Average mock exam score trend',
      'Recent examinations and activity feed',
    ],
  },
  {
    id: 'trainees',
    title: 'Trainees',
    icon: 'users',
    summary: 'Trainee records and their examination history.',
    planned: [
      'Trainee profiles and batch assignment',
      'Per-trainee score history',
      'Historical data used to train the pass-prediction models',
    ],
  },
  {
    id: 'batches',
    title: 'Training Batches',
    icon: 'layers',
    summary: 'Manage ACTION training batches and their schedules.',
    planned: [
      'Create and edit batches',
      'Batch rosters and progress overview',
      'Compare performance across batches',
    ],
  },
  {
    id: 'examinations',
    title: 'Examinations',
    icon: 'file-text',
    summary: 'Create examinations and let AI extract and analyze the questions.',
    planned: [
      'Upload examination files',
      'AI extraction and analysis of questions',
      'Answer key setup and review',
      'Examination status: draft, for review, completed, approved',
    ],
  },
  {
    id: 'scanner',
    title: 'Answer Sheet Scanner',
    icon: 'maximize',
    summary: 'Capture answer sheets with the phone camera and check them automatically.',
    planned: [
      'Camera capture of trainee answer sheets',
      'Optical mark recognition (OMR) to read answers',
      'Automatic checking and scoring',
      'Manual review of unclear marks',
    ],
  },
  {
    id: 'analytics',
    title: 'Examination Analytics',
    icon: 'bar-chart-2',
    summary: 'Find out which questions and topics trainees miss most often.',
    planned: [
      'Frequently missed questions and topics',
      'Score distribution per examination',
      'Performance trends over time',
    ],
  },
  {
    id: 'predictions',
    title: 'Predictions',
    icon: 'trending-up',
    summary: 'Estimate each trainee\u2019s likelihood of passing PhilNITS FE Subject A and Subject B.',
    planned: [
      'Machine learning models trained on historical outcomes',
      'Pass likelihood per trainee for Subject A and Subject B',
      'Flag trainees who need extra support',
    ],
  },
  {
    id: 'reports',
    title: 'Reports',
    icon: 'clipboard',
    summary: 'Consolidated examination records, ready to share or export.',
    planned: [
      'Generate reports per examination, batch or trainee',
      'Replace manual spreadsheet encoding',
      'Export to PDF and spreadsheet formats',
    ],
  },
  {
    id: 'users',
    title: 'User Management',
    icon: 'shield',
    summary: 'Manage who can use the system and what they can do.',
    planned: ['Instructor and admin accounts', 'Roles and permissions', 'Activity audit trail'],
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: 'sliders',
    summary: 'Application preferences and configuration.',
    planned: ['Profile and preferences', 'Examination defaults', 'Data and privacy options'],
  },
];

export function getModule(id: string | undefined): AppModule | undefined {
  return MODULES.find((m) => m.id === id);
}
