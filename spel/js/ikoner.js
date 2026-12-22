import { PAL, Pix, mix, mul, hash, T, cache, KRAM, SKUGGA, KONTUR, GUMMI, BETONG, TEGEL, FOG, STAL, SVART, TURK, ORANGE, GULD, ROST, TRA, GRON, VITT, GLAS, LERA, LILA, ROD, BLA, PAPPER, ROSA, MATTA, LEVF, canv, sudd, del, box, rund, kloss, ror, rorH, stolpe, balk, skiva, viktskiva, matta, golvmatta, dyna, skarm, poly, karta, sk, laggSkugga, vikt, vaxt } from './bas.js';
import { figPix, FW, FH, FAX, FAY, HUD, HAR, OGA } from './figur.js';
// ---------- appikonen (64×64, hela rutan fylld) ----------
// Ett porträtt ritat direkt i 64×64: en stark medlem med pannband och skivstång över axlarna, framför ett strålande ljus.
export function appikon(){
  return cache('appikon', () => {
    const P = Pix(64, 64), h = [0xffe4cc, 0xf8c8a0, 0xe0a07c, 0xb87058], hr = [0xc07c44, 0x8c5430, 0x643820, 0x442418], cx = 31.5, cy = 26;
    // ljusstrålar i turkost och ett varmt sken bakom huvudet
    for(let y = 0; y < 64; y++) for(let x = 0; x < 64; x++){ const d = Math.hypot(x - cx, y - cy), st = Math.floor((Math.atan2(y - cy, x - cx) / Math.PI + 1) * 8 + 0.5) % 2;
      P.px(x, y, d < 21 ? 0xfff4b0 : d < 24 ? 0xf8d450 : d < 25.5 ? 0xdca434 : st ? (d < 36 ? 0x62d0be : 0x4cbcae) : d < 36 ? 0x3fa7a0 : 0x32908e); }
    // stången och skivorna
    del(P, (Q) => { rorH(Q, 0, 45, 64, 4, STAL); for(let i = 0; i < 64; i += 3) Q.px(i, 46, STAL[0]); });
    const skivor = (x, w, y, hh, r) => del(P, (Q) => { rund(Q, x, y, w, hh, r); Q.rect(x + 1, y + 1, w - 2, 1, r[0]); Q.rect(x + 1, y + 2, 2, hh - 5, r[0]); Q.rect(x + 1, y + 3, 1, 6, KRAM); Q.rect(x + w - 3, y + 2, 2, hh - 4, r[2]); Q.rect(x + w - 1, y + 2, 1, hh - 4, r[3]); Q.rect(x + 1, y + hh - 2, w - 2, 1, r[3]); });
    skivor(9, 5, 36, 22, GULD); skivor(50, 5, 36, 22, GULD); skivor(1, 8, 31, 32, ORANGE); skivor(55, 8, 31, 32, ORANGE);
    // axlar, armar och linne
    del(P, (Q) => { for(const [y, a, b] of [[48, 20, 43], [49, 17, 46], [50, 15, 48], [51, 14, 49], [52, 13, 50], [53, 13, 50], [54, 12, 51], [55, 12, 51], [56, 12, 51], [57, 12, 51], [58, 12, 51], [59, 13, 50], [60, 13, 50], [61, 14, 49], [62, 14, 49], [63, 15, 48]]) for(let x = a; x <= b; x++) Q.px(x, y, x < a + 3 || y < 50 ? h[0] : x > b - 3 ? h[3] : x > b - 7 ? h[2] : h[1]);
      for(let y = 53; y < 64; y++){ Q.px(20, y, h[2]); Q.px(43, y, h[3]); } });
    del(P, (Q) => { for(let y = 50; y < 64; y++){ const a = y < 54 ? 23 - (y > 51 ? 1 : 0) : 21, b = 63 - a; for(let x = a; x <= b; x++){ if(y < 56 && Math.hypot(x - 31.5, (y - 49) * 1.1) < 7.5) continue; Q.px(x, y, x < a + 2 ? TURK[0] : x > b - 4 ? TURK[2] : TURK[1]); } }
      for(let x = 24; x < 40; x++) Q.px(x, 60 + (Math.abs(x - 31.5) > 5 ? -1 : 0), TURK[2]); Q.rect(31, 58, 2, 6, TURK[2]); }, 0.6);
    // halsen och händerna runt stången
    del(P, (Q) => { Q.rect(27, 41, 10, 10, h[2]); Q.rect(27, 46, 8, 5, h[1]); Q.rect(27, 41, 10, 4, h[3]); });
    for(const hx of [15, 41]) del(P, (Q) => { rund(Q, hx, 42, 8, 9, h); for(let i = 0; i < 3; i++) Q.rect(hx + 1, 44 + i * 2, 7, 1, h[2]); Q.rect(hx + 1, 43, 5, 1, h[0]); });
    // huvudet: öron, ansikte, hår och pannband
    for(const ex of [15, 44]) del(P, (Q) => { rund(Q, ex, 26, 5, 8, h); Q.rect(ex + 2, 28, 1, 4, h[3]); });
    del(P, (Q) => { for(let y = 11; y <= 44; y++){ const k = y > 36 ? [0, 0, 1, 2, 3, 5, 7, 10][y - 37] ?? 11 : y < 14 ? 14 - y : 0; for(let x = 18 + k; x <= 45 - k; x++) Q.px(x, y, x < 20 + k ? h[0] : x > 42 - k ? h[2] : y > 41 ? h[2] : h[1]); } });
    del(P, (Q) => { for(const [y, a, b] of [[5, 27, 37], [6, 23, 42], [7, 21, 44], [8, 19, 45], [9, 18, 46], [10, 17, 46], [11, 17, 47], [12, 16, 47], [13, 16, 47], [14, 16, 47], [15, 16, 47], [16, 16, 47], [17, 16, 47]]) for(let x = a; x <= b; x++) Q.px(x, y, x + y < 30 ? hr[0] : x > 42 || y > 15 ? hr[2] : hr[1]);
      Q.rect(16, 18, 3, 9, hr[1]); Q.rect(45, 18, 3, 9, hr[2]); for(const [x, y, l] of [[22, 9, 8], [20, 11, 6], [28, 7, 9], [30, 11, 7]]) Q.rect(x, y, l, 1, hr[0]); Q.rect(24, 8, 5, 1, 0xdca060); for(const [x, y, l] of [[34, 9, 7], [38, 12, 5], [26, 13, 6]]) Q.rect(x, y, l, 1, hr[2]); Q.rect(29, 3, 4, 2, hr[1]); Q.rect(29, 3, 2, 1, hr[0]); Q.rect(34, 4, 4, 1, hr[2]); });
    del(P, (Q) => { Q.rect(16, 16, 32, 6, ORANGE[2]); Q.rect(16, 16, 32, 1, ORANGE[0]); Q.rect(16, 17, 28, 2, ORANGE[1]); Q.rect(16, 21, 32, 1, ORANGE[3]); Q.rect(16, 19, 32, 1, KRAM); Q.rect(43, 17, 5, 4, ORANGE[3]); });
    P.rect(19, 22, 26, 1, h[2]);
    // ögon med glimt, ögonbryn, kinder och ett brett leende
    for(const [ex, s] of [[22, 0], [36, 1]]){ P.rect(ex, 24, 6, 2, hr[3]); P.px(s ? ex + 6 : ex - 1, 25, hr[3]); P.rect(ex, 27, 5, 7, 0x2a1c2a); P.rect(ex + 1, 26, 3, 1, 0x2a1c2a); P.rect(ex + 1, 34, 3, 1, 0x2a1c2a); P.rect(ex + 1, 27, 2, 3, 0xffffff); P.px(ex + 3, 32, 0xffffff); P.rect(ex + 1, 33, 2, 1, 0x7c4c5c); }
    for(const kx of [19, 40]){ P.rect(kx, 35, 5, 2, 0xf8a088); P.rect(kx + 1, 34, 3, 1, 0xf8b098); }
    P.rect(31, 32, 2, 2, h[2]); P.rect(30, 34, 3, 1, h[3]);
    P.rect(25, 36, 14, 1, 0x7c2838); P.rect(26, 37, 12, 2, 0xfff8ec); P.rect(26, 39, 12, 1, 0x9c3040); P.rect(27, 40, 10, 1, 0xd8505c); P.rect(29, 41, 6, 1, 0x7c2838); P.px(25, 37, 0x7c2838); P.px(38, 37, 0x7c2838);
    // svettdroppar i ljuset
    for(const [x, y] of [[11, 20], [52, 17]]) del(P, (Q) => karta(Q, x, y, ['.a.', '.a.', 'aba', 'abb', '.b.'], { a: 0xd0f4ff, b: 0x68bcec }));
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
function byst(P, look, roll, dx = 0, dy = 0){
  const B = figPix(look, 1, 'sta', 0, false, roll, 0, true); let topp = 0;
  ut: for(; topp < FH; topp++) for(let x = 0; x < FW; x++) if(B.get(x, topp) >= 0) break ut;
  for(let y = 1 + dy; y < 15; y++) for(let x = 1; x < 15; x++){ const c = B.get(x - 8 + FAX - dx, y - 1 - dy + topp); if(c >= 0) P.px(x, y, c); }
}
const F3 = (r) => ({ a: r[0], b: r[1], c: r[2], d: r[3] ?? r[2], w: KRAM });
// stjärnan: symmetrisk, ljus uppe till vänster och skugga nere till höger
const STJ = ['......aa......', '......ab......', '.....aabb.....', '.....awbb.....', 'aaaaawwbbbbbbb', '.aaawwbbbbbbc.', '..aawbbbbbbc..', '...abbbbbbc...', '...abbbbbcc...', '..aabbbbbbcc..', '..abbbccbbbc..', '..abbc..cbbc..', '..bc......cc..'];
const stjarna = (P, r) => karta(P, 1, 1, STJ, F3(r));
const pilUpp = (P, r) => { for(let i = 0; i < 6; i++){ P.rect(7 - i, 1 + i, 2 + i * 2, 1, r[1]); P.px(7 - i, 1 + i, r[0]); P.px(8 + i, 1 + i, r[2]); if(i) P.px(8 - i, 1 + i, r[0]); } P.rect(2, 7, 12, 1, r[2]); P.rect(2, 7, 3, 1, r[1]);
  P.rect(5, 7, 6, 8, r[1]); P.rect(5, 7, 2, 8, r[0]); P.rect(9, 7, 2, 8, r[2]); P.rect(5, 14, 6, 1, r[3]); P.px(6, 4, KRAM); P.px(5, 5, KRAM); };
const mynt = (P, x, y, s) => karta(P, x, y, s ? ['...aaaa...', '.aabbbbcc.', '.abwbbbbc.', 'abwbccbbcd', 'abbbacbbcd', 'abbbacbbcd', 'abbbacbbcd', '.bbbbbbcc.', '.ccbbbccd.', '...cddd...'] : ['....aaaaaa....', '..aabbbbbbbc..', '.aabwbbbbbbbc.', '.abwbbccccbbc.', 'aabwbcaaabbbcd', 'abbbbcabbbbbcd', 'abbbbcccccbbcd', 'abbbbbaaacbbcd', 'abbbbbbbacbbcd', 'abbbbccccabbcd', '.bbbbbaaabbcd.', '.cbbbbbbbbbcd.', '..ccbbbbbccd..', '....cddddd....'], F3(GULD));
const IKON = {
  mynt(P){ mynt(P, 1, 1); },
  diamant(P){ karta(P, 1, 2, ['...aawwwaab...', '..aawwwaabbc..', '.aaawwaaabbcc.', 'aaaawaaaabbccc', 'cccccccccccccd', '.bbaaaaacccdd.', '..bbaaaaccdd..', '...bbaaaccd...', '....bbaacd....', '.....bbad.....', '......bd......'], { a: 0xb4ecf8, b: 0x7cd0f0, c: 0x48a4dc, d: 0x2c70b4, w: 0xffffff }); },
  stjarna(P){ stjarna(P, GULD); },
  stjarnaGra(P){ stjarna(P, [0xf0e4d4, 0xd0c0a8, 0xac9c84, 0x8c7c68]); },
  bygg(P){ del(P, (Q) => { for(let i = 0; i < 9; i++){ Q.px(2 + i, 13 - i, TRA[0]); Q.px(3 + i, 13 - i, TRA[1]); Q.px(3 + i, 14 - i, TRA[2]); Q.px(4 + i, 14 - i, TRA[3]); } });
    del(P, (Q) => karta(Q, 5, 1, ['...abbbc..', '..abbbbbc.', '.abbbbbbbc', '.bcccbbbbc', '......bbbc', '.......bbc', '.......bcd', '........d.'], F3(STAL))); P.px(9, 2, KRAM); },
  personal(P){ byst(P, LOOK1, 'rec'); },
  butik(P){ P.rect(2, 7, 12, 8, VITT[1]); P.rect(2, 7, 1, 8, KRAM); P.rect(13, 7, 1, 8, VITT[2]); P.rect(2, 14, 12, 1, VITT[3]); P.rect(2, 7, 12, 1, VITT[3]);
    P.rect(4, 9, 4, 6, TURK[3]); P.rect(4, 9, 3, 6, TURK[2]); P.rect(4, 9, 1, 6, TURK[1]); P.px(6, 12, GULD[0]); P.rect(9, 9, 4, 4, TRA[3]); P.rect(9, 9, 4, 3, GLAS[2]); P.rect(9, 9, 4, 1, GLAS[1]); P.px(9, 10, KRAM); P.px(10, 9, KRAM);
    del(P, (Q) => { for(let i = 0; i < 7; i++){ const c = i % 2 ? [KRAM, VITT[1], VITT[2]] : [ORANGE[0], ORANGE[1], ORANGE[2]]; Q.rect(1 + i * 2, 1, 2, 5, c[1]); Q.rect(1 + i * 2, 1, 2, 1, c[0]); Q.rect(1 + i * 2, 4, 2, 2, c[2]); Q.px(1 + i * 2, 6, c[2]); } }); },
  gava(P){ rund(P, 2, 7, 12, 8, ROD); P.rect(6, 7, 4, 8, GULD[1]); P.rect(6, 7, 1, 8, GULD[0]); P.rect(9, 7, 1, 8, GULD[2]); del(P, (Q) => { rund(Q, 1, 5, 14, 4, ROD); Q.rect(6, 5, 4, 4, GULD[1]); Q.rect(6, 5, 2, 4, GULD[0]); });
    del(P, (Q) => karta(Q, 2, 1, ['.aab..aab.', 'ab.ab.b.bc', 'ab..ab..bc', '.bbbabbbc.', '...bccb...'].map((r) => '.' + r), F3(GULD))); },
  meny(P){ for(let i = 0; i < 3; i++) del(P, (Q) => { rund(Q, 1, 2 + i * 4 + (i ? 1 : 0) * 0, 14, 4, TRA); Q.rect(2, 2 + i * 4, 12, 1, TRA[0]); }); },
  hantel(P){ rorH(P, 5, 7, 6, 2, [STAL[0], STAL[2]]); del(P, (Q) => { vikt(Q, 4, 4, 2, 8, SVART); vikt(Q, 10, 4, 2, 8, SVART); }); del(P, (Q) => { vikt(Q, 1, 2, 3, 12, TURK); vikt(Q, 12, 2, 3, 12, TURK); }); P.rect(1, 4, 1, 4, KRAM); },
  lopband(P){ del(P, (Q) => { for(let i = 0; i < 3; i++) Q.linje(10 + i, 10, 9 + i, 4, [STAL[0], STAL[1], STAL[3]][i]); Q.rect(4, 6, 7, 2, ORANGE[1]); Q.rect(4, 6, 7, 1, ORANGE[0]); });
    del(P, (Q) => { rund(Q, 1, 10, 14, 4, ORANGE); Q.rect(2, 10, 10, 2, SVART[1]); for(let i = 0; i < 5; i++) Q.px(3 + i * 2, 10, STAL[1]); Q.rect(2, 14, 3, 1, SVART[2]); Q.rect(11, 14, 3, 1, SVART[2]); });
    del(P, (Q) => { rund(Q, 7, 1, 8, 5, SVART); Q.rect(8, 2, 6, 3, 0x98cc5c); Q.rect(8, 2, 6, 1, 0xd8f4a0); Q.linje(9, 4, 12, 3, SVART[3]); }); },
  hjarta(P){ karta(P, 1, 2, ['..aab....abb..', '.awwbb..abbbb.', 'aawbbbbabbbbbc', 'awbbbbbbbbbbbc', 'abbbbbbbbbbbbc', 'abbbbbbbbbbbcc', '.bbbbbbbbbbcc.', '..bbbbbbbbcc..', '...bbbbbbcc...', '....bbbbcc....', '.....bbcc.....', '......cc......'], F3(ROD)); },
  svett(P){ karta(P, 3, 1, ['....ab....', '....ab....', '...aabb...', '...abbb...', '..aabbbb..', '.aabbbbbc.', '.abbbbbbc.', 'awabbbbbcc', 'awabbbbbcc', 'awabbbbbcc', 'abwabbbbcd', '.bbaabbcd.', '..cbbccd..', '...cddd...'], { a: 0xb4ecf8, b: 0x68bcec, c: 0x3e90d0, d: 0x2a68a4, w: 0xffffff }); },
  smuts(P){ P.ellips(8, 11, 7, 3, 0x3e90d0); P.ellips(8, 10, 6, 3, 0x68bcec); P.ellips(7, 10, 4, 2, 0x90d8f4); P.rect(4, 9, 3, 1, KRAM); P.px(4, 10, KRAM); for(const [x, y] of [[12, 3], [6, 4]]) karta(P, x - 1, y - 2, ['.a.', '.b.', 'abb', 'bbc', '.c.'], { a: 0xb4ecf8, b: 0x68bcec, c: 0x3e90d0 }); },
  las(P){ karta(P, 3, 1, ['..aaaaab..', '.aabbbbcc.', '.ab....cd.', '.ab....cd.', '.ab....cd.', '.ab....cd.'], F3(STAL)); del(P, (Q) => { rund(Q, 2, 6, 12, 9, GULD); Q.rect(3, 7, 10, 1, GULD[0]); Q.rect(4, 8, 1, 4, KRAM); Q.rect(7, 9, 2, 2, SVART[3]); Q.rect(7, 11, 2, 2, SVART[2]); Q.rect(3, 13, 10, 1, GULD[2]); }); },
  pil(P){ pilUpp(P, ORANGE); },
  bock(P){ const g = GRON; karta(P, 1, 2, ['...........ab.', '..........abbc', '.........abbcc', '........abbcc.', '.......abbcc..', 'ab....abbcc...', 'abb..abbcc....', '.abbabbcc.....', '..abbbcc......', '...bbcc.......', '....cc........'], { a: g[0], b: g[1], c: g[3] }); },
  kryss(P){ karta(P, 2, 2, ['ab.......abb', 'abb.....abbc', '.abb...abbc.', '..abb.abbc..', '...abbbbc...', '....abbc....', '...abbbbc...', '..abbccbbc..', '.abbc..cbbc.', 'abbc....cbbc', 'bbc......cbc', '.c........c.'], F3(ROD)); },
  // två kompisar, axel mot axel: egna små huvuden, så att båda ansiktena syns
  kompis(P){ const K = ['..hhhhh..', '.hihhhhh.', 'hihhhhhhg', 'hhsssshhg', 'hssssssdg', 'hsosssodg', '.sosssod.', '.rssmssd.', '..sssdd..', '.ttttttu.', 'tvtttttuu', 'tvtttttuu'];
    const f = (hud, h, t) => ({ h: h[1], i: h[0], g: h[2], s: hud[1], d: hud[2], r: mix(hud[1], ROD[1], 0.4), o: SVART[3], m: ROD[2], t: t[1], v: t[0], u: t[2] });
    del(P, (Q) => karta(Q, 6, 1, K, f(PAL.hud[3], [ORANGE[0], ORANGE[2], ORANGE[3]], GULD))); del(P, (Q) => karta(Q, 1, 3, K, f(PAL.hud[0], [TRA[1], TRA[3], TRA[4]], TURK))); },
  album(P){ del(P, (Q) => { rund(Q, 4, 1, 11, 11, [KRAM, VITT[1], VITT[3]]); }); del(P, (Q) => { Q.rect(1, 3, 12, 12, KRAM); Q.rect(1, 14, 12, 1, VITT[2]); Q.rect(12, 3, 1, 12, VITT[2]); Q.rect(2, 4, 10, 8, GLAS[1]); Q.rect(2, 4, 10, 2, GLAS[0]); Q.rect(2, 10, 10, 2, GRON[2]); Q.rect(2, 9, 10, 1, GRON[1]); Q.rect(4, 10, 6, 2, TURK[2]); Q.rect(5, 6, 4, 4, PAL.hud[0][1]); Q.rect(5, 6, 1, 4, PAL.hud[0][0]); Q.rect(5, 5, 4, 2, TRA[3]); Q.px(6, 8, SVART[3]); Q.px(8, 8, SVART[3]); Q.px(10, 5, GULD[1]); }); },
  blixt(P){ karta(P, 3, 1, ['.....aabb.', '....awbb..', '....awbb..', '...awbb...', '...awbb...', '..awbbbbbb', '..aabbbbbc', '.....abbc.', '....abbc..', '....abc...', '...abc....', '...ac.....', '..ac......', '..c.......'], F3(GULD)); },
  klocka(P){ P.ellips(8, 8, 7, 7, TRA[3]); P.ellips(8, 8, 6, 6, TRA[1]); for(const [x, y] of [[3, 5], [4, 4], [5, 3], [6, 2], [7, 2], [2, 7], [2, 6]]) P.px(x, y, TRA[0]); P.ellips(8, 8, 5, 5, PAPPER[2]); P.ellips(8, 8, 4, 4, KRAM); for(const [x, y] of [[8, 4], [12, 8], [8, 12], [4, 8]]) P.px(x, y, SVART[1]); P.rect(8, 5, 1, 4, SVART[3]); P.rect(8, 8, 3, 1, ROD[1]); P.px(8, 8, SVART[3]); },
  musik(P){ const c = F3(LILA); karta(P, 1, 1, ['.....aaaaaaaab', '.....abbbbbbbc', '.....accccccbc', '.....ab....abc', '.....ab....abc', '.....ab....abc', '.....ab....abc', '..aaabb....abc', '.aabbbb.aaabbc', '.abbbbcaabbbbc', '.abbbbcabbbbbc', '..bbcc.abbbbcc', '........bbcc..'], c); },
  ljud(P){ karta(P, 1, 2, ['......ab', '.....abb', '....abbc', 'aaaabbbc', 'abbbbbbc', 'abbbbbbc', 'abbbbbbc', 'bbbbbbcc', 'cccbbbcc', '....bbcc', '.....bcd', '......cd'], F3(STAL)); for(const [x, a, b] of [[10, 6, 9], [12, 4, 11], [14, 3, 12]]){ if(x === 14) continue; P.rect(x, a, 2, b - a + 1, TURK[2]); P.rect(x, a, 1, b - a + 1, TURK[1]); P.px(x - 1, a - 1, TURK[1]); P.px(x - 1, b + 1, TURK[2]); } },
  notis(P){ karta(P, 1, 1, ['......bc......', '.....abbc.....', '....awbbbc....', '...aawbbbbc...', '...awbbbbbc...', '...awbbbbbc...', '...awbbbbbc...', '..aawbbbbbcc..', '..awbbbbbbbc..', '.aawbbbbbbbcc.', '.abbbbbbbbbbc.', '.cddddddddddd.', '.....bbcc.....', '......cc......'], F3(GULD)); del(P, (Q) => { skiva(Q, 12, 4, 2, ROD); }); },
  sprak(P){ const b = BLA; P.ellips(8, 8, 7, 7, b[3] ?? b[2]); P.ellips(8, 7, 6, 6, b[1]); P.ellips(7, 7, 5, 5, mix(b[1], b[0], 0.4)); const g = GRON; karta(P, 2, 3, ['..aab...ab..', '.aabbb.abbc.', '.abbbc.bbbb.', '..bbc...bbc.', '..bc...aab..', '.ab...abbbc.', '.abb..bbbbc.', '..bc...bbc..', '..c....bc...'], { a: g[0], b: g[1], c: g[3] }); P.px(4, 3, KRAM); P.px(3, 4, KRAM); },
  fler(P){ for(let i = 0; i < 4; i++){ const x = 1 + (i % 2) * 7, y = 1 + Math.floor(i / 2) * 7; rund(P, x, y, 7, 7, [TURK, ORANGE, LILA, GULD][i]); P.rect(x + 1, y + 1, 2, 1, KRAM); P.px(x + 1, y + 2, KRAM); } for(let i = 1; i < 15; i++){ P.px(7, i, KONTUR); P.px(i, 7, KONTUR); } },
  betyg(P){ IKON.stjarna(P); },
  guide(P){ karta(P, 1, 2, ['.aaaaa..aaaaa.', 'aaaaaabbaaaaab', 'aaaaaabbaaaaab', 'aaaaaabbaaaaab', 'aaaaaabbaaaaab', 'aaaaaabbaaaaab', 'aaaaaabbaaaaab', 'aaaaaabbaaaaab', 'aaaaaabbaaaaab', 'abbbbbbbbbbbbb', 'bb....cc....bb'], { a: KRAM, b: VITT[2], c: VITT[3] }); for(let i = 0; i < 4; i++){ P.rect(3, 4 + i * 2, i === 3 ? 2 : 3, 1, TURK[2]); if(i > 1) P.rect(10, 4 + i * 2, i === 3 ? 2 : 3, 1, TURK[2]); } P.rect(10, 4, 3, 2, ORANGE[1]); P.rect(10, 5, 3, 1, ORANGE[2]); P.rect(1, 12, 14, 2, ORANGE[2]); P.rect(1, 12, 14, 1, ORANGE[1]); P.rect(7, 11, 2, 2, ORANGE[3]); },
  aterstall(P){ karta(P, 1, 1, ['......a.......', '.....ab.......', '....abbaaab...', '...abbbbbbbb..', '....bbbbbbbbc.', '.....bc..cbbbc', '......c...cbbc', 'ab.........bbc', 'abb........bbc', 'abb.......abbc', '.abb.....abbc.', '.abbbaaaabbcc.', '..cbbbbbbbcc..', '....cccccc....'], F3(TURK)); },
  info(P){ const b = BLA; P.ellips(8, 8, 7, 7, b[3] ?? b[2]); P.ellips(8, 7, 6, 6, b[1]); for(const [x, y] of [[3, 5], [4, 4], [5, 3], [6, 2], [3, 6]]) P.px(x, y, b[0]); P.rect(7, 4, 2, 2, KRAM); P.rect(6, 7, 3, 1, KRAM); P.rect(7, 7, 2, 5, KRAM); P.rect(6, 11, 4, 1, KRAM); },
  kassa(P){ del(P, (Q) => { rund(Q, 1, 8, 14, 7, STAL); Q.rect(2, 11, 12, 1, STAL[3]); Q.rect(2, 12, 12, 2, STAL[2]); Q.rect(6, 12, 4, 1, GULD[1]); for(let i = 0; i < 5; i++) Q.px(3 + i * 2, 9, i === 4 ? ORANGE[2] : SVART[1]); }); del(P, (Q) => { rund(Q, 2, 2, 9, 6, SVART); Q.rect(3, 3, 7, 3, 0x98cc5c); Q.rect(3, 3, 7, 1, 0xd8f4a0); Q.px(5, 4, SVART[3]); Q.px(7, 4, SVART[3]); }); del(P, (Q) => { Q.rect(11, 1, 3, 7, KRAM); Q.rect(12, 3, 2, 1, STAL[2]); Q.rect(12, 5, 1, 1, STAL[2]); Q.px(13, 1, VITT[2]); }); },
  flytta(P){ karta(P, 1, 1, ['......ab......', '.....abbc.....', '....abbbbc....', '......bb......', '..a...ab...b..', '.ab...ab...bc.', 'abbaaabbaaabbc', 'bbbbbbbbbbbbbc', '.bc...bc...bc.', '..c...bc...c..', '......bc......', '....abbbbc....', '.....bbbc.....', '......bc......'], F3(TURK)); },
  salj(P){ mynt(P, 1, 5, 1); del(P, (Q) => { rund(Q, 8, 1, 7, 7, ROD); Q.rect(10, 4, 3, 1, KRAM); Q.px(9, 2, KRAM); }); },
  upp(P){ pilUpp(P, [GRON[0], GRON[1], GRON[2], GRON[3]]); },
  // zoomknapparna (u8): gräddvit plus och minus med skugga nertill
  plus(P){ P.rect(6, 2, 4, 12, 0xf2e0b8); P.rect(2, 6, 12, 4, 0xf2e0b8); P.rect(6, 2, 4, 1, KRAM); P.rect(2, 6, 4, 1, KRAM); P.rect(10, 6, 4, 1, KRAM); P.rect(6, 2, 1, 4, KRAM); P.rect(6, 13, 4, 1, 0xc8a468); P.rect(2, 9, 4, 1, 0xc8a468); P.rect(10, 9, 4, 1, 0xc8a468); },
  minus(P){ P.rect(2, 6, 12, 4, 0xf2e0b8); P.rect(2, 6, 12, 1, KRAM); P.rect(2, 9, 12, 1, 0xc8a468); },
  yoga(P){ const s = PAL.hud[0], hr = TRA; del(P, (Q) => matta(Q, 0, 12, 16, 3, ROSA)); del(P, (Q) => { Q.rect(2, 10, 12, 3, LILA[1]); Q.rect(2, 10, 5, 1, LILA[0]); Q.rect(7, 12, 7, 1, LILA[2]); Q.px(1, 11, s[1]); Q.px(14, 11, s[2]); }); del(P, (Q) => { Q.rect(6, 6, 4, 5, TURK[1]); Q.rect(6, 6, 1, 5, TURK[0]); Q.rect(9, 6, 1, 5, TURK[2]); Q.linje(5, 7, 3, 9, s[0]); Q.linje(10, 7, 12, 9, s[2]); }); del(P, (Q) => { Q.rect(5, 2, 6, 5, s[1]); Q.rect(5, 1, 6, 2, hr[3]); Q.rect(6, 1, 3, 1, hr[2]); Q.rect(5, 2, 1, 2, hr[3]); Q.rect(10, 2, 1, 2, hr[3]); Q.rect(7, 0, 2, 1, hr[3]); Q.px(6, 5, SVART[3]); Q.px(9, 5, SVART[3]); }); },
  bastu(P){ del(P, (Q) => { rund(Q, 2, 6, 12, 9, TRA); for(const x of [5, 8, 11]) Q.rect(x, 7, 1, 7, TRA[2]); Q.rect(2, 8, 12, 1, STAL[1]); Q.rect(2, 12, 12, 1, STAL[2]); Q.rect(3, 6, 10, 1, GLAS[2]); }); for(const x of [4, 8, 12]) for(const [dx, y] of [[0, 4], [1, 3], [1, 2], [0, 1]]){ P.px(x + dx - (x > 11 ? 1 : 0), y, KRAM); P.px(x + dx - 1 - (x > 11 ? 1 : 0), y, VITT[1]); } },
  tshirt(P){ karta(P, 1, 2, ['...aabccbab...', '.aaaabbbbbbcc.', 'aaabbbbbbbbbcc', 'abbbbbbbbbbbcc', 'bbcbwbbbbwbccd', '.c.bwwwwwwbc.d', '...bwbbbbwbc..', '...abbbbbbcc..', '...abbbbbbcc..', '...abbbbbbcc..', '...abbbbbbcc..', '...cccccccdd..'], F3(TURK)); },
  snack(P){ karta(P, 2, 1, ['a.a.a.a.a.a.', 'abbbbbbbbbbc', 'awbbbbbbbbcc', 'awbbbbbbbbcc', 'awbbbbbbbbcc', 'abbbbbbbbbcc', 'abbbbbbbbbcc', 'abbbbbbbbbcc', 'abbbbbbbbbcc', 'abbbbbbbbbcc', 'abbbbbbbbbcc', 'bbbbbbbbbccc', 'dcdcdcdcdcdc'], F3(ORANGE)); P.rect(4, 5, 8, 5, KRAM); P.rect(4, 9, 8, 1, VITT[2]); P.rect(5, 6, 6, 3, TRA[2]); P.rect(5, 6, 6, 1, TRA[1]); P.px(7, 7, TRA[4]); P.px(9, 8, TRA[4]); P.rect(5, 11, 6, 1, GULD[1]); },
  proteinburk(P){ del(P, (Q) => { rund(Q, 2, 4, 12, 11, SVART); Q.rect(2, 7, 12, 5, TURK[1]); Q.rect(2, 7, 2, 5, TURK[0]); Q.rect(12, 7, 2, 5, TURK[2]); Q.rect(5, 9, 6, 1, KRAM); Q.rect(5, 8, 1, 3, KRAM); Q.rect(10, 8, 1, 3, KRAM); Q.rect(4, 13, 8, 1, GULD[1]); }); del(P, (Q) => { rund(Q, 3, 1, 10, 4, ORANGE); for(let i = 0; i < 4; i++) Q.px(5 + i * 2, 3, ORANGE[3]); }); },
  pt(P){ byst(P, LOOK2, 'pt'); },
  vip(P){ karta(P, 1, 1, ['......ab......', '......wb......', 'ab...aabb...ab', 'wb...awbb...bc', 'ab..aawbbb..bc', 'aab.awbbbb.bbc', 'aabaawbbbbbbbc', 'aawwwbbbbbbbbc', 'aawbbbbbbbbbcc', 'aabbbbbbbbbbcc', 'cccccccccccccd', 'abbbbbbbbbbbbc', 'dddddddddddddd'], F3(GULD)); del(P, (Q) => { Q.rect(7, 8, 2, 2, ROD[1]); Q.px(7, 8, ROD[0]); Q.rect(3, 9, 1, 1, TURK[1]); Q.rect(12, 9, 1, 1, TURK[1]); }, 0.7); },
  startpaket(P){ del(P, (Q) => { Q.rect(5, 1, 6, 5, TRA[2]); Q.rect(5, 1, 6, 1, TRA[0]); Q.rect(7, 3, 2, 3, KONTUR); }); del(P, (Q) => { rund(Q, 1, 4, 14, 11, ORANGE); Q.rect(2, 5, 12, 1, ORANGE[0]); Q.rect(1, 9, 14, 1, ORANGE[3]); Q.rect(2, 10, 12, 1, ORANGE[0]); Q.rect(6, 4, 4, 11, KRAM); Q.rect(9, 4, 1, 11, VITT[2]); Q.rect(6, 9, 4, 1, VITT[3]); }); del(P, (Q) => karta(Q, 5, 6, ['..ab..', 'aaabbb', '.abbc.', '.bcbc.', '.c..c.'], F3(GULD))); },
};
export function ikonStor(namn, skala){ return ikon(namn); }
// Pratbubblans motiv ritas för sig i bubblans egna 10×9 bildpunkter – aldrig en förminskad ikon (inga blandade pixelstorlekar)
const MINI = {
  hantel(P, x, y){ rorH(P, x + 3, y + 4, 4, 2, [STAL[1], STAL[3]]); vikt(P, x, y + 1, 3, 8, TURK); vikt(P, x + 7, y + 1, 3, 8, TURK); },
  lopband(P, x, y){ P.rect(x + 7, y + 2, 2, 5, STAL[2]); P.rect(x + 7, y + 2, 1, 5, STAL[1]); P.rect(x, y + 6, 10, 2, SVART[1]); P.rect(x, y + 6, 10, 1, SVART[0]); P.rect(x + 1, y + 7, 7, 1, ORANGE[1]); P.rect(x + 1, y + 8, 2, 1, STAL[3]); P.rect(x + 7, y + 8, 2, 1, STAL[3]); P.rect(x + 5, y, 5, 3, SVART[2]); P.rect(x + 6, y + 1, 3, 1, 0x98cc5c); P.rect(x + 3, y + 3, 4, 1, ORANGE[2]); },
  hjarta(P, x, y){ karta(P, x, y, ['.ab....ab.', 'awbb..abbb', 'awbbbbbbbc', 'abbbbbbbbc', 'bbbbbbbbbc', '.bbbbbbbc.', '..bbbbbc..', '...bbbc...', '....cc....'], F3(ROD)); },
  upp(P, x, y){ const g = GRON; karta(P, x, y, ['....ab....', '...abbc...', '..abbbbc..', '.abbbbbbc.', 'abbbbbbbbc', '...abbc...', '...abbc...', '...abbc...', '...cccc...'], { a: g[1], b: g[2], c: g[3] }); },
  yoga(P, x, y){ P.rect(x, y + 7, 10, 2, ROSA[1]); P.rect(x, y + 8, 10, 1, ROSA[2]); P.rect(x + 3, y, 4, 3, PAL.hud[0][1]); P.rect(x + 3, y, 4, 1, TRA[3]); P.rect(x + 3, y + 3, 4, 3, TURK[2]); P.rect(x + 3, y + 3, 1, 3, TURK[1]); P.px(x + 2, y + 4, PAL.hud[0][1]); P.px(x + 1, y + 5, PAL.hud[0][1]); P.px(x + 7, y + 4, PAL.hud[0][2]); P.px(x + 8, y + 5, PAL.hud[0][2]); P.rect(x + 1, y + 6, 8, 1, LILA[1]); },
  blixt(P, x, y){ karta(P, x + 1, y, ['....bbb.', '...bbb..', '..bbb...', '.bbbbbb.', '....bbc.', '...bbc..', '..bbc...', '..bc....', '.bc.....'], { b: GULD[2], c: GULD[3] }); P.px(x + 5, y, GULD[1]); P.px(x + 4, y + 1, GULD[1]); P.px(x + 3, y + 2, GULD[1]); },
  kryss(P, x, y){ karta(P, x, y, ['ab.....abb', '.ab...abb.', '..ab.abb..', '...abbb...', '...abbc...', '..abbbbc..', '.abb..bbc.', 'abb....bbc', '.c......c.'], F3(ROD)); },
  kassa(P, x, y){ P.rect(x, y + 4, 10, 5, STAL[2]); P.rect(x, y + 4, 10, 1, STAL[1]); P.rect(x, y + 8, 10, 1, STAL[3]); P.rect(x + 1, y, 7, 4, SVART[1]); P.rect(x + 2, y + 1, 5, 2, 0x98cc5c); P.rect(x + 3, y + 6, 4, 1, GULD[1]); },
  stjarna(P, x, y){ karta(P, x, y, ['....ab....', '....ab....', '...abbb...', 'aaabbbbbbc', '.abbbbbbc.', '..bbbbbc..', '..bbbbbc..', '.bbbccbbc.', '.bc....cc.'], { a: GULD[1], b: GULD[2], c: GULD[3] }); },
  svett(P, x, y){ karta(P, x + 1, y, ['...ab...', '...ab...', '..abbb..', '..abbb..', '.abbbbc.', '.awbbbc.', '.awbbbc.', '.bbbbcc.', '..cccc..'], { a: 0x90d8f4, b: 0x58b0e8, c: 0x2c78bc, w: KRAM }); },
};
// Pratbubbla med ett motiv (medlemmens önskan) 14×15
export function bubbla(ikonNamn){
  return cache('b' + ikonNamn, () => { const P = Pix(14, 15);
    P.rect(2, 1, 10, 11, KRAM); P.rect(1, 2, 12, 9, KRAM); P.rect(2, 11, 10, 1, VITT[2]); P.rect(12, 3, 1, 8, VITT[1]); P.px(11, 11, VITT[2]); P.rect(5, 11, 4, 1, KRAM); P.rect(5, 12, 3, 1, KRAM); P.px(6, 13, KRAM); P.px(8, 11, VITT[2]); P.px(7, 12, VITT[2]);
    (MINI[ikonNamn] || MINI.stjarna)(P, 2, 2); P.kontur(); return canv(P); });
}
// Stjärnmedlemmens märke (s2): en liten guldstjärna 11×11 med glimt och sel-out, över huvudet och på guldkorten
export function stjMarke(){
  return cache('stjm', () => { const P = Pix(13, 13), r = GULD;
    karta(P, 1, 1, ['.....a.....', '.....a.....', '....awb....', 'aaaawwbbbbb', '.aawwbbbbc.', '..awbbbbc..', '..abbbbbc..', '..abbbbbc..', '.abbcbcbbc.', '.bbc...cbc.', '.c.......c.'], F3(r));
    P.kontur(); return canv(P); });
}
// Veckans händelse (s5): pokalen (guld på träsockel), en vimpel i girlangen och hyllan med pokalerna på bakväggen
function pokal(P, x, y){   // 12×14 med början i (x, y)
  karta(P, x, y, ['..aaaaaaac..', 'aaawbbbbbcbc', 'a.awbbbbbc.c', 'b.awbbbbbc.c', 'bbawbbbbbccd', '...abbbbc...', '...abbbbc...', '....abbc....', '.....bc.....', '....abbc....', '...cccccc...'], F3(GULD));
  P.rect(x + 2, y + 11, 8, 3, TRA[2]); P.rect(x + 2, y + 11, 8, 1, TRA[0]); P.rect(x + 9, y + 11, 1, 3, TRA[3]); P.rect(x + 2, y + 13, 8, 1, TRA[3]); P.rect(x + 4, y + 12, 4, 1, GULD[1]);
  P.px(x + 6, y + 3, GULD[2]); P.px(x + 5, y + 3, GULD[2]);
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
export function pol(){ return cache('pol', () => { const P = Pix(16, 10); P.ellips(8, 5, 7, 4, 0x3e90d0, 0.75); P.ellips(8, 5, 6, 3, 0x68bcec, 0.9); P.ellips(7, 4, 4, 2, 0x90d8f4, 0.95); P.rect(4, 3, 3, 1, 0xffffff); P.px(4, 4, 0xffffff); P.rect(10, 6, 2, 1, 0xd8f4fc); return canv(P); }); }
export function stjarnPuff(){ return ikon('stjarna'); }
