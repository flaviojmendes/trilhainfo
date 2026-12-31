import { PiArrowRight, PiBookOpenText, PiCards, PiCheckBold } from 'react-icons/pi';
import { Link } from 'react-router-dom';
import { findCourse, findLesson, lessonUrl } from '../../lessons';
import { useLessonStore, useReviewStore, useRhythmStore } from '../../lessons/progress';
import { lessonLeft, todaySession, weeksLeft } from '../../study/rhythm';
import { WeekStrip } from './WeekStrip';
import './study.css';

export const entryCourseId = 'primeira-vaga';

const cardsLabel = (count: number) => `${count} ${count === 1 ? 'cartão' : 'cartões'}`;

/** One short plan for the day and a single button that opens the next activity. */
export function TodaySession({
  courseId,
  heading: Heading = 'h2',
}: {
  courseId?: string;
  heading?: 'h1' | 'h2';
}) {
  const lessons = useLessonStore();
  const review = useReviewStore();
  const rhythm = useRhythmStore();
  const course = findCourse(courseId || rhythm.current?.courseId || entryCourseId);
  if (!course) return null;
  const session = todaySession({ lessons, review, rhythm }, course);
  const lesson = session.lessonId ? findLesson(session.lessonId) : undefined;
  const left = lesson && lessonLeft(lesson.minutes, lessons.lessons[lesson.id]);
  const weeks = weeksLeft(course, lessons, rhythm.goal);
  const reviewUrl = '/aulas#revisao';
  const next = session.cards
    ? { to: reviewUrl, label: `Revisar ${cardsLabel(session.cards)}` }
    : lesson
    ? {
        to: lessonUrl(lesson.id, course.id),
        label: lessons.lessons[lesson.id] ? 'Continuar a aula' : 'Abrir a próxima aula',
      }
    : { to: '/progresso', label: 'Ver o que você já sabe fazer' };
  const reviewMinutes = Math.ceil(session.cards / 3);

  return (
    <section className="study-today" aria-labelledby="today-title">
      <div className="study-today-head">
        <Heading id="today-title">
          {session.lessonDone ? 'Hoje já rendeu. Quer mais um passo?' : 'Sua sessão de hoje'}
        </Heading>
        <p>
          {course.title} · cerca de {reviewMinutes + (left?.minutes || 0)} min
          {weeks > 1 && ` · faltam umas ${weeks} semanas no seu ritmo, fora os projetos`}
        </p>
      </div>
      <ol className="study-steps">
        {(session.cards > 0 || session.reviewed) && (
          <li data-done={session.reviewed || undefined}>
            {session.reviewed ? <PiCheckBold aria-hidden="true" /> : <PiCards aria-hidden="true" />}
            <div>
              <strong>
                {session.reviewed ? 'Revisão feita' : `Lembrar ${cardsLabel(session.cards)}`}
              </strong>
              <span>
                {session.reviewed
                  ? 'Os cartões voltam quando for a hora.'
                  : 'Primeiro o que está quase sendo esquecido.'}
              </span>
            </div>
          </li>
        )}
        {lesson ? (
          <li>
            <PiBookOpenText aria-hidden="true" />
            <div>
              <strong>{lesson.title}</strong>
              <span>
                {left?.part ? `Você parou na parte ${left.part} de ${left.parts}. ` : ''}
                {lesson.objectives[0]}. Dá para parar em qualquer parte e continuar depois.
              </span>
            </div>
          </li>
        ) : (
          <li data-done>
            <PiCheckBold aria-hidden="true" />
            <div>
              <strong>Todas as aulas de {course.title} concluídas</strong>
              <span>Agora o que ensina é o projeto e a revisão.</span>
            </div>
          </li>
        )}
      </ol>
      <div className="study-today-foot">
        <Link className="home-button home-button-primary" to={next.to}>
          {next.label} <PiArrowRight aria-hidden="true" />
        </Link>
        <WeekStrip />
      </div>
    </section>
  );
}
