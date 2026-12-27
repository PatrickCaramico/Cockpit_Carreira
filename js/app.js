/* Cockpit de Carreira: abre o app, troca de tela e encaminha os toques. Cada botão diz a ação em data-acao; cada módulo registra o que traz.
   Um módulo novo usa três portas: CC.modelo.fatia (dados), app.registrar (tela, menu e ações) e app.cartao (um bloco no painel). */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { $, $$, ico, avisar } = CC.ui;
  const loja = CC.loja;
  const NA_BARRA = 5; // no celular, o que passar disso vai para "Mais"
  const app = (CC.app = { telas: {}, acoes: {}, cartoes: [], aoApagar: [], tela: 'painel', param: [] });

  /** tela: { titulo, desenhar(estado, op, param) → HTML, ligar?(el, estado), menu?: { nome, curto?, icone, ordem }, sob?: id da tela que fica acesa no menu } */
  app.registrar = (nome, tela, acoes = {}) => { if (tela) app.telas[nome] = tela; Object.assign(app.acoes, acoes); };
  /** Bloco do painel: { ordem, lado: 'topo' | 'principal' | 'lateral', desenhar(estado, op) → HTML ou '' }. */
  app.cartao = (c) => { app.cartoes.push(c); app.cartoes.sort((a, b) => a.ordem - b.ordem); };
  const itens = () => Object.entries(app.telas).filter(([, t]) => t.menu).map(([id, t]) => ({ id, ...t.menu })).sort((a, b) => a.ordem - b.ordem);

  /* ---------- Desenho ---------- */
  function desenhar({ focar = false } = {}) {
    const e = loja.estado;
    const el = $('#tela');
    const ativo = document.activeElement;
    const guardar = ativo && el.contains(ativo) && (ativo.dataset.foco || ativo.id);
    const posicao = guardar ? $$('#tela [data-foco]').indexOf(ativo) : -1;
    CC.tema.aplicar(e.config.tema);
    const nome = app.tela;
    const tela = app.telas[nome];
    el.dataset.tela = nome;
    el.innerHTML = tela.desenhar(e, loja.op(), app.param);
    if (tela.ligar) tela.ligar(el, e);
    document.title = `${tela.titulo} | Cockpit de Carreira`;
    menu(tela.sob || nome);
    if (focar) { scrollTo(0, 0); ($('h1', el) || el).focus({ preventScroll: true }); return; }
    if (!guardar) return;
    // O botão tocado pode ter sumido: o foco vai para o vizinho, não para o começo da página.
    const mesmo = $(`#tela [data-foco="${CSS.escape(guardar)}"]`) || document.getElementById(guardar);
    const lista = $$('#tela [data-foco]');
    (mesmo || lista[Math.min(posicao, lista.length - 1)] || el).focus({ preventScroll: true });
  }
  function menu(aqui) {
    const todos = itens();
    const cabem = todos.length > NA_BARRA ? NA_BARRA - 1 : NA_BARRA;
    const elo = (m, classe = '') => `<a class="${classe}" href="#${m.id}"${m.id === aqui ? ' aria-current="page"' : ''}>${ico(m.icone)}<span>${m.curto ? `<span class="curto" aria-hidden="true">${m.curto}</span><span class="longo">${m.nome}</span>` : m.nome}</span></a>`;
    const registrar = `<button type="button" class="registrar" data-acao="registrar" data-foco="registrar" aria-haspopup="dialog">${ico('mais')}<span>Registrar</span></button>`;
    $('#menu').innerHTML = todos.map((m, k) => (k === 2 ? registrar : '') + elo(m, k < cabem ? '' : 'so-largo')).join('') + (todos.length < 3 ? registrar : '') + (todos.length > cabem
      ? `<button type="button" class="so-estreito${todos.slice(cabem).some((m) => m.id === aqui) ? ' aqui' : ''}" data-acao="mais" data-foco="mais" aria-haspopup="dialog">${ico('menu')}<span>Mais</span></button>` : '');
    $('#desfazer').hidden = !loja.pilha.length;
    $('#ajustes').toggleAttribute('data-aqui', aqui === 'ajustes');
  }
  function lerEndereco() {
    const [id, ...param] = decodeURIComponent(location.hash.slice(1)).split('/');
    app.tela = app.telas[id] ? id : 'painel';
    app.param = app.tela === id ? param : [];
  }
  function navegar() {
    const antes = app.telas[app.tela];
    if (antes && antes.sair) antes.sair();
    lerEndereco();
    CC.ui.fecharJanela();
    desenhar({ focar: true });
  }
  app.desenhar = desenhar;
  app.ir = (destino) => { if (location.hash === `#${destino}`) navegar(); else location.hash = destino; };
  /** Mudança com desfazer e aviso. `botoes` entram no aviso antes do Desfazer. */
  app.fazer = (rotulo, mudanca, aviso, botoes = []) => {
    const r = loja.mudar(rotulo, (e, op) => { const x = mudanca(e, op); return x === undefined ? true : x; });
    if (r !== false && r !== null && aviso) CC.ui.comDesfazer(aviso, botoes);
    return r;
  };
  app.desfazer = () => { const o = loja.desfazer(); avisar(o ? `Desfeito: ${o}.` : 'Nada para desfazer.'); };

  app.registrar('', null, {
    desfazer: app.desfazer,
    'ir-conteudo': (d, b, ev) => { ev.preventDefault(); $('#tela').focus(); },
    mais: () => CC.ui.janela({
      titulo: 'Mais', classe: 'curta',
      corpo: `<nav class="mais-lista" aria-label="Outras telas">${itens().slice(NA_BARRA - 1).map((m) => `<a href="#${m.id}">${ico(m.icone)}<span>${m.nome}</span></a>`).join('')}</nav>`,
      ligar: (el) => el.addEventListener('click', (ev) => { if (ev.target.closest('a')) setTimeout(CC.ui.fecharJanela); })
    })
  });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-acao]');
    if (!b || b.disabled) return;
    const fazer = app.acoes[b.dataset.acao];
    if (fazer) fazer(b.dataset, b, ev);
  });

  /* ---------- PWA ---------- */
  app.instalar = null;
  addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); app.instalar = ev; if (app.tela === 'ajustes') desenhar(); });
  addEventListener('appinstalled', () => { app.instalar = null; });
  async function offline() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    try {
      const reg = await navigator.serviceWorker.register('sw.js');
      const oferecer = (sw) => CC.telaVersoes.oferecer(() => {
        // A página só recarrega quando a pessoa pede, nunca no meio de um texto.
        navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
        sw.postMessage('atualizar');
      });
      if (reg.waiting && navigator.serviceWorker.controller) oferecer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        sw.addEventListener('statechange', () => { if (sw.state === 'installed' && navigator.serviceWorker.controller) oferecer(sw); });
      });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    } catch (_) { /* sem o guardado offline, o app continua funcionando com internet */ }
  }

  /* ---------- Início ---------- */
  app.iniciar = () => {
    let dia = CC.datas.hoje();
    const virou = () => { // o dia mudou com o app aberto: redesenha, a não ser que a pessoa esteja escrevendo
      if (document.hidden || dia === CC.datas.hoje() || $('dialog.janela') || /^(TEXTAREA|INPUT)$/.test((document.activeElement || {}).tagName)) return;
      dia = CC.datas.hoje();
      desenhar();
    };
    loja.aoMudar = () => desenhar();
    loja.aoFalhar = () => avisar('O navegador não deixou salvar: o espaço pode ter acabado. Baixe um backup em Ajustes.', [], 15000);
    loja.carregar();
    lerEndereco();
    addEventListener('hashchange', navegar);
    document.addEventListener('visibilitychange', virou);
    setInterval(virou, 60000);
    desenhar();
    offline();
  };
})();
