import { ReactNode, useState } from 'react';
import { PiCheckBold, PiXBold } from 'react-icons/pi';
import { isSolved, recordAnswer, recordSolved, useLessonRecord } from '../../lessons/progress';
import { Inline } from '../Guide/inline';
import { useLessonId } from './context';

/** Shared bookkeeping: the first attempt feeds the score, any right attempt marks it solved. */
export function useActivity(activityId: string) {
  const lessonId = useLessonId();
  const [record] = useLessonRecord(lessonId);
  const [solvedBefore] = useState(() => isSolved(record, activityId));
  return {
    solvedBefore,
    attempt(correct: boolean) {
      recordAnswer(lessonId, activityId, correct);
      if (correct) recordSolved(lessonId, activityId);
    },
  };
}

export function SolvedBadge() {
  return (
    <span className="lesson-solved-badge">
      <PiCheckBold aria-hidden="true" /> Resolvido
    </span>
  );
}

export function ActivityHeader({
  kind,
  id,
  text,
  solvedBefore,
}: {
  kind: string;
  id: string;
  text: string;
  solvedBefore?: boolean;
}) {
  return (
    <header className="lesson-activity-head">
      <span className="lesson-kind-row">
        <span className="lesson-activity-kind">{kind}</span>
        {solvedBefore && <SolvedBadge />}
      </span>
      <p id={id}>
        <Inline text={text} />
      </p>
    </header>
  );
}

export function Feedback({ tone, children }: { tone?: 'right' | 'wrong'; children?: ReactNode }) {
  return (
    <div className="lesson-feedback" data-tone={tone} role="status" aria-live="polite">
      {tone && children && (
        <>
          <span className="lesson-feedback-icon" aria-hidden="true">
            {tone === 'right' ? <PiCheckBold /> : <PiXBold />}
          </span>
          <div>{children}</div>
        </>
      )}
    </div>
  );
}
