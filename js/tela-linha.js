/* Cockpit de Carreira: a linha do tempo, com filtros e busca. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { ui, app, loja, registros: R, datas: D, texto: T } = CC;
  const { esc, $, ico, acao, botao, selo, vazio, opcoes } = ui;
  const LIMPO = { tipo: '', area: '', ano: '', busca: '', arquivados: false };
  let filtro = { ...LIMPO };
  const usando = () => !!(filtro.tipo || filtro.area || filtro.ano || filtro.busca.trim());

  function item(r) {
    const notas = [r.pronto ? '' : r.tipo === 'curso' ? 'Em andamento' : 'Ainda não lançado', R.temEvidencia(r) && `${ico('prova')}Com evidência`, r.publico && `${ico('publico')}Público`, r.exemplo && 'Exemplo'].filter(Boolean);
    return `<li>${selo(r.tipo)}<a href="#registro/${r.id}" data-foco="r:${r.id}"><b>${esc(r.titulo)}</b>${r.resultado ? `<p>${esc(r.resultado)}</p>` : ''}<span class="notas"><span>${R.TIPOS[r.tipo].curto}, ${D.curta(r.data)}${r.area ? `, ${esc(r.area)}` : ''}</span>${notas.map((n) => `<span>${n}</span>`).join('')}</span></a></li>`;
  }
  const lista = (itens) => `<ol class="linha-t">${itens.map(item).join('')}</ol>`;
  function resultado(e) {
    const achados = R.filtrar(e, filtro);
    if (!achados.length) return usando() ? `<p class="obs" role="status">Nada com esses filtros.</p><div class="linha">${botao('Limpar filtros', 'linha-limpar', {})}</div>` : `<p class="obs">${filtro.arquivados ? 'O arquivo está vazio.' : 'Todos os seus registros estão no arquivo.'}</p>`;
    const anos = [...new Set(achados.map((r) => r.data.slice(0, 4)))];
    return `<p class="suave" role="status">${T.plural(achados.length, 'registro', 'registros')}${filtro.arquivados ? ' no arquivo' : ''}</p>${anos.map((a) => `<section><h2 class="ano-t">${a}</h2>${lista(achados.filter((r) => r.data.startsWith(a)))}</section>`).join('')}`;
  }
  app.registrar('linha', {
    titulo: 'Linha do tempo', menu: { nome: 'Linha do tempo', curto: 'Linha', icone: 'linha', ordem: 20 },
    desenhar(e) {
      const topo = '<div class="titulo"><h1 tabindex="-1">Linha do tempo</h1></div>';
      if (!e.registros.length) return `${topo}<section class="painel">${vazio('A sua história começa em um registro', 'Pode ser algo de hoje ou de anos atrás. A linha do tempo se organiza pela data de cada um.', botao('Registrar a primeira entrega', 'registrar', {}, { icone: 'mais', classe: 'forte' }))}</section>`;
      const guardados = e.registros.some((r) => r.arquivado);
      if (!guardados) filtro.arquivados = false;
      return `${topo}<div class="filtros"><label><span class="so-leitor">Buscar na linha do tempo</span><input class="busca" type="search" id="busca" placeholder="Buscar por texto ou habilidade" autocomplete="off" value="${esc(filtro.busca)}"></label>
        <div class="chips" role="group" aria-label="Tipo de registro">${[['', 'Todos'], ...Object.entries(R.TIPOS).map(([k, t]) => [k, t.curto])].map(([k, n]) => `<button type="button" ${acao('linha-tipo', { v: k })} aria-pressed="${filtro.tipo === k}">${n}</button>`).join('')}${guardados ? `<button type="button" ${acao('linha-arquivo')} aria-pressed="${filtro.arquivados}">${ico('arquivo')}Arquivo</button>` : ''}</div>
        <div class="grade"><div class="campo"><label for="f-area">Área</label><select id="f-area" data-filtro="area">${opcoes({ '': 'Todas', ...Object.fromEntries(R.areas(e).map((a) => [a, a])) }, filtro.area)}</select></div><div class="campo"><label for="f-ano">Ano</label><select id="f-ano" data-filtro="ano"><option value="">Todos</option>${R.anos(e).map((a) => `<option${a === filtro.ano ? ' selected' : ''}>${a}</option>`).join('')}</select></div></div></div>
        <div id="achados">${resultado(e)}</div>`;
    },
    ligar(el) {
      const refazer = () => { $('#achados', el).innerHTML = resultado(loja.estado); };
      const busca = $('#busca', el);
      if (!busca) return;
      busca.addEventListener('input', () => { filtro.busca = busca.value; refazer(); });
      el.querySelectorAll('[data-filtro]').forEach((s) => s.addEventListener('change', () => { filtro[s.dataset.filtro] = s.value; refazer(); }));
    }
  }, {
    'linha-tipo': (d) => { filtro.tipo = d.v; app.desenhar(); },
    'linha-arquivo': () => { filtro.arquivados = !filtro.arquivados; app.desenhar(); },
    'linha-limpar': () => { filtro = { ...LIMPO, arquivados: filtro.arquivados }; app.desenhar(); $('#busca').focus(); }
  });
  app.aoApagar.push(() => { filtro = { ...LIMPO }; });
  app.cartao({
    ordem: 50, lado: 'principal',
    desenhar(e) { const l = R.filtrar(e).slice(0, 3); return l.length ? `<section class="painel"><h2>Últimos registros</h2>${lista(l)}<div class="linha">${ui.elo('Ver a linha do tempo', 'linha', { icone: 'linha' })}</div></section>` : ''; }
  });
})();
