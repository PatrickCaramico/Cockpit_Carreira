import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, ir } from './comum.mjs';
import { comHistoria } from './historia.mjs';
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

async function conferir(page, onde) {
  await page.evaluate(axe);
  const v = await page.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)));
  expect.soft(v, onde).toEqual([]); // segue para as outras telas e mostra tudo de uma vez
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${onde} não rola para o lado`).toBeLessThanOrEqual(0);
}
const tema = (page, t) => page.evaluate((x) => CC.loja.ajustar((e) => { e.config.tema = x; }), t);
for (const t of ['escuro', 'claro']) {
  test(`axe no app vazio, tema ${t}`, async ({ page }) => {
    await page.goto('./'); await tema(page, t);
    for (const x of ['painel', 'linha', 'habilidades', 'plano', 'resumos', 'ajustes', 'registro/nada', 'revisao/nada']) { await ir(page, x); await conferir(page, `${x} vazia`); }
  });
  for (const parte of [0, 1, 2]) test(`axe nas telas cheias, parte ${parte + 1}, tema ${t}`, async ({ page }) => {
    const { a } = await comHistoria(page); await tema(page, t);
    for (const x of ['painel', 'linha', `registro/${a}`, 'habilidades', 'plano', 'revisao/2026-05', 'ver-revisao/2026-04', 'ajustes', 'resumos'].filter((_, k) => k % 3 === parte)) { await ir(page, x); await page.evaluate(() => document.querySelectorAll('#tela details').forEach((d) => { d.open = true; })); await conferir(page, x); }
    if (parte < 2) return;
    await page.getByRole('button', { name: 'Montar os textos' }).click(); await conferir(page, 'textos e aviso');
  });
  for (const parte of [0, 1, 2]) test(`axe nas janelas, e o foco volta para o botão, parte ${parte + 1}, tema ${t}`, async ({ page }) => {
    const { a, meta } = await comHistoria(page); await tema(page, t);
    for (const [nome, tela, alvo] of [['cadastro', 'painel', '#menu .registrar'], ['prova', `registro/${a}`, '[data-acao="prova"]'], ['edição', `registro/${a}`, '[data-acao="registro-editar"]'], ['onde estou', 'painel', '[data-acao="perfil"]'], ['habilidade', 'habilidades', `[data-acao="habilidade"][data-id="${meta}"]`], ['régua', 'habilidades', '[data-acao="regua"]'], ['frente', 'plano', '#tela [data-acao="frente"]'], ['versões', 'painel', '#versao'], ['apagar', 'ajustes', '[data-acao="apagar-tudo"]']].filter((_, k) => k % 3 === parte)) {
      await ir(page, tela); await page.locator(alvo).first().click(); await expect(page.getByRole('dialog')).toBeVisible(); await conferir(page, nome); await page.keyboard.press('Escape');
      await expect(page.locator(alvo).first(), `${nome}: o foco volta`).toBeFocused();
    }
  });
}
