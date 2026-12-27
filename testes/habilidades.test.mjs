import test from 'node:test';
import assert from 'node:assert/strict';
import { CC, HOJE, novo, registro, habilidade } from './base.mjs';
const { habilidades: H, datas: D } = CC;

test('distância: o que falta para o nível pedido, nunca negativa', () => {
  for (const [nivel, alvo, d] of [[2, 4, 2], [4, 4, 0], [5, 3, 0], [1, 5, 4], [0, 4, null], [3, 0, null], [0, 0, null]]) assert.equal(H.distancia({ nivel, alvo }), d, `${nivel} para ${alvo}`);
});
test('a matriz começa pela maior distância e deixa por último o que falta avaliar', () => {
  const e = novo();
  habilidade(e, { nome: 'Pronta', nivel: 4, alvo: 4 }); habilidade(e, { nome: 'Sem nível', nivel: 0, alvo: 5 }); habilidade(e, { nome: 'Longe', nivel: 1, alvo: 5 }); habilidade(e, { nome: 'Perto', nivel: 3, alvo: 4 });
  H.editar(e, habilidade(e, { nome: 'Guardada', nivel: 1, alvo: 5 }).id, { arquivada: true }, HOJE);
  assert.deepEqual(H.matriz(e, HOJE).map((x) => [x.h.nome, x.distancia]), [['Longe', 4], ['Perto', 1], ['Pronta', 0], ['Sem nível', null]]);
});
test('prova recente é registro com evidência nos últimos 90 dias, e nunca muda o nível', () => {
  const e = novo(); const h = habilidade(e); const antes = structuredClone(h);
  registro(e, { habilidades: [h.id] });
  assert.deepEqual(H.provas(e, h.id, HOJE), { ligados: 1, comEvidencia: 0, ultima: '', recente: false });
  registro(e, { habilidades: [h.id], data: D.somar(HOJE, -91), guardada: 'Pasta de certificados' });
  assert.equal(H.provas(e, h.id, HOJE).recente, false);
  registro(e, { habilidades: [h.id], data: D.somar(HOJE, -90), link: 'https://example.com' });
  assert.deepEqual(H.provas(e, h.id, HOJE), { ligados: 3, comEvidencia: 2, ultima: D.somar(HOJE, -90), recente: true });
  assert.deepEqual(h, antes, 'quem muda o nível é a pessoa');
});
test('lista sem nomes repetidos; excluir tira a habilidade dos registros', () => {
  const e = novo(); const h = habilidade(e); const r = registro(e, { habilidades: [h.id, 'nao-existe'] });
  assert.deepEqual(r.habilidades, [h.id]);
  assert.match(H.erros(e, { nome: ' analise ' }).nome, /já tem/); assert.deepEqual(H.erros(e, { nome: 'Análise' }, h.id), {});
  assert.equal(habilidade(e, { nome: 'ANALISE' }), h);
  H.excluir(e, h.id); assert.deepEqual([e.habilidades, r.habilidades], [[], []]);
});
test('o significado do nível vem da habilidade ou, na falta, da régua geral', () => {
  const e = novo(); const h = habilidade(e, { niveis: { 4: 'Ensino outras pessoas' } });
  e.regua[2] = 'Faço com apoio'; e.regua[4] = 'Geral';
  assert.deepEqual([H.significado(e, h, 2), H.significado(e, h, 4), H.significado(e, h, 5)], ['Faço com apoio', 'Ensino outras pessoas', '']);
});
test('a data da mudança de nível só anda quando o nível muda', () => {
  const e = novo(); const h = habilidade(e);
  H.editar(e, h.id, { nome: 'Análise', alvo: 5 }, '2026-07-01'); assert.equal(h.mudouEm, HOJE);
  H.editar(e, h.id, { nivel: 3 }, '2026-07-01'); assert.deepEqual([h.nivel, h.mudouEm], [3, '2026-07-01']);
});
