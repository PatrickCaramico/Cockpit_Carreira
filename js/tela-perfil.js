/* Cockpit de Carreira: onde estou e para onde vou, no topo do painel. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { ui, app, loja, perfil: P, datas: D } = CC;
  const { esc, botao, campo, janela, mostrarErros } = ui;
  app.cartao({
    ordem: 10, lado: 'topo',
    desenhar(e, op) {
      const p = e.perfil;
      if (P.vazio(p)) return e.registros.length ? `<section class="painel faixa"><p><b>Onde você está hoje?</b> Escreva o seu cargo ou foco e o próximo nível que quer alcançar.</p>${botao('Escrever', 'perfil', {}, { icone: 'editar' })}</section>` : '';
      const t = P.tempoNaFuncao(p, op.hoje); const falta = p.prazo && D.tempo(op.hoje, p.prazo);
      return `<section class="painel faixa onde"><h2 class="so-leitor">Onde estou</h2><div class="rumo"><div><small>Hoje</small><b>${esc(p.cargo || p.foco || 'Cargo ainda em branco')}</b>${p.cargo && p.foco ? `<p>${esc(p.foco)}</p>` : ''}${t ? `<p class="suave">${D.tempoPorExtenso(t)} na função, desde ${D.mesAno(p.desde)}</p>` : ''}</div>
        <div><small>Próximo nível</small><b>${esc(p.proximo || 'Ainda não escrito')}</b>${p.prazo ? `<p class="suave">Até ${D.curta(p.prazo)}${!falta ? ', prazo que já passou' : p.prazo === op.hoje ? ', que é hoje' : `, daqui a ${D.tempoPorExtenso(falta)}`}</p>` : ''}</div></div>
        <div class="linha">${botao('Editar', 'perfil', {}, { icone: 'editar', classe: 'sutil' })}</div></section>`;
    }
  });
  app.registrar('', null, {
    perfil() {
      const p = loja.estado.perfil; const { hoje } = loja.op(); const txt = (v, max) => `<input type="text" maxlength="${max}" autocomplete="off" value="${esc(v)}">`;
      janela({
        titulo: 'Onde estou',
        corpo: `${campo('Cargo atual', 'cargo', txt(p.cargo, 100), { dica: 'O cargo basta. O nome da empresa não é necessário.' })}${campo('Foco atual', 'foco', txt(p.foco, 200), { dica: 'No que você quer ser a pessoa de referência agora.' })}${campo('Nesta função desde', 'desde', `<input type="date" max="${hoje}" value="${p.desde}">`)}
          ${campo('Próximo nível', 'proximo', txt(p.proximo, 100))}${campo('Quero chegar lá até', 'prazo', `<input type="date" value="${p.prazo}">`)}`,
        enviar(d, form) {
          const erros = P.erros(d, hoje);
          mostrarErros(form, erros);
          if (Object.keys(erros).length) return false;
          app.fazer('onde estou', (e) => P.salvar(e, d), 'Salvo.');
          return true;
        }
      });
    }
  });
})();
