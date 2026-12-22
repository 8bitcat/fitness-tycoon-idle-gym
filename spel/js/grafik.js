// Grafiken i Fitness Tycoon: Idle Gym – allt ritat i kod i Drömgården-stilen (rules/pixelstil.md):
// 1 bildpunkt = 2×2 CSS-pixlar, en ruta = 16 bildpunkter, ljus uppifrån vänster, sel-out-kontur (ARK.Pix.kontur),
// varma toner och markskugga. Varje motiv ritas en gång i en ARK.Pix och cachas som canvas i bildpunkter;
// spel.js ritar dem ×2 utan utjämning.
//
// Så hänger sakerna och figurerna ihop: en medlem som tränar ritas med fötterna i (rutfotens hörn + plats × 16,
// + 2 bildpunkter nedåt). Varje sak är ritad runt den punkten (sadeln, stången, mattan), och poserna i POSER
// använder samma mått. Ändras `platser` i data.js måste saken här flyttas lika mycket.
const A = window.ARK, PAL = A.PAL, Pix = A.Pix, mix = A.mix, mul = A.mul, hash = A.hash;
export const T = 16;            // bildpunkter per ruta
export const S = 2;             // CSS-pixlar per bildpunkt
const CACHE = new Map();
function cache(key, fn){ let v = CACHE.get(key); if(!v){ v = fn(); CACHE.set(key, v); if(CACHE.size > 1400){ const k0 = CACHE.keys().next().value; CACHE.delete(k0); } } return v; }

// ramper som inte finns i ARK.PAL (ljus → mörk)
const KRAM = 0xfff8ec, SKUGGA = 0x1e1a14;
const GUMMI = [0x8a7470, 0x6c5a58, 0x564644, 0x3e3232];       // gummimatta, varm
const BETONG = [0xc8bca8, 0xb0a490, 0x968a78, 0x7a6e60];
const TEGEL = [0xd8785c, 0xb85c46, 0x964636, 0x6e3028];
const FOG = 0xe0c8a4;
const STAL = [0xf0ece4, 0xc8c2b8, 0x9a948c, 0x6c6660, 0x48423e];
const SVART = [0x6a5c60, 0x4a3e44, 0x34282e, 0x241a20];      // varm mörk (aldrig ren svart)
const TURK = [0xa8ece0, 0x5cc8b8, 0x3fa7a0, 0x2a7a78];        // konceptets accent #3fa7a0
const ORANGE = [0xffb890, 0xf08a5c, 0xe8643c, 0xb04428];      // konceptets accent #e8643c
const GULD = PAL.gul;
const ROST = [0xd8a070, 0xb07444, 0x8a5430, 0x5e3820];
const TRA = PAL.tra, GRON = PAL.gras, VITT = [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a888];
const GLAS = [0xe8f8f8, 0xa8e4f0, 0x6cc4e4, 0x3e9ad0];
const LERA = [0xf0a070, 0xd87a4c, 0xb85a34, 0x8c4028];        // krukor
export const LEVF = [ROST, ORANGE, GULD];                         // nivåfärg: 1 sliten, 2 standard, 3 guld
export const PALETT = { GUMMI, BETONG, TEGEL, STAL, SVART, TURK, ORANGE, ROST };

// ---------- hjälp ----------
const canv = (P) => P.canvas();
const sudd = (P, x, y) => { if(x >= 0 && y >= 0 && x < P.w && y < P.h) P.d[y * P.w + x] = -1; };
function box(P, x, y, w, h, r){                          // platt yta: ljus över-/vänsterkant, skugga under/höger
  P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]);
  P.rect(x + 1, y + h - 1, w - 1, 1, r[2]); P.rect(x + w - 1, y + 1, 1, h - 1, r[2]);
}
function kloss(P, x, y, w, top, front, r){               // låda sedd snett uppifrån: ovansida + framsida
  P.rect(x, y, w, top, r[0]); P.rect(x, y, w, 1, mix(r[0], KRAM, 0.45)); P.rect(x + w - 1, y + 1, 1, top - 1, r[1]);
  P.rect(x, y + top, w, front, r[1]); P.rect(x + w - 1, y + top, 1, front, r[2]); P.rect(x, y + top + front - 1, w, 1, r[2]);
}
function stolpe(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, 1, h, r[0]); if(w > 2) P.rect(x + w - 1, y, 1, h, r[2]); }
function balk(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); if(h > 2) P.rect(x, y + h - 1, w, 1, r[2]); }
function skiva(P, cx, cy, rad, r){                       // rund skiva med ljus uppe till vänster
  P.ellips(cx, cy, rad, rad, r[2]); P.ellips(cx, cy, rad - 1, rad - 1, r[1]);
  if(rad >= 3){ P.px(cx - rad + 1, cy - 1, r[0]); P.px(cx - rad + 2, cy - rad + 2, r[0]); P.px(cx - 1, cy - rad + 1, r[0]); }
  else P.px(cx - 1, cy - 1, r[0]);
}
function matta(P, x, y, w, h, r){                        // liggande matta med avfasade hörn
  P.rect(x + 1, y, w - 2, h, r[1]); P.rect(x, y + 1, w, h - 2, r[1]);
  P.rect(x + 1, y, w - 2, 1, r[0]); P.rect(x, y + 1, 1, h - 2, r[0]); P.rect(x + 1, y + h - 1, w - 2, 1, r[2]); P.rect(x + w - 1, y + 1, 1, h - 2, r[2]);
}
function poly(P, pts, fn){                               // fylld polygon, fn(x, y) → färg
  let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for(const [x, y] of pts){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){ let inne = false;
    for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if(((yi > y + 0.01) !== (yj > y + 0.01)) && (x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi)) inne = !inne; }
    if(inne) P.px(x, y, fn(x, y)); }
}
// markskuggan läggs EFTER konturen och bara där inget är ritat, så att den hamnar under saken och inte smutsar den
const sk = (P, x, y, w, h) => { (P.sk = P.sk || []).push([Math.round(x), Math.round(y), Math.round(w), Math.round(h)]); };
function laggSkugga(P){
  for(const [x, y, w, h] of P.sk || []) for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){
    const kant = (i === 0 || i === w - 1) && (j === 0 || j === h - 1) || (h > 3 && w > 5 && ((i < 2 || i > w - 3) && (j === 0 || j === h - 1) || (i === 0 || i === w - 1) && (j < 2 || j > h - 3)));
    if(!kant && P.get(x + i, y + j) < 0) P.px(x + i, y + j, SKUGGA, 0.26); }
}
function vaxt(P, cx, by, stor){                          // krukväxt, krukans botten i by
  const g = GRON, kh = stor ? 7 : 5, kw = stor ? 8 : 6, kx = cx - kw / 2;
  box(P, kx, by - kh + 1, kw, kh, [LERA[0], LERA[1], LERA[2]]); P.rect(kx - 1, by - kh + 1, kw + 2, 2, LERA[1]); P.rect(kx - 1, by - kh + 1, kw + 1, 1, LERA[0]); P.px(kx + kw, by - kh + 2, LERA[2]); P.rect(kx + 1, by, kw - 2, 1, LERA[3]);
  const ty = by - kh, hh = stor ? 16 : 9;
  // blad: tre klungor, mörk bak, ljus fram uppe till vänster
  P.ellips(cx, ty - hh / 2 + 1, stor ? 6 : 4, Math.floor(hh / 2), g[3]);
  P.ellips(cx - 1, ty - hh / 2, stor ? 5 : 3, Math.floor(hh / 2) - 1, g[2]);
  P.ellips(cx - 2, ty - hh / 2 - 1, stor ? 3 : 2, Math.floor(hh / 2) - 3 < 1 ? 1 : Math.floor(hh / 2) - 3, g[1]);
  P.px(cx - 3, ty - hh + 3, g[0]); P.px(cx - 2, ty - hh + 2, g[0]);
  if(stor){ P.linje(cx + 2, ty - 2, cx + 6, ty - 8, g[3]); P.px(cx + 6, ty - 9, g[2]); P.linje(cx - 3, ty - 1, cx - 7, ty - 6, g[2]); P.px(cx - 7, ty - 7, g[1]);
    P.px(cx + 1, ty - 9, g[4]); P.px(cx + 2, ty - 5, g[4]); P.px(cx - 1, ty - 3, g[4]); P.px(cx + 3, ty - 11, g[2]); }
  else { P.px(cx + 2, ty - 3, g[4]); P.px(cx + 3, ty - 5, g[2]); }
}

