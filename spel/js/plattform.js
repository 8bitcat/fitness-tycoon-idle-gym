// Allt som rör telefonen: köp i App Store, notiser (lokala + push från vår server), betygsfrågan, «Fler spel»,
// delning, statistiken och självuppdateringen. På webben gör det mesta ingenting (köpen svarar 'web').
//   ?testkop=1   låtsas köpa (proven)      ?testnotis=1   låtsas att notiser finns (proven)
import { L, LANG } from './i18n.js';
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP } from './config.js';
import { vanner } from './vanner.js';
export { vanner };

const Q = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const plug = (n) => { try { return native() ? window.Capacitor.Plugins?.[n] || null : null; } catch { return null; } };
const st8 = () => window.stats8 || null;
export const DAG = 864e5;

// ---------- statistik ----------
export function startaStats(befintlig){ try { st8()?.start(STATS_APP, { version: VERSION, befintlig }); } catch { /* ok */ } }
export const h = (n, f) => { try { st8()?.h(n, f); } catch { /* ok */ } };
// butiken öppnad, en gång per väg in: knapp, mynt, diamanter, erbjudande, erbjudande_auto, borta_guld, dia_brist_<vad>, vagg, niva (p2)
export const butik = (plats) => { try { const s = st8(); if(s?.butik) s.butik(plats); else s?.h('butik_oppnad', { plats }); } catch { /* ok */ } };

