import { GuideBlock } from '../guides/types';

/**
 * Text fields accept the same inline marks as guides: `code` and **destaque**.
 * Code fields (`code`, `html`, `css`, `js`, `template`) are shown as typed.
 */
export type LessonActivity =
  | {
      type: 'quiz';
      question: string;
      code?: string;
      language?: string;
      /** Exactly one option is correct. Each feedback explains why the option is right or wrong. */
      options: Array<{ text: string; correct?: boolean; feedback: string }>;
    }
  | {
      type: 'order';
      prompt: string;
      /** Items in the correct order; they are shuffled on screen. */
      items: string[];
      explanation: string;
    }
  | {
      type: 'classify';
      prompt: string;
      buckets: string[];
      items: Array<{ text: string; bucket: number }>;
      explanation: string;
    }
  | {
      type: 'fill';
      prompt: string;
      language: string;
      /** Code with blanks written as `[[resposta]]` or `[[resposta|alternativa]]`. */
      template: string;
      explanation: string;
    }
  | {
      /** The learner writes what the code prints before running it in their head. */
      type: 'predict';
      prompt?: string;
      language: string;
      code: string;
      /** Accepted outputs; spaces and quotes around each line are ignored. */
      answer: string | string[];
      explanation: string;
    }
  | {
      /** A pull request to review: some added lines have problems, others only look odd. */
      type: 'review';
      title: string;
      /** What the change should do and who wrote it. */
      context: string;
      file: string;
      language: string;
      lines: Array<{
        kind?: 'add' | 'del';
        text: string;
        /** The problem in this line. Exactly the lines with `issue` must be flagged. */
        issue?: string;
        /** Why a suspicious line is fine, shown when it is flagged by mistake. */
        fine?: string;
      }>;
      explanation: string;
    }
  | {
      /** An explanation in the learner's own words, compared with the points it should cover. */
      type: 'explain';
      prompt: string;
      points: string[];
      model: string;
    };

/** Help and context shared by the exercises that run code. */
export interface PracticeSupport {
  /** From a nudge to almost the answer. Shown one at a time, before the solution. */
  hints?: string[];
  /** Turns the exercise into a repair: the starter code has a bug described like a real report. */
  report?: { steps?: string; expected: string; observed: string };
}

interface TraceCode {
  code: string;
  /**
   * `line` is 1-based. `memory` is the full snapshot after the line runs; when omitted the
   * previous snapshot is kept. `output` is the text printed by that step.
   */
  steps: Array<{
    line: number;
    note: string;
    memory?: Array<[string, string]>;
    output?: string;
  }>;
}

export interface JavascriptVariant extends PracticeSupport {
  task?: string;
  code: string;
  solution: string;
  checks: Array<{ label: string; test: string }>;
}

