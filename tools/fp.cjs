// Felsökning: var får de stora salarna plats i varje lokal? node tools/fp.cjs
const fs = require('fs'), path = require('path'), http = require('http');
const { stubbaServern } = require('./serverstub.cjs');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel');
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 } }); await stubbaServern(p);   // aldrig mot gym.8bitcat.io
  p.on('pageerror', e => console.log('FEL', String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv`); await p.waitForFunction(() => window.SPEL);
  console.log(await p.evaluate(() => { const S = window.SPEL.S(); window.SPEL.guideHoppa(); window.SPEL.R().modal = null; const ut = [];
    for(const l of [0, 3, 5, 6, 9]){ S.lokal = l; ut.push(l + ': ' + ['yoga', 'spin', 'pump', 'hyrox', 'omkl', 'bastu', 'rigg'].map(id => id + '=' + JSON.stringify(window.SPEL.forstaPlats(id))).join(' ')); }
    return ut.join('\n') + '\nsaker ' + JSON.stringify(S.saker); }));
  await b.close(); srv.close();
});
