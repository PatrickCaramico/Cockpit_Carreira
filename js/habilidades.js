/* Cockpit de Carreira: a lista de habilidades, os níveis de 1 a 5 e a distância até o que o próximo passo pede.
   O nível só muda pela mão da pessoa. Os registros dizem apenas quais habilidades têm prova recente. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { modelo, texto: T, datas: D } = CC;
  const { objeto, texto, num, id, data, comId } = modelo.limpos;
  const NIVEIS = [1, 2, 3, 4, 5];
  const DIAS_RECENTE = 90;
  const nivel = (x) => Math.round(num(x, 0, 0, 5)); // 0: ainda não avaliei
  const regua = (b) => Object.fromEntries(NIVEIS.map((n) => [n, texto(objeto(b)[n], 200).trim()]));

  modelo.fatia('habilidades', {
    inicial: () => [],
    limpar: (b) => comId(b, (x) => {
      const nome = texto(x.nome, 60).trim();
      return nome ? { id: id(x.id), nome, nivel: nivel(x.nivel), alvo: nivel(x.alvo), niveis: regua(x.niveis), mudouEm: data(x.mudouEm), arquivada: x.arquivada === true, exemplo: x.exemplo === true } : null;
    }, 200),
    juntar: modelo.juntarPorId
  });
  /** O que cada nível significa, com as palavras da pessoa. Vale para todas; cada habilidade pode ter a sua descrição. */
  modelo.fatia('regua', {
    inicial: () => regua(), limpar: regua,
    juntar: (aqui, backup) => Object.fromEntries(NIVEIS.map((n) => [n, aqui[n] || backup[n]]))
  });

  const achar = (e, hid) => e.habilidades.find((h) => h.id === hid) || null;
  const porNome = (e, nome) => e.habilidades.find((h) => T.normal(h.nome) === T.normal(nome)) || null;
  const ativas = (e) => e.habilidades.filter((h) => !h.arquivada).sort((a, b) => T.ordem(a.nome, b.nome));

  /** Confere os campos: { campo: motivo }. */
  function erros(e, d, hid = '') {
    const r = {}; const outra = porNome(e, d.nome);
    if (!T.normal(d.nome)) r.nome = 'Dê um nome para a habilidade.';
    else if (outra && outra.id !== hid) r.nome = outra.arquivada ? 'Você já tem essa habilidade no arquivo.' : 'Você já tem essa habilidade na lista.';
    return r;
  }
  /** Cria, ou devolve a que já existe com o mesmo nome (e a tira do arquivo). */
  function criar(e, d, hoje) {
    const ja = porNome(e, d.nome);
    if (ja) { ja.arquivada = false; return ja; }
    const [h] = modelo.fatias.get('habilidades').limpar([{ ...d, id: modelo.novoId(), mudouEm: nivel(d.nivel) ? hoje : '' }]);
    if (h) e.habilidades.push(h);
    return h || null;
  }
  function editar(e, hid, d, hoje) {
    const h = achar(e, hid);
    if (!h) return false;
    if (d.nivel !== undefined && nivel(d.nivel) !== h.nivel) h.mudouEm = hoje;
    const [limpa] = modelo.fatias.get('habilidades').limpar([{ ...h, ...d, exemplo: h.exemplo && !('nome' in d), id: hid }]);
    if (!limpa) return false;
    Object.assign(h, limpa);
    return true;
  }
  function excluir(e, hid) {
    e.habilidades = e.habilidades.filter((h) => h.id !== hid);
    for (const r of e.registros || []) r.habilidades = r.habilidades.filter((x) => x !== hid);
  }

  /** Quantos níveis faltam. null quando o nível atual ou o pedido ainda não foi escrito; nunca negativa. */
  const distancia = (h) => (h.nivel && h.alvo ? Math.max(0, h.alvo - h.nivel) : null);
  const significado = (e, h, n) => h.niveis[n] || e.regua[n] || '';
  /** Provas de uma habilidade: registros ligados a ela, quantos têm evidência e a data da mais nova com evidência. */
  function provas(e, hid, hoje) {
    const ligados = CC.registros.contaveis(e).filter((r) => r.habilidades.includes(hid) && r.data <= hoje);
    const com = ligados.filter(CC.registros.temEvidencia);
    const ultima = com.reduce((x, r) => (r.data > x ? r.data : x), '');
    return { ligados: ligados.length, comEvidencia: com.length, ultima, recente: !!ultima && D.dif(ultima, hoje) <= DIAS_RECENTE };
  }
  /** A matriz pronta para a tela: maior distância primeiro, e no fim as que ainda não têm os dois níveis. */
  const matriz = (e, hoje) => ativas(e).map((h) => ({ h, distancia: distancia(h), ...provas(e, h.id, hoje) }))
    .sort((a, b) => (b.distancia === null ? -1 : b.distancia) - (a.distancia === null ? -1 : a.distancia) || T.ordem(a.h.nome, b.h.nome));
  CC.habilidades = { NIVEIS, DIAS_RECENTE, achar, porNome, ativas, erros, criar, editar, excluir, distancia, significado, provas, matriz };
})();
