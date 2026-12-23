// Bilder före och efter omritningen (OMRITNING.md): node tools/omritning.cjs <fore|efter> [filter]
// → tools/out/omritning/<scen>-<fore|efter>.png i 390×844 (×2). Scenerna delas på fyra sidor som körs samtidigt.
// Slumpen är låst (samma frö varje gång), så att samma medlemmar står på samma ställe före och efter.
const fs = require('fs'), path = require('path'), http = require('http');
const { stubbaServern } = require('./serverstub.cjs');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(process.env.SPEL || path.join(__dirname, '..', 'spel'))   // SPEL=.tmp-fore/spel tar bilderna ur den gamla koden
    , UT = path.join(__dirname, 'out', 'omritning');
const LAGE = process.argv[2] || 'efter', FILTER = process.argv[3] ? new RegExp(process.argv[3]) : null;
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 240000);
// gymmet: lokal, mål, saker [id, nivå], medlemmar, personal
const gym = (lokal, mal, saker, o = {}) => ({ lokal, mal, saker, ...o });
const PERS = { rec: 1, stad: 1, pt: 1 };
const V = {
  kallaren: gym(0, 1, [['reception', 1], ['bank', 1], ['lopband', 1, 1], ['bank', 1], ['vaxt', 1]], { folk: 5 }),
  garaget: gym(2, 9, [['reception', 1], ['bank', 1], ['lopband', 2], ['hantel', 1], ['cykel', 1], ['bank', 2], ['snack', 1], ['spegel', 1], ['vatten', 1], ['vaxt', 1]], { folk: 9, pers: { rec: 1, stad: 1 } }),
  gatuplan: gym(3, 17, [['reception', 2], ['blipp', 1], ['lopband', 2], ['lopband', 3], ['rodd', 2], ['sack', 1], ['hantel', 2], ['cykel', 2], ['bank', 2], ['pullup', 1], ['hogtalare', 1], ['vaxt', 1], ['snack', 2]], { folk: 14, pers: PERS }),
  vaningen: gym(5, 26, [['reception', 2], ['omkl', 1], ['yoga', 1], ['knaboj', 2], ['sack', 2], ['pullup', 2], ['klader', 1], ['bank', 3], ['lopband', 3], ['cykel', 3], ['staty', 1], ['vaxt', 1], ['kabel', 1]], { folk: 20, pers: { ...PERS, yoga: 1 } }),
  fabriken: gym(7, 36, [['reception', 3], ['bastu', 1], ['spin', 1], ['pump', 1], ['hyrox', 1], ['rigg', 2], ['kabel', 3], ['omkl', 2], ['vaxt', 1], ['knaboj', 3]], { folk: 26, pers: { ...PERS, spin: 1, pump: 1, hyrox: 1 } }),
  arenan: gym(9, 50, [['reception', 3], ['blipp', 1], ['boxring', 3], ['yoga', 2], ['klatter', 2], ['isbad', 2], ['hyrox', 2], ['spin', 2], ['pump', 2], ['rigg', 3], ['bastu', 2], ['kabel', 3], ['knaboj', 3], ['snack', 3], ['klader', 2], ['staty', 1], ['vaxt', 1], ['hogtalare', 1], ['spegel', 1]], { folk: 34, pers: { ...PERS, spin: 1, pump: 1, hyrox: 1, yoga: 1 } }),
};
const satt = (pg, g, zoom) => pg.evaluate(({ g, zoom }) => {
  const S = SPEL.S(), R = SPEL.R(); SPEL.guideHoppa(); R.modal = null; R.tips = null; R.toast = null; R.pop.length = 0; R.fyrverk.length = 0;
  S.lokal = g.lokal; S.mal = g.mal; S.mynt = 1234; S.dia = 85; S.pol = []; S.saker = []; S.personal = { ...(g.pers || {}) }; S.nyttMarke = {}; S.stjNasta = Date.now() + 864e5;
  for(const k of ['hand', 'lyft', 'tema', 'fore', 'stj', 'kedja', 'uppg', 'pol', 'pt', 'starkKam']) S.tips[k] = 1;
  SPEL.nyttGolv(); const x0 = 4, saknas = [];
  for(const [id, n, tr] of g.saker){ // sprid ut sakerna: en gång på minst en ruta runt varje, baklängst först
    const bas = SPEL.forstaPlats(id); let p = null;
    const fri = (x, y, m) => { const d = window.__SAKER[id]; return S.saker.every(q => { const e = window.__SAKER[q.id]; return x + d.w + m[0] <= q.x || q.x + e.w + m[0] <= x || y + d.h + m[1] <= q.y || q.y + e.h + m[1] <= y; }); };
    for(const m of [[1, 2], [1, 1], [0, 1]]){ if(p || !bas) break; for(let y = 0; y < 40 && !p; y++) for(let x = 0; x < 40 && !p; x++) if(SPEL.kanStalla(id, x, y) && fri(x, y, m)) p = { x, y }; }
    p = p || bas; if(!p){ saknas.push(id); continue; } S.saker.push({ u: S.nid++, id, x: p.x, y: p.y, n, trasig: tr ? 1 : 0 }); SPEL.nyttGolv(); }
  R.folk.length = 0; R.pers.length = 0; SPEL.personal(); SPEL.fart(0);
  for(let i = 0; i < (g.folk || 0); i++) SPEL.spawna(true);
  for(let i = 0; i < 30; i++){ SPEL.spola(0.5); const k = R.folk.find(f => f.ts === 'ko'); if(R.modal) R.modal = null; R.tips = null; }
  S.medl.forEach((m, i) => { m.xp = [2, 12, 40][i % 3]; });
  S.lokal = g.lokal; S.mal = g.mal; S.mynt = 1234; R.bu = null; R.modal = null; R.tips = null; R.toast = null; R.pop.length = 0; R.fyrverk.length = 0;
  for(const s of S.saker) if(g.pass !== 0 && ['yoga', 'spin', 'pump', 'hyrox'].includes(s.id)) s._pass = { t: 0, dur: 50 };
  SPEL.malForbi(); SPEL.zoom(zoom == null ? null : zoom); return saknas;
}, { g, zoom });
const kam = (pg, x, y) => pg.evaluate(([x, y]) => { SPEL.kamera(x * 32 - 195, y * 32 - 480); }, [x, y]);
const ruta = (typ, data, efter) => async (pg) => { await satt(pg, V.vaningen); await pg.evaluate(({ typ, data }) => { const S = SPEL.S(); S.mynt = 48200; S.dia = 340; SPEL.oppna(typ, data || {}); }, { typ, data }); if(efter) await pg.evaluate(efter); };
const flik = (f, scroll) => async (pg) => { await ruta('bygg')(pg); await pg.evaluate(([f, s]) => { SPEL.R().flik = f; SPEL.R().scroll = s || 0; }, [f, scroll]); };
const SCENER = {
  'gym-1-kallaren': async (pg) => { await satt(pg, V.kallaren, 1); },
  'gym-3-garaget': async (pg) => { await satt(pg, V.garaget); },
  'gym-4-gatuplan': async (pg) => { await satt(pg, V.gatuplan, 1); },
  'gym-6-vaningen': async (pg) => { await satt(pg, V.vaningen); },
  'gym-6-nara': async (pg) => { await satt(pg, V.vaningen, 1); await kam(pg, 10, 10); },
  'gym-8-fabriken': async (pg) => { await satt(pg, V.fabriken); },
  'gym-8-nara': async (pg) => { await satt(pg, V.fabriken, 1); await kam(pg, 12, 9); },
  'gym-10-arenan': async (pg) => { await satt(pg, V.arenan); },
  'gym-10-nara': async (pg) => { await satt(pg, V.arenan, 1); await kam(pg, 9, 9); },
  'gym-10-nara2': async (pg) => { await satt(pg, V.arenan, 1); await kam(pg, 15, 14); },
  'tema-neon': async (pg) => { await satt(pg, V.gatuplan, 1); await pg.evaluate(() => { const S = SPEL.S(); S.tema = { ...(S.tema || {}), golv: 'neon', vagg: 'neon', agda: ['neon'] }; window.__tema && 0; }); },
  'tema-skola': async (pg) => { await satt(pg, V.gatuplan, 1); await pg.evaluate(() => { const S = SPEL.S(); S.tema = { ...(S.tema || {}), golv: 'skola', vagg: 'skola' }; }); },
  'handelsen': async (pg) => { await satt(pg, V.gatuplan, 1); await pg.evaluate(() => { SPEL.handelse('nyar') || SPEL.handelse('jul'); SPEL.S().pokaler = ['a', 'b']; }); },
  'stangd-sal': async (pg) => { await satt(pg, { ...V.vaningen, pers: PERS }, 1); await kam(pg, 10, 9); },
  'placera': async (pg) => { await satt(pg, V.garaget, 1); await pg.evaluate(() => { const p = SPEL.forstaPlats('knaboj'); SPEL.R().place = { id: 'knaboj', x: p.x, y: p.y }; }); },
  'guiden-start': async () => {},
  'ruta-bygg-maskiner': flik('maskin'), 'ruta-bygg-vikter': flik('vikter'), 'ruta-bygg-salar': flik('ytor'), 'ruta-bygg-service': flik('service'), 'ruta-bygg-dekor': flik('dekor', 60),
  'ruta-personal': ruta('personal'), 'ruta-butik': ruta('butik'), 'ruta-mal': ruta('mal'), 'ruta-gava': ruta('gava'), 'ruta-meny': ruta('meny'), 'ruta-gymstege': ruta('gymstege'),
  'ruta-album': ruta('album'), 'ruta-sprak': ruta('sprak'), 'ruta-kompisar': ruta('kompisar'), 'ruta-tema': ruta('tema'), 'ruta-lyft': async (pg) => { await satt(pg, V.vaningen); await pg.evaluate(() => { SPEL.oppna('lyft', { l: SPEL.S().medl.slice(0, 3), i: 0, fas: 'sikta', t: 0, p: 0.4, poang: [], mitt: 0.72, falt: 0.25 }); }); },
  'ruta-belon': ruta('belon', { titel: 'Nivå 9!', text: 'Bygg en bastu', mynt: 20000, dia: 30, upp: ['bastu', 'spin'], ny: true }),
  'ruta-offline': async (pg) => { await satt(pg, V.vaningen); await pg.evaluate(() => { SPEL.S().ips = 3; SPEL.offline(3 * 3600); }); },
  'ruta-sak': async (pg) => { await satt(pg, V.vaningen); await pg.evaluate(() => { const S = SPEL.S(); S.mynt = 99999; SPEL.oppna('sak', { s: S.saker.find(s => s.id === 'knaboj') }); }); },
  'ruta-fore': async (pg) => { await satt(pg, V.vaningen); await pg.evaluate(() => SPEL.oppna('fore', { m: SPEL.S().medl[2] })); },
};
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true });
  const b = await chromium.launch({ channel: 'msedge' }), fel = [], ko = Object.keys(SCENER).filter(n => !FILTER || FILTER.test(n)), t0 = Date.now(); let n = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    for(let namn; (namn = ko.shift());){
      const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await stubbaServern(pg);
      pg.on('pageerror', e => fel.push(namn + ': ' + (e.stack || e)));
      await pg.addInitScript(() => { let s = 12345; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; localStorage.clear(); });
      await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv&testkop=1&testnotis=1&notch=1`, { timeout: 180000 });
      try { await pg.waitForFunction(() => window.SPEL, null, { timeout: 120000 }); await pg.evaluate(async () => { window.__SAKER = (await import('./js/data.js')).SAKER; }); await pg.waitForTimeout(300); await SCENER[namn](pg); await pg.waitForTimeout(600); if(!/^(ruta|guiden)/.test(namn)) await pg.evaluate(() => { const R = SPEL.R(); R.modal = null; R.tips = null; R.toast = null; }); await pg.waitForTimeout(60); await pg.screenshot({ path: path.join(UT, `${namn}-${LAGE}.png`) }); n++; } catch(e){ fel.push(namn + ': ' + e.message); }
      await pg.close();
    }
  }));
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel', n, 'bilder', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); await b.close(); srv.close(); process.exit(fel.length ? 1 : 0);
});
