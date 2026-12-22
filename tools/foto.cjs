// Snabb skärmbild av spelet i iPhone-storlek: node tools/foto.cjs [namn] [js som körs först] [väntan ms]
// Startar en liten server för spel/, öppnar sidan i Edge (Playwright), skriver ut konsolfel och sparar tools/foto/<namn>.png
const fs = require('fs'), path = require('path'), http = require('http');
const { stubbaServern } = require('./serverstub.cjs');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel'), UT = path.join(__dirname, 'foto');
const [namn = 'start', js = '', vanta = '2500'] = process.argv.slice(2);
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true });
  const b = process.env.WEBKIT ? await PW.webkit.launch() : await PW.chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }); await stubbaServern(p);   // aldrig mot gym.8bitcat.io
  const fel = []; p.on('pageerror', e => fel.push(String(e.stack || e))); p.on('console', m => { if(m.type() === 'error') fel.push(m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?notch=1&lang=${process.env.LANGX || 'sv'}&testkop=1`);
  if(!process.env.BEHALL) { await p.evaluate(() => localStorage.clear()); await p.reload(); }
  await p.waitForFunction(() => window.SPEL, null, { timeout: 20000 }).catch(() => fel.push('SPEL startade inte'));
  if(js) await p.evaluate(js).catch(e => fel.push('js: ' + e.message));
  await p.waitForTimeout(+vanta);
  await p.screenshot({ path: path.join(UT, namn + '.png') });
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); await b.close(); srv.close();
});
