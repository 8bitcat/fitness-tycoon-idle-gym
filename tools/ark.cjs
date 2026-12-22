// Ritar spel/ark.html (provark med all grafik) till en bild: node tools/ark.cjs [ut.png]
const path = require('path'), http = require('http'), fs = require('fs');
const { stubbaServern } = require('./serverstub.cjs');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel'), UT = process.argv[2] || path.join(__dirname, '..', 'spel', 'bilder', 'ark.png');
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 1200, height: 1100 } }), fel = []; await stubbaServern(p);
  p.on('pageerror', e => fel.push(String(e.stack || e))); p.on('console', m => { if(m.type() === 'error') fel.push(m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/${process.env.SIDA || 'ark.html'}`);
  try { await p.waitForFunction(() => window.KLAR, null, { timeout: 15000 }); } catch { fel.push('KLAR kom aldrig'); }
  fs.mkdirSync(path.dirname(UT), { recursive: true }); await p.screenshot({ path: UT });
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'ok', UT); await b.close(); srv.close();
});
