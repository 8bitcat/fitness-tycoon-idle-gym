// Spelar igenom Fitness Tycoon som en ny spelare i iPhone-storlek (390×844, notch) och tar bilder av alla skärmar.
// node spel/testa.cjs [--lang de] [--snabb]   → bilderna hamnar i spel/bilder/ (git ignorerar dem).
// Guiden spelas genom att trycka på de riktiga tryckytorna (window.SPEL.kn()), inte på fasta koordinater.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = __dirname, UT = path.join(ROT, 'bilder');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const LANG = arg('--lang') || 'sv', SNABB = process.argv.includes('--snabb');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 300000);
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port; fs.mkdirSync(UT, { recursive: true });
  for(const f of fs.readdirSync(UT)) if(f.startsWith(LANG + '-')) fs.unlinkSync(path.join(UT, f));
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SNABB ? 1 : 3 }), fel = [];
  p.on('pageerror', e => fel.push(String(e.stack || e))); p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource|ERR_NAME/.test(m.text())) fel.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1&notch=1`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  let n = 0; const bild = async (namn) => { n++; await p.waitForTimeout(250); await p.screenshot({ path: path.join(UT, LANG + '-' + String(n).padStart(2, '0') + '-' + namn + '.png') }); };
  const kn = () => p.evaluate(() => window.SPEL.kn());
  const tryck = async (re, vant = 250) => {
    const k = (await kn()).find(k => re.test(k.id || ''));
    if(!k){ fel.push(`hittar ingen tryckyta ${re} (finns: ${(await kn()).map(k => k.id).join(', ')})`); return false; }
    await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(vant); return true;
  };
  const S = () => p.evaluate(() => { const s = window.SPEL.S(), T = window.SPEL.T; return { steg: s.guide.steg, klar: s.guide.klar, mynt: Math.floor(s.mynt), dia: s.dia, stj: s.stj, rum: Object.keys(s.rum).length, ko: T.ko.length, modal: T.modal }; });
  const vanta = async (fn, text, ms = 40000) => { try { await p.waitForFunction(fn, null, { timeout: ms, polling: 200 }); } catch { fel.push('väntade förgäves: ' + text + ' ' + JSON.stringify(await S())); } };

  // ---- guiden som ny spelare ----
  await p.waitForTimeout(800); await bild('guide-0-valkommen');
  await p.mouse.click(195, 420); console.log('tryck utanför under guiden:', (await S()).steg === 0 ? 'ignorerat ✓' : 'FEL');
  await tryck(/^gnasta$/);
  await vanta(() => window.SPEL.kn().some(k => k.id && k.id !== 'ghoppa'), 'gästen vid disken');
  await bild('guide-1-receptionen');
  { const k = (await kn()).find(k => k.id !== 'ghoppa'); console.log('steg 1 pekar på', k && k.id); await tryck(new RegExp('^' + k.id + '$')); }
  await bild('guide-2-vanta');
  await vanta(() => window.SPEL.S().guide.steg === 3 && window.SPEL.kn().some(k => /^rum/.test(k.id || '')), 'stökigt rum', 60000);
  await bild('guide-3-stada');
  await tryck(/^rum/);
  await vanta(() => window.SPEL.S().guide.steg === 4, 'steg 4');
  await bild('guide-4-bygg');
  await tryck(/^navbygg$/, 500);
  await bild('guide-5-kop-rum');
  await tryck(/^kopnytt$/, 600);
  await bild('guide-6-malet');
  await tryck(/^gnasta$/, 2200);
  console.log('efter guiden:', await S());
  await bild('notisfragan');
  if((await S()).modal === 'notis') await tryck(/ja|tillat|notisja/i, 500);
  await p.evaluate(() => { window.SPEL.T.modal = null; });

  // ---- vanligt spel en stund ----
  await p.waitForTimeout(8000); await bild('spel-efter-guiden');
  for(const [mod, namn] of [['navbygg', 'bygg'], ['navpersonal', 'personal'], ['navbutik', 'butik']]){
    await tryck(new RegExp('^' + mod + '$'), 500); await bild('meny-' + namn);
    if(namn === 'butik'){ await tryck(/flikdia|dia$/i, 400); await bild('meny-butik-diamanter'); }
    await p.evaluate(() => { window.SPEL.T.modal = null; }); await p.waitForTimeout(200);
  }
  for(const m of ['meny', 'sprak', 'fler', 'kompisar', 'gava', 'guiden']){
    await p.evaluate((m) => { window.SPEL.T.modal = m; window.SPEL.T.mscroll = 0; }, m); await bild('ruta-' + m);
  }
  await p.evaluate(() => { window.SPEL.T.modal = 'valkommen'; window.SPEL.T.mdata = { borta: 36000, fick: 4200, miste: 1300, tak: 28800 }; }); await bild('ruta-valkommen');
  await p.evaluate(() => { const s = window.SPEL.S(); window.SPEL.T.modal = 'rum'; window.SPEL.T.mdata = { id: '101' }; }); await bild('ruta-rum101');
  await p.evaluate(() => { window.SPEL.T.modal = 'kopRum'; window.SPEL.T.mdata = { id: '202' }; }); await bild('ruta-kopRum');
  await p.evaluate(() => { window.SPEL.T.modal = 'anl'; window.SPEL.T.mdata = { id: 'restaurang' }; }); await bild('ruta-anl');
  await p.evaluate(() => { window.SPEL.T.modal = null; });

  // ---- en spelare som kommit långt: fyra stjärnor, nästan alla rum, restaurang och pool ----
  await p.evaluate(() => {
    const s = window.SPEL.S(); s.stj = 4; s.mynt = 52000; s.dia = 140;
    for(const id of ['101','102','201','202','203','301','302','401','402']) s.rum[id] = { niva: 1 + (parseInt(id) % 4) };
    s.anl.restaurang = { klar: true }; s.anl.pool = { klar: true }; s.pers.rec = 3; s.pers.stad = 2; s.pers.kock = 1;
    window.SPEL.spara(); window.SPEL.T.modal = null;
  });
  await p.waitForTimeout(6000); await bild('langt-kommen');
  await p.mouse.move(195, 400); await p.mouse.down(); await p.mouse.move(195, 700, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
  await bild('langt-kommen-uppe');
  await p.evaluate(() => { window.SPEL.nyStjarna(); }); await p.waitForTimeout(600); await bild('ny-stjarna');
  await p.evaluate(() => { window.SPEL.T.modal = null; }); await p.waitForTimeout(3000); await bild('fem-stjarnor');

  console.log('slut:', await S());
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
  await b.close(); srv.close(); process.exit(fel.length ? 1 : 0);
});
