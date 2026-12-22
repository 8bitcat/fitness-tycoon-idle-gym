// Balanssimulering: en provspelare (window.SPEL.bot) spelar Fitness Tycoon i snabbspolning.
// node tools/sim.cjs [dagar=14] [pass per dag=3] [minuter per pass=8] [dia]
//   dia = provspelaren använder diamanterna (myntpåsar och resten vid väggen, p4). Klockan (Date.now) går fram med
//   passen och tiden borta, så att det som räknas per dag (myntpåsarna) börjar om varje speldag.
// SIM_KEDJA=1: provspelaren öppnar gymmet i en ny stad (gymkedjan, s4) när stadsarenans fasta mål är klara.
// SIM_DETALJ=1 skriver också ut, per dag: inblippade totalt, besvikna (ledsen), pölar, sakerna och var de står.
// Spelaren trycker själv i passen och är borta mellan dem (offlineintäkten räknas som i spelet: ips × min(borta, kassaskåp) × 0,5).
const fs = require('fs'), path = require('path'), http = require('http');
const { stubbaServern } = require('./serverstub.cjs');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel');
const [DAGAR, PASS, MIN] = [process.argv[2] || 14, process.argv[3] || 3, process.argv[4] || 8].map(Number), DIA = process.argv[5] === 'dia';
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 } }); await stubbaServern(p);   // aldrig mot gym.8bitcat.io
  p.on('pageerror', e => console.log('FEL', String(e.stack || e).slice(0, 400)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv&notch=1`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  await p.evaluate(() => { window.SPEL.R().modal = null; window.SPEL.guideHoppa(); window.SPEL.R().modal = null;
    const nu0 = Date.now.bind(Date); let off = 0; window.__tid = (ms) => { off += ms; }; Date.now = () => nu0() + off; });
  const borta = [4, 4, 16].slice(0, PASS); while(borta.length < PASS) borta.unshift(3);
  let aktiv = 0, sistNiva = -1, sistLokal = -1, sistMal = -1;
  const t0 = Date.now();
  for(let d = 1; d <= DAGAR; d++){
    for(let ps = 0; ps < PASS; ps++){
      // ett pass: tryck och provspelaren var 5:e sekund
      for(let t = 0; t < MIN * 60; t += 5){
        const r = await p.evaluate((o) => { window.SPEL.spola(5); window.SPEL.bot({ tryck: true, dia: o.dia, kedja: o.kedja }); const S = window.SPEL.S(); return { mal: S.mal, lokal: S.lokal, mynt: Math.floor(S.mynt), ips: S.ips || 0, kedja: S.kedja || 0 }; }, { dia: DIA, kedja: !!process.env.SIM_KEDJA });
        aktiv += 5;
        const niva = Math.floor(r.mal / 3);
        if(niva !== sistNiva || r.lokal !== sistLokal || r.mal !== sistMal){ sistMal = r.mal; console.log(`dag ${d} pass ${ps + 1} · ${(aktiv / 60).toFixed(1)} min spelat · nivå ${niva} · ${r.kedja ? 'stad ' + (r.kedja + 1) + ' · ' : ''}gym ${r.lokal + 1} · mål ${r.mal} · mynt ${r.mynt} · ${r.ips.toFixed(1)}/s`); sistNiva = niva; sistLokal = r.lokal; }
      }
      // borta
      const h = borta[ps];
      await p.evaluate((ms) => window.__tid(ms), (h * 3600 + MIN * 60) * 1000);
      const off = await p.evaluate((h) => { const S = window.SPEL.S(); const KT = [2, 4, 6, 8, 12][S.kassa || 0] * (S.guldkort ? 2 : 1); const m = Math.round((S.ips || 0) * Math.min(h, KT) * 3600 * 0.5); window.SPEL.ge(m); return m; }, h);
      if(ps === PASS - 1){ const r = await p.evaluate(() => { const S = window.SPEL.S(); return { mal: S.mal, lokal: S.lokal, kedja: S.kedja || 0, mynt: Math.floor(S.mynt), ips: S.ips || 0, saker: S.saker.length, dia: S.dia, pers: JSON.stringify(S.personal), betyg: window.SPEL.R().betyg.toFixed(1), led: window.SPEL.R().ledsen, pol: S.pol.length, ids: S.saker.reduce((a, s) => (a[s.id] = (a[s.id] || 0) + 1, a), {}), inT: S.inTotal, modal: window.SPEL.R().modal && window.SPEL.R().modal.typ, place: JSON.stringify(window.SPEL.R().place), tips: window.SPEL.R().tips && window.SPEL.R().tips.id, gr: JSON.stringify(window.SPEL.gymRuta()), lay: S.saker.map(s => s.id + "@" + s.x + "," + s.y).join(" ") }; });
        console.log(`  ⇒ slut dag ${d}: nivå ${Math.floor(r.mal / 3)}, ${r.kedja ? 'stad ' + (r.kedja + 1) + ', ' : ''}gym ${r.lokal + 1}, mål ${r.mal}, ${r.saker} saker, personal ${r.pers}, betyg ${r.betyg}, ${r.ips.toFixed(1)}/s, mynt ${r.mynt}, dia ${r.dia} (offline senast +${off})`); if(process.env.SIM_DETALJ) console.log(`     inTotal ${r.inT}, ledsen ${r.led}, pölar ${r.pol}, saker ${JSON.stringify(r.ids)}, modal ${r.modal}, place ${r.place}, tips ${r.tips}\n     ${r.lay}`); }
    }
  }
  console.log(await p.evaluate(() => { const S = window.SPEL.S(), R = window.SPEL.R(); const m = S.mal; return 'mål ' + m + ' lokal ' + S.lokal + '\n' + S.saker.map(s => s.id + '@' + s.x + ',' + s.y).join(' ') + '\npump ' + JSON.stringify(window.SPEL.forstaPlats('pump')) + ' spin ' + JSON.stringify(window.SPEL.forstaPlats('spin')); }));
  console.log(`klar på ${Math.round((Date.now() - t0) / 1000)} s`);
  await b.close(); srv.close(); process.exit(0);
});
