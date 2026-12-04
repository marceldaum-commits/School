// Hinweis-Diät 3.38.0 (V91f, 03.12.2026). Aufruf: (cd kopfrechnen && python3 -m http.server 8765) & node tests/hinweis-diaet.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  for (const lang of ['de-DE', 'en-GB', 'uk-UA']) {
    const ctx = await b.newContext({ locale: lang, viewport: { width: 320, height: 700 }, serviceWorkers: 'block' });
    const reqs = []; await ctx.route(/^https?:\/\/(?!localhost)/, r => { reqs.push(r.request().url()); r.fulfill({ status: 204, body: '' }); });
    const p = await ctx.newPage(), errs = [], miss = [];
    await p.exposeFunction('__m', k => miss.push(k));
    await p.addInitScript(() => { window.__noWelcome = true; window.__i18nMiss = k => window.__m(k); });
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)), o = {};
      GATE.okUntil = Date.now() + 6e5;
      showPanel('report', {}, true); await w(300); o.report = $('sheetBody').textContent; o.repLink = !!$('sheetBody').querySelector('a[href*="datenschutz"]');
      o.repW = $('sheetBody').scrollWidth <= $('sheetBody').clientWidth + 1;
      showPanel('eltern', {}, true); await w(300); o.eltern = $('sheetBody').textContent; o.zLink = !!$('sheetBody').querySelector('a[href*="datenschutz"]');
      showPanel('elternbericht', {}, true); await w(300); o.bericht = $('sheetBody').textContent;
      closeSheet(); S.settings.klasse = 9; S.tippDatum = null; ROOT.hinweisAus = false; save();
      renderPromo && renderPromo(); await w(200);
      o.tipp = !!$('tippKarte'); o.tippText = ($('tippKarte') || {}).textContent || '';
      GATE.okUntil = 0; window.__opened = []; const orig = window.open;
      $('tippLink') && $('tippLink').click(); await w(300);
      o.gateZu = !!document.querySelector('.gate-pad');
      return o;
    });
    ok(!/Mitgeschickt|echter Name/i.test(r.report) && r.repLink, lang + ': Rückmeldung nicht gekürzt/Link fehlt');
    ok(r.zLink, lang + ': Zählung ohne „Mehr dazu“-Link');
    ok(!/Probestunde|trial|пробн/i.test(r.tippText.replace(/Eltern|parents|батьків/i, '')) || /Eltern|parents|батьків/i.test(r.tippText), lang + ': Tipp ohne „Für Eltern“');
    ok(r.tipp ? r.gateZu : true, lang + ': Tipp-Link öffnet das Tor nicht');
    ok(!/Mit deinen Eltern|With your parents|З твоїми батьками/.test(r.tippText), lang + ': alter Tipp-Wortlaut');
    const real = miss.filter(k => !/mathenachhilfe-online/.test(k));
    ok(real.length === 0, lang + ': fehlende Übersetzungen: ' + real.slice(0, 5).join(' | '));
    ok(errs.length === 0, lang + ': Konsolenfehler ' + errs.join(';'));
    ok(reqs.every(u => /mathenachhilfe-online/.test(u)), lang + ': fremde Abrufe ' + reqs.filter(u => !/mathenachhilfe-online/.test(u)).join());
    console.log(lang, 'tipp:', r.tipp, '|', r.tippText.slice(0, 80), '| gate:', r.gateZu);
    await ctx.close();
  }
  await b.close();
  if (fails.length) { console.log('FEHLER:\n' + fails.join('\n')); process.exit(1); }
  console.log('Hinweis-Diät ✓ (de, en, uk, 320 px)');
})();
