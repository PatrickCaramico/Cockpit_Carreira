import test from 'node:test';
import assert from 'node:assert/strict';
import { CC, HOJE, novo, registro } from './base.mjs';
const { plano: P, revisoes: V, datas: D } = CC;
const frente = (extra = {}) => ({ nome: 'Frente', passo: 'Primeiro passo', prazo: '2026-07-01', ...extra });

test('plano de 90 dias com no máximo 3 frentes, cada uma com passo e prazo dentro dele', () => {
  const e = novo(); const p = P.comecar(e, HOJE);
  assert.equal(P.fim(p), '2026-09-12'); assert.deepEqual(P.andamento(p, HOJE), { dia: 1, restam: 89, acabou: false });
  assert.deepEqual(Object.keys(P.erros(p, { nome: '', passo: '', prazo: '' })), ['nome', 'passo', 'prazo']);
  assert.ok(P.erros(p, frente({ prazo: '2026-09-13' })).prazo); assert.ok(P.erros(p, frente({ prazo: '2026-06-14' })).prazo);
  for (let k = 0; k < 3; k++) assert.ok(P.salvarFrente(e, frente({ nome: `F${k}` })));
  assert.equal(P.salvarFrente(e, frente({ nome: 'Quarta' })), false); assert.equal(p.frentes.length, 3);
  assert.ok(P.salvarFrente(e, frente({ nome: 'Mudou' }), p.frentes[0].id)); assert.equal(p.frentes[0].nome, 'Mudou');
});
test('ligar registros às frentes, e começar outro plano guarda o anterior', () => {
  const e = novo(); const r = registro(e); const p = P.comecar(e, HOJE);
  const a = P.salvarFrente(e, frente({ registros: [r.id, 'nao-existe'] })); const b = P.salvarFrente(e, frente({ nome: 'B' }));
  assert.deepEqual(a.registros, [r.id]);
  P.ligar(e, r.id, [b.id]); assert.deepEqual([a.registros, b.registros], [[], [r.id]]);
  const novoPlano = P.comecar(e, '2026-09-20');
  assert.equal(P.atual(e), novoPlano); assert.deepEqual(P.anteriores(e), [p]); assert.equal(p.encerradoEm, '2026-09-20');
  assert.ok(P.andamento(p, '2026-09-20').acabou);
});
test('revisão do mês: a da vez, os fatos do mês e o histórico', () => {
  assert.equal(V.daVez('2026-06-15'), '2026-05'); assert.equal(V.daVez('2026-06-26'), '2026-06'); assert.equal(V.daVez('2026-01-03'), '2025-12');
  const e = novo();
  assert.equal(V.pendente(e, HOJE), '', 'sem registros, sem cobrança');
  registro(e, { titulo: 'A', data: '2026-05-01' }); registro(e, { titulo: 'B', data: '2026-05-31', link: 'https://example.com' }); registro(e, { titulo: 'C', data: '2026-06-01' });
  const f = V.fatos(e, '2026-05');
  assert.deepEqual([f.entregue.map((r) => r.titulo), f.provado.map((r) => r.titulo)], [['B', 'A'], ['B']]);
  assert.equal(V.pendente(e, HOJE), '2026-05');
  Object.assign(V.abrir(e, '2026-05'), { feitaEm: HOJE, entreguei: 'x' });
  assert.equal(V.pendente(e, HOJE), ''); assert.equal(V.feitas(e).length, 1); assert.equal(V.abrir(e, '2026-05').entreguei, 'x');
  assert.equal(V.abrir(e, '2026-99'), null); assert.equal(D.mesValido('2026-99'), false);
});
