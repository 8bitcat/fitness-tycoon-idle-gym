// Grafiken i Fitness Tycoon: Idle Gym – allt ritat i kod i Drömgården-stilen (rules/pixelstil.md):
// 1 bildpunkt = 2×2 CSS-pixlar, en ruta = 16 bildpunkter, ljus uppifrån vänster, sel-out-kontur (ARK.Pix.kontur),
// varma toner och markskugga. Varje motiv ritas en gång i en ARK.Pix och cachas som canvas i bildpunkter;
// spel.js ritar dem ×2 utan utjämning.
const A = window.ARK, PAL = A.PAL, Pix = A.Pix, mix = A.mix, mul = A.mul, hash = A.hash;
export const T = 16;            // bildpunkter per ruta
export const S = 2;             // CSS-pixlar per bildpunkt
const CACHE = new Map();
function cache(key, fn){ let v = CACHE.get(key); if(!v){ v = fn(); CACHE.set(key, v); if(CACHE.size > 900){ const k0 = CACHE.keys().next().value; CACHE.delete(k0); } } return v; }

// ramper som inte finns i ARK.PAL
const GUMMI = [0x8a7470, 0x6c5a58, 0x564644, 0x3e3232];       // gummimatta, varm
const BETONG = [0xc8bca8, 0xb0a490, 0x968a78, 0x7a6e60];
const TEGEL = [0xd8785c, 0xb85c46, 0x964636, 0x6e3028];
const FOG = 0xe8d4b4;
const STAL = [0xf0ece4, 0xc8c2b8, 0x9a948c, 0x6c6660, 0x48423e];
const SVART = [0x6a5c60, 0x4a3e44, 0x34282e, 0x241a20];      // varm mörk (aldrig ren svart)
const TURK = [0xa8ece0, 0x5cc8b8, 0x3fa7a0, 0x2a7a78];        // konceptets accent #3fa7a0
const ORANGE = [0xffb890, 0xf08a5c, 0xe8643c, 0xb04428];      // konceptets accent #e8643c
const GULD = PAL.gul;
const ROST = [0xd8a070, 0xb07444, 0x8a5430, 0x5e3820];
export const LEVF = [ROST, ORANGE, GULD];                         // nivåfärg: 1 sliten, 2 standard, 3 guld
export const PALETT = { GUMMI, BETONG, TEGEL, STAL, SVART, TURK, ORANGE, ROST };

// ---------- hjälp ----------
function box(P, x, y, w, h, r, ljus = true){            // platt låda med ljus överkant/vänster och skugga
  P.rect(x, y, w, h, r[1]);
  if(ljus){ P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]); }
  P.rect(x, y + h - 1, w, 1, r[2]); P.rect(x + w - 1, y + 1, 1, h - 1, r[2]);
}
function kloss(P, x, y, w, top, front, r){              // låda sedd snett uppifrån: topp + framsida
  box(P, x, y, w, top, [r[0], r[0], r[1]]);
  box(P, x, y + top, w, front, [r[1], r[2], r[3] ?? r[2]], false);
  P.rect(x, y + top, w, 1, r[1]);
}
const canv = (P) => P.canvas();

// ---------- golv och väggar ----------
// golvtyp: 0 betong (källaren), 1 trägolv, 2 ljust trägolv, 3 marmor (arenan)
export function golvRuta(typ, tx, ty){
  const v = Math.floor(hash(tx, ty, 7) * 4);
  return cache(`g${typ}.${v}`, () => {
    const P = Pix(T, T);
    if(typ === 0){
      P.rect(0, 0, T, T, BETONG[1]);
      for(let i = 0; i < 9; i++){ const x = Math.floor(hash(v, i, 1) * 15), y = Math.floor(hash(v, i, 2) * 15); P.px(x, y, i % 3 ? BETONG[2] : BETONG[0]); }
      P.rect(0, T - 1, T, 1, BETONG[2]); P.rect(T - 1, 0, 1, T, BETONG[2]);
      if(v === 2){ P.linje(3, 9, 7, 11, BETONG[2]); P.px(8, 11, BETONG[3]); }
    } else {
      const r = typ === 2 ? [0xf6d8a8, 0xe8c08a, 0xd0a06c, 0xb08050] : typ === 3 ? [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a888] : [PAL.tra[0], PAL.tra[1], PAL.tra[2], PAL.tra[3]];
      for(let p = 0; p < 4; p++){
        const y = p * 4, sk = (p + v) % 2 ? 7 : 12;
        P.rect(0, y, T, 4, typ === 3 ? r[1] : r[1]);
        P.rect(0, y, T, 1, r[0]);
        P.rect(0, y + 3, T, 1, r[2]);
        P.px(sk, y + 1, r[2]); P.px(sk, y + 2, r[2]);
        if(typ !== 3 && hash(v, p, 3) > 0.6) P.px(Math.floor(hash(v, p, 4) * 14) + 1, y + 2, r[2]);
        if(typ === 3 && hash(v, p, 5) > 0.5) P.linje(2, y + 1, 6, y + 2, r[2]);
      }
    }
    return canv(P);
  });
}
export function gummiRuta(){
  return cache('gummi', () => { const P = Pix(T, T); P.rect(0, 0, T, T, GUMMI[1]); P.ram(0, 0, T, T, GUMMI[2]); P.rect(0, 0, T, 1, GUMMI[0]);
    for(let i = 0; i < 6; i++) P.px(2 + (i * 5) % 13, 3 + (i * 7) % 11, GUMMI[2]); return canv(P); });
}
// bakväggens framsida, en ruta bred, 32 bildpunkter hög. stil: 0 tegel (källare), 1 målad, 2 fönster, 3 arena
export function vaggRuta(stil, tx){
  const v = tx % 4;
  return cache(`v${stil}.${v}`, () => {
    const P = Pix(T, 32);
    if(stil === 0){
      P.rect(0, 0, T, 32, FOG);
      for(let r = 0; r < 8; r++){ const off = r % 2 ? 4 : 0;
        for(let k = -1; k < 3; k++){ const x = k * 8 + off; P.rect(x, r * 4, 7, 3, hash(tx * 3 + k, r, 1) > 0.8 ? TEGEL[2] : TEGEL[1]); P.rect(x, r * 4, 7, 1, TEGEL[0]); } }
      if(v === 1){ P.rect(3, 3, 10, 6, 0x6cc4e4); P.rect(3, 3, 10, 1, 0xa8e4f0); P.ram(2, 2, 12, 8, PAL.tra[3]); P.rect(7, 3, 1, 6, PAL.tra[3]); P.rect(4, 7, 3, 2, 0x67a63e); }
    } else if(stil === 1 || stil === 2){
      const r = stil === 1 ? [0xfff4dc, 0xf2e0b8, 0xe0c890] : [0xd8f0ec, 0xb8e0d8, 0x8cc4bc];
      P.rect(0, 0, T, 32, r[1]); P.rect(0, 0, T, 2, r[0]);
      for(let i = 0; i < 4; i++) P.px(Math.floor(hash(v, i, 9) * 15), 4 + Math.floor(hash(v, i, 8) * 16), r[2]);
      P.rect(0, 22, T, 10, TURK[2]); P.rect(0, 22, T, 1, TURK[1]); P.rect(0, 31, T, 1, TURK[3]);
      if(stil === 2 && v % 2 === 0){ P.rect(2, 4, 12, 14, 0x8cd0ec); P.rect(2, 4, 12, 2, 0xc8ecf8); P.ram(1, 3, 14, 16, STAL[3]); P.rect(7, 4, 1, 14, STAL[3]); P.linje(3, 12, 6, 8, 0xe8f8ff); }
    } else {
      P.rect(0, 0, T, 32, SVART[1]); P.rect(0, 0, T, 1, SVART[0]);
      P.rect(0, 14, T, 3, ORANGE[2]); P.rect(0, 14, T, 1, ORANGE[1]);
      for(let i = 0; i < 3; i++) P.px(2 + i * 5, 6 + (v + i) % 4, GULD[1]);
      P.rect(0, 26, T, 6, SVART[2]);
    }
    return canv(P);
  });
}
export function vaggTopp(stil){             // tjocka väggens ovansida (sidväggar och framvägg sedda uppifrån)
  return cache('vt' + stil, () => { const r = stil === 0 ? TEGEL : stil === 3 ? SVART : [0xe8d0a8, 0xd0b48a, 0xa88c64, 0x7a6448];
    const P = Pix(8, 8); P.rect(0, 0, 8, 8, r[1]); P.rect(0, 0, 8, 1, r[0]); P.rect(0, 7, 8, 1, r[2]); return canv(P); });
}
export function dorr(oppen){
  return cache('dorr' + (oppen ? 1 : 0), () => {
    const P = Pix(T, 10);
    P.rect(0, 0, T, 10, PAL.tra[3]);
    if(oppen){ P.rect(1, 0, T - 2, 10, PAL.tra[4]); P.rect(1, 0, 2, 10, PAL.tra[1]); }
    else { box(P, 1, 0, T - 2, 10, [PAL.tra[0], PAL.tra[1], PAL.tra[2]]); P.rect(T - 4, 4, 2, 2, GULD[1]); P.rect(4, 2, 7, 3, 0x6cc4e4); }
    return canv(P);
  });
}
// utomhus: gräs, trottoar, gata
export function utRuta(typ, tx, ty){
  const v = Math.floor(hash(tx, ty, 3) * 4);
  return cache(`u${typ}.${v}`, () => {
    const P = Pix(T, T);
    if(typ === 'gras'){ const g = PAL.gras; P.rect(0, 0, T, T, g[2]);
      for(let i = 0; i < 7; i++){ const x = Math.floor(hash(v, i, 1) * 14), y = Math.floor(hash(v, i, 2) * 14); P.px(x, y, g[1]); P.px(x + 1, y, g[1]); P.px(x, y + 1, g[3]); }
      if(v === 1){ P.px(4, 5, 0xfff8ec); P.px(11, 10, PAL.gul[1]); } if(v === 3) P.px(9, 3, PAL.rod[1]);
    } else if(typ === 'sten'){ const s = PAL.sten; P.rect(0, 0, T, T, s[1]); P.rect(0, 0, T, 1, s[0]); P.rect(0, 7, T, 1, s[2]); P.rect(0, 15, T, 1, s[2]); P.rect(7 + (ty % 2) * 4 - 4, 0, 1, 7, s[2]); P.rect(11 - (ty % 2) * 4, 8, 1, 7, s[2]);
    } else if(typ === 'gata'){ P.rect(0, 0, T, T, 0x6a5e5c); if(v % 2) P.px(5, 9, 0x5a4e4c); P.px(12, 3, 0x7a6e6a);
    } else if(typ === 'linje'){ P.rect(0, 0, T, T, 0x6a5e5c); P.rect(2, 7, 8, 2, 0xf0e4cc);
    } else if(typ === 'kant'){ P.rect(0, 0, T, T, 0x6a5e5c); P.rect(0, 0, T, 3, PAL.sten[2]); P.rect(0, 0, T, 1, PAL.sten[1]); }
    return canv(P);
  });
}
export function trad(v){
  return cache('trad' + v, () => { const P = Pix(24, 34);
    P.skugga(12, 31, 9, 3);
    P.rect(10, 20, 4, 12, PAL.tra[2]); P.rect(10, 20, 1, 12, PAL.tra[1]);
    const g = PAL.gras; P.ellips(12, 13, 10, 10, g[3]); P.ellips(11, 11, 9, 8, g[2]); P.ellips(9, 8, 5, 4, g[1]); P.px(7, 6, g[0]); P.px(8, 6, g[0]);
    if(v % 2) { P.px(15, 12, PAL.rod[1]); P.px(6, 15, PAL.rod[1]); P.px(17, 7, PAL.rod[1]); }
    P.kontur(); return canv(P); });
}
export function cykelstall(){
  return cache('cstall', () => { const P = Pix(32, 18); P.skugga(16, 15, 14, 2);
    for(const x of [3, 18]){ P.ellips(x + 3, 12, 3, 3, SVART[2]); P.ellips(x + 3, 12, 1, 1, STAL[1]); P.ellips(x + 10, 12, 3, 3, SVART[2]); P.ellips(x + 10, 12, 1, 1, STAL[1]);
      P.linje(x + 3, 12, x + 7, 7, x > 10 ? TURK[2] : ORANGE[2]); P.linje(x + 7, 7, x + 10, 12, x > 10 ? TURK[2] : ORANGE[2]); P.rect(x + 5, 6, 3, 1, SVART[1]); }
    P.kontur(); return canv(P); });
}