// ---------- golv och väggar ----------
// golvtyp: 0 betong (källaren), 1 trägolv, 2 ljust trägolv, 3 marmor (arenan), 4 neon och 5 gammal skola (s7, köps för
// diamanter). Inga konturer: rutorna sitter ihop.
export function golvRuta(typ, tx, ty){
  const v = Math.floor(hash(tx, ty, 7) * 4), par = ((tx & 1) << 1) | (ty & 1), kx = ((tx % 3) + 3) % 3, ky = ((ty % 6) + 6) % 6;
  const rand = typ === 5 && ((ty % 5) + 5) % 5 === 0 ? 'r' : '';
  return cache(typ === 1 || typ === 2 ? `g${typ}.${kx}.${ky}` : typ === 4 ? `g4.${v}.${kx === 0 ? 1 : 0}` : `g${typ}.${v}.${par}${rand}`, () => {
    const P = Pix(T, T);
    if(typ === 0){                                        // gjutna plattor 32×32 med fog, prickar och en och annan spricka
      const b = BETONG; P.rect(0, 0, T, T, b[1]);
      for(let i = 0; i < 7; i++){ const x = Math.floor(hash(v, i, 1) * 13) + 1, y = Math.floor(hash(v, i, 2) * 13) + 1; P.px(x, y, i % 3 ? b[2] : b[0]); if(i === 0) P.px(x + 1, y, b[2]); }
      if(par & 2) P.rect(T - 1, 0, 1, T, b[2]); else P.rect(0, 0, 1, T, b[0]);
      if(par & 1) P.rect(0, T - 1, T, 1, b[2]); else P.rect(0, 0, T, 1, b[0]);
      if(v === 2){ P.linje(4, 9, 8, 11, b[2]); P.linje(8, 11, 10, 10, b[2]); P.px(11, 10, b[3]); }
      if(v === 3){ P.rect(6, 5, 3, 1, b[2]); P.rect(5, 6, 4, 1, b[2]); P.px(9, 6, b[0]); }
    } else if(typ === 4){                                 // neon: mörkt golv med lysande linjer i rutnät, rosa var tredje
      const b = [0x4a3e44, 0x3e3238, 0x34282e], neon = kx === 0 ? [0xffd0dc, 0xff8aa8, 0xc8506e] : [0xd0fff4, 0x6ce0cc, 0x3fa7a0];
      P.rect(0, 0, T, T, b[1]);
      for(let i = 0; i < 4; i++) P.px(Math.floor(hash(v, i, 3) * 14) + 1, Math.floor(hash(v, i, 4) * 14) + 1, i % 2 ? b[0] : b[2]);
      P.rect(0, 0, T, 1, neon[1]); P.rect(0, 0, 1, T, neon[1]); P.rect(0, 1, T, 1, neon[2]); P.rect(1, 0, 1, T, neon[2]);
      P.px(0, 0, neon[0]); P.px(1, 0, neon[0]); P.px(0, 1, neon[0]);
    } else if(typ === 5){                                 // gammal skola: slitna gummiplattor i schack, krita och en röd linje
      const m = ((par >> 1) ^ par) & 1 ? [0x7c6a66, 0x6c5a58, 0x564644] : [0x6a5a54, 0x5c4c48, 0x483a38];
      P.rect(0, 0, T, T, m[1]); P.rect(0, 0, T, 1, m[0]); P.rect(0, 0, 1, T, m[0]); P.rect(0, T - 1, T, 1, m[2]); P.rect(T - 1, 0, 1, T, m[2]);
      for(let i = 0; i < 5; i++) P.px(Math.floor(hash(v, i, 5) * 13) + 1, Math.floor(hash(v, i, 6) * 13) + 1, i < 2 ? 0xd8c8ac : m[2]);   // krita och slitage
      if(v === 1){ P.rect(4, 6, 3, 1, 0xe0d4c0); P.px(7, 7, 0xe0d4c0); }
      if(rand){ P.rect(0, 7, T, 2, PAL.rod[2]); P.rect(0, 7, T, 1, PAL.rod[1]); }
    } else if(typ === 3){                                 // marmor i schackmönster
      const m = ((par >> 1) ^ par) & 1 ? [0xfff8ec, 0xf6ecd8, 0xe2d4ba, 0xc8b898] : [0xf2e6ce, 0xe6d8bc, 0xd2c2a2, 0xb8a684];
      P.rect(0, 0, T, T, m[1]); P.rect(0, 0, T, 1, m[0]); P.rect(0, 0, 1, T, m[0]); P.rect(0, T - 1, T, 1, m[2]); P.rect(T - 1, 0, 1, T, m[2]);
      if(v < 2){ P.linje(3, 4, 7, 6, m[2]); P.linje(7, 6, 9, 10, m[2]); P.px(10, 11, m[2]); P.px(12, 4, m[0]); }
      else { P.linje(11, 3, 8, 7, m[2]); P.px(7, 8, m[2]); P.px(4, 12, m[0]); P.px(5, 12, m[0]); }
      P.px(2, 2, KRAM); P.px(3, 2, KRAM);
    } else {                                              // brädor, 4 bildpunkter höga, skarvar som löper över rutorna
      const r = typ === 2 ? [0xf8dcae, 0xeac48e, 0xd8ac76, 0xba8c5a] : [0xdcaa6c, 0xc98e52, 0xb0763f, 0x8c5a30];
      for(let p = 0; p < 4; p++){ const y = p * 4, ra = ky * 4 + p;
        P.rect(0, y, T, 4, r[1]); P.rect(0, y + 3, T, 1, r[2]);
        const gx = Math.floor(hash(kx * 7 + 1, ra, 5) * 10) + 1, gl = 3 + Math.floor(hash(kx, ra, 6) * 4);
        P.rect(gx, y + 1, gl, 1, r[0]); if(hash(kx + 3, ra, 8) > 0.6) P.rect((gx + 8) % 13, y + 2, 2, 1, r[2]);
        for(let x = 0; x < T; x++) if((kx * 16 + x + ra * 11) % 24 === 0){ P.rect(x, y, 1, 3, r[2]); if(x < T - 1) P.px(x + 1, y, r[0]); }
      }
    }
    return canv(P);
  });
}
export function gummiRuta(){
  return cache('gummi', () => { const P = Pix(T, T); P.rect(0, 0, T, T, GUMMI[1]); P.rect(0, 0, T, 1, GUMMI[0]); P.rect(0, 0, 1, T, GUMMI[0]); P.rect(0, T - 1, T, 1, GUMMI[2]); P.rect(T - 1, 0, 1, T, GUMMI[2]);
    for(let i = 0; i < 6; i++) P.px(2 + (i * 5) % 13, 3 + (i * 7) % 11, i % 2 ? GUMMI[2] : GUMMI[0]); return canv(P); });
}
// bakväggens framsida, en ruta bred, 32 bildpunkter hög. stil: 0 tegel (källare), 1 målad, 2 fönster, 3 arena,
// 4 neon och 5 gammal skola (s7)
export function vaggRuta(stil, tx){
  const v = ((tx % 4) + 4) % 4;
  return cache(`v${stil}.${v}`, () => {
    const P = Pix(T, 32);
    if(stil === 0){                                       // källare: tegel, rör under taket, betongsockel
      P.rect(0, 0, T, 32, FOG);
      for(let r = 0; r < 7; r++){ const off = r % 2 ? 4 : 0;
        for(let k = -1; k < 3; k++){ const x = k * 8 + off, m = hash(v * 3 + k + (off ? 9 : 0), r, 1), c = m > 0.82 ? TEGEL[2] : m < 0.15 ? mix(TEGEL[1], TEGEL[0], 0.5) : TEGEL[1];
          P.rect(x, r * 4, 7, 3, c); P.rect(x, r * 4, 7, 1, mix(c, TEGEL[0], 0.6)); P.px(x + 6, r * 4 + 2, TEGEL[2]); } }
      P.rect(0, 0, T, 1, TEGEL[3]);
      P.rect(0, 28, T, 4, BETONG[2]); P.rect(0, 28, T, 1, BETONG[0]); P.rect(0, 31, T, 1, BETONG[3]);
      balk(P, 0, 4, T, 3, [STAL[1], STAL[2], STAL[3]]);    // röret
      if(v === 2){ P.rect(6, 3, 3, 5, STAL[3]); P.rect(6, 3, 1, 5, STAL[1]); }
      if(v === 1){ P.rect(2, 10, 12, 9, TRA[4]); P.rect(3, 11, 10, 7, 0x6cc4e4); P.rect(3, 11, 10, 2, 0xa8e4f0); P.rect(3, 16, 10, 2, GRON[2]); P.rect(3, 16, 10, 1, GRON[1]); P.rect(7, 11, 2, 7, TRA[4]); P.px(4, 12, KRAM); P.rect(2, 19, 12, 1, BETONG[0]); }
      if(v === 3){ P.rect(4, 12, 8, 10, PAL.papper[1]); P.rect(4, 12, 8, 1, PAL.papper[0]); P.rect(5, 14, 6, 3, ORANGE[2]); P.rect(5, 18, 5, 1, PAL.papper[4]); P.rect(5, 20, 3, 1, PAL.papper[4]); P.px(7, 12, PAL.rod[2]); P.px(8, 12, PAL.rod[2]); }
    } else if(stil === 1 || stil === 2){                  // målad vägg med turkos bröstpanel
      const r = stil === 1 ? [0xfff4dc, 0xf6e6c0, 0xe4cf9c] : [0xf4f8ec, 0xe2efe0, 0xc4dccc];
      P.rect(0, 0, T, 32, r[1]); P.rect(0, 2, T, 1, r[0]);
      P.rect(0, 0, T, 2, TRA[2]); P.rect(0, 0, T, 1, TRA[1]);
      for(let i = 0; i < 3; i++) P.px(Math.floor(hash(v, i, 9) * 15), 5 + Math.floor(hash(v, i, 8) * 12), r[2]);
      P.rect(0, 20, T, 12, TURK[2]); P.rect(0, 20, T, 1, TURK[0]); P.rect(0, 21, T, 1, TURK[1]); P.rect(0, 29, T, 1, TURK[3]); P.rect(0, 30, T, 2, mix(TURK[3], 0x2a1c1e, 0.3));
      P.rect(0, 22, 1, 7, TURK[3]); P.rect(1, 22, 1, 7, TURK[1]); P.rect(8, 22, 1, 7, TURK[3]); P.rect(9, 22, 1, 7, TURK[1]);
      if(stil === 2 && v % 2 === 0){                      // stort fönster mot gatan
        P.rect(1, 3, 14, 15, TRA[3]); P.rect(2, 4, 12, 13, GLAS[2]); P.rect(2, 4, 12, 5, GLAS[1]); P.rect(2, 14, 12, 3, mix(GLAS[2], GRON[2], 0.55));
        P.rect(4, 6, 4, 1, KRAM); P.rect(5, 5, 2, 1, KRAM); P.linje(10, 5, 12, 7, GLAS[0]); P.linje(3, 11, 5, 13, GLAS[0]);
        P.rect(7, 4, 2, 13, TRA[3]); P.rect(7, 4, 1, 13, TRA[2]); P.rect(2, 10, 12, 1, TRA[3]); P.rect(1, 3, 14, 1, TRA[1]); P.rect(0, 18, T, 1, r[0]); P.rect(1, 19, 14, 1, r[2]);
      } else if(v === 1){                                 // affisch
        P.rect(3, 5, 10, 12, TRA[3]); P.rect(4, 6, 8, 10, ORANGE[2]); P.rect(4, 6, 8, 1, ORANGE[0]); P.rect(6, 10, 4, 1, KRAM); P.rect(5, 9, 1, 3, KRAM); P.rect(10, 9, 1, 3, KRAM); P.rect(5, 13, 6, 1, ORANGE[0]); P.rect(3, 5, 10, 1, TRA[1]);
      } else if(v === 3){                                 // vägglampa
        P.rect(7, 6, 2, 2, STAL[3]); P.rect(5, 8, 6, 4, GULD[1]); P.rect(5, 8, 6, 1, GULD[0]); P.rect(6, 12, 4, 1, GULD[2]); P.px(6, 9, KRAM); P.rect(4, 13, 8, 1, r[0]);
      }
    } else if(stil === 4){                                // neon: mörka paneler med två lysrör, en blixt och ett hjärta
      const b = [0x5a4c52, 0x4a3e44, 0x34282e, 0x241a20], rosa = [0xffd0dc, 0xff8aa8, 0xc8506e], tq = [0xd0fff4, 0x6ce0cc, 0x3fa7a0];
      P.rect(0, 0, T, 32, b[1]); P.rect(0, 0, T, 2, b[0]); P.rect(0, 0, T, 1, b[2]);
      P.rect(0, 26, T, 6, b[2]); P.rect(0, 26, T, 1, b[0]); P.rect(0, 31, T, 1, b[3]);
      P.rect(0, 4, T, 2, rosa[1]); P.rect(0, 4, T, 1, rosa[0]); P.rect(0, 6, T, 1, rosa[2]);
      P.rect(0, 23, T, 1, tq[1]); P.rect(0, 22, T, 1, tq[2]); P.rect(0, 24, T, 1, tq[2]);
      if(v === 1) poly(P, [[9, 9], [5, 15], [8, 15], [6, 20], [11, 13], [8, 13], [10, 9]], (x, y) => x + y < 20 ? tq[0] : tq[1]);
      if(v === 3){ for(const [y, a, c] of [[10, 5, 6], [10, 9, 10], [11, 4, 11], [12, 4, 11], [13, 5, 10], [14, 6, 9], [15, 7, 8]]) P.rect(a, y, c - a + 1, 1, rosa[1]); P.px(5, 11, rosa[0]); P.px(6, 10, rosa[0]); }
      if(v === 0 || v === 2){ P.px(3 + v * 4, 12, b[0]); P.px(4 + v * 4, 16, b[0]); }
    } else if(stil === 5){                                // gammal skola: vitmålade block, röd rand, svarta tavlan och en gammal affisch
      const b = [0xf6ecd8, 0xe8dcc4, 0xccbea4], rod = PAL.rod;
      P.rect(0, 0, T, 32, b[1]);
      for(let r = 0; r < 5; r++){ const off = r % 2 ? 4 : 0; P.rect(0, r * 4 + 3, T, 1, b[2]); for(let k = 0; k < 3; k++) P.px((k * 8 + off) % T, r * 4, b[2]); P.rect(0, r * 4, T, 1, r ? b[1] : b[0]); }
      P.rect(0, 20, T, 4, rod[1]); P.rect(0, 20, T, 1, rod[0]); P.rect(0, 23, T, 1, rod[2]);
      P.rect(0, 24, T, 8, b[2]); P.rect(0, 24, T, 1, b[0]); P.rect(0, 31, T, 1, mix(b[2], 0x2a1c1e, 0.35));
      if(v === 1){ P.rect(2, 4, 12, 11, TRA[3]); P.rect(3, 5, 10, 9, 0x3e4a40); P.rect(4, 7, 4, 1, 0xd8dccc); P.rect(4, 9, 6, 1, 0xd8dccc); P.rect(4, 11, 3, 1, 0xd8dccc); P.rect(3, 13, 10, 1, TRA[2]); }   // svarta tavlan
      if(v === 3){ P.rect(4, 3, 8, 13, PAL.papper[1]); P.rect(4, 3, 8, 1, PAL.papper[0]); P.rect(5, 5, 6, 5, rod[2]); P.rect(6, 6, 4, 3, rod[1]); P.rect(5, 11, 6, 1, PAL.papper[4]); P.rect(5, 13, 4, 1, PAL.papper[4]); P.px(7, 3, STAL[3]); }   // affischen
    } else {                                              // arenan: mörka paneler, orange ljuslist, guld
      P.rect(0, 0, T, 32, SVART[1]); P.rect(0, 0, T, 2, GULD[2]); P.rect(0, 0, T, 1, GULD[1]);
      P.rect(0, 2, 1, 12, SVART[0]); P.rect(T - 1, 2, 1, 12, SVART[2]); P.rect(0, 13, T, 1, SVART[2]);
      P.rect(0, 14, T, 3, ORANGE[2]); P.rect(0, 14, T, 1, ORANGE[0]); P.rect(0, 16, T, 1, ORANGE[3]);
      P.rect(0, 17, T, 11, SVART[1]); P.rect(0, 17, 1, 11, SVART[0]); P.rect(T - 1, 17, 1, 11, SVART[2]);
      for(let i = 0; i < 3; i++) P.px(3 + i * 5, 20 + (v + i * 2) % 5, GULD[1]);
      P.rect(0, 28, T, 4, SVART[2]); P.rect(0, 28, T, 1, SVART[0]); P.rect(0, 31, T, 1, SVART[3]);
      if(v === 0){ P.rect(6, 4, 4, 3, GULD[1]); P.rect(6, 4, 4, 1, KRAM); P.rect(5, 7, 6, 1, GULD[3]); P.px(7, 8, GULD[0]); P.px(8, 9, GULD[0]); }
      if(v === 2){ P.rect(4, 3, 8, 6, TURK[2]); P.rect(4, 3, 8, 1, TURK[0]); P.rect(5, 9, 6, 1, TURK[2]); P.rect(6, 10, 4, 1, TURK[3]); P.rect(7, 11, 2, 1, TURK[3]); P.rect(7, 5, 2, 2, KRAM); P.px(6, 6, KRAM); P.px(9, 6, KRAM); }
    }
    return canv(P);
  });
}
export function vaggTopp(stil){             // tjocka väggens ovansida (sidväggar och framvägg sedda uppifrån)
  return cache('vt' + stil, () => { const r = stil === 0 ? [0xc06a50, 0x9c4e3c, 0x763630] : stil === 3 || stil === 4 ? [SVART[0], SVART[1], SVART[3]] : stil === 5 ? [0xf6ecd8, 0xccbea4, 0xa89a88] : [0xf2dcb4, 0xdcc096, 0xb4946a];
    const P = Pix(8, 8); P.rect(0, 0, 8, 8, r[1]); P.rect(0, 0, 8, 1, r[0]); P.rect(0, 7, 8, 1, r[2]); return canv(P); });
}
export function dorr(oppen){                // dörröppningen i framväggen, sedd uppifrån: karm, tröskel och dörrblad
  return cache('dorr' + (oppen ? 1 : 0), () => {
    const P = Pix(T, 10);
    P.rect(0, 0, T, 10, BETONG[1]); P.rect(0, 0, T, 1, BETONG[2]);
    P.rect(2, 2, 12, 7, ORANGE[2]); P.rect(2, 2, 12, 1, ORANGE[1]); P.rect(2, 8, 12, 1, ORANGE[3]); P.rect(4, 4, 8, 1, KRAM); P.rect(4, 6, 8, 1, KRAM);   // dörrmatta
    stolpe(P, 0, 0, 2, 10, [TRA[2], TRA[3]]); stolpe(P, T - 2, 0, 2, 10, [TRA[2], TRA[4]]);
    if(oppen){ P.rect(2, 0, 2, 9, TRA[1]); P.rect(2, 0, 1, 9, TRA[0]); P.px(3, 7, GULD[1]); }
    else { P.rect(2, 3, 12, 3, TRA[1]); P.rect(2, 3, 12, 1, TRA[0]); P.rect(2, 5, 12, 1, TRA[3]); P.rect(4, 4, 3, 1, GLAS[1]); P.rect(9, 4, 3, 1, GLAS[1]); P.px(8, 4, GULD[1]); P.px(7, 4, TRA[3]); }
    return canv(P);
  });
}
// utomhus: gräs, trottoar, gata
export function utRuta(typ, tx, ty){
  const v = Math.floor(hash(tx, ty, 3) * 4);
  return cache(`u${typ}.${v}.${typ === 'sten' ? ty & 1 : 0}`, () => {
    const P = Pix(T, T), AS = [0x857a76, 0x6e6260, 0x5c5150];
    if(typ === 'gras'){ const g = GRON; P.rect(0, 0, T, T, g[2]);
      for(let i = 0; i < 6; i++){ const x = Math.floor(hash(v, i, 1) * 13) + 1, y = Math.floor(hash(v, i, 2) * 13) + 1; P.px(x, y, g[1]); P.px(x + 1, y - 1, g[1]); P.px(x + 1, y, g[3]); }
      for(let i = 0; i < 3; i++) P.px(Math.floor(hash(v, i, 5) * 15), Math.floor(hash(v, i, 6) * 15), g[3]);
      if(v === 1){ P.px(4, 5, KRAM); P.px(11, 10, GULD[1]); } if(v === 3){ P.px(9, 3, PAL.rod[0]); P.px(3, 12, KRAM); }
    } else if(typ === 'sten'){ const s = PAL.sten, o = (ty & 1) ? 4 : 0;      // trottoarplattor i förband
      P.rect(0, 0, T, T, s[1]);
      for(let r = 0; r < 2; r++){ const y = r * 8, x0 = (r ? 8 : 0) + o; P.rect(0, y, T, 1, s[0]); P.rect(0, y + 7, T, 1, s[2]);
        for(const x of [x0 % 16, (x0 + 8) % 16]){ P.rect(x, y, 1, 7, s[2]); P.px((x + 1) % 16, y + 1, s[0]); } }
      if(v === 2) P.px(5, 4, s[2]); if(v === 0){ P.px(11, 12, s[0]); P.px(12, 12, s[2]); }
    } else if(typ === 'gata'){ P.rect(0, 0, T, T, AS[1]); P.px(12, 3, AS[0]); P.px(4, 11, AS[2]); if(v % 2){ P.px(5, 9, AS[2]); P.px(6, 9, AS[2]); } else P.px(9, 13, AS[0]);
    } else if(typ === 'linje'){ P.rect(0, 0, T, T, AS[1]); P.rect(2, 7, 9, 2, VITT[1]); P.rect(2, 7, 9, 1, VITT[0]); P.px(10, 8, VITT[2]); P.px(13, 4, AS[0]);
    } else if(typ === 'kant'){ const s = PAL.sten; P.rect(0, 0, T, T, AS[1]); P.rect(0, 0, T, 4, s[2]); P.rect(0, 0, T, 2, s[0]); P.rect(0, 3, T, 1, s[3]); P.rect(0, 4, T, 1, AS[2]); P.rect(v * 4 % 16, 0, 1, 3, s[2]); P.px(11, 9, AS[0]); }
    return canv(P);
  });
}
export function trad(v){
  return cache('trad' + v, () => { const P = Pix(24, 34);
    const g = v === 2 ? [0xfff0a0, 0xf6c850, 0xe89a38, 0xc8702a, 0x9a4e22] : GRON;
    P.rect(10, 21, 4, 10, TRA[2]); P.rect(10, 21, 1, 10, TRA[1]); P.rect(13, 21, 1, 10, TRA[3]); P.px(9, 30, TRA[2]); P.px(14, 30, TRA[3]); P.px(11, 25, TRA[3]); P.px(12, 28, TRA[3]);
    P.ellips(12, 12, 10, 10, g[4]); P.ellips(12, 11, 10, 9, g[3]); P.ellips(11, 10, 8, 7, g[2]); P.ellips(9, 8, 5, 4, g[1]);
    P.px(6, 6, g[0]); P.px(7, 5, g[0]); P.px(8, 5, g[0]); P.px(10, 4, g[1]); P.px(5, 9, g[1]);
    for(const [x, y] of [[15, 7], [16, 8], [17, 12], [6, 13], [7, 14], [12, 14], [13, 15], [4, 11]]) P.px(x, y, g[1]);   // ljusa bladtussar
    for(const [x, y] of [[14, 11], [15, 12], [9, 15], [10, 16], [17, 16], [18, 15], [6, 17], [13, 19], [14, 19]]) P.px(x, y, g[4]);   // mörka veck
    P.px(3, 14, g[3]); P.px(20, 9, g[3]);
    if(v % 2){ for(const [x, y] of [[15, 13], [6, 15], [17, 7], [10, 9]]){ P.px(x, y, v === 3 ? 0xffd0e0 : PAL.rod[1]); if(v === 3) P.px(x + 1, y, 0xf592b8); } }
    P.kontur(); sk(P, 4, 30, 17, 3); laggSkugga(P); return canv(P); });
}
export function cykelstall(){
  return cache('cstall', () => { const P = Pix(32, 18);
    const cykel = (x, r) => { for(const hx of [x + 3, x + 11]){ P.ellips(hx, 12, 3, 3, SVART[2]); P.ellips(hx, 12, 2, 2, VITT[1]); P.px(hx, 12, STAL[3]); P.px(hx - 1, 10, KRAM); }
      P.linje(x + 3, 12, x + 6, 7, r[2]); P.linje(x + 6, 7, x + 10, 7, r[1]); P.linje(x + 7, 12, x + 10, 7, r[2]); P.linje(x + 6, 8, x + 7, 12, r[2]); P.linje(x + 10, 7, x + 11, 12, r[2]);
      P.rect(x + 4, 5, 4, 1, SVART[1]); P.px(x + 6, 6, STAL[3]); P.rect(x + 10, 4, 1, 3, STAL[2]); P.rect(x + 9, 4, 3, 1, SVART[1]); };
    for(const x of [1, 16]){ P.rect(x, 5, 1, 11, STAL[2]); P.rect(x + 1, 4, 2, 1, STAL[1]); }                  // bågarna
    cykel(2, ORANGE); cykel(17, TURK);
    P.kontur(); sk(P, 1, 14, 30, 3); laggSkugga(P); return canv(P); });
}

