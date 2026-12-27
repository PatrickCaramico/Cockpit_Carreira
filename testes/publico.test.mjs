import test from 'node:test';
import assert from 'node:assert/strict';
import { CC, HOJE, novo, registro, habilidade } from './base.mjs';
const { publico: X, registros: R } = CC;

test('só sai o que foi marcado: nada de arquivados, exemplos, perfil, plano ou lugar da prova', () => {
  const e = novo(); const h = habilidade(e, { nome: 'Web' }); habilidade(e, { nome: 'Habilidade privada' });
  CC.exemplos.criar(e, HOJE); e.registros.forEach((r) => { r.publico = true; });
  CC.perfil.salvar(e, { cargo: 'Cargo privado' });
  registro(e, { titulo: 'Marcado', publico: true, resultado: 'No ar', guardada: 'Pasta privada', link: 'https://example.com/x', habilidades: [h.id] });
  registro(e, { titulo: 'Registro privado' });
  R.editar(e, registro(e, { titulo: 'Arquivado privado', publico: true }).id, { arquivado: true }, HOJE);
  const j = JSON.parse(X.json(e, HOJE));
  assert.deepEqual([j.app, j.tipo, j.registros.length], ['cockpit-carreira', 'publico', 1]);
  assert.deepEqual(j.registros[0], { id: j.registros[0].id, titulo: 'Marcado', data: '2026-06-01', tipo: 'entrega', concluido: true, area: 'Dados', resultado: 'No ar', link: 'https://example.com/x', habilidades: ['Web'] });
  for (const t of [X.json(e, HOJE), X.markdown(e)]) { assert.match(t, /Marcado/); assert.doesNotMatch(t, /privad|exemplo\b/i); }
});
test('nada marcado, nada sai', () => {
  const e = novo(); registro(e);
  assert.deepEqual(X.dados(e), []); assert.equal(X.markdown(e), '# Entregas e conquistas\n');
});
test('o Markdown não interpreta o texto da pessoa', () => {
  const e = novo(); registro(e, { titulo: '<img src=x> [a](b)\n# título', publico: true });
  assert.match(X.markdown(e), /^## \\<img src=x\\> \\\[a\\\]\(b\) \\# título$/m);
});