export type LessonVisual =
  | { type: 'analogy'; title: string; text: string }
  | { type: 'reveal'; question: string; answer: string }
  | {
      type: 'anatomy';
      caption: string;
      language: string;
      /** Concatenated `text` values form the snippet; parts with `label` are explorable. */
      parts: Array<{ text: string; label?: string; note?: string }>;
    }
  | {
      type: 'flow';
      caption: string;
      actors: string[];
      steps: Array<{
        from: number;
        to: number;
        label: string;
        text: string;
        tone?: 'ok' | 'error';
      }>;
    }
  | ({
      type: 'trace';
      caption: string;
      /** The same walkthrough in JavaScript, for who does not read Python. */
      javascript?: TraceCode;
    } & TraceCode)
  | ({
      type: 'playground';
      title: string;
      task?: string;
      html?: string;
      css?: string;
      js?: string;
      /**
       * `test` is the body of a function run inside the sandboxed preview after the code loads.
       * It must return a truthy value when the learner's code meets the goal.
       */
      checks?: Array<{ label: string; test: string }>;
      solution?: { html?: string; css?: string; js?: string };
      /** Adds a width slider to simulate small screens. */
      resizable?: boolean;
      height?: number;
      /**
       * `react` loads React 18 and Babel in the preview, so `js` may use JSX and the globals
       * `React` and `ReactDOM`. Checks should wait (about 300 ms) for the first render.
       */
      framework?: 'react';
    } & PracticeSupport)
  | {
      /**
       * A guided terminal: each step asks for one command in plain language, accepts any of the
       * listed commands (spaces are normalized) and prints the scripted output.
       */
      type: 'terminal';
      title: string;
      task?: string;
      /** Prompt shown before each command until a step changes it. */
      prompt?: string;
      /** Text already on screen when the session starts. */
      intro?: string;
      steps: Array<{
        goal: string;
        command: string | string[];
        output?: string;
        hint?: string;
        /** Prompt from this step on, e.g. after `cd projeto`. */
        prompt?: string;
      }>;
    }
  | ({
      /**
       * SQLite in the browser. `setup` runs before every execution, so each run starts from the
       * same data. Each `checks[].test` is the body of a function `(result, run, query)`: `result`
       * is the last result set `{ columns, rows }` (or `null`), `run(sql)` executes extra SQL on the
       * same database and returns its last result set, `query` is the learner's text.
       */
      type: 'sql';
      title: string;
      task?: string;
      setup: string;
      query: string;
      solution?: string;
      checks?: Array<{ label: string; test: string }>;
    } & PracticeSupport)
  | ({
      /**
       * Python 3 (Pyodide) in the browser. Each `checks[].test` is a Python expression evaluated
       * after the learner's code, in the same namespace; `__saida__` holds everything printed and
       * `__codigo__` the learner's source.
       */
      type: 'python';
      title: string;
      task?: string;
      code: string;
      solution?: string;
      checks?: Array<{ label: string; test: string }>;
      /**
       * The same exercise in JavaScript, required when the lesson is also in a trail that does not
       * teach Python. Solving either one is enough. Its `checks` follow the `playground` rules.
       */
      javascript?: JavascriptVariant;
    } & PracticeSupport)
  | { type: 'boxModel' }
  | { type: 'layoutLab'; mode: 'flex' | 'grid' }
  | { type: 'specificity'; pairs: Array<[string, string]> }
  | { type: 'contrast'; foreground: string; background: string }
  | { type: 'domTree'; caption: string; html: string }
  | {
      type: 'screenReader';
      caption: string;
      variants: Array<{ label: string; code: string; speech: string[]; verdict: 'good' | 'bad' }>;
    }
  | {
      type: 'codeTabs';
      caption: string;
      tabs: Array<{ label: string; language: string; code: string }>;
    };

export type LessonBlock = GuideBlock | LessonActivity | LessonVisual;

export interface LessonSection {
  id: string;
  title: string;
  blocks: LessonBlock[];
}

export interface Flashcard {
  /** Stable across edits: progress in the review deck is keyed by it. */
  id: string;
  front: string;
  back: string;
}

export interface LessonContent {
  /** Opening paragraph that answers "por que eu deveria me importar?". */
  hook: string;
  sections: LessonSection[];
  /** Three to five sentences the learner should be able to say after the lesson. */
  recap: string[];
  cards: Flashcard[];
  mission: { title: string; text: string; steps: string[] };
  sources?: Array<{ title: string; url: string }>;
}

export interface LessonMeta {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  /**
   * Catalog group ids taught by this lesson, in any trail. Each trail's course lists the lesson
   * under the stage of its first matching group.
   */
  groupIds: string[];
  objectives: string[];
  updatedAt: string;
  load: () => Promise<{ content: LessonContent }>;
}

export const activityTypes = [
  'quiz',
  'order',
  'classify',
  'fill',
  'predict',
  'review',
  'explain',
] as const;

export function isActivity(block: LessonBlock): block is LessonActivity {
  return (activityTypes as readonly string[]).includes(block.type);
}

export type Lab = Extract<LessonBlock, { type: 'playground' | 'terminal' | 'sql' | 'python' }>;

/** Exercises with a goal the page can verify by running something. */
export function isLab(block: LessonBlock): block is Lab {
  if (block.type === 'terminal') return true;
  return (
    (block.type === 'playground' || block.type === 'sql' || block.type === 'python') &&
    !!block.checks?.length
  );
}

/** The JavaScript version of a Python exercise, as the playground that runs it. */
export function javascriptLab(
  block: LessonBlock,
): Extract<LessonBlock, { type: 'playground' }> | undefined {
  if (block.type !== 'python' || !block.javascript) return undefined;
  const { task = block.task, code, solution, checks, hints, report } = block.javascript;
  return {
    type: 'playground',
    title: block.title,
    task,
    js: code,
    solution: { js: solution },
    checks,
    hints,
    report: report || block.report,
  };
}