// ---------- utrustningen ----------
// sak(id, w, h, niva, flagga) → { c, ox, oy } där ox/oy är hur långt bilden sticker ut till vänster/uppåt från rutfotens
// övre vänstra hörn (i bildpunkter). w/h i rutor kommer från katalogen i data.js. niva 1–3 (sliten, standard, guld).
// fr (a6): bildrutan 0–3 för maskiner som rör sig när någon tränar (löpbandet, cyklarna, rodden, säcken). 0 = stilla.
export function sak(id, w, h, niva = 1, flagga = 0, fr = 0){
  return cache(`s${id}.${w}.${h}.${niva}.${flagga}.${fr}`, () => {
    const up = 44, M = 4, bw = w * T + M * 2, bh = h * T + up + M * 2;
    const P = Pix(bw, bh), n = Math.max(1, Math.min(3, niva | 0 || 1));
    (RITA[id] || RITA.lada)(P, M, up + M, w * T, h * T, tema(n), flagga, fr & 3);
    P.kontur(); laggSkugga(P);
    // beskär till det ritade, så att butikens och kortens bilder centreras rätt
    let x0 = bw, y0 = bh, x1 = -1, y1 = -1;
    for(let y = 0; y < bh; y++) for(let x = 0; x < bw; x++) if(P.d[y * bw + x] >= 0){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    if(x1 < 0){ x0 = 0; y0 = 0; x1 = bw - 1; y1 = bh - 1; }
    const hel = canv(P), c = Object.assign(document.createElement('canvas'), { width: x1 - x0 + 1, height: y1 - y0 + 1 });
    c.getContext('2d').drawImage(hel, -x0, -y0);
    return { c, ox: M - x0, oy: up + M - y0 };
  });
}
// nivåns utseende: ramfärg, dynor och skärm. Nivå 1 är sliten (rost, lagad dyna), nivå 3 guld med glans.
const tema = (n) => ({ n, f: LEVF[n - 1],
  dyna: n === 1 ? [0xa89080, 0x86705f, 0x66524a, 0x4a3a36] : n === 2 ? SVART : [0x64547a, 0x443858, 0x2e263e, 0x1e182a],
  skarm: n === 1 ? [0xc8e090, 0x86c04a, 0x4c8a36] : n === 2 ? [0xa8ece0, 0x5cc8b8, 0x2a7a78] : [0xe8f8f8, 0x6cc4e4, 0x2a70b0] });
const rost = (P, t, pts) => { if(t.n === 1) for(const [x, y] of pts) P.px(x, y, ROST[3]); };
const glans = (P, t, pts) => { if(t.n === 3) for(const [x, y] of pts) P.px(x, y, KRAM); };
function vikt(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, 1, h, r[0]); P.rect(x, y, w, 1, r[0]); P.rect(x + w - 1, y + 1, 1, h - 1, r[2]); P.rect(x, y + h - 1, w, 1, r[2]); }
function hantelS(P, x, y, r, stor){                       // liten hantel sedd från sidan
  const hh = stor ? 5 : 4, y0 = y + 3 - hh; vikt(P, x, y0, 2, hh, r); vikt(P, x + 5, y0, 2, hh, r); P.rect(x + 2, y0 + (hh >> 1) - 1 + (stor ? 1 : 0), 3, 1, STAL[1]); P.rect(x + 2, y0 + (hh >> 1) + (stor ? 1 : 0), 3, 1, STAL[3]);
}
// spinningcykeln, ritad runt åkarens fotpunkt (ax, ay): sadeln 11 över golvet, styret 16
const EKER = [[0, -3], [2, -2], [3, 0], [2, 2]];               // svänghjulets eker i fyra lägen (a6)
function ritaCykel(P, ax, ay, f, t, fr = 0){
  P.rect(ax - 7, ay - 2, 4, 2, SVART[2]); P.rect(ax + 6, ay - 2, 4, 2, SVART[2]); P.px(ax - 7, ay - 2, SVART[0]); P.px(ax + 6, ay - 2, SVART[0]);
  balk(P, ax - 6, ay - 4, 15, 2, [f[1], f[2]]);
  skiva(P, ax + 5, ay - 8, 4, [SVART[0], SVART[1], SVART[3]]); skiva(P, ax + 5, ay - 8, 2, [f[0], f[1], f[2]]); P.px(ax + 5, ay - 8, STAL[0]);
  { const [ex, ey] = EKER[fr & 3]; P.px(ax + 5 + ex, ay - 8 + ey, STAL[0]); P.px(ax + 5 - ex, ay - 8 - ey, STAL[2]); }   // ekern snurrar
  P.rect(ax - 4, ay - 8, 2, 4, f[1]); P.rect(ax - 3, ay - 8, 1, 4, f[2]);
  P.linje(ax - 2, ay - 5, ax + 1, ay - 6, f[1]);
  P.rect(ax - 6, ay - 10, 6, 2, SVART[1]); P.rect(ax - 6, ay - 10, 5, 1, SVART[0]); P.px(ax - 1, ay - 9, SVART[2]);
  P.rect(ax + 6, ay - 15, 2, 4, STAL[2]); P.rect(ax + 7, ay - 15, 1, 4, STAL[3]);
  P.rect(ax + 4, ay - 17, 5, 2, SVART[1]); P.rect(ax + 4, ay - 17, 4, 1, SVART[0]);
  P.rect(ax + 8, ay - 19, 2, 2, t ? t.skarm[1] : TURK[1]); P.px(ax + 8, ay - 19, KRAM);
  P.px(ax + 1, ay - 5, STAL[1]);
}
const RITA = {
  lada(P, x, y, w, h){ sk(P, x + 1, y + h - 4, w, 5); kloss(P, x + 1, y + 2, w - 2, h - 10, 8, TRA); },
  reception(P, x, y, w, h, t){
    const n = t.n, r = n >= 3 ? [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468] : n === 2 ? [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a] : [0xc89a68, 0xa87a4c, 0x865c38, 0x64422a];
    sk(P, x + 2, y + 27, w - 1, 6);
    // disken: skiva + front med brädor och sockel. Receptionisten står bakom (fötterna i y+14).
    kloss(P, x + 1, y + 9, w - 2, 7, 15, r);
    for(let i = 1; i < 6; i++) P.rect(x + 1 + i * 8, y + 17, 1, 11, r[2]);
    P.rect(x + 1, y + 16, w - 2, 1, n >= 3 ? GULD[1] : r[2]); P.rect(x + 1, y + 28, w - 2, 3, r[3]); P.rect(x + 1, y + 28, w - 2, 1, r[2]);
    if(n === 1){ P.px(x + 6, y + 21, r[3]); P.px(x + 7, y + 22, r[3]); P.px(x + 38, y + 25, r[3]); P.rect(x + 28, y + 12, 3, 1, r[2]); }
    // skylten: gymmets hantel
    const lx = x + w / 2 - 8, ly = y + 18; box(P, lx, ly, 16, 8, n >= 3 ? [SVART[0], SVART[1], SVART[3]] : [TURK[1], TURK[2], TURK[3]]);
    P.rect(lx + 5, ly + 3, 6, 2, KRAM); P.rect(lx + 3, ly + 2, 2, 4, KRAM); P.rect(lx + 11, ly + 2, 2, 4, KRAM); P.rect(lx + 2, ly + 3, 1, 2, VITT[2]); P.rect(lx + 13, ly + 3, 1, 2, VITT[2]);
    P.rect(lx, ly + 8, 16, 1, ORANGE[2]);
    // skärm, kortläsare, ringklocka och växt på disken
    box(P, x + 4, y - 1, 11, 9, [SVART[0], SVART[1], SVART[3]]); P.rect(x + 5, y, 9, 6, t.skarm[2]); P.rect(x + 5, y, 9, 1, t.skarm[0]); P.rect(x + 6, y + 2, 4, 1, t.skarm[0]); P.rect(x + 6, y + 4, 6, 1, t.skarm[1]);
    P.rect(x + 8, y + 8, 3, 2, SVART[2]); P.rect(x + 6, y + 10, 7, 1, SVART[1]);
    box(P, x + 31, y + 6, 5, 6, [SVART[0], SVART[1], SVART[3]]); P.rect(x + 32, y + 7, 3, 2, 0x86c04a); P.px(x + 32, y + 7, 0xc8e090); P.px(x + 33, y + 10, STAL[1]);
    P.rect(x + 24, y + 10, 4, 2, GULD[1]); P.rect(x + 24, y + 10, 3, 1, GULD[0]); P.px(x + 25, y + 9, GULD[2]); P.rect(x + 23, y + 12, 6, 1, GULD[3]);
    vaxt(P, x + 42, y + 13, false);
    if(n >= 3){ P.px(x + 3, y + 10, KRAM); P.px(x + 20, y + 11, KRAM); }
  },
  blipp(P, x, y, w, h, t){
    sk(P, x + 1, y + 11, 15, 4);
    for(const px of [1, 11]){ kloss(P, x + px, y - 6, 4, 2, 17, [STAL[0], STAL[1], STAL[2], STAL[3]]); P.rect(x + px, y - 3, 4, 3, TURK[2]); P.rect(x + px, y - 3, 1, 3, TURK[1]); P.px(x + px + 1, y - 2, px === 1 ? 0x86c04a : KRAM); P.rect(x + px, y + 12, 4, 1, STAL[4]); }
    balk(P, x + 5, y + 1, 6, 2, [ORANGE[1], ORANGE[2]]); P.px(x + 7, y + 1, KRAM); P.px(x + 8, y + 2, ORANGE[3]);
  },
  lopband(P, x, y, w, h, t, trasig, fr = 0){
    const f = t.f, sv = [SVART[0], SVART[1], SVART[3]];
    sk(P, x + 2, y + 28, 15, 5);
    // stolpar och konsol längst bort, sedan däcket mot kameran
    stolpe(P, x + 1, y - 7, 2, 12, [STAL[1], STAL[3]]); stolpe(P, x + 13, y - 7, 2, 12, [STAL[1], STAL[3]]);
    kloss(P, x + 1, y + 1, 14, 3, 2, SVART); P.rect(x + 3, y + 2, 10, 1, f[1]);
    P.rect(x + 1, y + 6, 14, 23, f[1]); P.rect(x + 1, y + 6, 1, 23, f[0]); P.rect(x + 14, y + 6, 1, 23, f[2]); P.rect(x + 2, y + 6, 1, 23, f[1]);
    P.rect(x + 3, y + 6, 10, 22, SVART[2]); P.rect(x + 3, y + 6, 1, 22, SVART[1]); P.rect(x + 12, y + 6, 1, 22, SVART[3]);
    for(let i = 2 - (trasig ? 0 : fr); i < 22; i += 4) if(i >= 0){ P.rect(x + 4, y + 6 + i, 8, 1, SVART[1]); if(!trasig){ P.px(x + 3, y + 6 + i, SVART[0]); P.px(x + 12, y + 6 + i, SVART[1]); } }   // bandet rullar mot löparen; kanterna syns bredvid benen (a6)
    P.rect(x + 3, y + 27, 10, 1, STAL[2]); P.rect(x + 3, y + 6, 10, 1, STAL[3]);
    P.rect(x + 1, y + 29, 14, 3, f[2]); P.rect(x + 1, y + 29, 14, 1, f[1]); P.rect(x + 1, y + 31, 14, 1, f[3]); P.rect(x + 2, y + 31, 2, 1, SVART[3]); P.rect(x + 12, y + 31, 2, 1, SVART[3]);
    rost(P, t, [[x + 1, y + 12], [x + 2, y + 13], [x + 14, y + 20], [x + 13, y + 22], [x + 5, y + 30], [x + 1, y + 25]]);
    glans(P, t, [[x + 1, y + 8], [x + 1, y + 9], [x + 2, y + 29], [x + 13, y + 7]]);
    if(!trasig){
      box(P, x + 1, y - 13, 14, 6, sv); P.rect(x + 3, y - 12, 7, 3, t.skarm[1]); P.rect(x + 3, y - 12, 7, 1, t.skarm[0]); P.px(x + 4, y - 11, KRAM); P.rect(x + 6, y - 10, 3, 1, t.skarm[2]);
      P.px(x + 11, y - 12, f[1]); P.px(x + 12, y - 12, KRAM); P.px(x + 11, y - 10, PAL.rod[1]); P.px(x + 12, y - 10, f[0]); P.rect(x + 1, y - 7, 14, 1, f[2]);
    } else {
      // trasigt: sned konsol med svart, sprucken skärm, uppfläkt band, varningsband och rök
      for(let i = 0; i < 14; i++){ const dy = i < 5 ? 0 : i < 10 ? 1 : 2; P.rect(x + 1 + i, y - 13 + dy, 1, 6, i === 0 ? sv[0] : i === 13 ? sv[2] : sv[1]); P.px(x + 1 + i, y - 13 + dy, sv[0]); P.px(x + 1 + i, y - 8 + dy, sv[2]); }
      P.rect(x + 3, y - 12, 7, 4, SVART[3]); P.linje(x + 4, y - 12, x + 7, y - 9, STAL[1]); P.linje(x + 7, y - 9, x + 9, y - 10, STAL[1]); P.px(x + 6, y - 12, STAL[2]); P.px(x + 11, y - 10, PAL.rod[1]); P.px(x + 12, y - 9, PAL.rod[2]);
      P.rect(x + 5, y + 12, 5, 4, STAL[3]); P.rect(x + 6, y + 13, 3, 1, STAL[1]); P.rect(x + 4, y + 11, 3, 1, GUMMI[0]); P.px(x + 3, y + 10, GUMMI[0]); P.rect(x + 8, y + 16, 3, 1, GUMMI[0]); P.px(x + 11, y + 17, GUMMI[0]); P.px(x + 9, y + 11, SVART[3]); P.px(x + 4, y + 16, SVART[3]);
      for(let i = 0; i < 14; i++){ const yy = y + 19 + Math.round(i * 0.45), c = (i >> 1) % 2 ? SVART[2] : GULD[1]; P.px(x + 1 + i, yy, c); P.px(x + 1 + i, yy + 1, (i >> 1) % 2 ? SVART[3] : GULD[2]); }
      for(const [sx, sy, c] of [[9, -2, VITT[1]], [10, -3, VITT[0]], [11, -3, VITT[1]], [10, -2, VITT[2]], [12, -5, VITT[1]], [13, -6, VITT[0]], [12, -6, VITT[2]], [11, 0, VITT[2]]]) P.px(x + sx, y + sy, c);
      P.px(x + 6, y + 3, GULD[0]); P.px(x + 5, y + 4, ORANGE[1]); P.px(x + 7, y + 5, GULD[1]);
    }
  },
  bank(P, x, y, w, h, t){
    const f = t.f, d = t.dyna, st = [STAL[1], STAL[2], STAL[3]];
    sk(P, x + 1, y + 23, 15, 5); sk(P, x, y + 6, 4, 4); sk(P, x + 12, y + 6, 4, 4);
    // ställningen bakom huvudet: krokarna sitter i y+3, där stången hamnar i toppläget
    P.rect(x, y + 7, 4, 2, SVART[2]); P.rect(x + 12, y + 7, 4, 2, SVART[2]);
    stolpe(P, x + 1, y - 8, 2, 16, [f[0], f[2]]); stolpe(P, x + 13, y - 8, 2, 16, [f[1], f[3]]);
    P.rect(x + 3, y + 3, 1, 2, STAL[1]); P.px(x + 3, y + 5, STAL[3]); P.rect(x + 12, y + 3, 1, 2, STAL[1]); P.px(x + 12, y + 5, STAL[3]);
    P.rect(x, y - 9, 4, 1, SVART[1]); P.rect(x + 12, y - 9, 4, 1, SVART[1]);
    balk(P, x + 3, y - 4, 10, 2, [st[1], st[2]]);
    // viktskivor på pinnarna
    vikt(P, x - 1, y - 5, 2, 7, [SVART[0], SVART[1], SVART[3]]); vikt(P, x + 15, y - 5, 2, 7, [TURK[1], TURK[2], TURK[3]]);
    // bänken: dyna ovanpå, gavel och ben mot kameran
    P.rect(x + 4, y + 23, 2, 3, STAL[3]); P.rect(x + 10, y + 23, 2, 3, STAL[3]); balk(P, x + 3, y + 25, 10, 2, [f[1], f[3]]);
    P.rect(x + 3, y - 2, 10, 22, d[1]); P.rect(x + 3, y - 2, 10, 1, d[0]); P.rect(x + 3, y - 2, 1, 22, d[0]); P.rect(x + 12, y - 1, 1, 21, d[2]);
    P.rect(x + 3, y + 6, 10, 1, d[2]); P.rect(x + 4, y + 7, 8, 1, d[0]);
    P.rect(x + 3, y + 20, 10, 3, d[2]); P.rect(x + 3, y + 22, 10, 1, d[3]); P.rect(x + 3, y + 20, 10, 1, f[1]);
    if(t.n === 1){ P.rect(x + 7, y + 12, 3, 2, VITT[2]); P.px(x + 7, y + 12, VITT[1]); P.px(x + 5, y + 16, d[3]); P.px(x + 6, y + 17, d[3]); }
    if(t.n === 3){ P.rect(x + 4, y - 1, 1, 20, GULD[1]); P.rect(x + 11, y - 1, 1, 20, GULD[2]); }
    rost(P, t, [[x + 1, y - 2], [x + 2, y + 2], [x + 14, y - 5], [x + 13, y + 1]]); glans(P, t, [[x + 1, y - 7], [x + 1, y - 6], [x + 13, y - 7]]);
  },
  hantel(P, x, y, w, h, t){
    const f = t.f, gm = [GUMMI[0], GUMMI[1], GUMMI[2]];
    matta(P, x + 1, y + 15, w - 2, 17, gm); P.rect(x + 3, y + 17, w - 6, 1, GUMMI[2]); P.rect(x + 3, y + 29, w - 6, 1, GUMMI[0]);
    for(let i = 0; i < 4; i++) P.px(x + 6 + i * 7, y + 22 + (i % 2) * 4, GUMMI[2]);
    sk(P, x + 1, y + 10, 31, 5);
    // ställ i tre plan
    stolpe(P, x + 1, y - 12, 2, 25, [f[0], f[2]]); stolpe(P, x + 29, y - 12, 2, 25, [f[1], f[3]]);
    P.rect(x, y + 12, 4, 2, SVART[2]); P.rect(x + 28, y + 12, 4, 2, SVART[2]);
    const rad = [[y - 9, [TURK[1], TURK[2], TURK[3]], false], [y - 2, [ORANGE[1], ORANGE[2], ORANGE[3]], false], [y + 5, [SVART[0], SVART[1], SVART[3]], true]];
    for(const [ry, r, stor] of rad){
      kloss(P, x + 3, ry + 3, 26, 2, 2, [STAL[1], STAL[2], STAL[3], STAL[4]]);
      for(let i = 0; i < 3; i++) hantelS(P, x + 4 + i * 9, ry, i === 2 && !stor ? [f[0], f[1], f[2]] : r, stor);
    }
    rost(P, t, [[x + 1, y - 4], [x + 2, y + 3], [x + 30, y - 8], [x + 29, y + 6]]); glans(P, t, [[x + 1, y - 10], [x + 1, y - 9], [x + 29, y - 10]]);
  },
  rodd(P, x, y, w, h, t, _, fr = 0){
    const f = t.f;
    sk(P, x + 2, y + 12, 30, 4);
    P.rect(x + 1, y + 12, 3, 2, SVART[2]); P.rect(x + 21, y + 13, 10, 1, SVART[2]);
    balk(P, x + 2, y + 10, 22, 2, [STAL[1], STAL[3]]); P.rect(x + 2, y + 10, 22, 1, STAL[0]);
    // sits (i viloläget), fotplatta, svänghjul och skärm
    { const sx = x + 11 + [0, -2, -4, -2][fr]; P.rect(sx, y + 8, 5, 2, t.dyna[1]); P.rect(sx, y + 8, 5, 1, t.dyna[0]); }   // sitsen glider med roddaren (a6)
    P.linje(x + 21, y + 10, x + 23, y + 5, SVART[1]); P.linje(x + 22, y + 10, x + 24, y + 5, SVART[2]); P.px(x + 22, y + 7, f[1]);
    skiva(P, x + 27, y + 6, 5, [f[0], f[1], f[2]]); skiva(P, x + 27, y + 6, 3, [STAL[1], STAL[2], STAL[4]]); P.px(x + 27, y + 6, SVART[2]);
    for(const [ex, ey] of fr & 1 ? [[-1, -1], [1, 1], [1, -1], [-1, 1]].map(([a, b]) => [a * 2, b * 2]) : [[-2, 0], [2, 0], [0, -2], [0, 2]]) P.px(x + 27 + ex, y + 6 + ey, STAL[4]);   // svänghjulet snurrar (a6)
    P.rect(x + 24, y + 11, 7, 2, f[2]); P.rect(x + 24, y + 11, 7, 1, f[1]);
    P.linje(x + 25, y + 1, x + 23, y - 4, STAL[2]); box(P, x + 20, y - 8, 6, 5, [SVART[0], SVART[1], SVART[3]]); P.rect(x + 21, y - 7, 4, 3, t.skarm[1]); P.rect(x + 21, y - 7, 4, 1, t.skarm[0]);
    P.rect(x + 22, y + 2, 1, 3, STAL[3]); P.px(x + 23, y + 3, STAL[2]);
    rost(P, t, [[x + 24, y + 9], [x + 30, y + 8], [x + 8, y + 11]]); glans(P, t, [[x + 24, y + 3], [x + 25, y + 2]]);
  },
  cykel(P, x, y, w, h, t, _, fr = 0){
    sk(P, x + 1, y + 12, 16, 4);
    ritaCykel(P, x + 7, y + 16, t.f, t, fr);
    rost(P, t, [[x + 4, y + 11], [x + 13, y + 7]]); glans(P, t, [[x + 9, y + 6], [x + 3, y + 11]]);
  },
  knaboj(P, x, y, w, h, t){
    const f = t.f, gm = [GUMMI[0], GUMMI[1], GUMMI[2]], tr = [0xe8c08a, 0xd0a06c, 0xb08050];
    // lyftplattform: gummi på sidorna, trä i mitten
    matta(P, x + 1, y + 11, w - 2, 21, gm); box(P, x + 9, y + 12, 14, 19, tr); for(let i = 1; i < 4; i++) P.rect(x + 9, y + 12 + i * 5, 14, 1, tr[2]);
    sk(P, x + 5, y + 10, 24, 4);
    // ställningen: två stolpar med krokar i axelhöjd, toppbalk och viktförvaring
    P.rect(x + 4, y + 11, 7, 2, SVART[2]); P.rect(x + 21, y + 11, 7, 2, SVART[2]);
    stolpe(P, x + 6, y - 24, 3, 36, f); stolpe(P, x + 23, y - 24, 3, 36, f);
    for(let i = 0; i < 6; i++){ P.px(x + 7, y - 18 + i * 5, f[3] || f[2]); P.px(x + 24, y - 18 + i * 5, f[3] || f[2]); }
    balk(P, x + 6, y - 25, 20, 3, f); box(P, x + 12, y - 25, 8, 3, [VITT[0], VITT[1], VITT[2]]); P.rect(x + 14, y - 24, 4, 1, ORANGE[2]);
    balk(P, x + 9, y - 10, 14, 2, [STAL[2], STAL[3]]);
    P.rect(x + 4, y + 5, 2, 2, STAL[1]); P.px(x + 4, y + 7, STAL[3]); P.px(x + 5, y + 7, STAL[3]); P.rect(x + 26, y + 5, 2, 2, STAL[1]); P.px(x + 26, y + 7, STAL[3]); P.px(x + 27, y + 7, STAL[3]);
    balk(P, x + 9, y + 9, 3, 2, [STAL[1], STAL[3]]); balk(P, x + 20, y + 9, 3, 2, [STAL[1], STAL[3]]);
    vikt(P, x + 2, y - 16, 3, 9, [TURK[1], TURK[2], TURK[3]]); vikt(P, x + 3, y - 4, 2, 7, [SVART[0], SVART[1], SVART[3]]);
    vikt(P, x + 27, y - 16, 3, 9, [ORANGE[1], ORANGE[2], ORANGE[3]]); vikt(P, x + 27, y - 4, 2, 7, [SVART[0], SVART[1], SVART[3]]);
    rost(P, t, [[x + 6, y - 12], [x + 7, y - 3], [x + 25, y - 20], [x + 24, y + 4], [x + 10, y - 24]]); glans(P, t, [[x + 6, y - 22], [x + 6, y - 21], [x + 23, y - 22], [x + 8, y - 25]]);
  },
  kabel(P, x, y, w, h, t){
    const f = t.f, gm = [GUMMI[0], GUMMI[1], GUMMI[2]];
    matta(P, x + 3, y + 13, w - 6, 18, gm); P.rect(x + 6, y + 28, w - 12, 1, GUMMI[0]);
    sk(P, x + 1, y + 10, 31, 4);
    for(const tx of [x + 1, x + 26]){
      P.rect(tx - 1, y + 10, 7, 3, SVART[2]); P.rect(tx - 1, y + 10, 7, 1, SVART[1]);
      P.rect(tx, y - 24, 5, 35, f[1]); P.rect(tx, y - 24, 1, 35, f[0]); P.rect(tx + 4, y - 24, 1, 35, f[2]);
      P.rect(tx + 1, y - 22, 3, 31, SVART[3]);
      P.rect(tx + 1, y - 22, 1, 14, STAL[2]); P.rect(tx + 3, y - 22, 1, 14, STAL[3]); P.rect(tx + 2, y - 22, 1, 13, STAL[4]);
      for(let i = 0; i < 9; i++) P.rect(tx + 1, y - 8 + i * 2, 3, 1, i % 2 ? SVART[1] : SVART[0]);
      P.px(tx + 2, y - 2, GULD[1]); P.px(tx + 2, y - 8, f[0]);
    }
    balk(P, x + 1, y - 27, 30, 3, f); box(P, x + 11, y - 27, 10, 3, [VITT[0], VITT[1], VITT[2]]); P.rect(x + 13, y - 26, 6, 1, TURK[2]);
    P.rect(x + 9, y - 24, 2, 2, SVART[1]); P.rect(x + 21, y - 24, 2, 2, SVART[1]);
    // trissorna i axelhöjd (y+8): dit går figurens vajrar
    for(const [px, s] of [[x + 6, 1], [x + 26, -1]]){ skiva(P, px, y + 8, 2, [STAL[0], STAL[2], STAL[4]]); P.px(px, y + 8, SVART[2]);
      P.rect(px + s, y + 10, 1, 3, STAL[3]); P.rect(px + s - 1, y + 13, 3, 1, SVART[1]); P.px(px + s - 1, y + 14, f[1]); P.px(px + s + 1, y + 14, f[1]); P.px(px + s, y + 15, f[2]); }
    rost(P, t, [[x + 1, y - 10], [x + 2, y + 2], [x + 30, y - 18], [x + 27, y + 5], [x + 5, y - 26]]); glans(P, t, [[x + 1, y - 22], [x + 1, y - 21], [x + 26, y - 22], [x + 3, y - 27]]);
  },
  sack(P, x0, y, w, h, t, _, fr = 0){
    const f = t.f, gm = [GUMMI[0], GUMMI[1], GUMMI[2]];
    let x = x0;   // ställningen står still; säcken och nedre kedjan gungar en bildpunkt åt sidorna (a6)
    const s = t.n >= 3 ? [0x6a5c60, 0x4a3e44, 0x34282e, 0x241a20] : t.n === 2 ? PAL.rod : [0xc89468, 0xa87448, 0x865634, 0x603c24];
    matta(P, x + 1, y + 3, w - 2, 12, gm);
    sk(P, x + 16, y + 11, 16, 4);
    // ställning: tung fot, stolpe till höger och arm ut över säcken
    kloss(P, x + 17, y + 9, 14, 2, 3, SVART); stolpe(P, x + 27, y - 28, 3, 38, f);
    balk(P, x + 19, y - 29, 11, 3, f); P.linje(x + 26, y - 22, x + 23, y - 26, f[2]); P.linje(x + 26, y - 21, x + 22, y - 26, f[1]);
    const sw = [0, 1, 0, -1][fr];
    P.rect(x + 22, y - 26, 1, 2, STAL[2]); P.rect(x + 22, y - 24, 1, 2, STAL[3]); P.rect(x + 22 + sw, y - 22, 1, 2, STAL[1]);
    x = x0 + sw;
    // säcken
    P.rect(x + 18, y - 19, 9, 24, s[1]); P.rect(x + 19, y - 20, 7, 1, s[1]); P.rect(x + 19, y + 5, 7, 1, s[2]);
    P.rect(x + 18, y - 19, 2, 24, s[0]); P.rect(x + 19, y - 20, 2, 1, s[0]); P.rect(x + 25, y - 19, 2, 24, s[2]); P.rect(x + 26, y - 18, 1, 22, s[3]);
    P.rect(x + 18, y - 15, 9, 2, s[3]); P.rect(x + 18, y - 15, 2, 1, s[2]); P.rect(x + 18, y, 9, 2, s[3]); P.rect(x + 18, y, 2, 1, s[2]);
    P.rect(x + 21, y - 21, 3, 1, STAL[3]);
    if(t.n === 1){ P.rect(x + 20, y - 9, 5, 2, VITT[2]); P.rect(x + 20, y - 9, 4, 1, VITT[1]); P.px(x + 23, y - 5, s[3]); P.px(x + 22, y - 4, s[3]); }
    else { P.rect(x + 20, y - 10, 5, 5, t.n === 3 ? GULD[1] : KRAM); P.rect(x + 21, y - 9, 3, 3, t.n === 3 ? GULD[2] : PAL.rod[2]); P.px(x + 20, y - 10, t.n === 3 ? GULD[0] : KRAM); }
    if(t.n === 3){ P.rect(x + 18, y - 15, 9, 1, GULD[1]); P.rect(x + 18, y, 9, 1, GULD[1]); }
    x = x0;
    rost(P, t, [[x + 27, y - 12], [x + 28, y - 2], [x + 22, y - 28]]); glans(P, t, [[x + 27, y - 26], [x + 27, y - 25], [x + 20, y - 29]]);
  },
  pullup(P, x, y, w, h, t){
    const f = t.f, gm = [GUMMI[0], GUMMI[1], GUMMI[2]];
    matta(P, x + 5, y + 5, 22, 10, gm);
    sk(P, x + 1, y + 11, 31, 4);
    for(const px of [x + 2, x + 27]){ P.rect(px - 2, y + 11, 7, 3, SVART[2]); P.rect(px - 2, y + 11, 7, 1, SVART[1]); stolpe(P, px, y - 11, 3, 23, f); P.px(px + 1, y - 4, f[3] || f[2]); P.px(px + 1, y + 3, f[3] || f[2]); }
    // stången sitter 25 bildpunkter över medlemmens fotpunkt (y+17)
    balk(P, x + 2, y - 9, 28, 2, [STAL[0], STAL[2]]); P.rect(x + 9, y - 9, 3, 2, SVART[1]); P.rect(x + 20, y - 9, 3, 2, SVART[1]); P.rect(x + 9, y - 9, 3, 1, SVART[0]); P.rect(x + 20, y - 9, 3, 1, SVART[0]);
    P.linje(x + 5, y - 4, x + 8, y - 7, f[2]); P.linje(x + 26, y - 4, x + 23, y - 7, f[2]);
    P.rect(x + 1, y - 12, 5, 1, SVART[1]); P.rect(x + 26, y - 12, 5, 1, SVART[1]);
    // kritskål
    box(P, x + 22, y + 9, 4, 4, [VITT[0], VITT[1], VITT[3]]); P.rect(x + 23, y + 9, 2, 1, KRAM);
    rost(P, t, [[x + 2, y - 2], [x + 3, y + 6], [x + 28, y - 8], [x + 29, y + 1]]); glans(P, t, [[x + 2, y - 9], [x + 2, y - 8], [x + 27, y - 9]]);
  },
  rigg(P, x, y, w, h, t){
    const f = t.f, gm = [GUMMI[0], GUMMI[1], GUMMI[2]];
    matta(P, x + 1, y + 8, w - 2, 23, gm); for(let i = 1; i < 3; i++) P.rect(x + i * 16, y + 9, 1, 21, GUMMI[2]);
    sk(P, x + 1, y + 11, 47, 4);
    for(const px of [x + 1, x + 23, x + 44]){ P.rect(px - 1, y + 11, 5, 3, SVART[2]); P.rect(px - 1, y + 11, 5, 1, SVART[1]); stolpe(P, px, y - 14, 3, 26, f); P.px(px + 1, y - 6, f[3] || f[2]); P.px(px + 1, y + 2, f[3] || f[2]); }
    balk(P, x + 1, y - 15, 46, 3, f); box(P, x + 9, y - 15, 9, 3, [VITT[0], VITT[1], VITT[2]]); P.rect(x + 11, y - 14, 5, 1, ORANGE[2]);
    // pull-up-stången i vänstra facket, 25 över fotpunkten (y+17)
    balk(P, x + 4, y - 9, 19, 2, [STAL[0], STAL[2]]); P.rect(x + 6, y - 9, 3, 2, SVART[1]); P.rect(x + 18, y - 9, 3, 2, SVART[1]); P.rect(x + 6, y - 9, 3, 1, SVART[0]); P.rect(x + 18, y - 9, 3, 1, SVART[0]);
    // ringar och dipsräcken i högra facket
    for(const rx of [x + 30, x + 37]){ P.rect(rx, y - 12, 1, 11, VITT[2]); P.rect(rx, y - 12, 1, 4, VITT[1]); P.rect(rx - 1, y - 3, 4, 1, TRA[0]); P.rect(rx - 1, y + 2, 4, 1, TRA[3]); P.rect(rx - 2, y - 2, 1, 4, TRA[0]); P.rect(rx + 3, y - 2, 1, 4, TRA[3]); }
    balk(P, x + 39, y + 4, 5, 2, [STAL[1], STAL[3]]); balk(P, x + 26, y + 4, 4, 2, [STAL[1], STAL[3]]);
    // kettlebell och låda längst fram till vänster
    kloss(P, x + 3, y + 21, 9, 3, 5, [TRA[0], TRA[1], TRA[2], TRA[3]]); P.rect(x + 5, y + 25, 5, 2, TRA[3]); P.px(x + 5, y + 25, TRA[2]);
    skiva(P, x + 16, y + 27, 3, [SVART[0], SVART[1], SVART[3]]); P.rect(x + 15, y + 22, 3, 1, SVART[1]); P.px(x + 14, y + 23, SVART[1]); P.px(x + 18, y + 23, SVART[2]); P.rect(x + 15, y + 27, 3, 1, f[1]);
    rost(P, t, [[x + 1, y - 3], [x + 2, y + 5], [x + 24, y - 10], [x + 45, y - 1], [x + 30, y - 14]]); glans(P, t, [[x + 1, y - 12], [x + 1, y - 11], [x + 23, y - 12], [x + 44, y - 12], [x + 3, y - 15]]);
  },
  yoga(P, x, y, w, h, t){
    const g = [0xfaeac4, 0xf0d8a6, 0xdcbc86, 0xbc9a66], pp = PAL.papper;
    // golv av ljus bambu på längden, med mörk ram
    P.rect(x, y, w, h, TRA[3]); P.rect(x + 1, y + 1, w - 2, h - 2, g[1]);
    for(let i = 1; i < 8; i++){ P.rect(x + i * 6 - 1, y + 1, 1, h - 2, g[2]); P.rect(x + i * 6, y + 1, 1, h - 2, g[0]); }
    for(let i = 0; i < 8; i++) P.rect(x + 3 + i * 6, y + 8 + ((i * 17) % 30), 1, 3, g[2]);
    P.rect(x + 1, y + h - 2, w - 2, 1, g[2]);
    // skärmvägg av papper längst bak
    P.rect(x, y - 13, w, 15, TRA[2]); P.rect(x, y - 13, w, 1, TRA[0]); P.rect(x, y - 13, 1, 15, TRA[1]); P.rect(x + w - 1, y - 12, 1, 14, TRA[4]); P.rect(x, y, w, 2, TRA[3]);
    for(let i = 0; i < 4; i++){ const px = x + 2 + i * 11; P.rect(px, y - 11, 10, 10, pp[0]); P.rect(px, y - 11, 10, 1, KRAM); P.rect(px + 4, y - 11, 1, 10, pp[2]); P.rect(px + 9, y - 11, 1, 10, pp[2]); P.rect(px, y - 6, 10, 1, pp[2]); P.rect(px, y - 2, 10, 1, pp[1]); }
    P.ellips(x + 7, y - 6, 3, 3, ORANGE[1]); P.px(x + 6, y - 8, ORANGE[0]); P.px(x + 9, y - 4, ORANGE[2]);
    // mattor: lärarens längst fram vid väggen, fyra till medlemmarna
    const mt = (cx, cy, r) => { matta(P, cx - 10, cy - 5, 20, 9, r); P.rect(cx - 8, cy - 4, 1, 7, r[0]); P.rect(cx + 7, cy - 4, 1, 7, r[2]); P.rect(cx - 5, cy - 2, 10, 1, r[0]); };
    mt(x + 24, y + 8, [ORANGE[0], ORANGE[1], ORANGE[3]]);
    mt(x + 12, y + 20, [PAL.lila[0], PAL.lila[1], PAL.lila[2]]); mt(x + 36, y + 20, [TURK[0], TURK[1], TURK[3]]);
    mt(x + 12, y + 43, [0xc0e490, 0x8cc460, 0x5c9a44]); mt(x + 36, y + 43, [0xffc8d8, 0xf592b8, 0xd0648e]);
    // korg med rullade mattor, växt och ljuslykta
    kloss(P, x + 2, y + 5, 8, 2, 5, [TRA[0], TRA[1], TRA[2], TRA[3]]); skiva(P, x + 4, y + 4, 2, [TURK[0], TURK[1], TURK[3]]); skiva(P, x + 8, y + 3, 2, [PAL.lila[0], PAL.lila[1], PAL.lila[2]]);
    vaxt(P, x + 43, y + 10, false);
    box(P, x + 22, y + 29, 5, 5, [GULD[0], GULD[1], GULD[3]]); P.rect(x + 23, y + 30, 3, 3, KRAM); P.px(x + 24, y + 31, ORANGE[1]); P.rect(x + 23, y + 28, 3, 1, TRA[3]);
    if(t.n >= 2){ for(const [cx, cy] of [[x + 1, y + 1], [x + w - 3, y + 1], [x + 1, y + h - 3], [x + w - 3, y + h - 3]]) P.rect(cx, cy, 2, 2, t.f[1]); }
  },
  pump(P, x, y, w, h, t){
    const g = [0xdc9c6c, 0xc47e50, 0xa8643c, 0x864a2c];
    // sviktande trägolv i breda brädor, mörk ram
    P.rect(x, y, w, h, SVART[2]); P.rect(x + 1, y + 1, w - 2, h - 2, g[1]);
    for(let r = 0; r < 6; r++){ P.rect(x + 1, y + 8 + r * 8 - 1, w - 2, 1, g[2]); P.rect(x + 1, y + 8 + r * 8, w - 2, 1, g[0]); for(let k = 0; k < 3; k++) P.rect(x + 8 + ((r * 13 + k * 23) % (w - 12)), y + 1 + r * 8, 1, 7, g[2]); }
    P.rect(x + 1, y + 1, w - 2, 1, g[0]); P.rect(x + 1, y + h - 2, w - 2, 1, g[2]);
    // spegelvägg med stång längst bak
    P.rect(x, y - 14, w, 16, TRA[3]); P.rect(x, y - 14, w, 1, TRA[1]); P.rect(x, y, w, 2, TRA[4]);
    for(let i = 0; i < 4; i++){ const px = x + 1 + i * 16; P.rect(px, y - 13, 15, 12, GLAS[1]); P.rect(px, y - 13, 15, 2, GLAS[0]); P.rect(px, y - 4, 15, 3, GLAS[2]); P.linje(px + 3, y - 5, px + 8, y - 11, GLAS[0]); P.linje(px + 5, y - 4, px + 11, y - 11, GLAS[0]); P.rect(px + 14, y - 13, 1, 12, GLAS[2]); }
    balk(P, x + 1, y - 3, w - 2, 2, [TRA[0], TRA[2]]);
    // instruktörens scen
    kloss(P, x + 19, y + 4, 26, 9, 2, [SVART[0], SVART[1], SVART[2], SVART[3]]); P.rect(x + 19, y + 13, 26, 1, ORANGE[2]); P.rect(x + 21, y + 6, 22, 1, SVART[1]);
    // stegbrädor under medlemmarna
    for(const [ax, ay] of [[14, 27], [32, 27], [50, 27], [22, 43], [42, 43]]){
      sk(P, x + ax - 8, y + ay, 17, 3);
      kloss(P, x + ax - 8, y + ay - 4, 16, 4, 2, [STAL[2], STAL[3], STAL[4], SVART[3]]); P.rect(x + ax - 6, y + ay - 3, 12, 1, STAL[3]); P.rect(x + ax - 6, y + ay - 1, 12, 1, STAL[3]);
      P.rect(x + ax - 8, y + ay, 3, 2, t.n >= 3 ? GULD[1] : TURK[2]); P.rect(x + ax + 5, y + ay, 3, 2, t.n >= 3 ? GULD[2] : TURK[3]); }
    // ställ med stänger och viktskivor, högtalare
    kloss(P, x + 2, y + 5, 14, 2, 6, [STAL[1], STAL[2], STAL[3], STAL[4]]);
    for(let i = 0; i < 3; i++){ const c = [PAL.rod, TURK, GULD][i], by = y - 1 + i * 2; P.rect(x + 3, by, 12, 1, STAL[1]); P.rect(x + 3, by - 1, 2, 3, c[1]); P.rect(x + 13, by - 1, 2, 3, c[2]); P.px(x + 3, by - 1, c[0]); }
    box(P, x + 50, y - 9, 11, 20, [SVART[0], SVART[1], SVART[3]]); skiva(P, x + 55, y - 3, 3, [SVART[1], SVART[2], SVART[3]]); P.px(x + 55, y - 3, ORANGE[2]); P.px(x + 54, y - 4, ORANGE[0]); skiva(P, x + 55, y + 5, 2, [SVART[1], SVART[2], SVART[3]]); P.px(x + 55, y + 5, ORANGE[2]); P.px(x + 59, y - 8, 0x86c04a);
    sk(P, x + 50, y + 9, 13, 3);
  },
  spin(P, x, y, w, h, t, _, fr = 0){
    const g = [0x74647c, 0x584a62, 0x44384e, 0x30263a];
    // mörkt gummigolv med ljuslist runt om och färgade ljusfläckar
    P.rect(x, y, w, h, g[3]); P.rect(x + 1, y + 1, w - 2, h - 2, g[1]); P.rect(x + 1, y + 1, w - 2, 1, g[0]); P.rect(x + 1, y + h - 2, w - 2, 1, g[2]);
    for(let i = 1; i < 4; i++) P.rect(x + i * 16, y + 2, 1, h - 4, g[2]); for(let j = 1; j < 3; j++) P.rect(x + 2, y + j * 16, w - 4, 1, g[2]);
    P.ram(x + 2, y + 3, w - 4, h - 5, PAL.lila[2]); for(let i = 0; i < 8; i++){ P.px(x + 5 + i * 8, y + 3, PAL.lila[0]); P.px(x + 8 + i * 7, y + h - 3, TURK[1]); }
    P.ellips(x + 17, y + 36, 9, 3, mix(g[1], TURK[2], 0.35)); P.ellips(x + 40, y + 24, 8, 3, mix(g[1], ORANGE[2], 0.3)); P.ellips(x + 28, y + 12, 7, 2, mix(g[1], PAL.lila[1], 0.4));
    // bakvägg: mörk med ljusramp, pulskurva på skärmen och högtalare
    P.rect(x, y - 14, w, 16, SVART[2]); P.rect(x, y - 14, w, 1, SVART[0]); P.rect(x, y, w, 2, SVART[3]);
    for(let i = 0; i < 10; i++){ const c = [GULD[1], TURK[1], ORANGE[1], PAL.rod[0], PAL.lila[0]][i % 5]; P.px(x + 4 + i * 6, y - 12, c); P.px(x + 4 + i * 6, y - 11, mix(c, SVART[2], 0.6)); }
    box(P, x + 17, y - 9, 24, 8, [SVART[1], 0x2a2440, SVART[3]]); let py = y - 4; for(let i = 0; i < 20; i++){ const d = [0, 0, -1, -3, 2, 0, 0, 0, -1, -4, 3, 0][i % 12]; P.px(x + 19 + i, py + d, i % 12 > 1 && i % 12 < 5 || i % 12 > 7 && i % 12 < 11 ? ORANGE[1] : TURK[1]); }
    box(P, x + 3, y - 12, 10, 18, [SVART[0], SVART[1], SVART[3]]); skiva(P, x + 8, y - 6, 3, [SVART[1], SVART[2], SVART[3]]); P.px(x + 8, y - 6, PAL.lila[1]); P.px(x + 7, y - 7, PAL.lila[0]); skiva(P, x + 8, y + 1, 2, [SVART[1], SVART[2], SVART[3]]); P.px(x + 8, y + 1, PAL.lila[1]);
    // instruktörens podium uppe till höger
    kloss(P, x + 46, y + 7, 17, 9, 2, [STAL[2], STAL[3], STAL[4], SVART[3]]); P.rect(x + 46, y + 16, 17, 1, ORANGE[2]);
    // cyklarna står där platserna i data.js ligger
    ritaCykel(P, x + 56, y + 14, ORANGE, t, fr);
    for(const [ax, ay] of [[10, 30], [26, 30], [42, 30], [18, 46], [34, 46]]){ sk(P, x + ax - 6, y + ay - 3, 16, 3); ritaCykel(P, x + ax, y + ay, t.n === 1 ? TURK : t.f, t, fr + ax); }
  },
  hyrox(P, x, y, w, h, t){
    const g = [0x7ccca4, 0x52ac86, 0x3c8c6e, 0x2c6c56], f = t.f;
    // konstgräs med banlinjer, startrutor och meterstreck
    P.rect(x, y, w, h, g[3]); P.rect(x + 1, y + 1, w - 2, h - 2, g[1]);
    for(let i = 0; i < 40; i++){ const px = x + 2 + Math.floor(hash(i, 3, 11) * (w - 4)), py = y + 2 + Math.floor(hash(i, 5, 12) * (h - 4)); P.px(px, py, i % 3 ? g[2] : g[0]); }
    P.rect(x + 1, y + 2, w - 2, 1, KRAM); P.rect(x + 1, y + 15, w - 2, 1, KRAM); P.rect(x + 1, y + h - 3, w - 2, 1, KRAM);
    for(let i = 1; i < 8; i++){ P.rect(x + i * 8, y + 3, 1, 2, KRAM); P.rect(x + i * 8, y + h - 5, 1, 2, KRAM); }
    for(let j = 0; j < 13; j++) for(let i = 0; i < 2; i++) P.px(x + 1 + i, y + 3 + j * 2 + i, SVART[2]), P.px(x + 1 + i, y + 4 + j * 2 - i + (i ? 1 : 0), KRAM);
    P.rect(x + w - 3, y + 3, 2, h - 6, ORANGE[2]); P.rect(x + w - 3, y + 3, 1, h - 6, ORANGE[1]);
    // släden: handtagen står i x+22, dit medlemmens händer når
    sk(P, x + 20, y + 19, 12, 3);
    kloss(P, x + 20, y + 15, 10, 3, 3, [STAL[2], STAL[3], STAL[4], SVART[3]]); P.rect(x + 19, y + 20, 12, 1, STAL[1]);
    stolpe(P, x + 22, y + 7, 2, 9, [STAL[0], STAL[2]]); stolpe(P, x + 28, y + 7, 2, 9, [STAL[1], STAL[3]]); P.rect(x + 22, y + 7, 2, 2, SVART[1]); P.rect(x + 28, y + 7, 2, 2, SVART[1]);
    for(let i = 0; i < 3; i++) vikt(P, x + 24, y + 12 - i * 2, 4, 2, i === 1 ? [f[0], f[1], f[2]] : [SVART[0], SVART[1], SVART[3]]);
    // wall ball-målet, bollar, klocka, sandsäck och kettlebells
    stolpe(P, x + 58, y - 20, 2, 26, [STAL[1], STAL[3]]); P.rect(x + 56, y + 5, 6, 2, SVART[2]);
    skiva(P, x + 58, y - 20, 5, [ORANGE[0], ORANGE[2], ORANGE[3]]); skiva(P, x + 58, y - 20, 3, [KRAM, VITT[1], VITT[2]]); P.px(x + 58, y - 20, ORANGE[2]);
    skiva(P, x + 51, y + 6, 3, [SVART[0], SVART[1], SVART[3]]); P.rect(x + 49, y + 6, 5, 1, ORANGE[2]); skiva(P, x + 45, y + 7, 2, [TURK[0], TURK[2], TURK[3]]);
    sk(P, x + 48, y + 8, 8, 2);
    box(P, x + 3, y - 10, 13, 8, [SVART[0], SVART[1], SVART[3]]); for(const dx of [1, 4, 8, 11]) P.rect(x + 3 + dx, y - 8, 2, 4, PAL.rod[1]); P.px(x + 10, y - 7, PAL.rod[0]); P.px(x + 10, y - 5, PAL.rod[0]); P.px(x + 4, y - 8, PAL.rod[0]);
    P.rect(x + 5, y - 2, 1, 6, STAL[3]); P.rect(x + 13, y - 2, 1, 6, STAL[3]);
    matta(P, x + 4, y + 25, 10, 4, [ROST[0], ROST[1], ROST[3]]); P.rect(x + 8, y + 25, 2, 4, ROST[2]); P.px(x + 6, y + 26, ROST[0]);
    for(const kx of [x + 41, x + 47]){ skiva(P, kx, y + 27, 2, [SVART[0], SVART[1], SVART[3]]); P.rect(kx - 1, y + 23, 3, 1, SVART[1]); P.px(kx - 1, y + 24, SVART[1]); P.px(kx + 1, y + 24, SVART[2]); P.px(kx, y + 27, kx === x + 41 ? f[1] : TURK[1]); }
    if(t.n >= 3){ P.px(x + 21, y + 15, KRAM); P.px(x + 22, y + 8, KRAM); }
  },
  snack(P, x, y, w, h, t){
    const c = t.n >= 3 ? [GULD[0], GULD[1], GULD[2], GULD[3]] : t.n === 2 ? PAL.rod : [0xd88a74, 0xb86a58, 0x944c44, 0x6c3434];
    sk(P, x + 2, y + 10, 15, 4);
    P.rect(x + 1, y - 24, 14, 37, c[1]); P.rect(x + 1, y - 24, 14, 1, c[0]); P.rect(x + 1, y - 24, 1, 37, c[0]); P.rect(x + 14, y - 23, 1, 36, c[2]); P.rect(x + 1, y + 11, 14, 2, c[3]); P.rect(x + 2, y + 13, 2, 1, SVART[3]); P.rect(x + 12, y + 13, 2, 1, SVART[3]);
    // skylt, glas med hyllor, knappsats och lucka
    P.rect(x + 3, y - 22, 10, 3, KRAM); P.rect(x + 4, y - 21, 5, 1, ORANGE[2]); P.px(x + 10, y - 21, TURK[2]); P.px(x + 11, y - 21, TURK[2]);
    P.rect(x + 2, y - 17, 9, 19, 0x40364a); P.rect(x + 3, y - 16, 7, 17, GLAS[1]); P.rect(x + 3, y - 16, 7, 1, GLAS[0]);
    const va = [GULD[1], TURK[2], ORANGE[2], PAL.lila[1], PAL.rod[1], GRON[1]];
    for(let r = 0; r < 3; r++){ for(let k = 0; k < 3; k++){ const cc = va[(r * 2 + k) % 6]; P.rect(x + 3 + k * 2 + (k ? 1 : 0), y - 15 + r * 6, 2, 3, cc); P.px(x + 3 + k * 2 + (k ? 1 : 0), y - 15 + r * 6, mix(cc, KRAM, 0.5)); } P.rect(x + 3, y - 12 + r * 6, 7, 1, STAL[2]); }
    P.linje(x + 8, y - 15, x + 9, y - 14, GLAS[0]);
    P.rect(x + 12, y - 16, 2, 8, SVART[1]); P.px(x + 12, y - 15, 0x86c04a); P.px(x + 13, y - 13, STAL[1]); P.px(x + 12, y - 11, STAL[1]); P.px(x + 13, y - 10, GULD[1]); P.rect(x + 12, y - 5, 2, 3, SVART[2]); P.px(x + 12, y - 5, GULD[1]);
    P.rect(x + 3, y + 5, 8, 4, SVART[2]); P.rect(x + 3, y + 5, 8, 1, SVART[3]); P.rect(x + 4, y + 8, 6, 1, SVART[1]);
    if(t.n === 1){ P.px(x + 5, y + 10, c[3]); P.px(x + 12, y + 3, c[3]); P.px(x + 13, y + 4, c[3]); }
  },
  klader(P, x, y, w, h, t){
    sk(P, x + 1, y + 11, 31, 4);
    // klädstång med gymmets tröjor
    P.rect(x + 1, y + 11, 3, 2, SVART[2]); P.rect(x + 17, y + 11, 3, 2, SVART[2]);
    stolpe(P, x + 2, y - 20, 1, 32, [STAL[2]]); stolpe(P, x + 18, y - 20, 1, 32, [STAL[3]]); balk(P, x + 1, y - 21, 19, 2, [STAL[1], STAL[3]]);
    const fa = [TURK, ORANGE, PAL.lila, PAL.gul, TURK];
    for(let i = 0; i < 4; i++){ const sx = x + 4 + i * 4, c = fa[i]; P.px(sx + 1, y - 19, STAL[3]);
      P.rect(sx - 1, y - 18, 5, 3, c[1]); P.rect(sx, y - 15, 3, 10, c[1]); P.rect(sx - 1, y - 18, 1, 3, c[0]); P.rect(sx, y - 15, 1, 10, c[0]); P.rect(sx + 2, y - 15, 1, 10, c[2]); P.px(sx + 1, y - 18, c[3]); P.rect(sx, y - 6, 3, 1, c[2]); if(i === 0 || i === 3) P.px(sx + 1, y - 13, KRAM); }
    box(P, x + 3, y + 2, 15, 6, [TRA[0], TRA[1], TRA[3]]); for(let i = 0; i < 3; i++){ P.rect(x + 4 + i * 5, y, 4, 3, [TURK[1], ORANGE[1], VITT[0]][i]); P.rect(x + 4 + i * 5, y, 4, 1, [TURK[0], ORANGE[0], KRAM][i]); P.rect(x + 4 + i * 5, y + 2, 4, 1, [TURK[3], ORANGE[3], VITT[2]][i]); }
    // skyltdocka med gymmets tröja
    P.rect(x + 23, y + 11, 7, 2, SVART[2]); P.rect(x + 26, y + 3, 1, 8, STAL[2]);
    P.rect(x + 22, y - 13, 9, 3, TURK[1]); P.rect(x + 23, y - 10, 7, 13, TURK[1]); P.rect(x + 22, y - 13, 1, 3, TURK[0]); P.rect(x + 23, y - 10, 1, 13, TURK[0]); P.rect(x + 29, y - 10, 1, 13, TURK[2]); P.rect(x + 30, y - 13, 1, 3, TURK[3]); P.rect(x + 23, y + 2, 7, 1, TURK[3]);
    P.rect(x + 25, y - 13, 3, 1, VITT[2]); P.rect(x + 25, y - 8, 3, 2, KRAM); P.rect(x + 23, y - 4, 7, 1, ORANGE[2]);
    P.rect(x + 25, y - 16, 3, 3, VITT[1]); P.px(x + 25, y - 16, VITT[0]); P.ellips(x + 26, y - 19, 2, 2, VITT[1]); P.px(x + 25, y - 20, VITT[0]);
    box(P, x + 27, y + 4, 4, 3, [GULD[0], GULD[1], GULD[3]]);
  },
  omkl(P, x, y, w, h, t){
    const k = [0xf0f8f2, 0xdcece6, 0xc0d8d0, 0x8cc4bc], lr = t.n >= 3 ? [0x64547a, 0x443858, 0x2e263e, 0x1e182a] : [TURK[1], TURK[2], TURK[3], mix(TURK[3], 0x2a1c1e, 0.4)];
    // klinkergolv i rutor
    P.rect(x, y, w, h, k[3]); P.rect(x + 1, y + 1, w - 2, h - 2, k[1]);
    for(let j = 0; j < 8; j++) for(let i = 0; i < 12; i++) if((i + j) % 2) P.rect(x + i * 4, y + j * 4, 4, 4, k[2]);
    P.ram(x, y, w, h, k[3]); P.rect(x + 1, y + 1, w - 2, 1, k[0]);
    // skåp i två våningar längst bak
    P.rect(x + 1, y - 25, 31, 2, lr[0]); P.rect(x + 1, y - 25, 31, 1, mix(lr[0], KRAM, 0.5));
    for(let i = 0; i < 5; i++){ const sx = x + 1 + i * 6 + (i ? 1 : 0) - (i ? 1 : 0);
      for(const [sy, sh] of [[y - 23, 13], [y - 10, 13]]){ box(P, sx, sy, 6, sh, lr); P.rect(sx + 1, sy + 2, 4, 1, lr[2]); P.rect(sx + 1, sy + 4, 4, 1, lr[2]); P.px(sx + 4, sy + 8, GULD[1]); P.px(sx + 1, sy + 7, KRAM); } }
    P.rect(x + 1, y + 3, 31, 1, lr[3]);
    // dusch: kaklad vägg, munstycke, vatten och draperi
    const dx = x + 33; P.rect(dx, y - 25, 14, 29, GLAS[1]); P.rect(dx, y - 25, 14, 1, STAL[1]); P.rect(dx, y - 25, 1, 29, STAL[2]); P.rect(dx + 13, y - 25, 1, 29, STAL[3]);
    for(let j = 0; j < 7; j++) P.rect(dx + 1, y - 21 + j * 4, 12, 1, GLAS[0]); for(let i = 1; i < 3; i++) P.rect(dx + 1 + i * 4, y - 24, 1, 27, GLAS[0]);
    P.rect(dx + 9, y - 22, 1, 5, STAL[3]); P.rect(dx + 6, y - 22, 4, 1, STAL[2]); P.rect(dx + 5, y - 21, 3, 2, STAL[1]); P.rect(dx + 5, y - 19, 3, 1, STAL[3]);
    for(let i = 0; i < 5; i++){ P.px(dx + 5 + (i % 3), y - 16 + i * 4, GLAS[3]); P.px(dx + 7 - (i % 2), y - 14 + i * 4, GLAS[2]); }
    P.px(dx + 10, y - 8, STAL[1]); P.px(dx + 11, y - 8, PAL.rod[1]);
    P.rect(dx, y - 23, 14, 1, STAL[3]);
    for(let i = 0; i < 4; i++){ const c = i % 2 ? [ORANGE[1], ORANGE[2]] : [KRAM, VITT[1]]; P.rect(dx + i, y - 22, 1, 27, c[i % 2 ? 0 : 0]); P.px(dx + i, y + 4, c[1]); }
    P.rect(dx + 4, y - 22, 1, 26, VITT[2]);
    P.rect(dx, y + 4, 14, 4, STAL[1]); P.rect(dx, y + 4, 14, 1, STAL[0]); P.rect(dx, y + 7, 14, 1, STAL[3]); P.rect(dx + 8, y + 5, 2, 1, STAL[4]);
    matta(P, dx + 1, y + 11, 12, 6, [KRAM, VITT[1], VITT[2]]); P.rect(dx + 3, y + 13, 8, 1, TURK[1]);
    // bänk med handduk och väska
    sk(P, x + 5, y + 21, 25, 3);
    kloss(P, x + 4, y + 13, 24, 4, 3, [TRA[0], TRA[1], TRA[2], TRA[3]]); P.rect(x + 4, y + 15, 24, 1, TRA[1]); P.rect(x + 6, y + 20, 2, 3, TRA[3]); P.rect(x + 24, y + 20, 2, 3, TRA[3]);
    box(P, x + 7, y + 11, 7, 4, [KRAM, VITT[1], VITT[2]]); P.rect(x + 7, y + 13, 7, 1, TURK[1]);
    box(P, x + 18, y + 9, 8, 6, [ORANGE[0], ORANGE[2], ORANGE[3]]); P.rect(x + 20, y + 8, 4, 1, SVART[1]); P.rect(x + 21, y + 11, 2, 2, KRAM);
    if(t.n >= 2){ P.rect(x + 12, y - 25, 9, 1, t.f[1]); }
  },
  bastu(P, x, y, w, h, t){
    const r = TRA, st = PAL.sten;
    sk(P, x + 2, y + 28, 32, 5);
    // stuga av liggande panel med mörkt tak och stenfot
    P.rect(x + 1, y - 20, 30, 50, r[1]);
    for(let i = 0; i < 12; i++){ P.rect(x + 1, y - 20 + i * 4 + 3, 30, 1, r[2]); P.rect(x + 1, y - 20 + i * 4, 30, 1, r[0]); P.px(x + 6 + (i * 11) % 22, y - 18 + i * 4, r[2]); }
    P.rect(x + 1, y - 20, 1, 50, r[0]); P.rect(x + 30, y - 20, 1, 50, r[3]);
    P.rect(x + 1, y + 28, 30, 3, st[2]); P.rect(x + 1, y + 28, 30, 1, st[1]); for(let i = 0; i < 5; i++) P.rect(x + 6 + i * 6, y + 29, 1, 2, st[3]);
    P.rect(x, y - 25, 32, 5, r[3]); P.rect(x, y - 25, 32, 1, r[2]); P.rect(x, y - 21, 32, 1, r[4]); for(let i = 0; i < 6; i++) P.rect(x + 3 + i * 5, y - 24, 1, 3, r[4]);
    // skorstensrör (ångan ritas av spelet ovanför)
    stolpe(P, x + 9, y - 30, 4, 5, [STAL[2], STAL[3], STAL[4]]); P.rect(x + 8, y - 31, 6, 2, STAL[3]); P.rect(x + 8, y - 31, 5, 1, STAL[1]);
    // dörr med varmt glas, där medlemmarna går in
    P.rect(x + 10, y + 3, 12, 25, r[4]); box(P, x + 11, y + 4, 10, 24, [0xf6c88c, 0xdca468, 0xb47c46]);
    P.rect(x + 13, y + 6, 6, 9, GULD[1]); P.rect(x + 13, y + 6, 6, 2, GULD[0]); P.rect(x + 13, y + 13, 6, 2, ORANGE[1]); P.linje(x + 14, y + 11, x + 16, y + 8, KRAM); P.ram(x + 12, y + 5, 8, 11, r[3]);
    P.rect(x + 19, y + 18, 1, 4, r[4]); P.px(x + 19, y + 18, GULD[1]);
    // skylt, litet fönster, hink med skopa
    box(P, x + 11, y - 15, 10, 7, [PAL.papper[0], PAL.papper[1], PAL.papper[3]]); P.px(x + 14, y - 10, ORANGE[2]); P.px(x + 15, y - 11, ORANGE[2]); P.px(x + 16, y - 10, ORANGE[2]); P.px(x + 15, y - 12, ORANGE[1]); P.px(x + 14, y - 13, PAL.rod[1]); P.px(x + 17, y - 13, PAL.rod[1]); P.rect(x + 13, y - 9, 6, 1, r[3]);
    P.rect(x + 24, y + 6, 5, 7, r[4]); P.rect(x + 25, y + 7, 3, 5, GULD[1]); P.rect(x + 25, y + 7, 3, 1, GULD[0]); P.rect(x + 25, y + 10, 3, 1, r[4]);
    box(P, x + 3, y + 21, 6, 7, [r[0], r[1], r[3]]); P.rect(x + 3, y + 23, 6, 1, STAL[3]); P.rect(x + 3, y + 26, 6, 1, STAL[3]); P.rect(x + 4, y + 21, 4, 1, GLAS[2]); P.linje(x + 7, y + 20, x + 9, y + 15, r[2]); P.px(x + 6, y + 20, r[2]);
    if(t.n >= 2){ P.rect(x, y - 20, 32, 1, t.f[1]); }
  },
  // ---- mittspelet (s1): klätterväggen (gym 8), isbaden (gym 9) och boxningsringen (gym 10) ----
  // klätterväggen: plywoodskivor med färgade grepp, ram i nivåns färg, ett rep och en tjock matta. Klättrarna står på
  // mattan med händerna uppe (pose pullup), så att de ser ut att hänga i greppen.
  klatter(P, x, y, w, h, t){
    const f = t.f, ply = [0xf2dca0, 0xe2c27e, 0xc8a062, 0xa07c48], gm = [GUMMI[0], GUMMI[1], GUMMI[2]];
    sk(P, x + 1, y + 12, 31, 5);
    box(P, x + 2, y - 36, 28, 44, ply);
    for(const sy of [-22, -8]) P.rect(x + 3, y + sy, 26, 1, ply[2]);
    P.rect(x + 16, y - 35, 1, 42, ply[2]); P.rect(x + 17, y - 35, 1, 42, ply[0]);
    // greppen: 3×2 med ljus kant uppe till vänster, i alla regnbågens varma färger
    const GR = [ORANGE, TURK, GULD, PAL.lila, GRON, PAL.rod];
    const H = [[5, -33, 0], [11, -30, 1], [22, -34, 2], [26, -28, 3], [6, -25, 4], [14, -24, 5], [20, -21, 0], [25, -17, 1], [4, -16, 2], [10, -12, 3], [18, -13, 4], [24, -7, 5], [7, -5, 0], [14, -2, 1], [21, 1, 2], [4, 3, 5], [27, 3, 3]];
    for(const [hx, hy, c] of H){ const r = GR[c]; P.rect(x + hx, y + hy, 3, 2, r[1]); P.px(x + hx, y + hy, r[0]); P.px(x + hx + 2, y + hy + 1, r[2] ?? r[1]); }
    // ramen och toppen i nivåns färg
    stolpe(P, x, y - 37, 2, 46, f); stolpe(P, x + 30, y - 37, 2, 46, f); balk(P, x, y - 38, 32, 3, f);
    // repet med karbinhake ner till vänster
    P.rect(x + 9, y - 35, 1, 22, ORANGE[2]); P.rect(x + 10, y - 35, 1, 22, ORANGE[3]); P.rect(x + 8, y - 13, 3, 3, STAL[1]); P.px(x + 9, y - 12, STAL[3]);
    // tjock landningsmatta
    kloss(P, x + 1, y + 8, 30, 3, 4, [0x7ab8c8, 0x5a98ac, 0x3e7890, 0x2a5a70]); P.rect(x + 15, y + 8, 1, 7, 0x3e7890);
    rost(P, t, [[x + 1, y - 20], [x + 31, y - 5], [x + 6, y - 37]]); glans(P, t, [[x, y - 36], [x, y - 35], [x + 30, y - 36], [x + 4, y - 38]]);
  },
  // isbaden: två träkar med isvatten och isbitar, och en liten skylt med en snöflinga. fr = vilka kar som har en
  // badare (bit 0 vänster, bit 1 höger): då syns huvud och axlar i vattnet med en badmössa.
  isbad(P, x, y, w, h, t, _, fr = 0){
    const r = TRA, f = t.f, hud = PAL.hud[1];
    sk(P, x + 1, y + 12, 31, 5);
    for(const [i, bx] of [[0, x + 1], [1, x + 17]]){
      // karet: vattenyta överst, staver framtill och två band i nivåns färg
      P.rect(bx, y - 4, 14, 3, r[3]); P.rect(bx + 1, y - 3, 12, 2, PAL.vatten[0]); P.rect(bx + 1, y - 2, 12, 1, PAL.vatten[1]);
      P.rect(bx + 3, y - 3, 2, 1, KRAM); P.px(bx + 10, y - 2, KRAM); P.px(bx + 7, y - 3, VITT[1]);
      P.rect(bx, y - 1, 14, 13, r[1]); P.rect(bx, y - 1, 1, 13, r[0]); P.rect(bx + 13, y - 1, 1, 13, r[3]);
      for(let k = 1; k < 4; k++) P.rect(bx + k * 3 + 1, y, 1, 11, r[2]);
      P.rect(bx, y + 1, 14, 1, f[1]); P.rect(bx, y + 8, 14, 1, f[2]); P.rect(bx, y + 11, 14, 1, r[3]);
      if(fr & (1 << i)){   // badaren: axlar i vattnet, huvud och badmössa
        P.rect(bx + 3, y - 4, 8, 2, hud[1]); P.rect(bx + 3, y - 4, 8, 1, hud[0]);
        P.rect(bx + 5, y - 9, 4, 5, hud[1]); P.rect(bx + 5, y - 9, 1, 5, hud[0]); P.rect(bx + 8, y - 8, 1, 4, hud[2]);
        P.rect(bx + 5, y - 11, 4, 3, i ? PAL.rod[1] : TURK[1]); P.px(bx + 5, y - 11, i ? PAL.rod[0] : TURK[0]);
        P.px(bx + 6, y - 7, SVART[2]); P.px(bx + 8, y - 7, SVART[2]); P.rect(bx + 6, y - 5, 2, 1, hud[2]);
        P.rect(bx + 2, y - 3, 1, 1, KRAM); P.rect(bx + 11, y - 2, 1, 1, KRAM);   // stänk
      }
    }
    // skylten med snöflingan på en pinne mellan karen
    stolpe(P, x + 15, y - 14, 2, 14, [r[1], r[3]]); box(P, x + 12, y - 21, 9, 9, [VITT[0], VITT[1], VITT[3]]);
    { const cx = x + 16, cy = y - 17, v = PAL.vatten;   // snöflingan: sex armar
      P.rect(cx, cy - 3, 1, 7, v[2]); P.linje(cx - 3, cy - 2, cx + 3, cy + 2, v[2]); P.linje(cx - 3, cy + 2, cx + 3, cy - 2, v[2]);
      P.px(cx, cy, v[1]); P.px(cx - 1, cy - 3, v[1]); P.px(cx + 1, cy - 3, v[1]); P.px(cx - 1, cy + 3, v[3]); P.px(cx + 1, cy + 3, v[3]); }
    glans(P, t, [[x + 1, y + 1], [x + 17, y + 1]]);
  },
  // boxningsringen: golv av duk på en plattform, fyra hörnstolpar med dynor (rött och blått) och tre rep runt.
  // Repen fram ligger lågt, under boxarnas fötter, så att de inte skär genom figurerna.
  boxring(P, x, y, w, h, t){
    const f = t.f, duk = [0xf0e4cc, 0xe0d0b0, 0xc8b490, 0xa8946c];
    sk(P, x + 1, y + 44, 47, 5);
    // plattformen: duken uppifrån och kjolen framtill i nivåns färg
    P.rect(x + 2, y + 2, 44, 36, duk[1]); P.rect(x + 2, y + 2, 44, 1, duk[0]); P.rect(x + 2, y + 2, 1, 36, duk[0]); P.rect(x + 45, y + 3, 1, 35, duk[2]);
    for(let k = 0; k < 6; k++) P.rect(x + 6 + k * 7, y + 6 + (k % 2) * 13, 2, 1, duk[2]);
    P.rect(x + 18, y + 16, 12, 8, duk[0]); P.ram(x + 18, y + 16, 12, 8, duk[2]); P.rect(x + 22, y + 19, 4, 2, t.n >= 3 ? GULD[1] : ORANGE[2]);   // mittlogga
    P.rect(x + 2, y + 38, 44, 6, f[1]); P.rect(x + 2, y + 38, 44, 1, f[0]); P.rect(x + 2, y + 43, 44, 1, f[2]); for(let k = 1; k < 6; k++) P.rect(x + 2 + k * 8, y + 39, 1, 4, f[2]);
    // repen bak och på sidorna
    // tre rep (rött, vitt, blått) tätt ihop, så att inga genomskinliga glipor får mörk kontur
    const REP = [PAL.rod, [VITT[0], VITT[1], VITT[2]], PAL.bla];
    REP.forEach((c, i) => { P.rect(x + 4, y - 9 + i * 2, 40, 1, c[0]); P.rect(x + 4, y - 8 + i * 2, 40, 1, c[2]); });
    for(const sx0 of [x + 3, x + 45]) REP.forEach((c, i) => P.linje(sx0, y - 8 + i * 2, sx0, y + 26 + i * 2, c[1]));
    // hörnstolparna bak
    for(const [px, c] of [[x + 1, PAL.rod], [x + 44, PAL.bla]]){ stolpe(P, px, y - 13, 3, 16, [STAL[1], STAL[2], STAL[3]]); P.rect(px, y - 11, 3, 10, c[1]); P.rect(px, y - 11, 1, 10, c[0]); }
    // repen fram (låga) och hörnstolparna fram
    REP.forEach((c, i) => { P.rect(x + 4, y + 30 + i * 2, 40, 1, c[0]); P.rect(x + 4, y + 31 + i * 2, 40, 1, c[2]); });
    for(const [px, c] of [[x + 1, PAL.bla], [x + 44, PAL.rod]]){ stolpe(P, px, y + 26, 3, 14, [STAL[1], STAL[2], STAL[3]]); P.rect(px, y + 28, 3, 8, c[1]); P.rect(px, y + 28, 1, 8, c[0]); }
    // trappan till höger
    kloss(P, x + 40, y + 42, 7, 2, 3, [STAL[0], STAL[1], STAL[2], STAL[3]]);
    rost(P, t, [[x + 2, y - 4], [x + 45, y + 31]]); glans(P, t, [[x + 1, y - 13], [x + 44, y - 13], [x + 6, y + 38]]);
  },
  vaxt(P, x, y, w, h){ sk(P, x + 3, y + 10, 11, 4); vaxt(P, x + 8, y + 12, true); },
  staty(P, x, y, w, h){
    sk(P, x + 2, y + 10, 14, 4);
    kloss(P, x + 2, y + 1, 12, 3, 9, [PAL.sten[0], PAL.sten[1], PAL.sten[2], PAL.sten[3]]); P.rect(x + 1, y + 11, 14, 2, PAL.sten[2]); P.rect(x + 1, y + 11, 14, 1, PAL.sten[1]); P.rect(x + 5, y + 6, 6, 3, GULD[2]); P.rect(x + 5, y + 6, 6, 1, GULD[1]);
    // guldhanteln på högkant
    P.rect(x + 7, y - 16, 2, 18, GULD[2]); P.rect(x + 7, y - 16, 1, 18, GULD[1]);
    for(const hy of [y - 21, y - 5]){ P.rect(x + 3, hy + 1, 10, 5, GULD[1]); P.rect(x + 4, hy, 8, 7, GULD[1]); P.rect(x + 4, hy, 8, 1, GULD[0]); P.rect(x + 3, hy + 1, 1, 5, GULD[0]); P.rect(x + 4, hy + 6, 8, 1, GULD[3]); P.rect(x + 12, hy + 1, 1, 5, GULD[2]); P.rect(x + 5, hy + 2, 2, 2, KRAM); P.rect(x + 10, hy + 2, 1, 4, GULD[2]); }
    P.px(x + 14, y - 23, KRAM); P.px(x + 13, y - 24, GULD[0]); P.px(x + 15, y - 24, GULD[0]); P.px(x + 14, y - 25, GULD[0]); P.px(x + 1, y - 9, KRAM);
  },
  vatten(P, x, y, w, h){
    sk(P, x + 4, y + 10, 10, 4);
    box(P, x + 4, y - 4, 8, 17, [VITT[0], VITT[1], VITT[2]]); P.rect(x + 4, y + 11, 8, 2, VITT[3]); P.rect(x + 5, y, 6, 4, VITT[2]); P.px(x + 6, y + 1, PAL.bla[1]); P.px(x + 9, y + 1, PAL.rod[1]); P.rect(x + 6, y + 3, 4, 1, STAL[3]);
    P.rect(x + 5, y - 6, 6, 2, PAL.bla[2]);
    P.rect(x + 4, y - 15, 8, 9, GLAS[2]); P.rect(x + 5, y - 17, 6, 2, GLAS[2]); P.rect(x + 4, y - 15, 2, 9, GLAS[1]); P.rect(x + 5, y - 17, 2, 2, GLAS[1]); P.rect(x + 10, y - 15, 2, 9, GLAS[3]); P.rect(x + 6, y - 14, 1, 4, GLAS[0]); P.rect(x + 4, y - 12, 8, 1, GLAS[3]); P.rect(x + 4, y - 13, 6, 1, GLAS[0]);
    P.rect(x + 12, y + 4, 2, 4, KRAM); P.rect(x + 12, y + 7, 2, 1, VITT[2]);
  },
  hogtalare(P, x, y, w, h){
    sk(P, x + 3, y + 10, 12, 4);
    box(P, x + 3, y - 16, 10, 28, [SVART[0], SVART[1], SVART[3]]); P.rect(x + 3, y + 12, 3, 1, SVART[3]); P.rect(x + 10, y + 12, 3, 1, SVART[3]);
    skiva(P, x + 8, y - 9, 3, [SVART[1], SVART[2], SVART[3]]); P.px(x + 8, y - 9, ORANGE[2]); P.px(x + 7, y - 10, ORANGE[0]);
    skiva(P, x + 8, y + 3, 4, [SVART[1], SVART[2], SVART[3]]); skiva(P, x + 8, y + 3, 2, [ORANGE[0], ORANGE[2], ORANGE[3]]); P.px(x + 8, y + 3, SVART[2]);
    P.px(x + 5, y - 14, 0x86c04a); P.rect(x + 6, y - 3, 4, 1, SVART[0]);
    // toner i luften
    P.rect(x + 14, y - 20, 1, 4, TURK[2]); P.rect(x + 13, y - 17, 2, 2, TURK[2]); P.px(x + 15, y - 20, TURK[2]); P.px(x + 13, y - 17, TURK[1]);
  },
  spegel(P, x, y, w, h){
    sk(P, x + 2, y + 10, 14, 4);
    P.rect(x + 1, y + 10, 4, 3, TRA[3]); P.rect(x + 11, y + 10, 4, 3, TRA[3]); P.rect(x + 1, y + 10, 4, 1, TRA[2]); P.rect(x + 11, y + 10, 4, 1, TRA[2]);
    box(P, x + 2, y - 26, 12, 37, [TRA[0], TRA[1], TRA[3]]);
    P.rect(x + 4, y - 24, 8, 33, GLAS[1]); P.rect(x + 4, y - 24, 8, 3, GLAS[0]); P.rect(x + 4, y + 4, 8, 5, GLAS[2]); P.rect(x + 11, y - 24, 1, 33, GLAS[2]);
    P.linje(x + 5, y - 10, x + 9, y - 18, KRAM); P.linje(x + 6, y - 8, x + 10, y - 16, KRAM); P.linje(x + 6, y + 1, x + 8, y - 3, GLAS[0]); P.px(x + 10, y - 22, KRAM);
    P.px(x + 8, y - 27, GULD[1]); P.px(x + 7, y - 27, GULD[2]);
  },
};

