// Ritar appikonen (spel/assets/ui/appicon.png, 1024×1024) och startbilden (splash.png, 2732×2732) ur tools/ikon.html,
// och sparar dem som RGB utan alfa (Apple). app/build.mjs kopierar dem till Xcode-katalogen.  node tools/ikon.cjs
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const { stubbaServern } = require('./serverstub.cjs');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), UT = path.join(ROT, 'spel', 'assets', 'ui');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  console.time('start'); const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage(), fel = []; await stubbaServern(p); console.timeEnd('start');
  p.on('console', m => console.log('konsol:', m.text()));
  p.on('pageerror', e => fel.push(String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/ikon.html`); await p.waitForFunction(() => window.__ut, null, { timeout: 30000 }).catch(() => {});
  if(fel.length){ console.error(fel); process.exit(1); }
  fs.mkdirSync(UT, { recursive: true });
  for(const [n, f] of [['appicon', 'ikon'], ['splash', 'splash']]){ const d = await p.evaluate(f => window.__ut[f](), f); fs.writeFileSync(path.join(UT, n + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); srv.close();
  execFileSync('python', ['-c', "from PIL import Image\nimport sys\nfor f in sys.argv[1:]: Image.open(f).convert('RGB').save(f)", path.join(UT, 'appicon.png'), path.join(UT, 'splash.png')]);
  console.log('✓ spel/assets/ui/appicon.png och splash.png (RGB)');
});
