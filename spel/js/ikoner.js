import { PAL, Pix, mix, mul, hash, T, cache, KRAM, SKUGGA, KONTUR, GUMMI, BETONG, TEGEL, FOG, STAL, SVART, TURK, ORANGE, GULD, ROST, TRA, GRON, VITT, GLAS, LERA, LILA, ROD, BLA, PAPPER, ROSA, MATTA, LEVF, canv, sudd, del, box, rund, kloss, ror, rorH, stolpe, balk, skiva, viktskiva, matta, golvmatta, dyna, skarm, poly, karta, sk, laggSkugga, vikt, vaxt } from './bas.js';
import { figPix, FW, FH, FAX, FAY, HUD, HAR, OGA } from './figur.js';
// ---------- appikonen (64×64, hela rutan fylld) ----------
// Ritas som 32×32 bildpunkter och dubblas, så att figuren och bakgrunden har samma pixelstorlek.
// En stark medlem (steg 3) lyfter skivstången framför en tegelvägg med gymmets turkosa och orange.
export function appikon(){
  return cache('appikon', () => {
    const B = Pix(32, 32), FOG = 0x5a2a26;
    for(let y = 0; y < 32; y++) for(let x = 0; x < 32; x++){ const r = Math.floor(y / 3), o = (r % 2) * 4, k = hash(Math.floor((x + o) / 7), r, 3);
      B.px(x, y, y % 3 === 2 || (x + o) % 7 === 6 ? FOG : k < 0.25 ? TEGEL[1] : k > 0.8 ? TEGEL[3] : TEGEL[2]); }
    B.ellips(16, 14, 11, 11, FOG); B.ellips(16, 14, 10, 10, 0xfff0c0);
    B.rect(0, 26, 32, 1, ORANGE[2]); B.rect(0, 27, 32, 5, TURK[2]); B.rect(0, 27, 32, 1, TURK[1]); B.rect(0, 31, 32, 1, TURK[3]);
    const F = figPix({ hud: 1, har: 1, frisyr: 0, troja: 0, byxa: 0, linne: 1, flicka: 0, sko: 1 }, 2, 'lyft', 0, false, 0, 0, false);
    for(let y = 0; y <= 28; y++) for(let x = 0; x < FW; x++){ const c = F.get(x, y); if(c >= 0) B.px(x + 1, y + 3, c); }
    const P = Pix(64, 64);
    for(let y = 0; y < 32; y++) for(let x = 0; x < 32; x++) P.rect(x * 2, y * 2, 2, 2, B.get(x, y));
    return canv(P);
  });
}

// ---------- ikoner (16×16) och små effekter ----------
export function ikon(namn){
  return cache('i' + namn, () => {
    const P = Pix(16, 16); const I = IKON[namn] || IKON.stjarna; I(P); P.kontur(); return canv(P);
  });
}
// byst ur figurritaren, så att ikonernas människor är samma som spelets
const LOOK1 = { hud: 0, har: 1, frisyr: 0, troja: 0, byxa: 0, linne: 0, flicka: 0, sko: 1 }, LOOK2 = { hud: 3, har: 2, frisyr: 1, troja: 1, byxa: 0, linne: 0, flicka: 1, sko: 1 };
function byst(P, look, roll, dx, x0 = 8, x1 = 21){
  const B = figPix(look, 1, 'sta', 0, false, roll, 0, true);
  for(let y = 5; y <= 18; y++) for(let x = x0; x <= x1; x++){ const c = B.get(x, y); if(c >= 0) P.px(x - 8 + 1 + dx, y - 4, c); }
}
const stjarna = (P, r) => poly(P, [[8, 1], [10, 6], [15, 6], [11, 9], [13, 15], [8, 11], [3, 15], [5, 9], [1, 6], [6, 6]], (x, y) => x + y < 13 && y < 8 ? r[0] : x > 9 && y > 7 || y > 11 ? r[2] : r[1]);
const pilUpp = (P, r) => { for(let i = 0; i < 6; i++) P.rect(7 - i, 2 + i, 2 + i * 2, 1, i === 0 ? r[0] : r[1]); for(let i = 0; i < 6; i++){ P.px(7 - i, 2 + i, r[0]); P.px(8 + i, 2 + i, r[2]); }
  P.rect(5, 8, 6, 6, r[1]); P.rect(5, 8, 1, 6, r[0]); P.rect(10, 8, 1, 6, r[2]); P.rect(5, 13, 6, 1, r[2]); P.rect(2, 7, 3, 1, r[2]); P.rect(11, 7, 3, 1, r[2]); };
