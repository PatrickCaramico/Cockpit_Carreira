/* Refaz as capturas do README em docs/, com uma história inventada: npm run servir em um terminal e npm run capturas em outro. */
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { AGORA } from '../testes/navegador/comum.mjs';
import { viverNaPagina } from '../testes/navegador/historia.mjs';
const docs = fileURLToPath(new URL('../docs/', import.meta.url));
const app = `http://127.0.0.1:${process.env.PORTA || 8080}/`;
const nav = await chromium.launch({ channel: process.env.NAVEGADOR || undefined });

/** O navegador converte para WebP: metade do peso do PNG. */
async function guardar(page, nome) {
  const png = (await page.screenshot()).toString('base64');
  const b64 = await page.evaluate(async (dados) => {
    const i = new Image();
    i.src = `data:image/png;base64,${dados}`;
    await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height });
    c.getContext('2d').drawImage(i, 0, 0);
    return c.toDataURL('image/webp', 0.88).split(',')[1];
  }, png);
  writeFileSync(`${docs}${nome}.webp`, Buffer.from(b64, 'base64'));
}
async function sessao(vp, tema, fotos, historia = true) {
  const c = await nav.newContext({ viewport: vp, deviceScaleFactor: vp.width < 500 ? 2 : 1.5, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', reducedMotion: 'reduce' });
  const p = await c.newPage();
  await p.clock.setFixedTime(new Date(AGORA));
  await p.goto(app);
  const ids = historia ? await p.evaluate(viverNaPagina) : {};
  await p.evaluate((t) => CC.loja.ajustar((e) => { e.config.tema = t; }), tema);
  for (const [nome, tela, antes] of fotos) {
    await p.evaluate((t) => { location.hash = t; }, typeof tela === 'function' ? tela(ids) : tela);
    if (antes) await antes(p);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(200);
    await guardar(p, nome);
  }
  await c.close();
}
const cel = { width: 390, height: 844 };
const preencher = async (p) => { await p.locator('#menu .registrar').click(); await p.getByLabel('O que foi').fill('Guia de boas-vindas da equipe'); await p.getByLabel('Resultado em uma frase').fill('Quem chega encontra tudo em uma página.'); };
const textos = async (p) => { await p.getByRole('button', { name: 'Montar os textos' }).click(); await p.getByRole('button', { name: 'Fechar aviso' }).click(); await p.locator('.texto-pronto').first().evaluate((x) => { document.documentElement.scrollTop = x.offsetTop - 170; }); };
await Promise.all([
  sessao({ width: 1280, height: 860 }, 'escuro', [['painel', 'painel']]),
  sessao(cel, 'escuro', [['celular-linha', 'linha'], ['celular-prova', (i) => `registro/${i.a}`, (p) => p.locator('[data-acao="prova"]').click()], ['celular-matriz', 'habilidades'], ['celular-resumos', 'resumos', textos], ['celular-registro', 'painel', preencher]]),
  sessao(cel, 'claro', [['celular-claro', 'plano']]),
  sessao(cel, 'escuro', [['celular-comeco', 'painel']], false)
]);
await nav.close();