// ---------- köpen (StoreKit 2 via @capgo/native-purchases) ----------
// Produkterna skapas i App Store Connect med asc/asc-iap.mjs (id io.eightbitcat.fitnesstycoonidlegym.<nyckel>).
// once = engångsköp (går att återställa), annars förbrukningsköp. usd = reservpris innan App Store svarat.
export const PRODUKTER = {
  vip: { usd: '$19.99', kr: 199, once: true, ikon: 'vip', namn: ['VIP Club', 'VIP-klubben'], text: ['Everything: the Gold Card, 500 diamonds, two golden dumbbells and a personal trainer included.', 'Allt: Guldkortet, 500 diamanter, två guldhantlar och en personlig tränare ingår.'], marke: ['Everything', 'Allt'] },
  guldkort: { usd: '$4.99', kr: 49, once: true, ikon: 'kassa', namn: ['Gold Card', 'Guldkortet'], text: ['Double income forever, and the till holds twice as long while you are away.', 'Dubbla intäkter för alltid, och kassan rymmer dubbelt så länge när du är borta.'] },
  startpaket: { usd: '$1.99', kr: 19, once: true, ikon: 'startpaket', namn: ['Starter Pack', 'Nybörjarpaketet'], text: ['5,000 coins, 50 diamonds and a golden dumbbell for the gym.', '5 000 mynt, 50 diamanter och en guldhantel till gymmet.'], marke: ['Starter', 'Start'] },
  shake: { usd: '$0.99', kr: 10, ikon: 'diamant', dia: 40, namn: ['Protein Shake', 'Proteinshake'], text: ['40 diamonds.', '40 diamanter.'] },
  burkS: { usd: '$2.99', kr: 29, ikon: 'proteinburk', dia: 120, namn: ['Small Protein Tub', 'Liten proteinburk'], text: ['120 diamonds.', '120 diamanter.'] },
  burkM: { usd: '$5.99', kr: 59, ikon: 'proteinburk', dia: 300, namn: ['Protein Tub', 'Proteinburk'], text: ['300 diamonds.', '300 diamanter.'] },
  burkL: { usd: '$11.99', kr: 119, ikon: 'proteinburk', dia: 750, namn: ['Giant Protein Tub', 'Jätteburk protein'], text: ['750 diamonds for turbo, coins and gold decor.', '750 diamanter till turbo, mynt och guldprylar.'], marke: ['Best value', 'Bäst värde'] },
};
const PFX = BUNDLE + '.';
const TESTKOP = Q.has('testkop');
const NP = () => plug('NativePurchases');
export const kanKopa = () => !!NP() || TESTKOP;
const priser = {};
export const prisText = (k) => priser[k] || (NP() ? '...' : PRODUKTER[k].usd);   // kopkollen: inget pris förrän App Store har svarat
let ge = () => false, harTx = () => false, sparaTx = () => {}, agt = () => false;
// spel.js talar om hur ett köp ges, vilka transaktioner som redan bokförts och vilka engångsköp spelaren äger
export function kopKopplingar(o){ ge = o.ge; harTx = o.harTx; sparaTx = o.sparaTx; agt = o.agt; }
function bokfor(tx){
  const id = String(tx?.productIdentifier || '');
  if(!id.startsWith(PFX)) return null;
  const k = id.slice(PFX.length);
  if(!PRODUKTER[k] || tx.revocationDate) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if(tid && harTx(tid)) return null;
  const ok = ge(k);
  if(tid) sparaTx(tid);
  return ok ? k : null;
}
let kopPagar = false;
// → 'ok' | 'avbrutet' | 'vantar' | 'fel' | 'web' | 'agt'
export async function kop(k, plats){
  const p = PRODUKTER[k]; if(!p) return 'fel';
  if(p.once && agt(k)) return 'agt';
  try { st8()?.kopStart(k, plats); } catch { /* ok */ }
  const np = NP();
  if(!np){ if(TESTKOP){ ge(k); try { st8()?.kop(k, p.kr, 'SEK', plats); } catch { /* ok */ } return 'ok'; } return 'web'; }
  kopPagar = true;
  try {
    const tx = await np.purchaseProduct({ productIdentifier: PFX + k, productType: 'inapp', quantity: 1, isConsumable: !p.once });
    if(!bokfor(tx) && !tx?.transactionId) ge(k);
    try { st8()?.kop(k, parseFloat(String(prisText(k)).replace(/[^0-9.,]/g, '').replace(',', '.')) || p.kr, String(prisText(k)).replace(/[0-9.,\s]/g, '').slice(0, 3) || 'USD', plats); } catch { /* ok */ }
    return 'ok';
  } catch(e){
    const m = String(e?.message || e || '');
    const r = /pending|deferred/i.test(m) ? 'vantar' : /cancel/i.test(m) ? 'avbrutet' : 'fel';
    try { if(r === 'avbrutet') st8()?.kopAvbrutet(k, plats, 'avbrot'); else if(r === 'vantar') st8()?.kopVantar(k, plats); else st8()?.kopFel(k, plats, m.slice(0, 80)); } catch { /* ok */ }
    return r;
  } finally { kopPagar = false; }
}
// → antal engångsköp som kom tillbaka, eller 'web' / 'fel'
export async function aterstall(tyst = false){
  const np = NP();
  if(!np) return TESTKOP ? 0 : 'web';
  try {
    if(!tyst){ await np.restorePurchases(); try { st8()?.aterstall(); } catch { /* ok */ } }
    const r = await np.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0; for(const tx of r?.purchases || []) if(bokfor(tx)) n++;
    return n;
  } catch { return 'fel'; }
}
export function startaButik(nar){
  const np = NP(); if(!np) return;
  try { np.addListener?.('transactionUpdated', (tx) => { const k = bokfor(tx); if(k){ if(!kopPagar) h('kop'); nar?.(k); } }); } catch { /* ok */ }
  np.getProducts({ productIdentifiers: Object.keys(PRODUKTER).map(k => PFX + k), productType: 'inapp', vantaTills: true })
    .then((r) => { for(const pr of r?.products || []){ const k = String(pr.identifier || pr.productIdentifier || '').slice(PFX.length);
      if(PRODUKTER[k] && pr.priceString){ priser[k] = String(pr.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); } } nar?.(null); })
    .catch(() => {});
  setTimeout(() => { aterstall(true).then((n) => { if(n > 0) nar?.(null); }).catch(() => {}); }, 3000);
}

