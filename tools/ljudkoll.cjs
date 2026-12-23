// Provar app/www (det som packas): inga ljudfiler, inga fel, syntljuden svarar och menyn går att öppna.   node tools/ljudkoll.cjs
const fs = require('fs'), path = require('path'), http = require('http'); const { stubbaServern } = require('./serverstub.cjs');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const W = path.resolve(__dirname, '../app/www'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf', '.m4a': 'audio/mp4' }, ljudfiler = [];
setTimeout(() => { console.log('tidsgräns'); process.exit(2); }, 110000);
const srv = http.createServer((q, s) => { const f = path.join(W, decodeURIComponent(q.url.split('?')[0])); if (/m4a/.test(f)) ljudfiler.push(f); if (!f.startsWith(W) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' }), pg = await b.newPage({ viewport: { width: 390, height: 844 } }), fel = []; await stubbaServern(pg);
  await pg.addInitScript(() => { window.__osc = 0; const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.__osc++; return o.call(this); }; });
  pg.on('pageerror', (e) => fel.push(String(e.stack || e))); await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv&notch=1`, { timeout: 90000 }); await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  await pg.waitForTimeout(800); await pg.mouse.click(195, 600); await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => { const L = await import('./js/ljud.js'); L.ljudStart(); for (const n of ['blipp', 'hantel', 'kassa', 'mynt', 'fanfar', 'bygg']) L.ljud(n); L.musik('gym'); SPEL.guideHoppa(); SPEL.oppna('meny'); return { synt: window.__osc, musik: L.harMusik() }; });
  await pg.waitForTimeout(800); const kn = await pg.evaluate(() => SPEL.kn().map((k) => k.id)); await pg.screenshot({ path: path.resolve(__dirname, 'out/ljudkoll.png') });
  if (!kn.includes('ljudknapp')) fel.push('ljudknappen saknas i menyn');
  console.log(JSON.stringify(r), 'hämtade ljudfiler:', ljudfiler.length, 'knappar:', kn.join(' '), fel.length ? '\nFEL ' + fel.join('\n') : '\ninga fel'); process.exit(fel.length || ljudfiler.length ? 1 : 0);
});
