// Runs against a served build: pnpm build && pnpm preview --port 4321, then pnpm test:a11y
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { allPages } from './helpers.mjs';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const CHROME = ['/usr/bin/google-chrome', '/opt/pw-browsers/chromium'].find(existsSync);
const seiten = allPages().filter((p) => !p.includes('/yoga-online/'));
let browser;
before(async () => { browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {}); });
after(async () => { await browser?.close(); });

for (const p of seiten) {
  test(`axe: keine WCAG-2.2-AA-Verstöße auf ${p}`, async () => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(BASE + p);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    await ctx.close();
    assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), []);
  });
}

test('320px Breite: kein horizontales Scrollen', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
  for (const p of seiten) {
    await page.goto(BASE + p);
    const zuBreit = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(zuBreit, false, p);
    await page.evaluate(() => { document.querySelector('.mobilnav').open = true; });
    const offenZuBreit = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(offenZuBreit, false, `${p} mit offenem Menü`);
  }
  await page.close();
});

test('mobiles Menü per Tastatur bedienbar', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.goto(BASE + '/');
  const summary = page.locator('.mobilnav summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.mobilnav').evaluate((d) => d.open), true);
  await page.keyboard.press('Tab');
  const fokus = await page.evaluate(() => document.activeElement?.getAttribute('href'));
  assert.equal(fokus, '/');
  await page.close();
});

test('Sprunglink führt zum Inhalt', async () => {
  const page = await browser.newPage();
  await page.goto(BASE + '/termine-und-preise/');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), 'Zum Inhalt springen');
  await page.close();
});

test('Klickziele mindestens 24×24px (WCAG 2.5.8)', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  for (const p of ['/', '/termine-und-preise/', '/yoga-kappeln/']) {
    await page.goto(BASE + p);
    const klein = await page.evaluate(() => [...document.querySelectorAll('a, button, summary')]
      .filter((e) => e.offsetParent && !e.closest('.prose p, .prose li, .prose dd, p'))
      .map((e) => [e.getBoundingClientRect(), e]).filter(([r]) => r.width < 24 || r.height < 24)
      .map(([, e]) => e.outerHTML.slice(0, 80)));
    assert.deepEqual(klein, [], p);
  }
  await page.close();
});

test('reduzierte Bewegung: keine laufenden Animationen', async () => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  const laufend = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  assert.equal(laufend, 0);
  await ctx.close();
});