// ---------- figurerna (gymbesökare och personal) ----------
// Egen figur för gymmet i Drömgårdens proportioner: ca 25 bildpunkter hög, stort huvud, ögon med glimt och rosa kind.
// Tre kroppssteg (0 nybörjare, 1 i form, 2 stark): bredare axlar, tjockare armar och markerade bröst- och magmuskler –
// aldrig smalare. Ritas i en buffert 30×34 med fotpunkten i (15, 31).
// Figuren byggs av materialytor (ramp + kroppsdel). Ljus och skugga läggs på efteråt: ljus kant uppe till vänster,
// skugga nere till höger och där en annan kroppsdel tar vid. Sist sel-out-kontur och markskugga.
export const FW = 30, FH = 34, FAX = 15, FAY = 31;
const HUD = PAL.hud;
const HAR = [[0xffe9a0, 0xf2c860, 0xc89438], [0xb88458, 0x8a5a34, 0x5e3a20], [0x6a6478, 0x46405a, 0x2c2840], [0xffb85c, 0xe8822e, 0xb4541e], [0xff9a8c, 0xe85a5c, 0xb0303e], [0xf2f0ec, 0xcfccd4, 0xa09cac], [0x8a5a34, 0x5e3a20, 0x3a2212]];
const TROJA = [TURK, ORANGE, PAL.lila, PAL.bla, PAL.rod, PAL.gul, VITT, [0x8ed8a0, 0x52ac70, 0x347e52], [0xf0a0c0, 0xd86894, 0xa8446e], SVART];
const BYXA = [SVART, PAL.bla, [0xa8b4c8, 0x74829c, 0x4e5a74], [0xb88458, 0x8a5a34, 0x5e3a20], PAL.lila, [0x5cc8b8, 0x3fa7a0, 0x2a7a78]];
const R3 = (r) => [mix(r[0], r[1], 0.45), r[1], r[2]];
const OGA = 0x2a1a26;
// look: { hud 0–4, har 0–6, frisyr 0–5, troja 0–9, byxa 0–5, linne 0/1, flicka 0/1, sko 0–2 }
export function slumpLook(r = Math.random){
  const i = (n) => Math.floor(r() * n);
  return { hud: i(5), har: i(7), frisyr: i(6), troja: i(10), byxa: i(6), linne: r() < 0.35 ? 1 : 0, flicka: r() < 0.5 ? 1 : 0, sko: i(3) };
}
function Fig(){
  const n = FW * FH, rp = new Uint16Array(n), pt = new Uint8Array(n), fx = new Int32Array(n).fill(-1), RL = [null], PL = new Map();
  const ix = (x, y) => { x = Math.round(x) + FAX; y = Math.round(y) + FAY; return x < 0 || y < 0 || x >= FW || y >= FH ? -1 : y * FW + x; };
  const F = {
    ramp: (r) => RL.push(r) - 1,
    px(x, y, r, p){ const i = ix(x, y); if(i < 0 || !r) return; rp[i] = r; pt[i] = p; fx[i] = -1; },
    rect(x, y, w, h, r, p){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) F.px(x + i, y + j, r, p); },
    pkt(x, y, tj, r, p){ const o = tj === 1 ? 0 : 1; F.rect(Math.round(x) - o, Math.round(y) - o, tj, tj, r, p); },
    lem(x0, y0, x1, y1, tj, r, p){ const m = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1; for(let i = 0; i <= m; i++) F.pkt(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, tj, r, p); },
    finns(x, y){ const i = ix(x, y); return i >= 0 && rp[i] > 0; },
    det(x, y, c){ const i = ix(x, y); if(i >= 0 && rp[i]) fx[i] = c; },                // fast färg på en ritad punkt
    ton(x, y, t){ const i = ix(x, y); if(i >= 0 && rp[i]) fx[i] = RL[rp[i]][t]; },     // tvinga ljus (0) eller skugga (2)
    platt(x, y, c, p){ let r = PL.get(c); if(!r){ r = F.ramp([c, c, c]); PL.set(c, r); } F.px(x, y, r, p); const i = ix(x, y); if(i >= 0) fx[i] = c; },
    till(P, spegla){
      const at = (x, y) => x < 0 || y < 0 || x >= FW || y >= FH ? -1 : y * FW + (spegla ? FW - 1 - x : x);
      for(let y = 0; y < FH; y++) for(let x = 0; x < FW; x++){ const i = at(x, y), r = rp[i]; if(!r) continue;
        if(fx[i] >= 0){ P.px(x, y, fx[i]); continue; }
        const e = (j) => j < 0 || !rp[j], dp = (j) => j >= 0 && rp[j] > 0 && pt[j] !== pt[i];
        const L = at(x - 1, y), U = at(x, y - 1), R = at(x + 1, y), D = at(x, y + 1);
        P.px(x, y, RL[r][e(R) || e(D) || dp(R) || dp(D) ? 2 : e(L) || e(U) ? 0 : 1]); }
    }
  };
  return F;
}
// kläderna: medlemmens egna, gymmets tröja eller personalens. Varje roll har egen färg OCH en egen detalj.
function utstyrsel(F, look, roll, gym){
  const hud = HUD[look.hud % 5], har = HAR[look.har % 7];
  let tr = TROJA[look.troja % 10], by = BYXA[look.byxa % 6], sko = [SVART, VITT, ORANGE][look.sko % 3];
  const K = { frisyr: look.frisyr % 6, flicka: look.flicka ? 1 : 0, linne: look.linne ? 1 : 0, korta: (look.byxa + look.sko) % 2 === 0, arm: 0.34 };
  let arm = null;
  if(gym){ tr = TURK; K.linne = 0; K.logga = 1; }
  if(roll === 'pt'){ tr = PAL.rod; by = SVART; K.linne = 0; K.korta = false; K.keps = PAL.rod; K.krage = 1; K.pipa = 1; sko = VITT; K.logga = 0; }
  else if(roll === 'rec'){ tr = TURK; arm = VITT; by = SVART; K.linne = 0; K.korta = false; K.mitt = VITT; K.lur = 1; K.namn = 1; K.logga = 0; }
  else if(roll === 'stad'){ tr = PAL.bla; by = PAL.bla; K.linne = 0; K.korta = false; K.arm = 0.9; K.keps = PAL.bla; K.handske = PAL.gul; K.hangsle = 1; sko = SVART; K.logga = 0; }
  else if(roll === 'yoga'){ tr = PAL.lila; by = [0xc8a0e0, 0x9a6cc0, 0x6e4898]; K.linne = 1; K.korta = false; K.barfota = 1; K.band = PAL.lila; K.logga = 0; }
  else if(roll === 'spin'){ tr = PAL.gul; by = SVART; K.linne = 0; K.korta = true; K.rand = SVART; K.keps = PAL.gul; sko = VITT; K.logga = 0; }
  else if(roll === 'pump'){ tr = ORANGE; by = SVART; K.linne = 1; K.korta = false; K.lur = 1; K.handske = SVART; sko = ORANGE; K.logga = 0; }
  else if(roll === 'hyrox'){ tr = SVART; by = SVART; K.linne = 1; K.korta = true; K.band = ORANGE; K.brost = ORANGE; K.strumpa = ORANGE; sko = VITT; K.logga = 0; }
  const far = (r) => [r[1], r[2], mix(r[2], 0x2a1c1e, 0.35)];
  const s3 = R3(hud), t3 = R3(tr), b3 = R3(by), a3 = R3(arm || tr), k3 = R3(sko);
  K.rs = F.ramp(s3); K.rsF = F.ramp(far(s3)); K.rt = F.ramp(t3); K.ra = F.ramp(a3); K.raF = F.ramp(far(a3)); K.rb = F.ramp(b3); K.rbF = F.ramp(far(b3));
  K.rsk = F.ramp(k3); K.rskF = F.ramp(far(k3)); K.rh = F.ramp(K.frisyr === 3 ? [har[1], har[2], mix(har[2], 0x2a1c1e, 0.3)] : R3(har));
  K.rst = F.ramp([STAL[0], STAL[1], STAL[2]]); K.rsv = F.ramp([SVART[0], SVART[1], SVART[3]]); K.rtu = F.ramp(R3(TURK)); K.ror = F.ramp(R3(ORANGE)); K.rvi = F.ramp([KRAM, VITT[1], VITT[2]]);
  K.rro = F.ramp(R3(PAL.rod)); K.rtr = F.ramp([TRA[0], TRA[1], TRA[3]]); K.rgu = F.ramp(R3(GULD));
  if(K.keps) K.rk = F.ramp(R3(K.keps)); if(K.band) K.rbd = F.ramp(R3(K.band)); else if(K.frisyr === 4) K.rbd = K.rt;
  if(K.handske) K.rhs = F.ramp(R3(K.handske)); if(K.mitt) K.rm = F.ramp(R3(K.mitt)); if(K.rand) K.rrd = F.ramp(R3(K.rand)); if(K.brost) K.rbr = F.ramp(R3(K.brost)); if(K.strumpa) K.rsp = F.ramp(R3(K.strumpa));
  K.hud = hud; K.kind = mix(hud[1], 0xf08070, 0.55); K.mun = mix(hud[2], 0x8c2636, 0.55);
  return K;
}
// huvudet: 10 brett och 9 högt. cx = mitten (spänner cx-5..cx+4), ty = översta raden. vy 0 fram, 1 bak, 3 profil åt höger.
function huvud(F, cx, ty, vy, K, Q){
  const s = K.rs, hr = K.rh, HP = 6, HH = 7, fr = K.frisyr, lang = fr === 5, bob = K.flicka && (fr === 0 || fr === 4);
  [[-3, 2], [-4, 3], [-5, 4], [-5, 4], [-5, 4], [-5, 4], [-5, 4], [-5, 4], [-4, 3]].forEach(([a, b], j) => F.rect(cx + a, ty + j, b - a + 1, 1, s, HP));
  const h = (j, a, b) => F.rect(cx + a, ty + j, b - a + 1, 1, hr, HH);
  h(0, -3, 2); h(1, -4, 3); h(2, -5, 4);
  if(vy === 0){
    if(fr === 0){ h(3, -5, -1); h(3, 3, 4); h(4, -5, -5); h(4, 4, 4); }
    else if(fr === 1){ h(3, -5, -4); h(3, 0, 4); h(4, -5, -5); h(4, 4, 4); F.rect(cx + 5, ty + 1, 2, 2, hr, HH); F.rect(cx + 6, ty + 3, 1, 3, hr, HH); }
    else if(fr === 2){ h(3, -5, -3); h(3, 2, 4); h(4, -5, -5); h(4, 4, 4); F.rect(cx - 2, ty - 2, 4, 2, hr, HH); }
    else if(fr === 4){ h(4, -5, -5); h(4, 4, 4); }
    else if(lang){ h(3, -5, -2); h(3, 2, 4); for(let j = 3; j <= 10; j++){ F.px(cx - 6, ty + j, hr, HH); F.px(cx + 5, ty + j, hr, HH); if(j >= 4 && j <= 8){ F.px(cx - 5, ty + j, hr, HH); F.px(cx + 4, ty + j, hr, HH); } } }
    if(bob) for(let j = 4; j <= 7; j++){ F.px(cx - 5, ty + j, hr, HH); F.px(cx + 4, ty + j, hr, HH); }
    if(fr !== 3 && K.flicka && !lang) { F.px(cx - 5, ty + 5, hr, HH); F.px(cx + 4, ty + 5, hr, HH); }
    // ansikte
    const ey = ty + 5, og = (x) => { F.det(x, ey, OGA); F.det(x + 1, ey, OGA); F.det(x, ey + 1, OGA); F.det(x + 1, ey + 1, OGA); F.det(x, ey, KRAM); };
    if(Q.blunda || Q.kamp){ for(const x of [cx - 4, cx + 1]){ F.det(x, ey + 1, OGA); F.det(x + 1, ey + 1, OGA); } if(Q.kamp){ F.det(cx - 4, ey, K.hud[2]); F.det(cx + 2, ey, K.hud[2]); } }
    else if(Q.ledsen){ for(const x of [cx - 4, cx + 1]){ F.det(x, ey + 1, OGA); F.det(x + 1, ey + 1, OGA); } F.det(cx - 4, ey, OGA); F.det(cx + 2, ey, OGA); }
    else { og(cx - 4); og(cx + 1); }
    F.det(cx - 5, ty + 7, K.kind); F.det(cx - 4, ty + 7, K.kind); F.det(cx + 3, ty + 7, K.kind); F.det(cx + 4, ty + 7, K.kind);
    if(Q.glad){ for(let x = -2; x <= 1; x++) F.det(cx + x, ty + 7, 0xa8323c); F.det(cx - 1, ty + 7, KRAM); F.det(cx, ty + 7, KRAM); F.det(cx - 1, ty + 8, 0xa8323c); F.det(cx, ty + 8, 0xa8323c); }
    else if(Q.ledsen){ F.det(cx - 1, ty + 7, K.mun); F.det(cx, ty + 7, K.mun); F.det(cx - 2, ty + 8, K.mun); F.det(cx + 1, ty + 8, K.mun); }
    else if(Q.kamp || Q.svett){ F.det(cx - 1, ty + 7, 0xa8323c); F.det(cx, ty + 7, 0xa8323c); }
    else { F.det(cx - 2, ty + 7, K.mun); F.det(cx - 1, ty + 8, K.mun); F.det(cx, ty + 8, K.mun); F.det(cx + 1, ty + 7, K.mun); }
    if(K.rbd) F.rect(cx - 5, ty + 3, 10, 1, K.rbd, 8);
    if(K.rk){ F.rect(cx - 3, ty, 6, 1, K.rk, 8); F.rect(cx - 4, ty + 1, 8, 1, K.rk, 8); F.rect(cx - 5, ty + 2, 10, 1, K.rk, 8); F.rect(cx - 5, ty + 3, 10, 1, K.rk, 8); for(let x = -5; x <= 4; x++) F.ton(cx + x, ty + 3, 2); F.det(cx - 1, ty + 1, KRAM); F.det(cx, ty + 1, KRAM); }
    if(K.lur){ F.rect(cx - 6, ty + 4, 1, 3, K.rsv, 9); F.rect(cx - 3, ty - 1, 6, 1, K.rsv, 9); F.px(cx - 4, ty, K.rsv, 9); F.px(cx - 5, ty + 1, K.rsv, 9); F.det(cx - 5, ty + 8, SVART[1]); F.det(cx - 4, ty + 8, SVART[1]); }
    if(Q.pipa){ F.det(cx, ty + 7, GULD[1]); F.det(cx + 1, ty + 7, GULD[1]); F.det(cx - 1, ty + 7, K.mun); }
  } else if(vy === 1){
    for(let j = 3; j <= 6; j++) h(j, -5, 4);
    if(fr === 3){ for(let j = 5; j <= 6; j++) F.rect(cx - 5, ty + j, 10, 1, s, HP); F.ton(cx - 5, ty + 5, 2); F.ton(cx + 4, ty + 5, 2); }
    else { h(7, -5, -3); h(7, 2, 4); }
    if(bob || lang){ h(7, -5, 4); h(8, -4, 3); }
    if(lang){ for(let j = 9; j <= 11; j++) h(j, -5, 4); F.px(cx - 6, ty + 5, hr, HH); F.px(cx + 5, ty + 5, hr, HH); for(let j = 6; j <= 10; j++){ F.px(cx - 6, ty + j, hr, HH); F.px(cx + 5, ty + j, hr, HH); } }
    if(fr === 1){ F.rect(cx - 1, ty + 3, 2, 9, hr, 10); F.rect(cx - 2, ty + 5, 4, 4, hr, 10); F.det(cx - 1, ty + 3, K.hud[2] && ORANGE[2]); F.det(cx, ty + 3, ORANGE[2]); }
    if(fr === 2) F.rect(cx - 2, ty - 2, 4, 3, hr, 10);
    if(K.rbd) F.rect(cx - 5, ty + 3, 10, 1, K.rbd, 8);
    if(K.rk){ F.rect(cx - 3, ty, 6, 1, K.rk, 8); F.rect(cx - 4, ty + 1, 8, 1, K.rk, 8); F.rect(cx - 5, ty + 2, 10, 2, K.rk, 8); F.det(cx - 1, ty + 3, KRAM); F.det(cx, ty + 3, KRAM); }
    if(K.lur){ F.rect(cx - 6, ty + 4, 1, 3, K.rsv, 9); F.rect(cx + 5, ty + 4, 1, 3, K.rsv, 9); F.rect(cx - 3, ty - 1, 6, 1, K.rsv, 9); F.px(cx - 4, ty, K.rsv, 9); F.px(cx + 3, ty, K.rsv, 9); F.px(cx - 5, ty + 1, K.rsv, 9); F.px(cx + 4, ty + 1, K.rsv, 9); }
  } else {
    if(fr === 3){ h(3, -5, -3); }
    else { for(let j = 3; j <= 6; j++) h(j, -5, -2); h(3, -1, fr === 4 ? -1 : 3); if(fr !== 4) F.px(cx + 4, ty + 3, hr, HH); h(7, -5, -4); }
    if(bob){ h(7, -5, -2); h(8, -4, -3); }
    if(lang) for(let j = 3; j <= 11; j++) h(j, -6, -3);
    if(fr === 1){ F.rect(cx - 7, ty + 2, 2, 3, hr, 10); F.rect(cx - 8, ty + 4, 2, 5, hr, 10); F.det(cx - 6, ty + 3, ORANGE[2]); }
    if(fr === 2) F.rect(cx - 5, ty - 2, 4, 3, hr, 10);
    F.px(cx + 5, ty + 6, s, HP);                                                       // näsa
    if(fr === 3 || true){ F.ton(cx - 1, ty + 5, 2); F.ton(cx - 1, ty + 6, 2); }      // öra
    const ey = ty + 5;
    if(Q.blunda || Q.kamp || Q.ledsen){ F.det(cx + 2, ey + 1, OGA); F.det(cx + 3, ey + 1, OGA); if(Q.kamp) F.det(cx + 3, ey, K.hud[2]); }
    else { F.det(cx + 2, ey, KRAM); F.det(cx + 3, ey, OGA); F.det(cx + 2, ey + 1, OGA); F.det(cx + 3, ey + 1, OGA); }
    F.det(cx + 1, ty + 7, K.kind); F.det(cx, ty + 7, K.kind);
    if(Q.glad){ F.det(cx + 3, ty + 7, 0xa8323c); F.det(cx + 4, ty + 7, 0xa8323c); } else if(Q.svett || Q.kamp){ F.det(cx + 3, ty + 7, 0xa8323c); } else F.det(cx + 3, ty + 7, K.mun);
    if(K.rbd) F.rect(cx - 5, ty + 3, 10, 1, K.rbd, 8);
    if(K.rk){ F.rect(cx - 3, ty, 6, 1, K.rk, 8); F.rect(cx - 4, ty + 1, 8, 1, K.rk, 8); F.rect(cx - 5, ty + 2, 10, 1, K.rk, 8); F.rect(cx - 5, ty + 3, 13, 1, K.rk, 8); for(let x = 0; x <= 7; x++) F.ton(cx + x, ty + 3, 2); }
    if(K.lur){ F.rect(cx - 2, ty + 4, 2, 3, K.rsv, 9); F.rect(cx - 2, ty - 1, 3, 1, K.rsv, 9); F.px(cx - 2, ty + 3, K.rsv, 9); F.det(cx + 1, ty + 8, SVART[1]); F.det(cx + 2, ty + 8, SVART[1]); F.det(cx, ty + 7, SVART[1]); }
  }
}
// Poserna: bildrutan f och kroppen B (a = armens x från mitten, aL/aR = vänster/höger arm) ger leder i bildpunkter
// från fotpunkten (x åt höger, y uppåt negativt). hip/sh = höftens och axlarnas mitt, k/f = knä och vrist,
// e/h = armbåge och hand. Det som utelämnas står som i stående.
const POSER = {
  sta: (f) => ({ dir: 0, sh: [0, f === 4 || f === 5 ? -15 : -16], blunda: f === 7 }),
  ga: (f, B) => { const s = f % 4; return { dir: 0, hy: s % 2 ? 1 : 0,
    kL: [-3, s === 2 ? -8 : -7], fL: [-3, s === 2 ? -6 : -4], kR: [2, s === 0 ? -8 : -7], fR: [2, s === 0 ? -6 : -4],
    hL: [B.aL, s === 0 ? -10 : s === 2 ? -8 : -9], hR: [B.aR, s === 2 ? -10 : s === 0 ? -8 : -9] }; },
  gaUpp: (f, B) => { const p = POSER.ga(f, B); p.dir = 1; return p; },
  gaSida: (f) => { const s = f % 4;
    if(s === 0) return { dir: 3, fL: [3, -4], kL: [2, -7], fR: [-3, -4], kR: [-2, -7], eL: [-1, -12], hL: [-2, -9], eR: [1, -12], hR: [3, -10] };
    if(s === 1) return { dir: 3, hy: 1, fL: [0, -4], fR: [1, -5], kR: [2, -8] };
    if(s === 2) return { dir: 3, fL: [-3, -4], kL: [-2, -7], fR: [3, -4], kR: [2, -7], eL: [1, -12], hL: [3, -10], eR: [-1, -12], hR: [-2, -9] };
    return { dir: 3, hy: 1, fL: [1, -5], kL: [2, -8], fR: [0, -4] }; },
  spring: (f, B) => { const s = f % 4, v = s === 0, h = s === 2, luft = s % 2;
    return { dir: 1, svett: 1, lyft: luft ? 1 : 0, kL: [-3, v ? -8 : -7], fL: [-3, v ? -7 : luft ? -5 : -4], kR: [2, h ? -8 : -7], fR: [2, h ? -7 : luft ? -5 : -4],
      eL: [B.aL - 1, -12], hL: [B.aL, v ? -10 : h ? -15 : -12], eR: [B.aR + 1, -12], hR: [B.aR, h ? -10 : v ? -15 : -12] }; },
  bank: (f, B) => { const u = [0, 3, 6, 3][f % 4], g = B.a + 2, by = -16 - u;
    return { dir: 0, lig: 1, svett: 1, kamp: u < 6, hip: [0, -10], sh: [0, -17], kL: [-4, -8], fL: [-5, -4], kR: [3, -8], fR: [4, -4],
      eL: [-g - (u < 3 ? 1 : 0), by + (u < 3 ? 3 : 3)], hL: [-g, by], eR: [g + (u < 3 ? 0 : -1), by + 3], hR: [g - 1, by], stang: { y: by, bak: 1 } }; },
  curl: (f, B) => { const s = f % 4, upp = (a, d) => ({ e: [a, -12], h: [a - d, -16] }), mitt = (a, d) => ({ e: [a, -12], h: [a - d, -13] }), ner = (a) => ({ e: [a, -12], h: [a, -9] });
    const L = s === 0 ? upp(B.aL, -1) : s === 2 ? ner(B.aL) : mitt(B.aL, -1), R = s === 2 ? upp(B.aR, 1) : s === 0 ? ner(B.aR) : mitt(B.aR, 1);
    return { dir: 0, svett: 1, eL: L.e, hL: L.h, eR: R.e, hR: R.h, hantlar: 1 }; },
  rodd: (f) => { const s = [0, 1, 2, 1][f % 4], hx = [-2, -5, -7][s];
    return { dir: 3, svett: 1, sitt: 1, hip: [hx, -6], sh: [[1, -4, -9][s], -13], kL: [[3, 2, 0][s], [-10, -9, -7][s]], fL: [7, -6], kR: [[3, 2, 0][s], [-10, -9, -7][s]], fR: [7, -6],
      eL: [[5, 1, -9][s], [-11, -10, -9][s]], hL: [[9, 5, -4][s], -11], eR: [[5, 1, -9][s], [-11, -10, -9][s]], hR: [[9, 5, -4][s], -11], rodd: 1 }; },
  cykel: (f) => { const a = f * Math.PI / 2, c = Math.round(Math.cos(a) * 2), s = Math.round(Math.sin(a) * 2);
    return { dir: 3, svett: 1, sitt: 1, hip: [-3, -11], sh: [0, -18], eL: [3, -14], hL: [6, -16], eR: [4, -14], hR: [7, -16],
      kL: [3, -11 + (s < 0 ? -1 : 0)], fL: [1 + c, -7 + (s > 0 ? 1 : s < 0 ? -1 : 0)], kR: [3, -11 + (s > 0 ? -1 : 0)], fR: [1 - c, -7 - (s > 0 ? 1 : s < 0 ? -1 : 0)] }; },
  knaboj: (f, B) => { const d = [0, 2, 4, 2][f % 4], k = d >> 1;
    return { dir: 0, svett: 1, kamp: d > 0, hip: [0, -9 + d], sh: [0, -16 + d], kL: [-4 - k, -7 + k], fL: [-4, -4], kR: [3 + k, -7 + k], fR: [3, -4],
      eL: [B.aL - 1, -12 + d], hL: [B.aL - 2, -15 + d], eR: [B.aR + 1, -12 + d], hR: [B.aR + 2, -15 + d], stang: { y: -16 + d, bak: 1 } }; },
  kabel: (f, B) => { const u = [0, 1, 2, 1][f % 4];
    return { dir: 1, svett: 1, kL: [-4, -7], fL: [-4, -4], kR: [3, -7], fR: [3, -4],
      eL: [[-B.a - 2, -B.a - 1, -B.a][u], [-15, -13, -12][u]], hL: [[-9, -8, -4][u] - (B.a - 5), [-17, -13, -10][u]], eR: [[B.aR + 2, B.aR + 1, B.aR][u], [-15, -13, -12][u]], hR: [[9, 8, 4][u] + (B.a - 5), [-17, -13, -10][u]], kabel: 1 }; },
  boxa: (f) => { const p = f % 4, st = { dir: 3, svett: 1, handskar: 1, sh: [p === 3 ? 2 : 1, -16], fL: [3, -4], kL: [3, -7], fR: [-3, -4], kR: [-2, -7] };
    st.eL = p === 3 ? [5, -13] : [2, -12]; st.hL = p === 3 ? [9, -14] : [4, -15]; st.eR = p === 1 ? [5, -14] : [3, -12]; st.hR = p === 1 ? [9, -15] : [6, -14]; return st; },
  pullup: (f, B) => { const u = [0, 2, 3, 2][f % 4], hy = -11 - u;
    return { dir: 1, svett: 1, hang: 1, hip: [0, hy], sh: [0, -18 - u], kL: [-3, hy + 3], fL: [-3, hy + 3], kR: [2, hy + 3], fR: [2, hy + 3],
      eL: [u ? -B.a - 2 : -B.a + 1, u ? -21 + (u > 2 ? 1 : 0) : -21], hL: [-6, -24], eR: [u ? B.aR + 2 : B.aR - 1, u ? -21 + (u > 2 ? 1 : 0) : -21], hR: [6, -24] }; },
  yoga: (f, B) => { const p = Math.floor(f / 4) % 3, an = f % 4 === 2 ? 1 : 0;
    if(p === 0) return { dir: 0, blunda: 1, hy: an, kR: [6, -8], fR: [1, -9], eL: [B.aL, -11], hL: [-1, -13], eR: [B.aR, -11], hR: [0, -13] };                       // trädet
    if(p === 1) return { dir: 0, hip: [0, -8], sh: [0, -15 + an], kL: [-6, -6], fL: [-8, -4], kR: [5, -7], fR: [7, -4], eL: [B.aL - 3, -14 + an], hL: [B.aL - 6, -14 + an], eR: [B.aR + 3, -14 + an], hR: [B.aR + 6, -14 + an] };   // krigaren
    return { dir: 0, hy: an, eL: [B.aL - 1, -20], hL: [B.aL - 1, -25 - an], eR: [B.aR + 1, -20], hR: [B.aR + 1, -25 - an] }; },                                                         // hälsningen
  pump: (f, B) => { const s = f % 4, g = B.a + 1, y = s === 0 ? -9 : s === 2 ? -27 : -15;
    return { dir: 0, svett: 1, kamp: s === 2, eL: s === 2 ? [-g, -21] : s === 0 ? [B.aL, -12] : [-g, -12], hL: [-g, y], eR: s === 2 ? [g - 1, -21] : s === 0 ? [B.aR, -12] : [g - 1, -12], hR: [g - 1, y], stang: { y, typ: 'pump' } }; },
  hyrox: (f) => { const s = f % 4, B2 = [[[2, -4], [3, -7], [-6, -4], [-3, -7]], [[0, -4], [2, -7], [-3, -5], [0, -8]], [[-6, -4], [-3, -7], [2, -4], [3, -7]], [[-3, -5], [0, -8], [0, -4], [2, -7]]][s];
    return { dir: 3, svett: 1, kamp: 1, hip: [-1, -9], sh: [5, -14], fL: B2[0], kL: B2[1], fR: B2[2], kR: B2[3], eL: [8, -12], hL: [11, -11], eR: [8, -13], hR: [11, -12] }; },
  hopp: (f, B) => { const s = f % 4;
    if(s === 0) return { dir: 0, svett: 1 };
    if(s === 2) return { dir: 0, svett: 1, lyft: 3, kL: [-5, -7], fL: [-6, -4], kR: [4, -7], fR: [5, -4], eL: [B.aL - 2, -19], hL: [B.aL - 1, -24], eR: [B.aR + 2, -19], hR: [B.aR + 1, -24] };
    return { dir: 0, svett: 1, lyft: s === 1 ? 2 : 1, kL: [-4, -7], fL: [-5, -4], kR: [3, -7], fR: [4, -4], eL: [B.aL - 3, -15], hL: [B.aL - 5, -15], eR: [B.aR + 3, -15], hR: [B.aR + 5, -15] }; },
  sitta: (f, B) => ({ dir: 0, hip: [0, -7], sh: [0, f % 8 === 4 ? -13 : -14], kL: [-3, -5], fL: [-3, -4], kR: [2, -5], fR: [2, -4], eL: [B.aL, -10], hL: [B.aL + 2, -7], eR: [B.aR, -10], hR: [B.aR - 2, -7], handduk: 1 }),
  jubel: (f, B) => ({ dir: 0, lyft: f % 2 ? 2 : 0, glad: 1, eL: [B.aL - 2, -19], hL: [B.aL - 1, -24], eR: [B.aR + 2, -19], hR: [B.aR + 1, -24] }),
  ledsen: () => ({ dir: 0, ledsen: 1, hy: 2, sh: [0, -15] }),
  moppa: (f, B) => { const s = [-1, 0, 1, 0][f % 4]; return { dir: 0, eL: [B.aL - 1, -12], hL: [-8 + (s < 0 ? -1 : 0), -10], eR: [B.aR, -12 + (s > 0 ? 1 : 0)], hR: [B.aR - 1, -9 + (s > 0 ? 1 : 0)], mopp: s }; },
  disk: (f, B) => ({ dir: 0, blunda: f % 4 === 3, eL: [B.aL, -12], hL: [B.aL + 2, f % 4 === 1 ? -11 : -10], eR: [B.aR, -12], hR: [B.aR - 2, f % 4 === 2 ? -11 : -10] }),
  lyft: (f, B) => ({ ...POSER.pump(2, B), kamp: 0, svett: 0, glad: 1, hip: [0, -7], sh: [0, -14], stang: { y: -27, bak: 1 } }),      // appikonens pose: glad, skivstången över huvudet
  coach: (f, B) => { const s = f % 8 < 4; return s ? { dir: 0, glad: 1, eL: [B.aL - 2, -18], hL: [B.aL - 1 + (f % 2), -23], eR: [B.aR, -12], hR: [B.aR - 2, -11], platta: 1 }
    : { dir: 0, pipa: 1, eL: [B.aL, -12], hL: [-3, -16], eR: [B.aR, -12], hR: [B.aR - 2, -11], platta: 1 }; },
};
export const POSFRAMES = { sta: 8, ga: 4, gaUpp: 4, gaSida: 4, spring: 4, bank: 4, curl: 4, rodd: 4, cykel: 4, knaboj: 4, kabel: 4, boxa: 4, pullup: 4, yoga: 12, pump: 4, hyrox: 4, hopp: 4, sitta: 8, jubel: 2, ledsen: 1, moppa: 4, disk: 4, coach: 8 };
const PROF = [[8, 8, 8, 8, 8, 8, 8, 8], [10, 10, 10, 8, 8, 8, 8, 8], [12, 12, 12, 12, 10, 10, 8, 8]];
const SPROF = [[6, 6, 6, 6, 6, 6, 6, 6], [7, 7, 7, 6, 6, 6, 6, 6], [8, 8, 8, 8, 7, 7, 6, 6]];
// ritar figuren i en ARK.Pix (med kontur och markskugga om ra inte är satt)
function figPix(look, steg, pose, f, spegla, roll, gym, ra){
  steg = Math.max(0, Math.min(2, steg | 0));
  const F = Fig(), K = utstyrsel(F, look, roll, gym), B = { st: steg, a: [5, 6, 8][steg], tj: steg >= 2 ? 3 : 2 };
  B.aL = -B.a; B.aR = B.tj === 3 ? B.a - 1 : B.a;
  const Q = (POSER[pose] || POSER.sta)(f, B), ly = -(Q.lyft || 0), vy = Q.dir || 0, sida = vy >= 2, bak = vy === 1, tj = B.tj;
  const hip = Q.hip || [0, -9], sh = Q.sh || [hip[0], hip[1] - 7];
  const Y = (p) => [p[0], p[1] + ly], hp = Y(hip), sp = Y(sh);
  const ben = (jx, k, ft, part, fj) => { k = Y(k); ft = Y(ft);
    const jy = hp[1] + (Q.sitt ? 0 : 2), up = fj ? K.rbF : K.rb, hud = fj ? K.rsF : K.rs, ned = K.korta ? hud : up;
    F.lem(jx, jy, k[0], k[1], 3, ned, part); F.lem(k[0], k[1], ft[0], ft[1], 3, ned, part); F.lem(jx, jy, k[0], k[1], 3, up, part);
    if(K.rsp) F.rect(ft[0] - 1, ft[1], 3, 2, K.rsp, part);
    if(Q.hang && !sida){ F.rect(ft[0] - 1, ft[1] + 2, 3, 2, fj ? K.rskF : K.rsk, part + 20); F.ton(ft[0], ft[1] + 3, 2); return; }
    if(K.barfota) F.rect(ft[0] - 1, ft[1] + 2, sida ? 4 : 3, 2, hud, part);
    else F.rect(ft[0] - 1, ft[1] + 2, sida ? 4 : 3, 2, fj ? K.rskF : K.rsk, part + 20); };
  const arm = (ax, e, hd, part, fj) => { e = Y(e); hd = Y(hd);
    const ay = sp[1] + 1, hud = fj ? K.rsF : K.rs, tr = fj ? K.raF : K.ra;
    F.lem(ax, ay, e[0], e[1], tj, hud, part); F.lem(e[0], e[1], hd[0], hd[1], tj, hud, part);
    if(!K.linne){ if(K.arm > 0.8){ F.lem(ax, ay, e[0], e[1], tj, tr, part); F.lem(e[0], e[1], e[0] + (hd[0] - e[0]) * 0.6, e[1] + (hd[1] - e[1]) * 0.6, tj, tr, part); }
      else F.lem(ax, ay, ax + (e[0] - ax) * K.arm, ay + (e[1] - ay) * K.arm, tj, tr, part); }
    if(K.rhs) F.pkt(hd[0], hd[1], tj, K.rhs, part);
    return hd; };
  const D = sida
    ? { kL: [hip[0], hip[1] + 2], fL: [hip[0], hip[1] + 5], kR: [hip[0], hip[1] + 2], fR: [hip[0], hip[1] + 5], eL: [sh[0], sh[1] + 4], hL: [sh[0], sh[1] + 7], eR: [sh[0] + 1, sh[1] + 4], hR: [sh[0] + 1, sh[1] + 7] }
    : { kL: [hip[0] - 3, hip[1] + 2], fL: [hip[0] - 3, hip[1] + 5], kR: [hip[0] + 2, hip[1] + 2], fR: [hip[0] + 2, hip[1] + 5], eL: [sh[0] + B.aL, sh[1] + 4], hL: [sh[0] + B.aL, sh[1] + 7], eR: [sh[0] + B.aR, sh[1] + 4], hR: [sh[0] + B.aR, sh[1] + 7] };
  const q = (n) => Q[n] || D[n];
  const bal = () => { const n = hp[1] - sp[1] + 1;
    for(let j = 0; j < n; j++){ const t = n > 1 ? j / (n - 1) : 0, cx = Math.round(sp[0] + (hp[0] - sp[0]) * t), k = Math.min(7, Math.round(j * 7 / Math.max(1, n - 1))), yy = sp[1] + j, byx = j >= n - 2;
      if(sida){ const wj = SPROF[steg][k], x0 = cx - 3 - (wj === 8 ? 1 : 0); F.rect(x0, yy, wj, 1, byx ? K.rb : K.rt, byx ? 5 : 4);
        if(byx) continue;
        if(K.linne && j === 0){ F.rect(x0 + 1, yy, wj - 2, 1, K.rs, 4); F.px(x0 + (wj >> 1), yy, K.rt, 4); }
        if(K.rrd) F.px(x0 + (wj >> 1), yy, K.rrd, 4); if(K.rbr && j === 2) F.rect(x0, yy, wj, 1, K.rbr, 4);
        if(K.logga && j === 5) F.rect(x0, yy, wj, 1, K.ror, 4); if(K.rm && j < 5) F.px(x0 + wj - 1, yy, K.rm, 4);
        if(K.hangsle && j < 3) F.px(x0 + wj - 2, yy, K.rvi, 4);
        if(steg >= 2 && j === 3) F.ton(x0 + wj - 1, yy, 2);
        continue; }
      const wj = PROF[steg][k], x0 = cx - wj / 2, x1 = x0 + wj - 1, ins = wj >= 12 ? 2 : 1;
      F.rect(x0, yy, wj, 1, byx ? K.rb : K.rt, byx ? 5 : 4);
      if(byx) continue;
      if(K.linne){
        if(j <= 1) for(let x = x0; x <= x1; x++) if(x !== x0 + ins && x !== x0 + ins + 1 && x !== x1 - ins && x !== x1 - ins - 1) F.px(x, yy, K.rs, 4);
        if(j === 2){ F.px(x0, yy, K.rs, 4); F.px(x1, yy, K.rs, 4); }
      } else if(!bak && j === 0){ F.px(cx - 1, yy, K.rs, 4); F.px(cx, yy, K.rs, 4); if(K.krage){ F.px(cx - 2, yy, K.rvi, 4); F.px(cx + 1, yy, K.rvi, 4); } }
      if(K.rm && !bak){ F.px(cx - 1, yy, K.rm, 4); F.px(cx, yy, K.rm, 4); if(j === 0){ F.px(cx - 2, yy, K.rm, 4); F.px(cx + 1, yy, K.rm, 4); F.px(cx - 1, yy, K.rs, 4); F.px(cx, yy, K.rs, 4); } if(j === 1){ F.det(cx - 1, yy, ORANGE[2]); F.det(cx, yy, ORANGE[2]); } }
      if(K.namn && !bak && j === 2){ F.det(x1 - 1, yy, GULD[1]); F.det(x1 - 2, yy, GULD[0]); }
      if(K.logga){ if(!bak && (j === 2 || j === 3)) F.rect(cx - 2, yy, 3, 1, K.rvi, 4); if(j === 5) F.rect(x0, yy, wj, 1, K.ror, 4); }
      if(K.rrd){ F.px(x0, yy, K.rrd, 4); F.px(x1, yy, K.rrd, 4); }
      if(K.rbr && j === 2) F.rect(x0 + (K.linne ? 1 : 0), yy, wj - (K.linne ? 2 : 0), 1, K.rbr, 4);
      if(K.hangsle){ if(j < 2){ F.px(x0 + 1, yy, K.rvi, 4); F.px(x1 - 1, yy, K.rvi, 4); } else if(!bak && j < 5) F.rect(x0 + 1, yy, wj - 2, 1, K.rvi, 4); }
      if(K.pipa && !bak){ if(j === 1){ F.det(cx - 2, yy, VITT[1]); F.det(cx + 1, yy, VITT[1]); } if(j === 2){ F.det(cx - 1, yy, GULD[0]); F.det(cx, yy, GULD[2]); } }
      // kroppssteget: bröstmuskler och magrutor (fram), skulderblad och ryggrad (bak)
      if(steg >= 2 && !bak && !K.logga && !K.hangsle){ if(j === 1){ F.ton(x0 + 2, yy, 0); F.ton(cx + 1, yy, 0); }
        if(j === 3) for(let x = x0 + 1; x < x1; x++) if(x !== cx - 1 && x !== cx) F.ton(x, yy, 2);
        if(j === 2 || j === 4){ F.ton(cx - 1, yy, 2); } if(j === 5){ F.ton(cx - 3, yy, 2); F.ton(cx - 1, yy, 2); F.ton(cx + 1, yy, 2); } }
      else if(steg >= 2 && !bak && K.logga){ if(j === 4) for(let x = x0 + 1; x < x1; x++) if(x !== cx - 1 && x !== cx) F.ton(x, yy, 2); }
      else if(steg === 1 && !bak && j === 3 && !K.logga && !K.hangsle){ F.ton(cx - 3, yy, 2); F.ton(cx - 2, yy, 2); F.ton(cx + 1, yy, 2); F.ton(cx + 2, yy, 2); }
      if(steg >= 2 && bak){ if(j === 2){ F.ton(cx - 4, yy, 2); F.ton(cx - 3, yy, 2); F.ton(cx + 2, yy, 2); F.ton(cx + 3, yy, 2); } if(j >= 1 && j <= 5) F.ton(cx - 1, yy, 2); }
      else if(steg === 1 && bak && j >= 2 && j <= 4) F.ton(cx - 1, yy, 2);
    }
    if(Q.handduk){ F.rect(sp[0] - 4, sp[1], 2, 5, K.rvi, 12); F.rect(sp[0] + 2, sp[1], 2, 5, K.rvi, 12); F.det(sp[0] - 4, sp[1] + 4, TURK[1]); F.det(sp[0] - 3, sp[1] + 4, TURK[1]); F.det(sp[0] + 2, sp[1] + 4, TURK[1]); F.det(sp[0] + 3, sp[1] + 4, TURK[1]); }
  };
  const stang = (yy, typ) => { const x0 = typ === 'pump' ? -11 : -12, x1 = -x0 - 1; yy += ly;
    F.rect(x0, yy, x1 - x0 + 1, 1, K.rst, 30);
    const pl = (x, w, hh, r) => F.rect(x, yy - (hh >> 1), w, hh, r, 31 + (x > 0 ? 1 : 0));
    if(typ === 'pump'){ pl(x0 - 1, 2, 5, K.rtu); pl(x1, 2, 5, K.rtu); pl(x0 + 1, 1, 3, K.ror); pl(x1 - 1, 1, 3, K.ror); }
    else if(steg === 0){ pl(x0 - 1, 2, 5, K.rsv); pl(x1, 2, 5, K.rsv); }
    else if(steg === 1){ pl(x0 - 1, 3, 7, K.rtu); pl(x1 - 1, 3, 7, K.rtu); }
    else { pl(x0 - 1, 3, 9, K.ror); pl(x1 - 1, 3, 9, K.ror); F.rect(x0 + 2, yy - 3, 1, 7, K.rsv, 33); F.rect(x1 - 2, yy - 3, 1, 7, K.rsv, 34); } };
  const hc = sp[0] + (Q.hx || 0) + (sida ? 1 : 0), ht = sp[1] - 9 + (Q.hy || 0);
  let H1, H2;
  if(Q.kabel){ for(const [hd, px] of [[Y(q('hL')), -10], [Y(q('hR')), 10]]) F.lem(hd[0], hd[1], px, -19, 1, K.rst, 40); }
  if(sida){
    if(Q.rodd){ F.rect(hp[0] - 3, hp[1] + 3, 6, 2, K.rsv, 41); const hd = Y(q('hL')); F.lem(hd[0] + 1, hd[1], 11, -10, 1, K.rst, 40); }
    H2 = arm(sp[0] + 1, q('eR'), q('hR'), 1, true);
    ben(hp[0], q('kR'), q('fR'), 2, true); ben(hp[0], q('kL'), q('fL'), 3, false);
    bal(); huvud(F, hc, ht, 3, K, Q);
    H1 = arm(sp[0], q('eL'), q('hL'), 13, false);
    if(Q.rodd){ F.rect(H1[0], H1[1] - 2, 1, 4, K.rsv, 42); }
  } else if(bak){
    H1 = arm(sp[0] + B.aL, q('eL'), q('hL'), 13, false); H2 = arm(sp[0] + B.aR, q('eR'), q('hR'), 14, false);
    ben(hp[0] - 3, q('kL'), q('fL'), 2, false); ben(hp[0] + 2, q('kR'), q('fR'), 3, false);
    bal(); huvud(F, hc, ht, 1, K, Q);
  } else {
    ben(hp[0] - 3, q('kL'), q('fL'), 2, false); ben(hp[0] + 2, q('kR'), q('fR'), 3, false);
    if(Q.lig){ F.ton(q('kL')[0] - 1, q('kL')[1] - 1, 0); F.ton(q('kR')[0] - 1, q('kR')[1] - 1, 0); }
    bal();
    if(Q.stang && Q.stang.bak) stang(Q.stang.y, Q.stang.typ);
    huvud(F, hc, ht, 0, K, Q);
    if(Q.stang && !Q.stang.bak) stang(Q.stang.y, Q.stang.typ);
    H1 = arm(sp[0] + B.aL, q('eL'), q('hL'), 13, false); H2 = arm(sp[0] + B.aR, q('eR'), q('hR'), 14, false);
  }
  // det figuren håller i
  if(Q.hantlar) for(const H of [H1, H2]){ const hh = steg >= 2 ? 5 : 3, r = steg >= 2 ? K.ror : steg === 1 ? K.rtu : K.rsv, o = hh >> 1; F.rect(H[0] - 3, H[1] - o, 2, hh, r, 35); F.rect(H[0] + (tj === 3 ? 2 : 1), H[1] - o, 2, hh, r, 36); }
  if(Q.handskar) for(const H of [H2, H1]){ F.rect(H[0] - 1, H[1] - 2, 4, 4, H === H2 ? F.ramp([PAL.rod[1], PAL.rod[2], PAL.rod[3]]) : K.rro, H === H2 ? 37 : 38); }
  if(Q.mopp !== undefined){ const mx = -9 + Q.mopp * 2; F.lem(-8, -20, mx, -3, 1, K.rtr, 39); F.pkt(H1[0], H1[1], tj, K.rhs || K.rs, 13);
    F.rect(mx - 3, -3, 7, 2, K.rvi, 43); F.rect(mx - 3, -4, 7, 1, K.rtu, 43); F.det(mx - 2, -2, VITT[2]); F.det(mx, -2, VITT[2]); F.det(mx + 2, -2, VITT[2]); }
  if(Q.platta){ F.rect(H2[0] - 2, H2[1] - 4, 5, 6, K.rtr, 44); F.rect(H2[0] - 1, H2[1] - 3, 3, 4, K.rvi, 44); F.det(H2[0] - 1, H2[1] - 2, PAL.papper[3]); F.det(H2[0], H2[1] - 2, PAL.papper[3]); F.det(H2[0] - 1, H2[1], PAL.papper[3]); F.det(H2[0], H2[1] - 4, STAL[1]); F.pkt(H2[0] + 2, H2[1] + 1, 2, K.rs, 14); }
  const P = Pix(FW, FH); F.till(P, spegla);
  if(ra) return P;
  P.kontur();
  const mx = (x) => spegla ? FW - 1 - x : x;
  if(!Q.lig && !Q.sitt){ const lyft = (Q.lyft || 0) + (Q.hang ? 3 : 0), rx = lyft > 1 ? 4 : 5 + (steg >= 2 ? 1 : 0), cx = FAX + hip[0];
    for(let j = 0; j < 3; j++) for(let i = -rx - (j === 1 ? 1 : 0); i < rx + (j === 1 ? 1 : 0); i++) if(P.get(mx(cx + i), 30 + j) < 0) P.px(mx(cx + i), 30 + j, SKUGGA, 0.26); }
  // svettdroppar läggs på efter konturen (de ska glittra)
  if(Q.svett && f % 4 >= 2){ const sx = FAX + hc + (sida ? -6 : 6), sy = FAY + ht + 2; if(sy > 0){ P.px(mx(sx), sy, 0x6cc4e4); P.px(mx(sx), sy + 1, 0xa8e4f0); if(steg < 2 && f % 4 === 3) P.px(mx(sx + (sida ? -1 : 1)), sy + 3, 0x6cc4e4); } }
  return P;
}
// roll: 0 medlem, 'pt', 'rec', 'stad', 'yoga', 'spin', 'pump', 'hyrox' – personalen har egna kläder
export function figur(look, steg, pose, f, spegla, roll = 0, gymtroja = 0){
  const fr = ((f | 0) % (POSFRAMES[pose] || 4) + (POSFRAMES[pose] || 4)) % (POSFRAMES[pose] || 4);
  const key = `f${look.hud}${look.har}${look.frisyr}${look.troja}${look.byxa}${look.linne}${look.flicka}${look.sko}.${steg}.${pose}.${fr}.${spegla ? 1 : 0}.${roll}.${gymtroja ? 1 : 0}`;
  return cache(key, () => canv(figPix(look, steg, pose, fr, !!spegla, roll, gymtroja, false)));
}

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
