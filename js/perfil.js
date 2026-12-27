/* Cockpit de Carreira: onde estou e qual é o próximo nível. Tudo escrito pela pessoa; só o tempo na função é calculado. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { modelo, datas: D } = CC;
  const { objeto, texto, data } = modelo.limpos;
  const limpar = (b) => { const x = objeto(b); return { cargo: texto(x.cargo, 100).trim(), foco: texto(x.foco, 200).trim(), desde: data(x.desde), proximo: texto(x.proximo, 100).trim(), prazo: data(x.prazo), exemplo: x.exemplo === true }; };
  const vazio = (p) => !(p.cargo || p.foco || p.desde || p.proximo || p.prazo);
  modelo.fatia('perfil', {
    inicial: () => limpar(), limpar,
    juntar: (aqui, backup) => (vazio(aqui) ? backup : aqui) // inteiro: misturar o cargo de um com a data do outro contaria um tempo falso
  });
  const tempoNaFuncao = (p, hoje) => D.tempo(p.desde, hoje);
  function erros(d, hoje) {
    const r = {};
    if (d.desde && d.desde > hoje) r.desde = 'Essa data ainda não chegou.';
    if (d.prazo && !d.proximo.trim()) r.proximo = 'Diga qual é o próximo nível desse prazo.';
    return r;
  }
  const salvar = (e, d) => { e.perfil = limpar(d); };
  CC.perfil = { vazio, tempoNaFuncao, erros, salvar };
})();
