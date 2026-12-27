/* Carrega os módulos de lógica na ordem do index.html e traz ajudantes para montar um estado de teste. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const COM_TELA = /^(tela-|loja$|ui$|app$|versoes$|inicio$|tema$)/;
export const ordemNaPagina = [...readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/src="js\/([\w-]+)\.js"/g)].map((m) => m[1]);
for (const f of ordemNaPagina) if (!COM_TELA.test(f)) require(`../js/${f}.js`);

export const { CC } = globalThis;
export const HOJE = '2026-06-15';
export const novo = (hoje = HOJE) => CC.modelo.estadoInicial(hoje);
export const registro = (e, extra = {}, hoje = HOJE) => CC.registros.criar(e, { titulo: 'Relatório novo', data: '2026-06-01', tipo: 'entrega', area: 'Dados', resultado: '', ...extra }, hoje);
export const habilidade = (e, extra = {}, hoje = HOJE) => CC.habilidades.criar(e, { nome: 'Análise', nivel: 2, alvo: 4, ...extra }, hoje);
