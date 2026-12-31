import { readFileSync } from 'fs';
import { join } from 'path';
import { JSDOM, VirtualConsole } from 'jsdom';
import ts from 'typescript';
import { buildDocument, reactScripts } from '../components/Lesson/Playground';
import { lessons } from '.';
import { javascriptLab, LessonBlock } from './types';

type Playground = Extract<LessonBlock, { type: 'playground' }>;

/**
 * Runs the scripted playgrounds in jsdom. Exercises about layout need a real browser and are
 * covered, together with these, by e2e/exercises.spec.ts.
 */
const needsLayout = (block: Playground) =>
  (block.solution?.css !== undefined && block.solution.js === undefined) ||
  !!block.resizable ||
  (block.checks || []).some((check) => /getBoundingClientRect|offsetWidth/.test(check.test));

const umd = (file: string) => readFileSync(join(__dirname, '../../node_modules', file), 'utf8');
const libraries = `${umd('react/umd/react.development.js')}\n${umd(
  'react-dom/umd/react-dom.development.js',
)}`;

/** jsdom has no MessageChannel, which the React checks use to wait for one turn. */
class TimerChannel {
  port1: { onmessage?: () => void } = {};
  port2 = { postMessage: () => setTimeout(() => this.port1.onmessage?.(), 0) };
}

function run(block: Playground, solution?: Playground['solution']): Promise<boolean[]> {
  const code = { html: '', css: '', js: '', ...pick(block), ...solution };
  if (block.framework === 'react')
    code.js = ts.transpile(code.js, { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020 });
  let html = buildDocument(
    code,
    'token',
    'check',
    (block.checks || []).map((check) => check.test),
    block.framework,
  );
  reactScripts.forEach((src) => {
    html = html.replace(`<script src="${src}"></script>`, '');
  });
  html = html.replace('type="text/babel" data-presets="react"', '');
  return new Promise((resolve) => {
    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      virtualConsole: new VirtualConsole(),
      beforeParse(window: Window & typeof globalThis) {
        window.HTMLElement.prototype.scrollIntoView = () => undefined;
        Object.assign(window, { MessageChannel: TimerChannel });
        if (block.framework === 'react') window.eval(libraries);
        window.addEventListener('message', (event) => {
          if (event.data?.type === 'checks') finish(event.data.results);
        });
      },
    });
    const timer = setTimeout(() => finish([]), 12000);
    function finish(results: boolean[]) {
      clearTimeout(timer);
      dom.window.close();
      resolve(results);
    }
  });
}

function pick({ html, css, js }: Playground) {
  return Object.fromEntries(
    Object.entries({ html, css, js }).filter(([, value]) => value !== undefined),
  );
}

describe('Exercícios de JavaScript e React', () => {
  it('a solução cumpre todos os objetivos e o código inicial não', async () => {
    const blocks: Array<[string, Playground]> = [];
    for (const lesson of lessons) {
      const { content } = await lesson.load();
      content.sections.forEach((section) =>
        section.blocks.forEach((source, index) => {
          const block = javascriptLab(source) || source;
          if (block.type === 'playground' && block.checks?.length && !needsLayout(block))
            blocks.push([`${lesson.id} › ${section.id}[${index}]`, block]);
        }),
      );
    }
    const failures: string[] = [];
    const queue = [...blocks];
    async function work() {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const [where, block] = next;
        const [solved, starter] = await Promise.all([run(block, block.solution), run(block)]);
        block.checks?.forEach((check, index) => {
          if (!solved[index]) failures.push(`${where}: a solução não cumpre "${check.label}"`);
        });
        if (starter.length && starter.every(Boolean))
          failures.push(`${where}: o código inicial já cumpre todos os objetivos`);
      }
    }
    // Starters reject promises on purpose, and jsdom reports that to the test process.
    const listeners = process.listeners('unhandledRejection');
    process.removeAllListeners('unhandledRejection');
    process.on('unhandledRejection', () => undefined);
    try {
      // Several checks measure time, so only a few pages run at once.
      await Promise.all(Array.from({ length: 6 }, work));
    } finally {
      process.removeAllListeners('unhandledRejection');
      listeners.forEach((listener) => process.on('unhandledRejection', listener));
    }
    expect(blocks.length).toBeGreaterThan(20);
    expect(failures).toEqual([]);
  }, 60000);
});
