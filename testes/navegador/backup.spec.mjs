import { readFileSync } from 'node:fs';
import { test, expect, ir, estado, aviso, registrar } from './comum.mjs';

test('baixar, apagar tudo, restaurar e restaurar de novo sem duplicar', async ({ page }) => {
  await page.goto('./'); await registrar(page, { titulo: 'No backup' }); await ir(page, 'ajustes');
  await expect(page.locator('#tela')).toContainText('O arquivo não tem senha');
  const espera = page.waitForEvent('download'); await page.getByRole('button', { name: 'Baixar backup' }).click();
  const arquivo = { name: 'b.json', mimeType: 'application/json', buffer: readFileSync(await (await espera).path()) };
  await page.getByRole('button', { name: 'Apagar tudo' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Apagar tudo' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/última coisa/);
  await registrar(page, { titulo: 'Só aqui' });
  for (let k = 0; k < 2; k++) {
    await ir(page, 'ajustes'); await page.locator('#arquivo').setInputFiles(arquivo);
    await expect(page.getByRole('dialog')).toContainText('com 1 registro, 0 habilidades'); await page.getByRole('dialog').getByRole('button', { name: 'Restaurar' }).click();
    await expect(aviso(page)).toContainText('Backup restaurado.');
    expect((await estado(page)).registros.map((r) => r.titulo)).toEqual(['Só aqui', 'No backup']);
  }
});
test('arquivo errado é recusado com o motivo, e nada muda', async ({ page }) => {
  await page.goto('./'); await registrar(page, { titulo: 'Fica' }); await ir(page, 'ajustes');
  await page.locator('#arquivo').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"outro"}') });
  await expect(aviso(page)).toContainText('não é um backup do Cockpit de Carreira'); expect((await estado(page)).registros).toHaveLength(1);
});
test('tema claro, escuro e do sistema', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' }); await page.goto('./#ajustes'); const raiz = page.locator('html');
  await expect(raiz).toHaveAttribute('data-tema', 'escuro');
  await page.getByRole('radio', { name: 'Do sistema' }).check(); await expect(raiz).toHaveAttribute('data-tema', 'claro');
  await page.emulateMedia({ colorScheme: 'dark' }); await expect(raiz).toHaveAttribute('data-tema', 'escuro');
  await page.getByRole('radio', { name: 'Claro' }).check(); await page.reload(); await expect(raiz).toHaveAttribute('data-tema', 'claro');
});
