// Rechenblitz – A89: Einheiten-Hinweis im Duell („in Jahre“) in jeder Sprache übersetzt. Braucht den lokalen Server auf :8765.
// Sammelt alle Einheiten, die makeTask() in allen Themen und Stufen erzeugen kann, startet ein echtes Duell,
// legt je Einheit eine Aufgabe in die Warteschlange und liest die sichtbare Hinweiszeile (.dhint) nach der Übersetzung.
// Deutsch bleibt „in <Einheit>“; Englisch/Ukrainisch: keine fehlenden Einträge, keine deutschen Reste.
const { chromium } = require('playwright');
const GERMAN = /\b(Jahre|Tage|Teile|Uhr|Stunden|Minuten|Sekunden|Monate|Wochen)\b/;
(async () => { const b = await chromium.launch(), res = {};
  for (const lang of ['de-DE', 'en-GB', 'uk-UA']) {
    const p = await (await b.newContext({ locale: lang, viewport: { width: 390, height: 844 } })).newPage(), errs = [], miss = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.exposeFunction('__m', k => miss.push(k)); await p.addInitScript(() => { window.__noWelcome = true; window.__i18nMiss = k => window.__m(k); });
    await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(2500);
    const units = await p.evaluate(() => { const u = new Set(); for (const tp of Object.keys(TOPICS)) for (let l = 0; l < 6; l++) for (let i = 0; i < 1500; i++) { const t = makeTask(tp, l); if (t && t.unit) u.add(t.unit); } return [...u]; });
    await p.evaluate(() => { window.countdown = () => {}; startDuel(); DU.started = true; });
    const shown = {};
    for (const u of units) {
      shown[u] = await p.evaluate(async u => {
        DU.queue[DU.p[0].idx] = { e: [{ t: 'n', v: 7 }], a: I(7), unit: u, topic: 'add', lvl: 0 }; DU.p[0].fit = null; duelRender(0);
        await new Promise(r => setTimeout(r, 30));
        return { s: document.querySelector('.dhalf[data-p="0"] .dhint').textContent, inDict: I18N.lang === 'de' || I18N.dict[I18N.lang][i18nKey(`in ${u}`).key] != null }; }, u);
    }
    const bad = Object.entries(shown).filter(([u, { s, inDict }]) => lang === 'de-DE' ? s !== `in ${u}` : !inDict || GERMAN.test(s) || (lang === 'uk-UA' && /\bin\b/.test(s)));
    res[lang] = { units: units.length, bad, sample: ['Jahre', 'Tage', 'km', 'Uhr'].map(u => shown[u] && shown[u].s), errs, miss: [...new Set(miss)] };
    await p.close(); }
  await b.close();
  const fail = Object.entries(res).filter(([, r]) => r.units < 30 || r.bad.length || r.errs.length || r.miss.length);
  for (const [l, r] of Object.entries(res)) console.log(`${l}: ${r.units} Einheiten, z. B. ${r.sample.join(' | ')}`);
  console.log(fail.length ? 'FEHLER ' + JSON.stringify(fail, null, 1) : 'Duell-Einheiten-Hinweis ✓ (de unverändert, en, uk ohne deutsche Reste)'); process.exit(fail.length ? 1 : 0); })();
