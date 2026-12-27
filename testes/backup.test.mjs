import test from 'node:test';
import assert from 'node:assert/strict';
import { CC, HOJE, novo, registro, habilidade } from './base.mjs';
const { backup: B, datas: D, plano: P, revisoes: V, perfil } = CC;
function cheio() {
  const e = novo(); const h = habilidade(e); const r = registro(e, { habilidades: [h.id], publico: true, link: 'https://example.com' });
  P.comecar(e, HOJE); P.salvarFrente(e, { nome: 'F', passo: 'P', prazo: '2026-07-01', registros: [r.id] });
  V.abrir(e, '2026-05').feitaEm = HOJE; perfil.salvar(e, { cargo: 'Analista', desde: '2025-01-01' }); e.regua[1] = 'Começando'; e.alteradoEm = '2026-06-15T10:00:00.000Z';
  return e;
}
const ler = (e) => B.ler(B.exportar(e), HOJE).estado;

test('exportar e importar devolve exatamente o mesmo estado', () => {
  const e = cheio(); const r = B.ler(B.exportar(e), HOJE);
  assert.deepEqual(r.estado, e);
  assert.deepEqual([r.resumo.registros, r.resumo.habilidades, r.resumo.planos, r.resumo.revisoes, r.resumo.descartados], [1, 1, 1, 1, 0]);
  assert.ok(B.ler(`\uFEFF${B.exportar(e)}`, HOJE).estado, 'aceita arquivo salvo com BOM');
});
test('importar o mesmo backup quantas vezes for não duplica nada', () => {
  const e = cheio(); let x = e;
  for (let k = 0; k < 3; k++) x = B.aplicar(x, ler(e), 'juntar', HOJE);
  assert.deepEqual(x, e);
});
test('acrescentar não apaga nem muda o que está aqui, e traz só o que falta', () => {
  const aqui = cheio(); const la = structuredClone(aqui);
  la.registros[0].titulo = 'Nome antigo'; la.perfil.cargo = 'Outro cargo'; la.regua[1] = 'x'; la.regua[2] = 'Com apoio';
  registro(la, { titulo: 'Só no backup' }); registro(aqui, { titulo: 'Só aqui' }); aqui.config.tema = 'claro';
  const antes = structuredClone(aqui); const junto = B.aplicar(aqui, ler(la), 'juntar', HOJE);
  assert.deepEqual(junto.registros.map((r) => r.titulo), ['Relatório novo', 'Só aqui', 'Só no backup']);
  for (const r of antes.registros) assert.deepEqual(junto.registros.find((x) => x.id === r.id), r);
  assert.deepEqual([junto.perfil.cargo, junto.regua[1], junto.regua[2], junto.config.tema], ['Analista', 'Começando', 'Com apoio', 'claro']);
  assert.deepEqual(aqui, antes, 'o estado de antes não é tocado');
});
test('a mesma habilidade vinda de outro aparelho não se repete, e os registros continuam ligados a ela', () => {
  const aqui = novo(); const minha = habilidade(aqui, { nome: 'Análise' });
  const la = novo(); const outra = habilidade(la, { nome: 'analise', nivel: 5 }); registro(la, { habilidades: [outra.id] });
  const junto = B.aplicar(aqui, ler(la), 'juntar', HOJE);
  assert.deepEqual(junto.habilidades, [minha]); assert.deepEqual(junto.registros[0].habilidades, [minha.id]);
});
test('o plano em curso daqui continua em curso; o do backup entra no histórico', () => {
  const aqui = cheio(); const la = novo(); P.comecar(la, '2026-06-20'); P.salvarFrente(la, { nome: 'Outra', passo: 'P', prazo: '2026-07-01' });
  const junto = B.aplicar(aqui, ler(la), 'juntar', HOJE);
  assert.equal(P.atual(junto).id, P.atual(aqui).id); assert.equal(P.anteriores(junto).length, 1);
});
test('substituir troca tudo, menos o tema', () => {
  const aqui = cheio(); aqui.config.tema = 'claro'; const la = novo(); registro(la, { titulo: 'Único' });
  const x = B.aplicar(aqui, ler(la), 'trocar', HOJE);
  assert.deepEqual(x.registros.map((r) => r.titulo), ['Único']); assert.equal(x.config.tema, 'claro');
});
test('arquivos errados dão um motivo claro e nenhum estado', () => {
  const b = JSON.parse(B.exportar(cheio()));
  for (const [conteudo, motivo] of [['', /não é um backup válido/], [B.exportar(cheio()).slice(0, 200), /cortado/], ['null', /do Cockpit/], ['[]', /do Cockpit/], [JSON.stringify({ ...b, app: 'outro' }), /do Cockpit/], [JSON.stringify({ ...b, estado: [] }), /do Cockpit/], [JSON.stringify({ ...b, formato: 99 }), /mais nova/], [CC.publico.json(cheio(), HOJE), /exportação pública/]]) {
    const r = B.ler(conteudo, HOJE);
    assert.match(r.erro, motivo); assert.equal(r.estado, undefined);
  }
});
test('dado inválido dentro do backup é descartado e contado', () => {
  const b = JSON.parse(B.exportar(cheio()));
  b.estado.registros.push({ titulo: 'Sem tipo', data: HOJE }, { titulo: 'Ok', data: HOJE, tipo: 'meta', id: '"><script>', link: 'javascript:alert(1)', habilidades: ['x'] });
  const r = B.ler(JSON.stringify(b), HOJE); const ok = r.estado.registros[1];
  assert.equal(r.resumo.descartados, 1); assert.match(ok.id, /^[\w:.-]+$/); assert.deepEqual([ok.link, ok.habilidades], ['', []]);
});
test('avisa quando o backup é antigo e quando faz tempo que não há um', () => {
  const e = cheio(); const velho = { ...structuredClone(e), alteradoEm: '2026-01-01T00:00:00.000Z' };
  assert.equal(B.maisAntigo(velho, e), true); assert.equal(B.maisAntigo(e, velho), false); assert.equal(B.maisAntigo(e, novo()), false);
  assert.equal(B.vencido(e, D.somar(HOJE, 29)), false); assert.equal(B.vencido(e, D.somar(HOJE, 30)), true);
  assert.equal(B.vencido(novo(), D.somar(HOJE, 99)), false, 'sem nada para perder, sem aviso');
});
