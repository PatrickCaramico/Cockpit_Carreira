/* Cockpit de Carreira: exemplos inventados e genéricos, para ver o painel cheio antes de começar. Saem com um toque e nunca vão para a exportação pública. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { datas: D, modelo } = CC;
  const ex = { exemplo: true };
  /** Só entra em um app sem registros, para não se misturar com nada. */
  function criar(e, hoje) {
    if (e.registros.length) return false;
    const ha = (n) => D.somar(hoje, -n);
    const bruto = structuredClone(e);
    bruto.habilidades.push(
      { id: 'ex-comunicacao', nome: 'Comunicação (exemplo)', nivel: 3, alvo: 4, ...ex }, { id: 'ex-planejamento', nome: 'Planejamento (exemplo)', nivel: 2, alvo: 4, ...ex }, { id: 'ex-ferramentas', nome: 'Ferramentas digitais (exemplo)', nivel: 4, alvo: 4, ...ex });
    bruto.registros.push(
      { id: 'ex-1', titulo: 'Novo roteiro de atendimento', data: ha(12), tipo: 'entrega', area: 'Processos', resultado: 'A equipe passou a seguir um roteiro só.', situacao: 'Cada pessoa atendia de um jeito.', acao: 'Reuni os casos mais comuns e escrevi um roteiro de uma página.', guardada: 'Documento na minha pasta de trabalho', habilidades: ['ex-comunicacao', 'ex-planejamento'], ...ex },
      { id: 'ex-2', titulo: 'Site de receitas', data: ha(40), tipo: 'projeto', area: 'Projetos pessoais', resultado: 'Publicado e aberto para quem quiser usar.', link: 'https://example.com/', habilidades: ['ex-ferramentas'], ...ex },
      { id: 'ex-3', titulo: 'Curso de planilhas', data: ha(75), tipo: 'curso', area: 'Estudos', resultado: 'Terminei todos os módulos.', habilidades: ['ex-ferramentas'], ...ex },
      { id: 'ex-4', titulo: 'Clareza nas reuniões', data: ha(120), tipo: 'feedback', area: 'Processos', resultado: 'Ouvi que as minhas pautas deixam a conversa mais objetiva.', habilidades: ['ex-comunicacao'], ...ex },
      { id: 'ex-5', titulo: 'Ler um livro técnico por mês', data: ha(160), tipo: 'meta', area: 'Estudos', resultado: '', habilidades: [], ...ex });
    if (CC.perfil.vazio(e.perfil)) bruto.perfil = { cargo: 'Analista (exemplo)', foco: 'Melhorar processos', desde: D.somarMeses(hoje, -27), proximo: 'Coordenação (exemplo)', prazo: D.somarMeses(hoje, 9), ...ex };
    if (!CC.plano.atual(e)) bruto.planos.push({ id: 'ex-plano', inicio: ha(20), frentes: [{ id: 'ex-f1', nome: 'Conduzir uma reunião por semana', passo: 'Escrever a pauta da próxima.', prazo: D.somar(hoje, 14), registros: ['ex-1'], ...ex }, { id: 'ex-f2', nome: 'Planejar um projeto do começo ao fim', passo: 'Listar as etapas em uma página.', prazo: D.somar(hoje, 45), registros: [], ...ex }], ...ex });
    Object.assign(e, modelo.limparEstado(bruto, hoje));
    return true;
  }
  const tem = (e) => e.perfil.exemplo || ['registros', 'habilidades', 'planos', 'revisoes'].some((k) => e[k].some((x) => x.exemplo));
  /** Tira os exemplos. O que a pessoa criou fica; um exemplo que ela editou deixou de ser exemplo. */
  function remover(e, hoje) {
    const bruto = structuredClone(e);
    const usadas = new Set(bruto.registros.filter((r) => !r.exemplo).flatMap((r) => r.habilidades)); // habilidade de exemplo em registro de verdade fica
    bruto.habilidades = bruto.habilidades.filter((h) => !h.exemplo || usadas.has(h.id)).map((h) => ({ ...h, exemplo: false }));
    for (const p of bruto.planos) { p.frentes = p.frentes.filter((f) => !f.exemplo); if (p.frentes.length) p.exemplo = false; }
    for (const k of ['registros', 'planos', 'revisoes']) bruto[k] = bruto[k].filter((x) => !x.exemplo);
    if (bruto.perfil.exemplo) bruto.perfil = {};
    Object.assign(e, modelo.limparEstado(bruto, hoje));
  }
  CC.exemplos = { criar, tem, remover };
})();
