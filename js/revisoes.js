/* Cockpit de Carreira: a revisão do mês em três perguntas. A chave é o mês (AAAA-MM). */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { modelo, datas: D, registros: R } = CC;
  const { texto, num, data, comId } = modelo.limpos;
  modelo.fatia('revisoes', {
    inicial: () => [],
    limpar: (b) => comId(b, (x) => (D.mesValido(x.id) ? { id: x.id, feitaEm: data(x.feitaEm), passo: Math.round(num(x.passo, 0, 0, 2)), entreguei: texto(x.entreguei, 3000), provei: texto(x.provei, 3000), ajusto: texto(x.ajusto, 3000), exemplo: x.exemplo === true } : null), 600),
    juntar: modelo.juntarPorId
  });
  /** Nos últimos 5 dias do mês, a revisão é dele; antes disso, do mês que passou. */
  const daVez = (hoje) => (D.dif(hoje, D.fimDoMes(D.mes(hoje))) < 5 ? D.mes(hoje) : D.mes(D.somar(`${D.mes(hoje)}-01`, -1)));
  const achar = (e, mes) => e.revisoes.find((r) => r.id === mes) || null;
  /** Abre a revisão do mês, ou o rascunho dela. */
  function abrir(e, mes) {
    const ja = achar(e, mes);
    if (ja) return ja;
    const [nova] = modelo.fatias.get('revisoes').limpar([{ id: mes }]);
    if (nova) e.revisoes.push(nova);
    return nova || null;
  }
  const feitas = (e) => e.revisoes.filter((r) => r.feitaEm).sort((a, b) => (a.id < b.id ? 1 : -1));
  /** O que os registros do mês dizem: tudo o que entrou e o que tem evidência. */
  function fatos(e, mes) {
    const entregue = R.noPeriodo(e, { de: `${mes}-01`, ate: D.fimDoMes(mes) });
    return { entregue, provado: entregue.filter(R.temEvidencia) };
  }
  /** Só chama quando já havia registro até o fim daquele mês. */
  const pendente = (e, hoje) => { const mes = daVez(hoje); const r = achar(e, mes); return R.contaveis(e).some((x) => x.data <= D.fimDoMes(mes)) && !(r && r.feitaEm) ? mes : ''; };
  CC.revisoes = { daVez, achar, abrir, feitas, fatos, pendente };
})();
