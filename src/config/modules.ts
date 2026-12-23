import type { ComponentProps } from 'react';
import type { Feather } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof Feather>['name'];

export interface AppModule {
  id: string;
  title: string;
  icon: IconName;
  /** Where the menu sends the user. Tabs use short paths, other modules use /module/<id>. */
  href: string;
  summary: string;
  /** Shown only by the generic placeholder screen (modules without their own screen). */
  planned: string[];
}

// Placeholder user until real authentication is added.
export const currentUser = { name: 'Maria Santos', role: 'Instructor' };

/**
 * Single registry for every module. The burger menu reads this list.
 * To add a module: add an entry here, then create its route file.
 */
export const MODULES: AppModule[] = [
  { id: 'dashboard', title: 'Dashboard', icon: 'grid', href: '/', summary: 'Overview of trainees, batches and examinations.', planned: [] },
  { id: 'trainees', title: 'Trainees', icon: 'users', href: '/module/trainees', summary: 'Trainee records.', planned: [] },
  { id: 'batches', title: 'Training Batches', icon: 'layers', href: '/module/batches', summary: 'ACTION training batches.', planned: [] },
  { id: 'examinations', title: 'Examinations', icon: 'file-text', href: '/exams', summary: 'Create examinations, enter scores and extract questions.', planned: [] },
  { id: 'scanner', title: 'Answer Sheet Scanner', icon: 'maximize', href: '/scan', summary: 'Capture answer sheets with the camera.', planned: [] },
  { id: 'analytics', title: 'Examination Analytics', icon: 'bar-chart-2', href: '/results', summary: 'Missed questions and score distribution.', planned: [] },
  { id: 'predictions', title: 'Predictions', icon: 'trending-up', href: '/module/predictions', summary: 'Pass likelihood for PhilNITS FE Subject A and B.', planned: [] },
  { id: 'reports', title: 'Reports', icon: 'clipboard', href: '/module/reports', summary: 'Export consolidated examination records.', planned: [] },
  {
    id: 'users',
    title: 'User Management',
    icon: 'shield',
    href: '/module/users',
    summary: 'Manage who can use the system and what they can do.',
    planned: ['Instructor and admin accounts', 'Roles and permissions', 'Activity audit trail'],
  },
  { id: 'settings', title: 'Settings', icon: 'sliders', href: '/module/settings', summary: 'Backend connection and data tools.', planned: [] },
];

export function getModule(id: string | undefined): AppModule | undefined {
  return MODULES.find((m) => m.id === id);
}
