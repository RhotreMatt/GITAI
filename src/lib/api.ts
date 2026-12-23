import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import type { ExtractedQuestion } from '../types';

// The backend (see /backend) does the heavy AI work: question extraction and sheet reading.
const KEY = 'actionai.apiUrl';

export async function getApiUrl(): Promise<string> {
  const v = (await AsyncStorage.getItem(KEY)) ?? '';
  return v.trim().replace(/\/+$/, '');
}

export async function setApiUrl(url: string): Promise<void> {
  await AsyncStorage.setItem(KEY, url.trim());
}

interface UploadFile {
  uri: string;
  name: string;
  type: string;
}

async function appendFile(form: FormData, field: string, file: UploadFile) {
  if (Platform.OS === 'web') {
    const blob = await (await fetch(file.uri)).blob();
    form.append(field, blob, file.name);
  } else {
    // React Native accepts this object shape for file uploads.
    form.append(field, { uri: file.uri, name: file.name, type: file.type } as unknown as Blob);
  }
}

async function post(path: string, form: FormData) {
  const base = await getApiUrl();
  if (!base) throw new Error('Set the backend URL in Settings first.');
  const res = await fetch(`${base}${path}`, { method: 'POST', body: form });
  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.json()).detail ?? '';
    } catch {}
    throw new Error(`Server returned ${res.status}${detail ? `: ${detail}` : ''}`);
  }
  return res.json();
}

/** Upload an examination file (PDF or image); the backend returns the questions it found. */
export async function extractQuestions(file: UploadFile): Promise<ExtractedQuestion[]> {
  const form = new FormData();
  await appendFile(form, 'file', file);
  const json = await post('/extract', form);
  return json.questions ?? [];
}

/** Upload a photo of an answer sheet; the backend returns one letter per item. */
export async function recognizeSheet(uri: string, totalItems: number): Promise<string[]> {
  const form = new FormData();
  await appendFile(form, 'file', { uri, name: 'sheet.jpg', type: 'image/jpeg' });
  form.append('total_items', String(totalItems));
  const json = await post('/omr', form);
  return json.answers ?? [];
}
