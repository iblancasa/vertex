/**
 * Auditoría Lighthouse (móvil) sobre un build con marcado de producción.
 *   npm run lighthouse
 * Compila con SITE_ENV=audit, sirve dist/ y audita las páginas clave.
 * Lighthouse se ejecuta con npx: no es dependencia del proyecto.
 * Los resultados son de laboratorio; los datos de campo salen de Search Console (CrUX).
 */
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const PORT = 4323;
const PAGES = ['/', '/fisioterapia/atm/', '/motivos-de-consulta/bruxismo/', '/contacto/'];
const OUT = '.lighthouse';

execFileSync('npx', ['astro', 'build'], { stdio: 'inherit', env: { ...process.env, SITE_ENV: 'audit' } });
mkdirSync(OUT, { recursive: true });
const server = spawn('npx', ['astro', 'preview', '--ignore-lock', '--port', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));

const rows = [];
try {
  for (const path of PAGES) {
    const file = `${OUT}/${path.replace(/\//g, '_') || 'home'}.json`;
    execFileSync(
      'npx',
      ['--yes', 'lighthouse', `http://localhost:${PORT}${path}`, '--quiet', '--output=json', `--output-path=${file}`, '--form-factor=mobile', '--chrome-flags=--headless=new'],
      { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? chromium.executablePath() } },
    );
    const r = JSON.parse(readFileSync(file, 'utf8'));
    const score = (k) => Math.round(r.categories[k].score * 100);
    const failed = Object.values(r.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'manual' && a.scoreDisplayMode !== 'notApplicable').map((a) => a.id);
    rows.push({
      page: path,
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo'),
      LCP: r.audits['largest-contentful-paint'].displayValue,
      CLS: r.audits['cumulative-layout-shift'].displayValue,
      TBT: r.audits['total-blocking-time'].displayValue,
      bytes: `${Math.round(r.audits['total-byte-weight'].numericValue / 1024)} KB`,
      requests: r.audits['network-requests'].details.items.length,
      failed: failed.join(', '),
    });
  }
} finally {
  server.kill();
}
console.table(rows);
writeFileSync(`${OUT}/summary.json`, JSON.stringify({ date: new Date().toISOString(), rows }, null, 2));
