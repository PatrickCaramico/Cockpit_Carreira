import { readFileSync } from 'node:fs';
import { test, expect, ir, registrar } from './comum.mjs';

test('monta, avisa antes de perder edições, e só usa o que está marcado', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await registrar(page, { titulo: 'Relatório único', resultado: 'Todos usam o mesmo.' }); await registrar(page, { titulo: 'Site no ar', tipo: 'Projeto pessoal' });
  await ir(page, 'resumos');
  await page.getByText('Escolher os registros (2 de 2)').click(); await page.getByRole('group', { name: 'Entram nos textos' }).getByLabel(/^Site no ar/).uncheck();
  await expect(page.getByRole('group', { name: 'Entram nos textos' }).getByLabel(/^Site no ar/)).toBeFocused();
  await page.getByRole('button', { name: 'Montar os textos' }).click();
  const linkedin = page.getByRole('textbox', { name: 'Texto curto para LinkedIn' });
  await expect(linkedin).toHaveValue('De jun 2025 a jun 2026:\n\n• Relatório único. Todos usam o mesmo.');
  await linkedin.fill('Editado por mim'); await page.getByRole('button', { name: 'Copiar: Texto curto para LinkedIn' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Editado por mim');
  await page.getByRole('radio', { name: 'Este ano' }).check(); await expect(page.locator('#tela')).toContainText('mudaram depois que estes textos foram montados'); await expect(linkedin).toHaveValue('Editado por mim');
  await page.getByRole('button', { name: 'Montar de novo' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Montar de novo' }).click();
  await expect(linkedin).toHaveValue(/^De jan 2026 a jun 2026/);
});
test('exportação pública: só o que eu marco, e nada sem eu baixar', async ({ page }) => {
  await page.goto('./');
  await registrar(page, { titulo: 'Pode mostrar' }); await registrar(page, { titulo: 'Só meu' });
  await ir(page, 'resumos');
  await expect(page.getByRole('button', { name: 'Baixar JSON' })).toHaveCount(0);
  await page.getByText('Escolher o que é público (0 de 2)').click(); await page.getByRole('group', { name: 'Registros públicos' }).getByLabel(/^Pode mostrar/).check();
  await expect(page.getByRole('group', { name: 'Registros públicos' }).getByLabel(/^Pode mostrar/)).toBeFocused();
  for (const [botao, nome] of [['Baixar JSON', 'cockpit-publico-2026-06-15.json'], ['Baixar Markdown', 'cockpit-publico-2026-06-15.md']]) {
    const espera = page.waitForEvent('download'); await page.getByRole('button', { name: botao }).click(); const b = await espera;
    expect(b.suggestedFilename()).toBe(nome);
    const texto = readFileSync(await b.path(), 'utf8'); expect(texto).toContain('Pode mostrar'); expect(texto).not.toContain('Só meu');
  }
});