// ---------- utrustningen ----------
// rita(id, niva, extra) → { c, ox, oy } där ox/oy är hur långt motivet sticker ut till vänster/uppåt från rutfotens
// övre vänstra hörn (i bildpunkter). w/h i rutor kommer från katalogen i data.js.
export function sak(id, w, h, niva = 1, flagga = 0){
  return cache(`s${id}.${w}.${h}.${niva}.${flagga}`, () => {
    const up = UPP[id] ?? 12, M = 2;
    const P = Pix(w * T + M * 2, h * T + up + M * 2);
    const ox = M, oy = up + M;            // rutfotens övre vänstra hörn i bufferten
    const F = RITA[id] || RITA.lada;
    F(P, ox, oy, w * T, h * T, niva, flagga);
    P.kontur();
    return { c: canv(P), ox: M, oy: up + M };
  });
}
const UPP = { spin: 14, reception: 16, blipp: 18, lopband: 14, bank: 12, hantel: 12, rodd: 6, cykel: 14, knaboj: 26, kabel: 28, sack: 30, pullup: 28, rigg: 30, yoga: 4, pump: 10, hyrox: 12, snack: 24, klader: 20, omkl: 24, bastu: 28, vaxt: 18, staty: 26, vatten: 18, hogtalare: 20, spegel: 26, lada: 10 };
const skugga = (P, x, y, w, h) => P.skugga(x + w / 2, y + h - 3, Math.max(3, w / 2 - 1), Math.max(2, Math.min(5, h / 4)));
const RITA = {
  lada(P, x, y, w, h){ kloss(P, x + 1, y + 2, w - 2, h - 8, 8, PAL.tra); },
  reception(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const r = n >= 3 ? [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468] : n === 2 ? [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a] : [0xd8a868, 0xb98450, 0x96643c, 0x74482c];
    // disken i nedre raden: topp + front
    const dy = y + T - 2;
    box(P, x + 1, dy, w - 2, 6, [r[0], r[0], r[1]]);
    box(P, x + 1, dy + 6, w - 2, 12, [r[1], r[2], r[3]], false);
    P.rect(x + 1, dy + 6, w - 2, 1, r[1]);
    // skylt med logga: hantel
    const lx = x + w / 2 - 6, ly = dy + 9; P.rect(lx, ly, 12, 6, n >= 3 ? SVART[1] : TURK[2]); P.rect(lx + 2, ly + 2, 8, 2, 0xfff8ec); P.rect(lx + 1, ly + 1, 2, 4, 0xfff8ec); P.rect(lx + 9, ly + 1, 2, 4, 0xfff8ec);
    if(n >= 3){ P.rect(x + 1, dy + 6, w - 2, 1, GULD[1]); }
    // dator och blippläsare på disken
    P.rect(x + 6, dy - 7, 10, 7, SVART[2]); P.rect(x + 7, dy - 6, 8, 5, 0x6cc4e4); P.rect(x + 7, dy - 6, 8, 1, 0xa8e4f0); P.rect(x + 10, dy - 1, 3, 2, SVART[1]);
    P.rect(x + w - 10, dy - 3, 4, 4, SVART[1]); P.px(x + w - 9, dy - 2, 0x86c04a); P.px(x + w - 8, dy - 2, 0x86c04a);
    // liten växt
    P.rect(x + w - 18, dy - 3, 4, 4, ORANGE[2]); P.ellips(x + w - 16, dy - 6, 3, 3, PAL.gras[2]); P.px(x + w - 17, dy - 8, PAL.gras[0]);
  },
  blipp(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    box(P, x + 2, y - 8, 4, 20, STAL); box(P, x + w - 6, y - 8, 4, 20, STAL);
    P.rect(x + 6, y + 2, w - 12, 2, STAL[2]); P.rect(x + 6, y + 6, w - 12, 2, STAL[2]);
    P.rect(x + 2, y - 12, 5, 4, SVART[1]); P.rect(x + 3, y - 11, 3, 2, 0x86c04a);
  },
  lopband(P, x, y, w, h, n, trasig){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    // ram och band
    box(P, x + 1, y + 2, w - 2, h - 4, [fr[1], fr[1], fr[3]]);
    P.rect(x + 3, y + 4, w - 6, h - 9, SVART[2]);
    for(let i = 0; i < h - 9; i += 3) P.rect(x + 3, y + 4 + i, w - 6, 1, SVART[1]);
    if(trasig){ P.rect(x + 4, y + 14, 5, 3, BETONG[1]); P.linje(x + 3, y + 13, x + 9, y + 18, SVART[3]); }
    // stolpar och skärm
    box(P, x + 2, y - 10, 2, 14, STAL); box(P, x + w - 4, y - 10, 2, 14, STAL);
    box(P, x + 2, y - 13, w - 4, 6, SVART); P.rect(x + 4, y - 12, w - 8, 3, trasig ? 0x8c2636 : 0x86c04a); if(!trasig) P.px(x + 5, y - 11, 0xfff8ec);
    P.rect(x + 1, y + h - 3, w - 2, 2, fr[2]);
  },
  bank(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    // bänken
    P.rect(x + 5, y + 8, w - 10, h - 10, STAL[3]);
    box(P, x + 4, y + 6, w - 8, h - 12, [fr[0], fr[1], fr[2]]);
    P.rect(x + 6, y + 8, w - 12, 1, fr[0]);
    P.rect(x + 5, y + h - 4, 2, 3, STAL[3]); P.rect(x + w - 7, y + h - 4, 2, 3, STAL[3]);
    // ställningen och stången
    box(P, x + 1, y - 6, 2, 12, STAL); box(P, x + w - 3, y - 6, 2, 12, STAL);
  },
  hantel(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    kloss(P, x + 1, y - 2, w - 2, 5, 8, [STAL[1], STAL[2], STAL[3], STAL[4]]);
    for(let i = 0; i < 5; i++){ const hx = x + 3 + i * 6, c = [fr[2], TURK[2], ORANGE[2], fr[2], SVART[2]][i];
      P.rect(hx, y - 4, 2, 4, c); P.rect(hx + 2, y - 3, 1, 2, STAL[2]); P.rect(hx + 3, y - 4, 2, 4, c); P.px(hx, y - 4, mix(c, 0xffffff, 0.4)); }
    P.rect(x + 2, y + T + 1, w - 4, h - T - 3, GUMMI[1]); P.ram(x + 2, y + T + 1, w - 4, h - T - 3, GUMMI[2]);
  },
  rodd(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    P.rect(x + 3, y + 7, w - 8, 3, STAL[2]); P.rect(x + 3, y + 7, w - 8, 1, STAL[1]);
    // svänghjul framtill (höger)
    P.ellips(x + w - 6, y + 6, 5, 5, fr[2]); P.ellips(x + w - 6, y + 6, 3, 3, fr[1]); P.ellips(x + w - 6, y + 6, 1, 1, SVART[2]);
    P.rect(x + 4, y + 10, 3, 3, SVART[2]); P.rect(x + w - 12, y + 10, 3, 3, SVART[2]);
    P.rect(x + w - 14, y + 4, 4, 2, SVART[1]);  // fotplatta
  },
  cykel(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    P.rect(x + 3, y + 11, w - 6, 3, SVART[2]);
    P.linje(x + 5, y + 11, x + 7, y - 2, fr[2]); P.linje(x + 6, y + 11, x + 8, y - 2, fr[1]);
    P.linje(x + 8, y + 4, x + 12, y - 6, fr[2]);
    P.ellips(x + 11, y + 6, 3, 3, SVART[2]); P.ellips(x + 11, y + 6, 1, 1, STAL[1]);
    P.rect(x + 4, y - 4, 5, 2, SVART[1]);  // sadel
    P.rect(x + 10, y - 8, 5, 2, STAL[2]);  // styre
  },
  knaboj(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    P.rect(x + 2, y + 2, w - 4, h - 4, GUMMI[1]); P.ram(x + 2, y + 2, w - 4, h - 4, GUMMI[2]);
    for(const [px, py] of [[3, 2], [w - 6, 2], [3, h - 8], [w - 6, h - 8]]) box(P, x + px, y + py - 20, 3, 26, [fr[0], fr[1], fr[2]]);
    P.rect(x + 3, y - 18, w - 6, 2, fr[2]); P.rect(x + 3, y + h - 28, w - 6, 2, fr[2]);
    // stången med vikter i ställningen
    P.rect(x + 1, y + 6, w - 2, 2, STAL[1]);
    for(const sx of [x + 1, x + w - 4]){ P.rect(sx, y + 2, 3, 10, SVART[2]); P.rect(sx, y + 2, 1, 10, SVART[1]); }
  },
  kabel(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    box(P, x + 2, y - 24, 3, 30, [fr[0], fr[1], fr[2]]); box(P, x + w - 5, y - 24, 3, 30, [fr[0], fr[1], fr[2]]);
    P.rect(x + 2, y - 26, w - 4, 3, fr[2]); P.rect(x + 2, y - 26, w - 4, 1, fr[1]);
    // viktstapel
    for(let i = 0; i < 6; i++){ P.rect(x + w / 2 - 5, y - 6 + i * 2, 10, 2, i % 2 ? SVART[2] : SVART[1]); }
    P.linje(x + w / 2, y - 22, x + w / 2, y - 7, STAL[2]);
    P.rect(x + 7, y - 18, 1, 12, STAL[3]); P.rect(x + w - 8, y - 18, 1, 12, STAL[3]);
    P.rect(x + 5, y - 7, 3, 2, SVART[2]); P.rect(x + w - 8, y - 7, 3, 2, SVART[2]);
    P.rect(x + 2, y + 7, w - 4, h - 9, GUMMI[1]); P.ram(x + 2, y + 7, w - 4, h - 9, GUMMI[2]);
  },
  sack(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = n >= 3 ? GULD : n === 2 ? PAL.rod : ROST;
    const bx = x + w - 13, bw = 9;
    P.rect(x + 1, y + 4, w - 2, h - 6, GUMMI[1]); P.ram(x + 1, y + 4, w - 2, h - 6, GUMMI[2]);
    P.linje(bx + 4, y - 30, bx + 4, y - 22, STAL[3]);
    box(P, bx, y - 22, bw, 24, [fr[0], fr[1], fr[2]]);
    P.rect(bx, y - 16, bw, 2, fr[3] ?? fr[2]); P.rect(bx, y - 4, bw, 2, fr[3] ?? fr[2]);
    P.px(bx + 2, y - 20, 0xfff8ec);
  },
  pullup(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    box(P, x + 2, y - 26, 3, 32, [fr[0], fr[1], fr[2]]); box(P, x + w - 5, y - 26, 3, 32, [fr[0], fr[1], fr[2]]);
    P.rect(x + 2, y - 26, w - 4, 2, STAL[1]); P.rect(x + 2, y - 25, w - 4, 1, STAL[3]);
    P.rect(x + 1, y + 6, 5, 3, SVART[2]); P.rect(x + w - 6, y + 6, 5, 3, SVART[2]);
  },
  rigg(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const fr = LEVF[n - 1];
    P.rect(x + 2, y + 2, w - 4, h - 4, GUMMI[1]); P.ram(x + 2, y + 2, w - 4, h - 4, GUMMI[2]);
    for(const px of [2, w / 2 - 1, w - 5]){ box(P, x + px, y - 28, 3, 34, [fr[0], fr[1], fr[2]]); box(P, x + px, y + h - 30, 3, 26, [fr[0], fr[1], fr[2]]); }
    P.rect(x + 2, y - 28, w - 4, 2, STAL[1]); P.rect(x + 2, y + h - 30, w - 4, 2, STAL[2]);
    // ringar
    for(const rx of [x + 10, x + 15]){ P.linje(rx, y - 26, rx, y - 14, 0xd8c8ac); P.ellips(rx, y - 12, 2, 2, fr[2]); P.px(rx, y - 12, -1); }
    // parallettes
    P.rect(x + w - 16, y + h - 8, 10, 1, STAL[2]); P.rect(x + w - 16, y + h - 7, 1, 2, STAL[3]); P.rect(x + w - 7, y + h - 7, 1, 2, STAL[3]);
  },
  yoga(P, x, y, w, h, n){
    const r = n >= 3 ? [0xfff4dc, 0xf2e0b8, 0xe0c890] : [0xf6d8a8, 0xe8c08a, 0xd0a06c];
    P.rect(x + 1, y + 1, w - 2, h - 2, r[1]); P.ram(x + 1, y + 1, w - 2, h - 2, r[2]); P.rect(x + 1, y + 1, w - 2, 1, r[0]);
    const mats = [PAL.lila, TURK, ORANGE, PAL.gras];
    for(let i = 0; i < 4; i++){ const mx = x + 4 + (i % 2) * (w / 2 - 2), my = y + 6 + Math.floor(i / 2) * (h / 2 - 3); const c = mats[i];
      P.rect(mx, my, w / 2 - 8, 12, c[1]); P.rect(mx, my, w / 2 - 8, 1, c[0]); P.rect(mx, my + 11, w / 2 - 8, 1, c[2]); }
    // lärarens matta längst upp i mitten och en växt
    P.rect(x + w / 2 - 5, y - 2, 10, 6, ORANGE[1]); P.rect(x + w / 2 - 5, y - 2, 10, 1, ORANGE[0]);
    P.rect(x + w - 7, y - 2, 4, 4, ORANGE[3]); P.ellips(x + w - 5, y - 5, 3, 3, PAL.gras[2]); P.px(x + w - 6, y - 7, PAL.gras[0]);
  },
  pump(P, x, y, w, h, n){
    const r = [0xf6d8a8, 0xe8c08a, 0xd0a06c];
    P.rect(x + 1, y + 1, w - 2, h - 2, r[1]); P.ram(x + 1, y + 1, w - 2, h - 2, r[2]); P.rect(x + 1, y + 1, w - 2, 1, r[0]);
    for(let i = 0; i < 5; i++){ const sx = x + 6 + (i % 3) * 20 + (i > 2 ? 10 : 0), sy = y + 14 + (i > 2 ? 16 : 0);
      P.rect(sx, sy, 12, 4, SVART[1]); P.rect(sx, sy, 12, 1, SVART[0]); }   // steppbrädor
    // ställ med stänger och en högtalare
    kloss(P, x + 3, y - 6, 18, 3, 7, [STAL[1], STAL[2], STAL[3], STAL[4]]);
    for(let i = 0; i < 3; i++){ P.rect(x + 4, y - 8 + i * 2, 16, 1, i % 2 ? PAL.rod[2] : TURK[2]); }
    box(P, x + w - 12, y - 8, 8, 12, SVART); P.ellips(x + w - 8, y - 4, 2, 2, SVART[3]); P.ellips(x + w - 8, y + 1, 1, 1, SVART[3]);
    P.rect(x + w / 2 - 6, y + 2, 12, 5, ORANGE[2]); P.rect(x + w / 2 - 6, y + 2, 12, 1, ORANGE[1]);     // instruktörens plats
  },
  spin(P, x, y, w, h, n){
    const r = [0x8a7470, 0x6c5a58, 0x564644];
    P.rect(x + 1, y + 1, w - 2, h - 2, r[1]); P.ram(x + 1, y + 1, w - 2, h - 2, r[2]); P.rect(x + 1, y + 1, w - 2, 1, r[0]);
    const cyk = (cx, cy, c) => { P.rect(cx - 5, cy + 4, 10, 2, SVART[2]); P.linje(cx - 3, cy + 4, cx - 1, cy - 8, c[2]); P.linje(cx - 1, cy - 2, cx + 3, cy - 10, c[2]);
      P.ellips(cx + 2, cy - 1, 3, 3, SVART[2]); P.ellips(cx + 2, cy - 1, 1, 1, STAL[1]); P.rect(cx - 4, cy - 10, 5, 2, SVART[1]); P.rect(cx + 1, cy - 12, 5, 2, STAL[2]); };
    for(const [px, py] of [[0.6, 1.75], [1.6, 1.75], [2.6, 1.75], [1.1, 2.75], [2.1, 2.75]]) cyk(x + Math.round(px * T), y + Math.round(py * T) - 4, PAL.gul);
    cyk(x + Math.round(3.5 * T), y + Math.round(0.75 * T) - 4, ORANGE);
    box(P, x + 3, y - 10, 8, 14, SVART); P.ellips(x + 7, y - 5, 2, 2, SVART[3]); P.ellips(x + 7, y, 1, 1, SVART[3]);
    P.rect(x + 14, y - 8, 22, 6, PAL.lila[2]); for(let i = 0; i < 5; i++) P.px(x + 16 + i * 4, y - 6, [PAL.gul[1], TURK[1], ORANGE[1], PAL.rod[0], PAL.bla[0]][i]);
  },
  hyrox(P, x, y, w, h, n){
    P.rect(x + 1, y + 1, w - 2, h - 2, 0x5c9a48); P.ram(x + 1, y + 1, w - 2, h - 2, 0x3e7034);
    for(let i = 1; i < 4; i++) P.rect(x + i * w / 4, y + 2, 1, h - 4, 0xfff8ec);
    // släde, sandsäck, wallball-mål
    kloss(P, x + 6, y + 6, 10, 4, 4, STAL); P.rect(x + 6, y + 2, 2, 5, STAL[2]); P.rect(x + 14, y + 2, 2, 5, STAL[2]); P.rect(x + 7, y + 4, 8, 3, SVART[1]);
    P.ellips(x + 30, y + 22, 5, 3, ROST[1]); P.rect(x + 27, y + 21, 6, 1, ROST[2]);
    box(P, x + w - 10, y - 10, 6, 14, [ORANGE[0], ORANGE[1], ORANGE[2]]); P.ellips(x + w - 7, y - 8, 2, 2, 0xfff8ec);
    P.ellips(x + w - 18, y + 20, 3, 3, SVART[1]); P.px(x + w - 19, y + 19, SVART[0]);
  },
  snack(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const c = n >= 3 ? GULD : PAL.rod;
    box(P, x + 1, y - 22, w - 2, 30, [c[0], c[1], c[2]]);
    P.rect(x + 3, y - 20, w - 8, 18, 0xa8e4f0); P.rect(x + 3, y - 20, w - 8, 1, 0xe8f8ff);
    for(let r = 0; r < 3; r++) for(let k = 0; k < 3; k++){ P.rect(x + 4 + k * 3, y - 18 + r * 6, 2, 3, [PAL.gul[1], TURK[2], ORANGE[2], PAL.lila[1]][(r + k) % 4]); P.rect(x + 4 + k * 3, y - 15 + r * 6, 2, 1, STAL[2]); }
    P.rect(x + w - 4, y - 16, 2, 6, SVART[2]); P.rect(x + 3, y + 1, w - 8, 4, SVART[2]);
  },
  klader(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    P.rect(x + 3, y - 18, w - 6, 1, STAL[2]); P.rect(x + 3, y - 18, 1, 26, STAL[3]); P.rect(x + w - 4, y - 18, 1, 26, STAL[3]); P.rect(x + 1, y + 7, w - 2, 2, STAL[3]);
    const fa = [TURK, ORANGE, PAL.lila, PAL.gul, PAL.rod, PAL.bla];
    for(let i = 0; i < 5; i++){ const sx = x + 5 + i * 5, c = fa[i];
      P.rect(sx, y - 16, 5, 8, c[1]); P.rect(sx - 1, y - 16, 7, 2, c[1]); P.rect(sx, y - 16, 1, 8, c[0]); P.rect(sx + 2, y - 16, 1, 1, c[2]); }
    // mannekäng med gymmets tröja
    box(P, x + w - 12, y - 2, 6, 8, [TURK[0], TURK[1], TURK[2]]); P.ellips(x + w - 9, y - 5, 2, 2, 0xf0e4cc); P.rect(x + w - 10, y + 6, 2, 3, STAL[3]);
    P.rect(x + w - 11, y, 4, 1, 0xfff8ec);
  },
  omkl(P, x, y, w, h, n){
    P.rect(x + 1, y + 1, w - 2, h - 2, 0xd8f0ec); P.ram(x + 1, y + 1, w - 2, h - 2, 0x8cc4bc);
    for(let i = 0; i < 4; i++){ const sx = x + 2 + i * 7; box(P, sx, y - 20, 6, 24, [TURK[0], TURK[1], TURK[2]]); P.rect(sx + 1, y - 18, 4, 1, TURK[3]); P.rect(sx + 1, y - 16, 4, 1, TURK[3]); P.px(sx + 4, y - 9, GULD[1]); }
    // dusch
    const dx = x + w - 16; P.rect(dx, y - 20, 14, 24, 0xc8ecf8); P.ram(dx, y - 20, 14, 24, STAL[3]); P.rect(dx + 6, y - 18, 3, 2, STAL[2]);
    for(let i = 0; i < 4; i++) P.px(dx + 5 + i, y - 14 + i * 3, 0x6cc4e4);
    // bänk
    kloss(P, x + 4, y + 14, 20, 3, 3, PAL.tra);
    P.rect(x + 4, y + 22, 8, 3, PAL.vitt[1]); P.rect(x + 4, y + 22, 8, 1, PAL.vitt[0]);   // handduk
  },
  bastu(P, x, y, w, h, n){
    skugga(P, x, y, w, h);
    const r = PAL.tra;
    P.rect(x + 1, y - 26, w - 2, h + 24, r[1]);
    for(let i = 0; i < (h + 24) / 3; i++) P.rect(x + 1, y - 26 + i * 3, w - 2, 1, r[2]);
    P.rect(x + 1, y - 26, w - 2, 2, r[0]); P.rect(x + 1, y - 28, w - 2, 3, r[3]);
    // dörr med fönster
    box(P, x + 4, y + h - 22, 10, 20, [r[0], r[1], r[2]]); P.rect(x + 6, y + h - 19, 6, 6, 0xf6d050); P.rect(x + 6, y + h - 19, 6, 1, 0xfff0a0); P.px(x + 12, y + h - 10, GULD[2]);
    // skylt
    P.rect(x + w - 16, y - 18, 12, 6, r[3]); P.rect(x + w - 15, y - 17, 10, 4, PAL.papper[1]); P.rect(x + w - 13, y - 16, 6, 2, PAL.rod[2]);
    P.rect(x + w - 14, y + h - 12, 8, 6, 0xf6d050); P.ram(x + w - 14, y + h - 12, 8, 6, r[3]);
  },
  vaxt(P, x, y, w, h, n){
    P.skugga(x + w / 2, y + h - 3, 5, 2);
    box(P, x + w / 2 - 4, y + 4, 8, 8, [ORANGE[1], ORANGE[2], ORANGE[3]]); P.rect(x + w / 2 - 5, y + 4, 10, 2, ORANGE[3]);
    const g = PAL.gras; P.ellips(x + w / 2, y - 4, 6, 8, g[3]); P.ellips(x + w / 2 - 1, y - 6, 4, 6, g[2]); P.ellips(x + w / 2 - 2, y - 8, 2, 3, g[1]); P.px(x + w / 2 - 3, y - 10, g[0]);
  },
  staty(P, x, y, w, h, n){
    P.skugga(x + w / 2, y + h - 3, 7, 3);
    kloss(P, x + 2, y + 2, w - 4, 3, 7, PAL.sten);
    P.rect(x + 3, y - 12, w - 6, 2, GULD[1]); P.rect(x + 3, y - 12, w - 6, 1, GULD[0]);
    for(const sx of [x + 1, x + w - 5]){ box(P, sx, y - 18, 4, 14, [GULD[0], GULD[1], GULD[2]]); }
    P.rect(x + w / 2 - 1, y - 10, 2, 12, GULD[2]); P.px(x + 3, y - 16, 0xfff8ec);
  },
  vatten(P, x, y, w, h, n){
    P.skugga(x + w / 2, y + h - 3, 5, 2);
    box(P, x + w / 2 - 4, y - 4, 8, 14, PAL.vitt);
    P.ellips(x + w / 2, y - 10, 4, 5, 0x6cc4e4); P.ellips(x + w / 2 - 1, y - 11, 2, 3, 0xa8e4f0);
    P.rect(x + w / 2 - 1, y + 2, 2, 2, PAL.bla[2]);
  },
  hogtalare(P, x, y, w, h, n){
    P.skugga(x + w / 2, y + h - 3, 5, 2);
    box(P, x + w / 2 - 5, y - 14, 10, 22, SVART); P.ellips(x + w / 2, y - 8, 3, 3, SVART[3]); P.ellips(x + w / 2, y - 8, 1, 1, ORANGE[2]); P.ellips(x + w / 2, y + 2, 2, 2, SVART[3]);
  },
  spegel(P, x, y, w, h, n){
    P.skugga(x + w / 2, y + h - 3, w / 2 - 2, 2);
    P.rect(x + 2, y - 24, w - 4, 30, PAL.tra[3]); P.rect(x + 3, y - 23, w - 6, 28, 0xb8e0f0); P.rect(x + 3, y - 23, w - 6, 2, 0xe8f8ff);
    P.linje(x + 5, y - 10, x + 10, y - 18, 0xe8f8ff); P.linje(x + 6, y - 8, x + 12, y - 17, 0xe8f8ff);
  },
};
// rör sig med medlemmen: stången på bänkpressen, kabelhandtagen osv ritas av spel.js via figurens pose

