/* Cockpit de Carreira: a matriz de habilidades, a lista que a alimenta e a régua dos cinco níveis. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { ui, app, loja, habilidades: H, datas: D, texto: T } = CC;
  const { esc, ico, acao, botao, elo, vazio, escolha, campo, janela, mostrarErros } = ui;
  const falta = (x) => (x.distancia === null ? (x.h.nivel ? 'Falta dizer o que o próximo passo pede' : 'Falta dizer o seu nível') : x.distancia ? `${x.distancia === 1 ? 'Falta' : 'Faltam'} ${T.plural(x.distancia, 'nível', 'níveis')}` : 'Você já está nele');
  const medidor = (h) => `<span class="niveis" aria-hidden="true">${H.NIVEIS.map((n) => `<i class="${n <= h.nivel ? 'tem' : n <= h.alvo ? 'pede' : ''}"></i>`).join('')}</span>`;

  function linha(e, x, op, curta = false) {
    const { h } = x; const agora = h.nivel && H.significado(e, h, h.nivel); const pede = x.distancia && H.significado(e, h, h.alvo);
    const provas = x.ligados ? `${T.plural(x.ligados, 'registro', 'registros')}, ${x.comEvidencia} com evidência${x.ultima ? `. Última prova ${D.relativa(x.ultima, op.hoje)}` : ''}` : 'Nenhum registro ligado ainda';
    return `<li class="${x.recente ? 'recente' : ''}"><button type="button" class="hab" ${acao('habilidade', { id: h.id })}><span class="topo-h"><b>${esc(h.nome)}</b>${x.recente ? `<span class="etiqueta acesa">${ico('prova')}Prova recente</span>` : ''}</span>${medidor(h)}
      <span>${h.nivel ? `Nível ${h.nivel}` : 'Sem nível'}${h.alvo ? `, o próximo passo pede ${h.alvo}` : ''}. ${falta(x)}.</span>${curta ? '' : `${agora ? `<small>Hoje: ${esc(agora)}</small>` : ''}${pede ? `<small>Nível ${h.alvo}: ${esc(pede)}</small>` : ''}<small>${provas}.</small>`}</button></li>`;
  }
  const legenda = '<p class="legenda" aria-hidden="true"><span><i class="tem"></i>Nível de hoje</span><span><i class="pede"></i>O que o próximo passo pede</span></p>';

  app.cartao({
    ordem: 30, lado: 'principal',
    desenhar(e, op) {
      if (!e.registros.length && !e.habilidades.length) return '';
      const m = H.matriz(e, op.hoje);
      if (!m.length) return `<section class="painel"><h2>Habilidades</h2><p class="obs">Liste as habilidades que o próximo nível pede e veja a distância até lá.</p><div class="linha">${botao('Adicionar habilidade', 'habilidade', { id: '' }, { icone: 'mais' })}</div></section>`;
      return `<section class="painel"><h2>Habilidades${m.length > 4 ? ` <small>4 de ${m.length}, da maior distância para a menor</small>` : ''}</h2>${legenda}<ul class="matriz">${m.slice(0, 4).map((x) => linha(e, x, op, true)).join('')}</ul><div class="linha">${elo('Ver a matriz', 'habilidades', { icone: 'habilidades' })}</div></section>`;
    }
  });
  app.registrar('habilidades', {
    titulo: 'Habilidades', menu: { nome: 'Habilidades', curto: 'Matriz', icone: 'habilidades', ordem: 30 },
    desenhar(e, op) {
      const m = H.matriz(e, op.hoje); const guardadas = e.habilidades.filter((h) => h.arquivada);
      const mais = (classe = '') => botao('Adicionar habilidade', 'habilidade', { id: '' }, { icone: 'mais', classe });
      return `<div class="titulo"><h1 tabindex="-1">Habilidades</h1>${m.length ? mais() : ''}</div>
        <section class="painel">${m.length ? `${legenda}<ul class="matriz">${m.map((x) => linha(e, x, op)).join('')}</ul><p class="dica">Prova recente é um registro com evidência nos últimos ${H.DIAS_RECENTE} dias. Ela destaca a habilidade, mas não muda o nível: isso é com você.</p>` : vazio('O que o próximo nível pede de você?', 'Escreva uma habilidade por vez, com o seu nível hoje e o nível que o próximo passo pede. A diferença entre os dois vira a sua matriz.', mais('forte'))}</section>
        <section class="painel"><h2>O que cada nível significa</h2>${H.NIVEIS.some((n) => e.regua[n]) ? `<ol class="enche">${H.NIVEIS.map((n) => `<li><b>${n}</b><span>${esc(e.regua[n]) || '<span class="suave">Em branco</span>'}</span></li>`).join('')}</ol>` : '<p class="obs">Descreva os cinco níveis com as suas palavras. Assim, daqui a seis meses, um 3 ainda quer dizer a mesma coisa.</p>'}<div class="linha">${botao(H.NIVEIS.some((n) => e.regua[n]) ? 'Editar' : 'Descrever os níveis', 'regua', {}, { icone: 'editar' })}</div></section>
        ${guardadas.length ? `<section class="painel"><details><summary>Arquivadas (${guardadas.length})</summary><ul class="links">${guardadas.map((h) => `<li><button type="button" ${acao('habilidade', { id: h.id })}>${ico('arquivo')}<span>${esc(h.nome)}</span></button></li>`).join('')}</ul></details></section>` : ''}`;
    }
  }, {
    habilidade({ id }) {
      const e = loja.estado; const h = H.achar(e, id) || { nome: '', nivel: 0, alvo: 0, niveis: {} }; const { hoje } = loja.op();
      janela({
        titulo: id ? 'Editar habilidade' : 'Nova habilidade',
        corpo: `${campo('Nome', 'nome', `<input type="text" maxlength="60" autocomplete="off" value="${esc(h.nome)}">`)}
          ${escolha('nivel', 'Meu nível hoje', [[0, 'Não sei'], ...H.NIVEIS.map((n) => [n, n])], h.nivel)}${escolha('alvo', 'Nível que o próximo passo pede', [[0, 'Não sei'], ...H.NIVEIS.map((n) => [n, n])], h.alvo)}
          ${h.nivel && h.mudouEm ? `<p class="dica">Nível definido em ${D.curta(h.mudouEm)}.</p>` : ''}
          <details${Object.values(h.niveis).some(Boolean) ? ' open' : ''}><summary>Descrever os níveis só desta habilidade</summary><div class="extra">${H.NIVEIS.map((n) => campo(`Nível ${n}`, `n${n}`, `<input type="text" maxlength="200" autocomplete="off" value="${esc(h.niveis[n] || '')}">`, { dica: e.regua[n] && `Em branco, vale o geral: ${e.regua[n]}` })).join('')}</div></details>`,
        rodape: id ? `${botao(h.arquivada ? 'Tirar do arquivo' : 'Arquivar', 'habilidade-arquivar', { id }, { classe: 'sutil' })}${botao('Excluir', 'habilidade-excluir', { id }, { classe: 'sutil perigo-t' })}` : '',
        enviar(f, form) {
          const d = { nome: f.nome, nivel: Number(f.nivel), alvo: Number(f.alvo), niveis: Object.fromEntries(H.NIVEIS.map((n) => [n, f[`n${n}`]])) };
          const erros = H.erros(loja.estado, d, id);
          mostrarErros(form, erros);
          if (Object.keys(erros).length) return false;
          app.fazer(id ? 'edição da habilidade' : 'nova habilidade', (x) => (id ? H.editar(x, id, d, hoje) : H.criar(x, d, hoje)), id ? 'Habilidade atualizada.' : 'Habilidade adicionada.');
          return true;
        }
      });
    },
    'habilidade-arquivar': ({ id }) => { ui.fecharJanela(); const estava = H.achar(loja.estado, id).arquivada; app.fazer('arquivo da habilidade', (e, op) => H.editar(e, id, { arquivada: !estava }, op.hoje), estava ? 'De volta à matriz.' : 'Arquivada. Os registros continuam ligados a ela.'); },
    'habilidade-excluir': ({ id }) => { ui.fecharJanela(); app.fazer('exclusão da habilidade', (e) => { H.excluir(e, id); }, 'Habilidade excluída, e desligada dos registros.'); },
    regua() {
      const e = loja.estado; const pistas = ['Exemplo: faço com ajuda.', 'Exemplo: faço o básico sem ajuda.', 'Exemplo: resolvo o que aparece no dia a dia.', 'Exemplo: resolvo o difícil e oriento outras pessoas.', 'Exemplo: defino como se faz.'];
      janela({
        titulo: 'O que cada nível significa', corpo: H.NIVEIS.map((n) => campo(`Nível ${n}`, `n${n}`, `<input type="text" maxlength="200" autocomplete="off" value="${esc(e.regua[n])}">`, { dica: pistas[n - 1] })).join(''),
        enviar: (f) => { app.fazer('descrição dos níveis', (x) => { for (const n of H.NIVEIS) x.regua[n] = f[`n${n}`].trim(); }, 'Níveis descritos.'); }
      });
    }
  });
})();
