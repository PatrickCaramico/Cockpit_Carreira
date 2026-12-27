import test from 'node:test';
import assert from 'node:assert/strict';
import { CC, novo, HOJE } from './base.mjs';
const { datas: D, texto: T, modelo } = CC;

test('datas: meses, fim de mês e datas que não existem', () => {
  assert.equal(D.fimDoMes('2027-02'), '2027-02-28'); assert.equal(D.fimDoMes('2028-02'), '2028-02-29');
  assert.equal(D.somarMeses('2026-01-31', 1), '2026-02-28'); assert.equal(D.somarMeses('2026-03-15', -12), '2025-03-15'); assert.equal(D.somarMeses('2026-11-30', 3), '2027-02-28');
  for (const x of ['2027-02-29', '2027-13-01', '2027-1-1', '', null, 5]) assert.equal(D.valida(x), false, String(x));
});
test('texto: comparação sem acento, sem maiúscula e sem espaço sobrando', () => {
  assert.equal(T.normal('  Comunicação   ORAL '), 'comunicacao oral');
  assert.equal(T.lista(['a', 'b', 'c']), 'a, b e c');
});
test('limpar um estado estragado devolve um estado válido', () => {
  for (const lixo of [null, 5, 'x', [], {}, Object.fromEntries(Object.keys(novo()).map((k) => [k, 'x'])), Object.fromEntries(Object.keys(novo()).map((k) => [k, [null, 1, {}]]))]) {
    const e = modelo.limparEstado(lixo, HOJE);
    assert.deepEqual(e, { ...novo(), criadoEm: e.criadoEm });
  }
});
test('um módulo novo só precisa registrar a sua fatia, e uma fatia desconhecida não se perde', () => {
  assert.deepEqual(modelo.limparEstado({ futuro: { n: 1 } }, HOJE).futuro, { n: 1 });
  modelo.fatia('teste', { inicial: () => ({ n: 0 }), limpar: (b) => ({ n: Number.isInteger(b && b.n) ? b.n : 0 }), juntar: (a, b) => ({ n: a.n || b.n }) });
  try {
    assert.deepEqual(novo().teste, { n: 0 });
    assert.deepEqual(modelo.limparEstado({ teste: { n: 7 } }, HOJE).teste, { n: 7 });
  } finally { modelo.fatias.delete('teste'); }
});
