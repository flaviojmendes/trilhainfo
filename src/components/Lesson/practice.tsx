import { ReactNode, useEffect, useId, useState } from 'react';
import {
  PiArrowCounterClockwise,
  PiArrowUUpLeft,
  PiBugBeetle,
  PiCheckBold,
  PiCircle,
  PiConfetti,
  PiEye,
  PiLightbulbFilament,
} from 'react-icons/pi';
import { Observation } from '../../lessons/observe';
import { isSolved, recordAnswer, recordSolved, useLessonRecord } from '../../lessons/progress';
import { PracticeSupport } from '../../lessons/types';
import { CodeBlock } from '../Guide/CodeBlock';
import { Inline } from '../Guide/inline';
import { SolvedBadge } from './ActivityShell';
import { useLessonId } from './context';

export function LabHead({
  id,
  kind,
  title,
  task,
  report,
  solvedBefore,
}: {
  id: string;
  kind: string;
  title: string;
  task?: string;
  report?: PracticeSupport['report'];
  solvedBefore?: boolean;
}) {
  return (
    <header className="lesson-playground-head">
      <span className="lesson-kind-row">
        <span className="lesson-activity-kind" data-fix={report ? true : undefined}>
          {report && <PiBugBeetle aria-hidden="true" />}
          {report ? 'Conserte o código' : kind}
        </span>
        {solvedBefore && <SolvedBadge />}
      </span>
      <h3 id={`${id}-title`}>
        <Inline text={title} />
      </h3>
      {task && (
        <p>
          <Inline text={task} />
        </p>
      )}
      {report && (
        <dl className="lesson-report" aria-label="Relato do defeito">
          {report.steps && (
            <div>
              <dt>Como acontece</dt>
              <dd>
                <Inline text={report.steps} />
              </dd>
            </div>
          )}
          <div>
            <dt>Esperado</dt>
            <dd>
              <Inline text={report.expected} />
            </dd>
          </div>
          <div>
            <dt>Observado</dt>
            <dd>
              <Inline text={report.observed} />
            </dd>
          </div>
        </dl>
      )}
    </header>
  );
}

/** Going back to the starter code is never final: the same button returns what was there. */
export function ResetButton({ onReset, undo }: { onReset: () => void; undo?: () => void }) {
  return undo ? (
    <button type="button" onClick={undo}>
      <PiArrowUUpLeft aria-hidden="true" /> Voltar ao meu código
    </button>
  ) : (
    <button type="button" onClick={onReset}>
      <PiArrowCounterClockwise aria-hidden="true" /> Recomeçar
    </button>
  );
}

/** Tracks one runnable exercise: solved now, solved before, and whether the solution was opened. */
export function usePractice(
  activityId: string,
  results: boolean[],
  goals: number,
  /** Set when the same exercise exists in another language: one record, separate drafts. */
  variant?: string,
) {
  const lessonId = useLessonId();
  const [record] = useLessonRecord(lessonId);
  const [solvedBefore] = useState(() => isSolved(record, activityId));
  const passed = goals > 0 && results.length === goals && results.every(Boolean);
  const alone = record?.answers[activityId] !== false;
  useEffect(() => {
    if (passed) recordSolved(lessonId, activityId);
  }, [passed, lessonId, activityId]);
  return {
    passed,
    solvedBefore,
    alone,
    draftKey: `${lessonId}/${activityId}${variant ? `/${variant}` : ''}`,
    onSolution: () => {
      if (!passed) recordAnswer(lessonId, activityId, false);
    },
  };
}

export function CheckList({
  checks,
  results,
  observed = [],
  alone = false,
}: {
  checks: Array<{ label: string }>;
  results: boolean[];
  /** What each failed goal produced, when the check can tell. */
  observed?: Array<Observation | null>;
  alone?: boolean;
}) {
  if (!checks.length) return null;
  const done = results.filter(Boolean).length;
  const passed = results.length === checks.length && done === checks.length;
  return (
    <div className="lesson-checks">
      <p className="lesson-checks-title" role="status">
        {passed ? (
          <>
            <PiConfetti aria-hidden="true" /> Missão cumprida!
            {alone && <span className="lesson-checks-alone">Você resolveu sem ver a solução.</span>}
          </>
        ) : (
          <>
            Objetivos
            <span className="lesson-checks-count">
              {done} de {checks.length}
            </span>
          </>
        )}
      </p>
      <ul>
        {checks.map((item, index) => {
          const seen = !results[index] ? observed[index] : null;
          return (
            <li key={item.label} data-pass={results[index] || undefined}>
              {results[index] ? (
                <PiCheckBold aria-hidden="true" />
              ) : (
                <PiCircle aria-hidden="true" />
              )}
              <div>
                <span>
                  <Inline text={item.label} />
                </span>
                <span className="sr-only">{results[index] ? ': cumprido' : ': pendente'}</span>
                {seen && (
                  <p className="lesson-observed">
                    <span>
                      Esperado <code>{seen.expected}</code>
                    </span>
                    <span>
                      Seu código deu <code>{seen.got}</code>
                    </span>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Help in steps: hints first, then a solution to compare. The solution opens beside the editor and
 * never replaces the learner's code, because typing the fix is part of learning it.
 */
export function PracticeHelp({
  hints = [],
  solution,
  passed,
  onSolution,
}: {
  hints?: string[];
  solution?: Array<{ language: string; code: string }>;
  passed: boolean;
  onSolution: () => void;
}) {
  const id = useId();
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState(false);
  if (!hints.length && !solution?.length) return null;
  const canCompare = !!solution?.length && (passed || shown >= hints.length);
  let action: ReactNode = null;
  if (canCompare)
    action = (
      <button
        type="button"
        className="lesson-help-button"
        aria-expanded={open}
        aria-controls={`${id}-solution`}
        onClick={() => {
          if (!open) onSolution();
          setOpen(!open);
        }}
      >
        <PiEye aria-hidden="true" />
        {open ? 'Fechar a solução' : passed ? 'Comparar com outra solução' : 'Ver uma solução'}
      </button>
    );
  else if (shown < hints.length)
    action = (
      <button type="button" className="lesson-help-button" onClick={() => setShown(shown + 1)}>
        <PiLightbulbFilament aria-hidden="true" />
        {shown === 0 ? 'Travei, quero uma dica' : 'Mais uma dica'}
        <span className="lesson-help-count">
          {shown + 1} de {hints.length}
        </span>
      </button>
    );
  return (
    <div className="lesson-help">
      <ol className="lesson-hints" aria-live="polite">
        {hints.slice(0, shown).map((hint, index) => (
          <li key={hint}>
            <span>Dica {index + 1}</span>
            <p>
              <Inline text={hint} />
            </p>
          </li>
        ))}
      </ol>
      {action}
      <div id={`${id}-solution`} hidden={!open} className="lesson-solution">
        {open && (
          <>
            <p>
              {passed
                ? 'Outra forma de chegar lá. Compare as decisões, não a aparência.'
                : 'Leia, feche e escreva do seu jeito no editor: o seu código continua lá.'}
            </p>
            {solution?.map((part) => (
              <CodeBlock key={part.language} language={part.language} code={part.code} compact />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
