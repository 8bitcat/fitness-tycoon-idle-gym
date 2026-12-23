// Skärmbilder till App Store ur det riktiga spelet (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.cjs [en|sv|de…|alla]   → app/store/skarmbilder/<spelspråk>/iphone69-N.png (1320×2868)
//   node tools/storebilder.cjs iap                → app/store/iap/granskning.jpg (butiken med köpen, 1206×2622)
// Bara 6,9" behövs: Apple skalar ner till 6,5" (UIDeviceFamily [1], ingen iPad).
// Sparfilen (ett gym som kommit en bit) spelas fram av provspelaren (window.SPEL.bot) första gången: app/store/spar.json.
// Bilderna: 1 gymmet fullt med medlemmar, 2 byggmenyn (salarna), 3 personalen, 4 de tio gymmen, 5 medlemsalbumet.
const fs = require('fs'), path = require('path'), http = require('http');
const { stubbaServern } = require('./serverstub.cjs');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel'), SPAR = path.join(ROT, 'app', 'store', 'spar.json');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? process.argv[2].split(',') : ['en', 'sv'];
const VP = IAP ? { w: 402, h: 874 } : { w: 440, h: 956 };   // × 3 = 1206×2622 / 1320×2868
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 1800000);

const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port, fel = [];
  const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  const blockera = async (pg) => { await stubbaServern(pg); await pg.route(/github\.io/, (r) => r.fulfill({ status: 503, body: '' })); };   // vänservern och statistiken är stubbar (tools/serverstub.cjs)
  // sparfilen: provspelaren spelar fram ett gym med salar, personal och starka medlemmar
  if (!fs.existsSync(SPAR)) {
    const pg = await br.newPage({ viewport: { width: VP.w, height: VP.h } }); await blockera(pg);
    await pg.goto(`http://127.0.0.1:${port}/index.html?lang=en`); await pg.evaluate(() => localStorage.clear()); await pg.reload();
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    await pg.evaluate(() => { window.SPEL.R().modal = null; window.SPEL.guideHoppa(); window.SPEL.R().modal = null; });
    for (let i = 0; i < 4000; i++) {
      const s = await pg.evaluate(() => { window.SPEL.spola(5); window.SPEL.bot({ tryck: true }); const S = window.SPEL.S(); window.SPEL.ge(Math.round((S.ips || 0) * 60), 0); /* som tid borta */ return { lokal: S.lokal, mal: S.mal }; });
      if (s.lokal >= 5 && s.mal >= 28) break;
    }
    const S = await pg.evaluate(() => { const S = window.SPEL.S(); S.mynt = 148250; S.dia = 85; S.notisFragad = true; S.sessioner = 30; window.SPEL.spara(); return S; });
    fs.mkdirSync(path.dirname(SPAR), { recursive: true }); fs.writeFileSync(SPAR, JSON.stringify(S));
    console.log(`sparfil: gym ${S.lokal + 1}, mål ${S.mal}, ${S.saker.length} saker`); await pg.close();
  }
  const spar = JSON.parse(fs.readFileSync(SPAR, 'utf8'));
  for (const lang of SPRAK) {
    const pg = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    pg.on('pageerror', (e) => fel.push(`${lang}: ${e.message}`));
    await blockera(pg);
    await pg.addInitScript((s) => { if (!sessionStorage.getItem('lagd')) { localStorage.clear(); s.sist = Date.now(); s.stjNasta = Date.now() + 864e5; s.tips = s.tips || {}; for (const k of ['hand', 'lyft', 'tema', 'fore', 'stj', 'kedja', 'uppg', 'pol', 'pt', 'starkKam', 'vagg5']) s.tips[k] = 1;   /* inga tips eller dialoger i bilderna */ localStorage.setItem('fitnesstycoon.spel', JSON.stringify(s)); sessionStorage.setItem('lagd', '1'); } }, spar);
    await pg.goto(`http://127.0.0.1:${port}/index.html?lang=${lang}&notch=1${IAP ? '&testkop=1' : ''}`);
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    const ev = (f, a) => pg.evaluate(f, a);
    const stang = () => ev(() => { window.SPEL.R().modal = null; });
    const tryck = async (re) => { const k = (await ev(() => window.SPEL.kn())).find((k) => re.test(k.id || '')); if (!k) { fel.push(`${lang}: ingen tryckyta ${re}`); return; } await pg.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await pg.waitForTimeout(600); };
    await pg.waitForTimeout(1500); await stang(); await pg.waitForTimeout(400);
    if (IAP) {
      const mapp = path.join(ROT, 'app', 'store', 'iap'); fs.mkdirSync(mapp, { recursive: true });
      await tryck(/^butik$/); await pg.waitForTimeout(500);
      await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
      console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
    }
    const mapp = path.join(ROT, 'app', 'store', 'skarmbilder', lang); fs.mkdirSync(mapp, { recursive: true });
    for (const f of fs.readdirSync(mapp)) if (f.startsWith('iphone69-')) fs.unlinkSync(path.join(mapp, f));
    let n = 0; const bild = async (vanta) => { await pg.waitForTimeout(vanta); n++; await pg.screenshot({ path: path.join(mapp, `iphone69-${n}.png`) }); };
    // låt gymmet gå en stund så att medlemmarna kommer in och tränar
    await ev(() => { window.SPEL.spola(40); window.SPEL.R().modal = null; window.SPEL.R().pop.length = 0; window.SPEL.centrera(); });
    await pg.waitForTimeout(2500); await stang();
    await ev(() => { const R = window.SPEL.R(), S = window.SPEL.S(); for (let i = 0; i < 9 && R.tips; i++) { S.tips[R.tips.id] = 1; R.tips = null; window.SPEL.spola(0.05); } });
    await bild(200);                                                                                       // 1 gymmet
    await tryck(/^bygg$/); await tryck(/^flik-ytor$/); await bild(300); await stang(); await pg.waitForTimeout(300);   // 2 salarna
    await tryck(/^personal$/); await bild(300); await stang(); await pg.waitForTimeout(300);              // 3 personalen
    await tryck(/^gymstege$/); await bild(300); await stang(); await pg.waitForTimeout(300);              // 4 de tio gymmen
    await tryck(/^album$/); await bild(400); await stang();                                               // 5 medlemsalbumet
    console.log(`✓ ${lang}: ${n} bilder`);
    await pg.close();
  }
  await br.close(); srv.close();
  if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exit(1); }
  process.exit(0);
});
