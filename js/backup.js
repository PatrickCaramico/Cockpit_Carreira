/* Cockpit de Carreira: backup em JSON. Só sai do aparelho quando a pessoa pede, e um arquivo ruim nunca estraga o que está salvo. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { datas: D, modelo, registros: R } = CC;
  const APP = 'cockpit-carreira';
  const AVISO_DIAS = 30;
  const exportar = (e, quando = new Date().toISOString()) => JSON.stringify({ app: APP, tipo: 'backup', formato: modelo.FORMATO, versao: modelo.VERSAO_APP, exportadoEm: quando, estado: e }, null, 1);

  /** Confere o arquivo sem mexer em nada: { erro } ou { estado, resumo }. */
  function ler(conteudo, hoje) {
    let b;
    try { b = JSON.parse(String(conteudo).replace(/^\uFEFF/, '')); } catch (_) { return { erro: 'Este arquivo não é um backup válido: o conteúdo está cortado ou não é JSON.' }; }
    if (b && b.app === APP && b.tipo === 'publico') return { erro: 'Este arquivo é a exportação pública, não o backup. Ele não tem todos os seus dados.' };
    if (!b || b.app !== APP || b.tipo !== 'backup' || !b.estado || typeof b.estado !== 'object' || Array.isArray(b.estado)) return { erro: 'Este arquivo não é um backup do Cockpit de Carreira.' };
    if (!(b.formato <= modelo.FORMATO)) return { erro: 'Este backup veio de uma versão mais nova do app. Atualize e tente de novo.' };
    const estado = modelo.limparEstado(b.estado, hoje);
    const lidos = Array.isArray(b.estado.registros) ? b.estado.registros.length : 0;
    const quando = typeof b.exportadoEm === 'string' ? b.exportadoEm.slice(0, 10) : '';
    return { estado, resumo: { exportadoEm: D.valida(quando) ? quando : '', registros: estado.registros.length, habilidades: estado.habilidades.length, planos: estado.planos.length, revisoes: estado.revisoes.filter((r) => r.feitaEm).length, descartados: lidos - estado.registros.length } };
  }
  /** O backup foi feito antes da última mudança deste aparelho? */
  const maisAntigo = (estado, atual) => !!(atual.alteradoEm && estado.alteradoEm < atual.alteradoEm);
  /** A mesma habilidade criada em dois aparelhos tem ids diferentes: os registros do backup passam a apontar para a daqui. */
  function reconhecer(atual, novo) {
    const n = structuredClone(novo); const troca = new Map();
    for (const h of n.habilidades) { const aqui = CC.habilidades.porNome(atual, h.nome); if (aqui && aqui.id !== h.id) troca.set(h.id, aqui.id); }
    n.habilidades = n.habilidades.filter((h) => !troca.has(h.id));
    for (const r of n.registros) r.habilidades = r.habilidades.map((h) => troca.get(h) || h);
    return n;
  }
  /** `modo`: 'juntar' acrescenta o que falta, sem repetir nem apagar; 'trocar' substitui tudo. O tema continua o deste aparelho. */
  function aplicar(atual, novo, modo, hoje) {
    const e = modo === 'trocar' ? structuredClone(novo) : modelo.juntarEstados(atual, reconhecer(atual, novo), hoje);
    e.config = { ...e.config, tema: atual.config.tema, backupEm: atual.config.backupEm };
    return e;
  }
  const temAlgo = (e) => !!(e.registros.length || e.habilidades.length || e.planos.length || e.revisoes.length || !CC.perfil.vazio(e.perfil) || Object.values(e.regua).some(Boolean));
  /** Já faz tempo que o que está aqui não é guardado em outro lugar? */
  const vencido = (e, hoje) => temAlgo(e) && !(R.soExemplos(e)) && D.dif(e.config.backupEm || e.criadoEm, hoje) >= AVISO_DIAS;
  CC.backup = { exportar, ler, maisAntigo, aplicar, temAlgo, vencido };
})();
