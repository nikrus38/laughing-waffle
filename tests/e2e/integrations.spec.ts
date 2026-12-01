import { enterDemo, expect, test } from './fixtures';

test('интеграции: согласие на данные и документ', async ({ page }) => {
  await enterDemo(page);
  await page.goto('/app/integrations');

  const dialog = page.getByRole('dialog');
  const appeared = await dialog
    .waitFor({ state: 'visible', timeout: 4000 })
    .then(() => true)
    .catch(() => false);

  if (appeared) {
    await expect(dialog.getByRole('link', { name: /Согласие на обработку/ })).toHaveAttribute(
      'href',
      '/consent/',
    );
    await dialog.getByRole('checkbox').check();
    await dialog.getByRole('button', { name: 'Подтвердить' }).click();
  }

  await expect(page.getByText(/Согласие на обработку данных получено/)).toBeVisible();
});