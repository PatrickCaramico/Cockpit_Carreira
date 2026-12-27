import test from 'node:test';
import assert from 'node:assert/strict';
import { CC, HOJE, novo } from './base.mjs';
const { perfil: P, datas: D } = CC;
const extenso = (de, ate) => D.tempoPorExtenso(D.tempo(de, ate));

test('tempo na função em anos, meses e dias de calendário', () => {
  assert.deepEqual(D.tempo('2024-03-10', '2026-06-15'), { anos: 2, meses: 3, dias: 5 });
  assert.deepEqual(D.tempo('2025-06-16', '2026-06-15'), { anos: 0, meses: 11, dias: 30 }, 'um dia antes do aniversário ainda não é um ano');
  assert.deepEqual(D.tempo('2025-06-15', '2026-06-15'), { anos: 1, meses: 0, dias: 0 });
});
test('fim de mês e ano bissexto não adiantam nem atrasam a conta', () => {
  assert.deepEqual(D.tempo('2026-01-31', '2026-02-28'), { anos: 0, meses: 1, dias: 0 });
  assert.deepEqual(D.tempo('2026-01-31', '2026-03-30'), { anos: 0, meses: 1, dias: 30 });
  assert.deepEqual(D.tempo('2024-02-29', '2025-02-28'), { anos: 1, meses: 0, dias: 0 });
});
test('por extenso: singular, plural, só anos, só dias e o primeiro dia', () => {
  assert.equal(extenso('2024-03-10', HOJE), '2 anos e 3 meses');
  assert.equal(extenso('2025-05-15', HOJE), '1 ano e 1 mês');
  assert.equal(extenso('2023-06-15', HOJE), '3 anos');
  assert.equal(extenso('2026-06-03', HOJE), '12 dias');
  assert.equal(extenso(HOJE, HOJE), 'primeiro dia');
});
test('sem data ou com data no futuro, não há tempo a mostrar', () => {
  assert.equal(P.tempoNaFuncao({ desde: '' }, HOJE), null);
  assert.equal(P.tempoNaFuncao({ desde: '2026-06-16' }, HOJE), null);
  assert.ok(P.erros({ desde: '2026-06-16', prazo: '', proximo: '' }, HOJE).desde);
  assert.ok(P.erros({ desde: '', prazo: '2027-01-01', proximo: ' ' }, HOJE).proximo);
});
test('salvar limpa os espaços e tira a marca de exemplo', () => {
  const e = novo(); P.salvar(e, { cargo: ' Analista ', desde: '2025-01-01' });
  assert.deepEqual(e.perfil, { cargo: 'Analista', foco: '', desde: '2025-01-01', proximo: '', prazo: '', exemplo: false });
});
