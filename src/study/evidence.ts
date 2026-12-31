import { isSolved, LessonRecord, LessonStore, ReviewStore, RhythmStore } from '../lessons/progress';
import { weeksMet } from './rhythm';

/** Reading is not knowing: each lesson shows three separate signs, and none implies the next. */
export interface Evidence {
  /** Went through the lesson. */
  finished: boolean;
  /** Solved every runnable exercise. */
  practiced: boolean;
  /** Recalled every card at least three days apart. */
  remembered: boolean;
  /** Exercises solved without opening the solution. */
  alone: number;
  labs: number;
}

const firmBox = 3;

const solvedAlone = (record: LessonRecord | undefined) =>
  (record?.labs || []).filter((key) => record?.answers[key] && isSolved(record, key)).length;

export function lessonEvidence(
  lessonId: string,
  record: LessonRecord | undefined,
  review: ReviewStore,
): Evidence {
  const labs = record?.labs || [];
  const cards = Object.entries(review.cards).filter(([key]) => key.startsWith(`${lessonId}:`));
  return {
    finished: !!record?.done,
    practiced: labs.length > 0 && labs.every((key) => isSolved(record, key)),
    remembered: cards.length > 0 && cards.every(([, card]) => card.box >= firmBox),
    alone: solvedAlone(record),
    labs: labs.length,
  };
}

export interface Totals {
  lessons: number;
  /** Runnable exercises solved without opening the solution. */
  alone: number;
  /** Cards recalled after at least three days. */
  firm: number;
  weeks: number;
}

export function totals(lessons: LessonStore, review: ReviewStore, rhythm: RhythmStore): Totals {
  const records = Object.values(lessons.lessons);
  return {
    lessons: records.filter((record) => record.done).length,
    alone: records.reduce((sum, record) => sum + solvedAlone(record), 0),
    firm: Object.values(review.cards).filter((card) => card.box >= firmBox).length,
    weeks: weeksMet(rhythm),
  };
}

export interface Milestone {
  id: string;
  title: string;
  /** What it proves, in the learner's terms. */
  text: string;
  measure: keyof Totals;
  target: number;
}

export const milestones: Milestone[] = [
  {
    id: 'primeira-aula',
    title: 'Saiu do lugar',
    text: 'Você terminou a primeira aula.',
    measure: 'lessons',
    target: 1,
  },
  {
    id: 'primeiro-codigo',
    title: 'Funcionou, e foi você',
    text: 'Resolveu um exercício de código sem abrir a solução.',
    measure: 'alone',
    target: 1,
  },
  {
    id: 'primeira-semana',
    title: 'Ritmo encontrado',
    text: 'Cumpriu a sua meta de dias numa semana.',
    measure: 'weeks',
    target: 1,
  },
  {
    id: 'memoria-10',
    title: 'Ficou na memória',
    text: 'Lembrou de 10 cartões depois de dias sem ver.',
    measure: 'firm',
    target: 10,
  },
  {
    id: 'codigo-10',
    title: 'Dez problemas resolvidos',
    text: 'Dez exercícios de código sem abrir a solução.',
    measure: 'alone',
    target: 10,
  },
  {
    id: 'aulas-15',
    title: 'Base construída',
    text: 'Quinze aulas concluídas.',
    measure: 'lessons',
    target: 15,
  },
  {
    id: 'um-mes',
    title: 'Um mês de constância',
    text: 'Quatro semanas com a meta cumprida, seguidas ou não.',
    measure: 'weeks',
    target: 4,
  },
  {
    id: 'codigo-30',
    title: 'Quem conserta, entende',
    text: 'Trinta exercícios de código sem abrir a solução.',
    measure: 'alone',
    target: 30,
  },
  {
    id: 'memoria-60',
    title: 'Vocabulário de quem é da área',
    text: 'Sessenta cartões firmes na memória.',
    measure: 'firm',
    target: 60,
  },
  {
    id: 'aulas-35',
    title: 'Caminho longo, passo firme',
    text: 'Trinta e cinco aulas concluídas.',
    measure: 'lessons',
    target: 35,
  },
  {
    id: 'codigo-60',
    title: 'Pronto para código dos outros',
    text: 'Sessenta exercícios de código sem abrir a solução.',
    measure: 'alone',
    target: 60,
  },
  {
    id: 'tres-meses',
    title: 'Três meses de constância',
    text: 'Doze semanas com a meta cumprida, seguidas ou não.',
    measure: 'weeks',
    target: 12,
  },
];

export const reachedMilestones = (value: Totals) =>
  milestones.filter((milestone) => value[milestone.measure] >= milestone.target);

/** The closest one still open, so there is always a single next target. */
export function nextMilestone(value: Totals): Milestone | undefined {
  return milestones
    .filter((milestone) => value[milestone.measure] < milestone.target)
    .sort((a, b) => value[b.measure] / b.target - value[a.measure] / a.target)[0];
}
