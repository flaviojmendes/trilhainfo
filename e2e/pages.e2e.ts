import AxeBuilder from '@axe-core/playwright';
import { expect, Page, test } from '@playwright/test';

const pages: Array<[string, string]> = [
  ['home', '/'],
  ['aulas', '/aulas'],
  ['curso-frontend', '/aulas/frontend'],
  ['aula-js', '/aula/js-valores-e-variaveis?trilha=frontend'],
  ['aula-sql', '/aula/sql-consultas'],
  ['trilha-frontend', '/roadmap/frontend'],
];
const widths = [320, 768, 1280];

async function settle(page: Page) {
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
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
      const all = page.getByRole('checkbox', { name: 'Mostrar a aula inteira' });
      if (await all.count()) await all.first().check();
      await settle(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      await page.screenshot({ path: `telas/${name}-${width}.png`, fullPage: true });
      expect(overflow, `rolagem horizontal em ${width}px`).toBeLessThanOrEqual(0);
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
