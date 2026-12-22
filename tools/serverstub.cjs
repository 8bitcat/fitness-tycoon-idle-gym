// Ett litet låtsas-gym.8bitcat.io för provkörningarna (testa.cjs, sim.cjs, storebilder.cjs, foto.cjs m.fl.).
// Provkörningarna får aldrig anropa den riktiga servern: 21 dec gjorde den snabbspolade klockan i testerna
// 54 645 skrivningar där och drog Cloudflare-kontot över gratisgränsen.
//
//   const { stubbaServern } = require('./serverstub.cjs');            (från spel/: '../tools/serverstub.cjs')
//   const stub = await stubbaServern(page, { nere: false });           före page.goto
//   stub.anrop → [{ t, vag, metod, kropp }]    stub.per('/dag') → antal      stub.nere = true → 500 överallt från nu
//
// Svaren följer kontraktet i server/README.md. stats.8bitcat.io och appar.8bitcat.io får tomma svar, så att
// provkörningarna inte heller syns i statistiken eller hämtar «Fler spel».
const KOD = '123456';
async function stubbaServern(page, o = {}) {
  const stub = { nere: !!o.nere, anrop: [], per: (v) => stub.anrop.filter((a) => a.vag === v).length };
  const json = (route, status, body) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
  await page.route(/^https:\/\/gym\.8bitcat\.io\//, (route) => {
    const q = route.request(), u = new URL(q.url()), vag = u.pathname;
    let kropp = {}; try { kropp = JSON.parse(q.postData() || '{}') || {}; } catch { /* ingen kropp */ }
    stub.anrop.push({ t: Date.now(), vag, metod: q.method(), kropp });
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET,POST,OPTIONS' } });
    if (stub.nere) return route.fulfill({ status: 500, contentType: 'text/plain', headers: { 'access-control-allow-origin': '*' }, body: 'error code: 1101' });
    if (vag === '/reg') return json(route, 200, { kod: KOD });
    if (vag === '/dag') return json(route, 200, { ok: true });
    if (vag === '/vanner') return json(route, 200, { kod: KOD, vanner: [] });
    if (vag === '/van') return json(route, 200, String(kropp.kod) === KOD ? { ok: false, fel: 'egen' } : { ok: false, fel: 'kod' });
    if (vag === '/van/bort' || vag === '/bort' || vag === '/lana' || vag === '/tack') return json(route, 200, { ok: true });
    if (vag === '/handelse') return json(route, 200, { id: 'none', start: '2099-12-30', end: '2099-12-31' });
    if (vag === '/') return route.fulfill({ status: 200, contentType: 'text/plain', body: 'Fitness Tycoon (stub)' });
    return json(route, 404, { ok: false, fel: 'vag' });
  });
  await page.route(/^https:\/\/(stats|appar)\.8bitcat\.io\//, (route) => route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' }, body: '' }));
  return stub;
}
module.exports = { stubbaServern };
