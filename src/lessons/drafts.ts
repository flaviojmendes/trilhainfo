import { useCallback, useEffect, useRef, useState } from 'react';
import { contentHash } from '../learning/hash';

/** What the learner typed in an exercise, so closing the tab never costs the work. */
interface Draft {
  value: string;
  /** Identifies the starter code; a rewritten exercise discards drafts of the old one. */
  base: string;
  savedAt: number;
}

export const draftStoreKey = 'trilha-drafts:v1';
const maxDrafts = 300;
const maxLength = 20000;

function readDrafts(): Record<string, Draft> {
  try {
    const value = JSON.parse(localStorage.getItem(draftStoreKey) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function writeDrafts(drafts: Record<string, Draft>) {
  const recent = Object.entries(drafts)
    .sort(([, a], [, b]) => b.savedAt - a.savedAt)
    .slice(0, maxDrafts);
  try {
    localStorage.setItem(draftStoreKey, JSON.stringify(Object.fromEntries(recent)));
  } catch {
    /* Storage can be full or unavailable; the exercise keeps working in this session. */
  }
}

export function readDraft(key: string, starter: string): string | undefined {
  const draft = readDrafts()[key];
  return draft && typeof draft.value === 'string' && draft.base === contentHash(starter)
    ? draft.value
    : undefined;
}

export function saveDraft(key: string, starter: string, value: string) {
  const { [key]: previous, ...others } = readDrafts();
  if (value === starter || value.length > maxLength) {
    if (previous) writeDrafts(others);
    return;
  }
  writeDrafts({ ...others, [key]: { value, base: contentHash(starter), savedAt: Date.now() } });
}

/** State that survives a reload. `restored` is true while the screen shows a recovered draft. */
export function useDraft(key: string, starter: string) {
  const [recovered] = useState(() => readDraft(key, starter));
  const [value, setValue] = useState(recovered ?? starter);
  const [restored, setRestored] = useState(recovered !== undefined);
  const [discarded, setDiscarded] = useState<string>();
  const latest = useRef(value);
  latest.current = value;

  useEffect(() => {
    const timer = window.setTimeout(() => saveDraft(key, starter, value), 500);
    return () => window.clearTimeout(timer);
  }, [key, starter, value]);

  useEffect(() => {
    const flush = () => saveDraft(key, starter, latest.current);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [key, starter]);

  const change = useCallback((next: string) => {
    setRestored(false);
    setDiscarded(undefined);
    setValue(next);
  }, []);
  const reset = useCallback(() => {
    setRestored(false);
    setDiscarded(latest.current === starter ? undefined : latest.current);
    setValue(starter);
  }, [starter]);
  /** Available right after a reset, until the learner types again. */
  const undoReset = discarded === undefined ? undefined : () => change(discarded);
  return { value, change, reset, undoReset, restored, touched: value !== starter };
}
