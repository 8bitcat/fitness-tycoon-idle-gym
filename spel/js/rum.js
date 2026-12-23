import { PAL, Pix, mix, mul, hash, T, cache, KRAM, SKUGGA, KONTUR, GUMMI, BETONG, TEGEL, FOG, STAL, SVART, TURK, ORANGE, GULD, ROST, TRA, GRON, VITT, GLAS, LERA, LILA, ROD, BLA, PAPPER, ROSA, MATTA, canv, del, box, rund, kloss, ror, rorH, stolpe, balk, skiva, matta, poly, sk, laggSkugga } from './bas.js';
// ---------- golv och väggar ----------
// golvtyp: 0 betong (källaren), 1 trägolv, 2 ljust trägolv, 3 marmor (arenan), 4 neon och 5 gammal skola (s7, köps för
// diamanter). Inga konturer: rutorna sitter ihop.
export function golvRuta(typ, tx, ty){
  const v = Math.floor(hash(tx, ty, 7) * 6), par = ((tx & 1) << 1) | (ty & 1), kx = ((tx % 4) + 4) % 4, ky = ((ty % 6) + 6) % 6;
  const rand = typ === 5 && ((ty % 5) + 5) % 5 === 0 ? 'r' : '';
  return cache(typ === 1 || typ === 2 ? `g${typ}.${kx}.${ky}` : typ === 4 ? `g4.${v}.${par}` : `g${typ}.${v}.${par}${rand}`, () => {
    const P = Pix(T, T);
    if(typ === 0){                                        // gjuten betong 32×32 med fog, slitna fläckar, prickar och sprickor
      const b = [0xcabfac, 0xb8ac98, 0xaa9d8a, 0x948776]; P.rect(0, 0, T, T, b[1]);
      const fl = (cx, cy, rx, ry, c) => P.ellips(cx, cy, rx, ry, c);
      if(v === 0){ fl(6, 9, 5, 3, mix(b[1], b[2], 0.55)); fl(5, 8, 3, 1, b[1]); } if(v === 3) fl(10, 5, 4, 2, mix(b[1], b[0], 0.6)); if(v === 5) fl(9, 10, 3, 2, mix(b[1], b[2], 0.55));
      for(let i = 0; i < 6; i++){ const x = Math.floor(hash(v, i, 1) * 13) + 1, y = Math.floor(hash(v, i, 2) * 13) + 1; P.px(x, y, i % 3 ? b[2] : b[0]); if(i === 0){ P.px(x + 1, y, b[2]); P.px(x, y - 1, b[0]); } }
      if(par & 2){ P.rect(T - 1, 0, 1, T, b[3]); P.rect(T - 2, 0, 1, T, mix(b[1], b[2], 0.7)); } else P.rect(0, 0, 1, T, b[0]);
      if(par & 1){ P.rect(0, T - 1, T, 1, b[3]); P.rect(0, T - 2, T, 1, mix(b[1], b[2], 0.7)); } else P.rect(0, 0, T, 1, b[0]);
      if(v === 2){ P.linje(3, 6, 6, 8, b[3]); P.linje(6, 8, 7, 11, b[3]); P.linje(7, 11, 11, 13, b[3]); P.linje(4, 7, 7, 9, b[0]); P.px(8, 12, b[0]); P.px(8, 8, b[3]); P.px(9, 7, b[3]); }
      if(v === 4){ P.rect(5, 5, 4, 1, b[2]); P.rect(4, 6, 6, 1, b[2]); P.rect(5, 7, 4, 1, b[3]); P.px(6, 5, b[0]); P.px(7, 5, b[0]); }
    } else if(typ === 4){                                 // neon: blanka mörka plattor med tunna lysande fogar och svag spegling
      const b = [0x5a4a68, 0x463a54, 0x3a3046, 0x2c2436], t = par & 1 ? [0x8ce8dc, 0x3f9aa0] : [0xe890b8, 0x9a4a78];
      P.rect(0, 0, T, T, b[2]); P.rect(1, 1, T - 2, T - 2, ((par >> 1) ^ par) & 1 ? b[1] : b[2]); P.rect(2, 2, T - 4, 1, b[0]); P.rect(2, 2, 1, 4, b[0]); P.rect(2, T - 2, T - 3, 1, b[3]); P.rect(T - 2, 2, 1, T - 3, b[3]);
      P.linje(5, 11, 11, 5, b[0]); P.linje(6, 12, 12, 6, mix(b[0], b[1], 0.5));
      if(par & 1) { P.rect(0, T - 1, T, 1, t[1]); P.rect(3, T - 1, 10, 1, mix(t[0], t[1], 0.45)); P.rect(3, T - 2, 10, 1, mix(b[3], t[1], 0.4)); } else P.rect(0, 0, T, 1, b[3]);
      if(par & 2){ P.rect(T - 1, 0, 1, T, 0x9a4a78); P.rect(T - 1, 3, 1, 10, 0xc46c98); P.rect(T - 2, 3, 1, 10, mix(b[3], 0x9a4a78, 0.4)); } else P.rect(0, 0, 1, T, b[3]);
      if(par === 3) P.px(T - 1, T - 1, 0xffe0f0);
    } else if(typ === 5){                                 // gammal skola: slitna gummiplattor i schack, krita och en röd linje
      const m = ((par >> 1) ^ par) & 1 ? [0x82706e, 0x6e5e5e, 0x5a4c4e, 0x463a3e] : [0x746464, 0x605254, 0x4e4246, 0x3c3236];
      P.rect(0, 0, T, T, m[1]); P.rect(0, 0, T, 1, m[0]); P.rect(0, 0, 1, T, m[0]); P.rect(0, T - 1, T, 1, m[3]); P.rect(T - 1, 0, 1, T, m[2]);
      for(let i = 0; i < 12; i++) P.px(Math.floor(hash(v, i, 5) * 13) + 1, Math.floor(hash(v, i, 6) * 13) + 1, i < 2 ? 0xc8b8a4 : i % 2 ? m[2] : m[0]);
      if(v === 1){ P.rect(4, 6, 3, 1, 0xd8ccb8); P.px(7, 7, 0xd8ccb8); P.px(5, 7, 0xa89a8c); } if(v === 4){ P.linje(3, 11, 9, 9, m[2]); P.linje(3, 12, 9, 10, m[0]); }
      if(rand){ P.rect(0, 7, T, 2, ROD[2]); P.rect(0, 7, T, 1, ROD[1]); if(v % 2){ P.rect(5, 7, 2, 1, m[1]); P.px(6, 8, m[2]); } if(v === 2) P.rect(11, 8, 2, 1, m[2]); }
    } else if(typ === 3){                                 // blank marmor i schack med ådror och en ljus spegling i hörnet
      const m = ((par >> 1) ^ par) & 1 ? [0xfffaf0, 0xf8eedc, 0xe8dac4, 0xd0bca4] : [0xf6e8d0, 0xeadabe, 0xdac6a8, 0xc0a88c];
      P.rect(0, 0, T, T, m[1]); P.rect(0, 0, T, 1, m[0]); P.rect(0, 0, 1, T, m[0]); P.rect(0, T - 1, T, 1, m[3]); P.rect(T - 1, 0, 1, T, m[2]);
      if(v < 2){ P.linje(3, 5, 6, 6, m[2]); P.linje(6, 6, 8, 10, m[2]); P.linje(8, 10, 12, 12, m[2]); P.px(7, 9, m[3]); P.px(6, 7, m[3]); }
      else if(v < 4){ P.linje(13, 3, 9, 6, m[2]); P.linje(9, 6, 7, 11, m[2]); P.px(8, 8, m[3]); P.px(6, 12, m[2]); }
      P.linje(2, 5, 5, 2, KRAM); P.linje(2, 7, 7, 2, mix(m[0], KRAM, 0.4)); 
    } else {                                              // golvbrädor, 5–6 bildpunkter höga, med ådring, kvistar och skarvar som löper över rutorna
      const r = typ === 2 ? [0xfae2b6, 0xf0cf9c, 0xe4bd86, 0xcb9f6a, 0xb08454] : [0xe2b074, 0xd09a5e, 0xbf874c, 0xa06c3a, 0x82542e];
      for(let y = 0; y < T; y++){ const Y = ky * 16 + y, b = Math.floor(Y / 6), i = Y % 6;
        const ton = hash(b, Math.floor((kx * 16 + b * 23) / 40), 4);
        for(let x = 0; x < T; x++){ const X = (kx * 16 + x + b * 23) % 64, k = Math.floor(X / 32) + b * 2, m = hash(k, 3, 9), bas = m < 0.3 ? mix(r[1], r[0], 0.4) : m > 0.72 ? mix(r[1], r[2], 0.65) : r[1];
          P.px(x, y, i === 5 ? r[3] : i === 0 ? mix(bas, r[0], 0.65) : bas);
          if(i < 5 && X % 32 === 0) P.px(x, y, r[3]); if(i < 5 && i > 0 && X % 32 === 1) P.px(x, y, r[0]);
          if((i === 2 && X % 32 > 5 && X % 32 < 9 + m * 12) || (i === 3 && X % 32 > 16 + m * 6 && X % 32 < 26)) P.px(x, y, mix(bas, r[2], 0.8));
          if(m > 0.6 && m < 0.7 && i > 1 && i < 4 && X % 32 > 11 && X % 32 < 14) P.px(x, y, r[3]);
          if(i === 2 && (X % 32 === 2 || X % 32 === 30)) P.px(x, y, r[4]);   // spikhuvuden
        } }
    }
    return canv(P);
  });
}
// väggens skugga på golvet längs bakväggen (en ruta bred) och längs vänstra väggen (en ruta hög)
export function golvSkugga(typ){ return cache('gsk' + typ, () => { const P = Pix(typ ? 5 : T, typ ? T : 7);
  if(typ) for(let i = 0; i < 5; i++) P.rect(i, 0, 1, T, SKUGGA, i < 2 ? 0.26 : i < 4 ? 0.16 : 0.07); else for(let j = 0; j < 7; j++) P.rect(0, j, T, 1, SKUGGA, j < 2 ? 0.32 : j < 5 ? 0.18 : 0.08);
  return canv(P); }); }
