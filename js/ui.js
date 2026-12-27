/* Cockpit de Carreira: peças de tela usadas em todo o app. Todo texto que vem de fora passa por esc(). */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const ICONES = {
    painel: 'M4 16.5a8.5 8.5 0 1 1 16 0M12 15.5l4-5M12 14a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3', linha: 'M7 3.5v17M7 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M7 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4M12.5 7h7M12.5 17h7',
    habilidades: 'M4.5 19.5v-4M9.5 19.5v-7M14.5 19.5v-10M19.5 19.5v-15', plano: 'M5.5 21V4M5.5 5h12l-2.5 4 2.5 4h-12', resumos: 'M6 3.5h8.5L18.5 8v12.5H6zM14 3.5V8h4.5M9 12.5h6.5M9 16h4.5',
    entrega: 'M4 8.5 12 4l8 4.5v7.5L12 20.5 4 16zM4 8.5l8 4.5 8-4.5M12 13v7.5', projeto: 'M8.5 8 4 12l4.5 4M15.5 8l4.5 4-4.5 4M13.5 5.5l-3 13', curso: 'M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.5v5c3 2.5 8 2.5 11 0v-5', feedback: 'M4 5h16v11h-9l-4.5 4v-4H4zM8 9.5h8M8 12.5h5', meta: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
    revisoes: 'M4.5 6h15v13.5h-15zM4.5 10h15M8.5 3.8V7.5M15.5 3.8V7.5M9 14.8l2 2 4-4', prova: 'M12 3.5 5 6v5.5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6zM9 12l2.2 2.2L15.5 10', menu: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
    ok: 'm5 12.5 4.5 4.5L19 7.5', mais: 'M12 5v14M5 12h14', fechar: 'm6 6 12 12M18 6 6 18', voltar: 'M14.5 5.5 8 12l6.5 6.5', publico: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M3.5 12h17M12 3.5c5 5.5 5 11.5 0 17-5-5.5-5-11.5 0-17', cadeado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
    editar: 'M5 19l1-4L16 5l3 3L9 18zM13.5 7.5l3 3', arquivo: 'M4 5h16v4H4zM5.5 9v10.5h13V9M10 13h4', lixo: 'M5 7h14M9.5 7V4.5h5V7M7 7l1 12.5h8L17 7', baixar: 'M12 4v11m0 0 4-4m-4 4-4-4M5 19.5h14', subir: 'M12 15V4m0 0 4 4m-4-4L8 8M5 19.5h14', copiar: 'M8.5 8.5h11v11h-11zM15.5 8.5v-4h-11v11h4'
  };
  const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[n] || ''}"/></svg>`;

  /* ---------- Pedaços ---------- */
  /** Atributos de um botão que chama uma ação registrada em CC.app.acoes. */
  const acao = (nome, dados = {}) => `data-acao="${nome}" data-foco="${esc([nome, ...Object.values(dados)].join(':'))}"${Object.entries(dados).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}`;
  const botao = (rotulo, nome, dados = {}, { icone = '', classe = '', extra = '' } = {}) => `<button type="button" class="b ${classe}" ${acao(nome, dados)} ${extra}>${icone ? ico(icone) : ''}<span>${esc(rotulo)}</span></button>`;
  const elo = (rotulo, destino, { icone = '', classe = '' } = {}) => `<a class="b ${classe}" href="#${esc(destino)}" data-foco="elo:${esc(destino)}">${icone ? ico(icone) : ''}<span>${esc(rotulo)}</span></a>`;
  /** Quadrado colorido do tipo de registro. */
  const selo = (tipo) => { const t = CC.registros.TIPOS[tipo]; return `<span class="selo" data-cor="${t.cor}">${ico(t.icone)}</span>`; };
  const vazio = (titulo, texto, botoes = '', desenho = '', tag = 'p') => `<div class="vazio">${desenho}<${tag} class="vazio-t"${tag === 'h1' ? ' tabindex="-1"' : ''}>${esc(titulo)}</${tag}><p>${esc(texto)}</p>${botoes ? `<div class="linha centro">${botoes}</div>` : ''}</div>`;
  /** O mesmo, quando é a tela inteira. */
  const telaVazia = (titulo, texto, botoes) => vazio(titulo, texto, botoes, '', 'h1');
  const opcoes = (lista, atual) => Object.entries(lista).map(([v, n]) => `<option value="${esc(v)}"${String(v) === String(atual) ? ' selected' : ''}>${esc(n)}</option>`).join('');
  /** Caixas de marcar: `lista` é [[valor, rótulo, nota?]] e `marcados`, os valores ligados. */
  const caixas = (nome, rotulo, lista, marcados) => `<fieldset class="caixas"><legend>${esc(rotulo)}</legend><div>${lista.map(([v, n, nota]) => `<label class="marca"><input type="checkbox" name="${esc(nome)}" value="${esc(v)}"${marcados.includes(v) ? ' checked' : ''}><span>${esc(n)}${nota ? ` <small>${esc(nota)}</small>` : ''}</span></label>`).join('')}</div></fieldset>`;
  /** Grupo de escolha única (rádio com cara de botão). `lista` é [[valor, rótulo]]. */
  const escolha = (nome, rotulo, lista, atual, classe = '') => `<fieldset class="escolha ${classe}"><legend>${esc(rotulo)}</legend><div>${lista.map(([v, n]) =>
    `<label><input type="radio" name="${esc(nome)}" value="${esc(v)}"${String(v) === String(atual) ? ' checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div></fieldset>`;
  const barra = (fracao, rotulo, cor = '', extra = '') => `<div class="barra ${extra}"${cor ? ` data-cor="${cor}"` : ''} role="progressbar" aria-label="${esc(rotulo)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(fracao * 100)}"><i style="width:${(fracao * 100).toFixed(1)}%"></i></div>`;
  /** Campo de formulário. `erro` aparece ligado ao campo. */
  const campo = (rotulo, nome, controle, { dica = '', classe = '' } = {}) => `<div class="campo ${classe}" data-campo="${nome}"><label for="c-${nome}">${esc(rotulo)}</label>${controle.replace(/^<(input|textarea|select)/, `<$1 id="c-${nome}" name="${nome}" aria-describedby="d-${nome}"`)}<p class="dica" id="d-${nome}">${esc(dica)}</p></div>`;
  function mostrarErros(form, erros) {
    for (const c of $$('[data-campo]', form)) {
      const x = $('input, textarea, select', c); const erro = erros[c.dataset.campo];
      const d = $('.dica', c);
      if (d.dataset.dica === undefined) d.dataset.dica = d.textContent;
      d.textContent = erro || d.dataset.dica;
      d.classList.toggle('erro', !!erro);
      if (erro) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid');
    }
    const primeiro = $('[aria-invalid]', form);
    if (primeiro) primeiro.focus();
  }

  /* ---------- Avisos ---------- */
  let relogio = 0;
  function avisar(texto, botoes = [], tempo = botoes.length ? 9000 : 5000, itens = []) {
    const el = $('#aviso');
    el.innerHTML = `<p>${esc(texto)}</p>${itens.length ? `<ul>${itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}${botoes.length ? `<div>${botoes.map((b, k) => `<button type="button" class="b sutil" data-k="${k}">${esc(b.rotulo)}</button>`).join('')}</div>` : ''}<button type="button" class="b-i" data-fechar aria-label="Fechar aviso">${ico('fechar')}</button>`;
    el.classList.add('visivel');
    el.onclick = (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      fecharAviso();
      if (b.dataset.k) botoes[b.dataset.k].fazer(); else $('#tela').focus({ preventScroll: true });
    };
    const contar = () => { clearTimeout(relogio); relogio = setTimeout(fecharAviso, tempo); };
    el.onmouseenter = el.onfocusin = () => clearTimeout(relogio); // quem está lendo não é interrompido
    el.onmouseleave = el.onfocusout = contar;
    contar();
  }
  function fecharAviso() { clearTimeout(relogio); $('#aviso').classList.remove('visivel'); $('#aviso').innerHTML = ''; }
  const comDesfazer = (texto, antes = []) => avisar(texto, [...antes, { rotulo: 'Desfazer', fazer: () => CC.app.desfazer() }]);

  /* ---------- Janelas: <dialog> nativo, que já prende o foco e fecha com Esc ---------- */
  let origem = null;
  /** `ligar(el)` recebe a janela pronta; `aoFechar(form, enviou)` roda ao fechar; `enviar(dados, form)` roda no botão principal e fecha, a não ser que devolva false. */
  function janela({ titulo, corpo, enviar, rotulo = 'Salvar', classe = '', perigo = false, ligar, aoFechar, rodape = '' }) {
    fecharJanela();
    origem = document.activeElement && document.activeElement.dataset.foco;
    const el = document.createElement('dialog');
    el.className = `janela ${classe}`;
    el.setAttribute('aria-labelledby', 'janela-t');
    el.innerHTML = `<form method="dialog" novalidate><header><h2 id="janela-t" tabindex="-1">${esc(titulo)}</h2><button type="button" class="b-i" data-fechar aria-label="Fechar">${ico('fechar')}</button></header>
      <div class="miolo"${/<(input|textarea|select|button|a) /.test(corpo) ? '' : ' tabindex="0" role="group" aria-label="Conteúdo"'}>${corpo}</div>${enviar || rodape ? `<footer>${rodape}${enviar ? `<button type="submit" class="b ${perigo ? 'perigo' : 'forte'}">${esc(rotulo)}</button>` : ''}</footer>` : ''}</form>`;
    document.body.append(el);
    const form = $('form', el); let mexeu = false; let enviou = false;
    form.addEventListener('input', () => { mexeu = true; });
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (enviar && enviar(Object.fromEntries(new FormData(form)), form) !== false) { enviou = true; fecharJanela(el); }
    });
    el.addEventListener('click', (ev) => { if ((ev.target === el && !mexeu) || ev.target.closest('[data-fechar]')) fecharJanela(el); /* um toque fora não joga fora o que foi escrito */ });
    el.addEventListener('close', () => { el.remove(); if (aoFechar) aoFechar(form, enviou); if (origem && !$('dialog.janela')) { const x = $(`[data-foco="${CSS.escape(origem)}"]`); if (x) x.focus(); } });
    el.showModal();
    $('#janela-t', el).focus();
    if (ligar) ligar(el);
    return el;
  }
  function fecharJanela(el = $('dialog.janela')) { if (el && el.isConnected) { el.close(); el.remove(); } }
  /** Só para o que não tem volta ou apaga de verdade. */
  const confirmar = (titulo, texto, rotulo, fazer) => janela({ titulo, corpo: `<p>${esc(texto)}</p>`, enviar: () => { fazer(); }, rotulo, perigo: true, classe: 'curta', rodape: '<button type="button" class="b sutil" data-fechar>Cancelar</button>' });

  function baixar(nome, conteudo, tipo) {
    const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    const a = Object.assign(document.createElement('a'), { href: url, download: nome });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  CC.ui = { esc, $, $$, ico, acao, botao, elo, selo, vazio, telaVazia, opcoes, escolha, caixas, barra, campo, mostrarErros, avisar, fecharAviso, comDesfazer, janela, fecharJanela, confirmar, baixar };
})();
