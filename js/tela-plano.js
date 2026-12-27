/* Cockpit de Carreira: o plano de 90 dias. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { ui, app, loja, plano: P, registros: R, datas: D, texto: T } = CC;
  const { esc, ico, botao, elo, vazio, barra, campo, caixas, janela, mostrarErros } = ui;

  function frente(e, f, op, { ler = false } = {}) {
    const ligados = f.registros.map((r) => R.achar(e, r)).filter(Boolean).sort(R.maisNovo);
    return `<li class="frente${f.feitaEm ? ' feita' : ''}"><h3>${esc(f.nome)}</h3>${f.feitaEm ? `<p>${ico('ok')} Concluída em ${D.curta(f.feitaEm)}</p>` : `<p><b>Próximo passo:</b> ${esc(f.passo)}</p>`}<small>${f.feitaEm || !f.prazo ? '' : `Prazo: ${D.curta(f.prazo)}${ler ? '' : f.prazo < op.hoje ? ', já passou' : Math.abs(D.dif(op.hoje, f.prazo)) <= 45 ? ` (${D.relativa(f.prazo, op.hoje)})` : ''}`}</small>
      ${ligados.length ? `<ul class="fatos">${ligados.slice(0, 5).map((r) => `<li>${ico(R.TIPOS[r.tipo].icone)}<a href="#registro/${r.id}">${esc(r.titulo)}</a></li>`).join('')}</ul>${ligados.length > 5 ? `<small>e mais ${ligados.length - 5}</small>` : ''}` : '<small>Nenhum registro ligado ainda.</small>'}
      ${ler ? '' : `<div class="linha">${botao(f.feitaEm ? 'Reabrir' : 'Concluir', 'frente-feita', { id: f.id }, { icone: f.feitaEm ? '' : 'ok', extra: `aria-label="${f.feitaEm ? 'Reabrir' : 'Concluir'}: ${esc(f.nome)}"` })}${botao('Editar', 'frente', { id: f.id }, { classe: 'sutil', extra: `aria-label="Editar: ${esc(f.nome)}"` })}</div>`}</li>`;
  }
  /** O plano em curso, usado aqui e no terceiro passo da revisão do mês. */
  function blocoDoPlano(e, op) {
    const p = P.atual(e);
    if (!p) return `<section class="painel">${vazio('Três frentes, noventa dias', 'Escolha até três coisas que aproximam você do próximo nível. Cada uma com um próximo passo pequeno e um prazo.', botao('Começar um plano', 'plano-comecar', {}, { classe: 'forte' }))}</section>`;
    const a = P.andamento(p, op.hoje);
    return `<section class="painel"><div class="campo-linha"><h2>${a.acabou ? 'Os 90 dias terminaram' : `Dia ${a.dia} de ${P.DIAS}`}</h2><small>De ${D.curta(p.inicio)} a ${D.curta(P.fim(p))}</small></div>${barra(a.dia / P.DIAS, 'Tempo do plano que já passou')}
      ${a.acabou ? `<p class="alerta">Hora de fechar este plano e escolher as próximas frentes.</p>` : ''}
      ${p.frentes.length ? `<ul class="frentes larga">${p.frentes.map((f) => frente(e, f, op)).join('')}</ul>` : '<p class="obs">O plano está aberto. Qual é a primeira frente?</p>'}
      <div class="linha">${p.frentes.length < P.MAX_FRENTES && !a.acabou ? botao('Adicionar frente', 'frente', { id: '' }, { icone: 'mais', classe: p.frentes.length ? '' : 'forte' }) : ''}${a.acabou || p.frentes.length ? botao('Fechar e começar outro', 'plano-comecar', {}, { classe: a.acabou ? 'forte' : 'sutil' }) : ''}</div></section>`;
  }
  app.cartao({
    ordem: 20, lado: 'principal',
    desenhar(e, op) {
      const p = P.atual(e);
      if (!p) return e.registros.length ? `<section class="painel"><h2>Plano de 90 dias</h2><p class="obs">Até três frentes, cada uma com o próximo passo e um prazo.</p><div class="linha">${elo('Montar o plano', 'plano', { icone: 'plano' })}</div></section>` : '';
      const a = P.andamento(p, op.hoje); const abertas = p.frentes.filter((f) => !f.feitaEm);
      return `<section class="painel"><h2>Plano de 90 dias <small>${a.acabou ? 'terminou' : `dia ${a.dia}, ${T.plural(a.restam, 'dia restante', 'dias restantes')}`}</small></h2>${barra(a.dia / P.DIAS, 'Tempo do plano que já passou')}
        ${abertas.length ? `<ul class="enche">${abertas.map((f) => `<li>${ico('plano')}<div><b>${esc(f.nome)}</b><small>${esc(f.passo)} ${f.prazo ? `Prazo: ${D.curta(f.prazo)}.` : ''}</small></div></li>`).join('')}</ul>` : `<p class="obs">${p.frentes.length ? 'Todas as frentes foram concluídas.' : 'Nenhuma frente ainda.'}</p>`}<div class="linha">${elo('Abrir o plano', 'plano', { icone: 'plano' })}</div></section>`;
    }
  });
  app.registrar('plano', {
    titulo: 'Plano', menu: { nome: 'Plano', icone: 'plano', ordem: 40 },
    desenhar(e, op) {
      const antigos = P.anteriores(e);
      return `<div class="titulo"><h1 tabindex="-1">Plano de 90 dias</h1></div>${blocoDoPlano(e, op)}${CC.telaRevisoes ? CC.telaRevisoes.bloco(e, op) : ''}
        ${antigos.length ? `<section class="painel"><h2>Planos anteriores</h2>${antigos.map((p) => `<details><summary>${D.curta(p.inicio)} a ${D.curta(p.encerradoEm || P.fim(p))}: ${p.frentes.filter((f) => f.feitaEm).length} de ${T.plural(p.frentes.length, 'frente concluída', 'frentes concluídas')}</summary><ul class="frentes larga">${p.frentes.map((f) => frente(e, f, op, { ler: true })).join('')}</ul></details>`).join('')}</section>` : ''}`;
    }
  }, {
    'plano-comecar': () => app.fazer('novo plano', (e, op) => P.comecar(e, op.hoje), P.atual(loja.estado) ? 'Plano anterior guardado no histórico.' : 'Plano aberto.'),
    'frente-feita': ({ id }) => { const aberta = !P.frente(P.atual(loja.estado), id).feitaEm; app.fazer('frente', (e, op) => { P.frente(P.atual(e), id).feitaEm = aberta ? op.hoje : ''; }, aberta ? 'Frente concluída.' : 'Frente reaberta.'); },
    'frente-excluir': ({ id }) => { ui.fecharJanela(); app.fazer('exclusão da frente', (e) => { P.excluirFrente(e, id); }, 'Frente excluída. Os registros continuam na linha do tempo.'); },
    frente({ id }) {
      const e = loja.estado; const p = P.atual(e); const f = P.frente(p, id) || { nome: '', passo: '', prazo: '', registros: [] };
      const perto = [...new Set([...f.registros.map((r) => R.achar(e, r)), ...R.filtrar(e).filter((r) => !r.exemplo).slice(0, 20)])].filter(Boolean);
      janela({
        titulo: id ? 'Editar frente' : 'Nova frente',
        corpo: `${campo('Frente', 'nome', `<input type="text" maxlength="120" autocomplete="off" value="${esc(f.nome)}">`, { dica: 'O que você quer desenvolver ou provar nestes 90 dias.' })}${campo('Próximo passo', 'passo', `<input type="text" maxlength="300" autocomplete="off" value="${esc(f.passo)}">`, { dica: 'Pequeno o bastante para caber nesta semana.' })}
          ${campo('Prazo', 'prazo', `<input type="date" min="${p.inicio}" max="${P.fim(p)}" value="${f.prazo}">`, { dica: `Dentro do plano, até ${D.curta(P.fim(p))}.` })}${perto.length ? `<details${f.registros.length ? ' open' : ''}><summary>Ligar registros</summary>${caixas('registros', 'Registros desta frente', perto.map((r) => [r.id, r.titulo, D.curta(r.data)]), f.registros)}</details>` : ''}`,
        rodape: id ? botao('Excluir', 'frente-excluir', { id }, { classe: 'sutil perigo-t' }) : '',
        enviar(d, form) {
          const novos = { ...d, registros: new FormData(form).getAll('registros') }; const erros = P.erros(p, novos, id);
          mostrarErros(form, erros);
          if (Object.keys(erros).length) return false;
          app.fazer(id ? 'edição da frente' : 'nova frente', (x) => P.salvarFrente(x, novos, id), id ? 'Frente atualizada.' : 'Frente adicionada.');
          return true;
        }
      });
    }
  });
  CC.telaPlano = { blocoDoPlano };
})();
