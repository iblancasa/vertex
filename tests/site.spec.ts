import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { siteRoutes } from './routes';

const routes = siteRoutes();

for (const route of routes) {
  test.describe(route, () => {
    test('carga sin errores y con la estructura básica', async ({ page }) => {
      const problems: string[] = [];
      page.on('console', (msg) => msg.type() === 'error' && problems.push(msg.text()));
      page.on('pageerror', (err) => problems.push(String(err)));
      page.on('requestfailed', (req) => problems.push(`petición fallida: ${req.url()}`));
      page.on('request', (req) => {
        if (!req.url().startsWith('http://localhost')) problems.push(`petición a terceros: ${req.url()}`);
      });

      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('a[href^="tel:+34"]').first()).toBeAttached();
      await expect(page.locator('a[href^="https://wa.me/"]').first()).toBeAttached();
      expect(problems).toEqual([]);
    });

    test('no desborda en horizontal a 320 px', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('accesibilidad automática (axe, WCAG 2.2 AA) @a11y', async ({ page }) => {
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
      }
    });
  });
}

test('el menú móvil se abre y se cierra sin JavaScript propio', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  const panel = page.locator('#site-menu');
  await expect(panel).toBeHidden();
  await page.getByRole('button', { name: 'Menú' }).click();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await page.getByRole('button', { name: 'Menú' }).click();
  await panel.getByRole('link', { name: 'Contacto' }).click();
  await expect(page).toHaveURL(/\/contacto\/$/);
});

test('la navegación de escritorio marca la página actual', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/fisioterapia/atm/');
  await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'ATM' })).toHaveAttribute('aria-current', 'page');
});

test('las preguntas frecuentes se despliegan', async ({ page }) => {
  await page.goto('/preguntas-frecuentes/');
  const first = page.locator('details').first();
  await expect(first.locator('.faq__answer')).toBeHidden();
  await first.locator('summary').click();
  await expect(first.locator('.faq__answer')).toBeVisible();
});

test('el enlace de salto lleva al contenido', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari no enfoca enlaces con Tab por defecto');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contenido$/);
});

test('la página 404 responde con el diseño del sitio', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No encontramos esta página');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('robots.txt, sitemap y llms.txt existen', async ({ request }) => {
  for (const path of ['/robots.txt', '/sitemap-index.xml', '/sitemap-0.xml', '/llms.txt']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  expect(await (await request.get('/llms.txt')).text()).toContain('# Vértex Fisioterapia');
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('el contenido y los contactos siguen disponibles', async ({ page }) => {
    await page.goto('/fisioterapia/atm/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.prose h2').first()).toBeVisible();
    await expect(page.locator('#pedir-cita a[href^="tel:"]')).toBeVisible();
    await page.goto('/');
    await page.locator('footer').getByRole('link', { name: 'Bruxismo' }).click();
    await expect(page).toHaveURL(/\/motivos-de-consulta\/bruxismo\/$/);
  });
});
