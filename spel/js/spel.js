// Fitness Tycoon: Idle Gym – spelet. Du tar över ett slitet källargym och ställer själv ut receptionen, maskinerna och
// ytorna på golvet. Medlemmarna blippar in, tränar, betalar och blir synligt starkare. Lokalen byggs ut i steg.
// Allt ritas i Drömgården-stilen (grafik.js): 1 bildpunkt = 2×2 CSS-pixlar.
import { L, LANG, LANGS, langName, setLang } from './i18n.js';
import { ljudStart, ljud, musik, musikFart, installning, harMusik, satt as sattLjud } from './ljud.js';
import { VERSION } from './config.js';
import * as G from './grafik.js';
import { GAMLA, sattPriser, SLIP_MAX, SLIP_INK, slipPrisFor, bortaMin, SAKER, KATEGORIER, prisFor, uppPris, NIVA_INK, NIVA_TID, NIVANAMN, PERSONAL, personalPris, NAMN_PERSONAL, LOKALER, KASSA, malNr, gymNiva, DAGKORT, dagMynt, NAMN, STEG_XP, STEGNAMN, TYPIKON, TYPNAMN, MAL, STJARNMAL, HANDELSER, HAND_ROTATION, HAND_DIA, TEMA } from './data.js';
import * as PL from './plattform.js';

const Q = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
const cv = document.getElementById('spel'), g = cv.getContext('2d');
const FONT = '"Pix", system-ui, sans-serif';
const TS = 32;                         // en ruta i CSS-pixlar
const YTOR = ['yoga', 'pump', 'hyrox', 'omkl', 'spin', 'boxring'];
const LOT_C = 24, LOT_R = 26, IX = 4, IY = 4, TROTT = 22;
let W = 390, H = 844, DPR = 1, ST = 0, SB = 0;
const saDiv = document.createElement('div');
saDiv.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);pointer-events:none;visibility:hidden';
document.body.appendChild(saDiv);
function storlek(){
  W = window.innerWidth; H = window.innerHeight; DPR = Math.min(3, window.devicePixelRatio || 1);
  if(typeof R !== 'undefined') R.zoom = snapZoom(R.zoom);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const cs = getComputedStyle(saDiv); ST = Math.max(parseFloat(cs.paddingTop) || 0, Q.has('notch') ? 47 : 0) | 0; SB = Math.max(parseFloat(cs.paddingBottom) || 0, Q.has('notch') ? 34 : 0) | 0;
  klampKamera();
}
window.addEventListener('resize', storlek);

// ---------- sparad data ----------
const KEY = 'fitnesstycoon.spel';
const idag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const SMEK_A = ['Swift', 'Strong', 'Happy', 'Brave', 'Sunny', 'Mighty', 'Lucky', 'Bold', 'Rapid', 'Cosy'], SMEK_B = ['Otter', 'Moose', 'Panda', 'Tiger', 'Falcon', 'Badger', 'Lynx', 'Bear', 'Hare', 'Wolf'];
function nyttSpel(){
  return { v: 2, mynt: 150, dia: 10, tjanat: 0, inTotal: 0, lokal: 0, mal: 0, kassa: 0, nid: 3,
    saker: [ { u: 1, id: 'bank', x: IX + 4, y: IY + 1, n: 1 }, { u: 2, id: 'lopband', x: IX + 5, y: IY + 1, n: 1, trasig: 1 } ],
    personal: {}, medl: [], pol: [], guide: { steg: 0, klar: false },
    dag: { senast: '', kort: 0, svit: 0, tagen: true, forra: '' }, utm: null,
    sist: Date.now(), ips: 0, turbo: 0, kop: {}, tx: [], sessioner: 0, speldagar: 0, forstaDag: idag(), sistDag: '',
    startpaket: { visad: 0 }, notisFragad: false, glad: 0, gymNamn: 'Pump Club', smek: SMEK_A[Math.floor(Math.random() * 10)] + ' ' + SMEK_B[Math.floor(Math.random() * 10)],
    utmKlara: 0, idagIn: 0, idagDag: '', gratisStaty: 0, gratisPT: 0, nyttMarke: {}, tips: {},
    stj: null, stjKort: [], stjNasta: 0, stjDag: { dag: '', n: 0 }, kedja: 0, hand: null, pokaler: [], tema: { golv: null, vagg: null, kopt: {} } };
}
let S;
const befintlig = (() => { try { return !!localStorage.getItem(KEY); } catch { return false; } })();
try { S = Object.assign(nyttSpel(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch { S = nyttSpel(); }
// En sparfil från före balansen (v 1): inget pris på det som redan var upplåst höjs, och det som är köpt säljs för minst lika mycket (s.g).
// Bortatiden före uppdateringen betalas som förut, en gång (S.bortaForut). Diamanterna spelaren redan hade räcker till lika stora myntpåsar
// som förut, 2 timmars intäkt (S.paseForut = antalet), och golv och väggar kostar som förut (S.temaForut).
function flyttaSpar(){
  if(S.v === 1){ S.fast = { niva: gymNiva(S.mal), lokal: S.lokal, mal: S.mal }; for(const s of S.saker) if((GAMLA.saker[s.id] || 0) > (SAKER[s.id].pris || 0)) s.g = GAMLA.saker[s.id]; S.bortaForut = true; S.temaForut = true; S.paseForut = Math.floor(S.dia / 25); S.v = 2; }
  sattPriser(S.fast, S.temaForut);
}
flyttaSpar();
function spara(){ S.sist = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S, (k, v) => k.startsWith('_') ? undefined : v)); } catch { /* fullt */ } }

// ---------- körtid ----------
const R = { folk: [], pers: [], pop: [], modal: null, kn: [], place: null, cam: { x: 0, y: 0 }, t: 0, spawn: 2, tick: 0, betyg: 3, ipsAcc: 0, ipsT: 0,
  scroll: 0, scrollMax: 0, toast: null, fyrverk: [], flik: 'maskin', ledsen: 0, fokus: null, guideMedlem: null, zoom: 1, damm: [], bu: null, glid: null, spoken: [], mynt: [], flygSumma: 0, visMynt: null, myntStuds: 0 };
const lok = () => LOKALER[S.lokal];
const IC = () => lok().c, IR = () => lok().r;
const DX = () => IX + 1;                            // dörren: kolumn
const dorrIn = () => ({ x: DX(), y: IY + IR() - 1 });
const niva = () => gymNiva(S.mal);
const fmt = (n) => { n = Math.floor(n); if(n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B'; if(n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M'; if(n >= 1e4) return Math.floor(n / 1e3) + 'K'; return n.toLocaleString(LANG === 'sv' ? 'sv-SE' : 'en-US'); };
const antal = (id) => S.saker.filter(s => s.id === id).length;
const har = (id) => S.saker.some(s => s.id === id && !s.trasig);
const kopt = (k) => !!S.kop[k] || (k === 'guldkort' && !!S.kop.vip);
const turboPa = () => S.turbo > Date.now();
const kedjaMult = () => 1 + 0.25 * (S.kedja || 0);   // gymkedjan (s4): +25 % intäkt per gym i kedjan, för alltid
const inkMult = () => (kopt('guldkort') ? 2 : 1) * (S.turbo > Date.now() ? 2 : 1) * kedjaMult();
const kassaTim = () => KASSA[S.kassa].tim * (kopt('guldkort') ? 2 : 1);
// bortaintäkten i mynt: gymmets intäkt per sekund × minuterna i data.js BORTA, upp till kassaskåpets tak (sekunder)
const bortaMynt = (ips, borta, tak) => Math.round(ips * 60 * bortaMin(Math.min(borta, tak) / 3600));
// det en maskin betalar: nivån och finslipningen
const sakInk = (s, n = s.n, f = s.f || 0) => SAKER[s.id].ink * NIVA_INK[n] * (n >= 3 ? 1 + SLIP_INK * f : 1);
const slipPris = (s) => SAKER[s.id].ink && s.n >= 3 && (s.f || 0) < SLIP_MAX ? slipPrisFor(s.id, s.f || 0) : null;
function slipa(s){ const p = slipPris(s); if(p == null || S.mynt < p) return false; S.mynt -= p; s.f = (s.f || 0) + 1; return true; }
// Högst ett erbjudande per spelpass, räknat över alla sorter: startpaketet, bortarutan, nya nivån och väggen. Medan startpaketet gäller är det passets.
const erbjFritt = (k) => !R.erbj && (k === 'startpaket' || (!startpaketAktivt() && !startpaketDags()));
const startpaketDags = () => !S.startpaket.visad && !S.kop.startpaket && S.sessioner >= 3 && S.lokal >= 1;

// ---------- rutnätet ----------
function occ(){
  const m = new Map();
  for(const s of S.saker){ const d = SAKER[s.id]; for(let j = 0; j < d.h; j++) for(let i = 0; i < d.w; i++) m.set((s.x + i) + ',' + (s.y + j), s); }
  return m;
}
let OCC = occ();
const inne = (x, y) => x >= IX && y >= IY && x < IX + IC() && y < IY + IR();
const fri = (x, y, O = OCC) => inne(x, y) && !O.has(x + ',' + y);
function bfs(fx, fy, O = OCC){                   // avstånd från (fx,fy) till alla fria rutor
  const D = new Map(), q = [[fx, fy]]; D.set(fx + ',' + fy, 0);
  while(q.length){ const [x, y] = q.shift(), d = D.get(x + ',' + y);
    for(const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]){ const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if(D.has(k) || !fri(nx, ny, O)) continue; D.set(k, d + 1); q.push([nx, ny]); } }
  return D;
}
function vag(fx, fy, tx, ty){                    // kortaste väg (lista med rutor) eller null
  fx = Math.floor(fx); fy = Math.floor(fy);
  if(fx === tx && fy === ty) return [];
  const prev = new Map(), q = [[fx, fy]]; prev.set(fx + ',' + fy, null);
  while(q.length){ const [x, y] = q.shift(); if(x === tx && y === ty) break;
    for(const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]){ const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if(prev.has(k) || !(fri(nx, ny) || (nx === tx && ny === ty))) continue; prev.set(k, [x, y]); q.push([nx, ny]); } }
  if(!prev.has(tx + ',' + ty)) return null;
  const ut = []; let c = [tx, ty]; while(c && !(c[0] === fx && c[1] === fy)){ ut.push({ x: c[0] + 0.5, y: c[1] + 0.5 }); c = prev.get(c[0] + ',' + c[1]); }
  return ut.reverse();
}
// rutorna runt en sak som går att stå på, närmast framsidan först
function tillgang(s, D){
  const d = SAKER[s.id], ut = [];
  for(let i = 0; i < d.w; i++) ut.push([s.x + i, s.y + d.h]);
  for(let j = d.h - 1; j >= 0; j--){ ut.push([s.x - 1, s.y + j]); ut.push([s.x + d.w, s.y + j]); }
  for(let i = 0; i < d.w; i++) ut.push([s.x + i, s.y - 1]);
  return ut.filter(([x, y]) => fri(x, y) && (!D || D.has(x + ',' + y)));
}
const recFram = (s) => ({ x: s.x + 1, y: s.y + 2 });
// går det att ställa saken här? (inom lokalen, inget i vägen, dörren och receptionens framsida fria, allt nåbart)
function kanStalla(id, x, y, ignorera){ return !varforInte(id, x, y, ignorera); }
// varför saken inte får stå här: 'upptagen', 'dorr' eller 'vag' (null = den får stå här)
function varforInte(id, x, y, ignorera){
  const d = SAKER[id];
  for(let j = 0; j < d.h; j++) for(let i = 0; i < d.w; i++){ const k = (x + i) + ',' + (y + j); if(!inne(x + i, y + j)) return 'upptagen'; const o = OCC.get(k); if(o && o !== ignorera) return 'upptagen'; }
  const O = new Map(OCC); if(ignorera){ for(const [k, v] of [...O]) if(v === ignorera) O.delete(k); }
  const ny = { id, x, y }; for(let j = 0; j < d.h; j++) for(let i = 0; i < d.w; i++) O.set((x + i) + ',' + (y + j), ny);
  const di = dorrIn(); if(O.has(di.x + ',' + di.y)) return 'dorr';
  const D = bfs(di.x, di.y, O);
  const alla = S.saker.filter(s => s !== ignorera).concat([ny]);
  for(const s of alla){
    if(s.id === 'reception'){ const f = recFram(s); if(!D.has(f.x + ',' + f.y)) return 'vag'; continue; }
    const sd = SAKER[s.id]; let ok = false;
    const kand = []; for(let i = 0; i < sd.w; i++){ kand.push([s.x + i, s.y + sd.h], [s.x + i, s.y - 1]); } for(let j = 0; j < sd.h; j++){ kand.push([s.x - 1, s.y + j], [s.x + sd.w, s.y + j]); }
    for(const [kx, ky] of kand) if(D.has(kx + ',' + ky)){ ok = true; break; }
    if(!ok) return 'vag';
  }
  return null;
}
const VARFOR = { upptagen: ['Something is already standing there.', 'Där står redan något.'], dorr: ['It would block the door.', 'Den skulle stänga dörren.'], vag: ['It would block the way for the members.', 'Den skulle stänga vägen för medlemmarna.'] };
function forstaPlats(id){
  const d = SAKER[id];
  for(let y = IY; y <= IY + IR() - d.h; y++) for(let x = IX; x <= IX + IC() - d.w; x++) if(kanStalla(id, x, y)) return { x, y };
  return null;
}

// ---------- ekonomi ----------
function ge(m = 0, d = 0, var_){
  S.mynt += m; S.dia += d; if(m > 0 && var_ === 'drift'){ S.tjanat += m; R.ipsAcc += m; }   // bara gymmets egna intäkter räknas som intäkt per sekund
}
function popText(x, y, text, farg = '#f6d050', ik){ R.pop.push({ x, y, text, farg, ik, t: 0 }); }
function trivsel(){ let t = 0; for(const s of S.saker) t += SAKER[s.id].trivsel || 0; if(S.personal.stad) t += 2; return t; }
function rakna_betyg(){
  const b = 2.8 + Math.min(1.5, trivsel() * 0.09) + Math.min(0.6, S.saker.filter(s => SAKER[s.id].ink).length * 0.06) - Math.min(0.9, S.pol.length * 0.12) - Math.min(0.8, R.ledsen * 0.25);
  R.betyg = Math.max(1, Math.min(5, b));
}
// vilka önskningar som går att uppfylla nu: typ → lista med { s, plats }
function utbud(){
  const U = {};
  for(const s of S.saker){ const d = SAKER[s.id]; if(!d.typ || s.trasig) continue;
    if(d.larare && !R.pers.some(p => p.roll === d.larare && p.omrade === s)) continue;
    (U[d.typ] = U[d.typ] || []).push(s); }
  return U;
}
function platser(s){ const d = SAKER[s.id]; return d.platser || [[d.w / 2, d.h - 0.1, 'sta']]; }
function upptagen(s, i){ return R.folk.some(f => f.sak === s && f.plats === i); }
function ledigPlats(s){ const p = platser(s); for(let i = 0; i < p.length; i++) if(!upptagen(s, i)) return i; return -1; }

// ---------- medlemmar ----------
function nyMedlem(){
  // stamkunder kommer tillbaka och fortsätter bli starkare; nya kommer till när gymmet växer
  if(stjVantar()) return S.stj;   // stjärnmedlemmen (s2) går före
  const tak = 8 + niva() * 5 + S.lokal * 6;
  let m;
  const ute = S.medl.filter(x => !R.folk.some(f => f.m === x));
  if(S.medl.length < tak && (Math.random() < 0.45 || !ute.length)){
    m = { n: NAMN[Math.floor(Math.random() * NAMN.length)], l: G.slumpLook(), xp: 0, b: 0, g: 0 };
    S.medl.push(m);
  } else m = ute[Math.floor(Math.random() * ute.length)];
  return m;
}
const steg = (m) => m.xp >= STEG_XP[2] ? 2 : m.xp >= STEG_XP[1] ? 1 : 0;
function spawna(vidDorren){
  const m = nyMedlem(); if(!m) return;
  const vanster = Math.random() < 0.5;
  const f = { m, x: vanster ? -0.5 : LOT_C + 0.5, y: TROTT + 0.5, vag: [], ts: 'in', t: 0, fi: Math.random() * 4, pass: 2 + Math.floor(Math.random() * 2), sak: null, plats: -1, onskan: null, vant: 0, dir: vanster ? 3 : 2 };
  if(m === S.stj) f.pass = Math.max(1, m.krav - m.har);   // stjärnmedlemmen stannar tills målet är nått (s2)
  f.vag = utvag().reverse().concat([{ x: dorrIn().x + 0.5, y: dorrIn().y + 0.5 }]);
  f.vag.unshift({ x: DX() + 0.5, y: TROTT + 0.5 });
  // guidens första medlem står redan utanför dörren och går rakt in (annars väntade guiden 11 s på någon från gatan)
  if(vidDorren){ f.x = DX() + 0.5; f.y = IY + IR() + 0.5; f.dir = 1; f.vag = [{ x: dorrIn().x + 0.5, y: dorrIn().y + 0.5 }]; }
  R.folk.push(f);
  return f;
}
function utvag(){ return [{ x: DX() + 0.5, y: IY + IR() + 0.5 }, { x: DX() + 0.5, y: TROTT - 0.5 }, { x: DX() + 0.5, y: TROTT + 0.5 }]; }
function gaTill(f, tx, ty, slut){
  const v = vag(f.x, f.y, tx, ty); if(!v) return false;
  f.vag = v; if(slut) f.vag.push(slut); return true;
}
function valjOnskan(f){
  const U = utbud(), typer = Object.keys(U);
  if(!typer.length) return false;
  // hellre en typ som har en ledig plats
  const lediga = typer.filter(t => U[t].some(s => ledigPlats(s) >= 0));
  const lista = lediga.length && Math.random() < 0.8 ? lediga : typer;
  f.onskan = lista[Math.floor(Math.random() * lista.length)];
  if(!S.guide.klar && S.guide.steg <= 4 && har('bank')) f.onskan = 'bank';
  if(f.m === S.stj) f.onskan = STJARNMAL[S.stj.mal].typ;   // stjärnmedlemmen vill bara sitt mål (s2)
  return true;
}
function sokPlats(f){
  const U = utbud()[f.onskan] || [];
  const D = bfs(Math.floor(f.x), Math.floor(f.y));
  let bast = null, bd = 1e9;
  for(const s of U){ const i = ledigPlats(s); if(i < 0) continue; const t = tillgang(s, D); if(!t.length) continue;
    const dd = D.get(t[0][0] + ',' + t[0][1]); if(dd < bd){ bd = dd; bast = { s, i, t: t[0] }; } }
  return bast;
}
function tillTraning(f){
  if(!f.onskan && !valjOnskan(f)) return lamna(f, false);
  const p = sokPlats(f);
  if(!p){ f.ts = 'vantar'; f.t = 0; return; }
  const pl = platser(p.s)[p.i];
  f.sak = p.s; f.plats = p.i;
  if(!gaTill(f, p.t[0], p.t[1], { x: p.s.x + pl[0], y: p.s.y + pl[1] })){ f.sak = null; f.plats = -1; f.ts = 'vantar'; f.t = 0; return; }
  f.ts = 'gar'; f.mal = 'tranar';
}
function efterPass(f){
  f.pass--; f.onskan = null;
  if(f.pass > 0) return tillTraning(f);
  // service efter passet
  const val = [];
  if(har('omkl') && !f.varitOmkl) val.push(['omkl', 0.65]);
  if(har('bastu') && !f.varitBastu) val.push(['bastu', 0.35]);
  if(har('snack') && !f.varitSnack) val.push(['snack', 0.4]);
  if(har('klader') && !f.m.g) val.push(['klader', 0.22]);
  for(const [id, p] of val){
    if(Math.random() > p) continue;
    const kand = S.saker.filter(s => s.id === id);
    const s = kand[Math.floor(Math.random() * kand.length)];
    const D = bfs(Math.floor(f.x), Math.floor(f.y)), t = tillgang(s, D);
    if(!t.length) continue;
    if(id === 'bastu' && ledigPlats(s) < 0) continue;
    f['varit' + id[0].toUpperCase() + id.slice(1)] = 1;
    f.sak = s; f.plats = id === 'bastu' ? ledigPlats(s) : -1;
    if(gaTill(f, t[0][0], t[0][1])){ f.ts = 'gar'; f.mal = 'service'; return; }
  }
  lamna(f, true);
}
function lamna(f, glad){
  if(f.m === S.stj) R.stjTillbaka = Date.now() + 30e3;   // stjärnmedlemmen kommer tillbaka om en stund (s2)
  f.sak = null; f.plats = -1; f.ts = 'ut'; f.glad = glad;
  if(!glad){ R.ledsen = Math.min(4, R.ledsen + 1); f.ledsenT = 2; }
  else R.ledsen = Math.max(0, R.ledsen - 0.3);
  const di = dorrIn();
  if(!gaTill(f, di.x, di.y)) f.vag = [];
  f.vag = f.vag.concat(utvag(), [{ x: Math.random() < 0.5 ? -1 : LOT_C + 1, y: TROTT + 0.5 }]);
}
function blippaIn(f){
  if(f.ts !== 'ko' && f.ts !== 'blipp') return;
  const avg = 4 + niva() * 2 + S.lokal * 3;
  const m = Math.round(avg * inkMult());
  ge(m, 0, 'drift'); popText(f.x, f.y - 1.4, '+' + fmt(m)); myntFlyg(f.x, f.y - 1.4, m); ljud('blipp'); ljud('mynt');
  S.inTotal++; f.m.b++; dagRakna(); handRakna(1);
  if(S.utm && S.utm.typ === 'in' && !S.utm.klar){ S.utm.har++; }
  f.ts = 'inne';
  if(!S.guide.klar && S.guide.steg === 3) guideNasta();
  tillTraning(f);
}
function dagRakna(){ if(S.idagDag !== idag()){ S.idagDag = idag(); S.idagIn = 0; } S.idagIn++; R.serverPing = true; }
function passKlart(f){
  const s = f.sak, d = SAKER[s.id];
  const pt = f.ptBonus ? 1.5 : 1;
  const klass = f.klass ? 2 : 1; f.klass = false;   // passet som spelaren startade betalar dubbelt (s3)
  const m = Math.max(1, Math.round(sakInk(s) * pt * klass * handBonus(d.typ) * inkMult()));   // veckans tema +50 % (s5)
  if(iTemat(d.typ)) handRakna(0);
  ge(m, 0, 'drift'); popText(f.x, f.y - 1.5, '+' + fmt(m)); myntFlyg(f.x, f.y - 1.5, m); ljud('mynt');
  const fore = steg(f.m);
  f.m.xp += f.ptBonus ? 2 : 1;
  if(steg(f.m) > fore){ f.jubel = 1.4; f.stark = 0; starkKamera(f); popText(f.x, f.y - 2.1, L(STEGNAMN[steg(f.m)]) + '!', '#a8ece0', 'stjarna'); ljud('fanfar'); S.glad++;
    if(steg(f.m) === 2){ gladtOgonblick('stark'); if(!S.tips.fore) R.foreM = f.m; } handRakna(2); }
  s.smuts = (s.smuts || 0) + 1;
  if(s.smuts >= 6){ s.smuts = 0; const t = tillgang(s); if(t.length){ const [px, py] = t[Math.floor(Math.random() * t.length)]; if(!S.pol.some(p => p.x === px && p.y === py) && S.pol.length < 6) S.pol.push({ x: px, y: py }); } }
  if(S.utm && S.utm.typ === d.typ && !S.utm.klar) S.utm.har++;
  if(f.m === S.stj && d.typ === STJARNMAL[S.stj.mal].typ) stjPass(f);
  f.ptBonus = false;
  f.sak = null; f.plats = -1;
  efterPass(f);
}
function serviceKlar(f){
  const s = f.sak, d = SAKER[s.id];
  if(d.salj){ const m = Math.round(d.salj * (1 + niva() * 0.25) * inkMult()); ge(m, 0, 'drift'); popText(f.x, f.y - 1.5, '+' + fmt(m)); myntFlyg(f.x, f.y - 1.5, m); ljud('kassa'); }
  if(s.id === 'klader') f.m.g = 1;
  if(s.id === 'omkl'){ popText(f.x, f.y - 1.6, '', '#fff', 'hjarta'); }
  f.sak = null; f.plats = -1; f.dold = false;
  lamna(f, true);
}
// Köplatser (a2, efter u8:s kö i tre i bredd): en medlem per fri golvruta, så att det alltid är en ruta mellan dem.
// Rutorna tas i ordning efter gångavståndet från disken (närmast först, sedan mitten före sidorna), så kön blir tre i bredd
// framför disken och böjer sig runt maskinerna i stället för att ställa sig på dem. Dörrens ruta hålls fri.
let koCache = null;
function koPlats(fr, i){
  const nyckel = fr.x + ',' + fr.y + ',' + S.lokal;
  if(!koCache || koCache.occ !== OCC || koCache.nyckel !== nyckel){
    const D = bfs(fr.x, fr.y), di = dorrIn(), lista = [];
    for(const [k, d] of D){ const [x, y] = k.split(',').map(Number); if(x === di.x && y === di.y) continue; lista.push({ x: x + 0.5, y: y + 0.5, d, m: Math.abs(x - fr.x) }); }
    lista.sort((a, b) => a.d - b.d || a.m - b.m || a.y - b.y || a.x - b.x);
    if(!lista.length) lista.push({ x: fr.x + 0.5, y: fr.y + 0.5 });
    koCache = { occ: OCC, nyckel, lista };
  }
  const L_ = koCache.lista; return L_[Math.min(i, L_.length - 1)];
}
function rorelse(f, dt, fart = 2.3){
  if(!f.vag.length) return true;
  const p = f.vag[0], dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy), st = fart * dt;
  if(Math.abs(dx) > Math.abs(dy)) f.dir = dx > 0 ? 3 : 2; else f.dir = dy > 0 ? 0 : 1;
  if(d <= st){ f.x = p.x; f.y = p.y; f.vag.shift(); return !f.vag.length; }
  f.x += dx / d * st; f.y += dy / d * st; return false;
}
function folkTick(f, dt){
  const rusar = turboPa() && (f.ts === 'in' || f.ts === 'tillKo' || f.ts === 'tillBlipp');   // a10: under turbo springer de in
  f.fi += dt * (rusar ? 11 : 7);
  if(f.jubel > 0) f.jubel -= dt;
  if(f.stark != null){ f.stark += dt; if(f.stark > 1.3) f.stark = null; }
  if(f.ledsenT > 0) f.ledsenT -= dt;
  switch(f.ts){
    case 'in': {
      if(rorelse(f, dt, rusar ? 3.8 : 2.3)){
        const blipp = S.saker.find(s => s.id === 'blipp');
        const rec = S.saker.find(s => s.id === 'reception');
        if(blipp){ const t = tillgang(blipp, bfs(Math.floor(f.x), Math.floor(f.y))); if(t.length && gaTill(f, t[0][0], t[0][1])){ f.ts = 'tillBlipp'; break; } }
        if(rec){ const fr = recFram(rec); if(gaTill(f, fr.x, fr.y)){ f.ts = 'tillKo'; break; } }
        f.ts = 'ko'; f.t = 0;
      }
      break;
    }
    case 'tillBlipp': if(rorelse(f, dt, rusar ? 3.8 : 2.3)){ f.ts = 'blipp'; f.t = 0.7; f.dir = 1; } break;
    case 'blipp': f.t -= dt; if(f.t <= 0) blippaIn(f); break;
    case 'tillKo': if(rorelse(f, dt, rusar ? 3.8 : 2.3)){ f.ts = 'ko'; f.t = 0; f.dir = 1; } break;
    case 'ko': {
      f.t += dt;
      // köplats: framför disken, de som kom senare bakom
      const ko = R.folk.filter(x => x.ts === 'ko');
      const i = ko.indexOf(f), rec = S.saker.find(s => s.id === 'reception');
      // köplatsen går de till med gångbenen, i stället för att glida dit (a2)
      if(rec){ const p = koPlats(recFram(rec), i), dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy);
        f.koGar = d > 0.04;
        if(f.koGar){ const st = Math.min(d, 2.0 * dt); if(Math.abs(dx) > Math.abs(dy)) f.dir = dx > 0 ? 3 : 2; else f.dir = dy > 0 ? 0 : 1; f.x += dx / d * st; f.y += dy / d * st; }
        else { f.x = p.x; f.y = p.y; f.dir = 1; } }
      if(R.pers.some(p => p.roll === 'rec' && p.ts === 'disk') && i === 0 && f.t > 1.1){ blippaIn(f); break; }
      // utan receptionist blippar medlemmen in sig själv efter en stund (spelarens tryck går fortare)
      if(i === 0 && S.guide.klar && f.t > 6){ blippaIn(f); break; }
      if(f.t > 30 && S.guide.klar) lamna(f, false);
      break;
    }
    case 'gar': if(rorelse(f, dt)){
      if(f.mal === 'tranar'){ f.ts = 'tranar'; const s = f.sak, d = SAKER[s.id]; f.t = d.tid * NIVA_TID[s.n]; f.fi = 0; }
      else if(f.mal === 'service'){ const id = f.sak.id; f.ts = 'service'; f.t = id === 'bastu' ? 6 : id === 'omkl' ? 3 : 1.4; if(id === 'bastu' || id === 'omkl') f.dold = true; f.dir = 1; }
    } break;
    case 'tranar': f.t -= dt; if(f.t <= 0) passKlart(f); break;
    case 'service': f.t -= dt; if(f.t <= 0) serviceKlar(f); break;
    case 'vantar': {
      f.t += dt; f.vant += dt;
      if(f.t > 1.2){ f.t = 0; const p = sokPlats(f); if(p){ tillTraning(f); break; } }
      if(f.m === S.stj){ if(f.vant > 25) lamna(f, true); break; }   // stjärnmedlemmen byter inte önskan; går glad och kommer tillbaka (s2)
      if(f.vant > 12){ f.vant = 0; if(!f.bytt){ f.bytt = 1; f.onskan = null; tillTraning(f); } else lamna(f, false); }
      break;
    }
    case 'ut': if(rorelse(f, dt)) f.ts = 'borta'; break;
  }
}

// ---------- personalen ----------
function personalPa(){
  // ser till att rätt antal personal finns på golvet
  for(const id of Object.keys(PERSONAL)){
    const n = (S.personal[id] || 0) + (id === 'pt' ? (S.gratisPT || 0) : 0);
    const finns = R.pers.filter(p => p.roll === id);
    for(let i = finns.length; i < n; i++){
      const di = dorrIn();
      R.pers.push({ roll: id, x: di.x + 0.5, y: di.y + 0.5, vag: [], ts: 'fri', t: Math.random() * 2, fi: 0, dir: 0, namn: NAMN_PERSONAL[(i * 5 + id.length * 3) % NAMN_PERSONAL.length], look: G.slumpLook(() => ((i + 1) * 9301 + id.length * 49297) % 233280 / 233280) });
    }
  }
}
function persTick(p, dt){
  p.fi += dt * 6;
  if(p.ts === 'gar'){ if(rorelse(p, dt, 2.0)){ p.ts = p.nasta || 'fri'; p.t = p.ts === 'moppa' ? 2.2 : p.ts === 'coach' ? 6 : 0; } return; }
  if(p.roll === 'rec'){
    const rec = S.saker.find(s => s.id === 'reception');
    if(!rec){ p.ts = 'fri'; return; }
    const mal = { x: rec.x + 1.5, y: rec.y + 0.75 };
    if(p.ts !== 'disk'){ if(Math.hypot(p.x - mal.x, p.y - mal.y) < 0.1){ p.ts = 'disk'; } else { const v = vag(p.x, p.y, rec.x + 3 < IX + IC() ? rec.x + 3 : rec.x - 1, rec.y); p.vag = v ? v.concat([{ x: rec.x + 1.5, y: rec.y + 0.75 }]) : [mal]; p.ts = 'gar'; p.nasta = 'disk'; } }
    p.dir = 0; return;
  }
  if(['yoga', 'spin', 'pump', 'hyrox'].includes(p.roll)){
    const omr = S.saker.filter(s => SAKER[s.id].larare === p.roll);
    const mina = R.pers.filter(x => x.roll === p.roll), i = mina.indexOf(p);
    const s = omr[i] || null; p.omrade = s;
    if(!s){ vandra(p, dt); return; }
    const lp = SAKER[s.id].larPlats, mx = s.x + lp[0], my = s.y + lp[1];
    if(p.ts !== 'leder'){ if(Math.hypot(p.x - mx, p.y - my) < 0.1) p.ts = 'leder'; else { const t = tillgang(s, bfs(Math.floor(p.x), Math.floor(p.y))); const v = t.length ? vag(p.x, p.y, t[0][0], t[0][1]) : null; p.vag = (v || []).concat([{ x: mx, y: my }]); p.ts = 'gar'; p.nasta = 'leder'; } }
    p.dir = 0; return;
  }
  if(p.roll === 'stad'){
    if(p.ts === 'moppa'){ p.t -= dt; if(p.t <= 0){ const i = S.pol.findIndex(q => q === p.mal); if(i >= 0){ S.pol.splice(i, 1); ljud('stad'); } p.mal = null; p.ts = 'fri'; } return; }
    const tagna = R.pers.filter(x => x !== p && x.mal).map(x => x.mal);
    const pol = S.pol.find(q => !tagna.includes(q));
    if(pol){ const v = vag(p.x, p.y, pol.x, pol.y); if(v){ p.mal = pol; p.vag = v; p.ts = 'gar'; p.nasta = 'moppa'; return; } }
    vandra(p, dt); return;
  }
  if(p.roll === 'pt'){
    if(p.ts === 'coach'){ p.t -= dt; if(p.elev && p.elev.ts === 'tranar') p.elev.ptBonus = true; if(p.t <= 0 || !p.elev || p.elev.ts !== 'tranar'){ p.elev = null; p.ts = 'fri'; p.t = 1.5; } return; }
    p.t -= dt; if(p.t > 0) return;
    const tagna = R.pers.filter(x => x !== p && x.elev).map(x => x.elev);
    const kand = R.folk.filter(f => f.ts === 'tranar' && !tagna.includes(f) && !SAKER[f.sak.id].larare);
    if(kand.length){ const f = kand[Math.floor(Math.random() * kand.length)];
      const nx = Math.floor(f.x) + (f.x % 1 > 0.5 ? 1 : -1), ny = Math.floor(f.y);
      const D = bfs(Math.floor(p.x), Math.floor(p.y));
      const cand = [[nx, ny], [Math.floor(f.x), Math.floor(f.y) + 1], [Math.floor(f.x) - 1, ny], [Math.floor(f.x) + 1, ny]].find(([x, y]) => D.has(x + ',' + y));
      if(cand){ const v = vag(p.x, p.y, cand[0], cand[1]); if(v){ p.elev = f; p.vag = v; p.ts = 'gar'; p.nasta = 'coach'; popText(f.x, f.y - 1.8, L(['One more!', 'En till!']), '#ffb890'); return; } } }
    vandra(p, dt); return;
  }
}
function vandra(p, dt){
  p.t -= dt; if(p.t > 0) return;
  p.t = 3 + Math.random() * 4;
  const D = bfs(Math.floor(p.x), Math.floor(p.y)), alla = [...D.keys()];
  if(!alla.length) return;
  const [x, y] = alla[Math.floor(Math.random() * alla.length)].split(',').map(Number);
  const v = vag(p.x, p.y, x, y); if(v){ p.vag = v; p.ts = 'gar'; p.nasta = 'fri'; }
}

