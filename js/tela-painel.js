/* Cockpit de Carreira: o painel. Cada módulo traz o seu bloco; aqui ficam o convite do começo, os números do período e os exemplos. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { ui, app, registros: R, datas: D } = CC;
  const { ico, botao } = ui;
  let qual = 'ano';

  const convite = () => `<section class="painel faixa convite"><h1 tabindex="-1">Qual foi a última coisa que você entregou?</h1><p>Comece por uma. Título, tipo e uma frase de resultado, em menos de um minuto.</p>
      <div class="linha">${botao('Registrar a primeira entrega', 'registrar', {}, { icone: 'mais', classe: 'forte grande' })}${CC.exemplos ? botao('Ver com exemplos', 'exemplos', {}, { classe: 'grande sutil' }) : ''}</div></section>
    <section class="painel"><h2>O que aparece aqui depois</h2><ul class="enche">
      <li>${ico('prova')}<div><b>Provas do que você sabe fazer</b><small>Cada registro pode guardar a situação, o que você fez, o resultado e a evidência.</small></div></li>
      <li>${ico('habilidades')}<div><b>A distância até o próximo nível</b><small>Você diz o seu nível em cada habilidade; os registros mostram quais têm prova recente.</small></div></li>
      <li>${ico('resumos')}<div><b>Textos prontos para revisar</b><small>Avaliação, currículo e LinkedIn, só com o que você escreveu.</small></div></li></ul>
      <p class="obs">Tudo fica neste aparelho: sem conta, sem servidor e sem rastreio.</p></section>`;

  app.registrar('painel', {
    titulo: 'Painel', menu: { nome: 'Painel', icone: 'painel', ordem: 10 },
    desenhar(e, op) {
      const lado = (l) => app.cartoes.filter((c) => c.lado === l).map((c) => c.desenhar(e, op)).join('');
      const comecando = !e.registros.length;
      return `${comecando ? convite() : '<h1 class="so-leitor" tabindex="-1">Painel</h1>'}${lado('topo')}<div class="colunas"><div class="coluna">${lado('principal')}</div><div class="coluna">${lado('lateral')}</div></div>`;
    },
    ligar(el) { const s = el.querySelector('#periodo'); if (s) s.addEventListener('change', () => { qual = s.value; app.desenhar(); }); }
  }, {
    exemplos: () => { app.fazer('exemplos', (e, op) => CC.exemplos.criar(e, op.hoje), 'Exemplos na tela. Eles são inventados e saem com um toque.'); scrollTo(0, 0); },
    'sem-exemplos': () => app.fazer('remoção dos exemplos', (e, op) => { CC.exemplos.remover(e, op.hoje); }, 'Exemplos removidos. O que é seu ficou.')
  });
  app.cartao({
    ordem: 5, lado: 'topo',
    desenhar: (e) => (CC.exemplos && CC.exemplos.tem(e) ? `<section class="painel faixa"><p><b>Há exemplos inventados no painel.</b> ${R.soExemplos(e) ? 'Quando você fizer o seu primeiro registro, eles saem dos números e dos resumos.' : 'Eles não entram nos números nem nos resumos.'}</p>${botao('Remover exemplos', 'sem-exemplos', {})}</section>` : '')
  });
  app.cartao({
    ordem: 10, lado: 'lateral',
    desenhar(e, op) {
      if (!e.registros.length) return '';
      const p = R.periodo(e, qual, op.hoje); const n = R.numeros(e, p);
      const um = (v, s, varios) => `<li${v ? '' : ' class="zero"'}><b>${v}</b><span>${v === 1 ? s : varios}</span></li>`;
      return `<section class="painel"><div class="campo-linha"><h2>Números</h2><label><span class="so-leitor">Período dos números</span><select id="periodo">${ui.opcoes(R.PERIODOS, qual)}</select></label></div>
        <ul class="numeros">${um(n.entregas, 'entrega registrada', 'entregas registradas')}${um(n.projetos, 'projeto lançado', 'projetos lançados')}${um(n.cursos, 'curso concluído', 'cursos concluídos')}${um(n.metas, 'meta batida', 'metas batidas')}</ul>
        <p class="dica">De ${D.curta(p.de)} a ${D.curta(p.ate)}. Fonte: ${R.soExemplos(e) ? 'os exemplos inventados' : 'os seus registros neste aparelho'}, sem os arquivados.${n.andamento ? ` Em andamento, fora da conta: ${n.andamento}.` : ''}</p></section>`;
    }
  });
})();
