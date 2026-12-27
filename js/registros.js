/* Cockpit de Carreira: os registros de entregas e conquistas, que alimentam todo o resto. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { modelo, texto: T, datas: D } = CC;
  const { texto, um, data, id, vetor, comId } = modelo.limpos;
  /** `pronto`: a pergunta que separa o que terminou do que ainda está em andamento, para os números não contarem a mais. */
  const TIPOS = {
    entrega: { nome: 'Entrega no trabalho', curto: 'Entrega', grupo: 'Entregas no trabalho', cor: 'ciano', icone: 'entrega' },
    projeto: { nome: 'Projeto pessoal', curto: 'Projeto', grupo: 'Projetos pessoais', cor: 'roxo', icone: 'projeto', pronto: 'O projeto já foi lançado' },
    curso: { nome: 'Curso ou certificação', curto: 'Curso', grupo: 'Cursos e certificações', cor: 'azul', icone: 'curso', pronto: 'O curso já foi concluído' },
    feedback: { nome: 'Feedback recebido', curto: 'Feedback', grupo: 'Feedbacks recebidos', cor: 'rosa', icone: 'feedback' },
    meta: { nome: 'Meta batida', curto: 'Meta', grupo: 'Metas batidas', cor: 'verde', icone: 'meta' }
  };
  /** Só http e https: qualquer outro endereço poderia executar algo ao toque. */
  function link(x) {
    try { const u = new URL(String(x || '').trim()); return /^https?:$/.test(u.protocol) ? u.href.slice(0, 500) : ''; } catch (_) { return ''; }
  }
  const curto = (x, max) => texto(x, max).trim();

  modelo.fatia('registros', {
    inicial: () => [],
    limpar: (b, { hoje, estado }) => comId(b, (x) => {
      const titulo = curto(x.titulo, 140);
      if (!titulo || !TIPOS[x.tipo] || !D.valida(x.data)) return null;
      const existe = new Set((estado.habilidades || []).map((h) => h.id));
      return {
        id: id(x.id), titulo, data: x.data, tipo: um(x.tipo, Object.keys(TIPOS), 'entrega'), area: curto(x.area, 60), resultado: curto(x.resultado, 400),
        situacao: curto(x.situacao, 1500), acao: curto(x.acao, 1500), link: link(x.link), guardada: curto(x.guardada, 300),
        habilidades: [...new Set(vetor(x.habilidades, 50).filter((h) => existe.has(h)))], pronto: !TIPOS[x.tipo].pronto || x.pronto !== false,
        publico: x.publico === true, arquivado: x.arquivado === true, exemplo: x.exemplo === true, criadoEm: data(x.criadoEm, hoje)
      };
    }, 5000),
    juntar: modelo.juntarPorId
  });

  const achar = (e, rid) => e.registros.find((r) => r.id === rid) || null;
  const maisNovo = (a, b) => (a.data === b.data ? (a.criadoEm < b.criadoEm ? 1 : a.criadoEm > b.criadoEm ? -1 : 0) : a.data < b.data ? 1 : -1);
  const temEvidencia = (r) => !!(r.link || r.guardada);
  const temProva = (r) => !!(r.situacao || r.acao || temEvidencia(r));

  /** Confere os campos do cadastro: { campo: motivo }. */
  function erros(d, hoje) {
    const r = {};
    if (!curto(d.titulo, 140)) r.titulo = 'Diga em poucas palavras o que foi.';
    if (!D.valida(d.data)) r.data = 'Escolha uma data.';
    else if (d.data > hoje) r.data = 'A data ainda não chegou. Registre quando acontecer.';
    if (d.link && String(d.link).trim() && !link(d.link)) r.link = 'O link precisa começar com https:// ou http://.';
    return r;
  }
  /** Usa a grafia que a pessoa já usou: "dados" e "Dados" são a mesma área. */
  const areaIgual = (e, a) => (e.registros.find((r) => T.normal(r.area) === T.normal(a)) || { area: curto(a, 60) }).area;
  const limpo = (e, d, hoje) => modelo.fatias.get('registros').limpar([d], { hoje, estado: e })[0] || null;
  function criar(e, d, hoje) {
    const r = limpo(e, { ...d, area: areaIgual(e, d.area), id: modelo.novoId(), criadoEm: hoje }, hoje);
    if (r) e.registros.push(r);
    return r;
  }
  function editar(e, rid, d, hoje) {
    const r = achar(e, rid);
    if (!r) return false;
    const novo = limpo(e, { ...r, ...d, ...(d.area === undefined || T.normal(d.area) === T.normal(r.area) ? {} : { area: areaIgual(e, d.area) }), exemplo: r.exemplo && !('titulo' in d || 'acao' in d), id: rid }, hoje); // um exemplo editado passa a ser da pessoa
    if (!novo) return false;
    Object.assign(r, novo);
    return true;
  }
  function excluir(e, rid) {
    e.registros = e.registros.filter((r) => r.id !== rid);
    for (const p of e.planos || []) for (const f of p.frentes) f.registros = f.registros.filter((x) => x !== rid);
  }

  /** O que vale para números, provas e resumos: fora do arquivo e, assim que existir um registro de verdade, sem os exemplos. */
  function contaveis(e) {
    const vivos = e.registros.filter((r) => !r.arquivado);
    const reais = vivos.filter((r) => !r.exemplo);
    return reais.length || e.registros.some((r) => !r.exemplo) ? reais : vivos;
  }
  const soExemplos = (e) => e.registros.length > 0 && e.registros.every((r) => r.exemplo);
  const noPeriodo = (e, { de, ate }) => contaveis(e).filter((r) => r.data >= de && r.data <= ate).sort(maisNovo);

  /** Linha do tempo: filtros de tipo, área, ano e situação, e busca que ignora acento e exige todas as palavras. */
  function filtrar(e, { tipo = '', area = '', ano = '', busca = '', arquivados = false } = {}) {
    const palavras = T.normal(busca).split(' ').filter(Boolean);
    const nomes = new Map(e.habilidades.map((h) => [h.id, h.nome]));
    return e.registros.filter((r) => {
      if (r.arquivado !== arquivados || (tipo && r.tipo !== tipo) || (area && T.normal(r.area) !== T.normal(area)) || (ano && r.data.slice(0, 4) !== String(ano))) return false;
      if (!palavras.length) return true;
      const tudo = T.normal([r.titulo, r.area, r.resultado, r.situacao, r.acao, r.guardada, r.link, TIPOS[r.tipo].nome, ...r.habilidades.map((h) => nomes.get(h))].join(' '));
      return palavras.every((p) => tudo.includes(p));
    }).sort(maisNovo);
  }
  const areas = (e) => [...new Map(e.registros.filter((r) => r.area).map((r) => [T.normal(r.area), r.area])).values()].sort(T.ordem);
  const anos = (e) => [...new Set(e.registros.map((r) => r.data.slice(0, 4)))].sort().reverse();

  /** Períodos prontos. `tudo` vai do registro mais antigo até hoje. */
  const PERIODOS = { ano: 'Este ano', meses12: 'Últimos 12 meses', dias90: 'Últimos 90 dias', tudo: 'Tudo' };
  function periodo(e, qual, hoje) {
    if (qual === 'meses12') return { de: D.somar(D.somarMeses(hoje, -12), 1), ate: hoje };
    if (qual === 'dias90') return { de: D.somar(hoje, -89), ate: hoje };
    if (qual === 'tudo') return { de: contaveis(e).reduce((x, r) => (r.data < x ? r.data : x), hoje), ate: hoje };
    return { de: `${hoje.slice(0, 4)}-01-01`, ate: hoje };
  }
  /** Contagem do que foi registrado. Projeto não lançado e curso em andamento ficam de fora, e `andamento` diz quantos são. */
  function numeros(e, p) {
    const lista = noPeriodo(e, p); const conta = (t) => lista.filter((r) => r.tipo === t && r.pronto).length;
    return { entregas: conta('entrega'), projetos: conta('projeto'), cursos: conta('curso'), metas: conta('meta'), feedbacks: conta('feedback'), andamento: lista.filter((r) => !r.pronto).length, total: lista.length };
  }
  CC.registros = { TIPOS, PERIODOS, link, achar, maisNovo, temEvidencia, temProva, erros, criar, editar, excluir, contaveis, soExemplos, noPeriodo, filtrar, areas, anos, periodo, numeros };
})();
