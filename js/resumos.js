/* Cockpit de Carreira: três textos montados com modelo fixo, só com o que está escrito nos registros.
   Regras: campo vazio não vira linha, nada é contado nem calculado, e nenhuma palavra que qualifique entra por conta do app. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { datas: D, texto: T, registros: R } = CC;
  const MAX_LINKEDIN = 5;
  const semPonto = (t) => t.replace(/[.\s]+$/, '');
  const andando = (r) => (r.pronto ? '' : r.tipo === 'curso' ? ', em andamento' : ', ainda não lançado');
  const nomes = (e, lista) => [...new Set(lista.flatMap((r) => r.habilidades))].map((h) => CC.habilidades.achar(e, h)).filter(Boolean).map((h) => h.nome).sort(T.ordem);
  const grupos = (lista, tipos = Object.keys(R.TIPOS)) => tipos.map((t) => [R.TIPOS[t].grupo, lista.filter((r) => r.tipo === t)]).filter(([, l]) => l.length);
  const juntar = (blocos) => blocos.filter(Boolean).join('\n\n');
  const noPeriodo = ({ de, ate }) => `${D.curta(de)} a ${D.curta(ate)}`;

  /** Para a avaliação de desempenho: tudo o que foi escrito, agrupado por tipo. */
  function avaliacao(e, lista, p) {
    const { cargo, desde } = e.perfil;
    const item = (r) => [`- ${r.titulo} (${D.mesAno(r.data)}${andando(r)})`, r.resultado && `  Resultado: ${r.resultado}`, r.situacao && `  Situação: ${r.situacao}`, r.acao && `  O que eu fiz: ${r.acao}`, r.link && `  Evidência: ${r.link}`, r.guardada && `  Onde está a prova: ${r.guardada}`].filter(Boolean).join('\n');
    const h = nomes(e, lista);
    return juntar([[`Período: ${noPeriodo(p)}`, cargo && `Função: ${cargo}${desde ? `, desde ${D.mesAno(desde)}` : ''}`].filter(Boolean).join('\n'), ...grupos(lista).map(([g, l]) => `${g}\n${l.map(item).join('\n')}`), h.length ? `Habilidades ligadas a estes registros\n${h.join(', ')}` : '']);
  }
  /** Tópicos de uma linha. Feedback fica de fora: é fala de outra pessoa. */
  function curriculo(e, lista) {
    const usar = lista.filter((r) => r.tipo !== 'feedback');
    const item = (r) => `- ${semPonto(r.titulo)}${r.resultado ? `: ${semPonto(r.resultado)}` : ''} (${[r.area, D.mesAno(r.data)].filter(Boolean).join(', ')}${andando(r)})${r.link ? ` ${r.link}` : ''}`;
    const h = nomes(e, usar);
    return juntar([...grupos(usar).map(([g, l]) => `${g}\n${l.map(item).join('\n')}`), h.length ? `Habilidades\n${h.join(', ')}` : '']);
  }
  /** Curto: até cinco registros, primeiro os que têm resultado escrito e depois os mais recentes. Sem feedback e sem onde a prova está guardada. */
  function linkedin(e, lista, p) {
    const usar = lista.filter((r) => r.tipo !== 'feedback').sort((a, b) => !!b.resultado - !!a.resultado || R.maisNovo(a, b)).slice(0, MAX_LINKEDIN).sort(R.maisNovo);
    if (!usar.length) return '';
    const h = nomes(e, usar);
    const de = D.mesAno(p.de); const ate = D.mesAno(p.ate);
    return juntar([`${de === ate ? T.maiuscula(de) : `De ${de} a ${ate}`}:`, usar.map((r) => `• ${semPonto(r.titulo)}${andando(r)}.${r.resultado ? ` ${semPonto(r.resultado)}.` : ''}${r.link ? ` ${r.link}` : ''}`).join('\n'), h.length ? `Habilidades: ${h.join(', ')}.` : '']);
  }
  const TEXTOS = { avaliacao: 'Avaliação de desempenho', curriculo: 'Tópicos para currículo', linkedin: 'Texto curto para LinkedIn' };
  /** Monta os três. `ids` limita aos registros que a pessoa deixou marcados. */
  function montar(e, p, ids = null) {
    const lista = R.noPeriodo(e, p).filter((r) => !ids || ids.includes(r.id));
    return lista.length ? { avaliacao: avaliacao(e, lista, p), curriculo: curriculo(e, lista), linkedin: linkedin(e, lista, p) } : { avaliacao: '', curriculo: '', linkedin: '' };
  }
  CC.resumos = { TEXTOS, MAX_LINKEDIN, montar };
})();
