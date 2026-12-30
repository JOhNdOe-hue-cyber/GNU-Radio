import { test, expect } from '@playwright/test';

test('theme toggle switches between light and dark mode', async ({ page }) => {
  await page.goto('/');

  await page.setViewportSize({ width: 1280, height: 720 });

  const toggleBtn = page.getByRole('button', { name: 'Toggle theme' }).first();
  await expect(toggleBtn).toBeVisible();

  const html = page.locator('html');
  
  await toggleBtn.click();
  
  await expect(html).toHaveClass(/(light|dark)/);
  const firstClass = await html.getAttribute('class');

  await toggleBtn.click();
  const secondClass = await html.getAttribute('class');

  expect(firstClass).not.toBe(secondClass);
});

test('verify dark mode background color', async ({ page }) => {
    await page.goto('/');
    
    const html = page.locator('html');
    
    // Check if we are in light mode, if so click to go dark
    if ((await html.getAttribute('class'))?.includes('light') || !(await html.getAttribute('class'))?.includes('dark')) {
        await page.evaluate(() => {
            document.documentElement.classList.add('dark');
            document.documentElement.classList.remove('light');
        });
    }

    await page.waitForTimeout(500);

    const body = page.locator('body');
    await expect(body).toHaveCSS('background-color', 'rgb(2, 6, 23)');
});