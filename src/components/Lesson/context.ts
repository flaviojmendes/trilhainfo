import { createContext, useContext } from 'react';
import { CodeLanguage, updateRhythm, useRhythmStore } from '../../lessons/progress';
import { LessonBlock } from '../../lessons/types';

export const LessonContext = createContext<{
  lessonId: string;
  /** The language this trail has taught so far. */
  language?: CodeLanguage;
}>({ lessonId: 'avulsa' });

export const useLessonId = () => useContext(LessonContext).lessonId;

/** What the learner chose, in any lesson, or the language of the trail they are in. */
export function useCodeLanguage(): [CodeLanguage, (language: CodeLanguage) => void] {
  const { language = 'python' } = useContext(LessonContext);
  const chosen = useRhythmStore().language;
  return [
    chosen === 'python' || chosen === 'javascript' ? chosen : language,
    (next) => updateRhythm((store) => ({ ...store, language: next })),
  ];
}

export type Block<T extends LessonBlock['type']> = Extract<LessonBlock, { type: T }>;