// ---------- mål, nivå och dagens saker ----------
function malKlart(m){
  switch(m.typ){
    case 'laga': return S.saker.some(s => s.id === m.id && !s.trasig);
    case 'in': return S.inTotal >= m.n;
    case 'har': return antal(m.id) >= m.n;
    case 'anst': return (S.personal[m.id] || 0) + (m.id === 'pt' ? S.gratisPT || 0 : 0) >= m.n;
    case 'lokal': return S.lokal >= m.n;
    case 'uppg': return S.saker.some(s => (!m.id || s.id === m.id) && s.n >= m.n);   // med id: just den saken (s1)
    case 'starka': return S.medl.filter(x => steg(x) >= m.s).length >= m.n;
    case 'betyg': return R.betyg >= m.n - 0.05;
    case 'tjana': return S.tjanat >= m.n;
  }
  return false;
}
function malFramsteg(m){
  switch(m.typ){
    case 'in': return [Math.min(S.inTotal, m.n), m.n];
    case 'har': return [Math.min(antal(m.id), m.n), m.n];
    case 'anst': return [Math.min(S.personal[m.id] || 0, m.n), m.n];
    case 'starka': return [Math.min(S.medl.filter(x => steg(x) >= m.s).length, m.n), m.n];
    case 'betyg': return [Math.min(R.betyg, m.n), m.n];
    case 'tjana': return [Math.min(S.tjanat, m.n), m.n];
    case 'lokal': return [Math.min(S.lokal, m.n), m.n];
  }
  return [malKlart(m) ? 1 : 0, 1];
}
const malNamn = (m) => L(m.namn, m.arg ? fmt(m.arg) : '');
// det som öppnas på nästa gymnivå: saker först, sedan personal
const nastaNiva = () => Object.keys(SAKER).filter(k => SAKER[k].niva === niva() + 1).map(k => L(SAKER[k].namn)).concat(Object.keys(PERSONAL).filter(k => PERSONAL[k].niva === niva() + 1).map(k => L(PERSONAL[k].namn)));
function kollaMal(){
  if(R.modal || R.place || R.bu || !S.guide.klar) return;   // belöningen väntar tills placeringen är klar
  const m = malNr(S.mal);
  if(!malKlart(m)) return;
  const fore = niva();
  S.mal++;
  ge(m.mynt || 0, m.dia || 0);
  const ny = niva() > fore;
  const upp = ny ? Object.keys(SAKER).filter(k => SAKER[k].niva === niva()).concat(Object.keys(PERSONAL).filter(k => PERSONAL[k].niva === niva())) : [];
  if(ny) for(const k of upp) S.nyttMarke[k] = 1;
  const guld = ny && !kopt('guldkort') && erbjFritt('niva'); if(guld) R.erbj = 'niva';
  oppna('belon', { titel: ny ? L(['Level {0}!', 'Nivå {0}!'], niva()) : L(['Goal reached!', 'Målet klart!']), text: malNamn(m), mynt: m.mynt, dia: m.dia, upp, ny, guld });
  ljud('fanfar'); R.fyrverk.push({ t: 0 });
  if(S.mal === 1) PL.h('forsta_vinst');
  if(ny){ PL.h('niva', { plats: 'n' + niva() }); gladtOgonblick('niva'); }
  spara();
}
function gladtOgonblick(varfor){ PL.gladtOgonblick(varfor, S.speldagar); }
function nyDag(){
  const d = idag();
  if(S.sistDag !== d){ S.speldagar++; S.sistDag = d; }
  if(S.dag.senast === d) return;
  S.dag.svit = (S.dag.svit || 0) + 1;   // dagarna räknas ihop: en missad dag tar aldrig bort bonusen
  S.dag.senast = d; S.dag.tagen = false;
  // dagens utmaning: en typ som finns i gymmet
  const typer = Object.keys(utbud());
  const typ = typer.length ? typer[Math.floor(Math.random() * typer.length)] : 'in';
  S.utm = { dag: d, typ, n: typ === 'in' ? 15 + niva() * 4 : 8 + niva() * 3, har: 0, klar: false, tagen: false };
}

// ---------- stjärnmedlemmar (s2) ----------
// Ibland kommer en namngiven medlem med ett eget mål («springa 5 km»): ett antal pass på en sak som redan står i gymmet.
// En PT som peppar räknas dubbelt. Klart = 10 diamanter och ett guldkort i albumet. Från nivå 2, högst två om dagen och
// minst 15 minuter mellan dem, så att diamanterna inte köper bort väggen (p4).
const STJ_DIA = 10, STJ_DAG = 2, STJ_PAUS = 15 * 60e3;
const stjVantar = () => !!S.stj && !R.folk.some(f => f.m === S.stj) && Date.now() >= (R.stjTillbaka || 0);
const stjSak = (typ) => Object.keys(SAKER).find(k => SAKER[k].typ === typ);
function stjarnKoll(){
  if(S.stj || !S.guide.klar || niva() < 2 || R.bu || Date.now() < (S.stjNasta || 0)) return;
  if(S.stjDag.dag !== idag()) S.stjDag = { dag: idag(), n: 0 };
  if(S.stjDag.n >= STJ_DAG) return;
  const U = utbud(), kand = STJARNMAL.map((m, i) => i).filter(i => U[STJARNMAL[i].typ]);
  if(!kand.length) return;
  const mal = kand[Math.floor(Math.random() * kand.length)], tagna = new Set(S.stjKort.map(k => k.n));
  const fria = NAMN.filter(n => !tagna.has(n)), n = (fria.length ? fria : NAMN)[Math.floor(Math.random() * (fria.length || NAMN.length))];
  S.stj = { n, l: G.slumpLook(), xp: 0, b: 0, g: 0, stj: 1, mal, har: 0, krav: Math.min(8, 4 + Math.floor(niva() / 4)) };
  S.stjDag.n++; delete S.tips.stj; R.stjTillbaka = 0;
  PL.h('stjarnmedlem', { plats: STJARNMAL[mal].typ }); spara();
}
function stjPass(f){
  const m = S.stj; m.har = Math.min(m.krav, m.har + (f.ptBonus ? 2 : 1));
  popText(f.x, f.y - 2.4, `${m.har}/${m.krav}`, '#fff0a0', 'stjarna');
  if(m.har < m.krav) return;
  // målet nått: guldkortet, diamanterna och medlemmen blir en vanlig stamkund
  S.stjKort.push({ n: m.n, l: m.l, mal: m.mal, g: m.g, t: Date.now() });
  delete m.stj; delete m.har; delete m.krav; delete m.mal; S.medl.push(m);
  S.stj = null; S.stjNasta = Date.now() + STJ_PAUS; f.pass = 1; f.jubel = 1.4;
  ge(0, STJ_DIA); ljud('fanfar'); R.fyrverk.push({ t: 0, x: f.x - 1, y: f.y - 1, liten: 1 });
  R.stjBelon = { n: m.n, mal: S.stjKort[S.stjKort.length - 1].mal };
  PL.h('stjarnmedlem_klar', { plats: STJARNMAL[R.stjBelon.mal].typ, dia: STJ_DIA, n: S.stjKort.length }); spara();
}
// belöningsrutan väntar tills ingen annan ruta, placering eller utbyggnad pågår
function stjBelonKoll(){
  if(!R.stjBelon || R.modal || R.place || R.bu || !S.guide.klar) return;
  const b = R.stjBelon; R.stjBelon = null;
  oppna('belon', { titel: L(['Star member!', 'Stjärnmedlem!']), text: L(['{0} reached the goal: {1}! A gold card is waiting in the album.', '{0} klarade målet: {1}! Ett guldkort väntar i albumet.'], b.n, L(STJARNMAL[b.mal].namn)), dia: STJ_DIA, ik: 'stjarna' });
  R.fyrverk.push({ t: 0 });
}

