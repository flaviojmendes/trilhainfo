import { useEffect, useRef } from 'react';
import { PiArrowRight, PiCheckBold, PiMedal } from 'react-icons/pi';
import { Link } from 'react-router-dom';
import { LessonPlace, lessonUrl } from '../../lessons';
import { useLessonRecord, useReviewStore } from '../../lessons/progress';
import { LessonMeta } from '../../lessons/types';
import { lessonEvidence, Milestone } from '../../study/evidence';
import { WeekStrip } from './WeekStrip';
import './study.css';

/** The end of a lesson says what changed: what the learner can do now and what proves it. */
export function LessonDone({
  lesson,
  place,
  fresh,
  justFinished,
}: {
  lesson: LessonMeta;
  place: LessonPlace;
  /** Milestones reached by finishing this lesson just now. */
  fresh: Milestone[];
  /** The finish button is gone, so the keyboard focus moves to the result. */
  justFinished: boolean;
}) {
  const [record] = useLessonRecord(lesson.id);
  const title = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (justFinished) title.current?.focus();
  }, [justFinished]);
  const evidence = lessonEvidence(lesson.id, record, useReviewStore());
  const { course, module, next } = place;
  const lastOfModule = module.lessonIds[module.lessonIds.length - 1] === lesson.id;
  return (
    <div className="study-done">
      <p ref={title} tabIndex={-1} className="study-done-title">
        <PiCheckBold aria-hidden="true" /> Aula concluída
      </p>
      {fresh.map((milestone) => (
        <p key={milestone.id} className="study-medal">
          <PiMedal aria-hidden="true" />
          <span>
            <strong>{milestone.title}.</strong> {milestone.text}
          </span>
        </p>
      ))}
      <h3>O que você já consegue fazer</h3>
      <ul className="study-can">
        {lesson.objectives.map((objective) => (
          <li key={objective}>{objective}</li>
        ))}
      </ul>
      <p className="study-proof">
        {evidence.labs === 0
          ? 'Nesta aula a prova está na missão: faça e guarde o resultado.'
          : evidence.practiced
          ? evidence.alone === evidence.labs
            ? evidence.labs === 1
              ? 'Você provou isso: resolveu a prática sem abrir a solução.'
              : `Você provou isso: resolveu as ${evidence.labs} práticas sem abrir a solução.`
            : `Você resolveu todas as práticas, ${evidence.alone} de ${evidence.labs} sem abrir a solução. Refaça de memória a que precisou de ajuda.`
          : 'Leu, mas ainda falta provar: resolva as práticas pendentes acima.'}{' '}
        Os cartões voltam amanhã para isso não se perder.
      </p>
      {lastOfModule && (
        <p className="study-proof">
          Esta era a última aula de <strong>{module.title}</strong>.{' '}
          <Link to={`/roadmap/${course.id}`}>Veja o projeto que vem a seguir na trilha.</Link>
        </p>
      )}
      <div className="study-today-foot">
        {next ? (
          <Link className="lesson-button" to={lessonUrl(next.id, course.id)}>
            Próxima aula: {next.title} <PiArrowRight aria-hidden="true" />
          </Link>
        ) : (
          <Link className="lesson-button" to="/progresso">
            Ver tudo que você já sabe fazer <PiArrowRight aria-hidden="true" />
          </Link>
        )}
        <WeekStrip />
      </div>
    </div>
  );
}