// ---------- figurerna (gymbesökare och personal) ----------
// Egen figur för gymmet (inte Drömgårdens bonde): ca 22 bildpunkter hög, tre kroppssteg (0 nybörjare, 1 i form,
// 2 stark) som ger bredare axlar och tjockare armar – aldrig smalare. Ritas i en buffert 30×34, fötterna i (15, 31).
export const FW = 30, FH = 34, FAX = 15, FAY = 31;
const HUD = PAL.hud;
const HAR = [[0xffe9a0, 0xf2c860, 0xc89438], [0xb88458, 0x8a5a34, 0x5e3a20], [0x6a6478, 0x46405a, 0x2c2840], [0xffb85c, 0xe8822e, 0xb4541e], [0xff9a8c, 0xe85a5c, 0xb0303e], [0xf2f0ec, 0xcfccd4, 0xa09cac], [0x8a5a34, 0x5e3a20, 0x3a2212]];
const TROJA = [TURK, ORANGE, PAL.lila, PAL.bla, PAL.rod, PAL.gul, [0xfff8ec, 0xf0e4cc, 0xd8c8ac], [0x8ed8a0, 0x52ac70, 0x347e52], [0xf0a0c0, 0xd86894, 0xa8446e], SVART];
const BYXA = [SVART, PAL.bla, [0xa8b4c8, 0x74829c, 0x4e5a74], [0xb88458, 0x8a5a34, 0x5e3a20], PAL.lila, TURK];
// look: { hud 0–4, har 0–6, frisyr 0–5, troja 0–9, byxa 0–5, linne 0/1, flicka 0/1, sko 0–2 }
export function slumpLook(r = Math.random){
  const i = (n) => Math.floor(r() * n);
  return { hud: i(5), har: i(7), frisyr: i(6), troja: i(10), byxa: i(6), linne: r() < 0.35 ? 1 : 0, flicka: r() < 0.5 ? 1 : 0, sko: i(3) };
}
// pose: { dir: 0 fram, 1 bak, 2 vänster, 3 höger, lig: liggande på bänk, sitt, ... } + leder i bildpunkter
// Lederna är relativa till höften (hx, hy). Benen och armarna ritas som tjocka linjer.
function lem(P, x0, y0, x1, y1, tj, c){
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for(let i = 0; i <= n; i++){ const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); P.rect(x - (tj >> 1), y - (tj >> 1), tj, tj, c); }
}
function stang(P, x0, x1, y, viktfarg){        // skivstång med vikter
  P.rect(x0, y, x1 - x0 + 1, 1, STAL[2]);
  for(const sx of [x0 - 1, x1 - 1]){ P.rect(sx, y - 3, 3, 7, viktfarg[2]); P.rect(sx, y - 3, 1, 7, viktfarg[1]); }
}
// Poserna: varje funktion får bildrutan f och returnerar leder. Koordinater relativa till fötterna (FAX, FAY).
// sh: axelhöjd, axlar ±aw; armar: [axel → armbåge → hand]; ben: [höft → knä → fot]
const POSER = {
  sta: (f) => ({ dir: 0, bob: f % 4 === 2 ? 1 : 0, hL: [-6, -9], hR: [6, -9], eL: [-6, -12], eR: [6, -12], fL: [-2, 0], fR: [2, 0], kL: [-2, -4], kR: [2, -4] }),
  ga: (f) => { const s = [0, 1, 0, -1][f % 4]; return { dir: 0, bob: f % 2, hL: [-5 - s, -8], hR: [5 + s, -8], eL: [-6, -12], eR: [6, -12], fL: [-2, s > 0 ? -1 : 0], fR: [2, s < 0 ? -1 : 0], kL: [-2, -4 - (s > 0 ? 1 : 0)], kR: [2, -4 - (s < 0 ? 1 : 0)] }; },
  gaUpp: (f) => { const p = POSER.ga(f); p.dir = 1; return p; },
  gaSida: (f) => { const s = [-3, -1, 3, 1][f % 4]; return { dir: 3, bob: f % 2, hL: [-s, -8], hR: [s, -8], eL: [-s / 2, -12], eR: [s / 2, -12], fL: [s, 0], fR: [-s, 0], kL: [s / 2 + 1, -5], kR: [-s / 2 + 1, -5] }; },
  spring: (f) => { const s = [3, 1, -3, -1][f % 4]; return { dir: 1, bob: f % 2 ? 0 : 1, svett: 1, hL: [-5, -12 + s], hR: [5, -12 - s], eL: [-6, -10], eR: [6, -10], fL: [-2, s > 0 ? -3 : 0], fR: [2, s < 0 ? -3 : 0], kL: [-2, s > 0 ? -7 : -4], kR: [2, s < 0 ? -7 : -4] }; },
  bank: (f) => { const u = [0, 2, 4, 2][f % 4]; return { dir: 0, lig: 1, svett: 1, hL: [-7, -15 - u], hR: [7, -15 - u], eL: [-8, -12 - u / 2], eR: [8, -12 - u / 2], fL: [-5, 0], fR: [5, 0], kL: [-5, -4], kR: [5, -4], stang: -15 - u }; },
  curl: (f) => { const u = [0, 3, 5, 3][f % 4]; return { dir: 0, svett: 1, hL: [-6, -8 - u], hR: [6, -8 - u], eL: [-6, -11], eR: [6, -11], fL: [-2, 0], fR: [2, 0], kL: [-2, -4], kR: [2, -4], hantlar: 1 }; },
  rodd: (f) => { const s = [0, 3, 6, 3][f % 4]; return { dir: 3, sitt: 1, svett: 1, hip: [-s, -2], hL: [9 - s, -10], hR: [9 - s, -10], eL: [4 - s, -11], eR: [4 - s, -11], fL: [10, -2], fR: [10, -2], kL: [5 - s / 2, -6 + (s > 3 ? 2 : 0)], kR: [5 - s / 2, -6] }; },
  cykel: (f) => { const a = f * Math.PI / 2; return { dir: 3, sitt: 1, svett: 1, hip: [-2, -10], hL: [6, -16], hR: [6, -16], eL: [3, -15], eR: [3, -15], fL: [3 + Math.round(Math.cos(a) * 3), -3 + Math.round(Math.sin(a) * 3)], fR: [3 - Math.round(Math.cos(a) * 3), -3 - Math.round(Math.sin(a) * 3)], kL: [4, -9], kR: [4, -8] }; },
  knaboj: (f) => { const d = [0, 3, 5, 3][f % 4]; return { dir: 0, svett: 1, bob: d, hL: [-6, -17], hR: [6, -17], eL: [-8, -15], eR: [8, -15], fL: [-4, 0], fR: [4, 0], kL: [-5 - (d > 2 ? 1 : 0), -4 + (d > 2 ? 1 : 0)], kR: [5 + (d > 2 ? 1 : 0), -4 + (d > 2 ? 1 : 0)], stang: -16, sbred: 1 }; },
  kabel: (f) => { const u = [0, 3, 5, 3][f % 4]; return { dir: 1, svett: 1, hL: [-8 + u, -16 + u], hR: [8 - u, -16 + u], eL: [-8, -13], eR: [8, -13], fL: [-3, 0], fR: [3, 0], kL: [-3, -4], kR: [3, -4] }; },
  boxa: (f) => { const p = f % 4; return { dir: 3, svett: 1, hL: [p === 1 ? 9 : 4, -13], hR: [p === 3 ? 10 : 5, -12], eL: [p === 1 ? 5 : 2, -11], eR: [p === 3 ? 5 : 2, -10], fL: [2, 0], fR: [-3, 0], kL: [2, -4], kR: [-2, -4], handskar: 1 }; },
  pullup: (f) => { const u = [0, 3, 6, 3][f % 4]; return { dir: 1, svett: 1, lyft: 6 + u, hL: [-6, -23 + u], hR: [6, -23 + u], eL: [-8, -17 + u / 2], eR: [8, -17 + u / 2], fL: [-1, 1], fR: [1, 1], kL: [-1, -3], kR: [1, -3] }; },
  yoga: (f) => { const p = Math.floor(f / 4) % 3; if(p === 0) return { dir: 0, hL: [-2, -24], hR: [2, -24], eL: [-4, -19], eR: [4, -19], fL: [0, 0], fR: [3, -6], kL: [0, -4], kR: [5, -5] };
    if(p === 1) return { dir: 0, hL: [-11, -14], hR: [11, -14], eL: [-8, -13], eR: [8, -13], fL: [-6, 0], fR: [6, 0], kL: [-5, -3], kR: [4, -4], bob: 2 };
    return { dir: 0, hL: [-4, -20], hR: [4, -20], eL: [-5, -16], eR: [5, -16], fL: [-3, 0], fR: [3, 0], kL: [-3, -4], kR: [3, -4] }; },
  pump: (f) => { const d = [0, 2, 4, 2][f % 4]; return { dir: 0, svett: 1, bob: d, hL: [-7, -15], hR: [7, -15], eL: [-8, -13], eR: [8, -13], fL: [-4, 0], fR: [4, 0], kL: [-5, -4], kR: [5, -4], stang: -15, sbred: 1 }; },
  hyrox: (f) => { const s = [2, 0, -2, 0][f % 4]; return { dir: 3, svett: 1, hL: [8, -10], hR: [8, -11], eL: [4, -11], eR: [4, -12], fL: [s + 1, 0], fR: [-s - 3, 0], kL: [s + 2, -4], kR: [-s - 1, -5], luta: 2 }; },
  hopp: (f) => { const u = [0, 3, 4, 2][f % 4]; return { dir: 0, svett: 1, lyft: u, hL: [-9, -18 - u], hR: [9, -18 - u], eL: [-8, -14], eR: [8, -14], fL: [-4 + (u > 1 ? -1 : 0), 0], fR: [4 + (u > 1 ? 1 : 0), 0], kL: [-4, -4], kR: [4, -4] }; },
  sitta: (f) => ({ dir: 0, sitt: 1, hip: [0, -5], hL: [-6, -7], hR: [6, -7], eL: [-6, -10], eR: [6, -10], fL: [-3, 0], fR: [3, 0], kL: [-3, -5], kR: [3, -5], handduk: 1, bob: f % 8 === 4 ? 1 : 0 }),
  jubel: (f) => { const u = f % 2 ? 2 : 0; return { dir: 0, lyft: u, glad: 1, hL: [-8, -24], hR: [8, -24], eL: [-8, -19], eR: [8, -19], fL: [-3, 0], fR: [3, 0], kL: [-3, -4], kR: [3, -4] }; },
  ledsen: (f) => ({ dir: 0, ledsen: 1, hL: [-5, -7], hR: [5, -7], eL: [-6, -11], eR: [6, -11], fL: [-2, 0], fR: [2, 0], kL: [-2, -4], kR: [2, -4] }),
  moppa: (f) => { const s = [-2, 0, 2, 0][f % 4]; return { dir: 0, hL: [-2 + s, -8], hR: [1 + s, -12], eL: [-5, -11], eR: [5, -12], fL: [-2, 0], fR: [2, 0], kL: [-2, -4], kR: [2, -4], mopp: s }; },
  disk: (f) => { const s = f % 4 === 1 ? 1 : 0; return { dir: 0, hL: [-4, -11 + s], hR: [4, -11 - s], eL: [-6, -12], eR: [6, -12], fL: [-2, 0], fR: [2, 0], kL: [-2, -4], kR: [2, -4] }; },
  coach: (f) => { const s = f % 8 < 4; return { dir: 0, hL: s ? [-7, -20] : [-6, -10], hR: [6, -13], eL: [-7, -15], eR: [6, -12], fL: [-2, 0], fR: [2, 0], kL: [-2, -4], kR: [2, -4], visselpipa: !s, platta: 1 }; },
};
export const POSFRAMES = { sta: 8, ga: 4, gaUpp: 4, gaSida: 4, spring: 4, bank: 4, curl: 4, rodd: 4, cykel: 4, knaboj: 4, kabel: 4, boxa: 4, pullup: 4, yoga: 12, pump: 4, hyrox: 4, hopp: 4, sitta: 8, jubel: 2, ledsen: 1, moppa: 4, disk: 4, coach: 8 };
// roll: 0 medlem, 'pt', 'rec', 'stad', 'yoga', 'spin', 'pump', 'hyrox' – personalen har egna kläder
export function figur(look, steg, pose, f, spegla, roll = 0, gymtroja = 0){
  const key = `f${look.hud}${look.har}${look.frisyr}${look.troja}${look.byxa}${look.linne}${look.flicka}${look.sko}.${steg}.${pose}.${f % (POSFRAMES[pose] || 4)}.${spegla ? 1 : 0}.${roll}.${gymtroja}`;
  return cache(key, () => {
    const P = Pix(FW, FH), Q = POSER[pose] ? POSER[pose](f) : POSER.sta(f);
    const hud = HUD[look.hud], har = HAR[look.har];
    let tr = TROJA[look.troja], by = BYXA[look.byxa], linne = look.linne;
    if(gymtroja) { tr = TURK; linne = 0; }
    if(roll === 'pt'){ tr = PAL.rod; by = SVART; linne = 0; }
    else if(roll === 'rec'){ tr = TURK; by = SVART; linne = 0; }
    else if(roll === 'stad'){ tr = PAL.bla; by = PAL.bla; linne = 0; }
    else if(roll === 'yoga'){ tr = PAL.lila; by = PAL.lila; linne = 1; }
    else if(roll === 'pump'){ tr = ORANGE; by = SVART; linne = 1; }
    else if(roll === 'spin'){ tr = PAL.gul; by = SVART; linne = 1; }
    else if(roll === 'hyrox'){ tr = SVART; by = SVART; linne = 1; }
    const tj = steg >= 2 ? 3 : 2;           // armarnas tjocklek
    const aw = steg >= 2 ? 6 : steg === 1 ? 5 : 4;   // halv axelbredd
    const lyft = Q.lyft || 0, bob = Q.bob || 0;
    const fx = FAX, fy = FAY - lyft;
    const hip = Q.hip || [0, Q.sitt ? -5 : -8];
    const hx = fx + hip[0], hy = fy + hip[1] + (Q.sitt ? 0 : bob);
    const side = Q.dir >= 2, bak = Q.dir === 1;
    const sy = hy - 8 - (steg >= 2 ? 1 : 0);  // axlarna
    const P2 = (p) => [fx + p[0], fy + p[1] + (Q.sitt ? 0 : bob * (p[1] < -6 ? 1 : 0))];
    const skin = hud[1], skinS = hud[2];
    // ben
    const sko = [SVART[1], 0xfff8ec, ORANGE[2]][look.sko];
    const ben = (k, ff, far) => { const K = P2(k), F = P2(ff);
      lem(P, hx + (ff[0] < 0 ? -1 : 1), hy, K[0], K[1], 2, far ? by[2] : by[1]);
      lem(P, K[0], K[1], F[0], F[1] - 1, 2, far ? skinS : skin);
      P.rect(F[0] - 1, F[1] - 1, 3, 2, sko); };
    // armar: axel → armbåge → hand
    const arm = (e, hnd, vanster, far) => { const E = P2(e), H = P2(hnd), ax = hx + (side ? 0 : vanster ? -aw : aw), ay = sy + 1;
      const c = far ? skinS : skin;
      if(!linne){ lem(P, ax, ay, Math.round((ax + E[0]) / 2), Math.round((ay + E[1]) / 2), tj, far ? tr[2] : tr[1]); }
      lem(P, linne ? ax : Math.round((ax + E[0]) / 2), linne ? ay : Math.round((ay + E[1]) / 2), E[0], E[1], tj, c);
      if(steg >= 2 && !linne === false) P.px(Math.round((ax + E[0]) / 2) - (vanster ? 1 : -1), Math.round((ay + E[1]) / 2), hud[0]);
      lem(P, E[0], E[1], H[0], H[1], Math.max(2, tj - 1), c);
      if(Q.handskar) P.rect(H[0] - 1, H[1] - 1, 3, 3, PAL.rod[1]);
      return H; };
    const benOrdning = () => { if(side){ ben(Q.kR, Q.fR, true); ben(Q.kL, Q.fL, false); } else { ben(Q.kL, Q.fL, false); ben(Q.kR, Q.fR, false); } };
    // bakre armen först (sidovy)
    if(side) arm(Q.eR, Q.hR, false, true);
    benOrdning();
    // bål
    const bw = side ? (steg >= 2 ? 6 : 5) : aw * 2 + 1, bx = hx - (side ? 3 : aw), bh = hy - sy + 1;
    const luta = Q.luta || 0;
    for(let j = 0; j < bh; j++){
      const w = side ? bw : Math.max(5, bw - Math.round(j * (steg >= 2 ? 0.45 : 0.2)));
      const x = bx + Math.round((bw - w) / 2) + (luta ? Math.round(luta * (1 - j / bh)) : 0);
      P.rect(x, sy + j, w, 1, tr[1]); P.px(x, sy + j, tr[0]); P.px(x + w - 1, sy + j, tr[2]);
    }
    if(linne && !side){ P.rect(bx, sy, 2, 2, skin); P.rect(bx + bw - 2, sy, 2, 2, skin); }
    if(gymtroja && !bak){ P.rect(hx - 1, sy + 2, 3, 2, 0xfff8ec); }
    P.rect(bx + (side ? 0 : 1), hy, side ? bw : bw - 2, 2, by[1]);             // linning/shorts
    if(Q.handduk) P.rect(bx - 1, hy - 1, bw + 2, 3, 0xfff8ec);
    // huvud
    const hcx = hx + (side ? 1 : 0) + luta, hcy = sy - 5;
    P.rect(hcx - 1, sy - 1, 3, 2, skinS);                                       // hals
    P.ellips(hcx, hcy, 4, 4, skin);
    P.rect(hcx - 3, hcy - 3, 6, 1, hud[0]);
    // hår
    const hf = look.frisyr;
    if(bak){ P.ellips(hcx, hcy - 1, 4, 4, har[1]); P.rect(hcx - 4, hcy - 1, 9, 3, har[2]); }
    else if(side){ P.rect(hcx - 4, hcy - 5, 7, 3, har[1]); P.rect(hcx - 4, hcy - 3, 3, 4, har[1]); P.px(hcx - 2, hcy - 5, har[0]); }
    else { P.rect(hcx - 4, hcy - 5, 9, 3, har[1]); P.rect(hcx - 4, hcy - 3, 2, 3, har[1]); P.rect(hcx + 3, hcy - 3, 2, 3, har[1]); P.rect(hcx - 2, hcy - 5, 3, 1, har[0]); }
    if(hf === 1 || look.flicka && hf !== 3){ // hästsvans / tofs
      if(bak) P.rect(hcx - 1, hcy + 2, 3, 5, har[1]); else if(side) P.rect(hcx - 6, hcy - 3, 2, 6, har[1]); else P.rect(hcx + 4, hcy - 4, 2, 2, har[2]); }
    if(hf === 2){ P.ellips(hcx, hcy - 6, 2, 2, har[1]); }                     // knut
    if(hf === 3 && !side){ P.rect(hcx - 4, hcy - 5, 9, 1, har[2]); }          // snaggat
    if(hf === 4){ P.rect(hcx - 5, hcy - 5, 11, 2, tr[2]); }                  // pannband
    if(hf === 5 && !bak){ P.rect(hcx - 5, hcy - 3, 2, 6, har[1]); P.rect(hcx + 4, hcy - 3, 2, 6, har[1]); }   // långt
    // ansikte
    if(!bak){
      const ex = side ? hcx + 2 : hcx - 2;
      if(Q.ledsen){ P.px(ex, hcy, SVART[3]); if(!side) P.px(hcx + 2, hcy, SVART[3]); P.px(hcx, hcy + 3, SVART[3]); P.px(hcx - 1, hcy + 3, SVART[3]); P.px(hcx + 1, hcy + 3, SVART[3]); P.px(hcx - 1, hcy + 2, -1); }
      else {
        P.px(ex, hcy, SVART[3]); P.px(ex, hcy - 1, SVART[3]); if(!side){ P.px(hcx + 2, hcy, SVART[3]); P.px(hcx + 2, hcy - 1, SVART[3]); }
        P.px(ex, hcy - 1, 0xfff8ec);
        if(!side){ P.px(hcx - 3, hcy + 1, PAL.rod[0]); P.px(hcx + 3, hcy + 1, PAL.rod[0]); }
        if(Q.glad || Q.svett === undefined && !Q.ledsen){ P.px(hcx, hcy + 2, SVART[2]); if(Q.glad){ P.px(hcx - 1, hcy + 2, SVART[2]); P.px(hcx + 1, hcy + 2, SVART[2]); } }
        else P.rect(hcx - 1, hcy + 2, 2, 1, SVART[2]);
      }
    }
    // främre armar
    let H1, H2;
    if(side){ H1 = arm(Q.eL, Q.hL, true, false); H2 = P2(Q.hR); }
    else { H1 = arm(Q.eL, Q.hL, true, false); H2 = arm(Q.eR, Q.hR, false, false); }
    // redskap
    if(Q.stang !== undefined){ const y = fy + Q.stang; stang(P, hx - (Q.sbred ? 11 : 10), hx + (Q.sbred ? 11 : 10), y, steg >= 2 ? ORANGE : SVART); }
    if(Q.hantlar){ for(const H of [H1, H2]){ P.rect(H[0] - 2, H[1], 5, 1, STAL[2]); P.rect(H[0] - 3, H[1] - 1, 2, 3, SVART[2]); P.rect(H[0] + 2, H[1] - 1, 2, 3, SVART[2]); } }
    if(Q.mopp !== undefined){ P.linje(H1[0], H1[1], H1[0] + 2 + Q.mopp, fy, PAL.tra[2]); P.rect(H1[0] + Q.mopp, fy - 1, 6, 2, 0xf0e4cc); }
    if(Q.platta){ P.rect(H2[0] - 1, H2[1] - 3, 4, 5, PAL.tra[2]); P.rect(H2[0], H2[1] - 2, 2, 3, 0xfff8ec); }
    if(Q.visselpipa) P.px(hcx + 1, hcy + 2, GULD[1]);
    // kroppssteget syns också på bröstet: stark = ljus kant på bröstmuskeln
    if(steg >= 2 && !side && !bak){ P.px(hx - 2, sy + 2, tr[0]); P.px(hx + 2, sy + 2, tr[0]); P.px(hx, sy + 3, tr[2]); }
    P.kontur();
    // svettdroppar läggs på efter konturen (de ska glittra)
    if(Q.svett && f % 4 >= 2){ P.px(hcx + 5, hcy - 2, 0x6cc4e4); P.px(hcx + 5, hcy - 1, 0xa8e4f0); if(steg < 2) P.px(hcx - 5, hcy + 1, 0x6cc4e4); }
    let c = canv(P);
    if(spegla){ const c2 = document.createElement('canvas'); c2.width = FW; c2.height = FH; const g2 = c2.getContext('2d'); g2.translate(FW, 0); g2.scale(-1, 1); g2.drawImage(c, 0, 0); c = c2; }
    return c;
  });
}

