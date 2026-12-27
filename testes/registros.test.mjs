import test from 'node:test';
import assert from 'node:assert/strict';
import { CC, HOJE, novo, registro, habilidade } from './base.mjs';
const { registros: R, plano: P } = CC;
const titulos = (l) => l.map((r) => r.titulo);
function historia() {
  const e = novo(); const h = habilidade(e, { nome: 'Negociação' });
  registro(e, { titulo: 'Painel de vendas', data: '2026-05-10', area: 'Dados', resultado: 'Relatório único' });
  registro(e, { titulo: 'App de receitas', data: '2025-11-02', tipo: 'projeto', area: 'Web', acao: 'Escrevi o código' });
  registro(e, { titulo: 'Curso de SQL', data: '2025-03-01', tipo: 'curso', area: 'dados' });
  registro(e, { titulo: 'Acordo com fornecedor', data: '2026-01-20', area: '', habilidades: [h.id] });
  R.editar(e, registro(e, { titulo: 'Antigo', data: '2024-01-01' }).id, { arquivado: true }, HOJE);
  return e;
}
test('cadastro mínimo: só título e data; o que não foi escrito fica vazio', () => {
  const e = novo(); const r = R.criar(e, { titulo: ' Entreguei ', data: HOJE, tipo: 'entrega' }, HOJE);
  assert.deepEqual([r.titulo, r.resultado, r.situacao, r.acao, r.link, r.guardada, r.publico], ['Entreguei', '', '', '', '', '', false]);
  assert.equal(R.temProva(r), false); assert.equal(R.temEvidencia(r), false);
});
test('erros do cadastro: título, data que não existe, data no futuro e link que não é da web', () => {
  assert.deepEqual(Object.keys(R.erros({ titulo: ' ', data: '' }, HOJE)), ['titulo', 'data']);
  assert.match(R.erros({ titulo: 'x', data: '2026-06-16' }, HOJE).data, /ainda não chegou/);
  assert.ok(R.erros({ titulo: 'x', data: HOJE, link: 'javascript:alert(1)' }, HOJE).link);
  assert.deepEqual(R.erros({ titulo: 'x', data: HOJE, link: 'https://example.com/a' }, HOJE), {});
  assert.equal(R.link('javascript:alert(1)'), ''); assert.equal(R.link('pasta/arquivo'), '');
});
test('a linha do tempo filtra por tipo, área e ano, do mais novo para o mais antigo', () => {
  const e = historia();
  assert.deepEqual(titulos(R.filtrar(e)), ['Painel de vendas', 'Acordo com fornecedor', 'App de receitas', 'Curso de SQL']);
  assert.deepEqual(titulos(R.filtrar(e, { tipo: 'projeto' })), ['App de receitas']);
  assert.deepEqual(titulos(R.filtrar(e, { area: 'DADOS' })), ['Painel de vendas', 'Curso de SQL']);
  assert.deepEqual(titulos(R.filtrar(e, { ano: '2025' })), ['App de receitas', 'Curso de SQL']);
  assert.deepEqual(titulos(R.filtrar(e, { ano: '2025', area: 'Dados', tipo: 'curso' })), ['Curso de SQL']);
  assert.deepEqual(titulos(R.filtrar(e, { arquivados: true })), ['Antigo']);
  assert.deepEqual(R.anos(e), ['2026', '2025', '2024']); assert.deepEqual(R.areas(e), ['Dados', 'Web']);
});
test('a busca ignora acento, exige todas as palavras e olha todos os textos e as habilidades', () => {
  const e = historia(); const busca = (b, f = {}) => titulos(R.filtrar(e, { busca: b, ...f }));
  assert.deepEqual(busca('relatorio'), ['Painel de vendas']);
  assert.deepEqual(busca('ESCREVI codigo'), ['App de receitas']);
  assert.deepEqual(busca('negociacao'), ['Acordo com fornecedor']);
  assert.deepEqual(busca('painel receitas'), []);
  assert.deepEqual(busca('   ').length, 4);
  assert.deepEqual(busca('curso', { ano: '2026' }), []);
});
test('editar, arquivar e excluir; excluir também sai do plano', () => {
  const e = historia(); const r = R.filtrar(e)[0];
  P.comecar(e, HOJE); const f = P.salvarFrente(e, { nome: 'F', passo: 'P', prazo: '2026-07-01', registros: [r.id] });
  assert.ok(R.editar(e, r.id, { titulo: 'Novo nome', area: 'web' }, HOJE));
  assert.deepEqual([r.titulo, r.area, r.data], ['Novo nome', 'Web', '2026-05-10']);
  assert.equal(R.editar(e, r.id, { titulo: '' }, HOJE), false); assert.equal(r.titulo, 'Novo nome');
  R.excluir(e, r.id);
  assert.equal(R.achar(e, r.id), null); assert.deepEqual(f.registros, []);
});
test('números do período: só o que foi registrado, terminado e fora do arquivo', () => {
  const e = historia();
  registro(e, { titulo: 'Projeto no meio', tipo: 'projeto', pronto: false }); registro(e, { titulo: 'Meta', tipo: 'meta', data: '2026-02-02' });
  const p = R.periodo(e, 'ano', HOJE);
  assert.deepEqual(p, { de: '2026-01-01', ate: HOJE });
  assert.deepEqual(R.numeros(e, p), { entregas: 2, projetos: 0, cursos: 0, metas: 1, feedbacks: 0, andamento: 1, total: 4 });
  assert.deepEqual(R.periodo(e, 'dias90', HOJE), { de: '2026-03-18', ate: HOJE });
  assert.deepEqual(R.periodo(e, 'meses12', HOJE), { de: '2025-06-16', ate: HOJE });
  assert.equal(R.periodo(e, 'tudo', HOJE).de, '2025-03-01');
  assert.equal(R.numeros(e, R.periodo(e, 'tudo', HOJE)).cursos, 1);
});
test('exemplos: genéricos, somem dos números no primeiro registro de verdade e saem sem levar nada', () => {
  const e = novo();
  assert.equal(CC.exemplos.criar(e, HOJE), true); assert.equal(CC.exemplos.criar(e, HOJE), false);
  assert.ok(R.soExemplos(e)); assert.ok(R.contaveis(e).length > 0);
  const meu = registro(e, { habilidades: ['ex-comunicacao'] });
  assert.deepEqual(titulos(R.contaveis(e)), [meu.titulo]);
  R.editar(e, 'ex-3', { titulo: 'Agora é meu' }, HOJE);
  CC.exemplos.remover(e, HOJE);
  assert.deepEqual(titulos(e.registros).sort(), ['Agora é meu', 'Relatório novo']);
  assert.deepEqual(e.habilidades.map((h) => h.id).sort(), ['ex-comunicacao', 'ex-ferramentas'], 'a habilidade usada em registro meu fica');
  assert.deepEqual([e.planos, CC.perfil.vazio(e.perfil), CC.exemplos.tem(e)], [[], true, false]);
});
