import { useId, useState } from 'react';
import {
  PiCheckBold,
  PiFlagFill,
  PiGitPullRequest,
  PiMinus,
  PiPlus,
  PiXBold,
} from 'react-icons/pi';
import { useDraft } from '../../lessons/drafts';
import { predictionMatches, reviewResult } from '../../lessons/tools';
import { HighlightedCode } from '../Code';
import { CodeBlock } from '../Guide/CodeBlock';
import { Inline, plain } from '../Guide/inline';
import { ActivityHeader, Feedback, useActivity } from './ActivityShell';
import { Block, useLessonId } from './context';

/** The learner commits to an output before seeing it; the surprise is what teaches. */
export function Predict({ block, activityId }: { block: Block<'predict'>; activityId: string }) {
  const id = useId();
  const { attempt, solvedBefore } = useActivity(activityId);
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);
  const answers = [block.answer].flat();
  const right = predictionMatches(value, answers);

  return (
    <section
      className="lesson-activity"
      aria-labelledby={`${id}-title`}
      data-solved={(checked && right) || undefined}
    >
      <ActivityHeader
        kind="Preveja a saída"
        id={`${id}-title`}
        text={block.prompt || 'Rode este código na sua cabeça. O que ele imprime?'}
        solvedBefore={solvedBefore}
      />
      <CodeBlock language={block.language} code={block.code} compact />
      <form
        className="lesson-predict"
        onSubmit={(event) => {
          event.preventDefault();
          if (!value.trim() || checked) return;
          attempt(right);
          setChecked(true);
        }}
      >
        <label htmlFor={`${id}-value`}>Sua previsão, uma linha para cada impressão</label>
        <textarea
          id={`${id}-value`}
          rows={Math.min(8, Math.max(2, answers[0].split('\n').length))}
          value={value}
          readOnly={checked}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          onChange={(event) => setValue(event.target.value)}
        />
        <div className="lesson-activity-actions">
          {checked ? (
            !right && (
              <button
                type="button"
                className="lesson-button-quiet"
                onClick={() => {
                  setChecked(false);
                  setValue('');
                }}
              >
                Tentar de novo
              </button>
            )
          ) : (
            <button type="submit" className="lesson-button" disabled={!value.trim()}>
              Conferir previsão
            </button>
          )}
        </div>
      </form>
      <Feedback tone={!checked ? undefined : right ? 'right' : 'wrong'}>
        {checked && (
          <>
            <p className="lesson-feedback-title">
              {right
                ? 'Você leu o código como o computador lê.'
                : 'O computador imprime outra coisa:'}
            </p>
            {!right && <pre className="lesson-output">{answers[0]}</pre>}
            <p>
              <Inline text={block.explanation} />
            </p>
          </>
        )}
      </Feedback>
    </section>
  );
}

