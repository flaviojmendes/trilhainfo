import { expect, test } from '@playwright/test';

test('editor: teclado, cores alinhadas, rascunho e dicas', async ({ page }) => {
  await page.goto('/aula/js-valores-e-variaveis?trilha=frontend');
  await page.getByRole('checkbox', { name: 'Mostrar a aula inteira' }).check();
  const lab = page.getByRole('region', { name: 'O total com desconto' });
  await lab.scrollIntoViewIfNeeded();
  const editor = lab.getByRole('textbox', { name: 'Código JavaScript' });
  await expect(lab.locator('.token').first()).toBeVisible();

  await editor.focus();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type('const precoCaderno = 15;\nif (precoCaderno) {');
  await page.keyboard.press('Enter');
  await page.keyboard.type('console.log(subtotal);');
  await expect(editor).toHaveValue(/\{\n {2}console\.log\(subtotal\);/);

  // The colored layer and the real text must overlap exactly.
  const drift = await lab.locator('.code-editor-field').evaluate((field) => {
    const pre = field.querySelector('pre') as HTMLElement;
    const area = field.querySelector('textarea') as HTMLElement;
    const read = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      return [style.fontFamily, style.fontSize, style.lineHeight, style.paddingLeft, style.tabSize];
    };
    return { pre: read(pre), area: read(area), scroll: area.scrollHeight - area.clientHeight };
  });
  expect(drift.pre).toEqual(drift.area);
  expect(drift.scroll).toBeLessThanOrEqual(0);
  await expect(lab.getByText(/não conhece o nome "subtotal"/)).toBeVisible();
  await lab.screenshot({ path: 'telas/editor-erro.png' });

  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  await expect(editor).not.toBeFocused();

  await lab.getByRole('button', { name: /Travei, quero uma dica/ }).click();
  await expect(lab.getByText('Dica 1')).toBeVisible();

  await page.waitForTimeout(700);
  await page.reload();
  await page.getByRole('checkbox', { name: 'Mostrar a aula inteira' }).check();
  await expect(editor).toHaveValue(/console\.log\(subtotal\);/);
  await expect(lab.getByText(/Recuperamos o que você tinha escrito/)).toBeVisible();
});

test('um laço infinito é interrompido e a página continua viva', async ({ page }) => {
  await page.goto('/aula/js-valores-e-variaveis?trilha=frontend');
  await page.getByRole('checkbox', { name: 'Mostrar a aula inteira' }).check();
  const lab = page.getByRole('region', { name: 'O total com desconto' });
  await lab
    .getByRole('textbox', { name: 'Código JavaScript' })
    .fill('while (true) {\n  let a = 1;\n}');
  await expect(lab.getByText(/Este laço não termina/)).toBeVisible({ timeout: 15000 });
  await expect(lab.getByText(/Linha 1/)).toBeVisible();
});