const IKON = {
  mynt(P){ P.ellips(8, 8, 6, 6, GULD[3]); P.ellips(8, 8, 6, 5, GULD[2]); P.ellips(7, 7, 5, 5, GULD[1]); P.px(4, 5, GULD[0]); P.px(5, 4, GULD[0]); P.px(6, 3, GULD[0]); P.px(7, 3, GULD[0]); P.px(3, 7, GULD[0]);
    P.rect(7, 5, 2, 6, GULD[2]); P.rect(6, 5, 1, 1, GULD[2]); P.rect(6, 10, 4, 1, GULD[2]); P.rect(7, 5, 1, 5, GULD[3]); P.px(5, 6, KRAM); },
  diamant(P){ const b = [0xe8f8ff, 0xa8e4f0, 0x6cc4e4, 0x3e9ad0, 0x2a70b0];
    const rad = [[5, 10], [4, 11], [3, 12], [2, 13], [3, 12], [4, 11], [5, 10], [6, 9], [7, 8]];
    rad.forEach(([a, c], j) => { for(let x = a; x <= c; x++){ const t = (x - a) / Math.max(1, c - a); P.px(x, 3 + j, j < 3 ? (t < 0.3 ? b[1] : t < 0.7 ? b[0] : b[2]) : j === 3 ? (t < 0.5 ? b[1] : b[3]) : (t < 0.3 ? b[2] : t < 0.62 ? b[1] : b[4])); } });
    P.px(6, 4, 0xffffff); P.px(5, 5, 0xffffff); P.px(7, 6, b[2]); P.px(8, 6, b[2]); P.px(7, 7, b[3]); P.px(8, 10, b[3]); },
  stjarna(P){ stjarna(P, GULD); P.px(7, 4, KRAM); P.px(6, 7, KRAM); P.px(8, 3, GULD[0]); },
  stjarnaGra(P){ stjarna(P, [0xe8dcc8, 0xccbca4, 0xa89880]); },
  bygg(P){ P.linje(3, 13, 9, 7, TRA[2]); P.linje(4, 14, 10, 8, TRA[3]); P.linje(3, 14, 9, 8, TRA[1]); P.px(2, 14, TRA[1]);
    P.rect(7, 3, 7, 4, STAL[2]); P.rect(7, 3, 7, 1, STAL[0]); P.rect(7, 6, 7, 1, STAL[4]); P.rect(6, 4, 1, 2, STAL[1]); P.rect(13, 2, 2, 2, STAL[2]); P.px(14, 4, STAL[3]); P.px(13, 2, STAL[0]); P.rect(9, 7, 2, 1, STAL[3]); },
  personal(P){ byst(P, LOOK1, 'rec', 0); },
  butik(P){ P.rect(2, 7, 12, 8, VITT[1]); P.rect(2, 7, 1, 8, KRAM); P.rect(13, 7, 1, 8, VITT[2]); P.rect(2, 14, 12, 1, VITT[3]);
    for(let i = 0; i < 7; i++){ const c = i % 2 ? [KRAM, VITT[1], VITT[2]] : [ORANGE[0], ORANGE[2], ORANGE[3]]; P.rect(1 + i * 2, 2, 2, 5, c[1]); P.rect(1 + i * 2, 2, 2, 1, c[0]); P.rect(1 + i * 2, 6, 2, 1, c[2]); }
    P.rect(4, 9, 3, 6, TURK[2]); P.rect(4, 9, 1, 6, TURK[1]); P.px(6, 12, GULD[1]); P.rect(9, 9, 4, 3, GLAS[1]); P.rect(9, 9, 4, 1, GLAS[0]); P.rect(8, 12, 6, 1, TRA[2]); },
  gava(P){ box(P, 3, 7, 10, 8, [PAL.rod[0], PAL.rod[1], PAL.rod[3]]); box(P, 2, 5, 12, 3, [PAL.rod[0], PAL.rod[1], PAL.rod[2]]); P.rect(7, 5, 2, 10, GULD[1]); P.rect(7, 5, 1, 10, GULD[0]);
    P.rect(4, 2, 3, 3, GULD[1]); P.rect(9, 2, 3, 3, GULD[1]); P.px(4, 2, GULD[0]); P.px(9, 2, GULD[0]); P.px(5, 3, GULD[3]); P.px(10, 3, GULD[3]); P.rect(7, 3, 2, 2, GULD[2]); },
  meny(P){ for(let i = 0; i < 3; i++){ P.rect(2, 3 + i * 4, 12, 3, TRA[2]); P.rect(2, 3 + i * 4, 12, 1, TRA[1]); P.rect(2, 5 + i * 4, 12, 1, TRA[4]); } },
  hantel(P){ balk(P, 4, 7, 8, 2, [STAL[0], STAL[2]]); for(const [x, r] of [[1, [TURK[0], TURK[1], TURK[3]]], [12, [TURK[1], TURK[2], TURK[3]]]]){ vikt(P, x, 3, 3, 10, r); } vikt(P, 4, 5, 2, 6, [SVART[0], SVART[1], SVART[3]]); vikt(P, 10, 5, 2, 6, [SVART[0], SVART[1], SVART[3]]); P.px(2, 4, KRAM); },
  lopband(P){ P.rect(1, 11, 13, 3, SVART[1]); P.rect(1, 11, 13, 1, SVART[0]); P.rect(1, 13, 13, 1, SVART[3]); P.rect(2, 14, 2, 1, STAL[4]); P.rect(11, 14, 2, 1, STAL[4]); for(let i = 0; i < 4; i++) P.px(3 + i * 3, 12, STAL[3]);
    P.linje(11, 10, 12, 4, STAL[2]); P.linje(12, 10, 13, 4, STAL[3]); box(P, 9, 2, 6, 3, [SVART[0], SVART[1], SVART[3]]); P.rect(10, 3, 3, 1, 0x86c04a); P.px(13, 3, ORANGE[1]); P.rect(7, 7, 5, 1, ORANGE[2]); P.px(7, 7, ORANGE[0]); },
  hjarta(P){ const r = PAL.rod; for(const [y, a, b] of [[3, 3, 5], [4, 2, 6], [5, 2, 13], [6, 2, 13], [7, 2, 13], [8, 3, 12], [9, 4, 11], [10, 5, 10], [11, 6, 9], [12, 7, 8]]) P.rect(a, y, b - a + 1, 1, r[1]);
    P.rect(10, 3, 3, 1, r[1]); P.rect(9, 4, 5, 1, r[1]); P.px(7, 5, -1); sudd(P, 7, 5); sudd(P, 8, 5); P.rect(7, 5, 2, 1, r[1]); sudd(P, 7, 4); sudd(P, 8, 4);
    P.px(3, 4, r[0]); P.px(4, 4, r[0]); P.px(3, 5, r[0]); P.px(4, 5, KRAM); for(const [x, y] of [[13, 6], [13, 7], [12, 8], [11, 9], [10, 10], [9, 11], [8, 12], [12, 7], [11, 8], [10, 9]]) P.px(x, y, r[2]); },
  svett(P){ const b = [0xd8f4f8, 0xa8e4f0, 0x6cc4e4, 0x3e9ad0]; for(const [y, a, c] of [[2, 7, 8], [3, 7, 8], [4, 6, 9], [5, 6, 9], [6, 5, 10], [7, 4, 11], [8, 4, 11], [9, 3, 12], [10, 3, 12], [11, 3, 12], [12, 4, 11], [13, 5, 10]]) P.rect(a, y, c - a + 1, 1, b[2]);
    P.rect(5, 8, 2, 3, b[0]); P.px(6, 6, b[1]); P.px(5, 11, b[1]); for(const [x, y] of [[11, 9], [12, 10], [11, 11], [10, 12], [9, 13], [8, 13], [11, 12], [12, 11]]) P.px(x, y, b[3]); },
  smuts(P){ P.ellips(8, 10, 6, 3, 0x6cc4e4); P.ellips(7, 9, 4, 2, 0xa8e4f0); P.px(5, 8, KRAM); P.px(6, 8, KRAM); P.px(12, 11, 0x3e9ad0); P.px(11, 12, 0x3e9ad0); P.px(13, 5, 0x6cc4e4); P.px(12, 3, 0xa8e4f0); },
  las(P){ P.rect(5, 2, 6, 1, STAL[1]); P.rect(4, 3, 2, 5, STAL[1]); P.rect(10, 3, 2, 5, STAL[3]); P.px(4, 3, STAL[0]); P.px(11, 3, STAL[4]);
    box(P, 3, 7, 10, 8, [GULD[0], GULD[1], GULD[3]]); P.rect(4, 8, 8, 1, GULD[0]); P.rect(7, 10, 2, 2, SVART[2]); P.rect(7, 12, 2, 1, SVART[1]); P.px(4, 9, KRAM); },
  pil(P){ pilUpp(P, [ORANGE[0], ORANGE[1], ORANGE[3]]); },
  bock(P){ const g = GRON; for(let i = 0; i < 4; i++){ P.rect(2 + i, 7 + i, 1, 3, g[2]); P.px(2 + i, 7 + i, g[1]); P.px(2 + i, 10 + i, g[4]); } for(let i = 0; i < 8; i++){ P.rect(6 + i, 10 - i, 1, 3, g[2]); P.px(6 + i, 10 - i, g[1]); P.px(6 + i, 13 - i, g[4]); } P.px(13, 3, g[0]); },
  kryss(P){ const r = PAL.rod; for(let i = 0; i < 10; i++){ P.rect(3 + i, 3 + i, 2, 2, r[1]); P.rect(12 - i, 3 + i, 2, 2, r[1]); } for(let i = 0; i < 10; i++){ P.px(3 + i, 3 + i, r[0]); P.px(4 + i, 4 + i, r[2]); } for(let i = 0; i < 4; i++){ P.px(13 - i, 3 + i, r[0]); P.px(13 - i, 4 + i, r[2]); P.px(7 - i, 9 + i, r[0]); P.px(7 - i, 10 + i, r[2]); } },
  kompis(P){ byst(P, LOOK2, 0, 4, 9, 20); byst(P, LOOK1, 0, -4, 9, 20); },
  album(P){ box(P, 2, 2, 12, 13, [TRA[1], TRA[2], TRA[4]]); P.rect(4, 4, 8, 7, GLAS[1]); P.rect(4, 4, 8, 2, GLAS[0]); P.rect(4, 9, 8, 2, GRON[2]); P.rect(6, 6, 3, 3, HUD[0][1]); P.rect(6, 5, 3, 1, HAR[1][1]); P.rect(5, 9, 5, 2, TURK[2]); P.rect(5, 12, 6, 1, PAL.papper[1]); P.px(12, 2, GULD[1]); P.px(2, 2, GULD[1]); },
  blixt(P){ poly(P, [[10, 1], [4, 9], [8, 9], [5, 15], [13, 6], [9, 6], [12, 1]], (x, y) => x + y < 13 ? GULD[0] : x + y > 17 ? GULD[2] : GULD[1]); P.px(9, 3, KRAM); },
  klocka(P){ P.ellips(8, 8, 6, 6, TRA[3]); P.ellips(8, 8, 6, 5, TRA[2]); P.ellips(8, 8, 4, 4, PAL.papper[0]); P.px(5, 4, TRA[0]); P.px(4, 5, TRA[0]); P.px(3, 7, TRA[0]); P.rect(8, 5, 1, 4, SVART[2]); P.rect(8, 8, 3, 1, PAL.rod[2]); P.px(8, 4, SVART[0]); P.px(12, 8, SVART[0]); P.px(4, 8, SVART[0]); P.px(8, 12, SVART[0]); },
  musik(P){ const c = [PAL.lila[0], PAL.lila[1], PAL.lila[3]]; P.rect(5, 2, 8, 3, c[1]); P.rect(5, 2, 8, 1, c[0]); P.rect(5, 4, 8, 1, c[2]); P.rect(5, 4, 2, 8, c[1]); P.rect(11, 4, 2, 7, c[1]); P.rect(6, 5, 1, 7, c[2]); P.rect(12, 5, 1, 6, c[2]);
    P.ellips(4, 12, 2, 2, c[1]); P.ellips(10, 11, 2, 2, c[1]); P.px(3, 11, c[0]); P.px(9, 10, c[0]); P.px(5, 13, c[2]); P.px(11, 12, c[2]); P.px(4, 14, c[2]); P.px(10, 13, c[2]); },
  ljud(P){ box(P, 2, 6, 3, 5, [STAL[1], STAL[2], STAL[4]]); poly(P, [[5, 6], [9, 2], [9, 15], [5, 11]], (x, y) => x < 7 ? STAL[2] : y < 5 ? STAL[1] : y > 11 ? STAL[4] : STAL[3]); P.px(8, 3, STAL[0]);
    P.rect(11, 6, 1, 5, TURK[2]); P.px(11, 6, TURK[1]); P.rect(13, 4, 1, 9, TURK[2]); P.px(12, 3, TURK[1]); P.px(12, 13, TURK[3]); P.px(13, 4, TURK[1]); },
  notis(P){ for(const [y, a, b] of [[3, 7, 8], [4, 6, 9], [5, 5, 10], [6, 5, 10], [7, 4, 11], [8, 4, 11], [9, 4, 11], [10, 3, 12], [11, 2, 13]]) P.rect(a, y, b - a + 1, 1, GULD[1]);
    P.rect(7, 1, 2, 2, GULD[2]); P.rect(5, 5, 1, 5, GULD[0]); P.px(6, 4, GULD[0]); P.rect(10, 5, 1, 6, GULD[2]); P.rect(2, 12, 12, 1, GULD[3]); P.rect(3, 11, 2, 1, GULD[0]); P.rect(7, 13, 2, 2, GULD[2]); P.px(7, 13, GULD[0]); P.px(13, 2, PAL.rod[1]); P.px(14, 3, PAL.rod[1]); P.px(13, 3, PAL.rod[0]); P.px(14, 2, PAL.rod[1]); },
  sprak(P){ const b = PAL.vatten; P.ellips(8, 8, 6, 6, b[3]); P.ellips(8, 8, 6, 5, b[2]); P.ellips(7, 7, 5, 5, b[1]); P.rect(4, 4, 4, 3, GRON[1]); P.rect(5, 7, 2, 2, GRON[2]); P.rect(9, 8, 4, 3, GRON[2]); P.rect(10, 11, 2, 1, GRON[3]); P.rect(10, 4, 2, 2, GRON[1]); P.px(4, 4, GRON[0]); P.px(5, 3, b[0]); P.px(3, 6, b[0]); },
  fler(P){ for(let i = 0; i < 4; i++){ const x = 2 + (i % 2) * 7, y = 2 + Math.floor(i / 2) * 7, c = [TURK, ORANGE, PAL.lila, PAL.gul][i]; box(P, x, y, 5, 5, [c[0], c[1], c[3]]); P.px(x + 1, y + 1, KRAM); } },
  betyg(P){ IKON.stjarna(P); },
  guide(P){ box(P, 3, 1, 10, 14, [PAL.papper[0], PAL.papper[1], PAL.papper[3]]); P.rect(4, 2, 8, 12, PAL.papper[0]); P.rect(5, 4, 6, 1, PAL.papper[4]); P.rect(5, 6, 6, 1, PAL.papper[3]); P.rect(5, 8, 4, 1, PAL.papper[3]); P.rect(5, 11, 3, 2, TURK[2]); P.px(5, 11, TURK[1]); P.rect(10, 1, 2, 5, ORANGE[2]); P.px(10, 1, ORANGE[0]); P.px(10, 6, ORANGE[3]); },
  aterstall(P){ const c = [TURK[0], TURK[1], TURK[3]]; P.ellips(8, 9, 5, 5, c[1]); P.ellips(8, 9, 3, 3, c[1]); for(let y = 6; y <= 12; y++) for(let x = 5; x <= 11; x++) if((x - 8) * (x - 8) + (y - 9) * (y - 9) <= 6) sudd(P, x, y);
    for(let y = 3; y <= 8; y++) for(let x = 8; x <= 14; x++) sudd(P, x, y); P.rect(8, 4, 3, 2, c[1]); poly(P, [[10, 1], [14, 5], [10, 8]], () => c[1]); P.px(10, 2, c[0]); P.px(4, 7, c[0]); P.px(3, 9, c[0]); P.px(5, 5, c[0]); P.px(12, 12, c[2]); P.px(11, 13, c[2]); P.px(13, 10, c[2]); },
  info(P){ const b = PAL.bla; P.ellips(8, 8, 6, 6, b[3]); P.ellips(8, 8, 6, 5, b[2]); P.ellips(7, 7, 5, 5, b[1]); P.rect(7, 7, 2, 5, KRAM); P.rect(7, 4, 2, 2, KRAM); P.rect(6, 7, 1, 1, KRAM); P.rect(6, 11, 4, 1, KRAM); P.px(4, 5, b[0]); P.px(5, 4, b[0]); },
  kassa(P){ box(P, 2, 8, 12, 7, [STAL[0], STAL[1], STAL[3]]); P.rect(2, 12, 12, 1, STAL[3]); P.rect(6, 13, 4, 1, GULD[1]); box(P, 4, 3, 8, 5, [SVART[0], SVART[1], SVART[3]]); P.rect(5, 4, 6, 3, 0x86c04a); P.rect(5, 4, 6, 1, 0xc8e090); P.px(9, 5, SVART[2]); P.px(7, 5, SVART[2]);
    for(let i = 0; i < 4; i++) P.px(4 + i * 2, 10, i === 3 ? ORANGE[2] : KRAM); P.rect(12, 1, 2, 3, PAL.papper[0]); P.px(12, 4, PAL.papper[2]); },
  flytta(P){ const c = [TURK[0], TURK[1], TURK[3]]; P.rect(7, 3, 2, 10, c[1]); P.rect(3, 7, 10, 2, c[1]); for(let i = 0; i < 3; i++){ P.rect(7 - i, 1 + i, 2 + i * 2, 1, c[1]); P.rect(7 - i, 14 - i, 2 + i * 2, 1, c[1]); P.rect(1 + i, 7 - i, 1, 2 + i * 2, c[1]); P.rect(14 - i, 7 - i, 1, 2 + i * 2, c[1]); }
    P.px(7, 1, c[0]); P.px(6, 2, c[0]); P.px(1, 7, c[0]); P.px(2, 6, c[0]); P.rect(7, 4, 1, 3, c[0]); P.px(8, 14, c[2]); P.px(14, 8, c[2]); P.px(9, 13, c[2]); P.px(13, 9, c[2]); },
  salj(P){ P.ellips(6, 9, 5, 5, GULD[3]); P.ellips(6, 9, 5, 4, GULD[2]); P.ellips(5, 8, 4, 4, GULD[1]); P.px(3, 6, GULD[0]); P.px(4, 5, GULD[0]); P.rect(5, 7, 2, 4, GULD[3]);
    box(P, 9, 2, 6, 6, [PAL.rod[0], PAL.rod[1], PAL.rod[3]]); P.px(10, 3, KRAM); P.rect(11, 5, 3, 1, KRAM); P.px(9, 8, PAL.rod[2]); },
  upp(P){ pilUpp(P, [GRON[0], GRON[2], GRON[4]]); },
  // zoomknapparna (u8): gräddvit plus och minus med skugga nertill
  plus(P){ P.rect(6, 2, 4, 12, 0xf2e0b8); P.rect(2, 6, 12, 4, 0xf2e0b8); P.rect(6, 2, 4, 1, KRAM); P.rect(2, 6, 4, 1, KRAM); P.rect(10, 6, 4, 1, KRAM); P.rect(6, 13, 4, 1, 0xc8a468); P.rect(2, 9, 4, 1, 0xc8a468); P.rect(10, 9, 4, 1, 0xc8a468); },
  minus(P){ P.rect(2, 6, 12, 4, 0xf2e0b8); P.rect(2, 6, 12, 1, KRAM); P.rect(2, 9, 12, 1, 0xc8a468); },
  yoga(P){ matta(P, 1, 12, 14, 3, [PAL.lila[0], PAL.lila[1], PAL.lila[2]]); const s = HUD[0];
    P.rect(6, 2, 4, 4, s[1]); P.rect(6, 2, 4, 1, HAR[3][1]); P.px(6, 3, HAR[3][1]); P.px(9, 3, HAR[3][1]); P.px(7, 1, HAR[3][1]); P.px(8, 1, HAR[3][1]);
    P.rect(6, 6, 4, 4, TURK[2]); P.rect(6, 6, 1, 4, TURK[1]); P.rect(9, 6, 1, 4, TURK[3]); P.linje(5, 7, 3, 9, s[1]); P.linje(10, 7, 12, 9, s[2]); P.rect(3, 10, 10, 2, PAL.lila[2]); P.rect(3, 10, 4, 1, PAL.lila[1]); P.px(2, 10, s[1]); P.px(13, 10, s[2]); P.px(7, 4, OGA); P.px(9, 4, OGA); },
  bastu(P){ box(P, 3, 7, 10, 8, [TRA[0], TRA[1], TRA[3]]); P.rect(3, 9, 10, 1, STAL[3]); P.rect(3, 12, 10, 1, STAL[3]); P.rect(4, 7, 8, 1, GLAS[2]); P.rect(5, 10, 1, 2, TRA[2]); P.rect(9, 10, 1, 2, TRA[2]); P.rect(9, 13, 1, 1, TRA[2]);
    for(const [x, y] of [[5, 5], [5, 4], [6, 3], [6, 2], [5, 1], [9, 5], [10, 4], [10, 3], [9, 2], [9, 1]]) P.px(x, y, KRAM); P.px(13, 6, TRA[2]); P.px(14, 5, TRA[2]); P.px(14, 4, TRA[1]); },
  tshirt(P){ const c = TURK; P.rect(4, 3, 8, 12, c[1]); P.rect(1, 3, 3, 4, c[1]); P.rect(12, 3, 3, 4, c[2]); P.rect(1, 3, 1, 4, c[0]); P.rect(4, 3, 1, 12, c[0]); P.rect(1, 3, 5, 1, c[0]); P.rect(11, 4, 1, 11, c[2]); P.rect(4, 14, 8, 1, c[3]); P.rect(14, 4, 1, 3, c[3]);
    P.rect(6, 3, 4, 1, c[3]); P.rect(7, 4, 2, 1, c[3]); P.rect(6, 7, 4, 2, KRAM); P.rect(5, 7, 1, 2, VITT[1]); P.rect(10, 7, 1, 2, VITT[1]); P.rect(4, 11, 8, 1, ORANGE[2]); },
  snack(P){ box(P, 4, 3, 8, 10, [ORANGE[0], ORANGE[2], ORANGE[3]]); P.rect(4, 1, 8, 2, ORANGE[1]); P.rect(4, 13, 8, 2, ORANGE[2]); for(let i = 0; i < 4; i++){ P.px(4 + i * 2, 1, ORANGE[3]); P.px(5 + i * 2, 14, ORANGE[3]); }
    P.rect(5, 6, 6, 4, KRAM); P.rect(6, 7, 4, 1, TRA[3]); P.rect(6, 8, 3, 1, TRA[2]); P.px(5, 4, KRAM); P.rect(5, 11, 6, 1, GULD[1]); },
  proteinburk(P){ box(P, 3, 5, 10, 10, [SVART[0], SVART[1], SVART[3]]); box(P, 4, 2, 8, 3, [TURK[0], TURK[2], TURK[3]]); P.rect(3, 7, 10, 5, TURK[1]); P.rect(3, 7, 1, 5, TURK[0]); P.rect(12, 7, 1, 5, TURK[3]);
    P.rect(5, 9, 6, 1, KRAM); P.rect(5, 8, 1, 3, KRAM); P.rect(10, 8, 1, 3, KRAM); P.px(4, 6, SVART[0]); P.rect(5, 13, 6, 1, GULD[1]); },
  pt(P){ byst(P, LOOK2, 'pt', 0); },
  vip(P){ poly(P, [[2, 4], [5, 8], [8, 2], [11, 8], [14, 4], [13, 13], [3, 13]], (x, y) => x + y < 12 ? GULD[0] : x > 10 || y > 11 ? GULD[2] : GULD[1]); P.rect(3, 12, 11, 2, GULD[2]); P.rect(3, 12, 11, 1, GULD[1]); P.rect(3, 14, 11, 1, GULD[3]);
    P.rect(7, 9, 2, 2, PAL.rod[1]); P.px(7, 9, PAL.rod[0]); P.px(4, 10, TURK[1]); P.px(12, 10, TURK[1]); P.px(8, 3, KRAM); P.px(2, 4, KRAM); P.px(14, 3, GULD[0]); },
  startpaket(P){ box(P, 2, 6, 12, 9, [ORANGE[0], ORANGE[2], ORANGE[3]]); P.rect(2, 6, 12, 2, ORANGE[1]); P.rect(2, 6, 12, 1, ORANGE[0]); P.rect(7, 6, 2, 9, KRAM); P.rect(8, 6, 1, 9, VITT[2]);
    P.ram(5, 2, 6, 5, TRA[3]); P.rect(5, 2, 6, 1, TRA[2]); P.rect(3, 10, 3, 3, GULD[1]); P.px(3, 10, GULD[0]); P.px(5, 12, GULD[3]); P.rect(10, 10, 3, 3, TURK[1]); P.px(10, 10, TURK[0]); P.px(12, 12, TURK[3]); },
};
export function ikonStor(namn, skala){ return ikon(namn); }
// Pratbubblans motiv ritas för sig i bubblans egna 10×9 bildpunkter – aldrig en förminskad ikon (inga blandade pixelstorlekar)
const MINI = {
  hantel(P, x, y){ vikt(P, x, y + 1, 3, 7, [TURK[1], TURK[2], TURK[3]]); vikt(P, x + 7, y + 1, 3, 7, [TURK[1], TURK[2], TURK[3]]); P.rect(x + 3, y + 4, 4, 1, STAL[2]); P.rect(x + 3, y + 5, 4, 1, STAL[4]); },
  lopband(P, x, y){ P.rect(x, y + 6, 9, 2, SVART[1]); P.rect(x, y + 6, 9, 1, SVART[0]); P.rect(x + 1, y + 8, 1, 1, STAL[4]); P.rect(x + 7, y + 8, 1, 1, STAL[4]); P.rect(x + 7, y + 2, 1, 4, STAL[3]); P.rect(x + 5, y, 5, 2, SVART[2]); P.px(x + 6, y, 0x86c04a); P.px(x + 7, y, 0x86c04a); P.rect(x + 2, y + 4, 3, 1, ORANGE[2]); },
  hjarta(P, x, y){ const r = PAL.rod; for(const [j, a, b] of [[1, 1, 3], [1, 6, 8], [2, 0, 9], [3, 0, 9], [4, 0, 9], [5, 1, 8], [6, 2, 7], [7, 3, 6], [8, 4, 5]]) P.rect(x + a, y + j, b - a + 1, 1, r[1]); P.px(x + 1, y + 2, r[0]); P.px(x + 2, y + 2, KRAM); P.px(x + 9, y + 4, r[2]); P.px(x + 8, y + 5, r[2]); P.px(x + 7, y + 6, r[2]); P.px(x + 6, y + 7, r[2]); P.px(x + 5, y + 8, r[2]); },
  upp(P, x, y){ const g = GRON; for(let i = 0; i < 5; i++) P.rect(x + 4 - i, y + i, 2 + i * 2, 1, g[2]); P.rect(x + 3, y + 5, 4, 4, g[2]); P.rect(x + 3, y + 5, 1, 4, g[1]); P.px(x + 4, y, g[1]); P.px(x + 3, y + 1, g[1]); P.px(x + 2, y + 2, g[1]); P.px(x + 1, y + 3, g[1]); P.rect(x + 6, y + 5, 1, 4, g[4]); },
  yoga(P, x, y){ P.rect(x, y + 7, 10, 2, PAL.lila[1]); P.rect(x, y + 7, 10, 1, PAL.lila[0]); P.rect(x + 4, y, 2, 2, HUD[0][1]); P.rect(x + 4, y + 2, 2, 3, TURK[2]); P.px(x + 3, y + 3, HUD[0][1]); P.px(x + 2, y + 4, HUD[0][1]); P.px(x + 6, y + 3, HUD[0][2]); P.px(x + 7, y + 4, HUD[0][2]); P.rect(x + 2, y + 5, 6, 2, PAL.lila[2]); },
  blixt(P, x, y){ for(const [j, a, b] of [[0, 5, 7], [1, 4, 6], [2, 3, 5], [3, 2, 7], [4, 4, 7], [5, 4, 6], [6, 3, 5], [7, 3, 4], [8, 2, 3]]) P.rect(x + a, y + j, b - a + 1, 1, j < 4 ? GULD[1] : GULD[2]); P.px(x + 5, y, GULD[0]); P.px(x + 4, y + 1, GULD[0]); },
  kryss(P, x, y){ const r = PAL.rod; for(let i = 0; i < 8; i++){ P.rect(x + 1 + i, y + i, 2, 2, r[1]); P.rect(x + 8 - i, y + i, 2, 2, r[1]); } for(let i = 0; i < 8; i++) P.px(x + 2 + i, y + 1 + i, r[2]); P.px(x + 1, y, r[0]); P.px(x + 8, y, r[0]); },
  kassa(P, x, y){ P.rect(x, y + 4, 10, 5, STAL[1]); P.rect(x, y + 4, 10, 1, STAL[0]); P.rect(x, y + 8, 10, 1, STAL[3]); P.rect(x + 2, y, 6, 4, SVART[1]); P.rect(x + 3, y + 1, 4, 2, 0x86c04a); P.rect(x + 3, y + 6, 4, 1, GULD[1]); },
  stjarna(P, x, y){ for(const [j, a, b] of [[0, 4, 5], [1, 4, 5], [2, 3, 6], [3, 0, 9], [4, 1, 8], [5, 2, 7], [6, 2, 7], [7, 1, 3], [7, 6, 8], [8, 1, 2], [8, 7, 8]]) P.rect(x + a, y + j, b - a + 1, 1, j < 4 ? GULD[1] : GULD[2]); P.px(x + 4, y + 1, GULD[0]); P.px(x + 3, y + 3, GULD[0]); },
  svett(P, x, y){ for(const [j, a, b] of [[0, 4, 5], [1, 4, 5], [2, 3, 6], [3, 3, 6], [4, 2, 7], [5, 2, 7], [6, 2, 7], [7, 3, 6]]) P.rect(x + a, y + j, b - a + 1, 1, 0x6cc4e4); P.px(x + 3, y + 5, 0xd8f4f8); P.px(x + 6, y + 6, 0x3e9ad0); },
};
// Pratbubbla med ett motiv (medlemmens önskan) 14×15
export function bubbla(ikonNamn){
  return cache('b' + ikonNamn, () => { const P = Pix(14, 15);
    P.rect(2, 1, 10, 11, KRAM); P.rect(1, 2, 12, 9, KRAM); P.rect(2, 11, 10, 1, VITT[1]); P.rect(12, 3, 1, 8, VITT[1]); P.rect(5, 12, 3, 1, KRAM); P.px(6, 13, KRAM); P.px(7, 12, VITT[1]);
    (MINI[ikonNamn] || MINI.stjarna)(P, 2, 2); P.kontur(); return canv(P); });
}
// Stjärnmedlemmens märke (s2): en liten guldstjärna 11×11 med glimt och sel-out, över huvudet och på guldkorten
export function stjMarke(){
  return cache('stjm', () => { const P = Pix(13, 13), r = GULD;
    for(const [j, a, b] of [[0, 5, 5], [1, 5, 5], [2, 4, 6], [3, 4, 6], [4, 0, 10], [5, 1, 9], [6, 2, 8], [7, 2, 8], [8, 1, 9], [9, 1, 3], [9, 7, 9], [10, 0, 1], [10, 9, 10]])
      for(let x = a; x <= b; x++) P.px(x + 1, j + 1, x + j < 9 ? r[0] : x > 6 && j > 5 || j > 8 ? r[2] : r[1]);
    P.px(5, 4, KRAM); P.px(4, 6, KRAM); P.kontur(); return canv(P); });
}
// Veckans händelse (s5): pokalen (guld på träsockel), en vimpel i girlangen och hyllan med pokalerna på bakväggen
function pokal(P, x, y){   // 12×14 med början i (x, y)
  const r = GULD;
  P.rect(x, y + 1, 3, 1, r[2]); P.rect(x, y + 1, 1, 4, r[2]); P.rect(x, y + 4, 3, 1, r[2]);           // vänster öra
  P.rect(x + 9, y + 1, 3, 1, r[2]); P.rect(x + 11, y + 1, 1, 4, r[3]); P.rect(x + 9, y + 4, 3, 1, r[3]);  // höger öra
  for(const [j, a, b] of [[0, 2, 9], [1, 2, 9], [2, 2, 9], [3, 2, 9], [4, 3, 8], [5, 3, 8], [6, 4, 7]]) for(let i = a; i <= b; i++) P.px(x + i, y + j, i < 4 || j === 0 ? r[0] : i > 7 || j > 4 ? r[2] : r[1]);
  P.rect(x + 5, y + 7, 2, 2, r[2]); P.px(x + 5, y + 7, r[1]);
  P.rect(x + 3, y + 9, 6, 1, r[1]); P.rect(x + 3, y + 9, 1, 1, r[0]);
  box(P, x + 2, y + 10, 8, 4, [TRA[1], TRA[2], TRA[3]]); P.rect(x + 4, y + 11, 4, 1, GULD[1]);
  P.px(x + 3, y + 1, KRAM); P.px(x + 3, y + 2, KRAM);
}
IKON.pokal = (P) => pokal(P, 2, 1);
const VIMPEL = { gul: GULD, rod: PAL.rod, turk: TURK, orange: ORANGE };
export function vimpel(farg){
  return cache('vimp' + farg, () => { const P = Pix(10, 11), r = VIMPEL[farg] || GULD;
    P.rect(0, 0, 10, 1, TRA[2]);
    for(let j = 0; j < 9; j++){ const a = 1 + Math.floor(j / 2), b = 8 - Math.floor(j / 2); for(let i = a; i <= b; i++) P.px(i, j + 1, i === a || j === 0 ? r[0] : i === b ? r[2] : r[1]); }
    P.px(4, 3, KRAM); P.kontur(); return canv(P); });
}
export function pokalHylla(n){
  return cache('pokh' + n, () => { const w = 5 + n * 13, P = Pix(w, 20);
    for(let k = 0; k < n; k++) pokal(P, 3 + k * 13, 1);
    P.rect(0, 15, w, 2, TRA[1]); P.rect(0, 15, w, 1, TRA[0]); P.rect(0, 17, w, 1, TRA[3]);
    P.rect(2, 18, 2, 2, TRA[3]); P.rect(w - 4, 18, 2, 2, TRA[3]);
    P.kontur(); return canv(P); });
}
// Pussel: vattenpöl (smuts) 16×10
export function pol(){ return cache('pol', () => { const P = Pix(16, 10); P.ellips(8, 5, 6, 3, 0x6cc4e4, 0.85); P.ellips(8, 5, 5, 2, 0x8cd4ec, 0.9); P.rect(4, 4, 3, 1, 0xd8f4f8); P.px(5, 3, 0xd8f4f8); P.px(11, 6, 0xd8f4f8); P.px(13, 2, 0x6cc4e4, 0.85); return canv(P); }); }
export function stjarnPuff(){ return ikon('stjarna'); }
