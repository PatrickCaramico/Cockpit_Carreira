import { test, expect, ir, estado, aviso, registrar } from './comum.mjs';
const dialogo = (page) => page.getByRole('dialog');

test('plano: até três frentes, prazo dentro dos 90 dias e registros ligados', async ({ page }) => {
  await page.goto('./'); await registrar(page, { titulo: 'Oficina' }); await ir(page, 'plano');
  await page.getByRole('button', { name: 'Começar um plano' }).click();
  const d = dialogo(page);
  for (const [k, n] of ['Um', 'Dois', 'Três'].entries()) {
    await page.getByRole('button', { name: 'Adicionar frente' }).click();
    await d.getByLabel('Frente', { exact: true }).fill(n); await d.getByLabel('Próximo passo').fill('Começar');
    if (!k) {
      await d.getByLabel('Prazo').fill('2027-01-01'); await d.getByRole('button', { name: 'Salvar' }).click(); await expect(d.getByLabel('Prazo')).toHaveAttribute('aria-invalid', 'true');
      await d.getByText('Ligar registros').click(); await d.getByLabel(/^Oficina/).check();
    }
    await d.getByLabel('Prazo').fill('2026-07-01'); await d.getByRole('button', { name: 'Salvar' }).click();
  }
  await expect(page.locator('.frente')).toHaveCount(3); await expect(page.getByRole('button', { name: 'Adicionar frente' })).toHaveCount(0);
  await expect(page.locator('.frente').first().getByRole('link', { name: 'Oficina' })).toBeVisible();
  await page.getByRole('button', { name: 'Concluir: Um' }).click(); await expect(page.locator('.frente').first()).toContainText('Concluída em 15 jun 2026');
  await page.getByRole('button', { name: 'Fechar e começar outro' }).click();
  await expect(page.getByText('1 de 3 frentes concluídas')).toBeVisible();
  await aviso(page).getByRole('button', { name: 'Desfazer' }).click(); await expect(page.locator('.frente')).toHaveCount(3);
});
test('revisão do mês em três passos: guarda o rascunho, mostra os fatos e vai para o histórico', async ({ page }) => {
  await page.goto('./');
  await registrar(page, { titulo: 'Entrega de maio', data: '2026-05-10' });
  await page.getByRole('link', { name: 'Começar' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('O que entreguei'); await expect(page.locator('.fatos')).toContainText('Entrega de maio');
  await page.getByRole('textbox').fill('Foi bom'); await page.reload(); await expect(page.getByRole('textbox')).toHaveValue('Foi bom');
  await page.getByRole('button', { name: 'Continuar' }).click(); await expect(page.locator('#revisao')).toContainText('Nenhum registro do mês tem evidência ainda.');
  await page.getByRole('button', { name: 'Continuar' }).click(); await expect(page.getByRole('heading', { level: 1 })).toHaveText('O que ajusto no plano');
  await page.getByRole('textbox').fill('Menos frentes'); await page.getByRole('button', { name: 'Concluir revisão' }).click();
  await page.getByRole('link', { name: /Maio de 2026/ }).click();
  await expect(page.locator('#tela')).toContainText('Menos frentes');
  expect((await estado(page)).revisoes[0]).toMatchObject({ id: '2026-05', feitaEm: '2026-06-15', entreguei: 'Foi bom', provei: '' });
  await ir(page, 'painel'); await expect(page.getByText('Revisão de maio')).toHaveCount(0);
});
