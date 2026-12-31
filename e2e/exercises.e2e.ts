import { expect, test } from '@playwright/test';

/**
 * Every playground, in a real browser: the solution must reach all goals and the starter code
 * must not. The dev server hands the page the same modules the site uses.
 */
const script = `
import { lessons } from '/src/lessons/index.ts';
import { javascriptLab } from '/src/lessons/types.ts';
import { buildDocument } from '/src/components/Lesson/Playground.tsx';

function run(block, code) {
  return new Promise((resolve) => {
    const token = Math.random().toString(36);
    const frame = document.createElement('iframe');
    frame.sandbox = 'allow-scripts allow-forms';
    frame.style.cssText = 'position:fixed;left:0;top:0;width:800px;height:600px;border:0';
    const finish = (results) => {
      clearTimeout(timer);
      window.removeEventListener('message', listen);
      frame.remove();
      resolve(results);
    };
    const listen = (event) => {
      if (event.source === frame.contentWindow && event.data.type === 'checks') finish(event.data.results);
    };
    const timer = setTimeout(() => finish([]), 20000);
    window.addEventListener('message', listen);
    frame.srcdoc = buildDocument(
      { html: '', css: '', js: '', ...code },
      token,
      'check',
      block.checks.map((check) => check.test),
      block.framework,
    );
    document.body.append(frame);
  });
}

const starter = (block) =>
  Object.fromEntries(['html', 'css', 'js'].filter((k) => block[k] !== undefined).map((k) => [k, block[k]]));

const queue = [];
for (const lesson of lessons) {
  const { content } = await lesson.load();
  content.sections.forEach((section) =>
    section.blocks.forEach((source, index) => {
      const block = javascriptLab(source) || source;
      if (block.type === 'playground' && block.checks && block.checks.length)
        queue.push([lesson.id + ' › ' + section.id + '[' + index + ']', block]);
    }),
  );
}
const total = queue.length;
const failures = [];
async function work() {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [where, block] = next;
    const solved = await run(block, { ...starter(block), ...block.solution });
    block.checks.forEach((check, index) => {
      if (!solved[index]) failures.push(where + ': a solução não cumpre "' + check.label + '"');
    });
    const first = await run(block, starter(block));
    if (first.length && first.every(Boolean)) failures.push(where + ': o código inicial já cumpre tudo');
  }
}
await Promise.all([work(), work(), work(), work()]);
window.__exercicios = { total, failures };
`;

test('todo playground tem solução que passa e código inicial que falha', async ({ page }) => {
  test.setTimeout(300000);
  await page.goto('/');
  await page.evaluate(() => {
    document.body.innerHTML = '';
  });
  await page.addScriptTag({ type: 'module', content: script });
  await page.waitForFunction('window.__exercicios', undefined, { timeout: 280000 });
  const result = (await page.evaluate('window.__exercicios')) as {
    total: number;
    failures: string[];
  };
  expect(result.failures).toEqual([]);
  expect(result.total).toBeGreaterThan(40);
});
