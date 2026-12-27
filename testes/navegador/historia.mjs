/** Uma história inventada, para os testes e para as capturas do README. Roda dentro da página. */
export function viverNaPagina() {
  const { CC } = globalThis; const { registros: R, habilidades: H, plano: P, revisoes: V, loja, datas: D } = CC;
  const hoje = D.hoje(); const ha = (n) => D.somar(hoje, -n);
  const e = CC.modelo.estadoInicial(ha(400)); e.config.backupEm = ha(3);
  CC.perfil.salvar(e, { cargo: 'Analista de processos', foco: 'Automatizar o que ainda é manual', desde: '2024-03-10', proximo: 'Coordenação de projetos', prazo: '2027-03-31' });
  ['Faço com ajuda.', 'Faço o básico sem ajuda.', 'Resolvo o que aparece no dia a dia.', 'Resolvo o difícil e oriento outras pessoas.', 'Defino como se faz.'].forEach((t, k) => { e.regua[k + 1] = t; });
  const h = {}; for (const [k, nome, nivel, alvo] of [['auto', 'Automação', 4, 4], ['com', 'Comunicação', 3, 4], ['lid', 'Conduzir reuniões', 2, 4], ['plan', 'Planejamento de projetos', 2, 5], ['web', 'Desenvolvimento web', 3, 3], ['neg', 'Negociação', 0, 3]]) h[k] = H.criar(e, { nome, nivel, alvo }, ha(60)).id;
  const r = (x) => R.criar(e, x, x.data).id;
  const a = r({ titulo: 'Rotina de conferência automática', data: ha(9), tipo: 'entrega', area: 'Processos', resultado: 'A conferência diária deixou de ser manual.', situacao: 'A conferência era feita linha por linha.', acao: 'Mapeei as regras e escrevi a automação.', guardada: 'Apresentação na minha pasta de avaliação', habilidades: [h.auto, h.com] });
  const b = r({ titulo: 'Reunião semanal com pauta', data: ha(26), tipo: 'entrega', area: 'Liderança', resultado: 'As decisões passaram a sair da reunião por escrito.', habilidades: [h.lid] });
  r({ titulo: 'Site do clube de leitura', data: ha(45), tipo: 'projeto', area: 'Web', resultado: 'No ar, com agenda e lista de livros.', link: 'https://example.com/clube', publico: true, habilidades: [h.web] });
  r({ titulo: 'Gestão de projetos, nível básico', data: ha(80), tipo: 'curso', area: 'Estudos', resultado: 'Aprendi a montar um cronograma com dependências.', guardada: 'Certificado em PDF, pasta de cursos', habilidades: [h.plan] });
  r({ titulo: 'Explicações mais claras', data: ha(130), tipo: 'feedback', area: 'Liderança', resultado: 'Ouvi que os meus documentos poupam reuniões.', habilidades: [h.com] });
  r({ titulo: 'Doze meses de estudo semanal', data: ha(200), tipo: 'meta', area: 'Estudos', resultado: 'Mantive o combinado o ano todo.' });
  r({ titulo: 'Aplicativo de lista de compras', data: ha(210), tipo: 'projeto', area: 'Web', pronto: false, habilidades: [h.web] });
  R.editar(e, r({ titulo: 'Tarefa antiga', data: ha(700), tipo: 'entrega' }), { arquivado: true }, hoje);
  const velho = P.comecar(e, ha(130)); P.salvarFrente(e, { nome: 'Terminar o curso básico', passo: 'Aula 1', prazo: ha(80) }); velho.frentes[0].feitaEm = ha(80);
  P.comecar(e, ha(30));
  P.salvarFrente(e, { nome: 'Conduzir reuniões de ponta a ponta', passo: 'Pedir para conduzir a próxima reunião de planejamento.', prazo: D.somar(hoje, 20), registros: [b] });
  P.salvarFrente(e, { nome: 'Liderar um projeto pequeno', passo: 'Escrever a proposta em uma página.', prazo: D.somar(hoje, 50), registros: [a] });
  Object.assign(V.abrir(e, '2026-04'), { feitaEm: '2026-05-02', entreguei: 'O site saiu do papel.', provei: 'Que consigo publicar algo sozinho.', ajusto: 'Menos cursos e mais prática.' });
  loja.estado = CC.modelo.limparEstado(e, hoje); loja.ajustar(() => {});
  return { a, b, meta: h.lid };
}
export async function comHistoria(page) { await page.goto('./'); const ids = await page.evaluate(viverNaPagina); await page.reload(); return ids; }