/** Code review of a small change: flag the lines that would hurt, leave the odd-looking ones. */
export function DiffReview({ block, activityId }: { block: Block<'review'>; activityId: string }) {
  const id = useId();
  const { attempt, solvedBefore } = useActivity(activityId);
  const [flagged, setFlagged] = useState<number[]>([]);
  const [sent, setSent] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const result = reviewResult(block.lines, flagged);
  const total = block.lines.filter((line) => line.issue).length;
  const solved = sent && result.right;
  const settled = solved || revealed;

  function toggle(index: number) {
    if (settled) return;
    setSent(false);
    setFlagged((previous) =>
      previous.includes(index) ? previous.filter((value) => value !== index) : [...previous, index],
    );
  }

  return (
    <section
      className="lesson-activity lesson-review"
      aria-labelledby={`${id}-title`}
      data-solved={solved || undefined}
    >
      <ActivityHeader
        kind="Revise o código"
        id={`${id}-title`}
        text={block.title}
        solvedBefore={solvedBefore}
      />
      <p className="lesson-review-context">
        <PiGitPullRequest aria-hidden="true" />
        <span>
          <Inline text={block.context} />
        </span>
      </p>
      <p className="lesson-activity-note">
        Marque as linhas que você não aprovaria.{' '}
        {total === 1 ? 'Há um problema.' : `Há ${total} problemas.`}
      </p>
      <div className="lesson-diff" role="region" aria-label={`Mudança em ${block.file}`}>
        <p className="lesson-diff-file">{block.file}</p>
        <ol>
          {block.lines.map((line, index) => {
            const isFlagged = flagged.includes(index);
            const state =
              line.issue && (revealed || (sent && isFlagged))
                ? isFlagged
                  ? 'found'
                  : 'missed'
                : sent && isFlagged
                ? 'fine'
                : undefined;
            const code = (
              <>
                <span className="lesson-diff-sign" aria-hidden="true">
                  {line.kind === 'add' ? <PiPlus /> : line.kind === 'del' ? <PiMinus /> : null}
                </span>
                <code>
                  <HighlightedCode code={line.text || ' '} language={block.language} />
                </code>
              </>
            );
            return (
              <li key={index} data-kind={line.kind} data-state={state}>
                {line.kind === 'del' ? (
                  <div className="lesson-diff-line">
                    <span className="sr-only">Linha removida: </span>
                    {code}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="lesson-diff-line"
                    aria-pressed={isFlagged}
                    aria-disabled={settled || undefined}
                    onClick={() => toggle(index)}
                  >
                    <span className="sr-only">
                      {line.kind === 'add' ? 'Linha nova: ' : 'Linha mantida: '}
                    </span>
                    {code}
                    <PiFlagFill className="lesson-diff-flag" aria-hidden="true" />
                  </button>
                )}
                {state && (
                  <p className="lesson-diff-note">
                    {state === 'fine' ? (
                      <PiXBold aria-hidden="true" />
                    ) : (
                      <PiCheckBold aria-hidden="true" />
                    )}
                    <span>
                      <strong>
                        {state === 'found'
                          ? 'Você achou. '
                          : state === 'missed'
                          ? 'Este passou. '
                          : 'Aqui está tudo bem. '}
                      </strong>
                      <Inline
                        text={
                          state === 'fine'
                            ? line.fine || 'Esta linha faz o que a mudança pede.'
                            : (line.issue as string)
                        }
                      />
                    </span>
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {!settled && (
        <div className="lesson-activity-actions">
          <button
            type="button"
            className="lesson-button"
            disabled={!flagged.length || sent}
            onClick={() => {
              attempt(result.right);
              setAttempts((value) => value + 1);
              setSent(true);
            }}
          >
            Enviar revisão
          </button>
          {attempts > 0 && (
            <button
              type="button"
              className="lesson-button-quiet"
              onClick={() => {
                setSent(true);
                setRevealed(true);
              }}
            >
              Mostrar o que faltou
            </button>
          )}
        </div>
      )}
      <Feedback tone={!sent ? undefined : result.right ? 'right' : 'wrong'}>
        {sent && (
          <>
            <p className="lesson-feedback-title">
              {result.right
                ? 'Revisão completa.'
                : `Você achou ${result.found} de ${total}${
                    result.extra
                      ? ` e marcou ${result.extra} ${
                          result.extra === 1 ? 'linha que está certa' : 'linhas que estão certas'
                        }`
                      : ''
                  }.`}
            </p>
            {settled ? (
              <p>
                <Inline text={block.explanation} />
              </p>
            ) : (
              <p>Releia pensando em entrada vazia, erro, segurança e no que a mudança prometeu.</p>
            )}
          </>
        )}
      </Feedback>
    </section>
  );
}

const minWords = 12;

/** Explaining is the check that AI cannot do for the learner. The comparison is theirs to make. */
export function Explain({ block, activityId }: { block: Block<'explain'>; activityId: string }) {
  const id = useId();
  const lessonId = useLessonId();
  const { attempt, solvedBefore } = useActivity(activityId);
  const draft = useDraft(`${lessonId}/${activityId}`, '');
  const [comparing, setComparing] = useState(false);
  const [covered, setCovered] = useState<number[]>([]);
  const [closed, setClosed] = useState(false);
  const [copied, setCopied] = useState(false);
  const words = draft.value.trim().split(/\s+/).filter(Boolean).length;
  const complete = covered.length === block.points.length;

  async function copyPrompt() {
    const text = `Estou aprendendo e escrevi uma explicação com as minhas palavras.\n\nPergunta: ${plain(
      block.prompt,
    )}\n\nMinha explicação: ${draft.value.trim()}\n\nAponte o que está errado ou faltando, com uma pergunta para cada ponto. Não reescreva a explicação por mim.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      className="lesson-activity"
      aria-labelledby={`${id}-title`}
      data-solved={(closed && complete) || undefined}
    >
      <ActivityHeader
        kind="Explique com suas palavras"
        id={`${id}-title`}
        text={block.prompt}
        solvedBefore={solvedBefore}
      />
      <div className="lesson-explain">
        <label htmlFor={`${id}-text`}>Escreva como se explicasse para alguém da sua turma</label>
        <textarea
          id={`${id}-text`}
          rows={5}
          value={draft.value}
          onChange={(event) => {
            draft.change(event.target.value);
            setCopied(false);
          }}
        />
        <p className="lesson-activity-note">
          {words < minWords
            ? `Escreva pelo menos ${minWords} palavras para comparar. Até agora: ${words}.`
            : 'O texto fica salvo neste navegador.'}
        </p>
      </div>
      {!comparing ? (
        <div className="lesson-activity-actions">
          <button
            type="button"
            className="lesson-button"
            disabled={words < minWords}
            onClick={() => setComparing(true)}
          >
            Comparar com um exemplo
          </button>
        </div>
      ) : (
        <div className="lesson-compare">
          <div>
            <p className="lesson-compare-title">Um jeito de explicar</p>
            <p>
              <Inline text={block.model} />
            </p>
          </div>
          <fieldset>
            <legend className="lesson-compare-title">O seu texto diz isto?</legend>
            {block.points.map((point, index) => (
              <label key={point}>
                <input
                  type="checkbox"
                  checked={covered.includes(index)}
                  onChange={(event) => {
                    setClosed(false);
                    setCovered((previous) =>
                      event.target.checked
                        ? [...previous, index]
                        : previous.filter((value) => value !== index),
                    );
                  }}
                />
                <span>
                  <Inline text={point} />
                </span>
              </label>
            ))}
          </fieldset>
          <div className="lesson-activity-actions">
            <button
              type="button"
              className="lesson-button"
              disabled={closed}
              onClick={() => {
                attempt(complete);
                setClosed(true);
              }}
            >
              Fechar comparação
            </button>
            <button type="button" className="lesson-button-quiet" onClick={copyPrompt}>
              {copied ? 'Pedido copiado' : 'Copiar pedido de crítica para uma IA'}
            </button>
          </div>
        </div>
      )}
      <Feedback tone={!closed ? undefined : complete ? 'right' : 'wrong'}>
        {closed && (
          <p>
            {complete
              ? 'Explicação completa. Quem explica assim consegue defender o próprio código.'
              : 'Faltou algum ponto. Complete o seu texto, marque o que entrou e feche de novo.'}
          </p>
        )}
      </Feedback>
    </section>
  );
}
