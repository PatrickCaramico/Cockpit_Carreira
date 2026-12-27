/* Cockpit de Carreira: cadastro rápido, prova guiada e a página de cada registro. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { ui, app, loja, registros: R, habilidades: H, plano: P, datas: D } = CC;
  const { esc, $, $$, ico, botao, elo, selo, campo, caixas, janela, mostrarErros } = ui;
  const SIGILO = 'Escreva sobre o que você fez e o resultado. Nada de dados internos da empresa, de clientes ou de outras pessoas.';
  const sigilo = (texto = SIGILO) => `<p class="sigilo">${ico('cadeado')}<span>${esc(texto)}</span></p>`;
  const DICAS = {
    entrega: 'O que mudou depois da sua entrega?', projeto: 'O que ele faz ou o que você aprendeu com ele?', curso: 'O que você passou a saber fazer?',
    feedback: 'Resuma com as suas palavras, sem o nome de quem falou.', meta: 'O que você alcançou?'
  };
  let rascunho = null; // o cadastro fechado sem salvar volta ao abrir de novo; vive só na memória

  /** Lê o formulário, com as caixas de marcar como lista. */
  function dados(form) {
    const f = new FormData(form); const tipo = f.get('tipo') || 'entrega';
    return { titulo: f.get('titulo'), data: f.get('data'), tipo, area: f.get('area'), resultado: f.get('resultado'), habilidades: f.getAll('habilidades'), novas: f.get('novas') || '', frentes: f.getAll('frentes'), publico: f.has('publico'), pronto: !R.TIPOS[tipo].pronto || f.has('pronto') };
  }
  /** Cria as habilidades escritas na hora e devolve a lista completa de ids. */
  const comNovas = (e, d, hoje) => [...new Set([...d.habilidades, ...d.novas.split(',').map((n) => n.trim()).filter(Boolean).map((nome) => H.criar(e, { nome }, hoje).id)])];

  function formulario(r = null) {
    const e = loja.estado; const { hoje } = loja.op();
    const v = r || rascunho || { titulo: '', data: hoje, tipo: 'entrega', area: '', resultado: '', habilidades: [], frentes: [], publico: false, pronto: true };
    const plano = P.atual(e); const frentes = plano ? plano.frentes.filter((f) => !f.exemplo) : [];
    const ligadas = r ? frentes.filter((f) => f.registros.includes(r.id)).map((f) => f.id) : v.frentes;
    const lista = e.habilidades.filter((h) => (!h.arquivada && !h.exemplo) || v.habilidades.includes(h.id)).sort((a, b) => CC.texto.ordem(a.nome, b.nome));
    janela({
      titulo: r ? 'Editar registro' : 'Registrar', rotulo: r ? 'Salvar' : 'Registrar',
      corpo: `${sigilo()}
        ${campo('O que foi', 'titulo', `<input type="text" maxlength="140" autocomplete="off" value="${esc(v.titulo)}">`)}
        <fieldset class="escolha"><legend>Tipo</legend><div>${Object.entries(R.TIPOS).map(([k, t]) => `<label><input type="radio" name="tipo" value="${k}"${k === v.tipo ? ' checked' : ''}><span>${esc(t.nome)}</span></label>`).join('')}</div></fieldset>
        <label class="marca" id="pronto"><input type="checkbox" name="pronto"${v.pronto ? ' checked' : ''}><span></span></label>
        ${campo('Resultado em uma frase', 'resultado', `<input type="text" maxlength="400" autocomplete="off" value="${esc(v.resultado)}">`, { dica: DICAS[v.tipo] })}
        <div class="grade">${campo('Quando', 'data', `<input type="date" max="${hoje}" value="${esc(v.data)}">`)}
        ${campo('Área', 'area', `<input type="text" maxlength="60" autocomplete="off" list="areas" value="${esc(v.area)}">`, { dica: 'Atendimento, dados, liderança...' })}</div><datalist id="areas">${R.areas(e).map((a) => `<option value="${esc(a)}"></option>`).join('')}</datalist>
        <details${r ? ' open' : ''}><summary>Habilidades${frentes.length ? ', plano' : ''} e exportação (opcional)</summary><div class="extra">
          ${lista.length ? caixas('habilidades', 'Habilidades que usei', lista.map((h) => [h.id, h.nome]), v.habilidades) : ''}
          ${campo(lista.length ? 'Outra habilidade' : 'Habilidades que usei', 'novas', `<input type="text" maxlength="200" autocomplete="off" value="${esc(v.novas || '')}">`, { dica: 'Entra na sua lista. Separe com vírgula se for mais de uma.' })}
          ${frentes.length ? caixas('frentes', 'Faz parte de uma frente do plano?', frentes.map((f) => [f.id, f.nome]), ligadas) : ''}
          <label class="marca"><input type="checkbox" name="publico"${v.publico ? ' checked' : ''}><span>Pode entrar na exportação pública</span></label></div></details>`,
      ligar(el) {
        const ajustar = () => {
          const t = $('[name="tipo"]:checked', el).value; const { pronto } = R.TIPOS[t];
          $('#pronto', el).hidden = !pronto; $('#pronto span', el).textContent = pronto || '';
          const d = $('#d-resultado', el); d.textContent = DICAS[t]; d.dataset.dica = DICAS[t];
        };
        ajustar();
        $$('[name="tipo"]', el).forEach((x) => x.addEventListener('change', ajustar));
        $('#c-titulo', el).focus();
      },
      enviar(_, form) {
        const d = dados(form); const erros = R.erros(d, hoje);
        mostrarErros(form, erros);
        if (Object.keys(erros).length) return false;
        if (r) {
          app.fazer('edição do registro', (x) => { const ok = R.editar(x, r.id, { ...d, habilidades: comNovas(x, d, hoje) }, hoje); P.ligar(x, r.id, d.frentes); return ok; }, 'Registro atualizado.');
          return true;
        }
        const novo = app.fazer('novo registro', (x) => { const n = R.criar(x, { ...d, habilidades: comNovas(x, d, hoje) }, hoje); P.ligar(x, n.id, d.frentes); return n; }, 'Registrado.', [{ rotulo: 'Adicionar prova', fazer: () => prova(novo.id) }]);
        return true;
      },
      aoFechar(form, enviou) { if (!r) { const d = dados(form); rascunho = !enviou && (d.titulo.trim() || d.resultado.trim()) ? d : null; } }
    });
  }

  /** Prova guiada: quatro perguntas. Nada é obrigatório, e o que ficar em branco continua em branco. */
  function prova(rid) {
    const r = R.achar(loja.estado, rid);
    if (!r) return;
    const area = (v, max) => `<textarea rows="3" maxlength="${max}">${esc(v)}</textarea>`;
    janela({
      titulo: 'Prova', rotulo: 'Salvar prova',
      corpo: `<p><b>${esc(r.titulo)}</b></p>${sigilo('Conte o contexto sem dados internos, valores confidenciais ou nomes. O que ficar em branco continua em branco.')}
        ${campo('1. Situação: como estava antes?', 'situacao', area(r.situacao, 1500))}
        ${campo('2. O que eu fiz', 'acao', area(r.acao, 1500), { dica: 'A sua parte, em primeira pessoa.' })}
        ${campo('3. Resultado: o que mudou?', 'resultado', area(r.resultado, 400), { dica: 'Use um número só se você puder mostrar de onde ele veio.' })}
        <h3>4. Evidência</h3>
        ${campo('Link público', 'link', `<input type="url" inputmode="url" maxlength="500" autocomplete="off" value="${esc(r.link)}">`, { dica: 'Algo que qualquer pessoa pode abrir. Não use endereço interno da empresa.' })}
        ${campo('Ou onde a prova está guardada', 'guardada', `<input type="text" maxlength="300" autocomplete="off" value="${esc(r.guardada)}">`, { dica: 'Só a descrição do lugar. Isto nunca vai para a exportação pública.' })}`,
      enviar(d, form) {
        const erros = R.erros({ ...r, ...d }, loja.op().hoje);
        mostrarErros(form, erros);
        if (Object.keys(erros).length) return false;
        app.fazer('prova', (e, op) => R.editar(e, rid, d, op.hoje), 'Prova salva.');
        return true;
      }
    });
  }

  /* ---------- Página do registro ---------- */
  app.registrar('registro', {
    titulo: 'Registro', sob: 'linha',
    desenhar(e, op, [rid]) {
      const r = R.achar(e, rid);
      if (!r) return ui.telaVazia('Não achei esse registro', 'Ele pode ter sido excluído.', elo('Ver a linha do tempo', 'linha'));
      const t = R.TIPOS[r.tipo]; const par = (n, v) => (v ? `<div><dt>${n}</dt><dd>${v}</dd></div>` : '');
      const habs = r.habilidades.map((h) => H.achar(e, h)).filter(Boolean); const frentes = e.planos.flatMap((p) => p.frentes).filter((f) => f.registros.includes(r.id));
      return `<div class="fluxo ficha"><div class="cabeca">${selo(r.tipo)}<div><b>${esc(t.nome)}</b><small>${D.curta(r.data)}${r.area ? `, ${esc(r.area)}` : ''}</small></div></div><h1 tabindex="-1">${esc(r.titulo)}</h1>
        <div class="linha">${r.pronto ? '' : `<span class="etiqueta">${r.tipo === 'curso' ? 'Em andamento' : 'Ainda não lançado'}</span>`}${r.arquivado ? '<span class="etiqueta">Arquivado</span>' : ''}${r.exemplo ? '<span class="etiqueta">Exemplo</span>' : ''}${r.publico ? `<span class="etiqueta">${ico('publico')}Público</span>` : ''}</div>
        <section class="painel"><dl>${par('Situação', esc(r.situacao))}${par('O que eu fiz', esc(r.acao))}${par('Resultado', esc(r.resultado))}${par('Evidência', r.link && `<a href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">${esc(r.link)}</a>`)}${par('Onde a prova está guardada', esc(r.guardada))}${par('Habilidades', esc(habs.map((h) => h.nome).join(', ')))}${par('No plano', esc(frentes.map((f) => f.nome).join(', ')))}</dl>
          ${R.temEvidencia(r) ? '' : `<p class="obs">${R.temProva(r) ? 'Ainda sem evidência.' : 'Quatro perguntas transformam este registro em prova: situação, o que você fez, resultado e evidência.'}</p>`}
          <div class="linha">${botao(R.temProva(r) ? 'Editar prova' : 'Adicionar prova', 'prova', { id: r.id }, { icone: 'prova', classe: R.temEvidencia(r) ? '' : 'forte' })}${botao('Editar', 'registro-editar', { id: r.id }, { icone: 'editar' })}</div></section>
        <div class="linha">${r.exemplo ? '' : botao(r.publico ? 'Tirar da exportação pública' : 'Marcar como público', 'registro-publico', { id: r.id }, { icone: r.publico ? 'cadeado' : 'publico', classe: 'sutil' })}${botao(r.arquivado ? 'Tirar do arquivo' : 'Arquivar', 'registro-arquivar', { id: r.id }, { icone: 'arquivo', classe: 'sutil' })}${botao('Excluir', 'registro-excluir', { id: r.id }, { icone: 'lixo', classe: 'sutil perigo-t' })}${elo('Voltar', 'linha', { icone: 'voltar', classe: 'sutil' })}</div></div>`;
    }
  }, {
    registrar: () => formulario(),
    prova: (d) => prova(d.id),
    'registro-editar': (d) => formulario(R.achar(loja.estado, d.id)),
    'registro-publico': (d) => app.fazer('marca de público', (e, op) => R.editar(e, d.id, { publico: !R.achar(e, d.id).publico }, op.hoje), R.achar(loja.estado, d.id).publico ? 'Fora da exportação pública.' : 'Marcado como público. Nada sai do aparelho até você exportar.'),
    'registro-arquivar': (d) => app.fazer('arquivo', (e, op) => R.editar(e, d.id, { arquivado: !R.achar(e, d.id).arquivado }, op.hoje), R.achar(loja.estado, d.id).arquivado ? 'De volta à linha do tempo.' : 'Arquivado. Não entra mais nos números nem nos resumos.'),
    'registro-excluir': (d) => { app.fazer('exclusão do registro', (e) => { R.excluir(e, d.id); }, 'Registro excluído.'); app.ir('linha'); }
  });
  /** Atalho do ícone instalado: abre o painel já com o cadastro na frente. */
  app.registrar('registrar', { titulo: 'Registrar', sob: 'painel', desenhar: (e, op) => app.telas.painel.desenhar(e, op, []), ligar: () => { app.tela = 'painel'; history.replaceState(null, '', '#painel'); setTimeout(formulario); } });
  app.aoApagar.push(() => { rascunho = null; });
  CC.telaRegistro = { sigilo };
})();
