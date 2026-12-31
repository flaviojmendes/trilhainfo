import AxeBuilder from '@axe-core/playwright';
import { expect, Page, test } from '@playwright/test';

const pages: Array<[string, string]> = [
  ['home', '/'],
  ['aulas', '/aulas'],
  ['curso-frontend', '/aulas/frontend'],
  ['aula-js', '/aula/js-valores-e-variaveis?trilha=frontend'],
  ['aula-sql', '/aula/sql-consultas'],
  ['aula-duas-linguagens', '/aula/arrays-mapas-e-complexidade'],
  ['aula-execucao', '/aula/python-listas-dicionarios-e-arquivos'],
  ['trilha-frontend', '/roadmap/frontend'],
];
const widths = [320, 768, 1280];

async function settle(page: Page) {
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

/** Nothing may push the page sideways: on a phone that also takes the menu button off the screen. */
async function expectFits(page: Page, state: string) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `rolagem horizontal, ${state}`).toBeLessThanOrEqual(0);
}

for (const [name, path] of pages) {
  test(`${name}: cabe na tela, sem erros e acessível`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.locator('h1').first()).toBeVisible();
      await settle(page);
      // First as the learner finds it, one part at a time; then with every part open. On narrow
      // screens the option is hidden, so it is pressed through the DOM.
      await expectFits(page, `${width}px, como abre`);
      const all = page.locator('.lesson-show-all input');
      if (await all.count()) {
        await all.first().evaluate((input: HTMLInputElement) => input.click());
        await settle(page);
        await expectFits(page, `${width}px, aula inteira`);
      }
      await page.screenshot({ path: `telas/${name}-${width}.png`, fullPage: true });
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .exclude('iframe')
      .analyze();
    expect(
      violations.map((item) => `${item.id}: ${item.nodes.map((n) => n.target).join(' | ')}`),
    ).toEqual([]);
    expect(errors).toEqual([]);
  });
}
