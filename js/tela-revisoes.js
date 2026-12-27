/* Cockpit de Carreira: a revisão do mês em três passos e o histórico. O texto é guardado enquanto se escreve. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { ui, app, loja, revisoes: V, registros: R, habilidades: H, datas: D, texto: T } = CC;
  const { esc, $, ico, botao, elo } = ui;
  const PASSOS = [['entreguei', 'O que entreguei', 'O que mais valeu a pena, e por quê?'], ['provei', 'O que provei', 'O que você consegue mostrar hoje que não conseguia no mês passado?'], ['ajusto', 'O que ajusto no plano', 'O que muda no próximo mês?']];
  const nome = (mes) => T.maiuscula(D.nomeMes(mes));
  const lista = (l, nada) => (l.length ? `<ul class="fatos">${l.map((r) => `<li>${ico(R.TIPOS[r.tipo].icone)}<a href="#registro/${r.id}">${esc(r.titulo)}</a></li>`).join('')}</ul>` : `<p class="obs">${nada}</p>`);
  function fatos(e, mes, passo) {
    const f = V.fatos(e, mes);
    if (passo === 0) return lista(f.entregue, 'Nenhum registro neste mês. Dá para registrar algo com a data de quando aconteceu.');
    const sem = f.entregue.length - f.provado.length; const habs = [...new Set(f.provado.flatMap((r) => r.habilidades))].map((h) => H.achar(e, h)).filter(Boolean).map((h) => h.nome);
    return `${lista(f.provado, 'Nenhum registro do mês tem evidência ainda.')}${habs.length ? `<p>Habilidades com prova no mês: ${esc(T.lista(habs))}.</p>` : ''}${sem && f.provado.length ? `<p class="dica">${T.plural(sem, 'registro do mês está', 'registros do mês estão')} sem evidência.</p>` : ''}`;
  }

  app.cartao({
    ordem: 20, lado: 'topo',
    desenhar(e, op) { const mes = V.pendente(e, op.hoje); return mes && !R.soExemplos(e) ? `<section class="painel faixa"><p><b>Revisão de ${D.nomeMes(mes)}.</b> Três perguntas para olhar o mês e ajustar o plano.</p>${elo(V.achar(e, mes) ? 'Continuar' : 'Começar', `revisao/${mes}`, { icone: 'revisoes' })}</section>` : ''; }
  });
  /** O bloco que fica na tela do plano. */
  function bloco(e, op) {
    const mes = V.daVez(op.hoje); const r = V.achar(e, mes); const feitas = V.feitas(e);
    return `<section class="painel"><h2>Revisão do mês</h2><p class="obs">${nome(mes)}: o que entreguei, o que provei e o que ajusto no plano.</p><div class="linha">${r && r.feitaEm ? `<small>Feita em ${D.curta(r.feitaEm)}.</small>` : elo(r ? 'Continuar' : 'Começar', `revisao/${mes}`, { icone: 'revisoes' })}</div>
      ${feitas.length ? `<h3>Histórico</h3><ul class="links">${feitas.map((x) => `<li><a href="#ver-revisao/${x.id}">${ico('revisoes')}<span><b>${nome(x.id)}</b><small>${esc((x.ajusto || x.entreguei || x.provei).slice(0, 110)) || 'Sem anotações'}</small></span></a></li>`).join('')}</ul>` : ''}</section>`;
  }
  function guardar() {
    const c = $('#revisao textarea');
    if (c) loja.ajustar((e) => { const r = V.abrir(e, app.param[0]); if (r) r[c.name] = c.value; }, { calado: true });
  }
  const naoAchei = () => ui.telaVazia('Não achei essa revisão', 'O endereço pode estar errado.', elo('Ver o plano', 'plano'));
  app.registrar('revisao', {
    titulo: 'Revisão do mês', sob: 'plano',
    desenhar(e, op, [mes]) {
      const r = V.achar(e, mes) || V.abrir({ revisoes: [] }, mes); // sem gravar nada antes de a pessoa escrever
      if (!r) return naoAchei();
      const n = r.passo; const [chave, titulo, pergunta] = PASSOS[n];
      return `<div class="fluxo"><div class="passos" role="progressbar" aria-label="Progresso da revisão" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${n}">${PASSOS.map((_, k) => `<i class="${k < n ? 'feito' : k === n ? 'aqui' : ''}"></i>`).join('')}</div><p class="suave">${nome(mes)}, passo ${n + 1} de 3</p><h1 tabindex="-1">${titulo}</h1>
        ${n === 2 ? CC.telaPlano.blocoDoPlano(e, op) : ''}<section class="painel" id="revisao">${n < 2 ? fatos(e, mes, n) : ''}<div class="campo"><label for="rev-${chave}">${pergunta}</label><textarea id="rev-${chave}" name="${chave}" rows="5" maxlength="3000">${esc(r[chave])}</textarea></div></section>
        <div class="linha">${n < 2 ? botao('Continuar', 'revisao-passo', { n: n + 1 }, { classe: 'forte grande' }) : botao('Concluir revisão', 'revisao-fim', {}, { classe: 'forte grande', icone: 'ok' })}${n ? botao('Voltar', 'revisao-passo', { n: n - 1 }, { classe: 'sutil', icone: 'voltar' }) : elo('Sair', 'plano', { classe: 'sutil', icone: 'voltar' })}</div></div>`;
    },
    ligar(el) { const c = $('#revisao textarea', el); if (c) c.addEventListener('input', guardar); }
  }, {
    'revisao-passo': (d) => { guardar(); loja.ajustar((e) => { V.abrir(e, app.param[0]).passo = Number(d.n); }, { calado: true }); app.desenhar({ focar: true }); },
    'revisao-fim': () => { guardar(); app.fazer('revisão concluída', (e, op) => { Object.assign(V.abrir(e, app.param[0]), { feitaEm: op.hoje, passo: 0 }); }, 'Revisão guardada no histórico.'); app.ir('plano'); }
  });
  app.registrar('ver-revisao', {
    titulo: 'Revisão do mês', sob: 'plano',
    desenhar(e, op, [mes]) {
      const r = V.achar(e, mes);
      if (!r) return naoAchei();
      return `<div class="fluxo"><h1 tabindex="-1">${nome(mes)}</h1>${PASSOS.map(([k, t], n) => `<section class="painel"><h2>${t}</h2>${n < 2 ? fatos(e, mes, n) : ''}<p class="obs">${r[k] ? esc(r[k]) : 'Sem anotações.'}</p></section>`).join('')}<div class="linha">${elo('Editar', `revisao/${mes}`, { icone: 'editar' })}${elo('Voltar', 'plano', { classe: 'sutil', icone: 'voltar' })}</div></div>`;
    }
  });
  CC.telaRevisoes = { bloco };
})();
