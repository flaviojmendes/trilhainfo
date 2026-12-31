// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import { Course } from '../lessons/courses';
import { addDays, weekStart } from '../lessons/days';
import {
  finishLesson,
  LessonStore,
  readLessons,
  readRhythm,
  recordAnswer,
  recordSolved,
  ReviewStore,
  RhythmStore,
  updateLesson,
} from '../lessons/progress';
import { exportProgress, importProgress } from './backup';
import { lessonEvidence, milestones, nextMilestone, reachedMilestones, totals } from './evidence';
import {
  cardsPerSession,
  currentWeek,
  lessonLeft,
  nextLesson,
  todaySession,
  weeksLeft,
  weeksMet,
} from './rhythm';

const course: Course = {
  id: 'curso',
  title: 'Curso',
  groups: { a: 'g', b: 'g', c: 'g', x: 'g' },
  modules: [
    { title: 'Um', lessonIds: ['a', 'b'] },
    { title: 'Dois', lessonIds: ['c'] },
    { title: 'Extra', optional: true, lessonIds: ['x'] },
  ],
};
const rhythm = (days: string[], goal = 3): RhythmStore => ({
  schemaVersion: 1,
  goal,
  days: Object.fromEntries(days.map((day) => [day, { practices: 1 }])),
});
const done = (...ids: string[]): LessonStore => ({
  schemaVersion: 1,
  credited: [],
  lessons: Object.fromEntries(
    ids.map((id) => [id, { reached: 1, answers: {}, done: '2026-01-01' }]),
  ),
});
const noReview: ReviewStore = { schemaVersion: 1, cards: {} };

beforeEach(() => localStorage.clear());

it('a semana vai de segunda a domingo, também na virada do ano', () => {
  expect(weekStart('2026-12-31')).toBe('2026-12-28');
  expect(weekStart('2027-01-03')).toBe('2026-12-28');
  expect(weekStart('2027-01-04')).toBe('2027-01-04');
});

it('conta os dias da semana e reconhece a meta', () => {
  const week = currentWeek(rhythm(['2026-12-28', '2026-12-30', '2026-12-31']), '2026-12-31');
  expect(week.days.map((day) => day.studied)).toEqual([
    true,
    false,
    true,
    true,
    false,
    false,
    false,
  ]);
  expect(week).toMatchObject({ active: 3, met: true });
});

it('uma semana de descanso não apaga as semanas cumpridas', () => {
  const first = ['2026-11-02', '2026-11-03', '2026-11-04'];
  const later = first.map((day) => addDays(day, 21));
  expect(weeksMet(rhythm(first))).toBe(1);
  expect(weeksMet(rhythm([...first, ...later]))).toBe(2);
  expect(weeksMet(rhythm([...first, '2026-11-10']))).toBe(1);
});

it('continuar abre a aula em andamento, depois a próxima, sem empurrar o opcional', () => {
  expect(nextLesson(course, done())).toBe('a');
  expect(nextLesson(course, done(), 'c')).toBe('c');
  expect(nextLesson(course, done('b'), 'b')).toBe('c');
  expect(nextLesson(course, done('c'), 'c')).toBe('a');
  expect(nextLesson(course, done('a', 'b', 'c'), 'x')).toBeUndefined();
});

it('a sessão limita a revisão para caber no dia', () => {
  const cards = Object.fromEntries(
    Array.from({ length: 40 }, (_, index) => [`a:${index}`, { box: 1, due: '2026-12-01' }]),
  );
  const session = todaySession(
    { lessons: done('a'), review: { schemaVersion: 1, cards }, rhythm: rhythm([]) },
    course,
    '2026-12-31',
  );
  expect(session).toMatchObject({ cards: cardsPerSession, lessonId: 'b', reviewed: false });
});

it('diz em que parte a aula parou e quanto falta', () => {
  expect(lessonLeft(40, undefined)).toEqual({ minutes: 40 });
  expect(lessonLeft(40, { reached: 0, parts: 4, answers: {} })).toEqual({ minutes: 40 });
  expect(lessonLeft(40, { reached: 2, parts: 4, answers: {} })).toEqual({
    part: 3,
    parts: 4,
    minutes: 20,
  });
  expect(weeksLeft(course, done('a'), 2)).toBe(1);
  expect(weeksLeft(course, done(), 2)).toBe(2);
});

it('ler, praticar e lembrar são provas separadas', () => {
  updateLesson('a', (record) => ({ ...record, labs: ['s:0', 's:1'] }));
  finishLesson('a', 3);
  const read = () => lessonEvidence('a', readLessons().lessons.a, noReview);
  expect(read()).toMatchObject({ finished: true, practiced: false, remembered: false, alone: 0 });
  recordSolved('a', 's:0');
  recordAnswer('a', 's:1', false);
  recordSolved('a', 's:1');
  expect(read()).toMatchObject({ practiced: true, alone: 1, labs: 2 });
  const card = (box: number): ReviewStore => ({
    schemaVersion: 1,
    cards: { 'a:x': { box, due: '2026-12-31' }, 'ab:y': { box: 0, due: '2026-12-31' } },
  });
  expect(lessonEvidence('a', undefined, card(2)).remembered).toBe(false);
  expect(lessonEvidence('a', undefined, card(3)).remembered).toBe(true);
});

it('concluir duas vezes ou resolver de novo não infla o dia', () => {
  finishLesson('a', 3, '2026-12-31');
  finishLesson('a', 3, '2026-12-31');
  recordSolved('a', 's:0', '2026-12-31');
  recordSolved('a', 's:0', '2026-12-31');
  expect(readRhythm().days['2026-12-31']).toEqual({ lessons: 1, practices: 1 });
});

it('há sempre uma próxima conquista, a mais perto de sair', () => {
  const zero = totals(done(), noReview, rhythm([]));
  expect(reachedMilestones(zero)).toEqual([]);
  expect(nextMilestone(zero)?.target).toBe(1);
  expect(nextMilestone({ lessons: 14, alone: 1, firm: 0, weeks: 1 })?.id).toBe('aulas-15');
  expect(nextMilestone({ lessons: 99, alone: 99, firm: 99, weeks: 99 })).toBeUndefined();
  expect(new Set(milestones.map((item) => item.id)).size).toBe(milestones.length);
});

it('a cópia do progresso volta igual e um arquivo estranho não muda nada', () => {
  finishLesson('a', 3);
  localStorage.setItem('outro-site', '"segredo"');
  const copy = exportProgress();
  expect(copy).not.toContain('segredo');
  const before = JSON.stringify(readLessons());
  localStorage.clear();
  expect(importProgress(copy)).toBe(true);
  expect(JSON.stringify(readLessons())).toBe(before);
  for (const wrong of [
    '',
    '{}',
    'null',
    '[]',
    '{"app":"trilha-info","version":1,"data":{"api_token":{}}}',
  ])
    expect(importProgress(wrong)).toBe(false);
  expect(JSON.stringify(readLessons())).toBe(before);
});
