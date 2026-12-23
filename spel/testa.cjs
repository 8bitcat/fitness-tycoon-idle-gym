// Spelar igenom Fitness Tycoon som en ny spelare i iPhone-storlek (390×844, notch) och tar bilder av alla skärmar.
// node spel/testa.cjs [--lang de] [--snabb] [--server-nere]   → bilderna hamnar i spel/bilder/ (git ignorerar dem).
// Guiden spelas genom att trycka på de riktiga tryckytorna (window.SPEL.kn()), inte på fasta koordinater.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = __dirname, UT = path.join(ROT, 'bilder');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const LANG = arg('--lang') || 'sv', SNABB = process.argv.includes('--snabb'), NERE = process.argv.includes('--server-nere');
const { stubbaServern } = require('../tools/serverstub.cjs');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 480000);
const T0 = Date.now();
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port; fs.mkdirSync(UT, { recursive: true });
  for(const f of fs.readdirSync(UT)) if(f.startsWith(LANG + '-')) fs.unlinkSync(path.join(UT, f));
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SNABB ? 1 : 2 }), fel = [];
  // vänservern är en stubbe (tools/serverstub.cjs): provkörningen anropar aldrig gym.8bitcat.io. --server-nere ger 500 överallt.
  const stub = await stubbaServern(p, { nere: NERE });
  p.on('pageerror', e => fel.push(String(e.stack || e))); p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource|ERR_NAME|net::/.test(m.text())) fel.push(m.text()); });
  // statistikens händelser hamnar i window.__h, så att testet kan se vad som mäts (p2)
  await p.addInitScript(() => { let v; window.__h = []; Object.defineProperty(window, 'stats8', { configurable: true, get: () => v, set: (x) => { v = x; if(!x) return;
    const h0 = x.h, b0 = x.butik; x.h = (n, f) => { window.__h.push({ n, ...(f || {}) }); return h0.call(x, n, f); }; if(b0) x.butik = (pl) => { window.__h.push({ n: 'butik_oppnad', plats: pl }); return b0.call(x, pl); }; } }); });
  await p.goto(`http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1&notch=1`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  let n = 0; const bild = async (namn) => { n++; await p.waitForTimeout(300); await p.screenshot({ path: path.join(UT, LANG + '-' + String(n).padStart(2, '0') + '-' + namn + '.png') }); };
  const kn = () => p.evaluate(() => window.SPEL.kn());
  const tryck = async (re, vant = 300) => {
    const k = (await kn()).find(k => re.test(k.id || ''));
    if(!k){ fel.push(`hittar ingen tryckyta ${re} (finns: ${(await kn()).map(k => k.id).join(', ')})`); return false; }
    await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(vant); return true;
  };
  const S = () => p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); return { steg: s.guide.steg, klar: s.guide.klar, mynt: Math.floor(s.mynt), dia: s.dia, saker: s.saker.length, folk: R.folk.length, modal: R.modal && R.modal.typ, place: !!R.place }; });
  const vanta = async (fn, text, ms = 40000) => { try { await p.waitForFunction(fn, null, { timeout: ms, polling: 200 }); return true; } catch { fel.push('väntade förgäves: ' + text + ' ' + JSON.stringify(await S())); return false; } };
  const steg = (i) => vanta(new Function(`return window.SPEL.S().guide.steg >= ${i}`), 'guidesteg ' + i);

  // ---- guiden som ny spelare ----
  await p.waitForTimeout(800); await bild('guide-0-bygg');
  await p.mouse.click(195, 300); console.log('tryck utanför under guiden:', (await S()).steg === 0 ? 'ignorerat ✓' : 'FEL');
  await tryck(/^bygg$/); await steg(1); await bild('guide-1-reception');
  await tryck(/^kort-reception$/); await steg(2); await bild('guide-2-placera');
  // dra spöket: det ska följa fingret och sedan tillbaka
  { const P0 = await p.evaluate(() => ({ ...window.SPEL.R().place })), d = await p.evaluate(() => { const R = window.SPEL.R(), P = R.place; return { x: P.x * 32 - R.cam.x + 48, y: P.y * 32 - R.cam.y + 32 }; });
    const dra = async (fx, fy, tx, ty) => { await p.mouse.move(fx, fy); await p.mouse.down(); await p.mouse.move(tx, ty, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(150); };
    await dra(d.x, d.y, d.x + 64, d.y); const P1 = await p.evaluate(() => ({ ...window.SPEL.R().place })); await bild('guide-2-dragen');
    await dra(d.x + 64, d.y, d.x, d.y); const P2 = await p.evaluate(() => ({ ...window.SPEL.R().place }));
    console.log('dra spöket:', P0.x, '→', P1.x, '→', P2.x);
    if(P1.x !== P0.x + 2 || P2.x !== P0.x || P2.y !== P0.y) fel.push(`spöket följde inte fingret: ${P0.x},${P0.y} → ${P1.x} → ${P2.x},${P2.y}`); }
  await tryck(/^placera-ok$/); await steg(3); const t3 = Date.now(); await bild('guide-3-pa-vag');
  await vanta(() => window.SPEL.kn().some(k => k.id === 'medlem-in'), 'medlem vid disken', 60000);
  const vant = (Date.now() - t3) / 1000; console.log(`medlem vid disken efter ${vant.toFixed(1)} s`); if(vant > 5) fel.push(`guiden väntade ${vant.toFixed(1)} s på första medlemmen (högst 5)`);
  await bild('guide-3-medlem');
  await tryck(/^medlem-in$/); await steg(4); await bild('guide-4-lopband');
  await tryck(/^sak-lopband-trasig$/); await bild('guide-4b-laga');
  await tryck(/^laga$/); await steg(5); await bild('guide-5-mal');
  await tryck(/^mal$/); await vanta(() => window.SPEL.S().guide.klar, 'guiden klar'); await bild('guide-klar');
  console.log('efter guiden', JSON.stringify(await S()));
  const stang = async () => { const ids = (await kn()).map(k => k.id); if(ids.includes('notisJa')) await tryck(/^notisJa$/); if(ids.includes('belonOk')) await tryck(/^belonOk$/); else if(ids.includes('stang')) await tryck(/^stang$/); else if(ids.includes('offHamta')) await tryck(/^offHamta$/); else await p.evaluate(() => window.SPEL.stang()); };
  if((await S()).modal){ await bild('efter-guiden-modal'); await stang(); }
  await bild('spelet');
  // stjärnmedlemmar (s2) kommer bara i sin egen del av testet, så att deras tips inte står i vägen för de andra tipsen
  await p.evaluate(() => { window.SPEL.S().stjNasta = Date.now() + 864e5; window.SPEL.S().tips.hand = 1; window.SPEL.S().tips.lyft = 1; window.SPEL.S().tips.tema = 1; window.SPEL.S().tips.fore = 1; });   // stjärnmedlemmar (s2) och veckans tips (s5) bara i sina egna block

  // ---- alla skärmar ----
  await p.evaluate(() => window.SPEL.ge(500000, 500));
  for(const [id, namn] of [['bygg', 'bygg'], ['personal', 'personal'], ['butik', 'butik'], ['mal', 'mal'], ['gava', 'gava'], ['meny', 'meny']]){
    if(await tryck(new RegExp('^' + id + '$'))){ await bild(namn); await stang(); }
  }
  // Bygg: flikarna har namn under ikonen och är minst 44 punkter höga; låsta saker visar hur många mål som är kvar (u7)
  { await tryck(/^bygg$/); const fl = (await kn()).filter(k => /^flik-/.test(k.id)); if(fl.length !== 6 || fl.some(k => k.h < 44)) fel.push('Bygg-flikarna: ' + fl.map(k => k.h).join(','));
    await tryck(/^flik-ytor$/); await bild('bygg-salar-last'); await tryck(/^flik-fritt$/); await bild('bygg-fritt'); await stang(); }
  for(const typ of ['gymstege', 'album', 'sprak', 'fler', 'kompisar']){ await p.evaluate((t) => window.SPEL.oppna(t), typ); await bild(typ); await stang(); }

  // ---- en spelare som kommit en bit: köp, ställ ut och spola ----
  const kop = async (id) => {
    if((await S()).modal) await stang();
    await tryck(/^bygg$/);
    for(let f = 0; f < 6; f++){ if((await kn()).some(k => k.id === 'kort-' + id)) break; const fl = (await kn()).filter(k => /^flik-/.test(k.id)); if(!fl[f]) break; await p.mouse.click(fl[f].x + fl[f].w / 2, fl[f].y + fl[f].h / 2); await p.waitForTimeout(200); }
    if(!(await tryck(new RegExp('^kort-' + id + '$')))){ await stang(); return false; }
    const ok = await tryck(/^placera-ok$/); if(!ok) return false;
    const s = await S(); if(s.place){ fel.push('kunde inte ställa ' + id); await tryck(/^placera-avbryt$/); return false; } return true;
  };
  // spelaren blippar in medlemmarna själv i början
  for(let i = 0; i < 14; i++){ await p.evaluate(() => window.SPEL.spola(8)); await p.waitForTimeout(80); const ids = (await kn()).map(k => k.id); if(ids.includes('notisJa')) await tryck(/^notisJa$/); if(ids.includes('belonOk')) await tryck(/^belonOk$/);
    const mi = (await kn()).find(k => k.id === 'medlem-in'); if(mi){ await p.mouse.click(mi.x + mi.w / 2, mi.y + mi.h / 2); await p.waitForTimeout(120); } }   // medlemmen kan hinna blippa in sig själv: inget fel
  console.log('efter blipp', JSON.stringify(await S()), 'mål', await p.evaluate(() => window.SPEL.S().mal));
  for(const id of ['vaxt', 'lopband', 'bank']) console.log('köp', id, await kop(id));
  if((await S()).modal) await stang();
  await tryck(/^personal$/); await bild('personal-niva1'); console.log('anställ rec', (await kn()).some(k => k.id === 'anst-rec') ? await tryck(/^anst-rec$/) : 'låst än'); await stang();
  for(let i = 0; i < 6; i++){ await p.evaluate(() => window.SPEL.spola(40)); if((await S()).modal) await stang(); } await bild('spolat-4min');
  const st = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); return { mynt: Math.floor(s.mynt), mal: s.mal, folk: R.folk.map(f => f.ts).join(','), betyg: R.betyg, ips: s.ips }; });
  console.log('läge', JSON.stringify(st));
  for(let i = 0; i < 15; i++){ await p.evaluate(() => window.SPEL.spola(40)); if((await S()).modal) await stang(); } await bild('spolat-14min');
  console.log('läge 14 min', JSON.stringify(await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); return { mynt: Math.floor(s.mynt), mal: s.mal, folk: R.folk.length, betyg: R.betyg, ips: s.ips, inTotal: s.inTotal }; })));

  // mynten som flyger till räknaren: högst 6 åt gången, och räknaren når rätt tal när de landat (a7)
  { const m = await p.evaluate(async () => { const R = window.SPEL.R(); window.SPEL.spola(20); const i = R.mynt.length; window.SPEL.fart(0); await new Promise(r => setTimeout(r, 1200)); window.SPEL.fart(1); return { i, efter: R.mynt.length, vis: Math.floor(R.visMynt), mynt: Math.floor(window.SPEL.S().mynt) }; });
    console.log('flygande mynt:', JSON.stringify(m)); if(m.i > 6) fel.push('för många mynt i luften: ' + m.i);
    if(m.efter === 0 && Math.abs(m.vis - m.mynt) > 1) fel.push('räknaren visar fel tal efter mynten: ' + JSON.stringify(m)); }

  // turbon syns: läget slås på och av i takt med S.turbo, och medlemmarna på väg in går fortare (a10)
  { const t = await p.evaluate(() => { const S = window.SPEL.S(), R = window.SPEL.R(), gammal = S.turbo; S.turbo = Date.now() + 6e4; window.SPEL.spola(0.05); const pa = R.turboPa;
      const f = window.SPEL.spawna(true); let fart = 0; if(f){ const y0 = f.y; window.SPEL.spola(0.2); fart = (y0 - f.y) / 0.2; R.folk = R.folk.filter(x => x !== f); }
      S.turbo = gammal; window.SPEL.spola(0.05); return { pa, av: R.turboPa, fart: +fart.toFixed(2) }; });
    console.log('turbo:', JSON.stringify(t)); if(!t.pa || t.av) fel.push('turboläget följer inte S.turbo: ' + JSON.stringify(t));
    if(t.fart && t.fart < 3) fel.push('medlemmarna springer inte in under turbo: ' + JSON.stringify(t)); }

  // butiken: ✕ ligger aldrig bakom en köpknapp, inte heller när listan är rullad (u5)
  { if((await S()).modal) await stang();
    await p.evaluate(() => window.SPEL.oppna('butik')); await p.waitForTimeout(150);
    const max = await p.evaluate(() => window.SPEL.R().scrollMax); let fela = 0, provat = 0, kritisk = null;
    for(let v = 0; v <= max; v += 6){
      await p.evaluate((v) => { window.SPEL.R().scroll = v; }, v); await p.waitForTimeout(40);
      const lista = await kn(), x = lista.find(k => k.id === 'stang'); if(!x) { fela++; continue; }
      const cx = x.x + x.w / 2, cy = x.y + x.h / 2, overst = [...lista].reverse().find(k => cx >= k.x && cy >= k.y && cx < k.x + k.w && cy < k.y + k.h);
      const dold = lista.find(k => /^kop-|^turbo$|^myntpaket$/.test(k.id) && k.y <= x.y + x.h + 2 && k.x < x.x + x.w && k.x + k.w > x.x);   // en knapp halvt uppe under ✕
      if(overst.id !== 'stang') fela++; if(dold && !kritisk) kritisk = v;
      const ep = await p.evaluate(([cx, cy]) => document.elementFromPoint(cx, cy)?.id, [cx, cy]); if(ep !== 'spel') fela++;
      provat++; }
    // tryck på ✕ där en knapp ligger under: rutan stängs och inget köp startar
    const fore = await p.evaluate(() => JSON.stringify([window.SPEL.S().kop, window.SPEL.S().dia]));
    await p.evaluate((v) => { window.SPEL.R().scroll = v; }, kritisk ?? Math.round(max / 2)); await p.waitForTimeout(60); await bild('butik-rullad');
    await tryck(/^stang$/, 600); const efter = await p.evaluate(() => JSON.stringify([window.SPEL.S().kop, window.SPEL.S().dia]));
    console.log(`butikens ✕: ${provat} lägen, ${fela} fel, knapp under ✕ vid rullning ${kritisk ?? 'aldrig'}, efter tryck: ${(await S()).modal || 'stängd'}`);
    if(fela) fel.push(`✕ låg bakom något i ${fela} rullningslägen`);
    if((await S()).modal === 'butik' || fore !== efter) fel.push('trycket på ✕ stängde inte butiken eller startade ett köp');
    await p.evaluate(() => window.SPEL.oppna('butik')); await bild('butik-topp'); await stang(); }

  // erbjudandet: hela namnet och nedräkningen, i butiken och på knappen (u6)
  { if((await S()).modal) await stang();
    await p.evaluate(() => { window.SPEL.S().startpaket.visad = Date.now() - 60e3; window.SPEL.S().turbo = 0; }); await p.waitForTimeout(150); await bild('erbjudande-knapp');
    const k = (await kn()).find(k => k.id === 'startpaketHud'); console.log('erbjudandeknappen:', k ? `${k.w}×${k.h}` : 'saknas');
    if(!k || k.w < 200) fel.push('erbjudandeknappen saknas eller är för smal');
    await tryck(/^startpaketHud$/); await bild('erbjudande-butik');
    if(!(await kn()).some(k => k.id === 'kop-startpaket')) fel.push('erbjudandet syns inte i butiken');
    await stang(); await p.evaluate(() => { window.SPEL.S().startpaket.visad = 1; }); }

  // maskinrutan: vad uppgraderingen ger, en fråga innan något säljs (u4)
  { if((await S()).modal) await stang();
    const fore = (await S()).saker; await p.evaluate(() => window.SPEL.R().cam && window.SPEL.centrera()); await p.waitForTimeout(200); await bild('pil-uppgradera');
    await p.evaluate(() => { const s = window.SPEL.S().saker.find(s => s.id === 'bank'); window.SPEL.oppna('sak', { s }); }); await bild('sak-maskin');
    const kn1 = await kn(), x = kn1.find(k => k.id === 'stang'), u = kn1.find(k => k.id === 'uppg');
    if(!x || !u) fel.push('maskinrutan saknar ✕ eller Uppgradera'); else if(x.y + x.h > u.y && x.x < u.x + u.w && x.y < u.y + u.h) fel.push('✕ ligger över Uppgradera');
    await tryck(/^salj$/); await bild('sak-salj-fraga');
    if(!(await kn()).some(k => k.id === 'saljJa')) fel.push('ingen fråga innan försäljning');
    if((await S()).saker !== fore) fel.push('maskinen såldes utan fråga');
    await tryck(/^saljNej$/); if((await S()).saker !== fore) fel.push('Nej sålde ändå');
    await tryck(/^salj$/); await tryck(/^saljJa$/); await bild('sak-sald');
    if((await S()).saker !== fore - 1) fel.push('Ja, sälj sålde inte'); console.log('sälj med fråga:', fore, '→', (await S()).saker); }

  // ett mål som blir klart under placeringen: belöningen väntar tills saken står (u3)
  { if((await S()).modal) await stang();
    await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(), pl = window.SPEL.forstaPlats('vaxt'); s.mynt += 1000; R.place = { id: 'vaxt', x: pl.x, y: pl.y }; s.mal = 1; s.inTotal = 999; });
    await p.evaluate(() => window.SPEL.spola(3)); await bild('placering-mal-klart');
    const under = await S(); if(under.modal) fel.push('belöningsrutan öppnades mitt i placeringen: ' + under.modal);
    await tryck(/^placera-ok$/); await p.evaluate(() => window.SPEL.spola(2)); const efter = await S();
    console.log('mål under placering:', under.modal || 'väntar ✓', '→ efter:', efter.modal);
    if(efter.modal !== 'belon') fel.push('belöningen kom inte efter placeringen: ' + efter.modal);
    await bild('placering-belon'); await stang(); }

  // tipsen: en lapp första gången något händer, som försvinner när spelaren trycker på det den pekar på (m5, m6, m9)
  const tips = () => p.evaluate(() => window.SPEL.tips());
  { if((await S()).modal) await stang();
    await p.evaluate(() => { const s = window.SPEL.S(); delete s.tips.niva; s.mal = 5; window.SPEL.oppna('belon', { titel: 'Nivå 1!', text: '', ny: true, upp: ['cykel', 'hantel'] }); });
    await p.waitForTimeout(150); await tryck(/^belonOk$/); await p.waitForTimeout(1000); if((await S()).modal) await stang();
    const t = await tips(); await bild('tips-niva'); console.log('tips nivå:', t && t.text);
    if(!t || t.id !== 'niva') fel.push('ingen lapp om gymnivån'); else { await tryck(/^mal$/); if((await S()).modal !== 'mal') fel.push('tipsets mål öppnade inte Mål'); if(await tips()) fel.push('nivålappen försvann inte'); await stang(); } }

  // första gången någon väntar: namnet, vad bubblan betyder och pil mot Bygg; Bygg öppnar rätt flik (m6)
  { if((await S()).modal) await stang();
    await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); delete s.tips.vantar; R.tips = null; R.folk = R.folk.filter(x => x.ts !== 'vantar'); const f = window.SPEL.spawna(); f.vag = []; f.x = 6.5; f.y = 7.5; f.ts = 'vantar'; f.onskan = 'bank'; f.vant = 2; f.t = 0; f.m.n = 'Nora'; window.SPEL.fart(0); window.SPEL.tipsKoll(); });
    await p.waitForTimeout(150); const t = await tips(); await bild('tips-vantar'); console.log('tips väntar:', t && t.text);
    if(!t || t.id !== 'vantar' || !/Nora/.test(t.text)) fel.push('ingen lapp när Nora väntar: ' + JSON.stringify(t));
    else { await tryck(/^bygg$/); const fl = await p.evaluate(() => window.SPEL.R().flik); if((await S()).modal !== 'bygg' || fl !== 'vikter') fel.push(`Bygg från tipset: ${(await S()).modal} / flik ${fl}`); if(await tips()) fel.push('väntelappen försvann inte'); await stang(); }
    await p.evaluate(() => window.SPEL.fart(1)); }

  // första pölen: lapp med pil, ett tryck på pölen torkar och tar bort lappen; Mål förklarar betyget (m9)
  { if((await S()).modal) await stang();
    await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); delete s.tips.pol; s.tips.vantar = 1; R.tips = null; s.pol.length = 0; s.pol.push({ x: 9, y: 9 }); window.SPEL.fart(0); window.SPEL.tipsKoll(); });
    await p.waitForTimeout(150); const t = await tips(); await bild('tips-pol'); console.log('tips pöl:', t && t.text);
    if(!t || t.id !== 'pol') fel.push('ingen lapp vid första pölen'); else { await tryck(/^pol$/); if(await tips()) fel.push('pöllappen försvann inte'); if(await p.evaluate(() => window.SPEL.S().pol.some(q => q.x === 9 && q.y === 9))) fel.push('pölen torkades inte: ' + JSON.stringify(await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(), k = R.kn.find(k => k.id === 'pol'); return { pol: s.pol, fart: R.fart, kn: k && R.kn.filter(q => q.x < k.x + k.w && q.x + q.w > k.x && q.y < k.y + k.h && q.y + q.h > k.y).map(q => q.id), modal: R.modal && R.modal.typ }; }))); }
    await p.evaluate(() => window.SPEL.fart(1)); await tryck(/^mal$/); await bild('mal-betyg'); await stang(); }

  // målet «Uppgradera en maskin»: pilen pekar på den billigaste även innan mynten räcker (m10)
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(); const f = { mal: s.mal, mynt: s.mynt }; s.mal = 3; s.mynt = 0; s.saker.forEach(x => { if(x.n > 1) x.n = 1; }); window.SPEL.centrera(); return f; });
    await p.waitForTimeout(200); await bild('pil-uppg-utan-mynt');
    const pilar = await p.evaluate(() => window.SPEL.R().pilar); console.log('uppgraderingspilar utan mynt:', pilar);
    if(!pilar) fel.push('ingen pil över en maskin när målet är att uppgradera och mynten inte räcker');
    await p.evaluate((f) => { const s = window.SPEL.S(); s.mal = f.mal; s.mynt = f.mynt; }, fore); }

  // dagens utmaning i toppen: vad den gäller («4/8 Bänkpress») och en bock när den är klar (m12)
  { if((await S()).modal) await stang();
    await p.evaluate(() => { const s = window.SPEL.S(); s.utm = { dag: s.utm.dag, typ: 'bank', n: 8, har: 4, klar: false, tagen: false }; });
    await p.waitForTimeout(150); await bild('utmaning-4av8');
    await p.evaluate(() => { const u = window.SPEL.S().utm; u.har = 8; }); await p.waitForTimeout(1300); await bild('utmaning-klar');
    if(!(await p.evaluate(() => window.SPEL.S().utm.klar))) fel.push('utmaningen blev inte klar'); }

  // medan du var borta: ×2 med hela orden och Guldkortet med det riktiga beloppet efter 2 timmar (u9)
  { if((await S()).modal) await stang();
    const ruta = (sek) => p.evaluate((sek) => { const s = window.SPEL.S(); s.ips = 3; delete s.kop.guldkort; delete s.kop.vip; delete s.guldDag; s.startpaket = { visad: 1 }; window.SPEL.R().erbj = null;   // högst ett erbjudande per pass
      const M = window.SPEL.offline(sek); return M && { mynt: M.mynt, guld: M.guld, tak: M.tak }; }, sek);
    const kort = await ruta(3600); await p.waitForTimeout(100); const k1 = (await kn()).map(k => k.id); await bild('offline-1tim');
    if(!kort || kort.guld || k1.includes('offGuld')) fel.push('Guldkortet visades efter 1 timme: ' + JSON.stringify(kort));
    await tryck(/^offHamta$/);
    const lang = await ruta(3 * 3600); await p.waitForTimeout(100); await bild('offline-3tim'); const k3 = await kn();
    console.log('borta 3 tim:', JSON.stringify(lang));
    if(!lang || lang.guld !== 3 * 2 * 60 * 7   /* 3 timmar borta = 7 minuters intäkt, data.js BORTA */) fel.push('fel Guldkort-belopp efter 3 timmar: ' + JSON.stringify(lang));
    for(const id of ['offGuld', 'offDubbel', 'offHamta']) if(!k3.some(k => k.id === id)) fel.push('borta-rutan saknar ' + id);
    const a = k3.find(k => k.id === 'offGuld'), b = k3.find(k => k.id === 'offDubbel'), c = k3.find(k => k.id === 'offHamta');
    if(a && b && c && (a.y + a.h > b.y || b.y + b.h > c.y)) fel.push('knapparna i borta-rutan ligger över varandra');
    await tryck(/^offHamta$/); }

  // stora gym: zoom med två fingrar, skylten under toppen, tryck som fungerar i zoom och en utspridd kö (u8)
  { if((await S()).modal) await stang();
    const zoom = () => p.evaluate(() => window.SPEL.R().zoom);
    await p.evaluate(() => { const s = window.SPEL.S(); s.lokal = 7; window.SPEL.zoom(null); }); await p.waitForTimeout(200); await bild('storgym');
    const z0 = await zoom(), steg = await p.evaluate(() => window.SPEL.zoomSteg());
    const skylt = await p.evaluate(() => { const R = window.SPEL.R(); return (4 * 32 - 74 - R.cam.y) * R.zoom; }), hud = await p.evaluate(() => { const g = window.SPEL.kn().find(k => k.id === 'gymstege'); return g.y + g.h; });
    console.log(`stort gym: zoom ${z0} (steg ${steg.join(' ')}), skylten börjar ${Math.round(skylt)}, toppen slutar ${hud}`);
    if(z0 >= 1) fel.push('stora gymmet ryms inte: zoom ' + z0); if(skylt < hud) fel.push(`skylten ligger under toppen (${skylt} < ${hud})`);
    const cdp = await p.context().newCDPSession(p), tp = (pts) => pts.map(([x, y], i) => ({ x, y, id: i }));
    const nyp = async (fran, till) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp([[195 - fran, 470], [195 + fran, 470]]) });
      for(let i = 1; i <= 10; i++){ const d = fran + (till - fran) * i / 10; await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp([[195 - d, 470], [195 + d, 470]]) }); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(150); };
    await nyp(40, 120); const z1 = await zoom(); await bild('storgym-inzoomat');
    await nyp(120, 20); const z2 = await zoom(); await bild('storgym-utzoomat');
    console.log(`nyp: ${z0} → ${z1} → ${z2}, modal efter nyp: ${(await S()).modal || 'ingen'}`);
    if(!(z1 > z0) || !(z2 < z1)) fel.push(`nypet zoomade inte: ${z0} → ${z1} → ${z2}`);
    if(z2 < steg[0] || z1 > steg[steg.length - 1]) fel.push('zoomen gick utanför gränserna');
    if((await S()).modal) fel.push('nypet räknades som ett tryck: ' + (await S()).modal);
    // knapparna och golvet tar emot tryck i zoomen
    await tryck(/^zoomIn$/); const z3 = await zoom(); if(!(z3 > z2)) fel.push('+ zoomade inte in'); await tryck(/^zoomUt$/); if(await zoom() !== z2) fel.push('− zoomade inte ut');
    // kameran får inte glida under trycket: a5 glider dit första gången någon blir stark, och det gjorde det här testet flakigt
    await p.evaluate(() => { window.SPEL.S().tips.starkKam = 1; window.SPEL.R().glid = null; }); await p.waitForTimeout(50);
    const kb = (await kn()).find(k => /^sak-(?!reception)/.test(k.id) && k.y + k.h / 2 > hud + 10 && k.y + k.h / 2 < 844 - 160);
    if(!kb) fel.push('ingen maskin syns i zoomen'); else { await p.mouse.click(kb.x + kb.w / 2, kb.y + kb.h / 2); await p.waitForTimeout(200);
      let m = await p.evaluate(() => { const M = window.SPEL.R().modal; return M && M.typ === 'sak' ? 'sak-' + M.s.id : M && M.typ; });
      // under hög last (simuleringar i bakgrunden) kan ett tryck ibland tas som ett drag: ett nytt försök, och det loggas
      if(!m){ const k2 = (await kn()).find(k => k.id === kb.id); if(k2){ await p.mouse.click(k2.x + k2.w / 2, k2.y + k2.h / 2); await p.waitForTimeout(300); m = await p.evaluate(() => { const M = window.SPEL.R().modal; return M && M.typ === 'sak' ? 'sak-' + M.s.id : M && M.typ; }); console.log('tryck i zoomen: nytt försök behövdes'); } }
      console.log('tryck i zoomen på', kb.id, '→', m);
      if(m !== kb.id.replace('-trasig', '')) fel.push(`trycket på ${kb.id} i zoomen öppnade ${m}; ytorna där: ${JSON.stringify(await p.evaluate(([x, y]) => window.SPEL.kn().filter(k => x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h).map(k => k.id), [kb.x + kb.w / 2, kb.y + kb.h / 2]))}`); await stang(); }
    await tryck(/^bygg$/); if((await S()).modal !== 'bygg') fel.push('Bygg öppnades inte i zoomen'); await stang();
    // kön: sju medlemmar framför disken står utspridda
    await p.evaluate(() => { const s = window.SPEL.S(), rec = s.saker.find(x => x.id === 'reception'); window.SPEL.R().folk.length = 0;
      for(let i = 0; i < 7; i++){ const f = window.SPEL.spawna(); f.ts = 'ko'; f.t = 0; f.vag = []; f.x = rec.x + 1.5; f.y = rec.y + 2.5; }
      window.SPEL.zoom(1); window.SPEL.kamera((rec.x + 1.5) * 32 - 195, (rec.y + 2) * 32 - 422); window.SPEL.spola(3); window.SPEL.fart(0); });
    const kort = await p.evaluate(() => { const ko = window.SPEL.R().folk.filter(f => f.ts === 'ko');const ts = window.SPEL.R().folk.map(f => f.ts).join(","), rp = window.SPEL.R().pers.map(x => x.roll + ":" + x.ts).join(","); let m = 9; for(let i = 0; i < ko.length; i++) for(let j = i + 1; j < ko.length; j++) m = Math.min(m, Math.hypot(ko[i].x - ko[j].x, ko[i].y - ko[j].y)); return { n: ko.length, m, ts, rp }; });
    await bild('ko'); await p.evaluate(() => window.SPEL.fart(1)); console.log(`kön: ${kort.n} i kö, närmast ${kort.m.toFixed(2)} rutor`, kort.n < 7 ? kort.ts + " | " + kort.rp : ""); if(kort.n >= 2 && kort.m < 0.95) fel.push('kön står för tätt: ' + kort.m.toFixed(2)); }

  // skylten för nästa gym följer zoomen och ligger aldrig på golvet: gym 1 → 2, 4 → 5 och 8 → 9, i alla zoomnivåer (fix)
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => window.SPEL.S().lokal); let provat = 0;
    for(const lokal of [0, 3, 7]){
      const steg = await p.evaluate((l) => { window.SPEL.S().lokal = l; window.SPEL.zoom(null); return window.SPEL.zoomSteg(); }, lokal);
      for(const z of [null, ...steg]){
        const r = await p.evaluate(async (z) => { if(z != null) window.SPEL.zoom(z); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const R = window.SPEL.R(); return { s: R.skyltNasta, g: window.SPEL.gymRuta(), z: R.zoom }; }, z);
        if(z == null && lokal !== 0) await bild('nasta-gym-' + (lokal + 1));
        if(!r.s){ fel.push(`ingen skylt för nästa gym (gym ${lokal + 1}, zoom ${r.z})`); continue; }
        provat++;
        const over = r.s.x < r.g.x1 && r.s.x + r.s.w > r.g.x0 && r.s.y < r.g.y1 && r.s.y + r.s.h > r.g.y0;
        if(over) fel.push(`skylten för nästa gym ligger på gymmet (gym ${lokal + 1}, zoom ${r.z}): ${JSON.stringify(r)}`);
      }
    }
    console.log(`skylten för nästa gym: ${provat} lägen provade`);
    await p.evaluate((l) => { window.SPEL.S().lokal = l; window.SPEL.zoom(null); }, fore); }

  // bygga ut med rörelse: väggen faller, golvet läggs ut och rutan kommer först efteråt (a3)
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), f = { lokal: s.lokal, mal: s.mal }; s.lokal = 0; s.mal = 6; s.mynt += 5000; window.SPEL.zoom(null); window.SPEL.oppna('gymstege'); return f; });
    await p.waitForTimeout(150); await tryck(/^byggut$/, 0);
    const under = await p.evaluate(() => { const R = window.SPEL.R(); return { bu: !!R.bu, modal: R.modal && R.modal.typ, lokal: window.SPEL.S().lokal }; });
    await p.evaluate(() => window.SPEL.fart(0)); await p.evaluate(() => window.SPEL.spola(0.75)); await bild('byggut-under');
    await p.evaluate(() => window.SPEL.spola(2)); const efter = await S();
    console.log('bygga ut:', JSON.stringify(under), '→', efter.modal);
    if(!under.bu || under.modal || under.lokal !== 1) fel.push('utbyggnaden började inte med rörelsen: ' + JSON.stringify(under));
    if(efter.modal !== 'belon') fel.push('rutan kom inte efter utbyggnaden: ' + efter.modal);
    await p.evaluate(() => window.SPEL.fart(1)); await stang();
    await p.evaluate((f) => { const s = window.SPEL.S(); s.lokal = f.lokal; s.mal = f.mal; window.SPEL.zoom(null); }, fore); }

  // den som blir starkare får ring och strålar, och kameran glider dit första gången (a5)
  { if((await S()).modal) await stang();
    const r = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); delete s.tips.starkKam; R.glid = null;
      let f = R.folk.find(f => f.ts === 'tranar'); if(!f) return null; f.m.xp = 5; f.ptBonus = false; f.t = 0.01; window.SPEL.spola(0.2);
      return { stark: f.stark, kam: !!R.glid, flagga: s.tips.starkKam }; });
    console.log('stark:', JSON.stringify(r));
    if(r && (r.stark == null || !r.kam || !r.flagga)) fel.push('ingen ring eller kamera när någon blev starkare: ' + JSON.stringify(r));
    await p.evaluate(() => window.SPEL.spola(1)); }

  // en sal utan lärare: skylten «Stängd – Anställ en yogalärare», och ett tryck öppnar Personal vid yogaläraren (m16)
  { if((await S()).modal) await stang();
    const plats = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); s.personal.yoga = 0; R.pers = R.pers.filter(x => x.roll !== 'yoga'); const pl = window.SPEL.forstaPlats('yoga'); if(!pl) return null;
      s.saker.push({ u: s.nid++, id: 'yoga', x: pl.x, y: pl.y, n: 1 }); window.SPEL.zoom(1); window.SPEL.kamera((pl.x + 1.5) * 32 - 195, (pl.y + 1.5) * 32 - 422); return pl; });
    await p.waitForTimeout(200); await bild('sal-stangd');
    const sk = (await kn()).find(k => k.id === 'salStangd-yoga'); console.log('stängd sal:', plats && `${plats.x},${plats.y}`, sk ? `skylt ${sk.w}×${sk.h}` : 'ingen skylt');
    if(!sk) fel.push('ingen skylt på yogasalen utan lärare');
    else { await p.mouse.click(sk.x + sk.w / 2, sk.y + sk.h / 2); await p.waitForTimeout(250); await bild('sal-stangd-personal');
      const m = await p.evaluate(() => ({ typ: window.SPEL.R().modal && window.SPEL.R().modal.typ, scroll: window.SPEL.R().scroll }));
      if(m.typ !== 'personal' || !(m.scroll > 0)) fel.push('skylten öppnade inte Personal vid yogaläraren: ' + JSON.stringify(m));
      if(!(await kn()).some(k => k.id === 'anst-yoga' || /yoga/.test(k.id))) console.log('(yogaläraren är låst på den här nivån)'); await stang(); } }

  // mätningen: butiken en gång per väg in med plats, och turbo, myntpåse, x2 borta och gåvan (p2)
  { if((await S()).modal) await stang();
    const hh = () => p.evaluate(() => window.__h.splice(0)); await hh();
    for(const [id, pl] of [['butik', 'knapp'], ['myntHud', 'mynt'], ['diaHud', 'diamanter']]){
      await tryck(new RegExp('^' + id + '$')); const e = (await hh()).filter(x => x.n === 'butik_oppnad');
      if(e.length !== 1 || e[0].plats !== pl) fel.push(`butik_oppnad från ${id}: ${JSON.stringify(e)}`); await stang(); }
    await p.evaluate(() => { window.SPEL.S().dia += 100; window.SPEL.oppna('butik', { plats: 'test' }); }); await hh();
    for(const id of ['turbo', 'myntpaket']){ let k = null;
      for(let v = 0; v < 4000 && !k; v += 120){ await p.evaluate((v) => { window.SPEL.R().scroll = Math.min(v, window.SPEL.R().scrollMax); }, v); await p.waitForTimeout(40); k = (await kn()).find(k => k.id === id); }
      if(k) await tryck(new RegExp('^' + id + '$')); }
    await stang();
    await p.evaluate(() => window.SPEL.offline(3 * 3600)); await p.waitForTimeout(100); await tryck(/^offDubbel$/);
    await p.evaluate(() => { window.SPEL.S().dag.tagen = false; window.SPEL.oppna('gava'); }); await p.waitForTimeout(100); await tryck(/^hamtaGava$/); await stang();
    await p.evaluate(() => { window.SPEL.S().dia = 0; window.SPEL.oppna('offline', { mynt: 10 }); }); await p.waitForTimeout(100); await tryck(/^offDubbel$/); await stang();
    const e = await hh(), namn = e.map(x => x.n);
    console.log('mätningen:', JSON.stringify(e.map(x => x.n + (x.plats ? ':' + x.plats : ''))));
    for(const n of ['turbo', 'myntpase', 'offline_x2', 'gava_hamtad']) if(!namn.includes(n)) fel.push('ingen händelse ' + n);
    if(!e.some(x => x.n === 'butik_oppnad' && x.plats === 'dia_brist_offline_x2')) fel.push('för lite diamanter öppnade butiken utan plats'); }

  // Guldkortet vid väggen: en gång per gym, med gymmets namn och dagarna, och knappen öppnar butiken vid Guldkortet (p3)
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); const f = { lokal: s.lokal, mal: s.mal, mynt: s.mynt, ips: s.ips, kop: { ...s.kop }, turbo: s.turbo };
      R.toast = null; s.startpaket = { visad: 1 }; R.erbj = null; s.lokal = 7; s.mal = 39; s.mynt = 100000; s.ips = 130; s.kop = {}; s.turbo = 0; delete s.tips.vagg7; delete s.tips.vagg8; R.tips = null; window.SPEL.zoom(null); window.SPEL.tipsKoll(); return f; });
    await p.waitForTimeout(200); const t = await p.evaluate(() => window.SPEL.tips()); await bild('vagg-guldkort');
    console.log('väggen:', t && t.text);
    if(!t || t.id !== 'vagg7' || !/Sporthallen|Sports Hall|Sporthalle/.test(t.text) || !/\d/.test(t.text)) fel.push('ingen Guldkort-lapp vid väggen: ' + JSON.stringify(t));
    else { await p.evaluate(() => window.__h.splice(0)); await tryck(/^vaggGuld$/); await p.waitForTimeout(200); await bild('vagg-butik');
      const m = await p.evaluate(() => { const M = window.SPEL.R().modal; return M && { typ: M.typ, fokus: M.fokus }; }), e = await p.evaluate(() => window.__h.filter(x => x.n === 'butik_oppnad'));
      if(!m || m.typ !== 'butik' || m.fokus !== 'guldkort') fel.push('lappen öppnade inte butiken vid Guldkortet: ' + JSON.stringify(m));
      if(e.length !== 1 || e[0].plats !== 'vagg') fel.push('butik_oppnad från väggen: ' + JSON.stringify(e));
      if(!(await kn()).some(k => k.id === 'kop-guldkort')) fel.push('Guldkortet syns inte när butiken öppnas från väggen');
      await stang(); }
    const igen = await p.evaluate(() => { window.SPEL.R().tips = null; window.SPEL.tipsKoll(); return window.SPEL.tips(); });
    if(igen && igen.id === 'vagg7') fel.push('Guldkort-lappen kom igen i samma gym');
    const med = await p.evaluate(() => { const s = window.SPEL.S(); s.lokal = 8; s.mal = 42; s.kop.guldkort = true; window.SPEL.R().tips = null; window.SPEL.tipsKoll(); const a = window.SPEL.tips(); s.kop = {}; window.SPEL.R().erbj = null; window.SPEL.tipsKoll(); return [a, window.SPEL.tips()]; });
    if(med[0]) fel.push('Guldkort-lappen visades fast spelaren har Guldkortet: ' + JSON.stringify(med[0]));
    if(!med[1] || med[1].id !== 'vagg8') fel.push('ingen lapp vid nästa gym: ' + JSON.stringify(med[1]));
    await p.evaluate(() => { window.SPEL.S().mynt = 2e7; }); await p.waitForTimeout(200);
    if(await p.evaluate(() => window.SPEL.tips())) fel.push('Guldkort-lappen stod kvar fast mynten räcker');
    await p.evaluate((f) => { const s = window.SPEL.S(); Object.assign(s, f); window.SPEL.R().tips = null; window.SPEL.zoom(null); }, fore); }

  // belöningsrutan för en ny nivå: «Dubbla allt med Guldkortet», bara utan Guldkortet och bara vid ny nivå (p5)
  { if((await S()).modal) await stang();
    const kop0 = await p.evaluate(() => { const s = window.SPEL.S(), k = { ...s.kop }; s.kop = {}; window.SPEL.R().toast = null; return k; });
    const belon = (ny) => p.evaluate((ny) => { window.SPEL.oppna('belon', { titel: 'Nivå 9!', text: 'Bygg en bastu', mynt: 20000, dia: 30, upp: ny ? ['bastu', 'spin'] : [], ny, guld: ny }); }, ny);
    await belon(true); await p.waitForTimeout(500); await bild('niva-guldkort');
    const k = await kn(), gk = k.find(x => x.id === 'belonGuld'), ok = k.find(x => x.id === 'belonOk');
    if(!gk) fel.push('ingen Guldkort-rad i rutan för ny nivå'); else if(ok && gk.y + gk.h > ok.y) fel.push('Guldkort-raden ligger över Härligt!');
    if(gk){ await p.evaluate(() => window.__h.splice(0)); await tryck(/^belonGuld$/); const m = await p.evaluate(() => { const M = window.SPEL.R().modal; return M && M.typ + ':' + M.fokus; }), e = await p.evaluate(() => window.__h.filter(x => x.n === 'butik_oppnad'));
      if(m !== 'butik:guldkort' || e.length !== 1 || e[0].plats !== 'niva') fel.push('Guldkort-raden öppnade inte butiken vid Guldkortet: ' + m + ' ' + JSON.stringify(e)); await stang(); }
    await belon(false); await p.waitForTimeout(100); if((await kn()).some(x => x.id === 'belonGuld')) fel.push('Guldkort-raden syns efter ett vanligt mål'); await stang();
    await p.evaluate(() => { window.SPEL.S().kop.guldkort = true; }); await belon(true); await p.waitForTimeout(100); if((await kn()).some(x => x.id === 'belonGuld')) fel.push('Guldkort-raden syns fast spelaren har Guldkortet'); await stang();
    await p.evaluate((k) => { window.SPEL.S().kop = k; }, kop0); }

  // myntpåsen ger 20 minuters intäkt, högst 3 om dagen, och vid väggen går resten att betala med diamanter (p4)
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(); const f = { lokal: s.lokal, mal: s.mal, mynt: s.mynt, ips: s.ips, dia: s.dia, turbo: s.turbo, kop: { ...s.kop } }; s.ips = 100; s.dia = 500; s.turbo = 0; s.kop = {}; delete s.pase; window.SPEL.oppna('butik'); window.__h.splice(0); return f; });
    let k = null; for(let v = 0; v < 4000 && !k; v += 120){ await p.evaluate((v) => { window.SPEL.R().scroll = Math.min(v, window.SPEL.R().scrollMax); }, v); await p.waitForTimeout(40); k = (await kn()).find(k => k.id === 'myntpaket'); }
    for(let i = 0; i < 2; i++) await tryck(/^myntpaket$/, 120);
    await bild('myntpase-slut');
    const e = await p.evaluate(() => window.__h.filter(x => x.n === 'myntpase')), dia = await p.evaluate(() => window.SPEL.S().dia);
    console.log('myntpåsar:', e.map(x => x.mynt).join(', '), '· diamanter kvar', dia);
    if(e.length !== 1 || dia !== 500 - 25) fel.push(`myntpåsen: ${e.length} köp och ${dia} diamanter kvar (ska vara 1 och 475)`);
    if(!e[0] || e[0].mynt !== 100 * 1200) fel.push('myntpåsen gav inte 20 minuters intäkt: ' + JSON.stringify(e[0]));
    await stang();
    // väggen: 85 % av Sporthallen i mynt, resten med diamanter
    const v = await p.evaluate(() => { const s = window.SPEL.S(); s.lokal = 7; s.mal = 39; s.ips = 130; s.mynt = 527000; s.dia = 500; window.SPEL.zoom(null); window.SPEL.oppna('gymstege'); window.__h.splice(0); return true; });
    let b2 = null; for(let y = 0; y < 2000 && !b2; y += 100){ await p.evaluate((y) => { window.SPEL.R().scroll = Math.min(y, window.SPEL.R().scrollMax); }, y); await p.waitForTimeout(40); b2 = (await kn()).find(k => k.id === 'byggutDia'); }
    await bild('vagg-diamanter');
    if(!b2) fel.push('ingen diamantknapp vid väggen med 85 % av priset');
    else { await tryck(/^byggutDia$/, 0); const r = await p.evaluate(() => { window.SPEL.spola(2.5); const s = window.SPEL.S(); return { lokal: s.lokal, dia: s.dia, mynt: s.mynt, e: window.__h.filter(x => x.n === 'vagg_dia') }; });
      console.log('väggen med diamanter:', JSON.stringify(r));
      if(r.lokal !== 8 || r.dia !== 500 - 12 || r.mynt > 1000 || r.e.length !== 1) fel.push('resten med diamanter: ' + JSON.stringify(r)); await stang(); }
    const lag = await p.evaluate(() => { const s = window.SPEL.S(); s.lokal = 7; s.mynt = 465000; window.SPEL.oppna('gymstege'); return true; });
    await p.waitForTimeout(100); for(let y = 0; y < 2000; y += 200){ await p.evaluate((y) => { window.SPEL.R().scroll = Math.min(y, window.SPEL.R().scrollMax); }, y); await p.waitForTimeout(30); if((await kn()).some(k => k.id === 'byggutDia')){ fel.push('diamantknappen syns fast mynten bara räcker till 75 %'); break; } }
    await stang();
    await p.evaluate((f) => { const s = window.SPEL.S(); Object.assign(s, f); window.SPEL.zoom(null); }, fore); }

  // mittspelet (s1): klätterväggen, isbaden och boxningsringen står i gymmet och används, och målen efter gamla fabriken
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); const f = { lokal: s.lokal, mal: s.mal, saker: JSON.parse(JSON.stringify(s.saker)), nid: s.nid };
      s.lokal = 9; s.mal = 50; R.folk.length = 0; R.tips = null; R.toast = null;
      s.saker = s.saker.filter(x => x.id === 'reception'); window.SPEL.nyttGolv();
      const ut = []; for(const id of ['klatter', 'isbad', 'boxring']){ const pl = window.SPEL.forstaPlats(id); if(!pl){ ut.push(id + ': ingen plats'); continue; } s.saker.push({ u: s.nid++, id, x: pl.x, y: pl.y, n: id === 'isbad' ? 2 : id === 'boxring' ? 3 : 1 }); window.SPEL.nyttGolv(); ut.push(id + '@' + pl.x + ',' + pl.y); }
      window.SPEL.zoom(1); window.SPEL.fart(1); return { f, ut }; });
    console.log('nya maskiner:', fore.ut.join(' '));
    if(fore.ut.some(x => /ingen plats/.test(x))) fel.push('de nya maskinerna fick inte plats: ' + fore.ut.join(' '));
    // medlemmar som vill använda dem
    let anv = {};
    for(let i = 0; i < 40 && Object.keys(anv).length < 3; i++){
      anv = await p.evaluate(() => { const R = window.SPEL.R(); if(R.folk.length < 10) window.SPEL.spawna(true); window.SPEL.spola(1); const a = {}; for(const f of R.folk) if(f.ts === 'tranar' && f.sak && ['klatter', 'isbad', 'boxring'].includes(f.sak.id)) a[f.sak.id] = (a[f.sak.id] || 0) + 1; return a; }); }
    console.log('tränar på de nya:', JSON.stringify(anv));
    if(Object.keys(anv).length < 3) fel.push('ingen tränade på någon av de nya maskinerna: ' + JSON.stringify(anv));
    const mitt = await p.evaluate(() => { const s = window.SPEL.S(), b = s.saker.find(x => x.id === 'boxring'), k = s.saker.find(x => x.id === 'klatter'); const xs = [b, k].filter(Boolean); const cx = xs.reduce((a, x) => a + x.x, 0) / xs.length, cy = xs.reduce((a, x) => a + x.y, 0) / xs.length; window.SPEL.kamera((cx + 1.5) * 32 - 195, (cy + 1) * 32 - 422); return [cx, cy]; });
    await p.evaluate(() => { const R = window.SPEL.R(); R.modal = null; R.tips = null; R.toast = null; window.SPEL.fart(0); }); await bild('nya-maskiner'); await p.evaluate(() => window.SPEL.fart(1));
    // uppgraderingsmål med id (mål 41 «Uppgradera yogasalen till Proffs»): en annan sak i Proffs räcker inte, yogasalen gör det
    const upp = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); R.modal = null; s.mal = 40; s.saker.find(x => x.id === 'klatter').n = 3; window.SPEL.spola(1.5); const a = s.mal;
      const pl = window.SPEL.forstaPlats('yoga'); if(pl) s.saker.push({ u: s.nid++, id: 'yoga', x: pl.x, y: pl.y, n: 3 }); window.SPEL.nyttGolv(); const m0 = R.modal && R.modal.typ; R.modal = null; R.place = null; R.bu = null; window.SPEL.spola(1.5); return [a, s.mal, !!pl, m0]; });
    console.log('uppgradera yogasalen:', JSON.stringify(upp));
    if(upp[0] !== 40 || (upp[2] && upp[1] !== 41)) fel.push('uppgraderingsmålet med id räknade fel: ' + JSON.stringify(upp));
    if((await S()).modal) await stang();
    await p.evaluate((f) => { const s = window.SPEL.S(), R = window.SPEL.R(); s.lokal = f.lokal; s.mal = f.mal; s.saker = f.saker; s.nid = f.nid; R.folk.length = 0; window.SPEL.nyttGolv(); window.SPEL.zoom(null); }, fore.f); }

  // stjärnmedlemmar (s2): en namngiven medlem med ett mål kommer in med en stjärna, tipset säger vad den vill, ett tryck på
  // medlemmen öppnar rutan, och när målet är nått kommer belöningen (10 diamanter) och ett guldkort i albumet
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); const f = { mal: s.mal, tips: JSON.stringify(s.tips), dia: s.dia };
      s.mal = Math.max(s.mal, 7); R.tips = null; R.modal = null; R.folk.length = 0; s.stj = null; s.stjNasta = 0; s.stjDag = { dag: '', n: 0 }; s.stjKort = []; delete s.tips.stj; window.SPEL.fart(1); window.SPEL.zoom(1);
      window.SPEL.spola(1.2); return { f, stj: s.stj && { n: s.stj.n, mal: s.stj.mal, krav: s.stj.krav } }; });
    console.log('stjärnmedlem:', JSON.stringify(fore.stj));
    if(!fore.stj) fel.push('ingen stjärnmedlem kom');
    else {
      let lage = null;
      for(let i = 0; i < 80 && !(lage && lage.tips === 'stj'); i++){ lage = await p.evaluate(() => { window.SPEL.spola(0.5); const R = window.SPEL.R(), s = window.SPEL.S();
        if(R.modal) R.modal = null; if(R.tips && R.tips.id !== 'stj') R.tips = null; const f = R.folk.find(f => f.m === s.stj); return { tips: R.tips && R.tips.id, ts: f && f.ts }; }); }
      console.log('stjärnmedlemmen:', JSON.stringify(lage));
      if(!lage || lage.tips !== 'stj') fel.push('tipset om stjärnmedlemmen kom inte: ' + JSON.stringify(lage));
      await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(), f = R.folk.find(f => f.m === s.stj); window.SPEL.fart(0); if(f) window.SPEL.kamera(f.x * 32 - 195, f.y * 32 - 380); });
      await p.waitForTimeout(150); await bild('stjarnmedlem-tips');
      const t = await p.evaluate(() => window.SPEL.tips()); console.log('tips stjärna:', t && t.text);
      if(!(await tryck(/^stjarnmedlem$/))) fel.push('stjärnmedlemmen gick inte att trycka på');
      const ruta = await p.evaluate(() => window.SPEL.R().modal && window.SPEL.R().modal.typ); await bild('stjarnmedlem-ruta');
      if(ruta !== 'stjarna') fel.push('trycket på stjärnmedlemmen öppnade ' + ruta);
      const tipsKvar = await p.evaluate(() => !!window.SPEL.R().tips); if(tipsKvar) fel.push('tipset om stjärnmedlemmen försvann inte vid trycket');
      await stang();
      // målet nås: ett pass kvar, sedan spola tills medlemmen är klar
      const d0 = await p.evaluate(() => { const s = window.SPEL.S(); s.stj.har = s.stj.krav - 1; window.SPEL.fart(1); return s.dia; });
      let klar = null;
      for(let i = 0; i < 480 && !klar; i++){ klar = await p.evaluate(() => { window.SPEL.R().stjTillbaka = 0; window.SPEL.spola(0.5); const s = window.SPEL.S(), R = window.SPEL.R();   // stjTillbaka räknas i riktig tid: medlemmen som gick hem kommer tillbaka direkt
        if(R.modal && !(R.modal.typ === 'belon' && R.modal.ik === 'stjarna')) R.modal = null; if(R.tips) R.tips = null;
        return R.modal && R.modal.typ === 'belon' && R.modal.ik === 'stjarna' ? { stj: !!s.stj, kort: s.stjKort.length, dia: s.dia, titel: R.modal.titel, text: R.modal.text } : null; }); }
      console.log('stjärnmedlem klar:', JSON.stringify(klar), 'diamanter före', d0);
      if(!klar) console.log('stjärnmedlemmen fastnade:', await p.evaluate(() => { const s = window.SPEL.S(), f = window.SPEL.R().folk.find(f => f.m === s.stj); return JSON.stringify({ stj: s.stj, ts: f && f.ts, sak: f && f.sak && f.sak.id, rec: s.personal.rec, ko: window.SPEL.R().folk.filter(f => f.ts === 'ko').length }); }));
      if(!klar || klar.stj || klar.kort !== 1 || klar.dia < d0 + 10) fel.push('stjärnmedlemmens mål: ' + JSON.stringify(klar));
      await p.evaluate(() => window.SPEL.fart(0)); await p.waitForTimeout(600); await bild('stjarnmedlem-klar'); await stang();
      await p.evaluate(() => window.SPEL.oppna('album')); await p.waitForTimeout(200); await bild('album-stjarnkort'); await stang();
    }
    await p.evaluate((f) => { const s = window.SPEL.S(), R = window.SPEL.R(); s.mal = f.mal; s.tips = JSON.parse(f.tips); s.stj = null; s.stjNasta = Date.now() + 3600e3; R.tips = null; R.modal = null; window.SPEL.fart(1); window.SPEL.zoom(null); }, fore.f); }

  // passen i salarna (s3): en full yogasal med lärare får knappen «Starta passet», tipset pekar på den, trycket ger ett pass
  // där alla i salen får dubbelt betalt, och sedan visar salen när nästa pass går
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); const f = { lokal: s.lokal, saker: JSON.parse(JSON.stringify(s.saker)), nid: s.nid, personal: JSON.parse(JSON.stringify(s.personal)), tips: JSON.stringify(s.tips), pol: s.pol.slice() };
      s.lokal = 6; R.folk.length = 0; R.pers.length = 0; R.tips = null; R.modal = null; s.pol.length = 0; delete s.tips.klass;
      s.saker = s.saker.filter(x => x.id === 'reception'); window.SPEL.nyttGolv();
      const pl = window.SPEL.forstaPlats('yoga'); s.saker.push({ u: s.nid++, id: 'yoga', x: pl.x, y: pl.y, n: 1 }); window.SPEL.nyttGolv();
      s.personal = { rec: 1, yoga: 1 }; window.SPEL.personal(); window.SPEL.zoom(1); window.SPEL.fart(1); return f; });
    let l = null;
    for(let i = 0; i < 120 && l !== 'redo'; i++) l = await p.evaluate(() => { const R = window.SPEL.R(), s = window.SPEL.S(); if(R.folk.length < 6) window.SPEL.spawna(true); window.SPEL.spola(0.5);
      if(R.modal) R.modal = null; if(R.tips && R.tips.id !== 'klass') R.tips = null; return window.SPEL.passLage(s.saker.find(x => x.id === 'yoga')); });
    if(l !== 'redo') fel.push('yogasalen blev aldrig redo för ett pass: ' + l);
    else {
      await p.evaluate(() => { const s = window.SPEL.S(), y = s.saker.find(x => x.id === 'yoga'); window.SPEL.spola(1.1); window.SPEL.fart(0); window.SPEL.kamera((y.x + 1.5) * 32 - 195, (y.y + 1.5) * 32 - 400); });
      await p.waitForTimeout(150); await bild('pass-redo');
      const t = await p.evaluate(() => window.SPEL.tips()); console.log('tips pass:', t && t.text);
      if(!t || t.id !== 'klass' || !/^pass-/.test(t.mal || '')) fel.push('tipset om passet: ' + JSON.stringify(t));
      const bas = await p.evaluate(() => { const s = window.SPEL.S(); return Math.round(20 * ((s.kop.guldkort || s.kop.vip) ? 2 : 1) * (s.turbo > Date.now() ? 2 : 1)); });
      if(!(await tryck(/^pass-\d+$/))) fel.push('knappen Starta passet gick inte att trycka på');
      const efter = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(), y = s.saker.find(x => x.id === 'yoga'); return { lage: window.SPEL.passLage(y), klass: R.folk.filter(f => f.klass).length, tips: !!R.tips }; });
      console.log('passet startat:', JSON.stringify(efter));
      if(efter.lage !== 'pagar' || efter.klass < 3) fel.push('passet startade inte: ' + JSON.stringify(efter));
      if(efter.tips) fel.push('tipset om passet stod kvar efter trycket');
      await p.evaluate(() => window.SPEL.spola(1)); await p.waitForTimeout(100); await bild('pass-pagar');
      const pop = await p.evaluate(() => { const R = window.SPEL.R(), ut = []; R.pop.length = 0; for(let i = 0; i < 24; i++){ window.SPEL.spola(0.5); for(const q of R.pop) if(/^\+/.test(q.text || '')) ut.push(q.text); R.pop.length = 0; } return ut; });
      const tal = pop.map(x => parseInt(x.replace(/\D/g, ''), 10));
      console.log('passets betalning:', tal.join(' '), 'vanligt', bas);
      if(tal.filter(v => v === bas * 2).length < 3) fel.push(`passet betalade inte dubbelt (${bas * 2}): ` + tal.join(' '));
      const schema = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(), y = s.saker.find(x => x.id === 'yoga'); for(let i = 0; i < 30 && window.SPEL.passLage(y) !== 'vila'; i++){ if(R.folk.length < 6) window.SPEL.spawna(true); window.SPEL.spola(0.5); } return window.SPEL.passLage(y); });
      console.log('efter passet:', schema); if(schema === 'redo' || schema === 'pagar') fel.push('salen vilade inte efter passet: ' + schema);
      if(schema === 'vila'){ await p.evaluate(() => window.SPEL.fart(0)); await p.waitForTimeout(100); await bild('pass-schema'); }
    }
    await p.evaluate((f) => { const s = window.SPEL.S(), R = window.SPEL.R(); Object.assign(s, { lokal: f.lokal, saker: f.saker, nid: f.nid, personal: f.personal, tips: JSON.parse(f.tips), pol: f.pol }); R.folk.length = 0; R.pers.length = 0; R.tips = null; R.modal = null; window.SPEL.nyttGolv(); window.SPEL.personal(); window.SPEL.fart(1); window.SPEL.zoom(null); }, fore); }

  // gymkedjan (s4): i stadsarenan med alla fasta mål klara pekar ett tips på gymstegen, kortet längst ner öppnar frågan,
  // och «Ja, öppna» börjar om i källaren i stad 2 med +25 % intäkt; diamanter, köp och stjärnkort står kvar
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(async () => { const s = window.SPEL.S(), R = window.SPEL.R(), D = await import('./js/data.js'); const spar = JSON.stringify(s);
      Object.assign(s, { lokal: D.LOKALER.length - 1, mal: D.MAL.length, mynt: 5e6, kedja: 0, stj: null }); s.pol.length = 0; delete s.tips.kedja;
      R.folk.length = 0; R.tips = null; R.modal = null; window.SPEL.nyttGolv(); window.SPEL.fart(0); window.SPEL.zoom(null); window.SPEL.tipsKoll();
      return { spar, dia: s.dia, kort: s.stjKort.length, kop: JSON.stringify(s.kop), ink: window.SPEL.inkMult(), tips: window.SPEL.tips() }; });
    console.log('kedjans tips:', fore.tips && fore.tips.text);
    if(!fore.tips || fore.tips.id !== 'kedja' || fore.tips.mal !== 'gymstege') fel.push('tipset om gymkedjan: ' + JSON.stringify(fore.tips));
    await p.waitForTimeout(150); await bild('kedja-tips');
    if(!(await tryck(/^gymstege$/))) fel.push('gymstegen gick inte att trycka på');
    await p.waitForTimeout(250);
    const stege = await p.evaluate(() => ({ modal: window.SPEL.R().modal && window.SPEL.R().modal.typ, tips: !!window.SPEL.R().tips, kn: window.SPEL.kn().some(k => k.id === 'nyStad') }));
    if(stege.modal !== 'gymstege' || stege.tips || !stege.kn) fel.push('gymstegen med kedjans kort: ' + JSON.stringify(stege));
    await bild('kedja-stegen');
    if(!(await tryck(/^nyStad$/))) fel.push('knappen Öppna i stad 2 gick inte att trycka på');
    await p.waitForTimeout(250); await bild('kedja-fraga');
    if((await S()).modal !== 'nystad') fel.push('frågan om ny stad kom inte');
    if(!(await tryck(/^nyStadJa$/))) fel.push('Ja, öppna gick inte att trycka på');
    await p.waitForTimeout(300);
    const efter = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); return { kedja: s.kedja, lokal: s.lokal, mal: s.mal, mynt: Math.floor(s.mynt), dia: s.dia, saker: s.saker.map(x => x.id).sort().join(','), personal: JSON.stringify(s.personal), medl: s.medl.length, kort: s.stjKort.length, kop: JSON.stringify(s.kop), ink: window.SPEL.inkMult(), modal: R.modal && R.modal.typ, titel: R.modal && R.modal.titel, text: R.modal && R.modal.text }; });
    console.log('ny stad:', JSON.stringify(efter));
    if(efter.kedja !== 1 || efter.lokal !== 0 || efter.mal !== 0 || efter.mynt !== 150 || efter.saker !== 'bank,lopband,reception' || efter.personal !== '{}' || efter.medl !== 0) fel.push('ny stad började inte om: ' + JSON.stringify(efter));
    if(efter.dia !== fore.dia || efter.kort !== fore.kort || efter.kop !== fore.kop) fel.push('ny stad tog diamanter, köp eller stjärnkort: ' + JSON.stringify(efter));
    if(Math.abs(efter.ink / fore.ink - 1.25) > 0.001) fel.push(`kedjan gav inte +25 %: ${fore.ink} → ${efter.ink}`);
    if(efter.modal !== 'belon' || !/2/.test(efter.titel || '')) fel.push('belöningen för ny stad kom inte: ' + JSON.stringify(efter));
    await p.waitForTimeout(400); await bild('kedja-ny-stad'); await stang();
    await p.evaluate(() => { window.SPEL.fart(1); window.SPEL.spola(3); window.SPEL.fart(0); }); await p.waitForTimeout(200); await bild('kedja-kallaren');
    await p.evaluate(() => window.SPEL.oppna('gymstege')); await p.waitForTimeout(200); await bild('kedja-stegen-stad2'); await stang();
    await p.evaluate((spar) => { const s = window.SPEL.S(), R = window.SPEL.R(); for(const k of Object.keys(s)) delete s[k]; Object.assign(s, JSON.parse(spar)); R.folk.length = 0; R.pers.length = 0; R.tips = null; R.modal = null; window.SPEL.nyttGolv(); window.SPEL.personal(); window.SPEL.fart(1); window.SPEL.zoom(null); }, fore.spar); }

  // veckans händelse (s5): tipset pekar på knappen under gymstegen, rutan visar temat och tre mål, temat ger +50 %, målen
  // ger mynt och alla tre 50 diamanter och en pokal på väggen; vimplarna hänger på bakväggen medan veckan pågår
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); const spar = JSON.stringify(s);
      s.mal = Math.max(s.mal, 9); window.SPEL.malForbi(); s.pokaler = []; delete s.tips.hand; R.tips = null; R.modal = null; R.folk.length = 0; s.pol.length = 0;
      const h = window.SPEL.handelse('maraton'); window.SPEL.fart(1); window.SPEL.zoom(null); window.SPEL.tipsKoll();
      return { spar, h: h && { id: h.id, n: h.n, mynt: h.mynt }, tips: window.SPEL.tips(), bonus: [window.SPEL.handBonus('spring'), window.SPEL.handBonus('bank')] }; });
    console.log('veckans händelse:', JSON.stringify(fore.h), 'tips:', fore.tips && fore.tips.text);
    if(!fore.h || fore.h.id !== 'maraton') fel.push('veckans händelse startade inte: ' + JSON.stringify(fore.h));
    if(!fore.tips || fore.tips.id !== 'hand' || fore.tips.mal !== 'handelse') fel.push('tipset om veckans händelse: ' + JSON.stringify(fore.tips));
    if(fore.bonus[0] !== 1.5 || fore.bonus[1] !== 1) fel.push('maratonveckans +50 % gäller fel saker: ' + fore.bonus.join(' '));
    await p.waitForTimeout(150); await bild('hand-tips');
    if(!(await tryck(/^handelse$/))) fel.push('knappen för veckans händelse gick inte att trycka på');
    await p.waitForTimeout(200);
    const ruta = await p.evaluate(() => ({ modal: window.SPEL.R().modal && window.SPEL.R().modal.typ, tips: !!window.SPEL.R().tips }));
    if(ruta.modal !== 'handelse' || ruta.tips) fel.push('rutan för veckans händelse: ' + JSON.stringify(ruta));
    await bild('hand-ruta'); await stang();
    // målen räknas när medlemmarna blippar in och tränar
    const r = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); s.personal.rec = Math.max(1, s.personal.rec || 0); window.SPEL.personal(); for(let i = 0; i < 120; i++){ window.SPEL.spola(0.5); if(R.modal) R.modal = null; if(R.tips) R.tips = null; } return s.hand.r.slice(); });
    console.log('veckans mål efter 60 s:', r.join(' '));
    if(!(r[0] > 0 && r[1] > 0)) fel.push('veckans mål räknades inte: ' + r.join(' '));
    // alla tre klara: hämta, sedan priset
    const m0 = await p.evaluate(() => { const s = window.SPEL.S(); s.hand.r = s.hand.n.slice(); window.SPEL.fart(0); window.SPEL.oppna('handelse'); return { mynt: s.mynt, dia: s.dia }; });
    await p.waitForTimeout(150); await bild('hand-hamta');
    for(let i = 0; i < 3; i++) if(!(await tryck(new RegExp('^handHamta' + i + '$')))) fel.push('Hämta för veckans mål ' + (i + 1) + ' gick inte att trycka på');
    await p.waitForTimeout(150);
    if(!(await tryck(/^handPris$/))) fel.push('Hämta för veckans pris gick inte att trycka på');
    await p.waitForTimeout(300);
    const klar = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); return { mynt: s.mynt, dia: s.dia, pokaler: s.pokaler.length, tagna: s.hand.tagna, pris: s.hand.pris, modal: R.modal && R.modal.typ, ik: R.modal && R.modal.ik, titel: R.modal && R.modal.titel }; });
    const summa = fore.h ? fore.h.mynt.reduce((a, b) => a + b, 0) : 0;
    console.log('veckan klar:', JSON.stringify(klar), 'mynt +', Math.round(klar.mynt - m0.mynt), 'av', summa);
    if(!klar.tagna.every(Boolean) || !klar.pris || klar.pokaler !== 1 || klar.dia !== m0.dia + 50 || klar.mynt - m0.mynt < summa) fel.push('veckans belöningar: ' + JSON.stringify(klar));
    if(klar.modal !== 'belon' || klar.ik !== 'pokal') fel.push('rutan för klar vecka kom inte: ' + JSON.stringify(klar));
    await bild('hand-klar'); await stang();
    await p.evaluate(() => { const R = window.SPEL.R(); R.modal = null; R.tips = null; window.SPEL.zoom(null); }); await p.waitForTimeout(150); await bild('hand-vimplar');
    await p.evaluate(() => { window.SPEL.handelse('nyar'); window.SPEL.oppna('handelse'); }); await p.waitForTimeout(150); await bild('hand-nyar'); await stang();
    await p.evaluate((spar) => { const s = window.SPEL.S(), R = window.SPEL.R(); window.SPEL.handelse(null); for(const k of Object.keys(s)) delete s[k]; Object.assign(s, JSON.parse(spar)); s.tips.hand = 1; R.folk.length = 0; R.pers.length = 0; R.tips = null; R.modal = null; window.SPEL.nyttGolv(); window.SPEL.personal(); window.SPEL.fart(1); window.SPEL.zoom(null); }, fore.spar); }

  // stadens starkaste (s6): på söndagar pekar ett tips på Kompisar, kortet där startar lyfttävlingen, tre lyft med markören
  // ger 0–99 poäng, första försöket ger 10 diamanter, och bästa poängen går till servern som «tips» i /dag
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); const spar = JSON.stringify(s);
      s.mal = Math.max(s.mal, 12); window.SPEL.malForbi(); s.lyft = null; delete s.tips.lyft; s.medl.forEach((m, i) => { if(i < 3) m.xp = Math.max(m.xp, [25, 12, 4][i]); });
      R.tips = null; R.modal = null; s.pol.length = 0; window.SPEL.sondag(true); window.SPEL.fart(1); window.SPEL.zoom(null); window.SPEL.tipsKoll();
      return { spar, dia: s.dia, medl: s.medl.length, tips: window.SPEL.tips() }; });
    console.log('söndag:', fore.medl, 'medlemmar, tips:', fore.tips && fore.tips.text);
    if(!fore.tips || fore.tips.id !== 'lyft' || fore.tips.mal !== 'kompisar') fel.push('tipset om lyfttävlingen: ' + JSON.stringify(fore.tips));
    await p.waitForTimeout(150); await bild('lyft-tips');
    if(!(await tryck(/^kompisar$/))) fel.push('Kompisar gick inte att trycka på');
    await p.evaluate(() => { window.SPEL.R().vlista = { kod: '123456', vanner: [{ kod: '111111', namn: 'Mighty Moose', idag: { stjarnor: 4, tips: 61 } }, { kod: '222222', namn: 'Sunny Lynx', idag: { stjarnor: 2, tips: 38 } }] }; });
    await p.waitForTimeout(200); await bild('lyft-kompisar');
    if(await p.evaluate(() => !!window.SPEL.R().tips)) fel.push('tipset om lyfttävlingen stod kvar');
    if(!(await tryck(/^tavla$/))) fel.push('Tävla gick inte att trycka på');
    await p.waitForTimeout(200);
    const m0 = await p.evaluate(() => { const M = window.SPEL.R().modal; return M && { typ: M.typ, fas: M.fas, falt: M.falt }; });
    if(!m0 || m0.typ !== 'lyft' || m0.fas !== 'sikta') fel.push('lyfttävlingen startade inte: ' + JSON.stringify(m0));
    else {
      await bild('lyft-sikta');
      // första lyftet med ett riktigt tryck (poängen beror på när), de två andra mitt i det gröna fältet
      if(!(await tryck(/^lyftKnapp$/, 100))) fel.push('Lyft! gick inte att trycka på');
      const f1 = await p.evaluate(() => { const M = window.SPEL.R().modal; return { fas: M.fas, poang: M.poang.slice() }; });
      if(f1.fas !== 'lyfter' || f1.poang.length !== 1 || f1.poang[0] < 0 || f1.poang[0] > 33) fel.push('första lyftet: ' + JSON.stringify(f1));
      for(let i = 1; i < 3; i++){
        await p.evaluate(() => { window.SPEL.spola(1.4); const M = window.SPEL.R().modal; M.t = Math.acos(1 - 2 * M.mitt) / ((1.6 + M.i * 0.45) * Math.PI); window.SPEL.spola(0.01); M.p = M.mitt; });
        await p.waitForTimeout(60);
        await p.evaluate(() => { const R = window.SPEL.R(), M = R.modal; M.p = M.mitt; R.kn.find(k => k.id === 'lyftKnapp').f(); });
        if(i === 1){ await p.evaluate(() => window.SPEL.spola(0.6)); await p.waitForTimeout(100); await bild('lyft-perfekt'); }
      }
      await p.evaluate(() => window.SPEL.spola(1.5)); await p.waitForTimeout(600);
      const klar = await p.evaluate(() => { const s = window.SPEL.S(), M = window.SPEL.R().modal; return { fas: M && M.fas, poang: M && M.poang, summa: M && M.summa, lyft: s.lyft, dia: s.dia }; });
      console.log('lyften:', JSON.stringify(klar));
      if(klar.fas !== 'klar' || klar.poang[1] < 25 || klar.poang[2] < 25 || klar.lyft.basta !== klar.summa || klar.lyft.forsok !== 1 || klar.dia !== fore.dia + 10) fel.push('lyfttävlingens resultat: ' + JSON.stringify(klar));
      const dag = stub.anrop.filter(a => a.vag === '/dag' && a.kropp && a.kropp.tips > 0).pop();
      console.log('/dag med lyftpoängen:', JSON.stringify(dag && dag.kropp));
      if(!dag || dag.kropp.tips !== klar.summa) fel.push('lyftpoängen skickades inte som tips i /dag: ' + JSON.stringify(dag && dag.kropp));
      await bild('lyft-resultat');
      if(!(await tryck(/^lyftKlar$/))) fel.push('Klart gick inte att trycka på');
      await p.waitForTimeout(200); await bild('lyft-topplista');
    }
    await p.evaluate((spar) => { const s = window.SPEL.S(), R = window.SPEL.R(); window.SPEL.sondag(false); for(const k of Object.keys(s)) delete s[k]; Object.assign(s, JSON.parse(spar)); s.tips.lyft = 1; R.vlista = null; R.folk.length = 0; R.pers.length = 0; R.tips = null; R.modal = null; window.SPEL.nyttGolv(); window.SPEL.personal(); window.SPEL.fart(1); window.SPEL.zoom(null); }, fore.spar); }

  // golv och väggar (s7): tipset pekar på Bygg och öppnar fliken Dekor, kortet där öppnar rutan, neongolvet kostar 60
  // diamanter en gång, gymmets eget golv är gratis och ett köpt golv kan väljas igen utan att kosta något
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); const spar = JSON.stringify(s);
      s.mal = Math.max(s.mal, 12); window.SPEL.malForbi(); s.dia = 400; delete s.tips.tema; s.tema = { golv: null, vagg: null, kopt: {} };
      R.tips = null; R.modal = null; s.pol.length = 0; window.SPEL.fart(1); window.SPEL.zoom(null); window.SPEL.tipsKoll();
      return { spar, tips: window.SPEL.tips() }; });
    console.log('golv och väggar, tips:', fore.tips && fore.tips.text);
    if(!fore.tips || fore.tips.id !== 'tema' || fore.tips.mal !== 'bygg') fel.push('tipset om golv och väggar: ' + JSON.stringify(fore.tips));
    await p.waitForTimeout(150); await bild('tema-tips');
    if(!(await tryck(/^bygg$/))) fel.push('Bygg gick inte att trycka på');
    const flik = await p.evaluate(() => { const R = window.SPEL.R(); return { modal: R.modal && R.modal.typ, flik: R.flik, tips: !!R.tips }; });
    if(flik.modal !== 'bygg' || flik.flik !== 'dekor' || flik.tips) fel.push('tipset öppnade inte Dekor: ' + JSON.stringify(flik));
    await p.waitForTimeout(150); await bild('tema-dekor');
    if(!(await tryck(/^tema$/))) fel.push('Visa (golv och väggar) gick inte att trycka på');
    if((await S()).modal !== 'tema') fel.push('rutan Golv och väggar öppnades inte');
    await bild('tema-ruta');
    if(!(await tryck(/^tema-golv-neon$/))) fel.push('neongolvet gick inte att trycka på');
    const k1 = await p.evaluate(() => { const s = window.SPEL.S(); return { dia: s.dia, tema: JSON.parse(JSON.stringify(s.tema)) }; });
    if(k1.dia !== 270 || k1.tema.golv !== 'neon' || !k1.tema.kopt['golv.neon']) fel.push('köpet av neongolvet: ' + JSON.stringify(k1));
    await p.waitForTimeout(200); await bild('tema-neon-vald');
    if(!(await tryck(/^tema-golv-eget$/))) fel.push('gymmets eget golv gick inte att trycka på');
    if(!(await tryck(/^tema-golv-neon$/))) fel.push('neongolvet gick inte att välja igen');
    await p.evaluate(() => { window.SPEL.R().scroll = 400; }); await p.waitForTimeout(200);   // väggarna ligger under golven
    if(!(await tryck(/^tema-vagg-neon$/))) fel.push('neonväggen gick inte att trycka på');
    const k2 = await p.evaluate(() => { const s = window.SPEL.S(); return { dia: s.dia, tema: JSON.parse(JSON.stringify(s.tema)) }; });
    if(k2.dia !== 110 || k2.tema.golv !== 'neon' || k2.tema.vagg !== 'neon') fel.push('neongolvet igen och neonväggen: ' + JSON.stringify(k2));
    await stang(); await p.waitForTimeout(200); await bild('tema-gymmet-neon');
    await p.evaluate(() => { const s = window.SPEL.S(); s.dia = 200; s.tema = { golv: 'skola', vagg: 'skola', kopt: { 'golv.skola': 1, 'vagg.skola': 1 } }; });
    await p.waitForTimeout(200); await bild('tema-gymmet-skola');
    await p.evaluate((spar) => { const s = window.SPEL.S(), R = window.SPEL.R(); for(const k of Object.keys(s)) delete s[k]; Object.assign(s, JSON.parse(spar)); s.tips.tema = 1; R.folk.length = 0; R.pers.length = 0; R.tips = null; R.modal = null; window.SPEL.nyttGolv(); window.SPEL.personal(); window.SPEL.fart(1); window.SPEL.zoom(null); }, fore.spar); }

  // före och efter (s8): en medlem som blir stark på riktigt (sista passet) ger tipset, knappen öppnar bilden, Dela skickar
  // en png med namnet och gymmet (Web Share med filer), och utan fildelning bara texten. Albumets starka kort öppnar bilden.
  { if((await S()).modal) await stang();
    const fore = await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); const spar = JSON.stringify(s);
      delete s.tips.fore; R.foreM = null; R.tips = null; R.modal = null; s.pol.length = 0; window.SPEL.fart(1); window.SPEL.zoom(null);
      let f = null; for(let i = 0; i < 60 && !f; i++){ if(R.folk.length < 4) window.SPEL.spawna(); window.SPEL.spola(2); f = R.folk.find(f => f.ts === 'tranar' && f.m.xp < 20); }   // tidigare block tömde gymmet
      if(!f) return { spar, ingen: R.folk.map(f => f.ts).join(',') };
      f.m.xp = 19; f.t = 0.01; window.SPEL.spola(0.1); window.SPEL.tipsKoll();
      return { spar, namn: f.m.n, xp: f.m.xp, gym: s.gymNamn, tips: window.SPEL.tips() }; });
    console.log('stark:', fore.namn, fore.xp, 'tips:', fore.tips && fore.tips.text);
    if(fore.ingen != null) fel.push('ingen medlem tränar (före och efter): ' + fore.ingen);
    else {
      if(!fore.tips || fore.tips.id !== 'fore' || !fore.tips.text.includes(fore.namn)) fel.push('tipset om före och efter: ' + JSON.stringify(fore.tips));
      await p.waitForTimeout(150); await bild('fore-tips');
      if(!(await tryck(/^foreKnapp$/))) fel.push('Före och efter (tipset) gick inte att trycka på');
      if((await S()).modal !== 'fore') fel.push('rutan Före och efter öppnades inte');
      await bild('fore-ruta');
      // telefonen kan dela filer: en png med texten
      await p.evaluate(() => { window.__delat = []; navigator.canShare = (d) => !!(d && d.files); navigator.share = async (d) => { window.__delat.push({ filer: (d.files || []).map(f => [f.name, f.type, f.size]), text: d.text }); }; });
      if(!(await tryck(/^foreDela$/))) fel.push('Dela gick inte att trycka på');
      // telefonen kan inte dela filer: bara texten och länken
      await p.evaluate(() => { navigator.canShare = () => false; });
      await tryck(/^foreDela$/);
      const delat = await p.evaluate(() => window.__delat);
      console.log('delat:', JSON.stringify(delat));
      const [d1, d2] = delat;
      if(!d1 || d1.filer.length !== 1 || d1.filer[0][1] !== 'image/png' || d1.filer[0][2] < 5000 || !d1.text.includes(fore.namn) || !d1.text.includes(fore.gym) || !/apps\.apple\.com/.test(d1.text)) fel.push('bilden delades inte: ' + JSON.stringify(d1));
      if(!d2 || d2.filer.length || !d2.text.includes(fore.namn)) fel.push('texten delades inte utan fildelning: ' + JSON.stringify(d2));
      const png = await p.evaluate((n) => { const m = window.SPEL.S().medl.find(m => m.n === n); return window.SPEL.foreCanvas(m, 320, 3).toDataURL('image/png'); }, fore.namn);
      fs.writeFileSync(path.join(UT, LANG + '-fore-efter-delad.png'), Buffer.from(png.split(',')[1], 'base64'));
      await stang();
      if(await p.evaluate(() => !!window.SPEL.R().tips)) fel.push('tipset om före och efter stod kvar');
      await p.evaluate(() => window.SPEL.oppna('album')); await p.waitForTimeout(200); await bild('fore-album');
      if(!(await tryck(/^album-fore-\d+$/))) fel.push('det starka kortet i albumet gick inte att trycka på');
      if((await S()).modal !== 'fore') fel.push('albumets starka kort öppnade inte före och efter');
      await stang();
    }
    await p.evaluate((spar) => { const s = window.SPEL.S(), R = window.SPEL.R(); for(const k of Object.keys(s)) delete s[k]; Object.assign(s, JSON.parse(spar)); s.tips.fore = 1; R.foreM = null; R.folk.length = 0; R.pers.length = 0; R.tips = null; R.modal = null; window.SPEL.nyttGolv(); window.SPEL.personal(); window.SPEL.fart(1); window.SPEL.zoom(null); }, fore.spar); }

  // kompisrutan: koden när servern svarar, och «Inte ansluten» (aldrig ett evigt «…») när den inte gör det, med ett nytt försök när rutan öppnas
  { if((await S()).modal) await stang();
    const reg0 = stub.per('/reg');
    await p.evaluate(() => window.SPEL.oppna('kompisar')); await p.waitForTimeout(NERE ? 600 : 300);
    const forsok = stub.per('/reg') - reg0;
    await p.waitForFunction(() => !window.SPEL.R().vAnsluter, null, { timeout: 15000 }).catch(() => fel.push('kompisrutan står kvar på «Ansluter…»'));
    await p.waitForTimeout(200); await bild('kompisar' + (NERE ? '-nere' : ''));
    const kod = await p.evaluate(() => localStorage.getItem('fitnesstycoon.kod'));
    console.log(`kompisrutan: kod ${kod}, ${forsok} nytt /reg när rutan öppnades`);
    if(NERE && (kod || forsok !== 1)) fel.push(`kompisrutan utan server: kod ${kod}, ${forsok} försök (ska vara ett)`);
    if(!NERE && !kod) fel.push('ingen kompiskod fast servern svarar');
    p.once('dialog', (d) => d.accept('654 321')); await tryck(/^laggTill$/, 0);
    await p.waitForFunction(() => window.SPEL.R().toast && !/…/.test(window.SPEL.R().toast.text), null, { timeout: 15000 }).catch(() => {});
    const t = await p.evaluate(() => window.SPEL.R().toast && window.SPEL.R().toast.text); await bild('kompisar-lagg-till' + (NERE ? '-nere' : ''));
    console.log('lägg till en kompis:', t);
    if(NERE && !/ansluten|connected/i.test(t || '')) fel.push('lägg till utan server säger inte att den inte är ansluten: ' + t);
    await stang(); }

  // anropen till vänservern: /reg en gång per session, /dag högst var 10:e minut (testet tar några minuter)
  { const min = (Date.now() - T0) / 60e3;
    console.log(`vänservern (stubbe${NERE ? ', nere' : ''}): ${stub.anrop.length} anrop på ${min.toFixed(1)} min (/reg ${stub.per('/reg')}, /dag ${stub.per('/dag')}, /vanner ${stub.per('/vanner')})`);
    if(stub.per('/reg') > (NERE ? 5 : 3)) fel.push(`för många /reg: ${stub.per('/reg')} på ${min.toFixed(1)} min (högst en per session)`);
    if(stub.per('/dag') > 2 + Math.ceil(min / 10)) fel.push(`för många /dag: ${stub.per('/dag')} på ${min.toFixed(1)} min (högst en per 10 min)`); }

  // en timmes spel med inblippningar hela tiden, på en låtsad klocka: så många anrop gör spelet till servern per timme
  { if((await S()).modal) await stang();
    const fore = { reg: stub.per('/reg'), dag: stub.per('/dag') };
    await p.evaluate(() => { const d0 = Date.now.bind(Date); let off = 0; window.__klocka = (ms) => { off += ms; }; Date.now = () => d0() + off; });
    for(let min = 0; min < 60; min++){
      await p.evaluate(() => { const s = window.SPEL.S(), R = window.SPEL.R(); for(let k = 0; k < 6; k++){ window.__klocka(10000); s.idagIn++; R.serverPing = true; window.SPEL.spola(10); } });
      await p.waitForTimeout(5); }
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    await p.waitForTimeout(500);
    const tim = { reg: stub.per('/reg') - fore.reg, dag: stub.per('/dag') - fore.dag };
    console.log(`en timmes spel: /reg ${tim.reg}, /dag ${tim.dag} (${tim.reg + tim.dag} skrivningar)`);
    if(tim.reg + tim.dag > (NERE ? 14 : 10)) fel.push('för många anrop till servern på en timme: ' + JSON.stringify(tim)); }
  console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].join('\n') : 'inga fel');
  await b.close(); srv.close(); process.exit(fel.length ? 1 : 0);
});