// ---------- ikoner (16×16) och små effekter ----------
export function ikon(namn){
  return cache('i' + namn, () => {
    const P = Pix(16, 16); const I = IKON[namn] || IKON.stjarna; I(P); P.kontur(); return canv(P);
  });
}
const IKON = {
  mynt(P){ P.ellips(8, 8, 6, 6, GULD[2]); P.ellips(7, 7, 5, 5, GULD[1]); P.rect(6, 4, 2, 7, GULD[0]); P.rect(9, 5, 1, 6, GULD[2]); },
  diamant(P){ const b = [0xb8ecff, 0x6cc4e4, 0x3e9ad0, 0x2a70b0]; for(let y = 0; y < 5; y++) P.rect(4 - y + 4 - 4 + 2 + (4 - y) * 0, 3 + y, 0, 0, 0);
    P.rect(4, 3, 8, 3, b[1]); P.rect(5, 3, 3, 1, b[0]); for(let y = 0; y < 6; y++) P.rect(4 + y, 6 + y, 8 - y * 2, 1, y < 2 ? b[2] : b[3]); P.px(6, 6, b[0]); P.px(5, 4, 0xffffff); },
  stjarna(P){ const g = GULD; const pts = [[8, 1], [10, 6], [15, 6], [11, 9], [13, 14], [8, 11], [3, 14], [5, 9], [1, 6], [6, 6]];
    for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ let inne = false; for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if(((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inne = !inne; } if(inne) P.px(x, y, y < 7 ? g[0] : y < 10 ? g[1] : g[2]); } },
  stjarnaGra(P){ IKON.stjarna(P); for(let i = 0; i < P.d.length; i++) if(P.d[i] >= 0) P.d[i] = 0xc8b8a0; },
  bygg(P){ P.linje(3, 13, 10, 6, PAL.tra[2]); P.linje(4, 13, 11, 6, PAL.tra[1]); P.rect(8, 2, 6, 5, STAL[2]); P.rect(8, 2, 6, 1, STAL[1]); P.rect(13, 3, 2, 3, STAL[3]); },
  personal(P){ P.ellips(8, 5, 3, 3, HUD[1][1]); P.rect(5, 1, 7, 3, PAL.rod[2]); P.rect(4, 3, 9, 1, PAL.rod[3]); P.rect(4, 9, 9, 6, PAL.rod[1]); P.rect(4, 9, 2, 6, PAL.rod[0]); P.rect(7, 10, 3, 2, 0xfff8ec); },
  butik(P){ P.rect(3, 6, 11, 9, PAL.rod[1]); P.rect(3, 6, 11, 2, PAL.rod[0]); P.rect(3, 14, 11, 1, PAL.rod[3]); P.ram(5, 2, 7, 6, SVART[2]); P.rect(7, 9, 3, 2, GULD[1]); },
  gava(P){ P.rect(3, 7, 11, 8, PAL.rod[1]); P.rect(2, 5, 13, 3, PAL.rod[0]); P.rect(7, 5, 3, 10, GULD[1]); P.rect(4, 2, 4, 3, GULD[1]); P.rect(9, 2, 4, 3, GULD[1]); P.px(8, 3, GULD[2]); },
  meny(P){ for(let i = 0; i < 3; i++){ P.rect(3, 3 + i * 4, 11, 2, PAL.tra[3]); P.rect(3, 3 + i * 4, 11, 1, PAL.tra[2]); } },
  hantel(P){ P.rect(4, 7, 8, 2, STAL[2]); for(const x of [1, 12]){ P.rect(x, 4, 3, 8, TURK[2]); P.rect(x, 4, 1, 8, TURK[1]); } },
  lopband(P){ P.rect(2, 9, 12, 4, SVART[2]); P.rect(2, 9, 12, 1, SVART[1]); P.rect(11, 3, 2, 7, STAL[2]); P.rect(9, 2, 5, 3, SVART[1]); P.px(11, 3, 0x86c04a); },
  hjarta(P){ P.ellips(5, 6, 3, 3, PAL.rod[1]); P.ellips(11, 6, 3, 3, PAL.rod[1]); for(let y = 0; y < 6; y++) P.rect(2 + y, 7 + y, 13 - y * 2, 1, PAL.rod[y < 2 ? 1 : 2]); P.px(4, 5, PAL.rod[0]); },
  svett(P){ P.ellips(8, 10, 4, 4, 0x6cc4e4); for(let y = 0; y < 5; y++) P.rect(8 - (y >> 1), 2 + y, 1 + (y >> 1) * 2, 1, 0x6cc4e4); P.px(6, 9, 0xe8f8ff); },
  smuts(P){ P.ellips(8, 10, 6, 4, 0x8ec8d8); P.ellips(7, 9, 3, 2, 0xc8ecf8); },
  las(P){ P.ram(5, 2, 6, 7, STAL[3]); P.rect(3, 7, 10, 8, GULD[2]); P.rect(3, 7, 10, 2, GULD[1]); P.rect(7, 10, 2, 3, SVART[2]); },
  pil(P){ for(let y = 0; y < 7; y++) P.rect(8 - y, 2 + y, 1 + y * 2, 1, ORANGE[1]); P.rect(6, 9, 4, 5, ORANGE[1]); P.rect(6, 9, 1, 5, ORANGE[0]); },
  bock(P){ P.linje(3, 8, 6, 11, PAL.gras[3]); P.linje(3, 9, 6, 12, PAL.gras[3]); P.linje(6, 11, 13, 4, PAL.gras[3]); P.linje(6, 12, 13, 5, PAL.gras[3]); },
  kryss(P){ P.linje(4, 4, 12, 12, PAL.rod[2]); P.linje(5, 4, 12, 11, PAL.rod[2]); P.linje(12, 4, 4, 12, PAL.rod[2]); P.linje(11, 4, 4, 11, PAL.rod[2]); },
  kompis(P){ P.ellips(5, 5, 3, 3, HUD[0][1]); P.rect(2, 9, 7, 6, TURK[1]); P.ellips(11, 6, 3, 3, HUD[3][1]); P.rect(8, 10, 7, 5, ORANGE[1]); },
  album(P){ P.rect(2, 2, 12, 12, PAL.tra[2]); P.rect(3, 3, 10, 10, PAL.papper[0]); P.ellips(8, 7, 2, 2, HUD[1][1]); P.rect(5, 10, 6, 3, TURK[1]); },
  blixt(P){ const c = GULD; P.linje(10, 1, 4, 9, c[1]); P.linje(11, 1, 5, 9, c[1]); P.rect(4, 8, 8, 2, c[1]); P.linje(11, 9, 6, 15, c[2]); P.linje(10, 9, 5, 15, c[1]); },
  klocka(P){ P.ellips(8, 8, 6, 6, PAL.papper[3]); P.ellips(8, 8, 5, 5, PAL.papper[0]); P.rect(8, 4, 1, 5, SVART[2]); P.rect(8, 8, 3, 1, SVART[2]); },
  musik(P){ P.rect(5, 3, 8, 2, SVART[2]); P.rect(5, 3, 1, 9, SVART[2]); P.rect(12, 3, 1, 8, SVART[2]); P.ellips(4, 12, 2, 2, SVART[2]); P.ellips(11, 11, 2, 2, SVART[2]); },
  ljud(P){ P.rect(2, 6, 4, 5, SVART[2]); for(let y = 0; y < 8; y++) P.rect(6, 4 + (y >> 1) * 0 + y - 0, 0, 0, 0); P.rect(6, 4, 3, 9, SVART[2]); P.linje(11, 5, 13, 3, SVART[2]); P.linje(11, 8, 14, 8, SVART[2]); P.linje(11, 11, 13, 13, SVART[2]); },
  notis(P){ P.ellips(8, 7, 5, 5, GULD[1]); P.rect(3, 7, 11, 5, GULD[1]); P.rect(2, 11, 13, 2, GULD[2]); P.rect(7, 13, 3, 2, GULD[2]); P.px(6, 5, GULD[0]); },
  sprak(P){ P.ellips(8, 8, 6, 6, 0x6cc4e4); P.rect(4, 5, 4, 3, PAL.gras[2]); P.rect(9, 9, 4, 3, PAL.gras[2]); P.rect(2, 8, 12, 1, 0x3e9ad0); },
  fler(P){ for(let i = 0; i < 4; i++){ const x = 2 + (i % 2) * 7, y = 2 + Math.floor(i / 2) * 7; P.rect(x, y, 5, 5, [TURK, ORANGE, PAL.lila, PAL.gul][i][1]); P.px(x, y, 0xfff8ec); } },
  betyg(P){ IKON.stjarna(P); },
  guide(P){ P.rect(3, 2, 10, 12, PAL.papper[0]); P.ram(3, 2, 10, 12, PAL.papper[3]); P.rect(5, 5, 6, 1, PAL.papper[3]); P.rect(5, 8, 6, 1, PAL.papper[3]); P.rect(5, 11, 4, 1, PAL.papper[3]); },
  aterstall(P){ P.ellips(8, 8, 5, 5, TURK[2]); P.ellips(8, 8, 3, 3, -1); P.rect(8, 2, 5, 3, -1); P.rect(9, 1, 1, 5, TURK[2]); P.rect(9, 3, 4, 1, TURK[2]); },
  info(P){ P.ellips(8, 8, 6, 6, PAL.bla[1]); P.rect(7, 7, 2, 5, 0xfff8ec); P.rect(7, 4, 2, 2, 0xfff8ec); },
  kassa(P){ P.rect(2, 6, 12, 8, STAL[2]); P.rect(2, 6, 12, 2, STAL[1]); P.rect(4, 3, 8, 4, 0x86c04a); P.rect(6, 10, 4, 2, GULD[1]); },
  flytta(P){ P.rect(7, 2, 2, 12, TURK[2]); P.rect(2, 7, 12, 2, TURK[2]); for(const [x, y] of [[8, 1], [8, 14], [1, 8], [14, 8]]) P.ellips(x, y, 1, 1, TURK[2]); },
  salj(P){ IKON.mynt(P); P.rect(1, 12, 6, 2, PAL.rod[2]); },
  upp(P){ for(let y = 0; y < 6; y++) P.rect(8 - y, 2 + y, 1 + y * 2, 1, PAL.gras[2]); P.rect(6, 8, 4, 6, PAL.gras[2]); P.rect(6, 8, 1, 6, PAL.gras[1]); },
  yoga(P){ P.rect(2, 11, 12, 3, PAL.lila[1]); P.ellips(8, 4, 2, 2, HUD[1][1]); P.rect(7, 6, 2, 5, PAL.lila[2]); P.linje(3, 4, 7, 7, HUD[1][1]); P.linje(13, 4, 9, 7, HUD[1][1]); },
  bastu(P){ P.rect(2, 5, 12, 10, PAL.tra[1]); for(let i = 0; i < 3; i++) P.rect(2, 7 + i * 3, 12, 1, PAL.tra[2]); P.linje(5, 1, 6, 4, 0xfff8ec); P.linje(9, 0, 10, 4, 0xfff8ec); },
  tshirt(P){ P.rect(4, 4, 8, 10, TURK[1]); P.rect(1, 4, 4, 4, TURK[1]); P.rect(11, 4, 4, 4, TURK[1]); P.rect(6, 4, 4, 1, TURK[3]); P.rect(6, 7, 4, 2, 0xfff8ec); },
  snack(P){ P.rect(4, 2, 8, 12, PAL.rod[1]); P.rect(4, 2, 8, 2, PAL.rod[0]); P.rect(5, 6, 6, 4, GULD[1]); },
  proteinburk(P){ P.rect(4, 3, 8, 11, SVART[1]); P.rect(4, 3, 8, 2, SVART[0]); P.rect(5, 1, 6, 2, TURK[2]); P.rect(5, 7, 6, 4, TURK[1]); P.rect(6, 8, 4, 1, 0xfff8ec); },
  pt(P){ P.ellips(8, 5, 3, 3, HUD[2][1]); P.rect(4, 9, 9, 6, PAL.rod[1]); P.px(9, 7, GULD[1]); P.rect(11, 9, 3, 4, PAL.tra[2]); },
  vip(P){ P.rect(2, 6, 12, 8, GULD[1]); P.rect(2, 6, 12, 2, GULD[0]); for(const x of [2, 7, 12]) P.rect(x, 3, 2, 4, GULD[1]); P.rect(5, 9, 6, 2, PAL.rod[2]); },
  startpaket(P){ P.rect(2, 5, 12, 9, ORANGE[1]); P.rect(2, 5, 12, 2, ORANGE[0]); P.rect(7, 5, 2, 9, 0xfff8ec); P.rect(4, 2, 8, 4, PAL.tra[2]); P.rect(5, 3, 6, 2, -1); },
};
export function ikonStor(namn, skala){ return ikon(namn); }
// Pratbubbla med en ikon (medlemmens önskan) 14×14
export function bubbla(ikonNamn){
  return cache('b' + ikonNamn, () => { const P = Pix(14, 15); P.rect(1, 1, 12, 11, 0xfff8ec); P.rect(1, 1, 12, 1, 0xffffff); P.rect(5, 12, 3, 1, 0xfff8ec); P.px(6, 13, 0xfff8ec); P.kontur();
    const c = canv(P); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const ik = ikon(ikonNamn); g.drawImage(ik, 0, 0, 16, 16, 2, 1, 10, 10); return c; });
}
// Pussel: vattenpöl (smuts) 16×10
export function pol(){ return cache('pol', () => { const P = Pix(16, 10); P.ellips(8, 5, 6, 3, 0x8ec8d8, 0.8); P.ellips(6, 4, 3, 1, 0xd8f0f8); P.px(11, 6, 0xd8f0f8); return canv(P); }); }
export function stjarnPuff(){ return ikon('stjarna'); }