export function gummiRuta(){ return cache('gummi', () => { const P = Pix(T, T); box(P, 0, 0, T, T, GUMMI); for(let i = 0; i < 9; i++) P.px(2 + (i * 5) % 13, 3 + (i * 7) % 11, i % 2 ? GUMMI[2] : GUMMI[0]); return canv(P); }); }

// bakväggens framsida, en ruta bred, 32 bildpunkter hög. stil: 0 tegel (källare), 1 målad, 2 fönster, 3 arena,
// 4 neon och 5 gammal skola (s7)
function tegel(P, y0, y1, v, t){                          // tegelförband 8×4 med fog, ljus överkant och enstaka mörka och ljusa stenar
  P.rect(0, y0, T, y1 - y0, FOG === 0 ? FOG : mix(t[3], FOG, 0.35));
  for(let r = 0; y0 + r * 4 < y1; r++){ const off = r % 2 ? 4 : 0;
    for(let k = -1; k < 3; k++){ const x = k * 8 + off, id = (v * 2 + k + 8 + (off ? 0 : 0)) % 8, m = hash(id, r, off + 1), c = m > 0.8 ? t[2] : m < 0.2 ? mix(t[1], t[0], 0.45) : t[1];
      for(let j = 0; j < 3; j++) for(let i = 0; i < 7; i++){ const yy = y0 + r * 4 + j; if(yy < y1) P.px(x + i, yy, j === 0 && i < 6 ? mix(c, t[0], 0.6) : i === 0 ? mix(c, t[0], 0.35) : j === 2 || i === 6 ? mix(c, t[3], 0.35) : c); }
      if(m > 0.45 && m < 0.55) P.px(x + 3, y0 + r * 4 + 1, t[2]); } }
}
const taklist = (P, r) => { P.rect(0, 0, T, 3, r[1]); P.rect(0, 0, T, 1, r[0]); P.rect(0, 2, T, 1, r[3] ?? r[2]); P.rect(0, 3, T, 1, SKUGGA, 0.28); P.rect(0, 4, T, 1, SKUGGA, 0.12); };
function fonster(P, x, y, w, h, natt){                    // fönster med himmel, moln, trädtoppar, spröjs och fönsterbräda
  const H = natt ? [0x9a8cd0, 0x6a5cb0, 0x483c88] : [0xd4f4f4, 0x9adcee, 0x74c4e4];
  P.rect(x - 1, y - 1, w + 2, h + 2, TRA[3]); P.rect(x - 1, y - 1, w + 2, 1, TRA[1]); P.rect(x - 1, y - 1, 1, h + 2, TRA[2]);
  P.rect(x, y, w, h, H[2]); P.rect(x, y, w, Math.ceil(h * 0.55), H[1]); P.rect(x, y, w, 1, mix(H[1], H[2], 0.7));
  if(w > 6){ P.rect(x + 2, y + 3, 4, 1, KRAM); P.rect(x + 3, y + 2, 2, 1, KRAM); }
  for(let i = 0; i < w; i++){ const t = Math.round(Math.sin((x + i) * 1.1) + 1); P.rect(x + i, y + h - 2 - t, 1, 2 + t, GRON[2]); P.px(x + i, y + h - 2 - t, GRON[1]); }
  P.linje(x + w - 3, y + 1, x + w - 6, y + 4, H[0]);
  P.rect(x + (w >> 1), y, 1, h, TRA[2]); if(h > 8) P.rect(x, y + (h >> 1), w, 1, TRA[2]);
  P.rect(x - 2, y + h + 1, w + 4, 1, TRA[0]); P.rect(x - 2, y + h + 2, w + 4, 1, TRA[2]); P.rect(x - 1, y + h + 3, w + 2, 1, SKUGGA, 0.2);
}
export function vaggRuta(stil, tx){
  const v = ((tx % 4) + 4) % 4;
  return cache(`v${stil}.${v}`, () => {
    const P = Pix(T, 32);
    if(stil === 0){                                       // källaren: tegel, rör under taket, betongsockel med fuktfläck
      tegel(P, 0, 28, v, TEGEL);
      P.rect(0, 0, T, 2, TEGEL[4]); P.rect(0, 2, T, 1, SKUGGA, 0.25);
      P.rect(0, 26, T, 6, BETONG[2]); P.rect(0, 26, T, 1, BETONG[0]); P.rect(0, 27, T, 1, BETONG[1]); P.rect(0, 31, T, 1, BETONG[4]); P.rect(0, 30, T, 1, BETONG[3]); P.px(3 + v * 3, 28, BETONG[3]); P.px(11 - v * 2, 29, BETONG[1]);
      rorH(P, 0, 4, T, 4, [STAL[1], STAL[2], STAL[3], STAL[4]]); P.rect(0, 8, T, 1, SKUGGA, 0.3);    // röret och dess skugga
      if(v === 2){ rund(P, 5, 3, 5, 6, [STAL[0], STAL[1], STAL[3]]); P.px(7, 5, STAL[4]); P.px(7, 9, SKUGGA, 0.3); }
      if(v === 0){ P.rect(12, 8, 2, 18, ORANGE[2]); P.rect(12, 8, 1, 18, ORANGE[1]); P.rect(14, 8, 1, 18, SKUGGA, 0.25); P.rect(11, 14, 4, 1, STAL[2]); P.rect(11, 22, 4, 1, STAL[2]); }
      if(v === 1) fonster(P, 3, 11, 10, 7);
      if(v === 3){ P.rect(4, 12, 9, 12, SKUGGA, 0.25); P.rect(3, 11, 9, 12, PAPPER[1]); P.rect(3, 11, 9, 1, PAPPER[0]); P.rect(11, 12, 1, 11, PAPPER[2]); P.rect(4, 13, 7, 4, TURK[2]); P.rect(6, 14, 3, 2, KRAM); P.px(5, 14, KRAM); P.px(5, 15, KRAM); P.px(9, 14, KRAM); P.px(9, 15, KRAM); P.rect(4, 18, 6, 1, PAPPER[4]); P.rect(4, 20, 4, 1, PAPPER[4]); P.px(7, 10, ROD[1]); P.px(7, 11, ROD[2]); }
    } else if(stil === 1 || stil === 2){                  // målad vägg med turkos bröstpanel av spontad träpanel
      const r = stil === 1 ? [0xfff6e2, 0xf8e8c6, 0xead4a4, 0xd4b886] : [0xf4faf0, 0xe2f0e4, 0xcce0d4, 0xacc8bc];
      P.rect(0, 0, T, 32, r[1]); P.rect(0, 12, T, 8, mix(r[1], r[2], 0.35)); P.rect(0, 18, T, 1, r[2]);
      P.px(3 + v * 3, 8, r[2]); P.px(12 - v * 2, 14, r[0]);
      taklist(P, TRA);
      P.rect(0, 19, T, 13, TURK[2]);
      for(let k = 0; k < 4; k++){ P.rect(k * 4, 21, 1, 8, TURK[1]); P.rect(k * 4 + 3, 21, 1, 8, TURK[3]); }
      P.rect(0, 19, T, 1, TURK[0]); P.rect(0, 20, T, 1, TURK[1]); P.rect(0, 21, T, 1, TURK[3]);
      P.rect(0, 28, T, 1, TURK[1]); P.rect(0, 29, T, 3, TURK[3]); P.rect(0, 31, T, 1, TURK[4]);
      if(stil === 2 && v % 2 === 0) fonster(P, 1, 5, 14, 9);
      else if(v === 1){                                   // inramad affisch med en skivstång i soluppgång
        P.rect(3, 5, 12, 12, SKUGGA, 0.2); box(P, 2, 4, 12, 12, [TRA[1], TRA[2], TRA[4]]); P.rect(3, 5, 10, 10, ORANGE[1]); P.rect(3, 5, 10, 3, ORANGE[0]); P.ellips(8, 11, 4, 3, GULD[1]); P.rect(3, 12, 10, 3, ORANGE[3]);
        P.rect(4, 10, 8, 1, KRAM); P.rect(5, 8, 1, 5, SVART[2]); P.rect(10, 8, 1, 5, SVART[2]); P.rect(4, 9, 1, 3, SVART[2]); P.rect(11, 9, 1, 3, SVART[2]);
      } else if(v === 3){                                 // vägglampa med varmt sken
        P.ellips(8, 12, 6, 5, mix(r[1], GULD[0], 0.45)); P.ellips(8, 12, 4, 3, mix(r[1], GULD[0], 0.8)); P.rect(7, 5, 2, 3, STAL[3]); P.px(7, 5, STAL[1]); P.rect(5, 8, 6, 3, GULD[1]); P.rect(6, 7, 4, 1, GULD[2]); P.rect(5, 10, 6, 1, GULD[0]); P.rect(6, 11, 4, 1, KRAM);
      } else if(stil === 1 && v === 0) fonster(P, 3, 6, 10, 8);
      else if(stil === 1){ P.rect(4, 8, 9, 7, SKUGGA, 0.18); box(P, 3, 7, 9, 7, [KRAM, PAPPER[0], PAPPER[3]]); P.rect(5, 9, 5, 1, TURK[2]); P.rect(5, 11, 4, 1, ORANGE[2]); P.px(7, 6, ROD[1]); }
    } else if(stil === 4){                                // neon: mörk plåt i paneler med två lysrör och neonskyltar
      const b = [0x6a5878, 0x4e4260, 0x3c324c, 0x2a2236];
      P.rect(0, 0, T, 32, b[1]); P.rect(0, 9, T, 13, b[2]); P.rect(0, 0, 1, 26, b[2]); P.rect(1, 3, 1, 20, mix(b[1], b[0], 0.6)); P.rect(0, 0, T, 2, b[0]); P.rect(0, 2, T, 1, b[3]);
      P.rect(0, 26, T, 6, b[2]); P.rect(0, 26, T, 1, b[0]); P.rect(0, 31, T, 1, b[3]);
      P.rect(0, 4, T, 1, 0x8c4a74); P.rect(0, 5, T, 1, ROSA[0]); P.rect(0, 6, T, 1, ROSA[1]); P.rect(0, 7, T, 1, 0x8c4a74); P.rect(0, 8, T, 1, mix(b[2], 0x8c4a74, 0.4));
      P.rect(0, 22, T, 1, 0x3f6a80); P.rect(0, 23, T, 1, TURK[0]); P.rect(0, 24, T, 1, 0x3f8a94); P.rect(0, 25, T, 1, mix(b[2], 0x3f8a94, 0.4));
      if(v === 1){ poly(P, [[10, 9], [5, 15], [8, 15], [6, 21], [12, 13], [9, 13], [11, 9]], (x, y) => x + y < 20 ? KRAM : GULD[1]); }
      if(v === 3) for(const [y, a, c] of [[10, 4, 6], [10, 9, 11], [11, 3, 12], [12, 3, 12], [13, 4, 11], [14, 5, 10], [15, 6, 9], [16, 7, 8]]) for(let x = a; x <= c; x++){ const inne = y > 10 && y < 15 && x > a + 1 && x < c - 1; P.px(x, y, inne ? mix(b[2], 0x8c4a74, 0.5) : y < 12 ? ROSA[0] : ROSA[1]); }
      if(v === 0){ P.rect(4, 14, 8, 1, TURK[0]); P.rect(4, 11, 2, 7, TURK[1]); P.rect(10, 11, 2, 7, TURK[1]); P.rect(3, 13, 1, 3, TURK[1]); P.rect(12, 13, 1, 3, TURK[1]); }
      if(v === 2){ P.px(4, 12, b[0]); P.px(11, 17, b[0]); }
    } else if(stil === 5){                                // gammal skola: vitmålade betongblock, röd rand, svarta tavlan och en affisch
      const b = [0xfcf4e4, 0xeee2cc, 0xd8c8b0, 0xb8a692];
      P.rect(0, 0, T, 32, b[1]);
      for(let r = 0; r < 4; r++){ const off = r % 2 ? 8 : 0, y = 3 + r * 5; P.rect(0, y, T, 1, b[0]); P.rect(0, y + 4, T, 1, b[2]); P.rect(off, y, 1, 4, b[2]); P.rect(off + 1, y, 1, 4, b[0]); P.px((v * 5 + r * 7) % 16, y + 2, b[2]); }
      taklist(P, [b[2], b[3], 0x988676, 0x786860]);
      P.rect(0, 20, T, 4, ROD[1]); P.rect(0, 20, T, 1, ROD[0]); P.rect(0, 23, T, 1, ROD[2]);
      P.rect(0, 24, T, 8, b[2]); P.rect(0, 24, T, 1, b[1]); P.rect(0, 30, T, 2, b[3]); P.rect(0, 31, T, 1, 0x786860);
      if(v === 1){ P.rect(2, 6, 13, 12, SKUGGA, 0.2); box(P, 1, 5, 13, 12, [TRA[1], TRA[2], TRA[4]]); P.rect(2, 6, 11, 9, 0x3e5248); P.rect(2, 6, 11, 1, 0x32443c); P.rect(4, 8, 4, 1, 0xd8dccc); P.rect(4, 10, 6, 1, 0xd8dccc); P.rect(4, 12, 3, 1, 0xf0b8a8); P.rect(9, 8, 2, 1, 0xf0e090); P.rect(3, 15, 9, 1, TRA[0]); P.px(5, 14, KRAM); }
      if(v === 3){ P.rect(4, 5, 9, 14, SKUGGA, 0.2); P.rect(3, 4, 9, 14, PAPPER[1]); P.rect(3, 4, 9, 1, PAPPER[0]); P.rect(4, 6, 7, 6, ROD[2]); P.rect(5, 9, 5, 1, KRAM); P.rect(5, 7, 1, 4, KRAM); P.rect(9, 7, 1, 4, KRAM); P.rect(4, 13, 7, 1, PAPPER[4]); P.rect(4, 15, 5, 1, PAPPER[4]); P.px(7, 4, STAL[3]); }
    } else {                                              // arenan: mörka paneler, läktarljus, orange list och guld
      const b = [0x74667c, 0x54485e, 0x41374a, 0x2e2636];
      P.rect(0, 0, T, 32, b[1]); taklist(P, GULD);
      P.rect(0, 5, 1, 10, b[2]); P.rect(1, 5, 1, 10, b[0]); P.rect(0, 14, T, 1, b[3]);
      P.rect(0, 15, T, 3, ORANGE[2]); P.rect(0, 15, T, 1, ORANGE[0]); P.rect(0, 17, T, 1, ORANGE[3]); P.rect(0, 18, T, 1, b[3]);
      P.rect(0, 19, T, 9, b[2]);
      for(let i = 0; i < 4; i++){ const x = i * 4 + 1, c = [TURK[2], ORANGE[2], LILA[1], GULD[2]][(i + v) % 4], yy = 22 + (i + v) % 2; P.rect(x, yy + 2, 3, 4, mix(c, b[2], 0.35)); P.rect(x, yy, 3, 2, mix([0xf4c098, 0xa86a40, 0xf6d2c0, 0x8c5a3c][(i * 3 + v) % 4], b[2], 0.3)); P.rect(x, yy - 1, 3, 1, mix([0x5e3a20, 0x2c2840, 0xc89438, 0xb4541e][(i + v * 2) % 4], b[2], 0.3)); }   // publiken på läktaren
      P.rect(0, 28, T, 4, b[1]); P.rect(0, 28, T, 1, b[0]); P.rect(0, 31, T, 1, b[3]);
      if(v === 0){ P.rect(4, 5, 8, 4, STAL[3]); P.rect(4, 5, 8, 1, STAL[1]); for(const x of [5, 9]){ P.rect(x, 6, 2, 2, KRAM); P.rect(x, 9, 2, 1, GULD[0]); P.px(x, 11, GULD[0]); P.px(x + 1, 12, GULD[2]); } }
      if(v === 2){ P.rect(3, 4, 10, 7, TURK[2]); P.rect(3, 4, 10, 1, TURK[0]); P.rect(3, 4, 1, 7, TURK[1]); P.rect(12, 5, 1, 6, TURK[3]); P.rect(4, 11, 8, 1, TURK[2]); P.rect(6, 12, 4, 1, TURK[3]); P.rect(5, 7, 6, 1, KRAM); P.rect(5, 6, 1, 3, KRAM); P.rect(10, 6, 1, 3, KRAM); }
    }
    return canv(P);
  });
}
const TOPP = (stil) => stil === 0 ? [0xd8805e, 0xb45c46, 0x8c4038, 0x5e2c2c] : stil === 3 ? [0x84748c, 0x64566e, 0x4a3e54, 0x2e2636] : stil === 4 ? [0x7c6a8c, 0x5a4c6c, 0x443852, 0x2a2236] : stil === 5 ? [0xfcf4e4, 0xdccdb6, 0xb8a692, 0x8a7868] : [0xfaeaca, 0xe6cfa6, 0xc8a87c, 0x94745a];
export function vaggTopp(stil){             // den tjocka väggens ovansida (sidväggar och framvägg sedda uppifrån)
  return cache('vt' + stil, () => { const r = TOPP(stil), P = Pix(8, 8);
    P.rect(0, 0, 8, 8, r[1]); P.rect(0, 0, 8, 1, r[0]); P.rect(0, 7, 8, 1, r[2]); P.rect(0, 0, 1, 8, mix(r[1], r[0], 0.5)); P.rect(7, 1, 1, 7, mix(r[1], r[2], 0.6)); P.px(3, 3, r[0]); P.px(5, 5, r[2]); return canv(P); });
}
// fasaden: framväggens utsida mot gatan, 12 bildpunkter hög, en ruta bred. k: -1 vänstra hörnet, 1 högra, 0 mitten
export function fasad(stil, tx, k = 0){
  const v = ((tx % 2) + 2) % 2;
  return cache(`fas${stil}.${v}.${k}`, () => { const w = k ? 8 : T, P = Pix(w, 14), r = TOPP(stil);
    if(stil === 0) tegel(P, 0, 11, v, TEGEL); else { P.rect(0, 0, w, 11, r[1]); for(let y = 2; y < 11; y += 3) P.rect(0, y, w, 1, mix(r[1], r[2], 0.6)); }
    P.rect(0, 0, w, 1, r[3]); P.rect(0, 1, w, 1, SKUGGA, 0.22);
    if(!k && v){ const nat = stil === 3 || stil === 4; P.rect(3, 2, 10, 6, TRA[3]); P.rect(3, 2, 10, 1, TRA[1]); P.rect(4, 3, 8, 4, nat ? GULD[1] : GLAS[2]); P.rect(4, 3, 8, 1, nat ? GULD[0] : GLAS[1]); P.px(5, 4, KRAM); P.px(6, 3, KRAM); P.rect(8, 3, 1, 4, TRA[3]); P.rect(2, 8, 12, 1, r[0]); P.rect(3, 7, 10, 1, GRON[2]); for(const x of [4, 7, 10]) { P.px(x, 7, ROD[1]); P.px(x + 1, 6, GRON[1]); } }
    P.rect(0, 9, w, 3, PAL.sten[2]); P.rect(0, 9, w, 1, PAL.sten[1]); P.rect(0, 11, w, 1, PAL.sten[3]); for(let x = v * 3; x < w; x += 7) P.rect(x, 10, 1, 2, PAL.sten[3]);
    if(k < 0) P.rect(0, 0, 1, 12, r[0]); if(k > 0) P.rect(w - 1, 0, 1, 12, r[3]);
    P.rect(0, 12, w, 1, SKUGGA, 0.34); P.rect(0, 13, w, 1, SKUGGA, 0.16);
    return canv(P); });
}
export function dorr(oppen){                // dörröppningen i framväggen: matta inne, karm och glasdörr i fasaden (16×22)
  return cache('dorr' + (oppen ? 1 : 0), () => {
    const P = Pix(T, 22);
    P.rect(0, 0, T, 8, BETONG[2]); matta(P, 2, 0, 12, 8, ORANGE); P.rect(4, 2, 8, 1, ORANGE[0]); P.rect(4, 5, 8, 1, ORANGE[0]);   // dörrmattan
    P.rect(0, 8, T, 12, TRA[3]); P.rect(0, 8, T, 1, TRA[1]); P.rect(0, 9, 1, 11, TRA[1]); P.rect(T - 1, 9, 1, 11, TRA[4]);
    if(oppen){ P.rect(2, 10, 12, 10, SVART[2]); P.rect(2, 10, 12, 2, SVART[3]); P.rect(2, 16, 12, 4, mix(SVART[2], TRA[2], 0.5)); P.rect(2, 10, 3, 10, TRA[1]); P.rect(2, 10, 1, 10, TRA[0]); P.rect(3, 12, 1, 5, GLAS[1]); P.px(4, 15, GULD[1]); }
    else { P.rect(2, 10, 12, 10, TRA[1]); P.rect(2, 10, 12, 1, TRA[0]); P.rect(7, 10, 1, 10, TRA[3]); P.rect(8, 10, 1, 10, TRA[0]); for(const x of [3, 10]){ P.rect(x, 12, 3, 5, GLAS[2]); P.rect(x, 12, 3, 1, GLAS[1]); P.px(x, 13, KRAM); P.px(x + 1, 12, KRAM); } P.px(6, 16, GULD[1]); P.px(9, 16, GULD[1]); }
    P.rect(0, 20, T, 1, PAL.sten[1]); P.rect(0, 21, T, 1, PAL.sten[3]);
    return canv(P);
  });
}
// utomhus: gräs, trottoar, gata
const AS = [0x8e8288, 0x76696f, 0x685c64, 0x564b55];
export function utRuta(typ, tx, ty){
  const v = Math.floor(hash(tx, ty, 3) * 8), kx = ((tx % 2) + 2) % 2;
  return cache(`u${typ}.${v}.${typ === 'sten' ? ty & 1 : 0}.${typ === 'gang' ? ty & 1 : typ === 'linje' ? kx : 0}`, () => {
    const P = Pix(T, T), g = GRON;
    const gras = () => { P.rect(0, 0, T, T, g[1]);
      // mjuka fläckar i två gröna toner, tuvor med ljusa spetsar och några blommor (som i Drömgården)
      const bas = mix(g[1], g[2], 0.5); P.rect(0, 0, T, T, mix(g[1], g[2], 0.28));
      for(let i = 0; i < 4; i++){ const x = Math.floor(hash(v, i, 21) * 12), y = Math.floor(hash(v, i, 22) * 14); P.rect(x, y, 4, 1, bas); P.rect(x + 1, y + 1, 3, 1, bas); }
      for(let i = 0; i < 3; i++){ const x = Math.floor(hash(v, i, 31) * 12), y = Math.floor(hash(v, i, 32) * 14); P.rect(x, y, 3, 1, g[1]); P.px(x + 1, y + 1, g[1]); }
      for(let i = 0; i < 3; i++){ const x = Math.floor(hash(v, i, 1) * 12) + 1, y = Math.floor(hash(v, i, 2) * 12) + 2; P.px(x, y, g[2]); P.px(x + 1, y + 1, g[2]); P.px(x + 1, y, g[3]); P.px(x + 2, y, g[2]); P.px(x, y - 1, g[0]); P.px(x + 2, y - 1, g[0]); }
      if(v === 1){ for(const [x, y] of [[4, 5], [11, 11]]){ P.px(x, y, GULD[1]); P.px(x - 1, y, KRAM); P.px(x + 1, y, KRAM); P.px(x, y - 1, KRAM); P.px(x, y + 1, KRAM); } }
      if(v === 4){ for(const [x, y] of [[10, 4], [4, 12]]){ P.px(x, y, GULD[1]); P.px(x - 1, y, ROSA[1]); P.px(x + 1, y, ROSA[1]); P.px(x, y - 1, ROSA[0]); P.px(x, y + 1, ROSA[1]); } }
      if(v === 6){ P.px(8, 8, GULD[1]); P.px(9, 7, GULD[0]); P.px(3, 4, GULD[1]); P.px(12, 13, KRAM); }
      if(v === 7){ P.linje(7, 12, 5, 7, g[3]); P.linje(8, 12, 8, 6, g[2]); P.linje(9, 12, 11, 7, g[3]); P.px(8, 5, g[0]); P.px(5, 6, g[1]); P.px(11, 6, g[1]); P.rect(6, 13, 5, 1, g[3]); } };
    const s = [0xe4d8c4, 0xc8baa8, 0xaa9c90, 0x887a74];
    if(typ === 'gras') gras();
    else if(typ === 'gang'){                              // gången till dörren: rundade stenar i gräset
      gras(); const st = (x, y, w, h) => { P.rect(x - 1, y + 1, w + 2, h, mix(g[3], g[2], 0.4)); rund(P, x, y, w, h, s); P.rect(x + 2, y + 2, 2, 1, s[0]); P.px(x + w - 3, y + h - 3, s[2]); };
      if(ty & 1){ st(1, 0, 7, 7); st(9, 1, 6, 6); st(0, 8, 6, 7); st(7, 8, 8, 7); } else { st(0, 0, 8, 7); st(9, 0, 6, 7); st(1, 8, 9, 7); st(11, 8, 5, 6); }
    } else if(typ === 'sten'){ const o = (ty & 1) ? 4 : 0;      // trottoarplattor i förband
      P.rect(0, 0, T, T, s[1]);
      for(let r = 0; r < 2; r++){ const y = r * 8, x0 = (r ? 4 : 0) + o; P.rect(0, y, T, 1, s[0]); P.rect(0, y + 7, T, 1, s[2]);
        for(const x of [x0 % 16, (x0 + 8) % 16]){ P.rect(x, y, 1, 8, s[2]); P.rect((x + 1) % 16, y, 1, 7, s[0]); } }
      if(v === 2){ P.linje(5, 3, 7, 5, s[2]); P.px(8, 5, s[2]); } if(v === 0){ P.px(11, 12, s[0]); P.px(12, 12, s[2]); } if(v === 5){ P.px(4, 7, g[2]); P.px(5, 7, g[1]); P.px(4, 6, g[1]); }
    } else {
      P.rect(0, 0, T, T, AS[1]);
      for(let i = 0; i < 7; i++) P.px(Math.floor(hash(v, i, 11) * 16), Math.floor(hash(v, i, 12) * 16), i % 3 ? AS[2] : AS[0]);
      if(typ === 'linje' && kx === 0){ P.rect(1, 7, 13, 2, VITT[1]); P.rect(1, 7, 13, 1, KRAM); P.px(13, 8, VITT[3]); P.px(5 + v, 7, VITT[2]); P.rect(1, 9, 13, 1, AS[2]); }
      if(typ === 'gata' && v === 3){ P.linje(3, 4, 7, 7, AS[3]); P.linje(7, 7, 12, 8, AS[3]); }
      if(typ === 'kant'){ P.rect(0, 0, T, 3, s[0]); P.rect(0, 2, T, 1, s[1]); P.rect(0, 3, T, 2, s[2]); P.rect(0, 5, T, 1, s[3]); P.rect(0, 6, T, 1, AS[3]); P.rect(0, 7, T, 1, AS[2]); P.rect(v < 4 ? 4 : 12, 0, 1, 5, s[2]); }
      if(typ === 'kant2'){ P.rect(0, 13, T, 3, s[0]); P.rect(0, 12, T, 1, AS[3]); P.rect(0, 15, T, 1, s[2]); P.rect(v < 4 ? 4 : 12, 13, 1, 3, s[2]); }
    }
    return canv(P);
  });
}
// träden: kronan byggs av bladklungor med egen skugga och ljusa blad uppe till vänster. v 0 lind, 1 äpple, 2 höstlönn, 3 körsbär
export function trad(v){
  return cache('trad' + v, () => { const P = Pix(32, 42);
    const g = v === 2 ? [0xffec94, 0xf8c454, 0xec9438, 0xc86a2c, 0x94462a] : v === 3 ? [0xffe4ec, 0xfcc0d4, 0xf094b8, 0xcc6494, 0x8e4270] : GRON;
    ror(P, 13, 24, 6, 14, [TRA[1], TRA[2], TRA[3], TRA[4]]); P.rect(12, 36, 1, 2, TRA[2]); P.rect(11, 37, 2, 1, TRA[2]); P.rect(19, 36, 1, 2, TRA[4]); P.rect(20, 37, 1, 1, TRA[4]); P.px(15, 30, TRA[4]); P.px(15, 31, TRA[4]); P.px(16, 34, TRA[1]);
    const klunga = (cx, cy, r, d) => { const R = r * r + r * 0.6; for(let y = -r; y <= r; y++) for(let x = -r; x <= r; x++){ const q = x * x + y * y; if(q > R) continue; const l = -x - y * 1.3 + (hash(cx + x, cy + y, 5) - 0.5) * r * 1.1; P.px(cx + x, cy + y, l > r * 0.95 ? g[Math.max(0, d)] : l > r * 0.05 ? g[Math.max(0, d + 1)] : l > -r * 0.9 ? g[Math.min(4, d + 2)] : g[Math.min(4, d + 3)]); } };
    klunga(16, 20, 8, 2); klunga(8, 18, 6, 1); klunga(24, 18, 6, 2); klunga(22, 10, 7, 1); klunga(10, 10, 7, 0); klunga(16, 14, 7, 1); klunga(15, 7, 6, 0);
    if(v === 1) for(const [x, y] of [[8, 12], [19, 9], [13, 18], [24, 16], [17, 23], [6, 20]]){ P.rect(x, y, 2, 2, ROD[1]); P.px(x, y, ROD[0]); P.px(x + 1, y + 1, ROD[2]); }
    P.kontur(); sk(P, 6, 36, 21, 4); laggSkugga(P); return canv(P); });
}
export function buske(v){                   // låg buske intill fasaden, 18×13
  return cache('buske' + v, () => { const P = Pix(20, 15), g = GRON; for(const [cx, cy, r, d] of [[6, 9, 4, 1], [14, 9, 4, 2], [10, 7, 5, 0]]) for(let y = -r; y <= r; y++) for(let x = -r; x <= r; x++) if(x * x + y * y <= r * r + 2 && cy + y < 13){ const l = -x - y * 1.3 + (hash(cx + x, cy + y, 6) - 0.5) * r; P.px(cx + x, cy + y, g[Math.min(4, d + (l > r * 0.8 ? 0 : l > 0 ? 1 : l > -r ? 2 : 3))]); }
    if(v) for(const [x, y] of [[5, 7], [10, 5], [14, 8], [9, 10]]){ P.px(x, y, v === 1 ? ROSA[0] : GULD[0]); P.px(x + 1, y, v === 1 ? ROSA[1] : GULD[1]); }
    P.kontur(); sk(P, 2, 11, 17, 4); laggSkugga(P); return canv(P); });
}
export function lyktstolpe(){
  return cache('lykta', () => { const P = Pix(12, 40); ror(P, 5, 9, 2, 28, [STAL[2], STAL[3], STAL[4]]); rund(P, 3, 35, 6, 3, [STAL[2], STAL[3], STAL[4]]); P.rect(3, 9, 6, 1, STAL[3]);
    P.rect(3, 3, 6, 6, GULD[1]); P.rect(3, 3, 2, 6, GULD[0]); P.px(4, 5, KRAM); P.px(4, 6, KRAM); P.rect(8, 3, 1, 6, GULD[2]); P.rect(2, 2, 8, 1, STAL[3]); P.rect(4, 1, 4, 1, STAL[2]); P.kontur(); sk(P, 1, 36, 11, 3); laggSkugga(P); return canv(P); });
}
export function cykelstall(){
  return cache('cstall', () => { const P = Pix(36, 20);
    const cykel = (x, r) => { for(const hx of [x + 3, x + 12]){ P.ellips(hx, 13, 4, 4, SVART[2]); P.ellips(hx, 13, 3, 3, VITT[2]); P.ellips(hx, 13, 2, 2, STAL[1]); P.px(hx, 13, STAL[4]); P.px(hx - 2, 11, KRAM); }
      P.linje(x + 3, 13, x + 6, 8, r[2]); P.linje(x + 6, 7, x + 11, 7, r[1]); P.linje(x + 8, 13, x + 11, 8, r[2]); P.linje(x + 6, 8, x + 8, 13, r[1]); P.linje(x + 11, 7, x + 12, 13, r[3]);
      P.rect(x + 4, 5, 4, 1, SVART[1]); P.px(x + 4, 5, SVART[0]); P.px(x + 6, 6, STAL[2]); P.rect(x + 11, 4, 1, 3, STAL[1]); P.rect(x + 9, 3, 4, 1, SVART[1]); P.px(x + 9, 3, SVART[0]); };
    for(const x of [1, 18]){ ror(P, x, 5, 2, 12, [STAL[1], STAL[3], STAL[3]]); P.rect(x + 1, 4, 3, 1, STAL[1]); }
    cykel(2, ORANGE); cykel(19, TURK);
    P.kontur(); sk(P, 1, 15, 34, 4); laggSkugga(P); return canv(P); });
}