// ---------- köp i appen ----------
PL.kopKopplingar({
  ge: (k) => { const p = PL.PRODUKTER[k];
    if(p.dia) S.dia += p.dia;
    if(k === 'startpaket'){ ge(5000, 50); S.gratisStaty = (S.gratisStaty || 0) + 1; S.kop.startpaket = 1; }
    if(k === 'guldkort') S.kop.guldkort = 1;
    if(k === 'vip'){ S.kop.vip = 1; S.kop.guldkort = 1; ge(0, 500); S.gratisStaty = (S.gratisStaty || 0) + 2; S.gratisPT = 1; personalPa(); }
    spara(); return true; },
  harTx: (id) => S.tx.includes(id), sparaTx: (id) => { S.tx.push(id); if(S.tx.length > 200) S.tx.shift(); spara(); },
  agt: (k) => !!S.kop[k],
});
async function kopa(k, plats){
  const r = await PL.kop(k, plats);
  if(r === 'ok'){ ljud('kop'); oppna('belon', { titel: L(['Thank you!', 'Tack!']), text: L(PL.PRODUKTER[k].namn), ik: PL.PRODUKTER[k].ikon, dia: PL.PRODUKTER[k].dia, mynt: k === 'startpaket' ? 5000 : 0 }); R.fyrverk.push({ t: 0 }); }
  else if(r === 'web') toast(L(['Purchases work in the app from the App Store.', 'Köp fungerar i appen från App Store.']));
  else if(r === 'vantar') toast(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']));
  else if(r === 'fel') toast(L(['The purchase did not go through.', 'Köpet gick inte igenom.']));
  else if(r === 'agt') toast(L(['You already own it.', 'Du äger det redan.']));
}
const startpaketAktivt = () => !S.kop.startpaket && S.startpaket.visad && Date.now() - S.startpaket.visad < 72 * 3600e3;
// tiden som är kvar på erbjudandet, t.ex. «71:59» (timmar:minuter)
const erbjudandeTid = () => { const kvar = Math.max(0, 72 * 3600e3 - (Date.now() - S.startpaket.visad)); return `${Math.floor(kvar / 3600e3)}:${String(Math.floor(kvar / 60e3) % 60).padStart(2, '0')}`; };

// ---------- kameran ----------
const VW = LOT_C * TS, VH = LOT_R * TS;
const HUD_UNDER = 160;   // toppens lappar (betyg, mål, gymstegen) slutar ungefär här under ST
// Zoom (u8): världen ritas i R.zoom. En bildpunkt (2 punkter vid zoom 1) ska bli ett helt antal skärmpixlar, så nivåerna
// är p / (2·DPR) för heltal p, från halva till en och en halv gånger. Kameran räknas i världens punkter.
function zoomSteg(){ const p0 = 2 * DPR, ut = []; for(let p = Math.ceil(p0 * 0.5); p <= Math.floor(p0 * 1.5); p++) ut.push(p / p0); return ut; }
function snapZoom(z){ const st = zoomSteg(); return st.reduce((b, v) => Math.abs(v - z) < Math.abs(b - z) ? v : b, st[0]); }
// största nivån (högst 1) där hela gymmet med väggarna ryms på bredden
function zoomPassa(){ const st = zoomSteg().filter(v => v <= 1).reverse(); return st.find(v => (IC() + 1) * TS * v <= W - 8) || st[st.length - 1]; }
// zooma kring skärmpunkten (px, py): det som ligger under fingrarna står kvar där
function sattZoom(z, px = W / 2, py = H / 2){ const ny = snapZoom(z), Z = R.zoom; if(ny === Z) return false;
  const wx = R.cam.x + px / Z, wy = R.cam.y + py / Z; R.zoom = ny; R.cam.x = wx - px / ny; R.cam.y = wy - py / ny; klampKamera(); return true; }
function stegZoom(dir, px, py){ const st = zoomSteg(), i = st.indexOf(snapZoom(R.zoom)), j = Math.max(0, Math.min(st.length - 1, i + dir));
  if(sattZoom(st[j], px, py)){ S.zoom = R.zoom; ljud('klick'); } }
function klampKamera(){
  const Z = R.zoom, vw = W / Z;
  const top = -(ST + HUD_UNDER + 10) / Z, bot = VH - (H - SB - 76) / Z;
  R.cam.x = Math.max(Math.min(0, (VW - vw) / 2), Math.min(Math.max(0, VW - vw), R.cam.x));
  R.cam.y = Math.max(top, Math.min(bot, R.cam.y));
  R.cam.x = Math.round(R.cam.x / 2) * 2; R.cam.y = Math.round(R.cam.y / 2) * 2;
}
// gymmet mitt på skärmen, men aldrig så högt att skylten hamnar under toppens lappar (u8)
function centrera(){ const Z = R.zoom; R.cam.x = (IX + IC() / 2) * TS - W / Z / 2;
  R.cam.y = Math.min((IY - 1 + IR() / 2) * TS - ((H - ST - SB) / 2 + ST - 2) / Z, IY * TS - 80 - (ST + HUD_UNDER) / Z); klampKamera(); }
const sx = (x) => Math.round(x * TS - R.cam.x), sy = (y) => Math.round(y * TS - R.cam.y);
const zsx = (x) => sx(x) * R.zoom, zsy = (y) => sy(y) * R.zoom;   // världens punkter → skärmen

// ---------- ritning: världen ----------
function ritNed(c, x, y, sk = 2){ g.save(); g.translate(r2(x), r2(y) + c.height * sk); g.scale(1, -1); g.drawImage(c, 0, 0, c.width * sk, c.height * sk); g.restore(); }   // pilen pekar nedåt
function rit(c, x, y, sk = 2){ g.drawImage(c, r2(x), r2(y), c.width * sk, c.height * sk); }   // jämna punkter: rutnätet håller även i zoom
function ritaVarld(){
  const L0 = lok(), Z = R.zoom;
  g.setTransform(DPR * Z, 0, 0, DPR * Z, 0, 0);   // världen i zoomen; gränssnittet ritas i vanlig skala
  // marken
  const x0 = Math.floor(R.cam.x / TS), x1 = Math.ceil((R.cam.x + W / Z) / TS);
  const y0 = Math.floor(R.cam.y / TS), y1 = Math.ceil((R.cam.y + H / Z) / TS);
  g.fillStyle = '#5c9a48'; g.fillRect(0, 0, W / Z + 2, H / Z + 2);
  // marken ritas ut över tomtens kanter, så att det aldrig syns en tom grön yta bakom knapparna
  for(let ty = y0; ty <= y1; ty++) for(let tx = x0; tx <= x1; tx++){
    let typ = 'gras';
    if(ty === TROTT || ty === TROTT + 5) typ = 'sten'; else if(ty === TROTT + 1) typ = 'kant'; else if(ty === TROTT + 2) typ = 'linje'; else if(ty === TROTT + 3) typ = 'gata'; else if(ty === TROTT + 4) typ = 'kant2';
    else if(tx === DX() && ty > IY + IR() && ty < TROTT) typ = 'gang';
    rit(G.utRuta(typ, tx, ty), tx * TS - R.cam.x, ty * TS - R.cam.y);
  }
  // byggnaden: bakvägg, golv, sidoväggar
  const bx = IX * TS - R.cam.x, by = IY * TS - R.cam.y, bw = IC() * TS, bh = IR() * TS;
  const B = R.bu, klar = !B || B.t >= B.slut - 0.2;   // under utbyggnaden (a3): nya rutor och väggar kommer en i taget
  for(let i = 0; i < IC(); i++) if(rutaSynlig(i, 0)) rit(G.vaggRuta(vaggStil(), i), bx + i * TS, by - 64);
  for(let j = 0; j < IR(); j++) for(let i = 0; i < IC(); i++) if(rutaSynlig(i, j)) rit(G.golvRuta(golvTyp(), IX + i, IY + j), bx + i * TS, by + j * TS);
  for(let i = 0; i < IC(); i++) if(rutaSynlig(i, 0)) rit(G.golvSkugga(0), bx + i * TS, by);   // väggarnas skugga på golvet
  for(let j = 0; j < IR(); j++) if(rutaSynlig(0, j)) rit(G.golvSkugga(1), bx, by + j * TS);
  // rutnät på golvet under placeringen, så att man ser rutorna
  if(R.place){ g.fillStyle = 'rgba(42,28,30,.22)';
    for(let i = 1; i < IC(); i++) g.fillRect(bx + i * TS - 1, by, 2, bh);
    for(let j = 1; j < IR(); j++) g.fillRect(bx, by + j * TS - 1, bw, 2); }
  // vägghörnens ovansida
  const vt = G.vaggTopp(vaggStil());
  for(let j = -2; j < IR() + 1; j++){ for(let k = 0; k < 2; k++){ if(j === IR() && k) continue; if(klar || j < B.r0) rit(vt, bx - 16, by + j * TS + k * 16); else if(rutaSynlig(0, Math.min(j, IR() - 1))) rit(vt, bx - 16, by + j * TS + k * 16); if(klar) rit(vt, bx + bw, by + j * TS + k * 16); } }
  if(klar) for(let i = 0; i < IC(); i++){ if(IX + i === DX()) continue; rit(vt, bx + i * TS, by + bh); rit(vt, bx + i * TS + 16, by + bh); rit(G.fasad(vaggStil(), i), bx + i * TS, by + bh + 16); }
  if(klar){ rit(G.fasad(vaggStil(), 0, -1), bx - 16, by + bh + 16); rit(G.fasad(vaggStil(), 0, 1), bx + bw, by + bh + 16);   // fasaden mot gatan och buskarna
    for(let i = 0; i < IC(); i++){ const h = A.hash(i, IC(), 17); if(Math.abs(IX + i - DX()) > 1 && h < 0.34) rit(G.buske(Math.floor(h * 9)), bx + i * TS - 4, by + bh + 22); } }
  for(let i = -1; i <= IC(); i++){ if(B && !klar && i >= B.c0 && !rutaSynlig(Math.min(i, IC() - 1), 0)) continue; rit(vt, bx + i * TS, by - 64 - 16 + 0); rit(vt, bx + i * TS + 16, by - 64 - 16); }
  // den gamla väggen faller: sjunker, bleknar och dammar när den slår i golvet (a3)
  if(B && B.t < 0.7){ const a = Math.max(0, Math.min(1, (B.t - 0.25) / 0.4)), ned = r2(a * a * 22);
    g.globalAlpha = a < 0.6 ? 1 : a < 0.85 ? 0.6 : 0.3;
    if(IC() > B.c0) for(let j = -2; j < B.r0 + 1; j++) for(let k = 0; k < 2; k++) rit(vt, bx + B.c0 * TS, by + j * TS + k * 16 + ned);
    if(IR() > B.r0) for(let i = 0; i < B.c0; i++){ if(IX + i === DX()) continue; rit(vt, bx + i * TS, by + B.r0 * TS + ned); rit(vt, bx + i * TS + 16, by + B.r0 * TS + ned); }
    g.globalAlpha = 1; }
  rit(G.dorr(R.folk.some(f => Math.abs(f.x - (DX() + 0.5)) < 0.6 && Math.abs(f.y - (IY + IR() + 0.2)) < 0.9)), sx(DX()), by + bh);
  // turbo (a10): blixtar som blinkar på var sin sida om dörren, växelvis
  if(turboPa()){ const b = Math.floor(R.t * 6) % 4, dx = sx(DX()), dy = by + bh - 6, bl = G.ikon('blixt');
    if(b === 0 || b === 1) rit(bl, dx - 30, dy - (b === 1 ? 2 : 0)); if(b === 2 || b === 3) rit(bl, dx + 30, dy - (b === 3 ? 2 : 0)); }
  // skylt över dörren / på väggen
  ritaPokaler(bx, by, bw); ritaVimplar(bx, by, bw);   // s5
  skylt(bx + bw / 2, by - 72, S.gymNamn);
  // träd och cykelställ ute
  for(const [tx, ty, v] of [[1, 3, 0], [2, 9, 1], [0, 15, 2], [22, 4, 1], [21, 11, 0], [22, 18, 3], [1, 20, 1], [10, 0, 2], [16, 1, 0], [5, -2, 3], [14, -4, 1], [20, -3, 2], [-2, 6, 1], [-3, 12, 3], [25, 7, 3], [25, 14, 2], [3, 29, 3], [9, 28, 0], [15, 30, 1], [21, 29, 2]]){ const t = G.trad(v); if(tx >= IX - 1 && tx < IX + IC() + 1 && ty >= IY - 3 && ty <= IY + IR() + 1) continue; rit(t, tx * TS - R.cam.x - 16, ty * TS - R.cam.y - 46); }
  for(const tx of [2, 11, 20]) rit(G.lyktstolpe(), tx * TS - R.cam.x, TROTT * TS - R.cam.y - 58);
  rit(G.cykelstall(), (DX() + 1.2) * TS - R.cam.x, (TROTT - 1) * TS - R.cam.y + 4);
  // nästa gym: streckad markering på gräset och en skylt, så att spelaren ser vart gymmet växer. Båda ritas i skärmens skala
  // efter världen (strecken 2 punkter breda i alla zoomnivåer), och skylten står alltid under gymmet, utanför golvet.
  const skyltNasta = nastaGymSkylt();
  // pölar
  for(const p of S.pol) rit(G.pol(), sx(p.x) + 0, sy(p.y) + 12);
  // allt som står på golvet + människor, sorterat på djup
  const lista = [];
  for(const s of S.saker){ const d = SAKER[s.id]; const yta = YTOR.includes(s.id);
    lista.push({ k: yta ? s.y + 0.2 : s.y + d.h - 0.05, f: () => ritaSak(s) }); }
  for(const f of R.folk){ if(f.dold || f.ts === 'borta') continue; lista.push({ k: f.sak && (f.ts === 'tranar' || f.ts === 'service') ? (YTOR.includes(f.sak.id) ? f.y : f.sak.y + SAKER[f.sak.id].h) + 0.01 : f.y, f: () => ritaFolk(f) }); }
  for(const p of R.pers) lista.push({ k: p.ts === 'disk' ? p.y - 0.3 : p.y, f: () => ritaPers(p) });
  for(const o of R.spoken){ const d = SAKER[o.s.id]; lista.push({ k: o.s.y + d.h - 0.05, f: () => { const a = o.t / 0.5; g.globalAlpha = a < 0.3 ? 0.8 : a < 0.6 ? 0.5 : 0.25; const sp = G.sak(o.s.id, d.w, d.h, o.s.n, 0); rit(sp.c, sx(o.s.x) - sp.ox * 2, sy(o.s.y) - sp.oy * 2 + r2(a * 6)); g.globalAlpha = 1; } }); }
  if(R.place) lista.push({ k: 999, f: ritaSpoke });
  lista.sort((a, b) => a.k - b.k).forEach(o => o.f());
  for(const f of R.folk) if(f.stark != null && !f.dold) ritaStark(sx(f.x), sy(f.y) - 24, f.stark, 'ring');   // ringen ovanpå allt, så att den syns i ett fullt gym (a5)
  // pil över maskiner som går att uppgradera: alla när målet ber om det, annars den billigaste (u4)
  R.pilar = 0;
  if(S.guide.klar && !R.place){ const alla = S.saker.filter(s => SAKER[s.id].ink && !s.trasig && s.n < 3).sort((a, b) => uppPris(a.id, a.n) - uppPris(b.id, b.n)), kan = alla.filter(s => S.mynt >= uppPris(s.id, s.n));
    // när målet är att uppgradera pekar pilen på den billigaste även innan mynten räcker, så att spelaren vet var det görs (m10)
    const mu = malNr(S.mal), malUpp = mu.typ === 'uppg' && !malKlart(mu), malAlla = malUpp && mu.id ? alla.filter(s => s.id === mu.id) : alla, malKan = malAlla.filter(s => kan.includes(s));
    const visa = malUpp ? (malKan.length ? malKan : malAlla.slice(0, 1)) : kan.slice(0, 1), hopp = Math.sin(R.t * 5) > 0 ? 2 : 0;
    R.pilar = visa.length;
    for(const s of visa){ const d = SAKER[s.id]; rit(G.ikon('upp'), r2(sx(s.x + d.w / 2) - 16), sy(s.y) - 54 - hopp); } }
  // bastuånga
  for(const s of S.saker) if(s.id === 'bastu' && R.folk.some(f => f.sak === s && f.dold)){ g.fillStyle = 'rgba(255,248,236,.7)'; const t = (R.t * 0.8) % 1; for(let i = 0; i < 3; i++){ const yy = sy(s.y) - 60 - ((t + i / 3) % 1) * 22; g.fillRect(sx(s.x) + 14 + i * 12, Math.round(yy / 2) * 2, 4, 4); } }
  ritaDamm();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  ritaStangdaSalar();
  ritaPassKnappar();
  R.skyltNasta = null;
  if(skyltNasta && S.guide.klar) skyltNasta();
}
// Nästa gym (fix): strecken där väggarna kommer att stå och skylten «Gym 9: Sporthallen». Allt räknas från världen till
// skärmen med zoomen (zsx/zsy). Skylten ligger under gymmets nedre vägg (eller på den nedre streckade linjen när gymmet
// växer nedåt), till höger om gången från dörren, så att den aldrig täcker golvet eller maskinerna, inte ens när nästa gym
// bara är en kolumn bredare (gym 8 → 9).
function nastaGymSkylt(){
  const nx = LOKALER[S.lokal + 1]; if(!nx || R.bu || (nx.c <= IC() && nx.r <= IR())) return null;
  const Z = R.zoom, v = 16 / TS;   // väggens tjocklek i rutor
  const streck = (ax, ay, bx_, by_) => {   // världens rutor → skärmen, 12 punkter långa streck och 2 punkter breda
    const x0 = zsx(ax), y0 = zsy(ay), x1 = zsx(bx_), y1 = zsy(by_), n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 12));
    for(let i = 0; i < n; i += 2){ const a0 = i / n, a1 = Math.min(1, (i + 1) / n);
      g.fillRect(r2(x0 + (x1 - x0) * a0) - 1, r2(y0 + (y1 - y0) * a0) - 1, Math.max(2, r2((x1 - x0) * (a1 - a0))), Math.max(2, r2((y1 - y0) * (a1 - a0)))); } };
  const hoger = IX + nx.c + v, nere = IY + Math.max(IR(), nx.r) + v, topp = IY - 2;
  return () => {
    g.fillStyle = 'rgba(255,248,236,.75)';
    if(nx.c > IC()){ streck(IX + IC() + v, topp, hoger, topp); streck(hoger, topp, hoger, IY + nx.r); }
    if(nx.r > IR()) streck(IX - v, IY + nx.r + v, hoger, IY + nx.r + v);
    const t = L(['Gym {0}: {1}', 'Gym {0}: {1}'], S.lokal + 2, L(nx.namn)), tw = r2(textBredd(t, 12, true) + 16), th = 26;
    // under golvet: på den nedre streckade linjen om gymmet växer nedåt, annars strax under nedre väggen
    const y = r2(nx.r > IR() ? zsy(nere) - th / 2 + 2 : zsy(IY + IR() + v) + 8 + 26 * Z);
    // högerkanten vid nästa gyms högra vägg, men aldrig över gången från dörren
    const gang = zsx(DX() + 1) + 6, x = r2(Math.max(gang, Math.min(W - tw - 6, zsx(hoger) - tw)));
    R.skyltNasta = { x, y, w: tw, h: th };
    lapp(x, y, tw, th, { nal: '#e8643c' }); txt(t, x + tw / 2, y + 13, { size: 12, bold: 1, align: 'center' });
    yta('nastaGym', x, y, tw, th, () => oppna('gymstege'));
  };
}
// en sal utan sin lärare är stängd: skylten säger vem som behövs, och ett tryck öppnar Personal vid den rollen (m16)
const salUtanLarare = (s) => { const d = SAKER[s.id]; return d.larare && !R.pers.some(p => p.roll === d.larare && p.omrade === s); };
function ritaStangdaSalar(){
  R.salSkyltar = [];
  for(const s of S.saker){ if(!salUtanLarare(s)) continue;
    const d = SAKER[s.id], mal = MAL.find(m => m.typ === 'anst' && m.id === d.larare);
    const t1 = L(['Closed', 'Stängd']), t2 = mal ? L(mal.namn) : L(PERSONAL[d.larare].namn);
    const w = r2(Math.min(W - 12, Math.max(textBredd(t1, 13, true), textBredd(t2, 11, true)) + 24)), h = 42;
    const x = r2(Math.max(6, Math.min(W - 6 - w, zsx(s.x + d.w / 2) - w / 2))), y = r2(zsy(s.y + d.h / 2) - h / 2);
    if(y + h < 0 || y > H) continue;
    lapp(x, y, w, h, { nal: '#c23e3a' });
    txt(t1, x + w / 2, y + 14, { size: 13, bold: 1, farg: '#a02c28', align: 'center' });
    txt(t2, x + w / 2, y + 30, { size: 11, bold: 1, align: 'center', max: w - 12 });
    R.salSkyltar.push({ id: 'salStangd-' + s.id, x, y, w, h, roll: d.larare }); }
}
// ---------- passen i salarna (s3) ----------
// Salarna har ett schema: när salen är full (alla platser utom en tagna) och läraren står där visas «Starta passet».
// Ett tryck: läraren leder ett pass där alla i salen börjar samtidigt och får dubbelt betalt. Sedan vilar salen 90 s
// (speltid) innan nästa pass, och skylten visar när nästa pass går. Inget av det sparas (s._pass/_nasta).
const PASS_PAUS = 90;
const iSalen = (s) => R.folk.filter(f => f.sak === s && (f.ts === 'tranar' || f.ts === 'gar'));
const salFull = (s) => iSalen(s).length >= Math.max(2, platser(s).length - 1);
function passLage(s){   // null · 'redo' · 'pagar' · 'vila'
  if(!SAKER[s.id].larare || salUtanLarare(s)) return null;
  if(s._pass) return 'pagar';
  if(!salFull(s)) return null;
  return R.t >= (s._nasta || 0) ? 'redo' : 'vila';
}
function startaPass(s){
  if(passLage(s) !== 'redo') return false;
  const d = SAKER[s.id], dur = d.tid * NIVA_TID[s.n || 1];
  for(const f of iSalen(s)){ f.klass = true; if(f.ts === 'tranar') f.t = dur; }
  s._pass = { t: 0, dur }; s._nasta = R.t + dur + PASS_PAUS;
  ljud('fanfar'); popText(s.x + d.w / 2, s.y + 0.4, L(['Class! ×2', 'Pass! ×2']), '#fff0a0', 'blixt');
  R.fyrverk.push({ t: 0, x: s.x + d.w / 2 - 1, y: s.y + d.h / 2, liten: 1 });
  S.passStartade = (S.passStartade || 0) + 1; PL.h('pass_startat', { plats: s.id });
  return true;
}
function passTick(dt){ for(const s of S.saker) if(s._pass){ s._pass.t += dt; if(s._pass.t >= s._pass.dur + 0.3) delete s._pass; } }
const minSek = (sek) => { sek = Math.max(0, Math.ceil(sek)); return `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}`; };
// knappen och schemat ritas i skärmens skala mitt på salen; tryckytan registreras i varldsYtor efter sakerna
function ritaPassKnappar(){
  R.passKn = [];
  if(R.place || !S.guide.klar || R.bu) return;
  for(const s of S.saker){ const l = passLage(s); if(!l) continue;
    const d = SAKER[s.id], cx = zsx(s.x + d.w / 2), cy = zsy(s.y + d.h / 2);
    if(l === 'redo'){ const t = L(['Start class', 'Starta passet']), w = r2(Math.min(W - 12, textBredd(t, 14, true) + 64)), h = 44;
      const x = r2(Math.max(6, Math.min(W - 6 - w, cx - w / 2))), y = r2(cy - h / 2); if(y + h < 0 || y > H) continue;
      knapp('pass-' + s.u, x, y, w, h, t, null, { farg: 'gul', ik: 'blixt', size: 14 });
      R.passKn.push({ id: 'pass-' + s.u, x, y, w, h, s }); continue; }
    const t = l === 'pagar' ? L(['Class ×2 · {0}', 'Pass ×2 · {0}'], minSek(s._pass.dur - s._pass.t)) : L(['Next class in {0}', 'Nästa pass om {0}'], minSek(s._nasta - R.t));
    const w = r2(textBredd(t, 12, true) + 24), h = 26, x = r2(Math.max(6, Math.min(W - 6 - w, cx - w / 2))), y = r2(zsy(s.y + d.h) - h / 2); if(y + h < 0 || y > H) continue;   // vid salens nederkant, så att passet syns
    lapp(x, y, w, h, { nal: false, farg: l === 'pagar' ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
    txt(t, x + w / 2, y + 13, { size: 12, bold: 1, align: 'center', farg: l === 'pagar' ? '#6e4a10' : '#52301e' }); }
}
function skylt(cx, y, text){
  g.font = `700 13px ${FONT}`; const w = Math.round((g.measureText(text).width + 20) / 2) * 2, x = Math.round((cx - w / 2) / 2) * 2;
  const p = (c, X, Y, B, H) => { g.fillStyle = c; g.fillRect(x + X, y + Y, B, H); };
  p('#2a1c1e', -4, -4, w + 8, 26); p('#e8b030', -2, -2, w + 4, 22); p('#fff4b0', -2, -2, w + 4, 2); p('#9c6018', -2, 18, w + 4, 2);   // mässingsram
  p('#281e2a', 0, 0, w, 18); p('#3fa7a0', 0, 0, w, 2); p('#62d0be', 2, 0, 8, 2); p('#e8643c', 0, 16, w, 2); p('#443a4c', 0, 2, w, 2);
  txt(text, x + w / 2, y + 10, { size: 13, bold: 1, farg: '#fff0a0', align: 'center' });
}
// maskiner som rör sig när någon tränar på dem (a6): löpbandet rullar, cykelhjulen snurrar, rodden glider och säcken gungar
const RORLIG = { lopband: 1, cykel: 1, rodd: 1, sack: 1, spin: 1 };
function sakBild(s){
  if(s.id === 'isbad'){ let b = 0; for(const f of R.folk) if(f.sak === s && f.ts === 'tranar' && f.plats >= 0) b |= 1 << f.plats; return b; }   // vem som sitter i karen (s1)
  if(!RORLIG[s.id] || s.trasig) return 0;
  const f = R.folk.find(f => f.sak === s && f.ts === 'tranar'); if(!f) return 0;
  return s.id === 'rodd' ? [0, 1, 2, 1][Math.floor(f.fi) % 4] : s.id === 'sack' ? Math.floor(R.t * 5) % 4 : Math.floor(R.t * 10) % 4;   // rodden i takt med roddaren
}
// a8: en sak som ställs ut faller 8 bildpunkter, slår i golvet (damm), studsar 2 bildpunkter och står still efter 0,32 s
function landY(t){ if(t == null) return 0; if(t < 0.14){ const a = t / 0.14; return -16 * (1 - a * a); } if(t < 0.3) return -4 * Math.sin(Math.PI * (t - 0.14) / 0.16); return 0; }
function landTick(dt){
  for(const s of S.saker){ if(s._land == null) continue; const fore = s._land; s._land += dt;
    if(fore < 0.14 && s._land >= 0.14){ const d = SAKER[s.id]; damm((s.x + d.w / 2) * TS, (s.y + d.h) * TS - 4, 6 + d.w * 4, { bredd: d.w * TS + 8, fart: 50, stor: 1 }); }
    if(s._land > 0.32) delete s._land; }
}
function ritaSak(s){
  const d = SAKER[s.id], sp = G.sak(s.id, d.w, d.h, s.n || 1, s.trasig ? 1 : 0, sakBild(s));
  const x = sx(s.x) - sp.ox * 2, y = sy(s.y) - sp.oy * 2 + r2(landY(s._land));
  if(R.place && R.place.flytt === s) g.globalAlpha = 0.35;
  rit(sp.c, x, y);
  g.globalAlpha = 1;
  if(s.trasig){ const b = Math.sin(R.t * 4) > 0 ? 2 : 0; rit(G.bubbla('kryss'), sx(s.x) + 2, sy(s.y) - 56 - b); }
  if(s.id === 'reception' && !S.personal.rec && R.folk.some(f => f.ts === 'ko')){ const b = Math.sin(R.t * 5) > 0 ? 2 : 0; ritNed(G.ikon('pil'), sx(s.x + 1.5) - 16, sy(s.y) - 40 - b); }
}
function lookFor(f){ return f.m.l; }
function ritaFolk(f){
  const st = steg(f.m);
  let pose = 'sta', sp = false;
  if(f.jubel > 0) pose = 'jubel';
  else if(f.ledsenT > 0) pose = 'ledsen';
  else if(f.ts === 'tranar'){ const pl = platser(f.sak)[f.plats]; pose = pl[2]; sp = !!pl[3]; }   // fjärde fältet: speglad (den högra boxaren i ringen, s1)
  else if(f.vag.length && f.dir === 1 && turboPa() && (f.ts === 'in' || f.ts === 'tillKo' || f.ts === 'tillBlipp')) pose = 'spring';   // springer in under turbo (a10)
  else if(f.vag.length || (f.ts === 'ko' && f.koGar)){ pose = f.dir === 1 ? 'gaUpp' : f.dir >= 2 ? 'gaSida' : 'ga'; sp = f.dir === 2; }
  else if(f.ts === 'ko' || f.ts === 'blipp' || f.ts === 'service') { pose = 'sta'; }
  if(pose === 'dold') return;
  const c = G.figur(lookFor(f), st, pose, Math.floor(f.fi), sp, 0, f.m.g);
  const x = sx(f.x) - G.FAX * 2, y = sy(f.y) - G.FAY * 2 + 4;
  if(f.stark != null) ritaStark(sx(f.x), sy(f.y) - 24, f.stark, 'stralar');
  rit(c, x, y);
  // stjärnmedlemmen (s2): en guldstjärna över huvudet som gungar
  if(f.m === S.stj){ const b = Math.sin(R.t * 4) > 0 ? 2 : 0, bub = f.ts === 'vantar' && f.onskan; rit(G.stjMarke(), sx(f.x) - (bub ? 40 : 12), y - (bub ? 6 : 0) - b); }
  // bubbla med önskan / kö
  if(f.ts === 'vantar' && f.onskan) rit(G.bubbla(TYPIKON[f.onskan] || 'stjarna'), sx(f.x) - 14, y - 24);
  if(f.ts === 'ko' && !S.personal.rec && R.folk.filter(x => x.ts === 'ko')[0] === f){ const b = Math.sin(R.t * 6) > 0 ? 2 : 0; rit(G.bubbla('kassa'), sx(f.x) - 14, y - 26 - b); }
  if(f.ts === 'tranar' && f.ptBonus){ rit(G.ikon('hjarta'), sx(f.x) + 8, y + 10); }
}
// a5: medlemmen som gick upp ett kroppssteg får strålar som snurrar bakom figuren och en ljusring som vidgas ovanpå, i 1,3 s.
// Ritas med 2×2- och 4×4-block i guld och gräddvitt (inga gradienter), och ringen bleknar i tre steg.
function ritaStark(cx, cy, t, del){
  const a = Math.min(1, t / 0.5), r = 10 + a * 30, ut = t > 0.9 ? 0.35 : t > 0.6 ? 0.7 : 1;
  // strålarna: åtta, som långsamt vrider sig och blinkar ut och in
  if(del === 'stralar'){ g.globalAlpha = ut; const lang = 10 + Math.round(Math.sin(t * 14) * 2 + 2) * 2;
  for(let i = 0; i < 8; i++){ const v = i / 8 * Math.PI * 2 + t * 1.2, ri = 14 + a * 6;
    for(let k = 0; k < lang; k += 4){ const rr = ri + k; g.fillStyle = k < 4 ? '#fff8ec' : i % 2 ? '#f6d050' : '#fff0a0'; g.fillRect(r2(cx + Math.cos(v) * rr) - 1, r2(cy + Math.sin(v) * rr * 0.8) - 1, k < lang - 4 ? 4 : 2, k < lang - 4 ? 4 : 2); } }
    g.globalAlpha = 1; return; }
  // ringen: block längs en ellips som vidgas
  g.globalAlpha = t < 0.5 ? 1 : t < 0.8 ? 0.6 : 0.3;
  const n = Math.max(12, Math.round(r * 0.9));
  for(let i = 0; i < n; i++){ const v = i / n * Math.PI * 2; g.fillStyle = i % 3 ? '#f6d050' : '#fff8ec'; g.fillRect(r2(cx + Math.cos(v) * r) - 2, r2(cy + Math.sin(v) * r * 0.8) - 2, 4, 4); }
  g.globalAlpha = 1;
}
// första gången någon blir starkare glider kameran dit, så att spelaren ser vem det var (a5)
function starkKamera(f){
  if(S.tips.starkKam || !S.guide.klar || R.modal || R.place || R.bu) return;
  S.tips.starkKam = 1; glid(f.x * TS - W / 2 / R.zoom, (f.y - 0.6) * TS - H / 2 / R.zoom, 0.8);
}
function ritaPers(p){
  let pose = 'sta', sp = false;
  if(p.vag.length){ pose = p.dir === 1 ? 'gaUpp' : p.dir >= 2 ? 'gaSida' : 'ga'; sp = p.dir === 2; }
  else if(p.ts === 'moppa') pose = 'moppa';
  else if(p.ts === 'disk') pose = 'disk';
  else if(p.ts === 'coach') pose = 'coach';
  else if(p.ts === 'leder'){ const aktiv = R.folk.some(f => f.sak === p.omrade && f.ts === 'tranar'); pose = p.roll === 'yoga' ? 'yoga' : !aktiv ? 'sta' : p.roll === 'pump' ? 'pump' : p.roll === 'spin' ? 'cykel' : 'coach'; }
  const c = G.figur(p.look, 1, pose, Math.floor(p.fi), sp, p.roll === 'pt' ? 'pt' : p.roll);
  rit(c, sx(p.x) - G.FAX * 2, sy(p.y) - G.FAY * 2 + 4);
}
function ritaSpoke(){
  const P = R.place, d = SAKER[P.id];
  const ok = kanStalla(P.id, P.x, P.y, P.flytt);
  g.fillStyle = ok ? 'rgba(134,192,74,.45)' : 'rgba(232,96,76,.5)';
  g.fillRect(sx(P.x), sy(P.y), d.w * TS, d.h * TS);
  g.strokeStyle = ok ? '#4c8a36' : '#c23e3a'; g.lineWidth = 2; g.strokeRect(sx(P.x) + 1, sy(P.y) + 1, d.w * TS - 2, d.h * TS - 2);
  const sp = G.sak(P.id, d.w, d.h, P.flytt ? P.flytt.n : 1, 0);
  g.globalAlpha = 0.85; rit(sp.c, sx(P.x) - sp.ox * 2, sy(P.y) - sp.oy * 2); g.globalAlpha = 1;
}

// ---------- ritning: gränssnittet ----------
function txt(s, x, y, o = {}){
  const size = o.size || 14; g.font = `${o.bold ? 700 : 400} ${size}px ${FONT}`; g.textAlign = o.align || 'left'; g.textBaseline = 'middle';
  s = String(s);
  if(o.max && g.measureText(s).width > o.max){ while(s.length > 1 && g.measureText(s + '…').width > o.max) s = s.slice(0, -1); s += '…'; }
  // kanten ligger 1 punkt ut (2 punkter fyllde i hålen i 2, 5 och 8 så att siffrorna flöt ihop)
  if(o.kant){ g.fillStyle = o.kant; for(const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(s, Math.round(x + dx), Math.round(y + dy)); }
  g.fillStyle = o.farg || '#52301e'; g.fillText(s, Math.round(x), Math.round(y));
}
function rader(s, max, size, bold){ g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; const ut = []; let r = ''; for(const w of String(s).split(' ')){ const t = r ? r + ' ' + w : w; if(g.measureText(t).width > max && r){ ut.push(r); r = w; } else r = t; } if(r) ut.push(r); return ut; }
function stycke(s, x, y, max, o = {}){ const size = o.size || 13, lh = o.lh || size + 5; const rr = rader(s, max, size, o.bold); rr.forEach((r, i) => txt(r, x, y + i * lh, { ...o, size })); return rr.length * lh; }
const textBredd = (s, size = 14, bold) => { g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; return g.measureText(String(s)).width; };
const r2 = (v) => Math.round(v / 2) * 2;
// Panelerna ritas en gång per storlek och sparas, så att träet och korken får kosta fler penseldrag utan att spelet går långsammare.
const PLATTOR = new Map();
function platta(nyckel, x, y, w, h, m, fn){   // m = marginal runt om för skugga och nål
  let c = PLATTOR.get(nyckel);
  if(!c){ c = Object.assign(document.createElement('canvas'), { width: w + m * 2, height: h + m * 2 }); const q = c.getContext('2d');
    fn((f, X, Y, B, H) => { if(B > 0 && H > 0){ q.fillStyle = f; q.fillRect(X + m, Y + m, B, H); } }, q);
    if(PLATTOR.size > 160) PLATTOR.delete(PLATTOR.keys().next().value); PLATTOR.set(nyckel, c); }
  g.drawImage(c, x - m, y - m);
}
// korkpanel med träram (menyernas anslagstavla)
function kork(x, y, w, h){
  x = r2(x); y = r2(y); w = r2(w); h = r2(h);
  platta(`k${w}.${h}`, x, y, w, h, 6, (p) => {
    p('rgba(42,28,30,.18)', 0, 4, w, h + 2); p('rgba(42,28,30,.28)', 4, h, w - 8, 4);           // skugga under tavlan
    p('#3a2018', 4, 0, w - 8, h); p('#3a2018', 2, 2, w - 4, h - 4); p('#3a2018', 0, 4, w, h - 8); // kontur med rundade hörn
    p('#b87844', 4, 2, w - 8, h - 4); p('#b87844', 2, 4, w - 4, h - 8);                           // träramen i fyra toner
    p('#f6cc8c', 4, 2, w - 8, 2); p('#d89a5c', 4, 4, w - 8, 2); p('#e4ac6c', 2, 4, 2, h - 8);
    p('#6e4026', 4, h - 4, w - 8, 2); p('#94582f', 4, h - 6, w - 8, 2); p('#7c4a2a', w - 4, 4, 2, h - 8);
    for(let i = 22; i < w - 40; i += 22){ const k = A.hash(i, w, 9), l = 8 + r2(k * 10); p('#94582f', i + r2(k * 6), 8, l, 2); p('#d89a5c', i + r2(k * 6) + 2, 10, Math.max(2, l - 6), 2); p('#7c4a2a', i + r2((1 - k) * 6), h - 10, l, 2); }
    for(let i = 26; i < h - 40; i += 26){ const k = A.hash(i, h, 7), l = 8 + r2(k * 10); p('#94582f', 6, i + r2(k * 6), 2, l); p('#94582f', w - 8, i + r2((1 - k) * 6), 2, l); }
    p('#4a2a1c', 12, 12, w - 24, h - 24);
    p('#d8a670', 14, 14, w - 28, h - 28);                                                          // korken
    for(let yy = 14; yy < h - 16; yy += 4) for(let xx = 14; xx < w - 16; xx += 4){ const k = A.hash(xx, yy, 5), k2 = A.hash(yy, xx, 8); if(k < 0.2) p(k < 0.04 ? '#c08a58' : k < 0.12 ? '#cc9a66' : '#e8bc88', xx + (k2 > 0.5 ? 2 : 0), yy + (k2 > 0.7 ? 2 : 0), k < 0.07 ? 4 : 2, 2); }
    p('#9c6840', 14, 14, w - 28, 4); p('#b88050', 14, 18, w - 28, 2); p('#9c6840', 14, 14, 2, h - 28); p('#b88050', 16, 18, 2, h - 32);   // ramens skugga på korken
    p('#f0c894', 16, h - 16, w - 32, 2);
    for(const [L, T] of [[1, 1], [0, 1], [1, 0], [0, 0]]){                                        // hörnbeslag i mässing med skruv
      const m = (c, X, Y, B, H) => p(c, L ? X : w - X - B, T ? Y : h - Y - H, B, H);
      m('#7a4a14', 4, 2, 24, 12); m('#7a4a14', 2, 4, 12, 24); m('#e8b030', 4, 4, 22, 8); m('#e8b030', 4, 4, 8, 22);
      p('#fff4b0', L ? 4 : w - 26, T ? 4 : h - 12, 22, 2); p('#fff4b0', L ? 4 : w - 12, T ? 4 : h - 26, 2, 22);
      p('#b47820', L ? 12 : w - 26, T ? 10 : h - 6, 14, 2); m('#8a5a14', 6, 6, 4, 4); p('#fff8dc', L ? 6 : w - 10, T ? 6 : h - 10, 2, 2); m('#b47820', 20, 6, 2, 2); m('#b47820', 6, 20, 2, 2); }
  });
}
const A = window.ARK;
// papperslapp med nål
function lapp(x, y, w, h, o = {}){
  x = r2(x); y = r2(y); w = r2(w); h = r2(h);
  const f = o.farg || ['#fffaea', '#f6e6c2', '#cfae74'], nc = o.nal === false ? '' : o.nal || '#e8604c';
  platta(`l${w}.${h}.${f}.${nc}`, x, y, w, h, 10, (p) => {
    p('rgba(42,28,30,.16)', 2, 4, w + 2, h + 2); p('rgba(42,28,30,.22)', 4, h, w - 6, 4);
    p('#8a663c', 2, 0, w - 4, h); p('#8a663c', 0, 2, w, h - 4);
    p(f[1], 2, 2, w - 4, h - 4); p(f[0], 2, 2, w - 4, 2); p(f[0], 2, 2, 2, h - 6);
    const ljus = mixCss(f[1], f[0], 0.55); p(ljus, 4, 4, w - 8, Math.min(r2(h * 0.42), h - 12));    // övre halvan fångar ljuset
    for(let i = 0; i < w * h / 900; i++){ const X = 6 + r2(A.hash(i, w, 3) * (w - 16)), Y = 6 + r2(A.hash(i, h, 4) * (h - 16)); p(mixCss(f[1], f[2], 0.28), X, Y, 2, 2); }   // pappersfiber
    p(f[2], 2, h - 4, w - 4, 2); p(mixCss(f[1], f[2], 0.5), w - 4, 4, 2, h - 8);
    if(w >= 60 && h >= 44){                                                                        // uppvikt hörn i trappsteg
      for(let i = 0; i < 6; i++){ p('rgba(42,28,30,.14)', w - 14 + i * 2, h - 6 - i * 2, 2, 2); }
      for(let i = 0; i < 5; i++){ p(f[2], w - 12 + i * 2, h - 4 - i * 2, 2, 2); p(f[0], w - 12 + i * 2, h - 12, 2, 8 - i * 2); }
      p('#8a663c', w - 12, h - 12, 2, 10); p('#8a663c', w - 12, h - 12, 10, 2); }
    if(nc){ const m = r2(w / 2), lj = mixCss(nc, '#fff8ec', 0.5), mo = mixCss(nc, '#2a1c1e', 0.4);
      p('rgba(42,28,30,.28)', m + 2, 4, 8, 4);
      p('#3a2018', m - 4, -8, 8, 14); p('#3a2018', m - 6, -6, 12, 10);
      p(nc, m - 4, -6, 8, 10); p(lj, m - 4, -6, 6, 2); p(lj, m - 4, -6, 2, 6); p('#fff8ec', m - 2, -4, 2, 2); p(mo, m + 2, -2, 2, 6); p(mo, m - 2, 2, 6, 2); }
  });
}
const mixCss = (a, b, t) => '#' + A.mix(parseInt(a.slice(1), 16), parseInt(b.slice(1), 16), t).toString(16).padStart(6, '0');
// knapparnas fem toner: glans, ljus, bas, läpp, kontur
const FARG = { gron: ['#dcf49c', '#8ccc50', '#5ea83c', '#387030', '#1e4426'], orange: ['#ffd0a8', '#f88c58', '#e4603a', '#9c3a2c', '#5c1e20'], turk: ['#c4f6ec', '#5cccbc', '#389c98', '#22686c', '#143e48'], gul: ['#fff8c0', '#f8d050', '#e4a42c', '#9c6018', '#5c3414'], rod: ['#ffb8a4', '#ec6450', '#c43c3c', '#7e2230', '#481420'], gra: ['#ece0cc', '#c4b4a0', '#a49484', '#706458', '#443a38'], tra: ['#f8d090', '#c88c50', '#a4683a', '#64382a', '#3a2018'], lila: ['#ecccf8', '#a474cc', '#7a4ca8', '#4a2c74', '#2a1846'] };
// knapp: rundad platta med glans upptill och tjock läpp nertill; registreras som tryckyta
function knapp(id, x, y, w, h, text, fn, o = {}){
  x = r2(x); y = r2(y); w = r2(w); h = r2(h);
  const farg = o.farg || 'gron', f = FARG[farg], tryckt = R.trycker === id, lyft = tryckt ? 4 : 0, bult = !o.platt && h >= 40;
  platta(`b${w}.${h}.${farg}.${tryckt}.${bult}.${!!o.av}`, x, y, w, h, 4, (p) => {
    const T = lyft, lp = tryckt ? 2 : 6, B = h - 2 - lp;                                           // T = ovansidans topp, B = där läppen börjar
    if(!tryckt) p('rgba(42,28,30,.28)', 4, h, w - 8, 2);
    p(f[4], 6, T, w - 12, h - T); p(f[4], 2, T + 4, w - 4, h - T - 8); p(f[4], 4, T + 2, w - 8, h - T - 4); p(f[4], 0, T + 6, w, h - T - 12);
    p(f[3], 6, T + 2, w - 12, h - T - 4); p(f[3], 4, T + 4, w - 8, h - T - 8); p(f[3], 2, T + 6, w - 4, h - T - 12);   // läppen
    p(f[2], 6, T + 2, w - 12, B - T - 2); p(f[2], 4, T + 4, w - 8, B - T - 6); p(f[2], 2, T + 6, w - 4, B - T - 10);   // ovansidan
    const gl = r2((B - T) * 0.46); p(f[1], 6, T + 2, w - 12, gl); p(f[1], 4, T + 4, w - 8, gl - 2); p(f[1], 2, T + 6, w - 4, gl - 6);
    p(mixCss(f[1], f[2], 0.5), 4, T + 2 + gl, w - 8, 2);
    p(f[0], 8, T + 2, w - 16, 2); p(f[0], 4, T + 4, 4, 2); p(f[0], 2, T + 6, 2, Math.max(2, r2((B - T) * 0.4))); p('#fff8ec', 8, T + 4, 6, 2); p(f[0], 16, T + 4, 4, 2);
    p(mixCss(f[2], f[3], 0.45), w - 4, T + 8, 2, B - T - 12); p(mixCss(f[2], f[3], 0.45), 6, B - 2, w - 12, 2);
    if(bult) for(const bx of [8, w - 12]){ const by = r2((T + B) / 2) - 2; p(f[3], bx, by, 4, 4); p(f[0], bx, by, 2, 2); p(f[1], bx + 2, by + 4, 2, 2); }
  });
  const cy = y + (h - 4) / 2 + lyft - (tryckt ? 2 : 0);
  let tx = x + w / 2;
  if(o.ik){ const ik = G.ikon(o.ik); const iw = text ? 32 + 6 + textBredd(text, o.size || 15, true) : 32; const ix = r2(x + (w - iw) / 2); rit(ik, ix, r2(cy - 16)); tx = ix + 38 + textBredd(text, o.size || 15, true) / 2; }
  if(text) txt(text, tx, cy, { size: o.size || 15, bold: 1, farg: '#fff8ec', kant: f[4], align: 'center', max: w - (o.ik ? 50 : bult ? 28 : 10) });
  if(o.prick){ const q = (c, X, Y, B, H) => { g.fillStyle = c; g.fillRect(x + w - 12 + X, y - 4 + Y, B, H); }; q('#481420', 2, 0, 12, 16); q('#481420', 0, 2, 16, 12); q('#e8483c', 2, 2, 12, 12); q('#ff9a84', 2, 2, 10, 2); q('#ff9a84', 2, 2, 2, 8); q('#fff8ec', 4, 4, 2, 2); q('#a82c34', 4, 12, 10, 2); }
  if(o.av){ g.fillStyle = 'rgba(110,100,88,.55)'; g.fillRect(x + 6, y, w - 12, 2); g.fillRect(x + 2, y + 2, w - 4, 4); g.fillRect(x, y + 6, w, h - 12); g.fillRect(x + 2, y + h - 6, w - 4, 4); g.fillRect(x + 6, y + h - 2, w - 12, 2); }
  if(fn) regKn({ id, x, y, w, h, f: o.av ? (o.avFn || null) : fn });
}
function yta(id, x, y, w, h, fn){ regKn({ id, x, y, w, h, f: fn }); }
// i en rullad lista gäller tryckytan bara inom det synliga (annars låg en halvt dold köpknapp ovanpå ✕)
function regKn(k){
  const c = R.klippRuta;
  if(c){ const x0 = Math.max(k.x, c.x), y0 = Math.max(k.y, c.y), x1 = Math.min(k.x + k.w, c.x + c.w), y1 = Math.min(k.y + k.h, c.y + c.h);
    if(x1 <= x0 || y1 <= y0) return; k.x = x0; k.y = y0; k.w = x1 - x0; k.h = y1 - y0; }
  R.kn.push(k);
}
function stapel(x, y, w, h, andel, farg = '#86c04a'){
  x = r2(x); y = r2(y); w = r2(w); h = r2(h);
  const fw = r2((w - 4) * Math.max(0, Math.min(1, andel))), p = (c, X, Y, B, H) => { if(B > 0 && H > 0){ g.fillStyle = c; g.fillRect(x + X, y + Y, B, H); } };
  p('#3a2018', 2, 0, w - 4, h); p('#3a2018', 0, 2, w, h - 4);
  p('#5c3624', 2, 2, w - 4, h - 4); p('#7c4a30', 2, h - 4, w - 4, 2);                             // den tomma rännan
  p(farg, 2, 2, fw, h - 4); p(mixCss(farg, '#fff8ec', 0.55), 2, 2, fw, 2); if(h >= 10) p(mixCss(farg, '#2a1c1e', 0.3), 2, h - 4, fw, 2);
  if(fw > 6){ p('#fff8ec', 4, 2, 4, 2); p(mixCss(farg, '#fff8ec', 0.35), fw, 2, 2, h - 4); }
  if(w >= 80) for(let i = 1; i < 4; i++) p('rgba(42,28,30,.3)', r2(w * i / 4), 2, 2, h - 4);
}
function tralapp(x, y, w, h){        // HUD-plattorna: trä med fasad kant, ådring och en skruv i varje ände
  x = r2(x); y = r2(y); w = r2(w); h = r2(h);
  platta(`t${w}.${h}`, x, y, w, h, 4, (p) => {
    p('rgba(42,28,30,.28)', 4, h, w - 8, 2);
    p('#3a2018', 4, 0, w - 8, h); p('#3a2018', 2, 2, w - 4, h - 4); p('#3a2018', 0, 4, w, h - 8);
    p('#64382a', 4, 2, w - 8, h - 4); p('#64382a', 2, 4, w - 4, h - 8);
    p('#a4683a', 4, 2, w - 8, h - 8); p('#a4683a', 2, 4, w - 4, h - 12);
    p('#b87a46', 4, 4, w - 8, r2(h * 0.34)); p('#e4ac6c', 6, 2, w - 12, 2); p('#cc9056', 2, 4, 2, h - 12); p('#cc9056', 4, 4, 2, 2);
    p('#7c4a2a', 4, h - 8, w - 8, 2); p('#7c4a2a', w - 4, 6, 2, h - 14);
    for(let i = 0; i * 26 + 22 < w; i++){ const k = A.hash(i, w, h), l = 8 + r2(k * 10), X = 8 + i * 26 + r2(k * 8), Y = r2(k < 0.5 ? 8 + k * 8 : h - 16 + k * 4); if(X + l < w - 6){ p('#8a5430', X, Y, l, 2); p('#c88c50', X + 2, Y + 2, Math.max(2, l - 6), 2); } }
  });
}
function ritaHud(){
  const y = ST + 6, h = 38;
  // betyg, mynt, diamanter, gåva, meny
  const bw = W - 16 - 2 * (h + 6);
  const w1 = r2(bw * 0.26), w2 = r2(bw * 0.42), w3 = bw - w1 - w2 - 12;
  let x = 8;
  tralapp(x, y, w1, h); rit(G.ikon('stjarna'), x + 4, y + 3); txt(R.betyg.toFixed(1), x + 40, y + h / 2 - 1, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e' });
  yta('betyg', x, y, w1, h, () => oppna('mal'));
  x += w1 + 6; { const st = R.myntStuds > 0.1 ? 4 : R.myntStuds > 0 ? 2 : 0;   // räknaren studsar när ett mynt landar (a7)
  tralapp(x, y - st, w2, h); rit(G.ikon('mynt'), x + 4, y + 3 - st); txt(fmt(R.visMynt ?? S.mynt), x + 40, y + h / 2 - 1 - st, { size: 15, bold: 1, farg: '#fff0a0', kant: '#56321e' }); }
  if(S.turbo > Date.now()){ rit(G.ikon('blixt'), x + w2 - 32, y + 3); }
  yta('myntHud', x, y, w2, h, () => oppna('butik', { plats: 'mynt' }));
  x += w2 + 6; tralapp(x, y, w3, h); rit(G.ikon('diamant'), x + 4, y + 3); txt(fmt(S.dia), x + 38, y + h / 2 - 1, { size: 15, bold: 1, farg: '#b8ecff', kant: '#56321e' });
  yta('diaHud', x, y, w3, h, () => oppna('butik', { plats: 'diamanter' }));
  x += w3 + 6;
  knapp('gava', x, y, h, h, '', () => oppna('gava'), { farg: 'gul', ik: 'gava', prick: !S.dag.tagen || (S.utm && S.utm.klar && !S.utm.tagen), platt: 1 });
  knapp('meny', x + h + 6, y, h, h, '', () => oppna('meny'), { farg: 'tra', ik: 'meny', platt: 1 });
  // målet: namn och framsteg, stapeln och vad nästa gymnivå ger
  const my = y + h + 10, mh = 60, m = malNr(S.mal), [a, b] = malFramsteg(m);
  lapp(10, my, W - 20, mh, { nal: '#3fa7a0' });
  const rakna = ['in', 'har', 'anst', 'starka', 'tjana'].includes(m.typ) && b > 1 ? ` · ${fmt(a)}/${fmt(b)}` : '';
  txt(L(['GOAL', 'MÅL']) + ': ' + malNamn(m) + rakna, 22, my + 15, { size: 13, bold: 1, max: W - 130 });
  stapel(22, my + 26, W - 128, 10, a / b, '#3fa7a0');
  const bel = m.dia ? '+' + m.dia : '+' + fmt(m.mynt);
  rit(G.ikon(m.dia ? 'diamant' : 'mynt'), W - 98, my + 6); txt(bel, W - 62, my + 22, { size: 13, bold: 1 });
  { const kvar = 3 - (S.mal % 3), n = niva(), opp = nastaNiva().slice(0, 2);
    const t = L(['Level {0}', 'Nivå {0}'], n) + ' · ' + (kvar === 1 ? L(['1 more goal to level {0}', '1 mål till nivå {0}'], n + 1) : L(['{0} more goals to level {1}', '{0} mål till nivå {1}'], kvar, n + 1))
      + (opp.length ? ' · ' + L(['unlocks {0}', 'öppnar {0}'], opp.join(', ')) : '');
    txt(t, 22, my + 47, { size: 12, farg: '#7c4a2a', max: W - 50 }); }
  yta('mal', 10, my, W - 20, mh, () => oppna('mal'));
  // gymstegen: vilket av de tio gymmen spelaren är i
  const gy = my + mh + 6, gw = 186, gh = 34;
  { tralapp(10, gy, gw, gh);
    txt(L(['Gym {0}/{1}', 'Gym {0}/{1}'], S.lokal + 1, LOKALER.length), 20, gy + gh / 2 - 2, { size: 13, bold: 1, farg: '#fff8ec', kant: '#56321e' });
    for(let i = 0; i < LOKALER.length; i++){ const px = 96 + i * 9, py = gy + 12;
      g.fillStyle = '#2a1c1e'; g.fillRect(px - 1, py - 1, 8, 10);
      g.fillStyle = i < S.lokal ? '#86c04a' : i === S.lokal ? '#f6d050' : '#7a4e3a'; g.fillRect(px, py, 6, 8);
      if(i === S.lokal + 1 && LOKALER[i].niva <= niva() && S.mynt >= LOKALER[i].pris && Math.sin(R.t * 6) > 0){ g.fillStyle = '#fff8ec'; g.fillRect(px, py, 6, 2); } }
    yta('gymstege', 10, gy, gw, gh, () => oppna('gymstege')); }
  // dagens utmaning som en lapp bredvid gymstegen; trycket öppnar Mål
  if(S.utm){ const u = S.utm, ux = 10 + gw + 6, uw = W - 10 - ux, hamta = u.klar && !u.tagen;
    lapp(ux, gy, uw, gh, { nal: '#7a4ca8', farg: ['#f4e6fa', '#e4ccf2', '#a888c8'] });
    rit(G.ikon(u.klar ? 'bock' : u.typ === 'in' ? 'kassa' : TYPIKON[u.typ] || 'stjarna'), ux + 2, gy + 1);   // bocken så fort den är klar (m12)
    txt(L(['Today\'s challenge', 'Dagens utmaning']), ux + 36, gy + 11, { size: 11, bold: 1, farg: '#7a4ca8', max: uw - 40 });
    // vad utmaningen gäller: «4/8 Bänkpress» (m12)
    const vad = u.typ === 'in' ? L(['check-ins', 'inblippningar']) : (k => k ? L(SAKER[k].namn) : '')(Object.keys(SAKER).find(k => SAKER[k].typ === u.typ));
    txt(hamta ? L(['Done! Collect', 'Klar! Hämta']) : `${Math.min(u.har, u.n)}/${u.n} ${vad}`, ux + 36, gy + 24, { size: 12, bold: 1, max: uw - 40, farg: u.tagen ? '#386c2e' : undefined });
    if(hamta){ g.fillStyle = '#2a1c1e'; g.fillRect(r2(ux + uw - 12), r2(gy - 4), 14, 14); g.fillStyle = '#e8604c'; g.fillRect(r2(ux + uw - 10), r2(gy - 2), 10, 10); g.fillStyle = '#ff9a84'; g.fillRect(r2(ux + uw - 10), r2(gy - 2), 4, 2); }
    yta('utmHud', ux, gy, uw, gh, () => oppna('mal')); }
  if(S.guide.klar) handKnapp(gy + gh + 10);   // veckans händelse (s5)
  // zoomknappar (u8) till höger under toppen, när gymmet är större än skärmen eller zoomen är ändrad
  if(S.guide.klar && ((IC() + 1) * TS > W - 8 || R.zoom !== 1)){ const zy = gy + gh + 10, st = zoomSteg(), i = st.indexOf(R.zoom);
    knapp('zoomIn', W - 104, zy, 44, 44, '', () => stegZoom(1), { farg: 'tra', ik: 'plus', platt: 1, av: i >= st.length - 1, avFn: () => {} });
    knapp('zoomUt', W - 54, zy, 44, 44, '', () => stegZoom(-1), { farg: 'tra', ik: 'minus', platt: 1, av: i <= 0, avFn: () => {} }); }
  // nedre knappraden
  const ky = H - SB - 66, kh = 56, kw = r2((W - 16 - 16) / 3);
  knapp('bygg', 8, ky, kw, kh, L(['Build', 'Bygg']), () => oppna('bygg'), { farg: 'gron', ik: 'bygg', prick: Object.keys(S.nyttMarke).some(k => SAKER[k]) });
  knapp('personal', 16 + kw, ky, kw, kh, L(['Staff', 'Personal']), () => oppna('personal'), { farg: 'turk', ik: 'personal', prick: Object.keys(S.nyttMarke).some(k => PERSONAL[k]) });
  knapp('butik', 24 + kw * 2, ky, kw, kh, L(['Shop', 'Butik']), () => oppna('butik', { plats: 'knapp' }), { farg: 'orange', ik: 'butik', prick: startpaketAktivt() });
  // små knappar till vänster ovanför, 44 punkter höga och med namnet under
  for(const [i, id, namn, farg, ik] of [[0, 'kompisar', L(['Friends', 'Kompisar']), 'lila', 'kompis'], [1, 'album', L(['Album', 'Album']), 'tra', 'album']]){
    const bx = 8 + i * 64;
    knapp(id, bx, ky - 68, 56, 44, '', () => oppna(id), { farg, ik, platt: 1, prick: id === 'kompisar' && lyftVantar() });   // söndag: lyfttävlingen väntar (s6)
    txt(namn, bx + 28, ky - 13, { size: 11, bold: 1, farg: '#fff8ec', kant: '#2a1c1e', align: 'center', max: 62 });
    yta(id + '-namn', bx, ky - 22, 56, 18, () => oppna(id)); }
  if(S.turbo > Date.now()){ const k = Math.ceil((S.turbo - Date.now()) / 60e3); lapp(W - 112, ky - 46, 104, 34, { nal: '#f6d050' }); rit(G.ikon('blixt'), W - 108, ky - 45); txt(L(['x2 · {0} min', 'x2 · {0} min'], k), W - 72, ky - 29, { size: 13, bold: 1 }); }
  else if(startpaketAktivt()){ knapp('startpaketHud', 136, ky - 68, W - 144, 44, L(['Offer', 'Erbjudande']) + ' · ' + erbjudandeTid(), () => oppna('butik', { plats: 'erbjudande' }), { farg: 'gul', size: 13, ik: 'startpaket', platt: 1 }); }   // hela ordet och tiden som är kvar
}
// golvet ovanpå: tryckytor för medlemmar i kö, pölar och saker
function varldsYtor(){
  if(R.modal) return;
  if(R.place) return;
  // sakerna först, så att medlemmar och pölar ovanpå tar emot trycket
  const Z = R.zoom;   // ytorna ligger i skärmens punkter
  for(const s of S.saker){ const d = SAKER[s.id], t = s.trasig ? 24 : 0; yta('sak-' + s.id + (s.trasig ? '-trasig' : ''), zsx(s.x), (sy(s.y) - t) * Z, d.w * TS * Z, (d.h * TS + t) * Z, () => oppna('sak', { s })); }
  for(const p of S.pol){ const m = Math.max(0, (44 - TS * Z) / 2); yta('pol', zsx(p.x) - m, zsy(p.y) - m, TS * Z + m * 2, TS * Z + m * 2, () => { const i = S.pol.indexOf(p); if(i >= 0){ S.pol.splice(i, 1); ge(3); popText(p.x + 0.5, p.y, '+3'); ljud('stad'); } }); }
  for(const k of R.passKn || []) yta(k.id, k.x, k.y, k.w, k.h, () => startaPass(k.s));   // «Starta passet» (s3)
  for(const k of R.salSkyltar || []) yta(k.id, k.x, k.y - 4, k.w, k.h + 4, () => { oppna('personal'); R.scrollMal = Object.keys(PERSONAL).indexOf(k.roll) * 110; });
  // stjärnmedlemmen går att trycka på (s2): rutan med målet
  { const f = R.folk.find(f => f.m === S.stj && !f.dold); if(f){ const h = Math.max(48, 76 * Z), w = Math.max(44, 40 * Z); yta('stjarnmedlem', zsx(f.x) - w / 2, zsy(f.y) + 4 * Z - h, w, h, () => oppna('stjarna')); } }
  const ko = R.folk.filter(f => f.ts === 'ko');
  if(ko[0]){ const h = Math.max(44, 70 * Z); yta('medlem-in', zsx(ko[0].x) - 22, zsy(ko[0].y) + 4 * Z - h, 44, h, () => blippaIn(ko[0])); }
}

// ---------- modalerna ----------
function oppna(typ, data = {}){
  R.modal = { typ, ...data }; R.scroll = 0; ljud('klick');
  if(typ === 'bygg'){ if(!S.guide.klar && S.guide.steg === 0) { R.flik = 'service'; guideNasta(); }
    else { const m = malNr(S.mal); if(S.guide.klar && m.typ === 'har' && SAKER[m.id] && !malKlart(m) && SAKER[m.id].niva <= niva()) R.flik = SAKER[m.id].kat; } }   // fliken där målets sak finns
  if(typ === 'butik') PL.butik(data.plats || 'okand');   // p2: en gång per väg in, med platsen
  if(typ === 'mal' && !S.guide.klar && S.guide.steg === 5) guideKlar(true);
  if(typ === 'kompisar') kompisAnslut();
}
function stang(){ R.modal = null; ljud('klick'); }
function modalRam(titel, o = {}){
  const x = 8, y = ST + 54, w = W - 16, h = o.h ? Math.min(r2(o.h), H - ST - 54 - SB - 10) : H - y - SB - 10;   // o.h: en lägre ruta för lite innehåll
  morkt('rgba(42,28,30,.55)');
  yta('modal-bakom', 0, 0, W, H, () => {});
  kork(x, y, w, h);
  // titelskylt i trä
  const tw = Math.min(w - 100, textBredd(titel, 17, true) + 40);
  tralapp(x + w / 2 - tw / 2, y - 14, tw, 36);
  txt(titel, x + w / 2, y + 3, { size: 17, bold: 1, farg: '#fff8ec', kant: '#56321e', align: 'center', max: tw - 16 });
  if(o.stang !== false) knapp('stang', x + w - 46, y - 10, 40, 40, '', stang, { farg: 'rod', ik: 'kryss', platt: 1 });
  return { x: x + 14, y: y + 30, w: w - 28, h: h - 44 };
}
function klippStart(r){ g.save(); g.beginPath(); g.rect(r.x - 4, r.y, r.w + 8, r.h); g.clip(); R.klippRuta = { x: r.x - 4, y: r.y, w: r.w + 8, h: r.h }; }
function klippSlut(r, innehall){ g.restore(); R.klippRuta = null; R.scrollMax = Math.max(0, innehall - r.h); R.scrollRuta = r; if(R.scrollMax > 0){ const andel = r.h / innehall, sh = Math.max(30, r.h * andel), syy = r.y + (r.h - sh) * (R.scroll / R.scrollMax); g.fillStyle = 'rgba(86,50,30,.6)'; g.fillRect(r.x + r.w + 2, r2(syy), 4, r2(sh)); } }
function synligKnapp(r, y, h){ return y + h > r.y && y < r.y + r.h; }
// a9: rutorna poppar in på 0,15 s. Skalan tar bara steg där en bildpunkt blir ett helt antal skärmpixlar (som zoomen),
// och förskjutningen läggs på hela skärmpixlar, så att pixlarna är skarpa även medan rutan växer.
const modalTid = () => R.modalT || 0;
function popSkala(t){
  if(t >= 0.15) return 1;
  const a = t / 0.15, raa = 0.6 + 0.4 * (1 - (1 - a) * (1 - a)), p0 = 2 * DPR, steg = [];
  for(let k = Math.ceil(p0 * 0.5); k <= p0; k++) steg.push(k / p0);
  return steg.reduce((b, v) => Math.abs(v - raa) < Math.abs(b - raa) ? v : b, steg[0]);
}
// mörkret bakom en ruta täcker alltid hela skärmen, också medan rutan skalas in
function morkt(farg){ g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = farg; g.fillRect(0, 0, W, H); g.restore(); }
// belopp i en ruta räknas upp från 0 på 0,45 s efter att rutan poppat in (a9)
function uppRaknat(v){ const a = Math.max(0, Math.min(1, (modalTid() - 0.1) / 0.45)); return Math.round(v * (1 - (1 - a) * (1 - a) * (1 - a))); }
function ritaModal(){
  const M = R.modal; if(!M) return;
  if(M !== R.modalSett){ R.modalSett = M; R.modalT = 0; }
  const F = MODAL[M.typ], s = popSkala(R.modalT);
  if(s < 1){ const cx = W / 2, cy = H / 2; g.setTransform(DPR * s, 0, 0, DPR * s, Math.round(DPR * cx * (1 - s)), Math.round(DPR * cy * (1 - s))); }
  if(F) F(M);
  if(s < 1) g.setTransform(DPR, 0, 0, DPR, 0, 0);
  R.klippRuta = null;
  // ✕ tar alltid emot trycket först: den registreras sist (traff() letar bakifrån)
  const i = R.kn.findIndex(k => k.id === 'stang'); if(i >= 0) R.kn.push(R.kn.splice(i, 1)[0]);
}
// låst sak: nivån som krävs och hur många mål som är kvar dit (tre mål = en nivå), så att låset hänger ihop med målet (u7)
const malTillNiva = (n) => Math.max(0, n * 3 - S.mal);
function lastNiva(n, kx, ky){
  rit(G.ikon('las'), kx + 4, ky - 6); txt(L(['Level {0}', 'Nivå {0}'], n), kx + 40, ky + 10, { size: 13, bold: 1, max: 64 });
  const k = malTillNiva(n);
  txt(k === 1 ? L(['1 goal to go', '1 mål kvar']) : L(['{0} goals to go', '{0} mål kvar'], k), kx + 50, ky + 36, { size: 11, bold: 1, farg: '#7c4a2a', align: 'center', max: 100 });
}
const MODAL = {
  gymstege(M){
    const r = modalRam(L(['10 gyms to conquer', '10 gym att erövra']));
    klippStart(r);
    let y = r.y + 4 - R.scroll; const h = 104;
    stycke(L(['Start in a tiny basement and work your way up to the City Arena.', 'Börja i en liten källare och arbeta dig upp till stadsarenan.']), r.x + 4, y + 12, r.w - 8, { size: 13, lh: 16, farg: '#3e2418' });
    y += 44;
    if(S.kedja){ txt(L(['City {0} · the chain gives +{1}% income', 'Stad {0} · kedjan ger +{1} % intäkt'], S.kedja + 1, Math.round((kedjaMult() - 1) * 100)), r.x + 4, y + 2, { size: 13, bold: 1, farg: '#a87020', max: r.w - 8 }); y += 24; }
    LOKALER.forEach((l, i) => {
      if(synligKnapp(r, y, h)){
        const nu = i === S.lokal, klar = i < S.lokal, nasta = i === S.lokal + 1, las = l.niva > niva();
        lapp(r.x + 2, y, r.w - 4, h - 8, { nal: nu ? '#f6d050' : klar ? '#86c04a' : '#a89a88', farg: nu ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
        // planritning i skala: rutorna som gymmet har
        const sk = 3, pw = l.c * sk, ph = l.r * sk, px = r.x + 14 + (52 - pw) / 2, py = y + 12 + (48 - ph) / 2;
        { const X = r2(px), Y = r2(py), w = r2(pw), hh = r2(ph), ok = klar || nu, f = (c, a, b, B, H) => { g.fillStyle = c; g.fillRect(X + a, Y + b, B, H); };
          const golv = ok ? [['#a49886', '#bcb09c', '#887c70'], ['#c88c50', '#e4ac6c', '#a4683a'], ['#e8c48c', '#f8dcac', '#c89c64'], ['#f0e6d4', '#fff8ec', '#d0c0a8']][l.golv] : ['#8c8074', '#9c9084', '#746860'];
          const vagg = ok ? [['#a8503e', '#e48c68'], ['#a8503e', '#e48c68'], ['#3fa7a0', '#b4f4e4'], ['#54485a', '#8c7c94']][Math.min(3, Math.floor(i / 2.6))] : ['#64584e', '#8c8074'];
          f('rgba(42,28,30,.25)', 0, hh + 4, w + 4, 2); f('#3a2018', -4, -8, w + 8, hh + 12); f(vagg[0], -2, -6, w + 4, hh + 8); f(vagg[1], -2, -6, w + 4, 2);
          f(golv[0], 0, 0, w, hh); for(let q = 0; q < hh; q += 6) for(let c = 0; c < w; c += 6) if((q + c) / 6 % 2) f(golv[1], c, q, Math.min(6, w - c), Math.min(6, hh - q)); f(golv[2], 0, 0, w, 2); f(golv[2], 0, 0, 2, hh);
          f('#ffc494', 6, hh, 6, 2); f('#e8643c', 6, hh + 2, 6, 2); }
        txt(L(['Gym {0}', 'Gym {0}'], i + 1), r.x + 40, y + 76, { size: 12, bold: 1, align: 'center' });
        txt(L(l.namn), r.x + 82, y + 20, { size: 15, bold: 1, max: r.w - 200 });
        stycke(L(l.text), r.x + 82, y + 38, r.w - 196, { size: 12, lh: 15 });
        txt(L(['{0}×{1} squares', '{0}×{1} rutor'], l.c, l.r), r.x + 82, y + 82, { size: 12, farg: '#6e6458' });
        const kx = r.x + r.w - 104, ky = y + 30;
        if(nu) txt(L(['You are here', 'Du är här']), kx + 47, ky + 18, { size: 13, bold: 1, align: 'center', farg: '#a87020' });
        else if(klar) rit(G.ikon('bock'), kx + 31, ky + 2);
        else if(las || !nasta){ rit(G.ikon('las'), kx + 4, ky); txt(L(['Level {0}', 'Nivå {0}'], l.niva), kx + 40, ky + 16, { size: 13, bold: 1 }); }
        else byggutKnapp(l, kx, ky);
      }
      y += h;
    });
    y += kedjaKort(r, y);   // gymkedjan (s4)
    klippSlut(r, y + R.scroll - r.y);
    if(sistaGym() && !M._rullad){ M._rullad = true; R.scroll = Math.max(0, y + R.scroll - r.y - r.h); }   // i stadsarenan: rulla ner till kedjans kort
  },
  handelse(M){
    if(!handAktiv()){ R.modal = null; return; }
    const T = handTema(), HD = S.hand, r = modalRam(L(T.namn));
    klippStart(r);
    let y = r.y + 4 - R.scroll;
    // temat: vad som ger +50 % och hur länge veckan håller på
    const saker = T.typer ? Object.keys(SAKER).filter(k => T.typer.includes(SAKER[k].typ) && SAKER[k].niva <= niva()).map(k => L(SAKER[k].namn)) : [];
    const lista = saker.length ? L(['+50%: {0}', '+50 %: {0}'], saker.join(', ')) : '';
    const tw = r.w - 84, nT = rader(L(T.text), tw, 13).length, nL = lista ? rader(lista, tw, 12).length : 0, hh = 44 + nT * 16 + nL * 15;
    lapp(r.x + 2, y, r.w - 4, hh, { nal: FARG[T.farg[0]][1], farg: ['#fff0a0', '#f6d050', '#c8962c'] });
    rit(G.ikon('pokal'), r.x + 20, y + 16);
    stycke(L(T.text), r.x + 70, y + 18, tw, { size: 13, lh: 16, bold: 1 });
    if(lista) stycke(lista, r.x + 70, y + 20 + nT * 16, tw, { size: 12, lh: 15, farg: '#6e4a10' });
    const k = dagarKvar(); txt(k <= 1 ? L(['Last day!', 'Sista dagen!']) : L(['{0} days left', '{0} dagar kvar'], k), r.x + 70, y + hh - 16, { size: 12, bold: 1, farg: k <= 1 ? '#c23e3a' : '#7c4a2a', max: tw });
    y += hh + 8;
    // de tre målen
    for(let i = 0; i < 3; i++){ const h = 84, klar = handKlar(i), tagen = HD.tagna[i];
      if(synligKnapp(r, y, h)){
        lapp(r.x + 2, y, r.w - 4, h - 8, { nal: tagen ? '#86c04a' : '#3fa7a0' });
        txt(handMalNamn(i), r.x + 14, y + 20, { size: 14, bold: 1, max: r.w - 140 });
        txt(`${fmt(Math.min(HD.r[i], HD.n[i]))}/${fmt(HD.n[i])}`, r.x + 14, y + 42, { size: 12, bold: 1, farg: '#6e6458' });
        stapel(r.x + 14, y + 52, r.w - 140, 10, Math.min(1, HD.r[i] / HD.n[i]), tagen ? '#86c04a' : '#3fa7a0');
        const kx = r.x + r.w - 112;
        if(tagen) rit(G.ikon('bock'), kx + 36, y + 18);
        else if(klar) knapp('handHamta' + i, kx, y + 14, 100, 46, L(['Collect', 'Hämta']), () => handHamta(i), { farg: 'gron', size: 14 });
        else { rit(G.ikon('mynt'), kx + 4, y + 18); txt('+' + fmt(HD.mynt[i]), kx + 40, y + 34, { size: 14, bold: 1, max: 64 }); }
      }
      y += h; }
    // priset för alla tre
    { const h = 96, alla = HD.tagna.every(Boolean);
      if(synligKnapp(r, y, h)){
        lapp(r.x + 2, y, r.w - 4, h - 8, { nal: '#e8604c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
        rit(G.ikon('diamant'), r.x + 12, y + 12); rit(G.ikon('pokal'), r.x + 12, y + 46);
        stycke(HD.pris ? L(['The trophy is on the wall!', 'Pokalen står på väggen!']) : L(['All three: {0} diamonds and a trophy for the wall', 'Alla tre: {0} diamanter och en pokal till väggen'], HAND_DIA), r.x + 54, y + 22, r.w - 180, { size: 13, lh: 16, bold: 1 });
        txt(L(['Trophies: {0}', 'Pokaler: {0}'], (S.pokaler || []).length), r.x + 54, y + 72, { size: 12, farg: '#6e4a10', max: r.w - 180 });
        const kx = r.x + r.w - 112;
        if(HD.pris) rit(G.ikon('bock'), kx + 36, y + 26);
        else if(alla) knapp('handPris', kx, y + 20, 100, 46, L(['Collect', 'Hämta']), handPris, { farg: 'gul', size: 14 });
        else { rit(G.ikon('las'), kx + 36, y + 26); }
      }
      y += h; }
    klippSlut(r, y + R.scroll - r.y);
  },
  tema(M){
    const r = modalRam(L(['Floors and walls', 'Golv och väggar']));
    klippStart(r);
    let y = r.y + 4 - R.scroll;
    stycke(L(['Change the floor and walls in every gym. Buy a style once, then switch for free.', 'Byt golv och väggar i alla gym. Köp en stil en gång och byt sedan fritt.']), r.x + 4, y + 12, r.w - 8, { size: 13, lh: 16, farg: '#fff8ec', kant: '#56321e' });
    y += 48;
    for(const typ of ['golv', 'vagg']){
      txt(typ === 'golv' ? L(['Floor', 'Golv']) : L(['Wall', 'Vägg']), r.x + 4, y + 10, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e' });
      y += 24;
      for(const t of [null].concat(TEMA[typ])){ const h = 96, id = t ? t.id : 'eget', vald = (S.tema && S.tema[typ] || null) === (t ? t.id : null), har = !t || temaKopt(typ, t.id);
        if(synligKnapp(r, y, h)){
          lapp(r.x + 2, y, r.w - 4, h - 8, { nal: vald ? '#86c04a' : '#3fa7a0', farg: vald ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
          const bx = r.x + 10, by = y + 8;
          g.save(); g.beginPath(); g.rect(bx, by, 72, 72); g.clip();
          if(typ === 'golv'){ const gt = t ? t.g : lok().golv; for(let j = 0; j < 3; j++) for(let i = 0; i < 3; i++) rit(G.golvRuta(gt, i + 2, j + 2), bx + i * 32 - 12, by + j * 32 - 12); }
          else { const vs = t ? t.v : lok().vagg; for(let i = 0; i < 3; i++){ rit(G.vaggRuta(vs, i + 1), bx + i * 32 - 12, by); rit(G.golvRuta(golvTyp(), i, 1), bx + i * 32 - 12, by + 64); } }
          g.restore();
          txt(t ? L(t.namn) : L(['The gym\'s own', 'Gymmets eget']), bx + 82, y + 24, { size: 15, bold: 1, max: r.w - 210 });
          if(!t) stycke(L(['Changes when the gym grows.', 'Byts när gymmet växer.']), bx + 82, y + 44, r.w - 210, { size: 12, lh: 15 });
          const kx = r.x + r.w - 104, ky = y + 26;
          if(vald){ rit(G.ikon('bock'), kx + 8, ky + 4); txt(L(['Chosen', 'Vald']), kx + 46, ky + 20, { size: 13, bold: 1, farg: '#386c2e', max: 54 }); }
          else if(har) knapp('tema-' + typ + '-' + id, kx, ky, 94, 40, L(['Choose', 'Välj']), () => temaValj(typ, t), { farg: 'gron', size: 14 });
          else knapp('tema-' + typ + '-' + id, kx, ky, 94, 40, String(t.dia), () => temaValj(typ, t), { farg: 'turk', ik: 'diamant', size: 14 });
        }
        y += h; }
      y += 6;
    }
    klippSlut(r, y + R.scroll - r.y);
  },
  lyft(M){
    const r = modalRam(L(['City\'s strongest', 'Stadens starkaste']));
    let y = r.y + 4;
    const m = M.l[Math.min(M.i, 2)];
    if(M.fas !== 'klar'){
      txt(L(['Lift {0} of 3', 'Lyft {0} av 3'], M.i + 1) + ' · ' + m.n + ' · ' + L(STEGNAMN[steg(m)]), r.x + 4, y + 10, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e', max: r.w - 8 });
      y += 28;
      // scenen: medlemmen med stången, och mätaren till höger
      const sh = 240; lapp(r.x, y, r.w, sh, { nal: false, farg: ['#f0e4cc', '#e8d4b4', '#c8a878'] });
      const pose = M.fas === 'sikta' ? ['knaboj', 0] : M.t < 0.4 ? ['knaboj', 2] : M.poang[M.poang.length - 1] >= 12 ? ['lyft', 0] : ['ledsen', 0];
      // lyftplattformen och medlemmen i spelets vanliga skala (1 bildpunkt = 2×2), så att pixlarna är lika stora som i gymmet
      const fc = G.figur(m.l, steg(m), pose[0], pose[1], false, 0, m.g), cx = r2(r.x + (r.w - 90) / 2), gy = y + sh - 48;
      const X0 = r2(r.x), Y0 = r2(y), sb = r2(r.w), dx = cx - X0, dy = r2(gy) - Y0;
      platta(`lyft${sb}.${sh}.${dx}`, X0, Y0, sb, sh, 0, (p) => {   // tävlingshallen: tegelvägg med strålkastarljus, vimplar, gummigolv och plattform
        const x1 = sb - 8, y1 = sh - 8, gl = dy - 14;
        for(let j = 0; 8 + j * 8 < gl; j++) for(let i = -1; i * 16 < x1; i++){ const bx = Math.max(8, 8 + i * 16 + (j % 2) * 8), e = Math.min(x1, 8 + i * 16 + (j % 2) * 8 + 16), Y = 8 + j * 8; if(e <= bx) continue;
          const av = Math.hypot(bx + 8 - dx, (Y - gl + 40) * 0.8), k = A.hash(i, j, 3), T = av < 62 ? ['#e48c68', '#f4b08c', '#c86a4c'] : av < 100 ? ['#c86a4c', '#e48c68', '#a8503e'] : k < 0.3 ? ['#a8503e', '#c86a4c', '#823a34'] : ['#94463a', '#b4604a', '#743230'];
          p(T[2], bx, Y, e - bx, 8); p(T[0], bx, Y, e - bx - 2, 6); p(T[1], bx, Y, e - bx - 2, 2); }
        p('#3a303e', 8, gl - 10, x1 - 8, 10); p('#7c6e78', 8, gl - 10, x1 - 8, 2); p('#281e2a', 8, gl - 2, x1 - 8, 2);
        p('#544648', 8, gl, x1 - 8, y1 - gl); p('#40343a', 8, gl, x1 - 8, 4); for(let i = 0; i < 90; i++) p(i % 2 ? '#685858' : '#40343a', 8 + r2(A.hash(i, 1, 2) * (x1 - 12)), gl + 6 + r2(A.hash(i, 2, 5) * (y1 - gl - 10)), 2, 2);
        for(let i = 0; 10 + i * 20 < x1 - 14; i++){ const c = [['#f8d450', '#fff4b0', '#dca434'], ['#e8604c', '#ff9a84', '#a83034'], ['#3fa7a0', '#b4f4e4', '#2a7a80']][i % 3]; for(let k = 0; k < 5; k++){ p(c[0], 10 + i * 20 + k * 2, 12 + k * 2, 16 - k * 4 > 0 ? 16 - k * 4 : 2, 2); p(c[1], 10 + i * 20 + k * 2, 12 + k * 2, 2, 2); } } p('#64382a', 8, 10, x1 - 8, 2);
        p('rgba(30,26,20,.35)', dx - 66, dy + 24, 136, 4); p('#3a2018', dx - 68, dy - 6, 136, 32);                                             // plattformen
        p('#40343a', dx - 66, dy - 4, 132, 20); p('#54485a', dx - 66, dy - 4, 132, 2); p('#d29856', dx - 40, dy - 4, 80, 20); p('#f0c484', dx - 40, dy - 4, 80, 2); for(let i = 0; i < 3; i++) p('#ac7040', dx - 40, dy + 2 + i * 6, 80, 2);
        p('#e8643c', dx - 66, dy + 16, 132, 8); p('#ffc494', dx - 66, dy + 16, 132, 2); p('#9c3a2c', dx - 66, dy + 22, 132, 2);
      });
      rit(fc, cx - fc.width, gy + 4 - fc.height * 2);
      const mx = r.x + r.w - 76, my = y + 24, mw = 36, mh = sh - 60;
      const q = (c, a, b, B, H) => { g.fillStyle = c; g.fillRect(a, b, B, H); };
      q('#3a2018', mx - 8, my - 8, mw + 16, mh + 16); q('#e8b030', mx - 6, my - 6, mw + 12, mh + 12); q('#fff4b0', mx - 6, my - 6, mw + 12, 2); q('#fff4b0', mx - 6, my - 6, 2, mh + 10); q('#9c6018', mx - 6, my + mh + 4, mw + 12, 2); q('#9c6018', mx + mw + 4, my - 4, 2, mh + 10);
      q('#281e2a', mx - 2, my - 2, mw + 4, mh + 4); q('#54485a', mx, my, mw, mh); q('#3a303e', mx, my, mw, 4); for(let i = 1; i < 10; i++) q('#7c6e78', mx, r2(my + mh * i / 10), i % 5 ? 8 : 16, 2);
      const fy = r2(my + mh * (1 - M.mitt - M.falt / 2)), fh = r2(mh * M.falt);
      q('#5ea83c', mx, fy, mw, fh); q('#8ccc50', mx, fy, mw, r2(fh / 2)); q('#dcf49c', mx, fy, mw, 2); q('#387030', mx, fy + fh - 2, mw, 2);
      const py = r2(my + mh * (1 - M.p));
      q('#3a2018', mx - 14, py - 6, mw + 28, 12); q('#f8d050', mx - 12, py - 4, mw + 24, 8); q('#fff8c0', mx - 12, py - 4, mw + 24, 2); q('#b47820', mx - 12, py + 2, mw + 24, 2);
      if(M.fas === 'lyfter') txt(M.text, r.x + r.w / 2 - 40, y + 30, { size: 20, bold: 1, align: 'center', farg: '#fff8ec', kant: '#56321e', max: r.w - 120 });
      y += sh + 10;
      // poängen hittills
      for(let i = 0; i < 3; i++){ const bx = r.x + i * r2(r.w / 3), bw = r2(r.w / 3) - 6;
        lapp(bx, y, bw, 44, { nal: false, farg: i < M.poang.length ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
        txt(i < M.poang.length ? L(['{0} points', '{0} poäng'], M.poang[i]) : '–', bx + bw / 2, y + 22, { size: 14, bold: 1, align: 'center', max: bw - 8 }); }
      y += 56;
      stycke(L(['Tap when the marker is in the green zone.', 'Tryck när markören är i det gröna fältet.']), r.x + 4, y + 8, r.w - 8, { size: 13, lh: 16, farg: '#fff8ec', kant: '#56321e' });
      knapp('lyftKnapp', r.x, r.y + r.h - 64, r.w, 60, L(['Lift!', 'Lyft!']), () => lyftTryck(M), { farg: 'gul', ik: 'hantel', size: 20, av: M.fas !== 'sikta', avFn: () => {} });
      return;
    }
    // resultatet och söndagens topplista
    const L0 = lyftIdag(), kvar = LYFT_FORSOK - L0.forsok, basta = M.l.reduce((a, b) => (b.xp > a.xp ? b : a), M.l[0]);
    lapp(r.x, y, r.w, 168, { nal: '#e8604c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
    rit(G.figur(basta.l, steg(basta), 'jubel', Math.floor(R.t * 4), false, 0, basta.g), r.x + 22, y + 18);
    txt(L(['{0} points', '{0} poäng'], M.summa), r.x + 130, y + 40, { size: 24, bold: 1, max: r.w - 140 });
    txt(M.poang.join(' + '), r.x + 130, y + 68, { size: 13, farg: '#6e4a10', max: r.w - 140 });
    txt(L(['Best today: {0}', 'Bästa i dag: {0}'], L0.basta), r.x + 130, y + 94, { size: 14, bold: 1, max: r.w - 140 });
    if(M.dia){ rit(G.ikon('diamant'), r.x + 126, y + 110); txt(L(['You competed: +{0} diamonds', 'Du tävlade: +{0} diamanter'], M.dia), r.x + 164, y + 128, { size: 12, bold: 1, max: r.w - 174 }); }
    y += 180;
    txt(L(['Today\'s lifts', 'Dagens lyft']), r.x + 4, y + 8, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e' });
    y += 22;
    const lista = lyftLista();
    lista.slice(0, 5).forEach((v, i) => { lapp(r.x, y + 4, r.w, 40, { nal: false, farg: v.jag ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
      txt(`${i + 1}. ${v.namn}`, r.x + 12, y + 24, { size: 14, bold: v.jag ? 1 : 0, max: r.w - 110 });
      txt(L(['{0} p', '{0} p'], v.p), r.x + r.w - 12, y + 24, { size: 14, bold: 1, align: 'right' }); y += 44; });
    if(lista.length === 1) stycke(L(['Invite friends and see who has the strongest gym on Sunday.', 'Bjud in kompisar och se vem som har det starkaste gymmet på söndag.']), r.x + 4, y + 14, r.w - 8, { size: 13, farg: '#fff8ec', kant: '#56321e' });
    const bw = r2(r.w / 2) - 4;
    if(kvar > 0) knapp('lyftIgen', r.x, r.y + r.h - 56, bw, 52, L(['Try again ({0} left)', 'Försök igen ({0} kvar)'], kvar), lyftStart, { farg: 'orange', size: 13 });
    else txt(L(['No tries left – see you next Sunday!', 'Inga försök kvar – vi ses nästa söndag!']), r.x + bw / 2, r.y + r.h - 30, { size: 12, bold: 1, align: 'center', farg: '#fff8ec', kant: '#56321e', max: bw });
    knapp('lyftKlar', r.x + bw + 8, r.y + r.h - 56, bw, 52, L(['Done', 'Klart']), () => { R.modal = null; oppna('kompisar'); }, { farg: 'gron', size: 15 });
  },
  nystad(M){
    const text = L(['Start again in a basement? Coins, machines, staff, members and goals start over. Diamonds, purchases, star cards and the bonus stay.', 'Börja om i en källare? Mynt, maskiner, personal, medlemmar och mål börjar om. Diamanter, köp, stjärnkort och bonusen står kvar.']);
    const x = 24, w = W - 48, extra = Math.max(0, rader(text, w - 88, 13).length - 5) * 17, h = 330 + extra, y = r2((H - h) / 2);
    morkt('rgba(42,28,30,.6)'); yta('modal-bakom', 0, 0, W, H, () => {});
    kork(x, y, w, h); lapp(x + 20, y + 22, w - 40, h - 44, { nal: '#e8604c' });
    rit(G.ikon('bygg'), x + w / 2 - 16, y + 38);
    txt(L(['Open in city {0}', 'Öppna i stad {0}'], (S.kedja || 0) + 2), x + w / 2, y + 94, { size: 18, bold: 1, align: 'center', max: w - 60 });
    stycke(text, x + 44, y + 120, w - 88, { size: 13, lh: 17 });
    txt(L(['City {0} · the chain gives +{1}% income', 'Stad {0} · kedjan ger +{1} % intäkt'], (S.kedja || 0) + 2, Math.round(((S.kedja || 0) + 1) * 25)), x + w / 2, y + 214 + extra, { size: 14, bold: 1, align: 'center', farg: '#a87020', max: w - 60 });
    knapp('nyStadJa', x + 36, y + h - 84, r2(w / 2 - 44), 50, L(['Yes, open', 'Ja, öppna']), () => nyStad(), { farg: 'orange', size: 15 });
    knapp('nyStadNej', x + r2(w / 2) + 8, y + h - 84, r2(w / 2 - 44), 50, L(['Not now', 'Inte nu']), () => { R.modal = null; }, { farg: 'tra', size: 14 });
  },
  bygg(M){
    const r = modalRam(L(['Build', 'Bygg']));
    // flikar: ikonen och namnet under (u7)
    const fw = r2(r.w / KATEGORIER.length), fh = 54;
    KATEGORIER.forEach(([k, namn, ik, kort], i) => { const ny = Object.keys(S.nyttMarke).some(id => SAKER[id] && SAKER[id].kat === k), fx = r.x + i * fw, bw = fw - 4, vald = R.flik === k;
      knapp('flik-' + k, fx, r.y, bw, fh, '', () => { R.flik = k; R.scroll = 0; }, { farg: vald ? 'orange' : 'tra', platt: 1, prick: ny });
      const lyft = R.trycker === 'flik-' + k ? 2 : 0;
      rit(G.ikon(ik), r2(fx + bw / 2 - 16), r.y + 1 + lyft);
      let t = L(namn); if(kort && textBredd(t, 10, true) > bw - 6) t = L(kort);
      const sz = textBredd(t, 10, true) > bw - 6 ? 9 : 10;
      txt(t, fx + bw / 2, r.y + 39 + lyft, { size: sz, bold: 1, farg: '#fff8ec', kant: FARG[vald ? 'orange' : 'tra'][2], align: 'center', max: bw - 4 }); });
    txt(L(KATEGORIER.find(k => k[0] === R.flik)[1]), r.x + 2, r.y + fh + 14, { size: 14, bold: 1, farg: '#fff8ec', kant: '#56321e' });
    const lr = { x: r.x, y: r.y + fh + 26, w: r.w, h: r.h - fh - 26 };
    klippStart(lr);
    let y = lr.y + 6 - R.scroll;
    if(R.flik === 'dekor') y += temaKort(lr, y);   // golv och väggar (s7)
    const ids = Object.keys(SAKER).filter(k => SAKER[k].kat === R.flik && k !== 'reception' || (R.flik === 'service' && k === 'reception' && !antal('reception')));
    for(const id of ids){
      const d = SAKER[id], las = d.niva > niva(), n = antal(id), max = d.max && n >= d.max;
      const gratisStaty = id === 'staty' && S.gratisStaty > 0;
      const pris = id === 'reception' ? 0 : d.dia ? d.dia : prisFor(id, n);
      const h = 96;
      if(synligKnapp(lr, y, h)){
        lapp(lr.x + 2, y, lr.w - 4, h - 8, { nal: las ? '#a89a88' : '#3fa7a0' });
        // förhandsbild ×2 i en ruta
        const sp = G.sak(id, d.w, d.h, 1, 0), bx = lr.x + 10, by = y + 8, bwid = 72, bh = 72;
        g.save(); g.beginPath(); g.rect(bx, by, bwid, bh); g.clip(); g.fillStyle = '#e8d4b4'; g.fillRect(bx, by, bwid, bh);
        rit(sp.c, r2(bx + bwid / 2 - sp.c.width), r2(by + bh - sp.c.height * 2 + Math.max(0, (d.h - 2)) * 16)); g.restore();
        txt(L(d.namn), bx + bwid + 10, y + 20, { size: 15, bold: 1, max: lr.w - bwid - 130 });
        stycke(L(d.text), bx + bwid + 10, y + 40, lr.w - bwid - 130, { size: 12, lh: 15 });
        if(S.nyttMarke[id]){ g.fillStyle = '#e8604c'; g.fillRect(lr.x + lr.w - 56, y + 4, 44, 16); txt(L(['NEW', 'NY']), lr.x + lr.w - 34, y + 12, { size: 11, bold: 1, farg: '#fff8ec', align: 'center' }); }
        const kx = lr.x + lr.w - 104, ky = y + 34;
        if(las) lastNiva(d.niva, kx, ky);
        else if(max){ txt(L(['Max {0}', 'Högst {0}'], d.max), kx + 48, ky + 16, { size: 13, bold: 1, align: 'center' }); }
        else knapp('kort-' + id, kx, ky, 94, 40, gratisStaty ? L(['Free', 'Gratis']) : fmt(pris), () => valjBygg(id), { farg: d.dia ? 'turk' : 'gron', ik: gratisStaty ? null : d.dia ? 'diamant' : 'mynt', size: 14, av: !gratisStaty && (d.dia ? S.dia < pris : S.mynt < pris) && id !== 'reception', avFn: () => { toast(L(['Not enough yet – keep training!', 'Inte tillräckligt än – fortsätt träna!'])); if(d.dia) oppna('butik', { plats: 'dia_brist_' + id }); } });
      }
      y += h;
    }
    // lokalen
    const nx = LOKALER[S.lokal + 1];
    if(R.flik === 'service' && nx){ const h = 96, las = nx.niva > niva();
      if(synligKnapp(lr, y, h)){ lapp(lr.x + 2, y, lr.w - 4, h - 8, { nal: '#e8643c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
        txt(L(['Gym {0} of {1}: {2}', 'Gym {0} av {1}: {2}'], S.lokal + 2, LOKALER.length, L(nx.namn)), lr.x + 14, y + 20, { size: 15, bold: 1, max: lr.w - 140 });
        yta('visaStegen', lr.x + 2, y, lr.w - 120, h - 8, () => oppna('gymstege'));
        stycke(L(['{0}×{1} squares instead of {2}×{3}. Room for more machines and members.', '{0}×{1} rutor i stället för {2}×{3}. Plats för fler maskiner och medlemmar.'], nx.c, nx.r, IC(), IR()), lr.x + 14, y + 40, lr.w - 140, { size: 12, lh: 15 });
        const kx = lr.x + lr.w - 104, ky = y + 34;
        if(las) lastNiva(nx.niva, kx, ky);
        else byggutKnapp(nx, kx, ky); }
      y += h; }
    klippSlut(lr, y + R.scroll - lr.y);
    for(const id of ids) if(SAKER[id].kat === R.flik) delete S.nyttMarke[id];
  },
  personal(M){
    const r = modalRam(L(['Staff', 'Personal']));
    klippStart(r);
    let y = r.y + 6 - R.scroll;
    for(const id of Object.keys(PERSONAL)){
      const d = PERSONAL[id], n = S.personal[id] || 0, las = d.niva > niva(), h = 110, pris = personalPris(id, n);
      if(synligKnapp(r, y, h)){
        lapp(r.x + 2, y, r.w - 4, h - 8, { nal: las ? '#a89a88' : '#e8604c' });
        g.fillStyle = '#e8d4b4'; g.fillRect(r.x + 10, y + 8, 64, 84);
        rit(G.figur(G.slumpLook(() => 0.37), 1, id === 'stad' ? 'moppa' : id === 'pt' ? 'coach' : id === 'yoga' ? 'yoga' : id === 'pump' ? 'pump' : id === 'spin' ? 'cykel' : id === 'hyrox' ? 'coach' : 'disk', Math.floor(R.t * 5), false, id), r.x + 10, y + 4);
        txt(L(d.namn), r.x + 84, y + 20, { size: 15, bold: 1, max: r.w - 200 });
        stycke(L(d.text), r.x + 84, y + 40, r.w - 200, { size: 12, lh: 15 });
        txt(`${n + (id === 'pt' ? S.gratisPT || 0 : 0)}/${d.max}`, r.x + 84, y + 86, { size: 13, bold: 1, farg: '#3d6cb8' });
        const kx = r.x + r.w - 108, ky = y + 36;
        if(las) lastNiva(d.niva, kx, ky);
        else if(n >= d.max) txt(L(['Full team', 'Fullt lag']), kx + 50, ky + 16, { size: 13, bold: 1, align: 'center' });
        else knapp('anst-' + id, kx, ky, 98, 40, fmt(pris), () => anstall(id), { farg: 'turk', ik: 'mynt', size: 14, av: S.mynt < pris, avFn: forLite });
      }
      y += h; delete S.nyttMarke[id];
    }
    // kassaskåpet
    const h = 100, nk = KASSA[S.kassa + 1];
    if(synligKnapp(r, y, h)){
      lapp(r.x + 2, y, r.w - 4, h - 8, { nal: '#f6d050', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
      rit(G.ikon('kassa'), r.x + 12, y + 14, 2);
      txt(L(['Safe: {0} h', 'Kassaskåp: {0} tim'], kassaTim()), r.x + 84, y + 20, { size: 15, bold: 1 });
      stycke(L(['The gym earns money while you are away, up to this limit.', 'Gymmet tjänar pengar medan du är borta, upp till det här taket.']), r.x + 84, y + 40, r.w - 200, { size: 12, lh: 15 });
      if(nk) knapp('kassa', r.x + r.w - 108, y + 34, 98, 40, fmt(nk.pris), () => { if(S.mynt < nk.pris) return; S.mynt -= nk.pris; S.kassa++; ljud('kop'); spara(); }, { farg: 'gul', ik: 'mynt', size: 14, av: S.mynt < nk.pris });
      else txt(L(['Max', 'Max']), r.x + r.w - 58, y + 54, { size: 14, bold: 1, align: 'center' });
    }
    y += h;
    klippSlut(r, y + R.scroll - r.y);
    if(R.scrollMal != null){ R.scroll = Math.min(R.scrollMal, R.scrollMax); R.scrollMal = null; }   // öppnad från en stängd sal: rollen syns (m16)
  },
  butik(M){
    const r = modalRam(L(['Shop', 'Butik']));
    klippStart(r);
    let y = r.y + 6 - R.scroll;
    const rad = (id, h, titel, text, ik, knappText, fn, o = {}) => {
      const ty = o.under ? 18 : 0;   // en rad under titeln (nedräkningen)
      h = Math.max(h, 54 + ty + rader(text, r.w - 196, 12).length * 15);   // kortet växer med texten (långa språk)
      if(synligKnapp(r, y, h)){
        lapp(r.x + 2, y, r.w - 4, h - 8, { nal: o.nal || '#e8643c', farg: o.farg });
        g.fillStyle = 'rgba(232,212,180,.8)'; g.fillRect(r.x + 10, y + 10, 52, 52); rit(G.ikon(ik), r.x + 20, y + 20);
        const tmax = r.w - 194, ts = textBredd(titel, 15, true) <= tmax ? 15 : 13;   // hela titeln: mindre hellre än avklippt
        txt(titel, r.x + 72, y + 20, { size: ts, bold: 1, max: tmax });
        if(o.under) txt(o.under, r.x + 72, y + 38, { size: 12, bold: 1, farg: '#a02c28', max: r.w - 194 });
        stycke(text, r.x + 72, y + 40 + ty, r.w - 196, { size: 12, lh: 15 });
        if(o.marke){ const mw = textBredd(o.marke, 11, true) + 12; g.fillStyle = '#c23e3a'; g.fillRect(r2(r.x + r.w - mw - 12), y + 4, r2(mw), 16); txt(o.marke, r.x + r.w - 12 - mw / 2, y + 12, { size: 11, bold: 1, farg: '#fff8ec', align: 'center' }); }
        if(knappText) knapp(id, r.x + r.w - 116, y + h / 2 - 22, 106, 40, knappText, fn, { farg: o.kfarg || 'orange', size: 14, av: o.av, avFn: o.avFn, ik: o.kik });
        if(M.fokus && id === 'kop-' + M.fokus && modalTid() < 4){ const p = Math.sin(R.t * 6) > 0 ? 2 : 0; g.strokeStyle = '#f6d050'; g.lineWidth = 4; g.strokeRect(r.x - p, y - 2 - p, r.w + p * 2, h - 4 + p * 2); }
      }
      if(M.fokus && id === 'kop-' + M.fokus && !M.fokusSatt){ M.fokusSatt = 1; R.scroll = Math.max(0, y + R.scroll - r.y - 14); }   // köpet butiken öppnades för syns överst
      y += h;
    };
    if(startpaketAktivt()){   // hela namnet, och nedräkningen på en egen rad under det
      const p = PL.PRODUKTER.startpaket; rad('kop-startpaket', 104, L(p.namn), L(p.text), 'startpaket', PL.prisText('startpaket'), () => kopa('startpaket', 'erbjudande'), { farg: ['#fff0a0', '#f6d050', '#c8962c'], nal: '#c23e3a', kfarg: 'rod', under: L(['Only now · {0} left', 'Bara nu · {0} kvar'], erbjudandeTid()) }); }
    // Guldkortet först: det hjälper mest vid väggen. Sedan VIP, och vad diamanterna räcker till vid burkarna.
    for(const k of ['guldkort', 'vip', 'dia', 'shake', 'burkS', 'burkM', 'burkL']){
      if(k === 'dia'){ const t = L(['Diamonds buy: Turbo x2 for {0}, a coin bag for {1} and a golden dumbbell for {2}.', 'Diamanter räcker till: Turbo x2 för {0}, en myntpåse för {1} och en guldhantel för {2}.'], 20, 25, SAKER.staty.dia);
        const h = 20 + rader(t, r.w - 72, 12).length * 15;
        if(synligKnapp(r, y, h)){ lapp(r.x + 2, y, r.w - 4, h - 6, { nal: false, farg: ['#e4f6fa', '#c8e8f0', '#7ab8c8'] }); rit(G.ikon('diamant'), r.x + 10, y + (h - 6) / 2 - 16); stycke(t, r.x + 50, y + 15, r.w - 72, { size: 12, lh: 15, bold: 1, farg: '#1e5a58' }); }
        y += h + 4; continue; }
      const p = PL.PRODUKTER[k], agt = p.once && S.kop[k];
      rad('kop-' + k, k === 'vip' ? 114 : 96, L(p.namn), L(p.text), p.ikon, agt ? '✓' : PL.prisText(k), () => { if(!agt) kopa(k, M.plats || 'butik'); }, { marke: p.marke ? L(p.marke) : '', kfarg: agt ? 'gra' : k === 'vip' ? 'gul' : 'orange', farg: k === 'vip' ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
    }
    txt(L(['Use diamonds', 'Använd diamanter']), r.x + 4, y + 14, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e' }); y += 30;
    const turboPa = S.turbo > Date.now();
    rad('turbo', 96, L(['Turbo x2', 'Turbo x2']), L(['Double income and more members for 15 minutes.', 'Dubbla intäkter och fler medlemmar i 15 minuter.']), 'blixt', '20', () => { if(S.dia < 20) return oppnaDiaBrist('turbo'); S.dia -= 20; PL.h('turbo', { pris: 20 }); S.turbo = Math.max(Date.now(), S.turbo) + 15 * 60e3; ljud('kop'); spara(); toast(L(['Turbo on!', 'Turbon är på!'])); }, { kfarg: 'turk', kik: 'diamant', nal: '#3fa7a0' });
    const paket = myntpase(), paseKvar = MYNTPASE_DAG - paseIdag();
    rad('myntpaket', 96, L(['Coin bag', 'Myntpåse']), L(['{0} coins right now ({1} minutes of income).', '{0} mynt direkt ({1} minuters intäkter).'], fmt(paket), paseMin()) + ' ' + (paseKvar > 0 ? L(['One bag a day.', 'En påse om dagen.']) : L(['New bag tomorrow.', 'Ny påse i morgon.'])), 'mynt', paseKvar > 0 ? '25' : '✓', kopMyntpase, { kfarg: paseKvar > 0 ? 'turk' : 'gra', kik: paseKvar > 0 ? 'diamant' : null, nal: '#3fa7a0' });
    y += 6;
    knapp('aterstall', r.x + 2, y, r.w - 4, 40, L(['Restore purchases', 'Återställ köp']), async () => { const n = await PL.aterstall(); toast(n === 'web' ? L(['Restore works in the app.', 'Återställning fungerar i appen.']) : n === 'fel' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : L(['Purchases restored: {0}', 'Återställda köp: {0}'], n)); }, { farg: 'tra', size: 14 });
    y += 50;
    stycke(L(['One-time purchases – no subscriptions. Purchases follow your Apple account.', 'Engångsköp – inga prenumerationer. Köpen följer ditt Apple-konto.']), r.x + 4, y + 8, r.w - 8, { size: 12, farg: '#3e2418' });
    y += 40;
    klippSlut(r, y + R.scroll - r.y);
  },
  sak(M){
    const s = M.s, d = SAKER[s.id];
    const sp = G.sak(s.id, d.w, d.h, s.n || 1, s.trasig ? 1 : 0);
    const pw = r2(Math.max(120, sp.c.width * 2 + 32)), ph = r2(sp.c.height * 2 + 16);   // bildrutan är lika stor som maskinen
    const larare = d.ink && d.larare && !R.pers.some(p => p.roll === d.larare);
    const upp = d.ink && !s.trasig && (s.n < 3 || slipPris(s) != null);
    const innehall = ph + 14 + (s.trasig ? 110 : (d.ink ? 58 + (larare ? 36 : 0) : 60) + (upp ? 90 : 0) + (M.saljFraga ? 104 : 56));
    const r = modalRam(L(d.namn), { h: innehall + 50 });
    const bw = r.w, bx = r.x;
    g.fillStyle = '#e8d4b4'; g.fillRect(r2(bx + bw / 2 - pw / 2), r.y + 4, pw, ph);
    rit(sp.c, r2(bx + bw / 2 - sp.c.width), r2(r.y + 4 + ph - 8 - sp.c.height * 2));
    let y = r.y + ph + 18;
    if(s.trasig){
      stycke(L(['The old treadmill is broken. Fix it so members can run on it.', 'Det gamla löpbandet är trasigt. Laga det så att medlemmarna kan springa på det.']), bx + 4, y, bw - 8, { size: 14, farg: '#3e2418' });
      knapp('laga', bx + bw / 2 - 90, y + 50, 180, 52, L(['Fix · {0}', 'Laga · {0}'], 40), () => { if(S.mynt < 40) S.mynt = 40; S.mynt -= 40; s.trasig = 0; ljud('bygg'); popText(s.x + 0.5, s.y, L(['Fixed!', 'Lagat!']), '#a8ece0'); stang(); if(!S.guide.klar && S.guide.steg === 4) guideNasta(); spara(); }, { farg: 'gron', ik: 'bygg' });
      return;
    }
    if(d.ink){
      const ink = (n) => Math.round(sakInk(s, n) * inkMult());
      txt(L(['Pays {0} per session', 'Betalar {0} per pass'], fmt(ink(s.n))), bx + 4, y, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e', max: bw - 120 });
      txt(L(['Level: {0}', 'Nivå: {0}'], L(NIVANAMN[s.n])), bx + 4, y + 24, { size: 14, farg: '#fff8ec', kant: '#56321e' });
      for(let i = 1; i <= 3; i++) rit(G.ikon(i <= s.n ? 'stjarna' : 'stjarnaGra'), bx + bw - 3 * 34 + (i - 1) * 34, y - 6);   // alla tre inom ramen
      y += 46;
      if(larare){ stycke(L(['Needs: {0}. Hire in Staff.', 'Kräver: {0}. Anställ under Personal.'], L(PERSONAL[d.larare].namn)), bx + 4, y, bw - 8, { size: 13, farg: '#3e2418' }); y += 36; }
      y += 12;
      if(upp){ const slip = s.n >= 3, f = s.f || 0, p = slip ? slipPris(s) : uppPris(s.id, s.n), nu = ink(s.n), sen = slip ? Math.round(sakInk(s, 3, f + 1) * inkMult()) : ink(s.n + 1);
        // vad uppgraderingen ger, före knappen
        lapp(bx, y, bw, 30, { nal: false, farg: ['#e8f4c8', '#d4e8a8', '#8ab85a'] });
        txt(L(['{0}: {1} per session (+{2})', '{0}: {1} per pass (+{2})'], slip ? L(['Fine-tuning {0}/{1}', 'Finslipning {0}/{1}'], f + 1, SLIP_MAX) : L(NIVANAMN[s.n + 1]), fmt(sen), fmt(sen - nu)), bx + 12, y + 15, { size: 13, bold: 1, farg: '#386c2e', max: bw - 24 });
        y += 36;
        knapp('uppg', bx, y, bw, 50, slip ? L(['Fine-tune · {0}', 'Finslipa · {0}'], fmt(p)) : L(['Upgrade to {0} · {1}', 'Uppgradera till {0} · {1}'], L(NIVANAMN[s.n + 1]), fmt(p)), () => { if(slip){ if(!slipa(s)) return; } else { if(S.mynt < p) return; S.mynt -= p; s.n++; } ljud('bygg'); R.fyrverk.push({ t: 0, x: s.x, y: s.y }); popText(s.x + 0.5, s.y, L(['Upgraded!', 'Uppgraderad!']), '#a8ece0'); M.saljFraga = false; spara(); }, { farg: 'gron', ik: 'upp', size: 14, av: S.mynt < p, avFn: forLite });
        y += 54; }
    } else {
      stycke(L(d.text), bx + 4, y, bw - 8, { size: 14, farg: '#3e2418' }); y += 60;
    }
    if(M.saljFraga){
      // en fråga innan något säljs: ett felklick ska inte sälja en uppgraderad maskin
      const pris = saljPris(s);
      lapp(bx, y, bw, 96, { nal: '#c23e3a' });
      txt(L(['Sell it for {0} coins?', 'Sälja den för {0} mynt?'], fmt(pris)), bx + bw / 2, y + 22, { size: 15, bold: 1, align: 'center', max: bw - 24 });
      knapp('saljJa', bx + 12, y + 40, r2(bw / 2 - 18), 46, L(['Yes, sell', 'Ja, sälj']), () => { saljSak(s); popText(s.x + d.w / 2, s.y, '+' + fmt(pris), '#fff0a0', 'mynt'); stang(); }, { farg: 'rod', size: 14 });
      knapp('saljNej', bx + r2(bw / 2 + 6), y + 40, r2(bw / 2 - 18), 46, L(['No', 'Nej']), () => { M.saljFraga = false; ljud('klick'); }, { farg: 'tra', size: 14 });
      return;
    }
    knapp('flytta', bx, y, r2(bw / 2 - 4), 48, L(['Move', 'Flytta']), () => { R.place = { id: s.id, x: s.x, y: s.y, flytt: s }; R.modal = null; }, { farg: 'turk', ik: 'flytta', size: 14 });
    if(s.id !== 'reception') knapp('salj', bx + r2(bw / 2 + 4), y, r2(bw / 2 - 4), 48, L(['Sell +{0}', 'Sälj +{0}'], fmt(saljPris(s))), () => { M.saljFraga = true; ljud('klick'); }, { farg: 'rod', ik: 'salj', size: 14 });
  },
  mal(M){
    const r = modalRam(L(['Goals', 'Mål']));
    let y = r.y + 4;
    const m = malNr(S.mal), [a, b] = malFramsteg(m);
    lapp(r.x, y, r.w, 104, { nal: '#3fa7a0' });
    txt(malNamn(m), r.x + 14, y + 24, { size: 16, bold: 1, max: r.w - 28 });
    stapel(r.x + 14, y + 44, r.w - 28, 14, a / b, '#3fa7a0');
    txt(m.typ === 'betyg' ? `${a.toFixed(1)} / ${b}` : `${fmt(a)} / ${fmt(b)}`, r.x + 14, y + 74, { size: 13 });
    txt(L(['Reward', 'Belöning']) + ':', r.x + r.w - 150, y + 74, { size: 13 });
    rit(G.ikon('mynt'), r.x + r.w - 82, y + 60); txt(fmt(m.mynt), r.x + r.w - 46, y + 74, { size: 13, bold: 1 });
    if(m.dia){ rit(G.ikon('diamant'), r.x + r.w - 150, y + 82); txt('+' + m.dia, r.x + r.w - 116, y + 96, { size: 13, bold: 1 }); }
    y += 118;
    // tips för mål som inte går att köpa sig till direkt
    const tips = m.typ === 'betyg' ? ['Plants, water coolers, mirrors, speakers, a locker room, a cleaner and a dry floor raise the rating.', 'Växter, vattenautomater, speglar, högtalare, omklädningsrum, en städare och torrt golv höjer betyget.']
      : m.typ === 'starka' ? ['Members get stronger with every session. A personal trainer doubles the progress.', 'Medlemmarna blir starkare för varje pass. En personlig tränare dubblar framstegen.']
      : m.typ === 'tjana' ? ['Upgrade machines and build more stations to earn faster.', 'Uppgradera maskiner och bygg fler stationer för att tjäna snabbare.']
      : m.typ === 'uppg' && m.id ? ['Tap it in the gym and upgrade it. The arrow shows where.', 'Tryck på den i gymmet och uppgradera den. Pilen visar var.'] : null;
    if(tips){ lapp(r.x, y, r.w, 62, { nal: '#a874d0' }); stycke(L(tips), r.x + 14, y + 20, r.w - 28, { size: 12, lh: 15 }); y += 74; }
    else {   // betyget förklarat (m9): vad som höjer och sänker det, och vad det ger
      const t = L(['Rating {0}: decor, a cleaner and a dry floor raise it. Puddles and members who leave disappointed lower it. A higher rating brings more members.', 'Betyget {0}: dekor, en städare och torrt golv höjer det. Pölar och medlemmar som går besvikna sänker det. Högre betyg ger fler medlemmar.'], R.betyg.toFixed(1));
      const bh = 22 + rader(t, r.w - 60, 12).length * 15;
      lapp(r.x, y, r.w, bh, { nal: '#f6d050' }); rit(G.ikon('stjarna'), r.x + 8, y + bh / 2 - 16); stycke(t, r.x + 46, y + 19, r.w - 60, { size: 12, lh: 15 }); y += bh + 12; }
    // nivån
    const kvar = 3 - (S.mal % 3);
    lapp(r.x, y, r.w, 74, { nal: '#e8643c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
    txt(L(['Gym level {0}', 'Gymnivå {0}'], niva()), r.x + 14, y + 20, { size: 15, bold: 1 });
    stapel(r.x + 14, y + 34, r.w - 28, 12, (S.mal % 3) / 3, '#e8643c');
    const nasta = nastaNiva();
    txt((kvar === 1 ? L(['1 more goal to level {0}', '1 mål till nivå {0}'], niva() + 1) : L(['{0} more goals to level {1}', '{0} mål till nivå {1}'], kvar, niva() + 1)) + (nasta.length ? ': ' + nasta.join(', ') : ''), r.x + 14, y + 60, { size: 12, max: r.w - 28 });
    y += 88;
    // dagens utmaning
    if(S.utm){ const u = S.utm, klar = u.har >= u.n;
      if(klar && !u.klar){ u.klar = true; }
      lapp(r.x, y, r.w, 96, { nal: '#7a4ca8' });
      txt(L(['Today\'s challenge', 'Dagens utmaning']), r.x + 14, y + 18, { size: 14, bold: 1, farg: '#7a4ca8' });
      txt(u.typ === 'in' ? L(['Check in {0} members', 'Blippa in {0} medlemmar'], u.n) : L(['Let {0} members {1}', 'Låt {0} medlemmar {1}'], u.n, L(TYPNAMN[u.typ])), r.x + 14, y + 40, { size: 14, max: r.w - 28 });
      stapel(r.x + 14, y + 56, r.w - 150, 12, Math.min(1, u.har / u.n), '#a874d0');
      txt(`${Math.min(u.har, u.n)}/${u.n}`, r.x + r.w - 128, y + 62, { size: 13, bold: 1 });
      if(u.klar && !u.tagen) knapp('utm', r.x + r.w - 100, y + 44, 90, 40, '+15', () => { u.tagen = true; ge(dagMynt(niva()), 15); S.utmKlara++; ljud('gava'); R.fyrverk.push({ t: 0 }); spara(); gladtOgonblick('utmaning'); }, { farg: 'lila', ik: 'diamant', size: 14 });
      else if(u.tagen) rit(G.ikon('bock'), r.x + r.w - 46, y + 46);
      y += 110; }
    knapp('oppnaAlbum', r.x, y, r.w, 48, L(['Member album', 'Medlemsalbumet']), () => oppna('album'), { farg: 'tra', ik: 'album', size: 15 });
    y += 58;
    txt(L(['Members: {0} · checked in: {1}', 'Medlemmar: {0} · inblippade: {1}'], S.medl.length, fmt(S.inTotal)), r.x + 4, y + 10, { size: 13, farg: '#fff8ec', kant: '#56321e' });
  },
  album(M){
    const r = modalRam(L(['Member album', 'Medlemsalbumet']));
    klippStart(r);
    const kol = 3, cw = r2(r.w / kol), ch = 132;
    const lista = [...S.medl].sort((a, b) => b.xp - a.xp);
    let y = r.y + 4 - R.scroll;
    // stjärnmedlemmarnas guldkort först (s2): medlemmen, namnet och målet som klarades
    const kort = S.stjKort || [];
    if(kort.length){
      rit(G.ikon('stjarna'), r.x + 2, y + 2); txt(L(['Star members · {0}', 'Stjärnmedlemmar · {0}'], kort.length), r.x + 40, y + 18, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e' });
      y += 36;
      kort.forEach((k, i) => { const x = r.x + (i % kol) * cw, yy = y + Math.floor(i / kol) * ch;
        if(!synligKnapp(r, yy, ch)) return;
        lapp(x + 3, yy + 6, cw - 6, ch - 12, { nal: '#e8643c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
        rit(G.stjMarke(), x + 10, yy + 12);
        rit(G.figur(k.l, 2, 'jubel', Math.floor(R.t * 3), false, 0, k.g), x + cw / 2 - G.FAX * 2, yy - 2);
        txt(k.n, x + cw / 2, yy + 84, { size: 13, bold: 1, align: 'center', max: cw - 12 });
        const rr = rader(L(STJARNMAL[k.mal].namn), cw - 16, 10, true).slice(0, 2);
        rr.forEach((t, j) => txt(t, x + cw / 2, yy + 98 + j * 12, { size: 10, bold: 1, align: 'center', farg: '#8a5a14', max: cw - 12 })); });
      y += Math.ceil(kort.length / kol) * ch + 4;
      txt(L(['Members', 'Medlemmar']), r.x + 4, y + 12, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e' }); y += 26;
    }
    const y0 = y + R.scroll - r.y;
    if(!lista.length) txt(L(['No members yet.', 'Inga medlemmar än.']), r.x + 8, y + 20, { size: 14, farg: '#fff8ec', kant: '#56321e' });
    lista.forEach((m, i) => { const x = r.x + (i % kol) * cw, yy = y + Math.floor(i / kol) * ch;
      if(!synligKnapp(r, yy, ch)) return;
      lapp(x + 3, yy + 6, cw - 6, ch - 12, { nal: ['#a89a88', '#3fa7a0', '#f6d050'][steg(m)] });
      rit(G.figur(m.l, steg(m), steg(m) === 2 ? 'jubel' : 'sta', Math.floor(R.t * 3), false, 0, m.g), x + cw / 2 - G.FAX * 2, yy - 2);
      txt(m.n, x + cw / 2, yy + 84, { size: 13, bold: 1, align: 'center', max: cw - 12 });
      txt(L(STEGNAMN[steg(m)]), x + cw / 2, yy + 100, { size: 11, align: 'center', farg: ['#6e6458', '#2a7a78', '#a87020'][steg(m)] });
      const nx = STEG_XP[steg(m) + 1];
      if(nx) stapel(x + 12, yy + 108, cw - 24, 8, (m.xp - STEG_XP[steg(m)]) / (nx - STEG_XP[steg(m)]), '#f6d050');
      else { yta('album-fore-' + i, x + 3, yy + 6, cw - 6, ch - 12, () => oppna('fore', { m })); txt(L(['Before/after', 'Före/efter']), x + cw / 2, yy + 112, { size: 10, bold: 1, align: 'center', farg: '#2a7a78', max: cw - 16 }); } });   // stark (s8): kortet öppnar före och efter
    klippSlut(r, y0 + Math.ceil(lista.length / kol) * ch + 10);
  },
  // före och efter (s8): bilden som delas, en rad om vad den visar och Dela
  fore(M){
    const m = M.m; if(!m){ R.modal = null; return; }
    const text = L(['{0} started as a beginner in your gym and is strong now. Share the picture with your friends!', '{0} började som nybörjare i ditt gym och är stark nu. Dela bilden med dina kompisar!'], m.n);
    const rr = rader(text, W - 16 - 28 - 8, 13, true);
    const r = modalRam(L(['Before and after', 'Före och efter']), { h: 44 + 6 + FORE_H + 12 + rr.length * 17 + 8 + 48 + 8 });
    const bw = Math.min(320, Math.floor(r.w / 2) * 2), bx = r2(r.x + (r.w - bw) / 2);
    g.drawImage(foreCanvas(m, bw, DPR), bx, r.y + 6, bw, FORE_H);
    let y = r.y + 6 + FORE_H + 12;
    rr.forEach((t, i) => txt(t, r.x + 4, y + 8 + i * 17, { size: 13, bold: 1, farg: '#fff8ec', kant: '#56321e' }));
    y += rr.length * 17 + 8;
    knapp('foreDela', r.x, y, r.w, 48, L(['Share', 'Dela']), () => foreDela(m), { farg: 'gron', size: 16 });
  },
  // stjärnmedlemmen (s2): vem, målet, hur långt det är kvar och vad det ger
  stjarna(M){
    const m = S.stj; if(!m){ R.modal = null; return; }
    const sm = STJARNMAL[m.mal], sak = stjSak(sm.typ), finns = !!utbud()[sm.typ];
    const r = modalRam(L(['Star member', 'Stjärnmedlem']), { h: 372 });
    let y = r.y + 6;
    g.fillStyle = '#e8d4b4'; g.fillRect(r.x + 4, y, 72, 88); rit(G.stjMarke(), r.x + 8, y + 4);
    rit(G.figur(m.l, steg(m), 'sta', Math.floor(R.t * 5), false, 0, m.g), r.x + 8, y + 2);
    txt(m.n, r.x + 90, y + 16, { size: 18, bold: 1, farg: '#fff8ec', kant: '#56321e', max: r.w - 96 });
    stycke(L(['Wants to {0}.', 'Vill {0}.'], L(sm.namn)), r.x + 90, y + 42, r.w - 96, { size: 14, lh: 17, bold: 1, farg: '#fff8ec', kant: '#56321e' });
    y += 100;
    lapp(r.x, y, r.w, 64, { nal: '#e8643c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
    txt(L(['{0} of {1} sessions', '{0} av {1} pass'], m.har, m.krav), r.x + 14, y + 20, { size: 14, bold: 1, max: r.w - 28 });
    stapel(r.x + 14, y + 34, r.w - 28, 14, m.har / m.krav, '#e8643c');
    y += 76;
    lapp(r.x, y, r.w, 80, { nal: false });
    rit(G.ikon(TYPIKON[sm.typ] || 'hantel'), r.x + 8, y + 8);
    const t1 = finns ? L(['Trains on: {0}', 'Tränar på: {0}'], L(SAKER[sak].namn)) : L(['Needs: {0} (in Build)', 'Behöver: {0} (under Bygg)'], L(SAKER[sak].namn));
    txt(t1, r.x + 46, y + 24, { size: 13, bold: 1, farg: finns ? '#52301e' : '#a02c28', max: r.w - 56 });
    stycke(L(['A personal trainer who cheers them on counts double.', 'En personlig tränare som peppar räknas dubbelt.']), r.x + 46, y + 46, r.w - 56, { size: 12, lh: 15 });
    y += 92;
    txt(L(['Reward', 'Belöning']) + ':', r.x + 4, y + 16, { size: 14, bold: 1, farg: '#fff8ec', kant: '#56321e' });
    rit(G.ikon('diamant'), r.x + 90, y); txt('+' + STJ_DIA, r.x + 126, y + 16, { size: 14, bold: 1, farg: '#fff8ec', kant: '#56321e' });
    rit(G.ikon('album'), r.x + 170, y); txt(L(['Gold card', 'Guldkort']), r.x + 206, y + 16, { size: 14, bold: 1, farg: '#fff8ec', kant: '#56321e', max: r.w - 210 });
  },
  gava(M){
    const r = modalRam(L(['Daily gift', 'Dagens gåva']));
    let y = r.y + 4;
    txt(L(['Training days: {0}', 'Träningsdagar: {0}'], S.dag.svit), r.x + 4, y + 10, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e' });
    txt(L(['+{0}% coins', '+{0} % mynt'], Math.min(100, (S.dag.svit - 1) * 10)), r.x + r.w - 4, y + 10, { size: 13, farg: '#fff0a0', kant: '#56321e', align: 'right' });
    y += 28;
    const kw = r2((r.w - 18) / 4), kh = 104, idx = S.dag.kort % 7;
    DAGKORT.forEach((k, i) => { const x = r.x + (i % 4) * (kw + 6), yy = y + Math.floor(i / 4) * (kh + 10), w = i === 6 ? kw * 2 + 6 : kw;
      const tagen = i < idx || (i === idx && S.dag.tagen), nu = i === idx && !S.dag.tagen;
      lapp(x, yy + 6, w, kh - 6, { nal: nu ? '#e8604c' : '#a89a88', farg: nu ? ['#fff0a0', '#f6d050', '#c8962c'] : tagen ? ['#e0d4bc', '#c8bca4', '#a89a88'] : undefined });
      txt(L(['Day {0}', 'Dag {0}'], i + 1), x + w / 2, yy + 24, { size: 12, bold: 1, align: 'center' });
      rit(G.ikon(k.dia && !k.mynt ? 'diamant' : k.stor ? 'gava' : 'mynt'), x + w / 2 - 16, yy + 36);
      txt(k.mynt ? fmt(dagMynt(niva()) * k.mynt) : '+' + k.dia, x + w / 2, yy + 84, { size: 13, bold: 1, align: 'center' });
      if(tagen) rit(G.ikon('bock'), x + w - 34, yy + 10); });
    y += 2 * (kh + 10) + 6;
    if(!S.dag.tagen) knapp('hamtaGava', r.x + r.w / 2 - 100, y, 200, 54, L(['Collect', 'Hämta']), hamtaGava, { farg: 'gron', ik: 'gava' });
    else txt(L(['Come back tomorrow for the next gift!', 'Kom tillbaka i morgon för nästa gåva!']), r.x + r.w / 2, y + 20, { size: 14, align: 'center', farg: '#fff8ec', kant: '#56321e' });
    y += 70;
    if(S.utm){ knapp('tillUtm', r.x, y, r.w, 46, L(['Today\'s challenge', 'Dagens utmaning']) + ` ${Math.min(S.utm.har, S.utm.n)}/${S.utm.n}`, () => oppna('mal'), { farg: 'lila', ik: 'stjarna', size: 14, prick: S.utm.klar && !S.utm.tagen }); }
  },
  meny(M){
    const r = modalRam(L(['Menu', 'Meny']));
    let y = r.y + 4; const bw = r2(r.w / 2 - 4), bh = 48;
    const rad = (a, b) => { if(a) knapp(a[0], r.x, y, bw, bh, a[1], a[2], { farg: a[3] || 'tra', ik: a[4], size: 14 }); if(b) knapp(b[0], r.x + bw + 8, y, bw, bh, b[1], b[2], { farg: b[3] || 'tra', ik: b[4], size: 14 }); y += bh + 8; };
    const I = installning();
    const musikKn = harMusik() && ['musik', L(['Music: {0}', 'Musik: {0}'], I.musik ? L(['On', 'På']) : L(['Off', 'Av'])), () => { sattLjud('musik', !I.musik); if(I.musik) musik('gym'); }, I.musik ? 'gron' : 'gra', 'musik'];
    const ljudKn = ['ljudknapp', L(['Sound: {0}', 'Ljud: {0}'], I.effekter ? L(['On', 'På']) : L(['Off', 'Av'])), () => sattLjud('effekter', !I.effekter), I.effekter ? 'gron' : 'gra', 'ljud'];
    if(musikKn) rad(musikKn, ljudKn); else rad(ljudKn);
    rad(['notiser', L(['Notifications: {0}', 'Notiser: {0}'], PL.notisPa() ? L(['On', 'På']) : L(['Off', 'Av'])), () => PL.satNotis(!PL.notisPa()), PL.notisPa() ? 'gron' : 'gra', 'notis'],
        ['sprak', langName(), () => oppna('sprak'), 'turk', 'sprak']);
    rad(['guidenIgen', L(['Guide', 'Guiden']), () => { S.guide = { steg: 0, klar: false }; R.modal = null; guideHoppaOgiltiga(); }, 'tra', 'guide'], ['kompisMeny', L(['Friends', 'Kompisar']), () => oppna('kompisar'), 'lila', 'kompis']);
    rad(['fler', L(['More games', 'Fler spel']), () => oppna('fler'), 'orange', 'fler'], ['betygsatt', L(['Rate', 'Betygsätt']), () => PL.betygKnapp(), 'gul', 'stjarna']);
    rad(['albumMeny', L(['Members', 'Medlemmar']), () => oppna('album'), 'tra', 'album'], ['integritet', L(['Privacy', 'Integritet']), () => PL.oppna(PL.integritetUrl()), 'tra', 'info']);
    y += 6;
    txt(`Fitness Tycoon: Idle Gym ${VERSION}`, r.x + r.w / 2, y + 8, { size: 12, align: 'center', farg: '#fff8ec', kant: '#56321e' });
    txt('8bitcat', r.x + r.w / 2, y + 26, { size: 12, align: 'center', farg: '#fff8ec', kant: '#56321e' });
  },
  sprak(M){
    const r = modalRam(L(['Language', 'Språk']));
    klippStart(r);
    let y = r.y + 4 - R.scroll;
    for(const [id, namn] of LANGS){ if(synligKnapp(r, y, 46)) knapp('sprak-' + id, r.x, y, r.w, 40, namn, () => setLang(id), { farg: id === LANG ? 'orange' : 'tra', size: 15 }); y += 46; }
    klippSlut(r, y + R.scroll - r.y);
  },
  fler(M){
    const r = modalRam(L(['More games from 8bitcat', 'Fler spel från 8bitcat']));
    klippStart(r);
    let y = r.y + 4 - R.scroll;
    for(const a of PL.flerSpel()){ if(synligKnapp(r, y, 64)){ lapp(r.x, y + 4, r.w, 54, { nal: false });
        const ik = PL.flerIkon(a, 44); if(ik) g.drawImage(ik, r.x + 8, y + 9, 44, 44); else { g.fillStyle = '#c8a468'; g.fillRect(r.x + 8, y + 9, 44, 44); }
        txt(a.namn, r.x + 62, y + 31, { size: 14, bold: 1, max: r.w - 70 });
        yta('spel-' + a.id, r.x, y + 4, r.w, 54, () => PL.oppnaSpel(a)); }
      y += 64; }
    klippSlut(r, y + R.scroll - r.y);
  },
  kompisar(M){
    const r = modalRam(L(['Friends', 'Kompisar']));
    let y = r.y + 4;
    const kod = PL.vanner.kod();
    lapp(r.x, y, r.w, 70, { nal: '#7a4ca8' });
    txt(L(['My code', 'Min kod']), r.x + 14, y + 20, { size: 13 });
    // utan kod: «Ansluter…» medan försöket pågår (högst några sekunder), sedan en rad om att servern inte svarar, aldrig ett evigt «…»
    if(kod) txt(kod.replace(/(\d{3})(\d{3})/, '$1 $2'), r.x + 14, y + 46, { size: 22, bold: 1, farg: '#52307c' });
    else if(R.vAnsluter) txt(L(['Connecting…', 'Ansluter…']), r.x + 14, y + 46, { size: 15, bold: 1, farg: '#52307c', max: r.w - 156 });
    else stycke(L(['Not connected – try again later', 'Inte ansluten – försök igen senare']), r.x + 14, y + 38, r.w - 156, { size: 12, lh: 14, farg: '#a02c28' });
    knapp('bjudIn', r.x + r.w - 128, y + 14, 118, 42, L(['Invite', 'Bjud in']), () => PL.dela(), { farg: 'lila', size: 14 });
    y += 84;
    knapp('laggTill', r.x, y, r.w, 44, L(['Add a friend\'s code', 'Lägg till en kompis kod']), async () => {
      const k = window.prompt(L(['Enter your friend\'s six-digit code', 'Skriv kompisens sexsiffriga kod']) || '');
      const kk = PL.vanner.kodUrLank(k || ''); if(!kk) return;
      toast(L(['Connecting…', 'Ansluter…']));
      const res = await PL.vanner.laggTill(kk);
      toast(res?.ok ? L(['Friend added!', 'Kompisen är tillagd!']) : res?.fel === 'nat' ? L(['Not connected – try again later', 'Inte ansluten – försök igen senare']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not add the code.', 'Koden gick inte att lägga till.']));
      R.vlista = null; hamtaVanner(); }, { farg: 'gron', size: 14 });
    y += 56;
    y += lyftKort(r, y);   // söndagens lyfttävling (s6)
    if(sondag() && lyftKan()){   // på söndagar: lyftpoängen i stället för inblippningarna
      txt(L(['City\'s strongest – Sunday lift', 'Stadens starkaste – söndagens lyft']), r.x + 4, y + 8, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e', max: r.w - 8 }); y += 22;
      lyftLista().slice(0, 8).forEach((v, i) => { lapp(r.x, y + 4, r.w, 40, { nal: false, farg: v.jag ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
        txt(`${i + 1}. ${v.namn}`, r.x + 12, y + 24, { size: 14, bold: v.jag ? 1 : 0, max: r.w - 110 });
        txt(L(['{0} p', '{0} p'], v.p), r.x + r.w - 12, y + 24, { size: 14, bold: 1, align: 'right' }); y += 44; });
      return; }
    txt(L(['City\'s strongest – today', 'Stadens starkaste – i dag']), r.x + 4, y + 8, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e' });
    y += 22;
    const lista = [{ namn: L(['You', 'Du']) + ' (' + S.smek + ')', idag: S.idagDag === idag() ? S.idagIn : 0, inne: true, jag: 1 }].concat((R.vlista?.vanner || PL.vanner.cachad()?.vanner || []).map(v => ({ namn: v.namn, idag: v.idag?.stjarnor || 0, inne: v.inne })));
    lista.sort((a, b) => b.idag - a.idag);
    lista.slice(0, 8).forEach((v, i) => { lapp(r.x, y + 4, r.w, 40, { nal: false, farg: v.jag ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
      txt(`${i + 1}. ${v.namn}`, r.x + 12, y + 24, { size: 14, bold: v.jag ? 1 : 0, max: r.w - 120 });
      if(v.inne && !v.jag){ g.fillStyle = '#67a63e'; g.fillRect(r.x + r.w - 104, y + 20, 8, 8); }
      txt(L(['{0} in', '{0} in'], v.idag), r.x + r.w - 12, y + 24, { size: 14, bold: 1, align: 'right' }); y += 44; });
    if(lista.length === 1) stycke(L(['Invite friends and compare how many members you check in each day.', 'Bjud in kompisar och jämför hur många medlemmar ni blippar in varje dag.']), r.x + 4, y + 14, r.w - 8, { size: 13, farg: '#3e2418' });
  },
  belon(M){
    const guld = M.guld && S.guide.klar && !kopt('guldkort');   // ny nivå, när spelaren är som gladast: en rad om Guldkortet (p5)
    const x = 24, w = W - 48, h = 300 + (M.upp && M.upp.length ? 70 : 0) + (guld ? 54 : 0), y = r2((H - h) / 2);
    morkt('rgba(42,28,30,.6)'); yta('modal-bakom', 0, 0, W, H, () => {});
    kork(x, y, w, h);
    lapp(x + 20, y + 22, w - 40, h - 44, { nal: '#e8604c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
    txt(M.titel, x + w / 2, y + 52, { size: 22, bold: 1, align: 'center', max: w - 60 });
    const ik = G.ikon(M.ik || (M.ny ? 'stjarna' : 'gava')), b = Math.sin(R.t * 4) > 0 ? 2 : 0;
    g.drawImage(ik, r2(x + w / 2 - 32), y + 70 - b, 64, 64);
    stycke(M.text || '', x + 44, y + 154, w - 88, { size: 14, align: 'left' });
    let yy = y + 196;
    if(M.mynt){ rit(G.ikon('mynt'), x + w / 2 - 70, yy - 16); txt('+' + fmt(uppRaknat(M.mynt)), x + w / 2 - 34, yy, { size: 16, bold: 1 }); }   // räknas upp (a9)
    if(M.dia){ rit(G.ikon('diamant'), x + w / 2 + 20, yy - 16); txt('+' + uppRaknat(M.dia), x + w / 2 + 56, yy, { size: 16, bold: 1 }); }
    if(M.upp && M.upp.length){ yy += 26; txt(L(['Unlocked:', 'Upplåst:']), x + 44, yy, { size: 13, bold: 1 }); stycke(M.upp.map(k => L((SAKER[k] || PERSONAL[k]).namn)).join(', '), x + 44, yy + 18, w - 88, { size: 13 }); }
    if(guld) knapp('belonGuld', x + 36, y + h - 134, w - 72, 44, L(['Double everything with the Gold Card', 'Dubbla allt med Guldkortet']), () => { R.modal = null; efterBelon(M); oppna('butik', { plats: 'niva', fokus: 'guldkort' }); }, { farg: 'gul', size: 13, ik: PL.PRODUKTER.guldkort.ikon });
    knapp('belonOk', x + w / 2 - 90, y + h - 80, 180, 50, L(['Great!', 'Härligt!']), () => { R.modal = null; ljud('gava'); efterBelon(M); }, { farg: 'gron' });
  },
  offline(M){
    // Guldkortet med det riktiga beloppet varje gång spelaren varit borta minst 2 timmar (u9)
    const guld = M.guld && !kopt('guldkort');
    const x = 24, w = W - 48, h = guld ? 410 : 350, y = r2((H - h) / 2), bw = w - 72;
    morkt('rgba(42,28,30,.6)'); yta('modal-bakom', 0, 0, W, H, () => {});
    kork(x, y, w, h); lapp(x + 20, y + 22, w - 40, h - 44, { nal: '#3fa7a0' });
    txt(L(['While you were away', 'Medan du var borta']), x + w / 2, y + 52, { size: 18, bold: 1, align: 'center', max: w - 60 });
    rit(G.ikon('kassa'), x + w / 2 - 16, y + 70);
    txt('+' + fmt(uppRaknat(M.mynt)), x + w / 2, y + 128, { size: 24, bold: 1, align: 'center' });   // räknas upp (a9)
    stycke(M.tak ? L(['The till was full! It holds {0} hours.', 'Kassan blev full! Den rymmer {0} timmar.'], kassaTim()) : L(['Your members kept training.', 'Medlemmarna fortsatte träna.']), x + 44, y + 160, w - 88, { size: 13 });
    let ky = y + 196;
    if(guld){ knapp('offGuld', x + 36, ky, bw, 56, '', () => { ge(M.mynt); oppna('butik', { plats: 'borta_guld' }); }, { farg: 'gul', platt: 1 });
      const lyft = R.trycker === 'offGuld' ? 2 : 0;
      rit(G.ikon(PL.PRODUKTER.guldkort.ikon), x + 44, ky + 10 + lyft);
      txt(L(['With the Gold Card: +{0}', 'Med Guldkortet: +{0}'], fmt(M.guld)), x + 84, ky + 19 + lyft, { size: 15, bold: 1, farg: '#fff8ec', kant: FARG.gul[2], max: bw - 56 });
      txt(L(['2× income and {0} hours in the till', '2× intäkt och {0} timmars kassa'], kassaTim() * 2), x + 84, ky + 37 + lyft, { size: 12, bold: 1, farg: '#6e4a10', max: bw - 56 });
      ky += 66; }
    // ×2 med hela orden, inte «x2 · 10» som lästes som x8
    knapp('offDubbel', x + 36, ky, bw, 48, L(['Collect ×2 for {0}', 'Hämta ×2 för {0}'], 10), () => { if(S.dia < 10) return oppnaDiaBrist('offline_x2'); S.dia -= 10; PL.h('offline_x2', { pris: 10, mynt: M.mynt * 2 }); ge(M.mynt * 2); R.modal = null; ljud('kassa'); R.fyrverk.push({ t: 0 }); }, { farg: 'turk', size: 15, ik: 'diamant' });
    knapp('offHamta', x + 36, ky + 56, bw, 48, L(['Collect', 'Hämta']), () => { ge(M.mynt); R.modal = null; ljud('kassa'); }, { farg: 'gron', size: 15 });
  },
  notisfraga(M){
    const x = 24, w = W - 48, h = 300, y = r2((H - h) / 2);
    morkt('rgba(42,28,30,.6)'); yta('modal-bakom', 0, 0, W, H, () => {});
    kork(x, y, w, h); lapp(x + 20, y + 22, w - 40, h - 44, { nal: '#f6d050' });
    rit(G.ikon('notis'), x + w / 2 - 16, y + 40);
    txt(L(['Want a nudge?', 'Vill du ha en påminnelse?']), x + w / 2, y + 96, { size: 17, bold: 1, align: 'center', max: w - 60 });
    stycke(L(['I can tell you when the till is full, when your daily gift is waiting and when a friend is training.', 'Jag kan säga till när kassan är full, när dagens gåva väntar och när en kompis tränar.']), x + 44, y + 124, w - 88, { size: 13 });
    knapp('notisJa', x + 36, y + h - 84, r2(w / 2 - 44), 50, L(['Yes', 'Ja']), () => { R.modal = null; PL.fragaNotis(); }, { farg: 'gron' });
    knapp('notisNej', x + r2(w / 2) + 8, y + h - 84, r2(w / 2 - 44), 50, L(['Not now', 'Inte nu']), () => { R.modal = null; PL.nejNotis(); }, { farg: 'tra', size: 14 });
  },
};
// Myntpåsen (p4): 20 minuters intäkt för 25 diamanter (ungefär en speldag), en om dagen så att diamanterna från målen inte
// köper bort väggen (med 3 om dagen nådde provspelaren stadsarenan dag 4 i stället för dag 8). Vid väggen går de sista
// 20 % av nästa gyms pris att betala med diamanter, 60 per timmes intäkt (med 30 nådde provspelaren stadsarenan dag 5).
const MYNTPASE_DAG = 1, MYNTPASE_MIN = 20, VAGG_DIA_PER_TIM = 60;
const paseMin = () => S.paseForut > 0 ? 120 : MYNTPASE_MIN;
const myntpase = () => Math.max(500, Math.round(S.paseForut > 0 ? Math.max(S.ips, 1) * 7200 * inkMult() : Math.max(S.ips / (turboPa() ? 2 : 1), 1) * MYNTPASE_MIN * 60));
const paseIdag = () => (S.pase && S.pase.dag === idag() ? S.pase.n : 0);
function kopMyntpase(){
  if(paseIdag() >= MYNTPASE_DAG){ toast(L(['New bag tomorrow.', 'Ny påse i morgon.'])); return false; }
  if(S.dia < 25){ oppnaDiaBrist('myntpase'); return false; }
  const paket = myntpase(); S.dia -= 25; if(S.paseForut > 0) S.paseForut--; S.pase = { dag: idag(), n: paseIdag() + 1 };
  PL.h('myntpase', { pris: 25, mynt: paket }); ge(paket); ljud('kassa'); spara(); return true;
}
// diamanterna för resten av nästa gym: 60 per timmes intäkt (utan turbo), minst 5; 0 = går inte (för långt kvar, eller låst)
function vaggDia(){
  const nx = LOKALER[S.lokal + 1]; if(!nx || nx.niva > niva() || S.mynt >= nx.pris || S.mynt < nx.pris * 0.8) return 0;
  const ips = Math.max(1, S.ips / (turboPa() ? 2 : 1));
  return Math.max(5, Math.ceil((nx.pris - S.mynt) / (ips * 3600) * VAGG_DIA_PER_TIM));
}
function byggUtDia(){
  const d = vaggDia(), nx = LOKALER[S.lokal + 1]; if(!d || R.bu) return false;
  if(S.dia < d){ oppnaDiaBrist('vagg'); return false; }
  PL.h('vagg_dia', { plats: 'l' + (S.lokal + 1), pris: d, mynt: nx.pris - S.mynt });
  S.dia -= d; S.mynt = nx.pris; byggUt(); return true;
}
// knappen för nästa gym: mynt, eller resten med diamanter när mynten räcker till minst 80 %
function byggutKnapp(nx, kx, ky){
  const d = vaggDia();
  if(d){ txt(L(['{0} short', '{0} fattas'], fmt(nx.pris - S.mynt)), kx + 47, ky - 7, { size: 11, bold: 1, align: 'center', farg: '#1e5a58' });
    knapp('byggutDia', kx, ky, 94, 40, String(d), byggUtDia, { farg: 'turk', ik: 'diamant', size: 14 }); return; }
  knapp('byggut', kx, ky, 94, 40, fmt(nx.pris), byggUt, { farg: 'orange', ik: 'mynt', size: 14, av: S.mynt < nx.pris, avFn: forLite });
}
function oppnaDiaBrist(vad){ toast(L(['Not enough diamonds.', 'Inte tillräckligt med diamanter.'])); oppna('butik', { plats: 'dia_brist_' + vad }); }
function efterBelon(M){
  // första gymnivån: vad nivån är och vad den öppnade (m5)
  if(M.ny && !S.tips.niva) visaTips('niva', L(['Every 3 goals raise the gym level. Level {0} unlocked: {1}.', 'Var tredje mål höjer gymnivån. Nivå {0} öppnade: {1}.'], niva(), (M.upp || []).map(k => L((SAKER[k] || PERSONAL[k]).namn)).join(', ')), { mal: 'mal' });
  // notisfrågan efter första framgången (aldrig vid start)
  if(!S.notisFragad && S.guide.klar && PL.kanFraga()){ S.notisFragad = true; setTimeout(() => { if(!R.modal && !R.place) oppna('notisfraga'); }, 600); }
  // nybörjarpaketet: en gång, från session 3, efter att lokalen byggts ut första gången
  if(startpaketDags() && erbjFritt('startpaket')){ R.erbj = 'startpaket'; S.startpaket.visad = Date.now(); PL.h('erbjudande_visat', { plats: 'startpaket' }); setTimeout(() => { if(!R.modal && !R.place) oppna('butik', { plats: 'erbjudande_auto' }); }, 900); }
}
function hamtaGava(){
  const k = DAGKORT[S.dag.kort % 7], bonus = 1 + Math.min(1, (S.dag.svit - 1) * 0.1);
  const m = k.mynt ? Math.round(dagMynt(niva()) * k.mynt * bonus) : 0;
  ge(m, k.dia || 0); PL.h('gava_hamtad', { plats: 'dag' + (S.dag.kort % 7 + 1), mynt: m, dia: k.dia || 0, svit: S.dag.svit }); S.dag.tagen = true; S.dag.kort++;
  ljud('gava'); R.fyrverk.push({ t: 0 }); spara();
  R.modal = null; oppna('belon', { titel: L(['Daily gift', 'Dagens gåva']), text: L(['Training days: {0}', 'Träningsdagar: {0}'], S.dag.svit), mynt: m, dia: k.dia, ik: 'gava' });
}
function valjBygg(id){
  const d = SAKER[id];
  const pris = id === 'reception' ? 0 : d.dia ? d.dia : prisFor(id, antal(id));
  if(id === 'staty' && S.gratisStaty > 0){ /* gratis */ }
  else if(d.dia ? S.dia < pris : S.mynt < pris){ return; }
  const p = forstaPlats(id);
  if(!p){ toast(L(['No room. Expand the gym or move things.', 'Ingen plats. Bygg ut gymmet eller flytta saker.'])); return; }
  R.place = { id, x: p.x, y: p.y };
  R.modal = null;
  if(!S.guide.klar && S.guide.steg === 1) guideNasta();
  // kameran till platsen
  R.cam.x = (p.x + d.w / 2) * TS - W / 2 / R.zoom; R.cam.y = (p.y + d.h / 2) * TS - ((ST + placeringY()) / 2 - (!S.guide.klar ? 60 : 0)) / R.zoom; klampKamera();   // i guiden: lite högre, guidens lapp ligger över panelen
}
function placera(){
  const P = R.place; if(!P) return;
  if(!kanStalla(P.id, P.x, P.y, P.flytt)){ ljud('oj'); return; }   // varför står i placeringspanelen
  if(P.flytt){ P.flytt.x = P.x; P.flytt.y = P.y; P.flytt._land = 0; }
  else {
    const d = SAKER[P.id];
    if(P.id === 'staty' && S.gratisStaty > 0) S.gratisStaty--;
    else if(d.dia){ if(S.dia < d.dia) return; S.dia -= d.dia; PL.h('dia_sak', { plats: P.id, pris: d.dia }); }
    else { const pris = P.id === 'reception' ? 0 : prisFor(P.id, antal(P.id)); if(S.mynt < pris) return; S.mynt -= pris; }
    S.saker.push({ u: S.nid++, id: P.id, x: P.x, y: P.y, n: 1, _land: 0 });   // a8: den landar (_land sparas inte)
    PL.h('byggt', { plats: P.id });
  }
  ljud('bygg');
  R.place = null; OCC = occ();
  if(!S.guide.klar && S.guide.steg === 2) guideNasta();
  spara();
}
// hälften tillbaka, även av finslipningen
const saljPris = (s) => { let slip = 0; for(let i = 0; i < (s.f || 0); i++) slip += slipPrisFor(s.id, i); return Math.round((s.g || SAKER[s.id].pris || 0) * 0.5 * (s.n || 1) + slip * 0.5); };
function saljSak(s){
  for(const f of R.folk) if(f.sak === s){ f.sak = null; f.plats = -1; f.dold = false; lamna(f, true); }
  S.saker.splice(S.saker.indexOf(s), 1); OCC = occ(); ge(saljPris(s)); ljud('kassa'); spara();
  // a4: maskinen tonas bort på 0,5 s i ett dammoln i stället för att försvinna på en bildruta
  const d = SAKER[s.id]; R.spoken.push({ s: { id: s.id, x: s.x, y: s.y, n: s.n || 1 }, t: 0 });
  for(let j = 0; j < d.h; j++) damm((s.x + d.w / 2) * TS, (s.y + j + 0.6) * TS, 8 + d.w * 4, { bredd: d.w * TS, fart: 46, stor: 1 });
}
function anstall(id){
  const n = S.personal[id] || 0, pris = personalPris(id, n);
  if(S.mynt < pris || n >= PERSONAL[id].max) return;
  S.mynt -= pris; S.personal[id] = n + 1; personalPa(); ljud('kop'); PL.h('anstallt', { plats: id });
  popText(dorrIn().x + 0.5, dorrIn().y, L(['Welcome!', 'Välkommen!']), '#a8ece0'); spara();
}
function byggUt(){
  const nx = LOKALER[S.lokal + 1]; if(R.bu || !nx || S.mynt < nx.pris || nx.niva > niva()) return;
  const c0 = IC(), r0 = IR(), Z0 = R.zoom;
  S.mynt -= nx.pris; S.lokal++; OCC = occ(); R.modal = null;
  for(const f of R.folk) if(f.ts === 'ut' || f.ts === 'in') f.vag = f.vag.filter(p => p.y < IY + IR() - 1 || p.y > IY + IR() + 0.6);
  // a3: zoomen byts så att det gamla gymmet står kvar där det stod på skärmen, och sedan glider kameran till det nya
  const wx = (IX + c0 / 2) * TS, wy = (IY + r0 / 2) * TS, px = (wx - R.cam.x) * Z0, py = (wy - R.cam.y) * Z0;
  S.zoom = null; R.zoom = zoomPassa(); centrera(); const mal = { x: R.cam.x, y: R.cam.y };
  R.cam.x = wx - px / R.zoom; R.cam.y = wy - py / R.zoom; klampKamera(); glid(mal.x, mal.y, 0.7);
  R.bu = byggUtAnim(c0, r0, nx); ljud('bygg'); PL.h('byggt_ut', { plats: 'l' + S.lokal }); spara();
}
// Bygga ut med rörelse (a3): den gamla väggen faller i damm (0,25–0,65 s), golvet läggs ut ruta för ruta från det gamla
// gymmet och utåt, och de nya ytterväggarna kommer sist. Först därefter kommer rutan. Allt räknas i uppdatera(), så att
// simuleringen och snabbspolningen går igenom den.
function byggUtAnim(c0, r0, nx){
  const nya = [];
  for(let j = 0; j < IR(); j++) for(let i = 0; i < IC(); i++) if(i >= c0 || j >= r0) nya.push({ i, j, k: Math.max(0, i - c0 + 1) + Math.max(0, j - r0 + 1), a: i >= c0 ? j : i });
  nya.sort((a, b) => a.k - b.k || a.a - b.a);
  const steg = Math.min(0.06, 0.9 / Math.max(1, nya.length)), tid = new Map();
  nya.forEach((n, x) => tid.set(n.i + ',' + n.j, 0.6 + x * steg));
  return { t: 0, c0, r0, nx, tid, slut: 0.6 + nya.length * steg + 0.2, dammat: false, lagda: 0, nya };
}
// golvrutan (i, j) i gymmet syns: alltid, utom de nya rutorna under utbyggnaden innan deras tur kommit
const rutaSynlig = (i, j) => { const B = R.bu; if(!B) return true; const t = B.tid.get(i + ',' + j); return t == null || B.t >= t; };
function buTick(dt){
  const B = R.bu; if(!B) return;
  B.t += dt;
  // väggen slår i golvet: damm längs hela den gamla väggen
  if(!B.dammat && B.t >= 0.5){ B.dammat = true; ljud('stad');
    if(IC() > B.c0) for(let j = -1; j < B.r0; j++) damm((IX + B.c0) * TS + 8, (IY + j) * TS + 24, 3);
    if(IR() > B.r0) for(let i = 0; i < B.c0; i++) damm((IX + i) * TS + 16, (IY + B.r0) * TS + 8, 3); }
  // varje ny ruta som läggs ut puffar lite och knäpper
  while(B.lagda < B.nya.length && B.t >= B.tid.get(B.nya[B.lagda].i + ',' + B.nya[B.lagda].j)){ const n = B.nya[B.lagda++]; damm((IX + n.i) * TS + 16, (IY + n.j) * TS + 26, 2); if(B.lagda % 3 === 1) ljud('klick'); }
  if(B.t >= B.slut){ R.bu = null; ljud('fanfar'); R.fyrverk.push({ t: 0 });
    oppna('belon', { titel: L(B.nx.namn), text: L(['The gym is bigger now. More room for machines and members!', 'Gymmet är större nu. Mer plats för maskiner och medlemmar!']), ik: 'bygg' });
    gladtOgonblick('lokal'); spara(); }
}
// ---------- golv och väggar (s7) ----------
// Stilarna i data.js TEMA köps en gång för diamanter och gäller i alla gym; «Gymmets eget» (null) följer lokalen.
const temaVal = (typ) => S.tema && S.tema[typ] ? TEMA[typ].find(t => t.id === S.tema[typ]) : null;
const golvTyp = () => (temaVal('golv') || { g: lok().golv }).g;
const vaggStil = () => (temaVal('vagg') || { v: lok().vagg }).v;
// ---------- före och efter (s8) ----------
// Bilden ritas i Drömgården-stilen med samma 2×2-punkter som spelet: gymmets vägg och golv (med valt tema), namnet på en
// träskylt, medlemmen som nybörjare och som stark med lappar ovanför, en pil emellan och en lapp med namnet längst ner.
// w = bredd i skärmpunkter (högst 320), k = pixlar per skärmpunkt (DPR i rutan, 3 i filen som delas: 960 × 696).
const FORE_H = 232;
function foreCanvas(m, w, k){
  const nyckel = [m.n, m.xp >= STEG_XP[2], LANG, S.gymNamn, golvTyp(), vaggStil(), w, k].join('|');
  if(R.foreBild && R.foreBild.nyckel === nyckel) return R.foreBild.c;
  const c = document.createElement('canvas'); c.width = w * k; c.height = FORE_H * k;
  const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.imageSmoothingEnabled = false;
  const ri = (b, X, Y) => x.drawImage(b, X, Y, b.width * 2, b.height * 2);
  const f = (col, X, Y, B, H) => { x.fillStyle = col; x.fillRect(X, Y, B, H); };
  const t = (s, X, Y, o) => { x.font = `${o.bold ? 700 : 400} ${o.size}px ${FONT}`; x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
    s = String(s); if(o.max && x.measureText(s).width > o.max){ while(s.length > 1 && x.measureText(s + '…').width > o.max) s = s.slice(0, -1); s += '…'; }
    if(o.kant){ x.fillStyle = o.kant; for(const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) x.fillText(s, X + dx, Y + dy); }
    x.fillStyle = o.farg || '#52301e'; x.fillText(s, X, Y); return x.measureText(s).width; };
  for(let j = 0; j < 6; j++) for(let i = 0; i * 32 < w; i++) ri(G.golvRuta(golvTyp(), i + 2, j + 2), i * 32, 64 + j * 32);
  for(let i = 0; i * 32 < w; i++) ri(G.vaggRuta(vaggStil(), i + 1), i * 32, 0);
  // träskylten med gymmets namn
  x.font = `700 15px ${FONT}`; const pw = Math.min(w - 24, Math.floor((x.measureText(S.gymNamn).width + 36) / 2) * 2), px = Math.floor((w - pw) / 4) * 2;
  f('rgba(42,28,30,.3)', px + 2, 40, pw - 4, 2); f('#2a1c1e', px + 2, 8, pw - 4, 32); f('#2a1c1e', px, 10, pw, 28);
  f('#7c4a2a', px + 2, 10, pw - 4, 28); f('#a46a3a', px + 2, 10, pw - 4, 24); f('#c98e52', px + 4, 10, pw - 8, 2); f('#c98e52', px + 2, 12, 2, 20);
  t(S.gymNamn, w / 2, 23, { size: 15, bold: 1, farg: '#fff8ec', kant: '#56321e', max: pw - 16 });
  // lapparna, figurerna och pilen
  const lapp2 = (X, Y, B, H, nal) => { f('rgba(42,28,30,.28)', X + 2, Y + 4, B, H); f('#9c7a48', X, Y, B, H); f('#f2e0b8', X + 2, Y + 2, B - 4, H - 4); f('#fff4dc', X + 2, Y + 2, B - 4, 2); f('#c8a468', X + 2, Y + H - 4, B - 4, 2);
    if(nal){ const mx = X + Math.floor(B / 4) * 2; f('#2a1c1e', mx - 2, Y - 6, 4, 10); f('#2a1c1e', mx - 4, Y - 4, 8, 6); f(nal, mx - 2, Y - 4, 4, 6); f('#fff8ec', mx - 2, Y - 4, 2, 2); } };
  const kol = [Math.floor(w * 0.27 / 2) * 2, Math.floor(w * 0.73 / 2) * 2];
  [[0, 'sta', 0, L(['Before', 'Före']), '#a89a88'], [2, 'jubel', 1, L(['After', 'Efter']), '#e8643c']].forEach(([st, pose, fr, rub, nal], i) => {
    const cx = kol[i]; lapp2(cx - 40, 76, 80, 24, nal); t(rub, cx, 89, { size: 13, bold: 1 });
    ri(G.figur(m.l, st, pose, fr, false, 0, m.g), cx - G.FW, 92); });
  const ax = Math.floor(w / 4) * 2 - 12, ay = 132, P = ['#ffb890', '#e8643c', '#b04428', '#2a1c1e'];
  f(P[3], ax - 2, ay - 2, 16, 12); f(P[1], ax, ay, 12, 8); f(P[0], ax, ay, 12, 2); f(P[2], ax, ay + 6, 12, 2);
  for(let i = 0; i < 7; i++){ const h = 22 - i * 4; if(h <= 0) break; f(P[3], ax + 12 + i * 2, ay + 4 - h / 2 - 2, 2, h + 4); f(i === 0 ? P[2] : P[1], ax + 12 + i * 2, ay + 4 - h / 2, 2, h); f(P[0], ax + 12 + i * 2, ay + 4 - h / 2, 2, 2); }
  // lappen längst ner
  lapp2(8, 178, w - 16, 46, '#f6d050');
  t(L(['{0}: from {1} to {2}', '{0}: från {1} till {2}'], m.n, L(STEGNAMN[0]), L(STEGNAMN[2])), w / 2, 195, { size: 14, bold: 1, max: w - 32 });
  t('Fitness Tycoon: Idle Gym', w / 2, 212, { size: 11, bold: 1, farg: '#8a5a14', max: w - 32 });
  R.foreBild = { nyckel, c }; return c;
}
function foreDela(m){
  const c = foreCanvas(m, 320, 3);
  PL.delaBild(c, L(['{0} got strong at {1}!', '{0} blev stark på {1}!'], m.n, S.gymNamn), 'fore-efter.png').then((r) => { PL.h('fore_efter', { plats: r }); }, () => {});
}
const temaKopt = (typ, id) => !!(S.tema && S.tema.kopt[typ + '.' + id]);
function temaValj(typ, t){   // t = null: gymmets eget
  if(!S.tema) S.tema = { golv: null, vagg: null, kopt: {} };
  if(t && !temaKopt(typ, t.id)){
    if(S.dia < t.dia) return oppnaDiaBrist('tema_' + typ + '_' + t.id);
    S.dia -= t.dia; S.tema.kopt[typ + '.' + t.id] = 1; ljud('kop'); R.fyrverk.push({ t: 0 });
    PL.h('dia_sak', { plats: 'tema_' + typ + '_' + t.id, pris: t.dia });
  } else ljud('klick');
  S.tema[typ] = t ? t.id : null; spara();
}
// ett kort i Bygg → Dekor som öppnar rutan
function temaKort(lr, y){
  const h = 96;
  if(synligKnapp(lr, y, h)){
    lapp(lr.x + 2, y, lr.w - 4, h - 8, { nal: '#e8604c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
    const bx = lr.x + 10, by = y + 8;
    g.save(); g.beginPath(); g.rect(bx, by, 72, 72); g.clip();
    for(let i = 0; i < 3; i++){ rit(G.vaggRuta(4, i), bx + i * 32, by - 16); rit(G.golvRuta(4, i, 1), bx + i * 32, by + 48); }
    g.restore();
    txt(L(['Floors and walls', 'Golv och väggar']), bx + 82, y + 20, { size: 15, bold: 1, max: lr.w - 212 });
    stycke(L(['Neon, marble, old school and more.', 'Neon, marmor, gammal skola och mer.']), bx + 82, y + 40, lr.w - 212, { size: 12, lh: 15 });
    knapp('tema', lr.x + lr.w - 104, y + 34, 94, 40, L(['Show', 'Visa']), () => oppna('tema'), { farg: 'turk', size: 14 });
  }
  return h;
}
// ---------- stadens starkaste: söndagens lyfttävling (s6) ----------
// Varje söndag lyfter spelarens tre starkaste medlemmar. En markör åker upp och ner bredvid stången, och ett tryck när den
// står i det gröna fältet ger ett bra lyft (0–33 poäng per lyft, 0–99 totalt). Starkare medlemmar får ett bredare fält.
// Tre försök per söndag; det bästa skickas som «tips» i /dag (servern höjer talet men sänker det aldrig) och jämförs med
// kompisarnas i Kompisar. Första försöket varje söndag ger 10 diamanter. Från nivå 3.
const LYFT_DIA = 10, LYFT_FORSOK = 3;
const sondag = () => R.sondagTest || new Date().getDay() === 0;
const lyftare = () => { const l = [...S.medl].sort((a, b) => b.xp - a.xp).slice(0, 3); while(l.length && l.length < 3) l.push(l[0]); return l; };
const lyftKan = () => S.guide.klar && niva() >= 3 && S.medl.length > 0;
const lyftIdag = () => (S.lyft && S.lyft.dag === idag() ? S.lyft : { dag: idag(), basta: 0, forsok: 0, belonad: false });
const lyftVantar = () => sondag() && lyftKan() && lyftIdag().forsok === 0;
const lyftFalt = (m) => Math.min(0.34, 0.16 + 0.05 * steg(m) + Math.min(0.06, m.xp / 300));   // det gröna fältets höjd (0–1)
function lyftStart(){
  if(!sondag() || !lyftKan() || lyftIdag().forsok >= LYFT_FORSOK) return;
  const l = lyftare();
  oppna('lyft', { l, i: 0, fas: 'sikta', t: 0, p: 0, poang: [], mitt: 0.72, falt: lyftFalt(l[0]) });
}
function lyftTryck(M){
  if(M.fas !== 'sikta') return;
  const d = Math.abs(M.p - M.mitt), halv = M.falt / 2;
  const p = d <= halv ? Math.round(33 - d / halv * 8) : Math.max(0, Math.round(24 - (d - halv) * 60));
  M.poang.push(p); M.fas = 'lyfter'; M.t = 0;
  ljud(p >= 25 ? 'fanfar' : p >= 12 ? 'kassa' : 'oj');
  M.text = p >= 30 ? L(['Perfect lift!', 'Perfekt lyft!']) : p >= 12 ? L(['Good lift!', 'Bra lyft!']) : L(['Missed!', 'Miss!']);
  if(p >= 25) R.fyrverk.push({ t: 0 });
}
function lyftTick(M, dt){
  M.t += dt;
  if(M.fas === 'sikta'){ const fart = 1.6 + M.i * 0.45; M.p = (1 - Math.cos(M.t * fart * Math.PI)) / 2; }
  else if(M.fas === 'lyfter' && M.t >= 1.3){
    if(M.i < 2){ M.i++; M.fas = 'sikta'; M.t = 0; M.falt = lyftFalt(M.l[M.i]); }
    else lyftKlar(M);
  }
}
function lyftKlar(M){
  M.fas = 'klar'; M.summa = M.poang.reduce((a, b) => a + b, 0);
  const L0 = lyftIdag(), fore = L0.basta;
  S.lyft = { dag: L0.dag, basta: Math.max(L0.basta, M.summa), forsok: L0.forsok + 1, belonad: L0.belonad };
  if(!S.lyft.belonad){ S.lyft.belonad = true; ge(0, LYFT_DIA); M.dia = LYFT_DIA; }
  PL.h('lyft', { plats: 'f' + S.lyft.forsok, poang: M.summa });
  spara();
  if(S.lyft.basta > fore) PL.tillServern({ nu: true });   // ny bästa: kompisarna ser den direkt
}
// topplistan för söndagen: jag och kompisarna som har lyft i dag
const lyftLista = () => [{ namn: L(['You', 'Du']) + ' (' + S.smek + ')', p: lyftIdag().basta, jag: 1 }]
  .concat((R.vlista?.vanner || PL.vanner.cachad()?.vanner || []).filter(v => v.idag && v.idag.tips > 0).map(v => ({ namn: v.namn, p: v.idag.tips })))
  .sort((a, b) => b.p - a.p);
// kortet överst i Kompisar
function lyftKort(r, y){
  const L0 = lyftIdag(), kvar = LYFT_FORSOK - L0.forsok, text = L(['Your three strongest members lift against your friends\'.', 'Dina tre starkaste medlemmar lyfter mot kompisarnas.']);
  const n = rader(text, r.w - 186, 12).length, h = sondag() ? Math.max(92, 54 + n * 15 + (L0.forsok ? 18 : 0)) : 54;   // kortet växer med texten
  lapp(r.x, y, r.w, h - 8, { nal: '#e8604c', farg: sondag() ? ['#fff0a0', '#f6d050', '#c8962c'] : undefined });
  rit(G.ikon('hantel'), r.x + 10, y + 8);
  if(!sondag()){ stycke(L(['Every Sunday: a lift contest against your friends.', 'Varje söndag: lyfttävling mot dina kompisar.']), r.x + 50, y + 18, r.w - 60, { size: 12, lh: 15, bold: 1 }); return h; }
  txt(L(['Sunday lift contest', 'Söndagens lyfttävling']), r.x + 50, y + 18, { size: 14, bold: 1, max: r.w - 60 });
  if(!lyftKan()){ txt(L(['Opens at level 3.', 'Öppnar på nivå 3.']), r.x + 50, y + 42, { size: 12, farg: '#7c4a2a', max: r.w - 60 }); return h; }
  stycke(text, r.x + 50, y + 34, r.w - 186, { size: 12, lh: 15 });
  if(L0.forsok) txt(L(['Best today: {0}', 'Bästa i dag: {0}'], L0.basta), r.x + 50, y + 42 + n * 15, { size: 12, bold: 1, farg: '#6e4a10', max: r.w - 186 });
  knapp('tavla', r.x + r.w - 126, y + 22, 116, 44, kvar > 0 ? L(['Compete', 'Tävla']) : L(['Done', 'Klart']), lyftStart, { farg: 'orange', size: 14, av: kvar <= 0, avFn: () => toast(L(['No tries left – see you next Sunday!', 'Inga försök kvar – vi ses nästa söndag!'])) });
  return h;
}
// ---------- veckans händelse (s5) ----------
// Ett tema i 7 dagar (data.js HANDELSER): träningen i temat ger +50 % (Nyårslöftet: fler medlemmar), tre mål med mynt,
// och alla tre klara ger 50 diamanter och en pokal på väggen. Vimplar på bakväggen medan veckan pågår. Från nivå 2.
// Målen fryses när veckan börjar (S.hand), så att de inte växer under veckan. Inget skickas till servern.
const isoVecka = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const v1 = new Date(d.getFullYear(), 0, 4); return { ar: d.getFullYear(), v: 1 + Math.round(((d - v1) / 864e5 - 3 + (v1.getDay() + 6) % 7) / 7) }; };
function handNu(t = Date.now()){   // { id, nyckel, slut } för veckan som pågår
  const d = new Date(t);
  if(R.handTest) return { id: R.handTest, nyckel: 'test-' + R.handTest, slut: t + 3 * 864e5 };
  if(d.getMonth() === 0 && d.getDate() <= 7) return { id: 'nyar', nyckel: 'nyar-' + d.getFullYear(), slut: new Date(d.getFullYear(), 0, 8).getTime() };
  const { ar, v } = isoVecka(t), m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 - (d.getDay() + 6) % 7);
  return { id: HAND_ROTATION[v % 3], nyckel: ar + '-v' + v, slut: m.getTime() };
}
const handAktiv = () => !!S.hand && S.guide.klar && niva() >= 2 && S.hand.nyckel === handNu().nyckel;
const handTema = () => HANDELSER[S.hand.id];
const iTemat = (typ) => handAktiv() && (!handTema().typer || handTema().typer.includes(typ));
const handBonus = (typ) => handAktiv() && handTema().typer && handTema().typer.includes(typ) ? 1.5 : 1;
function handKoll(){
  if(!S.guide.klar || niva() < 2) return;
  const h = handNu(); if(S.hand && S.hand.nyckel === h.nyckel) return;
  const n = niva(), m = Math.round(Math.max(dagMynt(n), (S.ips || 0) * 600));   // minst dagens gåva, annars 10 minuters intäkt
  S.hand = { id: h.id, nyckel: h.nyckel, r: [0, 0, 0], n: [20 + n * 6, 30 + n * 8, 3 + Math.floor(n / 4)], mynt: [m, Math.round(m * 1.5), m * 2], tagna: [false, false, false], pris: false };
  PL.h('handelse_start', { plats: h.id }); spara();
}
function handRakna(i){ if(handAktiv() && S.hand.r[i] < S.hand.n[i]) S.hand.r[i]++; }
const handKlar = (i) => S.hand.r[i] >= S.hand.n[i];
const handAttHamta = () => handAktiv() && (S.hand.n.some((_, i) => handKlar(i) && !S.hand.tagna[i]) || (S.hand.tagna.every(Boolean) && !S.hand.pris));
const handMalNamn = (i) => [S.hand.id === 'nyar' ? L(['Complete {0} sessions', 'Klara {0} pass'], S.hand.n[0]) : L(['Complete {0} sessions with +50%', 'Klara {0} pass med +50 %'], S.hand.n[0]),
  L(['Check in {0} members', 'Blippa in {0} medlemmar'], S.hand.n[1]), L(['Make {0} members stronger', 'Gör {0} medlemmar starkare'], S.hand.n[2])][i];
function handHamta(i){
  if(!handAktiv() || !handKlar(i) || S.hand.tagna[i]) return;
  S.hand.tagna[i] = true; ge(S.hand.mynt[i]); ljud('kassa'); R.fyrverk.push({ t: 0 });
  PL.h('handelse_mal', { plats: S.hand.id + (i + 1), mynt: S.hand.mynt[i] }); spara();
}
function handPris(){
  if(!handAktiv() || !S.hand.tagna.every(Boolean) || S.hand.pris) return;
  S.hand.pris = true; S.pokaler = (S.pokaler || []).concat({ id: S.hand.id, nyckel: S.hand.nyckel }); ge(0, HAND_DIA);
  PL.h('handelse_klar', { plats: S.hand.id, dia: HAND_DIA }); ljud('fanfar'); spara();
  R.modal = null; oppna('belon', { titel: L(['Week complete!', 'Veckan klar!']), text: L(['{0}: a new trophy on the wall.', '{0}: en ny pokal på väggen.'], L(handTema().namn)), dia: HAND_DIA, ik: 'pokal' });
}
const dagarKvar = () => Math.max(1, Math.ceil((handNu().slut - Date.now()) / 864e5));
// knappen under gymstegen, till vänster
function handKnapp(y){
  if(!handAktiv() || R.place) return;
  knapp('handelse', 10, y, 56, 44, '', () => oppna('handelse'), { farg: handTema().farg[0], ik: 'pokal', platt: 1, prick: handAttHamta() });
  txt(L(handTema().kort), 38, y + 55, { size: 11, bold: 1, farg: '#fff8ec', kant: '#2a1c1e', align: 'center', max: 70 });
  yta('handelse-namn', 10, y + 46, 56, 18, () => oppna('handelse'));
}
// vimplarna längs bakväggen och pokalerna på hyllan (i världens skala)
function ritaVimplar(bx, by, bw){
  if(!handAktiv()) return;
  const [a, b] = handTema().farg;
  for(let x = 8, i = 0; x + 16 <= bw - 8; x += 20, i++) rit(G.vimpel(i % 2 ? b : a), bx + x, by - 60);
}
function ritaPokaler(bx, by, bw){
  const P = S.pokaler || []; if(!P.length) return;
  const n = Math.min(P.length, Math.max(1, Math.floor((bw / 2 - 70) / 26)));   // vänster om skylten
  rit(G.pokalHylla(n), bx + 10, by - 44);
}
// ---------- gymkedjan (s4) ----------
// Efter stadsarenan öppnar spelaren gymmet i en ny stad: tillbaka till källaren, men varje gym i kedjan ger +25 % intäkt
// för alltid (kedjaMult i inkMult). Mynt, saker, personal, medlemmar, mål och kassaskåp börjar om. Diamanter, köp,
// guldkort, tips, dagens gåva, gymmets namn och smeknamn står kvar. Nivåerna och målen ger sina diamanter igen.
const sistaGym = () => S.lokal === LOKALER.length - 1;
const kanNyStad = () => sistaGym() && S.guide.klar && !R.bu && !R.place;
function nyStad(){
  if(!kanNyStad()) return false;
  const ny = nyttSpel();
  for(const k of ['mynt', 'tjanat', 'inTotal', 'lokal', 'mal', 'kassa', 'saker', 'personal', 'medl', 'pol', 'ips', 'nyttMarke', 'stj']) S[k] = ny[k];
  S.kedja = (S.kedja || 0) + 1; S.zoom = null; delete S.fast; sattPriser(null, S.temaForut);
  OCC = occ();
  const p = forstaPlats('reception'); if(p){ S.saker.push({ u: S.nid++, id: 'reception', x: p.x, y: p.y, n: 1 }); OCC = occ(); }   // som efter guiden
  R.folk = []; R.pers = []; R.passKn = []; R.ledsen = 0; R.spawn = 2; R.fokus = null; R.guideMedlem = null; R.tips = null; S.tips.kedja = 1; R.ipsAcc = 0; R.ipsT = 0;
  personalPa();
  // dagens utmaning på en sak som inte finns i nya gymmet går inte att klara: den blir inblippningar i stället
  if(S.utm && !S.utm.klar && !utbud()[S.utm.typ]) S.utm = { ...S.utm, typ: 'in', n: 15 + niva() * 4, har: 0 };
  R.zoom = zoomPassa(); centrera();
  R.modal = null; ljud('fanfar'); R.fyrverk.push({ t: 0 }); R.fyrverk.push({ t: -0.4 });
  PL.h('ny_stad', { plats: 'stad' + (S.kedja + 1) });
  oppna('belon', { titel: L(['City {0}!', 'Stad {0}!'], S.kedja + 1), text: L(['{0} has opened in a new city. The chain gives +{1}% income.', '{0} har öppnat i en ny stad. Kedjan ger +{1} % intäkt.'], S.gymNamn, Math.round((kedjaMult() - 1) * 100)), ik: 'bygg' });
  gladtOgonblick('stad'); spara(); return true;
}
// kortet längst ner i gymstegen
function kedjaKort(r, y){
  const text = L(['Open {0} in a new city. You start again in a basement, but every gym in the chain gives +25% income for good.', 'Öppna {0} i en ny stad. Du börjar om i en källare, men varje gym i kedjan ger +25 % intäkt för alltid.'], S.gymNamn);
  const n = rader(text, r.w - 28, 12).length, ky = y + 60 + n * 15, h = ky - y + 58;   // knappen under texten, hur många rader den än blir
  if(synligKnapp(r, y, h)){
    lapp(r.x + 2, y, r.w - 4, h - 8, { nal: '#e8604c', farg: ['#fff0a0', '#f6d050', '#c8962c'] });
    rit(G.ikon('bygg'), r.x + 14, y + 12);
    txt(L(['Gym chain', 'Gymkedjan']), r.x + 54, y + 28, { size: 16, bold: 1, max: r.w - 70 });
    stycke(text, r.x + 14, y + 56, r.w - 28, { size: 12, lh: 15 });
    const bw = 190, kx = r.x + r.w - bw - 12;
    if(S.kedja) txt(L(['The chain now: +{0}% income', 'Kedjan nu: +{0} % intäkt'], Math.round((kedjaMult() - 1) * 100)), r.x + 14, ky + 22, { size: 12, bold: 1, farg: '#a87020', max: r.w - bw - 40 });
    if(sistaGym()) knapp('nyStad', kx, ky, bw, 44, L(['Open in city {0}', 'Öppna i stad {0}'], (S.kedja || 0) + 2), () => oppna('nystad'), { farg: 'orange', size: 14 });
    else { rit(G.ikon('las'), kx + 8, ky + 4); txt(L(['Gym {0}', 'Gym {0}'], LOKALER.length), kx + 48, ky + 22, { size: 13, bold: 1, max: bw - 50 }); }
  }
  return h;
}
// ---------- dammet och kameran ----------
// Damm (a3, a4, a8): små block i varma ljusa toner, 1–2 bildpunkter, som stiger, saktar in och försvinner. Högst 160 åt gången.
function damm(x, y, n, o = {}){
  for(let i = 0; i < n && R.damm.length < 160; i++){ const a = Math.random() * Math.PI * 2, v = (o.fart || 26) * (0.4 + Math.random() * 0.8);
    R.damm.push({ x: x + (Math.random() - 0.5) * (o.bredd || 16), y: y + (Math.random() - 0.5) * 6, vx: Math.cos(a) * v, vy: -Math.abs(Math.sin(a)) * v * 0.6 - 6, t: 0, liv: (o.stor ? 0.6 : 0.45) + Math.random() * 0.35, s: o.stor ? (Math.random() < 0.5 ? 6 : 4) : Math.random() < 0.4 ? 4 : 2, c: ['#fff8ec', '#e8d4b4', '#c8a878', '#a88a68'][Math.floor(Math.random() * 4)] }); }
}
function dammTick(dt){ for(const d of R.damm){ d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 1 - Math.min(1, dt * 3); d.vy = d.vy * (1 - Math.min(1, dt * 2)) - 4 * dt; } R.damm = R.damm.filter(d => d.t < d.liv); }
function ritaDamm(){   // i världens skala, på jämna punkter
  for(const d of R.damm){ g.globalAlpha = d.t / d.liv < 0.6 ? 0.9 : 0.5; g.fillStyle = d.c; g.fillRect(r2(d.x - R.cam.x), r2(d.y - R.cam.y), d.s, d.s); }
  g.globalAlpha = 1;
}
// kameran glider mjukt till (x, y) på dur sekunder; ett drag med fingret tar över
function glid(x, y, dur){ R.glid = { fx: R.cam.x, fy: R.cam.y, tx: x, ty: y, t: 0, dur }; }
function glidTick(dt){
  const G_ = R.glid; if(!G_) return;
  G_.t += dt; const a = Math.min(1, G_.t / G_.dur), e = a * a * (3 - 2 * a);
  R.cam.x = G_.fx + (G_.tx - G_.fx) * e; R.cam.y = G_.fy + (G_.ty - G_.fy) * e; klampKamera();
  if(a >= 1) R.glid = null;
}

// ---------- guiden ----------
// Spelaren gör för att komma framåt: varje steg som pekar på en knapp går vidare först när knappen trycks.
const GUIDE = [   // sex steg (regel 1c: 3–6 steg, spelaren gör något i varje), texterna finns på alla språk
  { mal: 'bygg', text: [['Welcome to Pump Club, your first of 10 gyms!', 'Välkommen till Pump Club, ditt första av 10 gym!'], ['Tap Build to set up a reception.', 'Tryck på Bygg och ställ ut en reception.']], galler: () => !antal('reception') },
  { mal: 'kort-reception', text: ['Choose the reception. The first one is free.', 'Välj receptionen. Den första är gratis.'], galler: () => !antal('reception') },
  { mal: 'placera-ok', text: ['Drag the reception where you want it. Green means it fits. Then tap Place here.', 'Dra receptionen dit du vill ha den. Grönt betyder att den får plats. Tryck sedan på Ställ här.'], galler: () => !antal('reception') },
  { mal: 'medlem-in', text: () => R.folk.some(f => f.ts === 'ko') ? ['A member is at the desk! Tap them to check them in.', 'En medlem står vid disken! Tryck på hen för att blippa in.'] : ['A member is on the way in …', 'En medlem är på väg in …'], galler: () => !S.personal.rec, nere: 1 },
  { mal: () => R.modal && R.modal.typ === 'sak' ? 'laga' : 'sak-lopband-trasig', text: () => R.modal && R.modal.typ === 'sak' ? ['Tap Fix.', 'Tryck på Laga.'] : ['The old treadmill is broken. Tap it.', 'Det gamla löpbandet är trasigt. Tryck på det.'], galler: () => S.saker.some(s => s.trasig) },
  { mal: 'mal', text: ['Your goal is always pinned at the top. Tap it.', 'Ditt mål sitter alltid uppnålat överst. Tryck på det.'] },
];
const malId = (st) => typeof st.mal === 'function' ? st.mal() : st.mal;
const guideText = (st) => { const t = typeof st.text === 'function' ? st.text() : st.text; return Array.isArray(t[0]) ? t.map(x => L(x)).join(' ') : L(t); };
// hoppa över steg som inte går att göra (guiden startad igen från menyn i ett gym som kommit en bit)
function guideHoppaOgiltiga(){ while(S.guide.steg < GUIDE.length && GUIDE[S.guide.steg].galler && !GUIDE[S.guide.steg].galler()) S.guide.steg++; if(S.guide.steg >= GUIDE.length) guideKlar(); }
function guideNasta(){
  if(S.guide.klar) return;
  S.guide.steg++; ljud('pling');
  PL.h('guide_steg', { plats: 's' + S.guide.steg });
  guideHoppaOgiltiga();
  if(S.guide.steg >= GUIDE.length) guideKlar();
  spara();
}
function guideKlar(behall){ if(S.guide.klar) return; S.guide.klar = true; S.guide.steg = GUIDE.length; PL.h('intro_klar'); if(!behall) R.modal = null; spara(); }
function guideHoppa(){
  // det guiden skulle ha gett: receptionen på plats och det trasiga löpbandet kvar som första mål
  if(!antal('reception')){ const p = forstaPlats('reception'); if(p){ S.saker.push({ u: S.nid++, id: 'reception', x: p.x, y: p.y, n: 1 }); OCC = occ(); } }
  R.place = null; guideKlar();
}
function guideAktiv(){ return !S.guide.klar && S.guide.steg < GUIDE.length; }
function ritaGuide(){
  if(!guideAktiv()) return;
  const st = GUIDE[S.guide.steg];
  const mal = R.kn.find(k => k.id === malId(st)) || null;
  // nedtonat runt målet
  g.fillStyle = R.place ? 'rgba(42,28,30,0)' : 'rgba(42,28,30,.5)';   // under placeringen syns golvet och spöket
  if(mal){ g.fillRect(0, 0, W, mal.y - 4); g.fillRect(0, mal.y + mal.h + 4, W, H); g.fillRect(0, mal.y - 4, mal.x - 4, mal.h + 8); g.fillRect(mal.x + mal.w + 4, mal.y - 4, W, mal.h + 8);
    const p = Math.sin(R.t * 6) > 0 ? 2 : 0; g.strokeStyle = '#f6d050'; g.lineWidth = 4; g.strokeRect(mal.x - 4 - p, mal.y - 4 - p, mal.w + 8 + p * 2, mal.h + 8 + p * 2);
    const ovan = mal.y > H / 2; (ovan ? ritNed : rit)(G.ikon('pil'), r2(mal.x + mal.w / 2 - 16), ovan ? mal.y - 40 - p * 2 : mal.y + mal.h + 6 + p * 2); }
  // pratlapp med tränaren
  const bh = Math.max(128, 84 + rader(guideText(st), W - 120, 14).length * 18);   // rutan växer med texten
  // under placeringen: mellan gymmet och placeringspanelen, så att spöket syns; annars bort från målet
  const by = R.place ? placeringY() - bh - 10 : (mal ? mal.y < H * 0.55 : st.nere) ? H - SB - 132 - bh : ST + 130;
  R.guideRuta = { y: by, h: bh };
  lapp(12, by, W - 24, bh, { nal: '#e8604c' });
  rit(G.figur({ hud: 2, har: 2, frisyr: 4, troja: 4, byxa: 0, linne: 0, flicka: 1, sko: 1 }, 1, 'coach', Math.floor(R.t * 5), false, 'pt'), 16, by + 4);
  stycke(guideText(st), 86, by + 26, W - 120, { size: 14, lh: 18 });
  knapp('guideHoppa', 22, by + bh - 48, Math.max(96, textBredd(L(['Skip', 'Hoppa över']), 12, true) + 28), 36, L(['Skip', 'Hoppa över']), guideHoppa, { farg: 'gra', size: 12, platt: 1 });
}

// ---------- placeringsläget ----------
const placeringY = () => H - SB - 136;
function ritaPlacering(){
  if(!R.place) return;
  const P = R.place, d = SAKER[P.id], y = placeringY();
  lapp(10, y, W - 20, 126, { nal: '#3fa7a0' });
  // ett mål som blev klart under placeringen väntar här tills saken står
  let namnMax = W - 60;
  if(S.guide.klar && malKlart(malNr(S.mal))){ const t = L(['Goal reached!', 'Målet klart!']), mw = r2(textBredd(t, 12, true) + 20);
    lapp(W - 22 - mw, y + 8, mw, 24, { nal: false, farg: ['#fff0a0', '#f6d050', '#c8962c'] }); txt(t, W - 22 - mw / 2, y + 19, { size: 12, bold: 1, align: 'center' }); namnMax = W - 60 - mw - 8; }
  txt(L(d.namn), 24, y + 20, { size: 15, bold: 1, max: namnMax });
  const varfor = varforInte(P.id, P.x, P.y, P.flytt);
  // fel plats förklaras här, på två rader om det behövs (inte i en avklippt rad längst ner)
  const tw = guideAktiv() ? W - 216 : W - 56;   // guidens pil pekar ner på Ställ här från höger
  if(varfor) stycke(L(['It does not fit there.', 'Den får inte plats där.']) + ' ' + L(VARFOR[varfor]), 24, y + 40, tw, { size: 13, lh: 16, farg: '#a02c28', bold: 1 });
  else stycke(L(['Drag or tap the floor to move it.', 'Dra eller tryck på golvet för att flytta.']), 24, y + 40, tw, { size: 13, lh: 16 });
  knapp('placera-ok', W - 186, y + 74, 170, 44, L(['Place here', 'Ställ här']), placera, { farg: varfor ? 'gra' : 'gron', ik: 'bock', size: 14 });
  if(S.guide.klar || S.guide.steg !== 2) knapp('placera-avbryt', 22, y + 74, 120, 44, L(['Cancel', 'Avbryt']), () => { R.place = null; }, { farg: 'rod', size: 14 });
}

// ---------- effekter ----------
function ritaPop(dt){
  for(const p of R.pop){ p.t += dt; const y = zsy(p.y) - p.t * 30, x = zsx(p.x), a = Math.max(0, 1 - p.t / 1.4); g.globalAlpha = a;
    if(p.ik) rit(G.ikon(p.ik), x - 16 - (p.text ? textBredd(p.text, 14, true) / 2 + 2 : 0), y - 16);
    if(p.text) txt(p.text, x + (p.ik ? 18 : 0), y, { size: 14, bold: 1, farg: p.farg, kant: '#2a1c1e', align: 'center' }); g.globalAlpha = 1; }
  R.pop = R.pop.filter(p => p.t < 1.4);
}
// fyrverkeriet och toasten ritas efter rutorna, så att belöningar, köp och uppgraderingar syns ovanpå (a1)
function ritaFyrverk(dt){
  for(const f of R.fyrverk){ f.t += dt; const n = f.liten ? 10 : 26;
    for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2 + i, v = (f.liten ? 40 : 120) * f.t, cx = f.x != null ? zsx(f.x + 1) : W / 2, cy = f.x != null ? zsy(f.y) : H / 2.4;
      g.fillStyle = ['#f6d050', '#e8643c', '#3fa7a0', '#a874d0', '#86c04a'][i % 5]; g.globalAlpha = Math.max(0, 1 - f.t); g.fillRect(r2(cx + Math.cos(a) * v), r2(cy + Math.sin(a) * v + f.t * f.t * 80), 4, 4); }
    g.globalAlpha = 1; }
  R.fyrverk = R.fyrverk.filter(f => f.t < 1);
  if(R.toast){ R.toast.t += dt; const a = Math.min(1, (2.6 - R.toast.t) * 3); if(a > 0){ g.globalAlpha = a; const w = Math.min(W - 40, textBredd(R.toast.text, 14, true) + 40); lapp(W / 2 - w / 2, H * 0.62, w, 44, { nal: '#e8643c' }); txt(R.toast.text, W / 2, H * 0.62 + 22, { size: 14, bold: 1, align: 'center', max: w - 20 }); g.globalAlpha = 1; } else R.toast = null; }
}
function toast(text){ R.toast = { text, t: 0 }; }
// ---------- mynten som flyger till räknaren (a7) ----------
// Varje intäkt i gymmet (inblippning, pass, försäljning i snackbaren) skickar ett mynt från medlemmen till räknaren i toppen.
// Beloppet räknas upp först när myntet landar, och räknaren studsar. Högst 6 mynt i luften: kommer fler räknas de upp direkt.
const MYNT_MAX = 6, MYNT_TID = 0.6;
function myntMal(){ const h = 38, bw = W - 16 - 2 * (h + 6), w1 = r2(bw * 0.26); return { x: 8 + w1 + 6 + 4 + 16, y: ST + 6 + 3 + 16 }; }
function myntFlyg(wx, wy, m){
  if(R.place || R.mynt.length >= MYNT_MAX || document.hidden) return;
  const x = zsx(wx), y = zsy(wy); if(x < 0 || x > W || y < 0 || y > H) return;
  R.mynt.push({ x, y, t: 0, m }); R.flygSumma += m;
}
// räknarens tal: följer mynten (S.mynt minus det som är i luften), räknar upp mjukt och hoppar direkt ner när något köps
function myntRakna(dt){
  if(R.place && R.mynt.length){ for(const c of R.mynt) R.flygSumma -= c.m; R.mynt.length = 0; }
  const mal = S.mynt - Math.max(0, R.flygSumma);
  if(R.visMynt == null || mal < R.visMynt || !isFinite(R.visMynt)) R.visMynt = mal;
  else { R.visMynt += (mal - R.visMynt) * Math.min(1, dt * 9); if(mal - R.visMynt < 1) R.visMynt = mal; }
  if(R.myntStuds > 0) R.myntStuds -= dt;
}
const MINIMYNT = ['..oooo..', '.ohhyyo.', 'ohyyyyso', 'ohyyyyso', 'oyyyysso', 'oyyyssso', '.osssso.', '..oooo..'];
const MFARG = { o: '#8a5a14', h: '#fff0a0', y: '#f6d050', s: '#c8962c' };
function ritaMynt(dt){
  if(!R.mynt.length) return;
  const M = myntMal();
  for(const c of R.mynt){ c.t += dt; const a = Math.min(1, c.t / MYNT_TID), e = a * a;   // tar fart mot räknaren
    const x = r2(c.x + (M.x - c.x) * e - 8), y = r2(c.y + (M.y - c.y) * e - Math.sin(Math.PI * a) * 36 * (1 - a) - 8);
    MINIMYNT.forEach((rad, j) => { for(let i = 0; i < 8; i++){ const k = rad[i]; if(k !== '.'){ g.fillStyle = MFARG[k]; g.fillRect(x + i * 2, y + j * 2, 2, 2); } } });
    if(a >= 1){ R.flygSumma -= c.m; R.myntStuds = 0.18; } }
  R.mynt = R.mynt.filter(c => c.t < MYNT_TID);
  if(!R.mynt.length) R.flygSumma = 0;
}

// ---------- huvudslingan ----------
let senast = performance.now();
function slinga(nu){
  const dt = Math.min(0.1, (nu - senast) / 1000); senast = nu;
  uppdatera(dt * (R.fart || 1));
  rita(dt);
  requestAnimationFrame(slinga);
}
const forLite = () => { window.balans8?.valutaSlut(); toast(L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.'])); };
// allt är köpt: sista gymmet, all personal, största kassan och varje maskin färdigslipad (bara för mätningen, balans8)
const alltKopt = () => sistaGym() && S.kassa >= KASSA.length - 1 && Object.keys(PERSONAL).every(id => (S.personal[id] || 0) >= PERSONAL[id].max) && S.saker.every(s => !SAKER[s.id].ink || (s.n >= 3 && slipPris(s) == null));
function uppdatera(dt){
  R.t += dt; window.balans8?.tick(dt);
  // folk kommer in
  const recFinns = antal('reception') > 0;
  const stationer = S.saker.filter(s => SAKER[s.id].typ && !s.trasig).reduce((a, s) => a + platser(s).length, 0);
  const inneNu = R.folk.filter(f => f.ts !== 'ut' && f.ts !== 'borta').length;
  const tak = 1 + Math.ceil(stationer * 1.2);
  if(recFinns && S.guide.steg >= 3){
    R.spawn -= dt;
    const guideVantar = !S.guide.klar && S.guide.steg <= 3, guideForsta = guideVantar && S.guide.steg === 3 && !R.guideMedlem;
    if(guideForsta) R.spawn = Math.min(R.spawn, 0.4);   // receptionen står: den första medlemmen kommer direkt
    if(R.spawn <= 0 && inneNu < tak && !(guideVantar && R.folk.length >= 1)){
      const f = spawna(guideForsta); if(guideForsta) R.guideMedlem = f;
      const bas = Math.max(1.1, 8.5 / (1 + stationer * 0.4));
      R.spawn = bas / (0.6 + R.betyg * 0.2) / (S.turbo > Date.now() ? 1.6 : 1) / (handAktiv() && S.hand.id === 'nyar' ? 1.5 : 1) * (0.7 + Math.random() * 0.6);   // Nyårslöftet: fler kommer in (s5)
    }
  }
  for(const f of R.folk) folkTick(f, dt);
  R.folk = R.folk.filter(f => f.ts !== 'borta');
  for(const p of R.pers) persTick(p, dt);
  buTick(dt); dammTick(dt); glidTick(dt); landTick(dt); passTick(dt); if(R.modal && R.modal.typ === 'lyft') lyftTick(R.modal, dt);
  if(turboPa() !== !!R.turboPa){ R.turboPa = turboPa(); musikFart(R.turboPa ? 1.12 : 1); }   // musiken går fortare under turbo (a10)
  for(const o of R.spoken) o.t += dt; R.spoken = R.spoken.filter(o => o.t < 0.5);
  R.ledsen = Math.max(0, R.ledsen - dt * 0.05);   // nöjda medlemmar tar också bort en del (lamna), så att betyget visar andelen nöjda och inte antalet besök
  R.tick += dt;
  if(R.tick > 1){ R.tick = 0; if(niva() > 0) window.balans8?.niva(niva()); if(alltKopt()) window.balans8?.ingetAttKopa(); rakna_betyg(); kollaMal(); stjBelonKoll(); nyDagKoll(); handKoll(); stjarnKoll(); tipsKoll(); if(S.utm && !S.utm.klar && S.utm.har >= S.utm.n) S.utm.klar = true; }
  R.ipsT += dt;
  if(R.ipsT >= 10){ const ips = R.ipsAcc / R.ipsT; S.ips = S.ips ? S.ips * 0.7 + ips * 0.3 : ips; R.ipsAcc = 0; R.ipsT = 0; spara(); if(R.serverPing){ R.serverPing = false; PL.tillServern(); } }
  if(R.guideOmstart){ R.guideOmstart = false; }
}
function nyDagKoll(){ if(S.dag.senast !== idag()) nyDag(); }
function rita(dt){
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.imageSmoothingEnabled = false;
  R.kn = []; R.klippRuta = null;
  ritaVarld();
  varldsYtor();
  ritaPop(dt);
  myntRakna(dt);
  if(!R.place){ ritaHud(); ritaMynt(dt); ritaTips(); } else ritaPlacering();
  R.modalT = (R.modalT || 0) + dt;
  ritaModal();
  ritaFyrverk(dt);
  ritaGuide();
}

// ---------- tryck och dra ----------
let ned = null;
// två fingrar zoomar (u8): avståndet mellan fingrarna ger zoomen, mittpunkten flyttar kameran. Inget tryck räknas under nypet.
const fingrar = new Map(); let nyp = null;
const nypLage = () => { const [a, b] = [...fingrar.values()]; return { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; };
cv.addEventListener('pointerdown', (e) => {
  ljudStart(); musik('gym');
  fingrar.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if(fingrar.size >= 2){ ned = null; R.trycker = null; if(!R.modal && fingrar.size === 2){ const l = nypLage(); nyp = { d0: l.d, z0: R.zoom, mx: l.mx, my: l.my }; } return; }
  ned = { x: e.clientX, y: e.clientY, cx: R.cam.x, cy: R.cam.y, sc: R.scroll, drar: false, t: performance.now() };
  const k = traff(e.clientX, e.clientY); R.trycker = k ? k.id : null;
  if(R.place && !R.modal && e.clientY < placeringY() - 6 && golvTryck(k) && paSpoke(e.clientX, e.clientY)) ned.spoke = true;
});
cv.addEventListener('pointermove', (e) => {
  if(fingrar.has(e.pointerId)) fingrar.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if(nyp && fingrar.size >= 2){ const l = nypLage(); sattZoom(nyp.z0 * l.d / nyp.d0, l.mx, l.my);
    R.cam.x -= (l.mx - nyp.mx) / R.zoom; R.cam.y -= (l.my - nyp.my) / R.zoom; klampKamera(); nyp.mx = l.mx; nyp.my = l.my; return; }
  if(!ned) return;
  const dx = e.clientX - ned.x, dy = e.clientY - ned.y;
  if(!ned.drar && Math.hypot(dx, dy) > 8){ ned.drar = true; R.trycker = null; }
  if(ned.drar){
    if(R.modal){ R.scroll = Math.max(0, Math.min(R.scrollMax, ned.sc - dy)); }
    else if(ned.spoke && R.place){ flyttaSpoke(e.clientX, Math.min(e.clientY, placeringY() - 8)); }
    else { R.glid = null; R.cam.x = ned.cx - dx / R.zoom; R.cam.y = ned.cy - dy / R.zoom; klampKamera(); }
  }
});
const slapp = (e) => { fingrar.delete(e.pointerId); if(nyp && fingrar.size < 2){ nyp = null; S.zoom = R.zoom; spara(); } };
cv.addEventListener('pointerup', (e) => {
  const varNyp = !!nyp || fingrar.size > 1; slapp(e);
  if(varNyp){ ned = null; R.trycker = null; return; }
  if(!ned) return; const var_ = ned; ned = null; R.trycker = null;
  if(var_.drar) return;
  tryck(e.clientX, e.clientY);
});
cv.addEventListener('pointercancel', (e) => { slapp(e); ned = null; R.trycker = null; });
// mushjulet zoomar på datorn (samma nivåer)
cv.addEventListener('wheel', (e) => { e.preventDefault(); if(R.modal){ R.scroll = Math.max(0, Math.min(R.scrollMax, R.scroll + e.deltaY)); return; } stegZoom(e.deltaY < 0 ? 1 : -1, e.clientX, e.clientY); }, { passive: false });
function traff(x, y){
  const lista = R.kn;
  for(let i = lista.length - 1; i >= 0; i--){ const k = lista[i]; if(x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h) return k; }
  return null;
}
// ---------- tipsen ----------
// En lapp första gången något händer (ny nivå, någon väntar, en pöle). Den stoppar inte spelet: den försvinner när spelaren
// trycker på det den pekar på, eller på ✕. Varje tips visas en gång (S.tips).
function visaTips(id, text, o = {}){ if(S.tips[id] || (R.tips && R.tips.id === id)) return; R.tips = { id, text, ...o, t: 0 }; }
function tipsKlar(){ if(!R.tips) return; S.tips[R.tips.id] = 1; const f = R.tips.efter; R.tips = null; spara(); if(f) f(); }
function tipsKoll(){
  if(!S.guide.klar || R.tips || R.modal || R.place || R.bu) return;
  // första gången någon väntar på en maskin: vem, vad bubblan betyder och vägen till Bygg (m6)
  if(!S.tips.vantar){ const f = R.folk.find(f => f.ts === 'vantar' && f.onskan && f.vant > 1);
    if(f){ const typ = f.onskan, sak = Object.keys(SAKER).find(k => SAKER[k].typ === typ && SAKER[k].niva <= niva() && !SAKER[k].larare), kat = sak && SAKER[sak].kat;
      visaTips('vantar', L(['{0} wants to {1} – put out another one! The bubble shows what a member is waiting for.', '{0} vill {1} – ställ ut en till! Bubblan visar vad medlemmen väntar på.'], f.m.n, L(TYPNAMN[typ])),
        { mal: 'bygg', ik: TYPIKON[typ] || 'hantel', varld: () => R.folk.includes(f) && f.ts === 'vantar' ? { x: f.x, y: f.y - (G.FAY * 2 + 30) / TS } : null,
          efter: () => { if(kat && R.modal && R.modal.typ === 'bygg') R.flik = kat; } }); return; } }
  // Guldkortet vid väggen: en gång per gym, när det som fattas till nästa gym är mer än en speldags intäkt (p3)
  { const v = vaggInfo(); if(v && !S.tips['vagg' + S.lokal] && erbjFritt('vagg')){ R.erbj = 'vagg';
    visaTips('vagg' + S.lokal, v.med === 1 ? L(['With the Gold Card you reach {0} in 1 day instead of {1}.', 'Med Guldkortet når du {0} på 1 dag i stället för {1}.'], v.namn, v.utan)
      : L(['With the Gold Card you reach {0} in {1} days instead of {2}.', 'Med Guldkortet når du {0} på {1} dagar i stället för {2}.'], v.namn, v.med, v.utan),
      { ik: PL.PRODUKTER.guldkort.ikon, farg: ['#fff0a0', '#f6d050', '#c8962c'], giltig: () => !!vaggInfo(),
        knapp: { id: 'vaggGuld', text: L(['See the Gold Card', 'Visa Guldkortet']), f: () => oppna('butik', { plats: 'vagg', fokus: 'guldkort' }) } }); return; } }
  // första pölen: vad den gör och vad man gör åt den (m9)
  if(!S.tips.pol && S.pol.length){ visaTips('pol', L(['Sweat on the floor lowers the rating. Tap to wipe it up, or hire a cleaner.', 'Svett på golvet sänker betyget. Tryck för att torka, eller anställ en städare.']),
    { ik: 'svett', ytor: ['pol'], varld: () => S.pol[0] ? { x: S.pol[0].x + 0.5, y: S.pol[0].y + 0.3 } : null }); return; }
  // första gången en sal är full: knappen och vad den ger (s3)
  if(!S.tips.klass){ const s = S.saker.find(s => passLage(s) === 'redo');
    if(s){ visaTips('klass', L(['The studio is full! Tap Start class and the instructor leads a class that pays double.', 'Salen är full! Tryck på Starta passet så leder instruktören ett pass med dubbel betalning.']), { mal: 'pass-' + s.u, ik: 'blixt', giltig: () => passLage(s) === 'redo' }); return; } }
  // en stjärnmedlem har kommit in (s2): vem, vad och vad det ger, med en pil över medlemmen
  if(S.stj && !S.tips.stj){ const f = R.folk.find(f => f.m === S.stj && f.ts !== 'in' && f.ts !== 'ut');
    if(f){ const m = S.stj; visaTips('stj', L(['Star member! {0} wants to {1} and needs {2} sessions. Reward: {3} diamonds and a gold card in the album.', 'Stjärnmedlem! {0} vill {1} och behöver {2} pass. Belöning: {3} diamanter och ett guldkort i albumet.'], m.n, L(STJARNMAL[m.mal].namn), m.krav, STJ_DIA),
      { ik: 'stjarna', farg: ['#fff0a0', '#f6d050', '#c8962c'], ytor: ['stjarnmedlem'], giltig: () => S.stj === m, varld: () => R.folk.includes(f) && !f.dold && f.ts !== 'ut' ? { x: f.x, y: f.y - (G.FAY * 2 + 30) / TS } : null }); return; } }
  // första medlemmen som blir stark (s8): bilden före och efter, en gång
  if(!S.tips.fore && R.foreM && S.medl.includes(R.foreM)){ const m = R.foreM;
    visaTips('fore', L(['{0} is strong now! See the before and after picture and share it with your friends.', '{0} är stark nu! Se bilden före och efter och dela den med dina kompisar.'], m.n),
      { ik: 'stjarna', farg: ['#fff0a0', '#f6d050', '#c8962c'], knapp: { id: 'foreKnapp', text: L(['Before and after', 'Före och efter']), f: () => oppna('fore', { m }) } }); return; }
  // söndagens lyfttävling (s6): första söndagen, en gång
  if(!S.tips.lyft && lyftVantar()){ visaTips('lyft', L(['It\'s Sunday: lift contest! Tap Friends and let your three strongest members lift against your friends\'.', 'Det är söndag: lyfttävling! Tryck på Kompisar och låt dina tre starkaste medlemmar lyfta mot kompisarnas.']),
    { mal: 'kompisar', ik: 'hantel', giltig: lyftVantar }); return; }
  // veckans händelse (s5): första veckan, en gång
  if(!S.tips.hand && handAktiv()){ visaTips('hand', L(['This week: {0}! {1} Tap here for the week\'s goals.', 'Den här veckan: {0}! {1} Tryck här för veckans mål.'], L(handTema().namn), L(handTema().text)),
    { mal: 'handelse', ik: 'pokal', farg: ['#fff0a0', '#f6d050', '#c8962c'], giltig: handAktiv }); return; }
  // golv och väggar (s7): när diamanterna räcker till en stil, en gång; trycket på Bygg öppnar fliken Dekor
  if(!S.tips.tema && niva() >= 4 && S.dia >= 60){ visaTips('tema', L(['New: floors and walls! Neon, marble or old school for diamonds. Tap Build and look under Decor.', 'Nytt: golv och väggar! Neon, marmor eller gammal skola för diamanter. Tryck på Bygg och titta under Dekor.']),
    { mal: 'bygg', ik: 'diamant', efter: () => { if(R.modal && R.modal.typ === 'bygg'){ R.flik = 'dekor'; R.scroll = 0; } } }); return; }
  // gymkedjan (s4): när stadsarenans fasta mål är klara, en gång
  if(!S.tips.kedja && sistaGym() && S.mal >= MAL.length){ visaTips('kedja', L(['You own the biggest gym in the country! Tap here to open {0} in a new city with +25% income.', 'Du äger landets största gym! Tryck här för att öppna {0} i en ny stad med +25 % intäkt.'], S.gymNamn),
    { mal: 'gymstege', ik: 'bygg', farg: ['#fff0a0', '#f6d050', '#c8962c'], giltig: kanNyStad }); return; }
}
// Väggen (p3): nästa gym är öppet på nivån men mynten fattas. Hur många dagar det tar räknas på en vanlig speldag
// (3 pass à 8 minuter och kassan full mellan passen, som provspelaren i rapporten) med och utan Guldkortet. Guldkortet
// räknas bara som dubbla intäkter, fast den dubbla kassan ger mer när spelaren är borta: hellre för lite än för mycket.
function vaggInfo(){
  const nasta = LOKALER[S.lokal + 1];
  if(!nasta || kopt('guldkort') || niva() < nasta.niva || !(S.ips > 0)) return null;
  const kvar = nasta.pris - S.mynt, ips = S.ips / (turboPa() ? 2 : 1);
  if(kvar <= ips * 1440) return null;
  const perDag = ips * 3 * 8 * 60 + 3 * bortaMynt(ips, 6 * 3600, KASSA[S.kassa].tim * 3600);
  const utan = Math.ceil(kvar / perDag), med = Math.max(1, Math.ceil(kvar / perDag / 2));
  const namn = L(nasta.namn).replace(/^(The|Die|Der|Das|La|Le|Les|El|Il|Lo|O|A|De|Het) /, (a) => a.toLowerCase());   // mitt i meningen: «reach the Sports Hall», «die Sporthalle»
  return utan >= 2 ? { namn, utan, med } : null;
}
function ritaTips(){
  const T = R.tips; if(!T || R.modal || guideAktiv()) return;
  if(T.giltig && !T.giltig()){ R.tips = null; return; }   // t.ex. mynten räcker nu till nästa gym: lappen sparas till nästa gång
  T.t += 1 / 60;
  const ky = H - SB - 66, bh = 34 + rader(T.text, W - 128, 13).length * 17 + (T.knapp ? 52 : 0), by = r2(ky - 80 - bh);
  // pilen och ramen: en knapp (T.mal) eller en plats på golvet (T.varld)
  const p = Math.sin(R.t * 6) > 0 ? 2 : 0;
  const mal = T.mal ? R.kn.find(k => k.id === T.mal) : null;
  if(mal){ g.strokeStyle = '#f6d050'; g.lineWidth = 4; g.strokeRect(mal.x - 4 - p, mal.y - 4 - p, mal.w + 8 + p * 2, mal.h + 8 + p * 2);
    const ovan = mal.y > H / 2; (ovan ? ritNed : rit)(G.ikon('pil'), r2(mal.x + mal.w / 2 - 16), ovan ? mal.y - 40 - p * 2 : mal.y + mal.h + 6 + p * 2); }
  if(T.varld){ const v = T.varld(); if(v) ritNed(G.ikon('pil'), r2(zsx(v.x) - 16), r2(zsy(v.y) - 40 - p * 2)); }
  lapp(12, by, W - 24, bh, { nal: T.farg ? '#c8962c' : '#e8604c', farg: T.farg });
  rit(G.ikon(T.ik || 'info'), 22, by + 12);
  stycke(T.text, 64, by + 22, W - 128, { size: 13, lh: 17 });   // slutar före ✕
  if(T.knapp) knapp(T.knapp.id, 64, by + bh - 56, W - 128, 44, T.knapp.text, () => { const f = T.knapp.f; tipsKlar(); f(); }, { farg: 'gul', size: 14, ik: T.knapp.ik });
  knapp('tipsStang', W - 56, by + 6, 40, 40, '', tipsKlar, { farg: 'rod', ik: 'kryss', platt: 1 });
}

function tryck(x, y){
  if(R.bu) return;   // utbyggnaden pågår (a3): rutan kommer strax
  // i guiden: bara målet, «Nästa» och «Hoppa över» tar emot tryck
  if(guideAktiv()){
    const st = GUIDE[S.guide.steg], id = malId(st);
    const malK = R.kn.find(k => k.id === id && x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h);
    if(malK){ if(malK.f) malK.f(); return; }
    const k = traff(x, y);
    if(k && k.id === 'guideHoppa'){ if(k.f) k.f(); return; }
    if(id === 'placera-ok' && R.place && y < placeringY() - 6){ if(!(R.guideRuta && y >= R.guideRuta.y && y < R.guideRuta.y + R.guideRuta.h)) flyttaSpoke(x, y); return; }
    if(R.kn.some(k => k.id === id)) return;   // målet syns: bara det tar emot tryck. Syns det inte (en ruta är i vägen) går trycket fram, så att ingen fastnar.
  }
  const k = traff(x, y);
  if(R.place && golvTryck(k)){ if(y < placeringY() - 6) flyttaSpoke(x, y); return; }
  const tipsMal = R.tips && k && !R.modal && (k.id === R.tips.mal || (R.tips.ytor || []).includes(k.id));
  if(k && k.f){ k.f(); if(tipsMal) tipsKlar(); return; }
}
const golvTryck = (k) => !k || k.id === 'modal-bakom' || k.id.startsWith('sak-') || k.id === 'pol' || k.id === 'medlem-in';
function flyttaSpoke(x, y){
  const P = R.place, d = SAKER[P.id];
  const tx = Math.floor((x / R.zoom + R.cam.x) / TS - d.w / 2 + 0.5), ty = Math.floor((y / R.zoom + R.cam.y) / TS - d.h / 2 + 0.5);
  const nx = Math.max(IX, Math.min(IX + IC() - d.w, tx)), ny = Math.max(IY, Math.min(IY + IR() - d.h, ty));
  if(nx !== P.x || ny !== P.y){ P.x = nx; P.y = ny; ljud('klick'); }
}
// ett drag som börjar på spöket (eller nära) flyttar det med fingret; annars flyttas kameran som vanligt
function paSpoke(x, y){
  const P = R.place, d = SAKER[P.id], m = 24;
  return x >= zsx(P.x) - m && x < zsx(P.x + d.w) + m && y >= zsy(P.y) - m && y < zsy(P.y + d.h) + m;
}

// ---------- start ----------
async function start(){
  storlek();
  try { await Promise.race([Promise.all([document.fonts.load('16px "Pix"'), document.fonts.load('700 16px "Pix"')]), new Promise(r => setTimeout(r, 1500))]); } catch { /* ok */ }
  S.sessioner++;
  nyDag();
  R.zoom = S.zoom ? snapZoom(S.zoom) : zoomPassa();   // sparad zoom, annars så att hela gymmet ryms på bredden
  centrera();
  personalPa();
  OCC = occ();
  offlineRuta((Date.now() - (S.sist || Date.now())) / 1000);
  PL.startaStats(befintlig);
  PL.startaButik(() => {});
  PL.startaNotiser({ lage: () => { const tak = kassaTim() * 3600e3; return { kassaFull: S.ips > 0 ? Date.now() + tak : null, kassaSumma: fmt(bortaMynt(S.ips, 1e9, kassaTim() * 3600)), gym: S.gymNamn, ko: Math.min(9, 3 + niva()) }; },
    serverInfo: () => ({ namn: S.smek, stjarnor: Math.round(R.betyg * 10) / 10, svit: S.dag.svit, idag: S.idagDag === idag() ? S.idagIn : 0, tips: S.lyft && S.lyft.dag === idag() ? S.lyft.basta : 0 }), oppnad: () => {} });
  PL.startaUppdatering();
  hamtaVanner();
  document.addEventListener('visibilitychange', () => { if(document.hidden) spara(); });
  requestAnimationFrame(slinga);
}
// offlineintäkten, och vad den hade varit med Guldkortet (dubbel intäkt och dubbelt så stor kassa) efter minst 2 timmar
function offlineRuta(borta){
  const forut = S.bortaForut; delete S.bortaForut;
  if(!S.guide.klar || borta <= 120 || !(S.ips > 0)) return;
  const tak = kassaTim() * 3600, m = forut ? Math.round(S.ips * Math.min(borta, tak) * 0.5) : bortaMynt(S.ips, borta, tak);
  // Guldkortet visas här högst en gång om dagen, och bara när passet inte har något annat erbjudande
  const guld = !kopt('guldkort') && borta >= 2 * 3600 && !forut && S.guldDag !== idag() && erbjFritt('borta') ? bortaMynt(S.ips * 2, borta, tak * 2) : 0;
  if(guld){ R.erbj = 'borta'; S.guldDag = idag(); }
  if(m > 0) R.modal = { typ: 'offline', mynt: m, tak: borta > tak, guld };
}
async function hamtaVanner(){ try { R.vlista = await PL.vanner.lista(); } catch { /* utan nät */ } }
// kompisrutan utan kod (servern svarade inte vid start): ett nytt försök varje gång rutan öppnas
function kompisAnslut(){
  if(PL.vanner.kod() || R.vAnsluter) return;
  R.vAnsluter = true;
  PL.vanner.reg().then((r) => { if(r) hamtaVanner(); }).catch(() => {}).finally(() => { R.vAnsluter = false; });
}

// testkrokar (Playwright): tryckytor, läget och snabbspolning
window.SPEL = { kn: () => R.kn.map(k => ({ id: k.id, x: k.x, y: k.y, w: k.w, h: k.h })), S: () => S, R: () => R, T: R,
  spola: (sek) => { for(let i = 0; i < sek * 20; i++) uppdatera(0.05); }, fart: (f) => { R.fart = f; }, ge: (m, d) => ge(m, d || 0), oppna, stang, spara,
  kamera: (x, y) => { R.cam.x = x; R.cam.y = y; klampKamera(); }, centrera, bot, guideHoppa, forstaPlats, kanStalla, nyttGolv: () => { OCC = occ(); },
  gymRuta: () => ({ x0: zsx(IX) - 16 * R.zoom, x1: zsx(IX + IC()) + 16 * R.zoom, y0: zsy(IY) - 64 * R.zoom, y1: zsy(IY + IR()) + 16 * R.zoom }),
  zoom: (z) => { if(z == null){ R.zoom = zoomPassa(); S.zoom = null; } else { R.zoom = snapZoom(z); S.zoom = R.zoom; } centrera(); return R.zoom; }, zoomSteg, spawna, personal: personalPa, passLage, startaPass, inkMult, sondag: (v) => { R.sondagTest = !!v; }, handelse: (id) => { R.handTest = id; S.hand = null; if(id) handKoll(); return S.hand; }, handBonus, tips: () => R.tips && { id: R.tips.id, text: R.tips.text, mal: R.tips.mal }, tipsKoll, foreCanvas, malForbi: () => { let i = 0; while(i++ < 50 && malKlart(malNr(S.mal))) S.mal++; return S.mal; }, offline: (sek) => { R.modal = null; offlineRuta(sek); return R.modal; } };
// provspelaren (bara för balanssimuleringen i tools/sim.cjs): gör det billigaste som för målet framåt
function bot(o = {}){
  if(R.modal && ['belon', 'notisfraga', 'offline', 'sak'].includes(R.modal.typ)){ if(R.modal.typ === 'offline') ge(R.modal.mynt); R.modal = null; }
  if(o.tryck){ const f = R.folk.find(f => f.ts === 'ko'); if(f) blippaIn(f); for(const s of S.saker) if(passLage(s) === 'redo') startaPass(s);
    if(handAktiv()){ for(let i = 0; i < 3; i++) handHamta(i); if(S.hand.tagna.every(Boolean) && !S.hand.pris){ handPris(); R.modal = null; } } }   // en aktiv spelare startar passen (s3) och hämtar veckans mål (s5)
  if(o.kedja && kanNyStad() && S.mal >= MAL.length){ nyStad(); R.modal = null; return; }   // gymkedjan (s4): ny stad när arenans fasta mål är klara
  const kop = (id) => { const d = SAKER[id]; if(!d || d.niva > niva()) return false; const pris = id === 'reception' ? 0 : d.dia ? d.dia : prisFor(id, antal(id)); if(d.dia ? S.dia < pris : S.mynt < pris) return false; if(d.max && antal(id) >= d.max) return false;
    const p = forstaPlats(id); if(!p) return false; R.place = { id, x: p.x, y: p.y }; placera(); return !R.place; };
  const m = malNr(S.mal); let salt = false;
  if(!malKlart(m)){
    if(m.typ === 'laga'){ for(const s of S.saker) if(s.trasig && S.mynt >= 40){ S.mynt -= 40; s.trasig = 0; } }
    else if(m.typ === 'har'){ if(!kop(m.id) && SAKER[m.id].niva <= niva() && !forstaPlats(m.id)){ const s = S.saker.filter(s => s.id !== 'reception' && !YTOR.includes(s.id) && s.id !== 'bastu').sort((a, b) => (SAKER[a.id].ink || 0) * a.n - (SAKER[b.id].ink || 0) * b.n)[0]; if(s){ saljSak(s); salt = true; kop(m.id); } } }   // s1: platsen som blev ledig går till målets sak, inte till en ny cykel (provspelaren fastnade annars på spinsalen)
    else if(m.typ === 'anst'){ if(PERSONAL[m.id].niva <= niva()) anstall(m.id); }
    else if(m.typ === 'lokal'){ if(o.dia && S.mynt < (LOKALER[S.lokal + 1] || {}).pris){ const d = vaggDia(); if(d && S.dia >= d) byggUtDia(); else if(S.dia >= 25 && kopMyntpase()) R.toast = null; } byggUt(); R.modal = null; }
    else if(m.typ === 'betyg'){ if(PERSONAL.stad.niva <= niva() && !(S.personal.stad)) anstall('stad'); S.pol.length = 0;
      const dek = Object.keys(SAKER).filter(id => SAKER[id].trivsel && !SAKER[id].dia && SAKER[id].niva <= niva() && !(SAKER[id].max && antal(id) >= SAKER[id].max)).sort((a, b) => prisFor(a, antal(a)) / SAKER[a].trivsel - prisFor(b, antal(b)) / SAKER[b].trivsel);
      for(const id of dek) if(kop(id)) break; }
    else if(m.typ === 'uppg'){ const s = S.saker.filter(s => SAKER[s.id].ink && s.n < m.n && (!m.id || s.id === m.id)).sort((a, b) => uppPris(a.id, a.n) - uppPris(b.id, b.n))[0]; if(s && S.mynt >= uppPris(s.id, s.n)){ S.mynt -= uppPris(s.id, s.n); s.n++; } }
  }
  // överskott: fler stationer, uppgraderingar, städare, PT, kassaskåp
  const reserv = (() => { const nx = LOKALER[S.lokal + 1]; return m.typ === 'lokal' && nx ? nx.pris : 0; })();
  const blockerad = m.typ === 'har' && !malKlart(m) && SAKER[m.id].niva <= niva() && (salt || !forstaPlats(m.id));
  for(let i = 0; i < 3 && !blockerad; i++){
    const fri = S.mynt - reserv - (m.typ === 'har' && !malKlart(m) ? prisFor(m.id, antal(m.id)) : 0);
    const kand = Object.keys(SAKER).filter(id => SAKER[id].ink && !SAKER[id].dia && SAKER[id].niva <= niva() && (!SAKER[id].larare || (S.personal[SAKER[id].larare] || 0) > 0)).map(id => ({ id, pris: prisFor(id, antal(id)), v: SAKER[id].ink * (SAKER[id].platser || [1]).length / SAKER[id].tid / (SAKER[id].w * SAKER[id].h) })).filter(k => k.pris * 2 < fri).sort((a, b) => b.v - a.v);
    const yta = IC() * IR(), upptaget = S.saker.reduce((a, s) => a + SAKER[s.id].w * SAKER[s.id].h, 0);
    if(kand.length && upptaget < yta * 0.45 && kop(kand[0].id)) continue;
    const s = S.saker.filter(s => SAKER[s.id].ink && s.n < 3).sort((a, b) => uppPris(a.id, a.n) - uppPris(b.id, b.n))[0];
    if(s && uppPris(s.id, s.n) * 2 < fri){ S.mynt -= uppPris(s.id, s.n); s.n++; continue; }
    break;
  }
  for(const id of ['rec', 'stad']) if(PERSONAL[id].niva <= niva() && (S.personal[id] || 0) < (id === 'stad' ? 1 : 1) && personalPris(id, S.personal[id] || 0) * 2 < S.mynt - reserv) anstall(id);
  if(S.pol.length && o.tryck){ const p = S.pol.pop(); ge(3); }
  R.place = null; OCC = occ();
}
start();
