import { test, expect, ir, estado, aviso, registrar } from './comum.mjs';
const dialogo = (page) => page.getByRole('dialog');

test('onde estou: tempo na função pela data informada, e o próximo nível', async ({ page }) => {
  await page.goto('./');
  await registrar(page, { titulo: 'A' });
  await page.getByRole('button', { name: 'Escrever' }).click();
  const d = dialogo(page);
  await d.getByLabel('Cargo atual').fill('Analista'); await d.getByLabel('Nesta função desde').fill('2024-03-10'); await d.getByLabel('Quero chegar lá até').fill('2027-03-15');
  await d.getByRole('button', { name: 'Salvar' }).click();
  await expect(d.getByLabel('Próximo nível')).toHaveAttribute('aria-invalid', 'true');
  await d.getByLabel('Próximo nível').fill('Coordenação');
  await d.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.locator('.onde')).toContainText('2 anos e 3 meses na função, desde mar 2024');
  await expect(page.locator('.onde')).toContainText('Até 15 mar 2027, daqui a 9 meses');
});
test('matriz: distância na tela, prova recente destaca e o nível só muda por mim', async ({ page }) => {
  await page.goto('./#habilidades');
  await page.getByRole('button', { name: 'Adicionar habilidade' }).click();
  const d = dialogo(page); const radio = (grupo, n) => d.getByRole('group', { name: grupo }).getByRole('radio', { name: n });
  await d.getByLabel('Nome').fill('Oratória'); await radio('Meu nível hoje', '2').check(); await radio('Nível que o próximo passo pede', '4').check();
  await d.getByRole('button', { name: 'Salvar' }).click();
  const linha = page.locator('.matriz li');
  await expect(linha).toContainText('Nível 2, o próximo passo pede 4. Faltam 2 níveis.'); await expect(linha).not.toHaveClass(/recente/);
  await page.locator('#menu .registrar').click();
  await d.getByLabel('O que foi').fill('Palestra'); await d.getByText('e exportação (opcional)').click(); await d.getByLabel('Oratória').check();
  await d.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(linha).toContainText('1 registro, 0 com evidência'); await expect(linha).not.toHaveClass(/recente/);
  await aviso(page).getByRole('button', { name: 'Adicionar prova' }).click();
  await d.getByLabel('Ou onde a prova está guardada').fill('Gravação'); await d.getByRole('button', { name: 'Salvar prova' }).click();
  await expect(linha).toHaveClass(/recente/); await expect(linha).toContainText('Prova recente');
  expect((await estado(page)).habilidades[0].nivel).toBe(2);
  await page.getByRole('button', { name: 'Descrever os níveis' }).click(); await d.getByLabel('Nível 2').fill('Falo para poucas pessoas'); await d.getByRole('button', { name: 'Salvar' }).click();
  await expect(linha).toContainText('Hoje: Falo para poucas pessoas');
});
test('números dizem o período e a fonte, e o que está em andamento fica de fora', async ({ page }) => {
  await page.goto('./');
  await registrar(page, { titulo: 'A' }); await registrar(page, { titulo: 'B', data: '2025-02-01' });
  await page.locator('#menu .registrar').click();
  const d = dialogo(page); await d.getByLabel('O que foi').fill('Site'); await d.getByRole('radio', { name: 'Projeto pessoal' }).check(); await d.getByLabel('O projeto já foi lançado').uncheck(); await d.getByRole('button', { name: 'Registrar', exact: true }).click();
  const p = page.locator('.painel').filter({ has: page.locator('.numeros') });
  await expect(p.locator('.numeros li')).toHaveText(['1entrega registrada', '0projetos lançados', '0cursos concluídos', '0metas batidas']);
  await expect(p).toContainText('De 1 jan 2026 a 15 jun 2026. Fonte: os seus registros neste aparelho, sem os arquivados. Em andamento, fora da conta: 1.');
  await page.getByLabel('Período dos números').selectOption('tudo');
  await expect(p.locator('.numeros li').first()).toHaveText('2entregas registradas'); await expect(p).toContainText('De 1 fev 2025');
});
test('exemplos entram com aviso e saem com um toque, sem levar o que é meu', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Ver com exemplos' }).click();
  await expect(page.locator('#tela')).toContainText('Há exemplos inventados no painel.');
  await registrar(page, { titulo: 'Este é meu' });
  await expect(page.locator('.numeros li').first()).toHaveText('1entrega registrada');
  await page.getByRole('button', { name: 'Remover exemplos' }).click();
  const e = await estado(page);
  expect([e.registros.map((r) => r.titulo), e.habilidades, e.planos, e.perfil.cargo]).toEqual([['Este é meu'], [], [], '']);
});
