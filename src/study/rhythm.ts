import { Course } from '../lessons/courses';
import { addDays, localDay, weekStart } from '../lessons/days';
import { DayLog, LessonStore, ReviewStore, RhythmStore, dueCardKeys } from '../lessons/progress';

export const weeklyGoals = [2, 3, 5] as const;
export const cardsPerSession = 12;

export const studied = (day: DayLog | undefined) =>
  !!day && !!(day.lessons || day.practices || day.cards);

const activeDays = (rhythm: RhythmStore, start: string) =>
  Array.from({ length: 7 }, (_, index) => addDays(start, index)).filter((day) =>
    studied(rhythm.days[day]),
  ).length;

/** The seven days of the current week, from Monday to Sunday. */
export function currentWeek(rhythm: RhythmStore, today = localDay()) {
  const start = weekStart(today);
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(start, index);
    return { day, studied: studied(rhythm.days[day]), today: day === today, future: day > today };
  });
  const active = days.filter((day) => day.studied).length;
  return { days, active, goal: rhythm.goal, met: active >= rhythm.goal };
}

/** Weeks that reached the goal, ever. A week off lowers nothing. */
export function weeksMet(rhythm: RhythmStore): number {
  const starts = new Set(
    Object.entries(rhythm.days)
      .filter(([, log]) => studied(log))
      .map(([day]) => weekStart(day)),
  );
  return [...starts].filter((start) => activeDays(rhythm, start) >= rhythm.goal).length;
}

/** The lesson "Continuar" opens: the one in progress, or the first not finished in the course. */
export function nextLesson(course: Course, lessons: LessonStore, currentId?: string) {
  const required = course.modules.filter((module) => !module.optional);
  const ordered = required.flatMap((module) => module.lessonIds);
  const pending = (id: string) => !lessons.lessons[id]?.done;
  if (currentId && ordered.includes(currentId)) {
    if (pending(currentId)) return currentId;
    const after = ordered.slice(ordered.indexOf(currentId) + 1).find(pending);
    if (after) return after;
  }
  return ordered.find(pending);
}

export function todaySession(
  stores: { lessons: LessonStore; review: ReviewStore; rhythm: RhythmStore },
  course: Course,
  today = localDay(),
) {
  const due = dueCardKeys(stores.review, today).length;
  const log = stores.rhythm.days[today] || {};
  const current = stores.rhythm.current;
  return {
    cards: Math.min(due, cardsPerSession),
    reviewed: due === 0 && !!log.cards,
    lessonId: nextLesson(
      course,
      stores.lessons,
      current?.courseId === course.id ? current.lessonId : undefined,
    ),
    lessonDone: !!log.lessons,
    log,
  };
}
