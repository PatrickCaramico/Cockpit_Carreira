import test from 'node:test';
import assert from 'node:assert/strict';
import { CC, HOJE, novo, registro, habilidade } from './base.mjs';
const { resumos: S, registros: R, datas: D, perfil } = CC;
const PERIODO = { de: '2026-01-01', ate: HOJE };
/** Tudo o que o modelo fixo pode escrever sozinho. Qualquer outra palavra precisa estar nos dados. */
const MOLDE = 'Período a De Função desde Resultado Situação O que eu fiz Evidência Onde está a prova Habilidades ligadas estes registros em andamento ainda não lançado Entregas no trabalho Projetos pessoais Cursos e certificações Feedbacks recebidos Metas batidas';
const palavras = (t) => new Set(CC.texto.normal(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean));

function historia() {
  const e = novo(); const h = habilidade(e, { nome: 'Automação' }); habilidade(e, { nome: 'Oratória' });
  perfil.salvar(e, { cargo: 'Analista', desde: '2024-03-10', proximo: 'Coordenação', prazo: '2027-01-01' });
  registro(e, { titulo: 'Rotina de relatórios', data: '2026-03-02', resultado: 'Cortou 3 horas por semana.', situacao: 'Era manual', acao: 'Escrevi um script', guardada: 'Pasta de avaliação', habilidades: [h.id] });
  registro(e, { titulo: 'App de listas', data: '2026-04-05', tipo: 'projeto', area: 'Web', link: 'https://example.com/app', pronto: false });
  registro(e, { titulo: 'Elogio à clareza', data: '2026-05-05', tipo: 'feedback', resultado: 'Pauta objetiva' });
  registro(e, { titulo: 'Fora do período', data: '2025-12-31', resultado: 'Nunca aparece 77' });
  R.editar(e, registro(e, { titulo: 'Arquivado também não' }).id, { arquivado: true }, HOJE);
  return e;
}
test('os três textos só têm palavras dos registros ou do modelo fixo, e nenhum número novo', () => {
  const e = historia(); const lista = R.noPeriodo(e, PERIODO);
  const datas = [...lista.map((r) => r.data), PERIODO.de, PERIODO.ate, e.perfil.desde].flatMap((d) => [D.curta(d), D.mesAno(d)]);
  const permitido = palavras([MOLDE, ...datas, e.perfil.cargo, 'Automação', ...lista.flatMap((r) => [r.titulo, r.area, r.resultado, r.situacao, r.acao, r.link, r.guardada])].join(' '));
  for (const [nome, texto] of Object.entries(S.montar(e, PERIODO))) {
    assert.ok(texto.length > 40, nome);
    assert.deepEqual([...palavras(texto)].filter((p) => !permitido.has(p)), [], nome);
    assert.doesNotMatch(texto, /Fora do período|Arquivado|Oratória|undefined|null/, nome);
  }
});
test('avaliação: texto completo, com o que está em branco simplesmente ausente', () => {
  assert.equal(S.montar(historia(), PERIODO).avaliacao, `Período: 1 jan 2026 a 15 jun 2026
Função: Analista, desde mar 2024

Entregas no trabalho
- Rotina de relatórios (mar 2026)
  Resultado: Cortou 3 horas por semana.
  Situação: Era manual
  O que eu fiz: Escrevi um script
  Onde está a prova: Pasta de avaliação

Projetos pessoais
- App de listas (abr 2026, ainda não lançado)
  Evidência: https://example.com/app

Feedbacks recebidos
- Elogio à clareza (mai 2026)
  Resultado: Pauta objetiva

Habilidades ligadas a estes registros
Automação`);
});
test('currículo: uma linha por registro, sem feedback e sem o lugar da prova', () => {
  assert.equal(S.montar(historia(), PERIODO).curriculo, `Entregas no trabalho
- Rotina de relatórios: Cortou 3 horas por semana (Dados, mar 2026)

Projetos pessoais
- App de listas (Web, abr 2026, ainda não lançado) https://example.com/app

Habilidades
Automação`);
});
test('LinkedIn: curto, com no máximo cinco registros e os que têm resultado primeiro', () => {
  const e = historia(); const { linkedin } = S.montar(e, PERIODO);
  assert.equal(linkedin, `De jan 2026 a jun 2026:

• App de listas, ainda não lançado. https://example.com/app
• Rotina de relatórios. Cortou 3 horas por semana.

Habilidades: Automação.`);
  for (let k = 0; k < 6; k++) registro(e, { titulo: `Extra ${k}`, data: '2026-06-10' });
  const cheio = S.montar(e, PERIODO).linkedin;
  assert.equal(cheio.match(/^•/gm).length, 5); assert.match(cheio, /Rotina de relatórios/);
});
test('só entram os registros selecionados; sem nenhum, não há texto', () => {
  const e = historia(); const [app] = R.noPeriodo(e, PERIODO).filter((r) => r.tipo === 'projeto');
  const t = S.montar(e, PERIODO, [app.id]);
  assert.match(t.avaliacao, /App de listas/); assert.doesNotMatch(t.avaliacao + t.curriculo + t.linkedin, /Rotina|Automação/);
  const vazio = { avaliacao: '', curriculo: '', linkedin: '' };
  assert.deepEqual(S.montar(e, PERIODO, []), vazio); assert.deepEqual(S.montar(novo(), PERIODO), vazio);
});