// ---------- betygsfrågan (Apples egen ruta, bara i glada ögonblick) ----------
const RK = 'fitnesstycoon.betyg';
export function gladtOgonblick(varfor, speldagar){
  let s = {}; try { s = JSON.parse(localStorage.getItem(RK) || '{}') || {}; } catch { /* ok */ }
  s.glad = (s.glad | 0) + 1;
  const P = plug('InAppReview') || window.__betygTest;
  const ok = P?.requestReview && (speldagar >= 3 || s.glad >= 3) && !(s.sist && Date.now() - s.sist < 120 * DAG);
  if(ok){ s.sist = Date.now(); s.varfor = String(varfor).slice(0, 16); try { st8()?.betyg('visad'); } catch { /* ok */ }
    setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* ok */ } }, 1800); }
  try { localStorage.setItem(RK, JSON.stringify(s)); } catch { /* ok */ }
  return !!ok;
}
export function betygKnapp(){ try { st8()?.betyg('knapp'); } catch { /* ok */ } oppna(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); }

// ---------- länkar, «Fler spel» och delning ----------
export function oppna(url){ try { window.open(url, '_blank'); } catch { /* ok */ } }
export const integritetUrl = () => WEB + 'spel/privacy.html';
const RESERV = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6846571385', sv: 'Cafe Tycoon', en: 'Cafe Tycoon' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6848601191', sv: 'Dawnkeep Heroes', en: 'Dawnkeep Heroes' },
  { id: '6849155141', sv: 'Museum Tycoon: Dino Bones', en: 'Museum Tycoon: Dino Bones' },
].filter(g => g.id !== APP_STORE_ID);
const storeUrl = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=${STATS_APP}-flerspel&mt=8`;
let fler = null, hamtar = false;
export function flerSpel(){
  if(!fler && !hamtar && window.flerspel8){ hamtar = true;
    window.flerspel8.hamta({ app: STATS_APP, bundle: BUNDLE, reserv: RESERV.map(g => ({ id: g.id, bundle: '', namn: g[LANG] || g.en, ikon: '', url: storeUrl(g.id) })) })
      .then((l) => { if(Array.isArray(l) && l.length) fler = l.filter(a => a.id !== APP_STORE_ID && a.bundle !== BUNDLE); }).catch(() => {}).finally(() => { hamtar = false; }); }
  return fler || RESERV.map(g => ({ id: g.id, namn: g[LANG] || g.en, ikon: '', url: storeUrl(g.id) }));
}
const IKONER = {};
export function flerIkon(a, px = 22){
  if(IKONER[a.id] !== undefined) return IKONER[a.id];
  IKONER[a.id] = null; if(!a.ikon) return (IKONER[a.id] = false);
  const im = new Image();
  im.onload = () => { const c = document.createElement('canvas'); c.width = px; c.height = px; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(im, 0, 0, px, px); IKONER[a.id] = c; };
  im.onerror = () => { IKONER[a.id] = false; }; im.src = a.ikon; return null;
}
export function oppnaSpel(a){ try { st8()?.flerSpel(String(a.namn || a.id).toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30)); } catch { /* ok */ } oppna(a.url || storeUrl(a.id)); }
export function dela(){
  const kod = vanner.kod();
  const text = L(['Turn a worn basement gym into the best fitness club in town with me in Fitness Tycoon: Idle Gym!', 'Bygg upp ett slitet källargym till stadens bästa träningsklubb med mig i Fitness Tycoon: Idle Gym!']) + (kod ? ' ' + L(['My friend code: {0}', 'Min kompiskod: {0}'], kod) : '');
  if(window.flerspel8) return window.flerspel8.dela({ id: APP_STORE_ID, titel: 'Fitness Tycoon: Idle Gym', text });
  return Promise.resolve('avbruten');
}
// Före och efter (s8): bilden som en png-fil med texten, om telefonen kan dela filer (Web Share med files).
// Annars delas bara texten och länken (Share-pluginen eller urklipp), som Bjud in. Filen görs synkront (toDataURL),
// så att delningen ligger kvar i samma tryck: iOS vill att navigator.share körs direkt på användarens tryck.
export function delaBild(canvas, text, namn = 'fitness-tycoon.png'){
  const url = `https://apps.apple.com/app/id${APP_STORE_ID}`;
  try {
    const b64 = canvas.toDataURL('image/png').split(',')[1], bin = atob(b64), u8 = new Uint8Array(bin.length);
    for(let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const fil = new File([u8], namn, { type: 'image/png' });
    if(navigator.canShare && navigator.share && navigator.canShare({ files: [fil] }))
      return navigator.share({ files: [fil], text: `${text} ${url}` }).then(() => 'delad', (e) => /cancel|abort/i.test(String(e && (e.message || e.name))) ? 'avbruten' : 'fel');
  } catch { /* faller tillbaka på texten */ }
  if(window.flerspel8) return window.flerspel8.dela({ id: APP_STORE_ID, titel: 'Fitness Tycoon: Idle Gym', text });
  return Promise.resolve('avbruten');
}

