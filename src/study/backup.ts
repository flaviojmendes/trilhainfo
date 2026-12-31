import { draftStoreKey } from '../lessons/drafts';
import { lessonStoreKey, reviewStoreKey, rhythmStoreKey } from '../lessons/progress';

/** Progress lives only in this browser, so the learner can carry it as a file. */
const fixedKeys = [
  lessonStoreKey,
  reviewStoreKey,
  rhythmStoreKey,
  draftStoreKey,
  'trilha-progress:v1',
];
const isStudyKey = (key: string) => fixedKeys.includes(key) || key.startsWith('trilha-study:v1:');

export function exportProgress(): string {
  const data: Record<string, unknown> = {};
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (!key || !isStudyKey(key)) continue;
    try {
      data[key] = JSON.parse(localStorage.getItem(key) || 'null');
    } catch {
      /* An unreadable record is left out. */
    }
  }
  return JSON.stringify({ app: 'trilha-info', version: 1, data }, null, 2);
}

/** Replaces what this browser has. Returns false, changing nothing, when the file is not ours. */
export function importProgress(text: string): boolean {
  let entries: Array<[string, unknown]>;
  try {
    const file = JSON.parse(text);
    if (file?.app !== 'trilha-info' || file.version !== 1 || typeof file.data !== 'object')
      return false;
    entries = Object.entries(file.data || {});
  } catch {
    return false;
  }
  if (!entries.length) return false;
  if (!entries.every(([key, value]) => isStudyKey(key) && !!value && typeof value === 'object'))
    return false;
  try {
    entries.forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value)));
  } catch {
    return false;
  }
  return true;
}
