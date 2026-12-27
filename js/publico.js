/* Cockpit de Carreira: exportação pública, só com o que a pessoa marcou. Exemplos, arquivados e o lugar onde a prova está guardada nunca saem. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { datas: D, registros: R, habilidades: H } = CC;
  const marcados = (e) => e.registros.filter((r) => r.publico && !r.arquivado && !r.exemplo).sort(R.maisNovo);
  /** Lista fechada de campos: um campo novo no registro não vaza sozinho. Campo vazio não entra. */
  function dados(e) {
    return marcados(e).map((r) => Object.fromEntries(Object.entries({
      id: r.id, titulo: r.titulo, data: r.data, tipo: r.tipo, concluido: r.pronto, area: r.area, resultado: r.resultado, situacao: r.situacao, acao: r.acao, link: r.link,
      habilidades: r.habilidades.map((h) => H.achar(e, h)).filter(Boolean).map((h) => h.nome)
    }).filter(([, v]) => v !== '' && !(Array.isArray(v) && !v.length))));
  }
  const json = (e, hoje) => `${JSON.stringify({ app: 'cockpit-carreira', tipo: 'publico', formato: 1, geradoEm: hoje, registros: dados(e) }, null, 2)}\n`;
  /** O texto da pessoa entra como texto: nada nele vira título, link ou HTML no Markdown. */
  const md = (t) => String(t).replace(/([\\`*_[\]<>#|~])/g, '\\$1').replace(/\s*\n\s*/g, ' ');
  function markdown(e) {
    return `${['# Entregas e conquistas', ...dados(e).map((r) => [`## ${md(r.titulo)}`, `${R.TIPOS[r.tipo].nome}${r.area ? `, ${md(r.area)}` : ''}, ${D.mesAno(r.data)}${r.concluido ? '' : ', em andamento'}`,
      ...[['Situação', r.situacao], ['O que eu fiz', r.acao], ['Resultado', r.resultado]].filter(([, v]) => v).map(([t, v]) => `**${t}:** ${md(v)}`), r.link && `**Evidência:** <${r.link}>`, r.habilidades && `**Habilidades:** ${r.habilidades.map(md).join(', ')}`].filter(Boolean).join('\n\n'))].join('\n\n')}\n`;
  }
  CC.publico = { marcados, dados, json, markdown };
})();