// ---------- notiser ----------
// Lokala, schemalagda när appen går i bakgrunden: kassan är full, dagens VIP-gäst, gåvan, och en påminnelse
// efter 3 och 7 dagar. Högst 2 per dag, aldrig 21–08, inget efter 14 dagar. Push-koden skickas till vår server.
const NK = 'fitnesstycoon.notis';
const TESTN = Q.has('testnotis');
const LN = () => plug('LocalNotifications') || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plug('PushNotifications');
const N = (() => { try { return { fragad: false, token: '', timme: 18, ...JSON.parse(localStorage.getItem(NK) || '{}') }; } catch { return { fragad: false, token: '', timme: 18 }; } })();
const sparaN = () => { try { localStorage.setItem(NK, JSON.stringify(N)); } catch { /* ok */ } };
const IDS = { kassa: 601, morgon: 602, gava: 603, tre: 604, sju: 605 };
const tillat = (ms) => { const d = new Date(ms); if(d.getHours() >= 21){ d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if(d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); };
const kl = (dagar, t, m = 0) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(t, m, 0, 0); return d.getTime(); };
let lage = () => ({});
// lage() → { kassaFull: ms|null, gym, ko: antal som brukar stå i kö }
export function notisPlan(t = Date.now()){
  const s = lage(), ut = [], tim = Math.min(20, Math.max(9, N.timme | 0));
  if(s.kassaFull && s.kassaFull > t + 30 * 60e3) ut.push({ id: IDS.kassa, prio: 0, t: s.kassaFull, body: L(['The till is full! {0} coins are waiting at {1}.', 'Kassan är full! {0} mynt väntar på {1}.'], s.kassaSumma || '', s.gym) });
  ut.push({ id: IDS.morgon, prio: 1, t: kl(1, Math.min(tim, 9), 0), body: L(['The morning session is starting – {0} members are waiting at the door.', 'Morgonpasset börjar – {0} medlemmar står i kö vid dörren.'], Math.max(3, s.ko | 0)) });
  ut.push({ id: IDS.gava, prio: 2, t: kl(2, tim, 5), body: L(['Your daily gift is waiting at {0}.', 'Dagens gåva väntar på {0}.'], s.gym) });
  const server = !!(N.token && !N.av);
  if(!server) ut.push({ id: IDS.tre, prio: 2, t: kl(3, tim, 10), body: L(['Your members miss you! The treadmills are waiting at {0}.', 'Medlemmarna saknar dig! Löpbanden väntar på {0}.'], s.gym) });
  if(!server) ut.push({ id: IDS.sju, prio: 2, t: kl(7, tim, 10), body: L(['The gym is just as you left it. Welcome back to {0}!', 'Gymmet står precis som du lämnade det. Välkommen tillbaka till {0}!'], s.gym) });
  for(const n of ut){ n.t = tillat(n.t); n.title = 'Fitness Tycoon'; }
  const perDag = new Map(), beh = [];
  for(const n of ut.sort((a, b) => a.prio - b.prio)){ const d = new Date(n.t).toDateString(), c = perDag.get(d) || 0; if(c < 2){ perDag.set(d, c + 1); beh.push(n); } }
  return beh.filter(n => n.t > t && n.t < t + 14 * DAG).sort((a, b) => a.t - b.t);
}
async function harLov(){ const ln = LN(); if(!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function rensa(){ const ln = LN(); if(!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map(id => ({ id })) }); } catch { /* ok */ } }
async function schemalagg(){
  const ln = LN(); if(!ln?.schedule || N.av || !(await harLov())) return;
  try { await rensa(); const l = notisPlan(); if(l.length) await ln.schedule({ notifications: l.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: new Date(n.t), allowWhileIdle: true } })) }); }
  catch(e){ console.warn('notiser:', e?.message || e); }
}
let serverInfo = () => ({});
// «jag är här» till gym.8bitcat.io: språk, pushkod (null = notiser av), betyg och svit. Servern skickar
// kom tillbaka-push efter 3/7/14 dagar och «din kompis tränar nu» till kompisarna. Kastar aldrig.
// Varje /reg och /dag är en skrivning på servern, så de glesas ut (21 dec: /reg + /dag var 10:e sekund medan någon
// spelade gav 54 645 skrivningar på en dag och drog kontot över Cloudflares gratisgräns):
//   /reg  en gång per sessionsstart (appstart, eller tillbaka efter minst 30 minuter), direkt när namn, språk eller
//         pushkod ändrats, och högst var 10:e minut när bara rang (betyget, som kan vippa 2,9 ↔ 3,0) eller svit ändrats
//         (de följer också med /dag). Misslyckas det försöker den igen tidigast om 10 minuter.
//   /dag  högst en gång per 10 minuter, och när appen göms, om dagens tal ändrats. En ny dag skickas direkt.
const DAG_PAUS = 10 * 60e3, REG_OMFORSOK = 10 * 60e3, NY_SESSION = 30 * 60e3;
let regSkickad = null, regId = null, regT = 0, regFel = 0, regPagar = false, dagSkickad = { dag: '', idag: 0, t: 0 }, gomdSedan = 0;
export const serverRaknare = { reg: 0, dag: 0 };   // för testet: så många gånger tillServern skickat
export function tillServern(o = {}){
  try {
    const i = serverInfo() || {}, nu = Date.now();
    const reg = { namn: i.namn, sprak: LANG, token: N.token && !N.av ? N.token : null, rang: i.stjarnor | 0, streak: i.svit | 0 };
    const nyckel = JSON.stringify({ ...reg, rang: 0 }), id = JSON.stringify([reg.namn, reg.sprak, reg.token]);   // betyget går upp och ner och följer ändå med /dag: det ger aldrig ett eget /reg
    // tips = söndagens lyftpoäng (s6, 0–99): servern höjer talet samma dag men sänker det aldrig. o.nu skickar direkt när
    // poängen har höjts (högst tre försök per söndag), annars följer den med som vanligt.
    const dagen = () => {
      const tips = Math.min(99, i.tips | 0);
      if(!(i.idag > 0) && !(tips > 0)) return;
      const d = new Date(), dag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const nyDag = dag !== dagSkickad.dag, andrad = i.idag !== dagSkickad.idag || tips > (dagSkickad.tips | 0);
      if(!nyDag && !(andrad && (o.gomd || o.nu || nu - dagSkickad.t >= DAG_PAUS))) return;
      dagSkickad = { dag, idag: i.idag, tips, t: nu }; serverRaknare.dag++;
      vanner.rapportera({ dag, stjarnor: Math.min(99, i.idag | 0), tips, streak: i.svit | 0, rang: i.stjarnor | 0 });
    };
    const skickaReg = regSkickad === null || id !== regId || (nyckel !== regSkickad && nu - regT >= DAG_PAUS);
    if(skickaReg && !regPagar && nu - regFel >= REG_OMFORSOK){
      regPagar = true; serverRaknare.reg++;
      vanner.reg(reg).then((r) => { if(r){ regSkickad = nyckel; regId = id; regT = Date.now(); } else regFel = Date.now(); }).catch(() => { regFel = Date.now(); })
        .finally(() => { regPagar = false; dagen(); });
    } else dagen();
  } catch { /* inget nät */ }
}
async function registreraPush(){ const pn = PN(); if(!pn) return; try { const p = await pn.checkPermissions(); if(p?.receive === 'prompt') await pn.requestPermissions(); if((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ } }
export const kanFraga = () => !N.fragad && !!LN();
export async function fragaNotis(){
  const ln = LN(); if(N.fragad) return; N.fragad = true; sparaN(); if(!ln) return;
  try { if((await ln.checkPermissions())?.display === 'prompt'){ const r = await ln.requestPermissions(); h(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registreraPush();
}
export function nejNotis(){ N.fragad = true; N.av = true; sparaN(); h('notis_nej'); }
export const notisPa = () => N.fragad && !N.av;
export function satNotis(pa){ N.av = !pa; sparaN(); if(pa){ if(!N.fragad) fragaNotis(); else registreraPush(); } else rensa(); tillServern(); }
export function startaNotiser(o){
  lage = o.lage; serverInfo = o.serverInfo || serverInfo;
  const ln = LN(), pn = PN();
  N.timme = new Date().getHours(); sparaN();
  if(ln?.addListener) ln.addListener('localNotificationActionPerformed', () => { h('notis_oppnad'); o.oppnad?.(); });
  if(pn?.addListener){
    pn.addListener('registration', (tok) => { if(tok?.value){ N.token = tok.value; sparaN(); tillServern(); } });
    pn.addListener('pushNotificationActionPerformed', () => { h('notis_oppnad'); o.oppnad?.(); });
    if(N.fragad && !N.av) registreraPush();
  }
  document.addEventListener('visibilitychange', () => {
    if(document.hidden){ gomdSedan = Date.now(); schemalagg(); tillServern({ gomd: true }); }
    else { if(gomdSedan && Date.now() - gomdSedan >= NY_SESSION) regSkickad = null;   // tillbaka efter en paus = ny session: «jag är här» igen
      rensa(); tillServern(); } });
  rensa(); tillServern();
}

// ---------- självuppdatering (@capgo/capacitor-updater i manuellt läge) ----------
// version.json på webben säger vilken spelversion som gäller; ett nyare paket hämtas och används vid nästa start.
const UPD = () => plug('CapacitorUpdater');
const nyare = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for(let i = 0; i < 3; i++) if((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
let letar = false;
async function leta(){
  const U = UPD(); if(!U || letar) return; letar = true;
  try {
    const r = await fetch(WEB + 'version.json?t=' + Date.now(), { cache: 'no-store' }); if(!r.ok) return;
    const { version: v, zip, sha256 } = await r.json();
    if(!v || !zip || !/^[0-9a-f]{64}$/.test(sha256 || '') || !nyare(v, VERSION)) return;
    const lista = (await U.list())?.bundles || [];
    let paket = lista.find(b => b.version === v && b.status !== 'error');
    if(!paket) paket = await U.download({ url: WEB + zip, version: v, checksum: sha256 });
    if(paket?.id) await U.next({ id: paket.id });
  } catch(e){ console.warn('självuppdatering:', e?.message || e); } finally { letar = false; }
}
export function startaUppdatering(){
  const U = UPD(); if(!U) return;
  try { U.notifyAppReady(); } catch { /* ok */ }
  setTimeout(leta, 3000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) leta(); });
}
