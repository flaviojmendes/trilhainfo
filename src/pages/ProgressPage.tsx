import { ChangeEvent, useRef, useState } from 'react';
import { PiCheckBold, PiDownloadSimple, PiMedal, PiUploadSimple } from 'react-icons/pi';
import { Link } from 'react-router-dom';
import MainLayout from '../components/layouts/MainLayout';
import { entryCourseId, TodaySession } from '../components/Study/TodaySession';
import { courses, findLesson, lessonUrl } from '../lessons';
import {
  localDay,
  updateRhythm,
  useLessonStore,
  useReviewStore,
  useRhythmStore,
} from '../lessons/progress';
import { exportProgress, importProgress } from '../study/backup';
import { lessonEvidence, milestones, nextMilestone, totals } from '../study/evidence';
import { weeklyGoals } from '../study/rhythm';
import '../components/Guide/guide.css';
import '../components/Lesson/lesson.css';
import '../components/Study/study.css';

const signs = [
  { key: 'finished', label: 'Concluí', text: 'terminou a aula' },
  { key: 'practiced', label: 'Pratiquei', text: 'resolveu todos os exercícios de código' },
  { key: 'remembered', label: 'Lembrei', text: 'acertou todos os cartões dias depois' },
] as const;

export default function ProgressPage() {
  const lessons = useLessonStore();
  const review = useReviewStore();
  const rhythm = useRhythmStore();
  const value = totals(lessons, review, rhythm);
  const next = nextMilestone(value);
  const reached = milestones.filter((item) => value[item.measure] >= item.target);
  const course = courses.find((item) => item.id === (rhythm.current?.courseId || entryCourseId));
  const started = Object.keys(lessons.lessons).filter((id) => lessons.lessons[id].done);
  const [message, setMessage] = useState('');
  const file = useRef<HTMLInputElement>(null);

  // The course in use first, in its own order; then whatever was finished elsewhere.
  const inCourse = course?.modules.flatMap((module) => module.lessonIds) || [];
  const known = [
    ...inCourse.filter((id) => started.includes(id)),
    ...started.filter((id) => !inCourse.includes(id)),
  ].flatMap((id) => findLesson(id) || []);

  function download() {
    const url = URL.createObjectURL(new Blob([exportProgress()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `trilha-info-progresso-${localDay()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage('Arquivo baixado. Guarde num lugar seu.');
  }

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    event.target.value = '';
    if (!selected) return;
    if (importProgress(await selected.text())) window.location.reload();
    else setMessage('Este arquivo não é um progresso da Trilha Info. Nada foi alterado.');
  }

  return (
    <MainLayout>
      <div className="guide-page study-progress">
        <header className="guide-hero">
          <nav className="guide-crumbs" aria-label="Você está em">
            <ol>
              <li>
                <Link to="/">Início</Link>
              </li>
              <li>Meu progresso</li>
            </ol>
          </nav>
          <h1>O que você já sabe fazer</h1>
          <p className="guide-summary">
            Nada aqui conta tempo de tela. Só aparece o que você terminou, resolveu ou lembrou.
          </p>
          <dl className="study-numbers">
            <div>
              <dt>exercícios de código sem abrir a solução</dt>
              <dd>{value.alone}</dd>
            </div>
            <div>
              <dt>cartões firmes na memória</dt>
              <dd>{value.firm}</dd>
            </div>
            <div>
              <dt>semanas com a meta cumprida</dt>
              <dd>{value.weeks}</dd>
            </div>
          </dl>
        </header>

        <TodaySession />

        <fieldset className="study-goal">
          <legend>Quantos dias por semana cabem na sua vida?</legend>
          <div>
            {weeklyGoals.map((goal) => (
              <label key={goal}>
                <input
                  type="radio"
                  name="meta"
                  checked={rhythm.goal === goal}
                  onChange={() => updateRhythm((store) => ({ ...store, goal }))}
                />
                <span>{goal} dias</span>
              </label>
            ))}
          </div>
          <p>Descansar não zera nada. Uma semana conta quando você cumpre a sua meta.</p>
        </fieldset>

        <section aria-labelledby="known-title">
          <h2 id="known-title" className="lessons-modules-title">
            Suas habilidades, com a prova ao lado
          </h2>
          {known.length === 0 ? (
            <p className="guide-text">
              Termine a primeira aula e ela aparece aqui, com o que você passou a conseguir fazer.
            </p>
          ) : (
            <>
              <ul className="study-legend">
                {signs.map((sign) => (
                  <li key={sign.key}>
                    <strong>{sign.label}:</strong> {sign.text}
                  </li>
                ))}
              </ul>
              <ul className="study-skills">
                {known.map((lesson) => {
                  const evidence = lessonEvidence(lesson.id, lessons.lessons[lesson.id], review);
                  return (
                    <li key={lesson.id}>
                      <h3>
                        <Link
                          to={lessonUrl(
                            lesson.id,
                            inCourse.includes(lesson.id) ? course?.id : undefined,
                          )}
                        >
                          {lesson.title}
                        </Link>
                      </h3>
                      <ul className="study-signs">
                        {signs
                          .filter((sign) => sign.key !== 'practiced' || evidence.labs > 0)
                          .map((sign) => (
                            <li key={sign.key} data-on={evidence[sign.key] || undefined}>
                              {evidence[sign.key] && <PiCheckBold aria-hidden="true" />}
                              {sign.label}
                              <span className="sr-only">
                                {evidence[sign.key] ? ': sim' : ': ainda não'}
                              </span>
                            </li>
                          ))}
                      </ul>
                      <ul className="study-can">
                        {lesson.objectives.map((objective) => (
                          <li key={objective}>{objective}</li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>

        <section aria-labelledby="milestones-title">
          <h2 id="milestones-title" className="lessons-modules-title">
            Conquistas
          </h2>
          {next && (
            <p className="study-next">
              <strong>A mais próxima: {next.title}.</strong> {next.text}{' '}
              <span>
                {value[next.measure]} de {next.target}
              </span>
              <progress
                max={next.target}
                value={value[next.measure]}
                aria-label={`Progresso para ${next.title}`}
              />
            </p>
          )}
          {reached.length > 0 && (
            <ul className="study-medals">
              {reached.map((milestone) => (
                <li key={milestone.id}>
                  <PiMedal aria-hidden="true" />
                  <strong>{milestone.title}</strong>
                  <span>{milestone.text}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="backup-title" className="study-backup">
          <h2 id="backup-title" className="lessons-modules-title">
            Leve o seu progresso com você
          </h2>
          <p className="guide-text">
            Tudo fica só neste navegador. Limpar os dados do navegador apaga. Baixe uma cópia de vez
            em quando ou para continuar em outro aparelho.
          </p>
          <div className="lesson-activity-actions">
            <button type="button" className="lesson-button" onClick={download}>
              <PiDownloadSimple aria-hidden="true" /> Baixar uma cópia
            </button>
            <button
              type="button"
              className="lesson-button-quiet"
              onClick={() => file.current?.click()}
            >
              <PiUploadSimple aria-hidden="true" /> Trazer uma cópia
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              hidden
              aria-label="Arquivo de progresso"
              onChange={restore}
            />
          </div>
          <p className="lesson-activity-note">
            Trazer uma cópia substitui o progresso deste navegador.
          </p>
          <p role="status">{message}</p>
        </section>
      </div>
    </MainLayout>
  );
}
