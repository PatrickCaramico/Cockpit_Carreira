import { test as base, expect } from '@playwright/test';
export { expect };
export const AGORA = '2026-06-15T19:10:00-03:00';

/** Página com o relógio parado, que acusa erro no console e qualquer pedido para fora do endereço do app. */
export const test = base.extend({
  page: async ({ page }, usar) => {
    const problemas = [];
    page.on('pageerror', (e) => problemas.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') problemas.push(m.text()); });
    page.on('request', (r) => { if (!/^(http:\/\/127\.0\.0\.1|blob:|data:)/.test(r.url())) problemas.push(`pedido para fora: ${r.url()}`); });
    await page.clock.setFixedTime(new Date(AGORA));
    await usar(page);
    expect(problemas).toEqual([]);
  }
});
export const ir = async (page, destino) => { await page.evaluate((t) => { location.hash = t; }, destino); await expect(page.locator('#tela')).toHaveAttribute('data-tela', destino.split('/')[0]); };
export const estado = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('cockpit-carreira')));
export const aviso = (page) => page.locator('#aviso');
/** Registra pela tela, como uma pessoa. */
export async function registrar(page, { titulo, tipo = 'Entrega no trabalho', resultado = '', data = '', area = '' }) {
  await page.locator('[data-acao="registrar"]').first().click();
  const d = page.getByRole('dialog');
  await d.getByLabel('O que foi').fill(titulo);
  await d.getByRole('radio', { name: tipo }).check();
  await d.getByLabel('Resultado em uma frase').fill(resultado);
  if (data) await d.getByLabel('Quando').fill(data);
  await d.getByLabel('Área').fill(area);
  await d.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(d).toHaveCount(0);
}
