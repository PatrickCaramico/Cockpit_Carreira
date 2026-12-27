/* Cockpit de Carreira: os três textos copiáveis e a exportação pública. Os textos vivem só na memória: nada editado aqui muda os registros. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { ui, app, loja, resumos: S, registros: R, publico: X, datas: D, texto: T } = CC;
  const { esc, $, $$, ico, botao, vazio, campo, caixas, avisar } = ui;
  const NOTAS = { avaliacao: 'Tudo o que você escreveu nos registros, por tipo.', curriculo: 'Uma linha por registro. Feedbacks ficam de fora.', linkedin: `Até ${S.MAX_LINKEDIN} registros: primeiro os que têm resultado escrito, depois os mais recentes. Feedbacks ficam de fora.` };
  const NOVO = () => ({ qual: 'meses12', de: '', ate: '', fora: new Set(), textos: null, base: '' });
  let s = NOVO();
  const periodo = (e, hoje) => (s.qual === 'livre' ? { de: s.de, ate: s.ate } : R.periodo(e, s.qual, hoje));
  const escolhidos = (e, p) => R.noPeriodo(e, p).filter((r) => !s.fora.has(r.id)).map((r) => r.id);
  const editado = () => !!s.textos && JSON.stringify(s.textos) !== s.base;

  function textos(e, p) {
    if (!s.textos) return '';
    const mudou = JSON.stringify(S.montar(e, p, escolhidos(e, p))) !== s.base;
    return `${mudou ? '<p class="alerta">O período ou os registros mudaram depois que estes textos foram montados. Monte de novo para atualizar.</p>' : ''}${Object.entries(S.TEXTOS).map(([k, t]) => `<section class="painel"><h2>${t}</h2><p class="dica" id="nota-${k}">${NOTAS[k]}</p>${JSON.parse(s.base)[k] ? `<textarea class="texto-pronto" data-texto="${k}" aria-label="${t}" aria-describedby="nota-${k}" rows="${Math.min(18, s.textos[k].split('\n').length + 3)}">${esc(s.textos[k])}</textarea><div class="linha">${botao('Copiar', 'copiar', { k }, { icone: 'copiar', extra: `aria-label="Copiar: ${t}"` })}</div>` : '<p class="obs">Só há feedbacks no período, e eles não entram neste texto.</p>'}</section>`).join('')}`;
  }
  function exportacao(e) {
    const m = X.marcados(e); const lista = R.filtrar(e).filter((r) => !r.exemplo);
    return `<section class="painel"><h2>Exportação pública</h2><p class="obs">Um arquivo só com os registros que você marcar, para usar no seu portfólio. O lugar onde a prova está guardada, o seu cargo e o plano nunca entram.</p>
      ${lista.length ? `<details><summary>Escolher o que é público (${m.length} de ${lista.length})</summary><div id="publicos">${caixas('publicos', 'Registros públicos', lista.map((r) => [r.id, r.titulo, D.curta(r.data)]), m.map((r) => r.id))}</div></details>` : ''}
      ${m.length ? `<details><summary>Ver o que sai no arquivo</summary><pre class="amostra" tabindex="0" aria-label="Conteúdo da exportação pública">${esc(X.markdown(e))}</pre></details><p class="sigilo">${ico('cadeado')}<span>Confira se não há dado interno, de cliente ou de outra pessoa. Depois de publicado, qualquer um pode ler.</span></p><div class="linha">${botao('Baixar JSON', 'publico-baixar', { t: 'json' }, { icone: 'baixar' })}${botao('Baixar Markdown', 'publico-baixar', { t: 'md' }, { icone: 'baixar' })}</div>` : '<p class="obs">Nenhum registro marcado como público.</p>'}</section>`;
  }
  app.registrar('resumos', {
    titulo: 'Resumos', menu: { nome: 'Resumos', icone: 'resumos', ordem: 50 },
    desenhar(e, op) {
      const topo = '<div class="titulo"><h1 tabindex="-1">Resumos</h1></div>';
      if (!R.contaveis(e).length) return `${topo}<section class="painel">${vazio('O texto da sua avaliação já começa pronto', 'Cada registro vira uma linha no resumo para avaliação, no currículo e no LinkedIn. Aqui não entra nada que você não tenha escrito.', botao('Registrar a primeira entrega', 'registrar', {}, { icone: 'mais', classe: 'forte' }))}</section>`;
      const p = periodo(e, op.hoje); const lista = R.noPeriodo(e, p); const n = escolhidos(e, p).length;
      return `${topo}<section class="painel" id="escolher"><p class="obs">Escolha o período e o app monta três textos só com o que está nos seus registros. Revise e edite antes de usar.</p>
        ${ui.escolha('qual', 'Período', [...Object.entries(R.PERIODOS), ['livre', 'Escolher datas']], s.qual)}${s.qual === 'livre' ? `<div class="grade">${campo('De', 'de', `<input type="date" value="${s.de}">`)}${campo('Até', 'ate', `<input type="date" value="${s.ate}">`)}</div>` : ''}
        ${lista.length ? `<details><summary>Escolher os registros (${n} de ${lista.length})</summary>${caixas('registros', 'Entram nos textos', lista.map((r) => [r.id, r.titulo, D.curta(r.data)]), lista.filter((r) => !s.fora.has(r.id)).map((r) => r.id))}</details>` : '<p class="alerta">Nenhum registro neste período.</p>'}
        ${R.soExemplos(e) ? '<p class="alerta">Estes registros são exemplos inventados. Os seus tomam o lugar deles assim que você registrar.</p>' : ''}
        <div class="linha">${botao(s.textos ? 'Montar de novo' : 'Montar os textos', 'montar', {}, { icone: 'resumos', classe: 'forte', extra: n ? '' : 'disabled' })}<small>${n ? `${T.plural(n, 'registro', 'registros')}, de ${D.curta(p.de)} a ${D.curta(p.ate)}` : ''}</small></div></section>
        ${textos(e, p)}${s.textos ? '<p class="dica">As suas edições ficam só nesta tela, até fechar o app. Copie antes de sair.</p>' : ''}${exportacao(e)}`;
    },
    ligar(el) {
      const abertos = () => $$('details', el).map((d) => d.open);
      const redesenhar = () => { const a = abertos(); app.desenhar(); if ($$('#tela details').length === a.length) $$('#tela details').forEach((d, k) => { d.open = a[k]; }); };
      const q = $('#escolher', el);
      if (q) q.addEventListener('change', (ev) => {
        const x = ev.target;
        if (x.name === 'qual') { if (x.value === 'livre') Object.assign(s, periodo(loja.estado, loja.op().hoje)); s.qual = x.value; app.desenhar(); const r = $(`#escolher [name="qual"][value="${x.value}"]`); if (r) r.focus(); return; }
        if (x.name === 'registros') { if (x.checked) s.fora.delete(x.value); else s.fora.add(x.value); }
        else if (D.valida(x.value)) { s[x.name] = x.value; if (s.de > s.ate) s[x.name === 'de' ? 'ate' : 'de'] = x.value; } else return;
        const { name, value } = x; redesenhar();
        const f = name === 'registros' ? $(`#escolher [value="${CSS.escape(value)}"]`) : $(`#c-${name}`); if (f) f.focus();
      });
      const pub = $('#publicos', el);
      if (pub) pub.addEventListener('change', (ev) => { const { value, checked } = ev.target; const a = abertos(); loja.mudar('marca de público', (e, op) => R.editar(e, value, { publico: checked }, op.hoje)); const d = $$('#tela details'); const i = d.findIndex((x) => $('#publicos', x)); d.forEach((x, k) => { if (k <= i) x.open = !!a[k]; }); const f = $(`#publicos [value="${CSS.escape(value)}"]`); if (f) f.focus(); });
      $$('[data-texto]', el).forEach((t) => t.addEventListener('input', () => { s.textos[t.dataset.texto] = t.value; }));
    }
  }, {
    montar() {
      const fazer = () => { const e = loja.estado; const p = periodo(e, loja.op().hoje); s.textos = S.montar(e, p, escolhidos(e, p)); s.base = JSON.stringify(s.textos); app.desenhar(); avisar('Textos prontos. Revise antes de usar.'); };
      if (editado()) ui.confirmar('Montar de novo?', 'As edições que você fez nos textos se perdem.', 'Montar de novo', fazer); else fazer();
    },
    async copiar({ k }) {
      const t = $(`[data-texto="${k}"]`); let ok = false;
      try { await navigator.clipboard.writeText(t.value); ok = true; } catch (_) { t.focus(); t.select(); ok = document.execCommand('copy'); }
      avisar(ok ? 'Copiado.' : 'O navegador não deixou copiar. O texto está selecionado: copie pelo teclado ou pelo menu.');
    },
    'publico-baixar': ({ t }) => {
      const { hoje } = loja.op();
      if (t === 'json') ui.baixar(`cockpit-publico-${hoje}.json`, X.json(loja.estado, hoje), 'application/json'); else ui.baixar(`cockpit-publico-${hoje}.md`, X.markdown(loja.estado), 'text/markdown');
      avisar('Arquivo baixado, só com os registros públicos.');
    }
  });
  app.aoApagar.push(() => { s = NOVO(); });
})();
