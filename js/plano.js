/* Cockpit de Carreira: plano de 90 dias, com até 3 frentes. Um plano fechado vira histórico. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { modelo, datas: D } = CC;
  const { texto, data, id, vetor, comId } = modelo.limpos;
  const DIAS = 90;
  const MAX_FRENTES = 3;

  modelo.fatia('planos', {
    inicial: () => [],
    limpar: (b, { estado }) => {
      const existe = new Set((estado.registros || []).map((r) => r.id));
      const frente = (f) => { const nome = texto(f.nome, 120).trim(); return nome ? { id: id(f.id), nome, passo: texto(f.passo, 300).trim(), prazo: data(f.prazo), registros: [...new Set(vetor(f.registros).filter((r) => existe.has(r)))], feitaEm: data(f.feitaEm), exemplo: f.exemplo === true } : null; };
      return comId(b, (x) => (D.valida(x.inicio) ? { id: id(x.id), inicio: x.inicio, encerradoEm: data(x.encerradoEm), frentes: comId(x.frentes, frente, MAX_FRENTES), exemplo: x.exemplo === true } : null), 200);
    },
    // O plano em curso daqui continua sendo o plano em curso: um aberto que venha do backup entra como histórico.
    juntar: (aqui, backup) => { const meu = aqui.some((p) => !p.encerradoEm && !p.exemplo); return modelo.juntarPorId(aqui, meu ? backup.map((p) => ({ ...p, encerradoEm: p.encerradoEm || fim(p) })) : backup); }
  });

  const fim = (p) => D.somar(p.inicio, DIAS - 1);
  const maisNovo = (a, b) => (a.inicio < b.inicio ? 1 : a.inicio > b.inicio ? -1 : 0);
  /** O plano em curso: o aberto mais recente. */
  const atual = (e) => e.planos.filter((p) => !p.encerradoEm).sort(maisNovo)[0] || null;
  const anteriores = (e) => { const a = atual(e); return e.planos.filter((p) => p !== a && p.frentes.length).sort(maisNovo); };
  /** Em que dia dos 90 estamos. */
  const andamento = (p, hoje) => { const dia = Math.min(DIAS, Math.max(1, D.dif(p.inicio, hoje) + 1)); return { dia, restam: Math.max(0, D.dif(hoje, fim(p))), acabou: hoje > fim(p) }; };
  function comecar(e, hoje) {
    const a = atual(e);
    if (a) a.encerradoEm = hoje;
    const p = { id: modelo.novoId(), inicio: hoje, encerradoEm: '', frentes: [], exemplo: false };
    e.planos.push(p);
    return p;
  }
  function erros(p, d, fid = '') {
    const r = {};
    if (!String(d.nome || '').trim()) r.nome = 'Dê um nome para a frente.';
    if (!String(d.passo || '').trim()) r.passo = 'Qual é a menor ação que move esta frente?';
    if (!D.valida(d.prazo)) r.prazo = 'Escolha um prazo.';
    else if (d.prazo < p.inicio || d.prazo > fim(p)) r.prazo = `O prazo precisa caber no plano, que vai até ${D.curta(fim(p))}.`;
    if (!fid && p.frentes.length >= MAX_FRENTES) r.nome = 'O plano tem no máximo 3 frentes. Conclua ou exclua uma antes.';
    return r;
  }
  const frente = (p, fid) => (p ? p.frentes.find((f) => f.id === fid) || null : null);
  function salvarFrente(e, d, fid = '') {
    const p = atual(e);
    if (!p || Object.keys(erros(p, d, fid)).length) return false;
    const campos = { nome: d.nome.trim().slice(0, 120), passo: d.passo.trim().slice(0, 300), prazo: d.prazo, exemplo: false, registros: [...new Set(d.registros || [])].filter((r) => e.registros.some((x) => x.id === r)) };
    const f = frente(p, fid);
    if (f) return Object.assign(f, campos);
    if (fid) return false;
    p.frentes.push({ id: modelo.novoId(), feitaEm: '', ...campos });
    return p.frentes[p.frentes.length - 1];
  }
  const excluirFrente = (e, fid) => { const p = atual(e); p.frentes = p.frentes.filter((f) => f.id !== fid); };
  /** Liga um registro às frentes escolhidas do plano em curso, e o tira das outras. */
  function ligar(e, rid, fids) {
    const p = atual(e);
    for (const f of p ? p.frentes : []) { f.registros = f.registros.filter((x) => x !== rid); if (fids.includes(f.id)) f.registros.push(rid); }
  }
  CC.plano = { DIAS, MAX_FRENTES, fim, atual, anteriores, andamento, comecar, erros, frente, salvarFrente, excluirFrente, ligar };
})();
