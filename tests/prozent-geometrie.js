// Neue Sachaufgaben Prozent/Zins/Geometrie (3.39.0): Text und Lösungsweg in de/en/uk übersetzt. Aufruf: (cd kopfrechnen && python3 -m http.server 8765) & node tests/prozent-geometrie.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  for (const lang of ['de-DE', 'en-GB', 'uk-UA']) {
    const ctx = await b.newContext({ locale: lang, viewport: { width: 320, height: 680 }, serviceWorkers: 'block' });
    await ctx.route(/^https?:\/\/(?!localhost)/, r => r.fulfill({ status: 204, body: '' }));
    const p = await ctx.newPage(), errs = [], miss = [];
    await p.exposeFunction('__m', k => miss.push(k));
    await p.addInitScript(() => { window.__noWelcome = true; window.__i18nMiss = k => window.__m(k); });
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const KEYS = ['Trinkgeld', 'Jeans', 'quadratischer Platz', 'rechteckiger Garten', 'Fläche von', 'mitverzinst', 'Aquarium', 'fahren mit dem Rad'], out = [];
      for (const arr of [WORD_MORE[3], WORD_MORE[4]]) for (const f of arr) for (let i = 0; i < 40; i++) {
        let got = null; try { f('Noah', 'Mia', (t, a, u, w) => (got = { t, w, u }, got)); } catch { continue; }
        if (!got || !KEYS.some(k => got.t.includes(k))) break;
        const T = tr(got.t); out.push({ de: got.t, t: T, w: (got.w || []).map(s => tr(s)), u: got.u });
        if (i > 8) break;
      }
      return out;
    });
    ok(r.length >= 8, lang + ': zu wenige neue Vorlagen gefunden: ' + r.length);
    if (lang !== 'de-DE') ok(r.every(x => x.t !== x.de), lang + ': Aufgabentext nicht übersetzt');
    const real = [...new Set(miss)].filter(k => !/mathenachhilfe-online/.test(k));
    ok(!real.length, lang + ': fehlende Übersetzungen: ' + real.slice(0, 40).join(' | '));
    ok(!errs.length, lang + ': Seitenfehler ' + errs.join(';'));
    console.log(lang, r.length, 'Proben;', r[0] && r[0].t.slice(0, 70)); await ctx.close();
  }
  await b.close();
  if (fails.length) { console.log('FEHLER:\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('Prozent/Zins/Geometrie ✓ (de, en, uk ohne fehlende Übersetzungen)');
})();
