import { PAL, Pix, mix, mul, hash, T, cache, KRAM, SKUGGA, KONTUR, GUMMI, BETONG, TEGEL, FOG, STAL, SVART, TURK, ORANGE, GULD, ROST, TRA, GRON, VITT, GLAS, LERA, LILA, ROD, BLA, PAPPER, ROSA, MATTA, LEVF, canv, sudd, del, box, rund, kloss, ror, rorH, stolpe, balk, skiva, viktskiva, matta, golvmatta, dyna, skarm, poly, karta, sk, laggSkugga, vikt, vaxt } from './bas.js';
// ---------- utrustningen ----------
// Så hänger sakerna och figurerna ihop: en medlem som tränar ritas med fötterna i (rutfotens hörn + plats × 16,
// + 2 bildpunkter nedåt). Varje sak är ritad runt den punkten (sadeln, stången, mattan), och poserna i POSER (figur.js)
// använder samma mått. Ändras `platser` i data.js måste saken här flyttas lika mycket.
// Varje del ritas i ett eget lager med del(), så att delarna skiljs åt av en mjuk mörk linje i stället för att flyta ihop.
//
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
  dyna: n === 1 ? [0xb89c88, 0x947a68, 0x725a50, 0x503c3a] : n === 2 ? [0x7c6a7c, 0x54445a, 0x3c3042, 0x281e2e] : [0x8c74ac, 0x5e4884, 0x43325e, 0x2a1e40],
  skarm: n === 1 ? [0xe0f0b0, 0x98cc5c, 0x528e40] : n === 2 ? [0xd0fcf0, 0x68d4c4, 0x2a7a80] : [0xf0fcff, 0x7cd0f0, 0x2c6cb0] });
const rost = (P, t, pts) => { if(t.n === 1) for(const [x, y] of pts){ P.px(x, y, ROST[3]); if(P.get(x, y + 1) >= 0) P.px(x, y + 1, mix(P.get(x, y + 1), ROST[3], 0.5)); } };
const glans = (P, t, pts) => { if(t.n === 3) for(const [x, y] of pts) P.px(x, y, KRAM); };
const FOT = [SVART[0], SVART[1], SVART[2], SVART[3]];
function hantelS(Q, x, y, r, stor){                       // hantel sedd från sidan: två huvuden med ljus kant och ett krom handtag
  const hh = stor ? 5 : 4, y0 = y + 3 - hh; Q.rect(x + 2, y0 + (hh >> 1), 3, 1, STAL[0]); Q.rect(x + 2, y0 + (hh >> 1) + 1, 3, 1, STAL[3]);
  for(const [dx, m] of [[0, 0], [5, 1]]){ Q.rect(x + dx, y0, 2, hh, r[1]); Q.px(x + dx, y0, r[0]); Q.px(x + dx + 1, y0, r[0]); Q.px(x + dx, y0 + 1, m ? r[1] : r[0]); Q.rect(x + dx + 1, y0 + 1, 1, hh - 1, r[2]); Q.px(x + dx, y0 + hh - 1, r[2]); }
}
function kettle(P, x, y, r){ del(P, (Q) => { Q.rect(x - 1, y - 6, 3, 1, r[0]); Q.rect(x - 2, y - 5, 1, 2, r[1]); Q.rect(x + 2, y - 5, 1, 2, r[2]); skiva(Q, x, y - 1, 3, r); Q.rect(x - 1, y - 1, 2, 1, KRAM); }); }
// spinningcykeln, ritad runt åkarens fotpunkt (ax, ay): sadeln 11 över golvet, styret 16
const EKER = [[0, -3], [2, -2], [3, 0], [2, 2]];               // svänghjulets eker i fyra lägen (a6)
function ritaCykel(P, ax, ay, f, t, fr = 0){
  del(P, (Q) => { for(const x of [ax - 8, ax + 6]){ Q.rect(x, ay - 2, 5, 2, SVART[2]); Q.rect(x, ay - 2, 4, 1, SVART[0]); } rorH(Q, ax - 6, ay - 4, 15, 2, [f[0], f[1], f[2]]); });
  del(P, (Q) => { skiva(Q, ax + 5, ay - 8, 5, SVART); Q.ellips(ax + 5, ay - 8, 3, 3, f[2]); Q.ellips(ax + 5, ay - 8, 2, 2, f[1]); Q.px(ax + 4, ay - 10, f[0]); Q.px(ax + 3, ay - 9, f[0]);
    const [ex, ey] = EKER[fr & 3]; Q.px(ax + 5 + ex, ay - 8 + ey, STAL[0]); Q.px(ax + 5 - ex, ay - 8 - ey, STAL[1]); Q.px(ax + 5, ay - 8, STAL[0]); });
  del(P, (Q) => { ror(Q, ax - 4, ay - 9, 2, 6, [f[0], f[1], f[2]]); Q.linje(ax - 2, ay - 5, ax + 3, ay - 10, f[1]); Q.linje(ax - 2, ay - 4, ax + 3, ay - 9, f[2]); });
  del(P, (Q) => { Q.rect(ax - 7, ay - 11, 7, 1, SVART[0]); Q.rect(ax - 7, ay - 10, 7, 1, SVART[1]); Q.rect(ax - 5, ay - 9, 4, 1, SVART[3]); });
  del(P, (Q) => { ror(Q, ax + 6, ay - 15, 2, 4, [STAL[0], STAL[2], STAL[3]]); Q.rect(ax + 4, ay - 17, 5, 1, SVART[0]); Q.rect(ax + 4, ay - 16, 5, 1, SVART[2]); Q.px(ax + 4, ay - 18, SVART[1]);
    Q.rect(ax + 8, ay - 20, 3, 3, SVART[2]); Q.rect(ax + 8, ay - 20, 2, 2, t.skarm[1]); Q.px(ax + 8, ay - 20, t.skarm[0]); });
}
const RITA = {
  lada(P, x, y, w, h){ sk(P, x + 1, y + h - 4, w, 5); kloss(P, x + 1, y + 2, w - 2, h - 10, 8, TRA); },
  reception(P, x, y, w, h, t){
    const n = t.n, r = n >= 3 ? [0xfffaf0, 0xf4e6cc, 0xdcc8a8, 0xb89c7c] : n === 2 ? TRA : [0xd0a878, 0xae845a, 0x8a6442, 0x64442e], list = n >= 3 ? GULD : n === 2 ? ORANGE : [r[1], r[2], r[3], r[3]];
    sk(P, x + 2, y + 27, w - 1, 6);
    // disken: blank skiva, front av stående brädor, list och sockel. Receptionisten står bakom (fötterna i y+14).
    kloss(P, x + 1, y + 9, w - 2, 7, 15, r);
    for(let i = 0; i < 6; i++){ P.rect(x + 1 + i * 8, y + 18, 1, 10, mix(r[1], r[0], 0.55)); P.rect(x + 8 + i * 8 > x + w - 2 ? x + w - 2 : x + 8 + i * 8, y + 18, 1, 10, r[2]); P.px(x + 4 + i * 8, y + 21 + (i % 3) * 2, r[2]); P.px(x + 4 + i * 8, y + 22 + (i % 3) * 2, r[2]); }
    P.rect(x, y + 14, w, 2, list[1]); P.rect(x, y + 14, w, 1, list[0]); P.rect(x + 1, y + 16, w - 2, 1, mix(r[2], r[3], 0.6));
    P.rect(x + 1, y + 28, w - 2, 3, r[3]); P.rect(x + 1, y + 28, w - 2, 1, list[2]);
    P.linje(x + 16, y + 10, x + 20, y + 10, KRAM); P.rect(x + 17, y + 11, 2, 1, KRAM);
    if(n === 1){ P.px(x + 6, y + 21, r[3]); P.px(x + 7, y + 22, r[3]); P.px(x + 38, y + 25, r[3]); P.rect(x + 40, y + 19, 3, 1, r[3]); P.rect(x + 28, y + 12, 3, 1, r[2]); }
    // skylten: gymmets hantel
    const lx = x + w / 2 - 9, ly = y + 18, c = n >= 3 ? SVART : TURK;
    del(P, (Q) => { rund(Q, lx, ly, 18, 9, [c[0], c[2], c[3]]); Q.rect(lx + 6, ly + 4, 6, 1, KRAM); for(const [dx, hh] of [[3, 3], [4, 5], [13, 5], [14, 3]]) Q.rect(lx + dx, ly + 4 - (hh >> 1), 1, hh, KRAM); Q.rect(lx + 5, ly + 3, 1, 3, VITT[2]); Q.rect(lx + 12, ly + 3, 1, 3, VITT[2]); });
    // skärmen, kortläsaren, ringklockan och växten på disken
    del(P, (Q) => { Q.rect(x + 7, y + 10, 7, 2, SVART[1]); Q.rect(x + 7, y + 10, 7, 1, SVART[0]); Q.rect(x + 9, y + 8, 3, 2, SVART[2]); });
    del(P, (Q) => { skarm(Q, x + 4, y - 2, 13, 10, t.skarm); Q.rect(x + 6, y + 1, 5, 1, t.skarm[0]); Q.rect(x + 6, y + 3, 8, 1, t.skarm[1]); Q.rect(x + 6, y + 5, 4, 1, t.skarm[1]); Q.px(x + 14, y + 5, ORANGE[1]); });
    del(P, (Q) => { rund(Q, x + 30, y + 6, 6, 7, SVART); Q.rect(x + 31, y + 7, 4, 2, 0x98cc5c); Q.px(x + 31, y + 7, 0xe0f0b0); for(const dx of [1, 3]) for(const dy of [4, 5]) Q.px(x + 30 + dx, y + 6 + dy, STAL[1]); });
    del(P, (Q) => { Q.rect(x + 23, y + 12, 6, 1, GULD[3]); Q.rect(x + 23, y + 10, 6, 2, GULD[1]); Q.rect(x + 24, y + 9, 4, 1, GULD[1]); Q.rect(x + 24, y + 9, 2, 2, GULD[0]); Q.px(x + 28, y + 11, GULD[2]); Q.px(x + 25, y + 8, STAL[2]); });
    vaxt(P, x + 42, y + 13, false);
  },
  blipp(P, x, y, w, h, t){
    sk(P, x + 1, y + 11, 15, 4);
    // glasgrindarna mellan två stolpar i borstat stål
    del(P, (Q) => { Q.rect(x + 5, y - 1, 6, 9, GLAS[2]); Q.rect(x + 5, y - 1, 6, 1, KRAM); Q.linje(x + 5, y + 5, x + 9, y, GLAS[0]); Q.rect(x + 8, y - 1, 1, 9, GLAS[3]); });
    for(const px of [1, 11]) del(P, (Q) => { kloss(Q, x + px, y - 6, 4, 2, 17, [STAL[0], STAL[1], STAL[2]]); Q.rect(x + px + 1, y - 3, 1, 13, STAL[0]); Q.rect(x + px, y - 3, 4, 4, SVART[2]); Q.rect(x + px + 1, y - 2, 2, 2, px === 1 ? 0x98cc5c : TURK[1]); Q.px(x + px + 1, y - 2, KRAM); Q.rect(x + px, y + 4, 4, 1, ORANGE[2]); Q.rect(x + px, y + 11, 4, 2, STAL[4]); });
  },
  lopband(P, x, y, w, h, t, trasig, fr = 0){
    const f = t.f;
    sk(P, x + 2, y + 28, 15, 5);
    // stolparna och motorkåpan längst bort, sedan däcket mot kameran
    for(const px of [1, 13]) del(P, (Q) => ror(Q, x + px, y - 8, 2, 14, [STAL[0], STAL[2], STAL[3]]));
    del(P, (Q) => { kloss(Q, x + 1, y + 1, 14, 3, 3, SVART); Q.rect(x + 3, y + 2, 10, 1, f[1]); Q.rect(x + 3, y + 5, 2, 1, SVART[3]); Q.rect(x + 11, y + 5, 2, 1, SVART[3]); });
    del(P, (Q) => {
      Q.rect(x + 1, y + 7, 14, 22, f[1]); Q.rect(x + 1, y + 7, 1, 22, f[0]); Q.rect(x + 2, y + 7, 1, 22, f[2]); Q.rect(x + 13, y + 7, 1, 22, f[0]); Q.rect(x + 14, y + 7, 1, 22, f[2]);
      Q.rect(x + 3, y + 7, 10, 22, SVART[2]); Q.rect(x + 3, y + 7, 1, 22, SVART[3]); Q.rect(x + 12, y + 7, 1, 22, SVART[1]);
      for(let i = 2 - (trasig ? 0 : fr); i < 22; i += 4) if(i >= 0){ Q.rect(x + 4, y + 7 + i, 8, 1, SVART[1]); if(!trasig){ Q.px(x + 3, y + 7 + i, SVART[0]); Q.px(x + 12, y + 7 + i, SVART[0]); } Q.rect(x + 7, y + 7 + i, 2, 1, mix(SVART[1], SVART[0], 0.5)); }   // bandet rullar mot löparen; kanterna syns bredvid benen (a6)
      Q.rect(x + 3, y + 7, 10, 1, SVART[3]);
      rorH(Q, x + 1, y + 28, 14, 4, f); Q.rect(x + 3, y + 28, 10, 1, STAL[1]); Q.rect(x + 2, y + 31, 2, 1, SVART[3]); Q.rect(x + 12, y + 31, 2, 1, SVART[3]); });
    rost(P, t, [[x + 1, y + 12], [x + 2, y + 13], [x + 14, y + 20], [x + 13, y + 22], [x + 5, y + 30], [x + 1, y + 25]]);
    glans(P, t, [[x + 1, y + 9], [x + 1, y + 10], [x + 1, y + 11], [x + 2, y + 29], [x + 3, y + 29], [x + 13, y + 9]]);
    if(!trasig){
      del(P, (Q) => { for(const px of [0, 13]){ rorH(Q, x + px, y - 5, 3, 2, [SVART[0], SVART[1], SVART[2]]); Q.rect(x + px, y - 3, 3, 3, SVART[2]); } });   // handtagen
      del(P, (Q) => { rund(Q, x + 1, y - 14, 14, 8, SVART); Q.rect(x + 2, y - 13, 8, 5, t.skarm[2]); Q.rect(x + 2, y - 13, 8, 1, t.skarm[1]); Q.px(x + 2, y - 13, t.skarm[0]); for(const [dx, hh] of [[3, 1], [4, 2], [5, 1], [6, 3], [7, 2], [8, 3]]) Q.rect(x + dx, y - 8 - hh, 1, hh, t.skarm[0]);
        Q.px(x + 11, y - 12, 0x98cc5c); Q.px(x + 13, y - 12, KRAM); Q.px(x + 11, y - 10, ROD[1]); Q.px(x + 13, y - 10, f[0]); Q.rect(x + 2, y - 7, 12, 1, f[2]); Q.rect(x + 2, y - 7, 6, 1, f[1]); });
    } else {
      // trasigt: sned konsol med svart, sprucken skärm, uppfläkt band, varningsband, gnistor och rök
      del(P, (Q) => { for(let i = 0; i < 14; i++){ const dy = i < 5 ? 0 : i < 10 ? 1 : 2; Q.rect(x + 1 + i, y - 14 + dy, 1, 7, i === 0 ? SVART[0] : i === 13 ? SVART[3] : SVART[1]); Q.px(x + 1 + i, y - 14 + dy, SVART[0]); Q.px(x + 1 + i, y - 8 + dy, SVART[3]); }
        Q.rect(x + 3, y - 12, 7, 4, SVART[3]); Q.linje(x + 4, y - 12, x + 7, y - 9, STAL[1]); Q.linje(x + 7, y - 9, x + 9, y - 10, STAL[1]); Q.px(x + 6, y - 12, STAL[2]); Q.px(x + 12, y - 10, ROD[1]); Q.px(x + 12, y - 9, ROD[2]); });
      P.rect(x + 5, y + 12, 6, 5, STAL[4]); P.rect(x + 6, y + 13, 4, 1, STAL[1]); P.rect(x + 6, y + 15, 4, 1, STAL[2]); P.px(x + 7, y + 14, ORANGE[1]); P.px(x + 8, y + 14, TURK[1]);
      P.rect(x + 4, y + 10, 4, 2, GUMMI[0]); P.px(x + 3, y + 9, GUMMI[0]); P.rect(x + 4, y + 12, 3, 1, SVART[3]); P.rect(x + 8, y + 17, 4, 1, GUMMI[0]); P.px(x + 12, y + 18, GUMMI[0]);
      for(let i = 0; i < 14; i++){ const yy = y + 20 + Math.round(i * 0.45), m = (i >> 1) % 2; P.px(x + 1 + i, yy, m ? SVART[2] : GULD[1]); P.px(x + 1 + i, yy + 1, m ? SVART[3] : GULD[1]); P.px(x + 1 + i, yy + 2, m ? SVART[3] : GULD[2]); }
      for(const [cx, cy, r2] of [[10, -2, 2], [12, -6, 1]]) skiva(P, x + cx, y + cy, r2, VITT);
      P.px(x + 6, y + 3, GULD[0]); P.px(x + 5, y + 5, ORANGE[1]); P.px(x + 7, y + 6, GULD[1]); P.px(x + 4, y + 2, GULD[1]);
    }
  },
  bank(P, x, y, w, h, t){
    const f = t.f, d = t.dyna;
    sk(P, x + 1, y + 23, 15, 5); sk(P, x - 1, y + 7, 5, 4); sk(P, x + 12, y + 7, 5, 4);
    // ställningen bakom huvudet: krokarna sitter i y+3, där stången hamnar i toppläget
    del(P, (Q) => { rorH(Q, x + 3, y - 4, 10, 3, [f[0], f[1], f[2]]); });
    for(const px of [1, 13]) del(P, (Q) => { rund(Q, x + px - 1, y + 7, 4, 3, FOT); ror(Q, x + px, y - 9, 2, 17, [f[0], f[1], f[2]]); for(let i = 0; i < 4; i++) Q.px(x + px + 1, y - 7 + i * 3, f[3]); Q.rect(x + px - 1, y - 10, 4, 1, SVART[1]); });
    P.rect(x + 3, y + 3, 1, 2, STAL[0]); P.px(x + 3, y + 5, STAL[3]); P.rect(x + 12, y + 3, 1, 2, STAL[0]); P.px(x + 12, y + 5, STAL[3]);
    // viktskivorna på pinnarna
    del(P, (Q) => { vikt(Q, x - 2, y - 6, 3, 9, SVART); Q.rect(x - 2, y - 3, 1, 3, STAL[1]); }); del(P, (Q) => { vikt(Q, x + 15, y - 6, 3, 9, TURK); Q.rect(x + 17, y - 3, 1, 3, STAL[1]); });
    // bänken: ben, ram och dyna i två delar med gavel mot kameran
    del(P, (Q) => { for(const dx of [4, 10]) ror(Q, x + dx, y + 21, 2, 6, [STAL[1], STAL[2], STAL[3]]); rorH(Q, x + 2, y + 25, 12, 2, [f[0], f[1], f[3]]); });
    del(P, (Q) => { dyna(Q, x + 3, y - 2, 10, 9, d); dyna(Q, x + 3, y + 7, 10, 14, d); Q.rect(x + 3, y + 20, 10, 3, d[2]); Q.rect(x + 3, y + 20, 10, 1, d[1]); Q.rect(x + 3, y + 22, 10, 1, d[3]);
      if(t.n === 1){ Q.rect(x + 7, y + 11, 4, 3, VITT[2]); Q.rect(x + 7, y + 11, 4, 1, VITT[1]); Q.px(x + 8, y + 13, VITT[3]); Q.px(x + 5, y + 16, d[3]); Q.px(x + 6, y + 17, d[3]); Q.px(x + 5, y + 3, d[3]); }
      if(t.n === 3){ for(const dx of [4, 11]){ Q.rect(x + dx, y - 1, 1, 7, GULD[1]); Q.rect(x + dx, y + 8, 1, 12, GULD[1]); } }
      if(t.n === 2){ Q.rect(x + 6, y + 12, 4, 1, ORANGE[2]); Q.rect(x + 5, y + 11, 1, 3, ORANGE[1]); Q.rect(x + 10, y + 11, 1, 3, ORANGE[2]); } });
    rost(P, t, [[x + 1, y - 2], [x + 2, y + 2], [x + 14, y - 6], [x + 13, y + 1]]); glans(P, t, [[x + 1, y - 8], [x + 1, y - 7], [x + 13, y - 8], [x + 13, y - 7]]);
  },
  hantel(P, x, y, w, h, t){
    const f = t.f;
    golvmatta(P, x + 1, y + 15, w - 2, 17, f);
    sk(P, x + 1, y + 11, 31, 5);
    // ställ i tre plan med lutande hyllor
    for(const px of [1, 28]) del(P, (Q) => { rund(Q, x + px - 1, y + 11, 5, 3, FOT); ror(Q, x + px, y - 13, 3, 25, f); });
    const rad = [[y - 9, TURK, false], [y - 2, ORANGE, false], [y + 5, SVART, true]];
    for(const [ry, r, stor] of rad){
      del(P, (Q) => { kloss(Q, x + 3, ry + 3, 26, 2, 2, [STAL[0], STAL[2], STAL[3]]); Q.rect(x + 4, ry + 4, 24, 1, STAL[1]); for(const dx of [8, 17]) Q.rect(x + dx + 3, ry + 6, 3, 1, f[1]); });
      del(P, (Q) => { for(let i = 0; i < 3; i++) hantelS(Q, x + 4 + i * 9, ry, i === 2 && !stor ? f : r, stor); });
    }
    rost(P, t, [[x + 1, y - 4], [x + 2, y + 3], [x + 30, y - 8], [x + 29, y + 6]]); glans(P, t, [[x + 1, y - 11], [x + 1, y - 10], [x + 28, y - 11], [x + 28, y - 10]]);
  },
  rodd(P, x, y, w, h, t, _, fr = 0){
    const f = t.f;
    sk(P, x + 1, y + 12, 31, 4);
    del(P, (Q) => { rund(Q, x, y + 11, 5, 3, FOT); rorH(Q, x + 2, y + 9, 22, 3, [STAL[0], STAL[1], STAL[2], STAL[3]]); });
    // sitsen glider med roddaren (a6), sedan fotplattan, svänghjulet och skärmen
    del(P, (Q) => { const sx = x + 10 + [0, -2, -4, -2][fr]; Q.rect(sx, y + 7, 7, 1, t.dyna[0]); Q.rect(sx, y + 8, 7, 1, t.dyna[1]); Q.rect(sx + 1, y + 9, 5, 1, t.dyna[3]); });
    del(P, (Q) => { for(let i = 0; i < 3; i++) Q.linje(x + 20 + i, y + 11, x + 22 + i, y + 5, [SVART[0], SVART[1], SVART[2]][i]); Q.rect(x + 21, y + 8, 3, 1, f[1]); });
    del(P, (Q) => { rund(Q, x + 21, y + 11, 11, 3, f); });
    del(P, (Q) => { skiva(Q, x + 27, y + 6, 6, f); Q.ellips(x + 27, y + 6, 4, 4, SVART[2]); Q.ellips(x + 27, y + 6, 3, 3, STAL[3]); 
      for(const [ex, ey] of fr & 1 ? [[-2, -2], [2, 2], [2, -2], [-2, 2], [-1, -1], [1, 1], [1, -1], [-1, 1]] : [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, 0], [2, 0], [0, -2], [0, 2]]) Q.px(x + 27 + ex, y + 6 + ey, STAL[1]); Q.px(x + 27, y + 6, KRAM); });   // svänghjulet snurrar (a6)
    del(P, (Q) => { Q.linje(x + 25, y, x + 23, y - 4, STAL[1]); Q.linje(x + 26, y, x + 24, y - 4, STAL[3]); skarm(Q, x + 19, y - 9, 8, 7, t.skarm); Q.px(x + 21, y - 5, t.skarm[0]); Q.px(x + 22, y - 6, t.skarm[0]); Q.px(x + 23, y - 5, t.skarm[0]); });
    rost(P, t, [[x + 24, y + 11], [x + 31, y + 8], [x + 8, y + 10]]); glans(P, t, [[x + 24, y + 2], [x + 23, y + 3]]);
  },
  cykel(P, x, y, w, h, t, _, fr = 0){
    sk(P, x, y + 12, 17, 4);
    ritaCykel(P, x + 7, y + 16, t.f, t, fr);
    rost(P, t, [[x + 4, y + 9], [x + 11, y + 12]]); glans(P, t, [[x + 3, y + 8], [x + 1, y + 12], [x + 2, y + 12]]);
  },
  knaboj(P, x, y, w, h, t){
    const f = t.f;
    // lyftplattform: gummi på sidorna, trä i mitten med loggan
    golvmatta(P, x + 1, y + 11, w - 2, 21); P.rect(x + 9, y + 12, 14, 19, TRA[1]); P.rect(x + 9, y + 12, 14, 1, TRA[0]); for(let i = 0; i < 4; i++){ P.rect(x + 9, y + 16 + i * 4, 14, 1, TRA[2]); P.rect(x + 11 + (i * 5) % 8, y + 14 + i * 4, 4, 1, mix(TRA[1], TRA[0], 0.6)); } P.rect(x + 8, y + 12, 1, 19, MATTA[4]); P.rect(x + 23, y + 12, 1, 19, MATTA[0]); P.rect(x + 9, y + 30, 14, 1, TRA[3]);
    sk(P, x + 4, y + 10, 25, 4);
    // bakre stolpar i skugga ger djup, sedan främre stolpar, toppbalk med skylt och viktförvaring
    del(P, (Q) => { for(const px of [10, 20]) ror(Q, x + px, y - 21, 2, 30, [f[1], f[2], f[3]]); rorH(Q, x + 9, y - 11, 14, 2, [f[1], f[2], f[3]]); });
    for(const px of [6, 23]) del(P, (Q) => { rund(Q, x + px - 2, y + 10, 7, 3, FOT); ror(Q, x + px, y - 24, 3, 35, f); for(let i = 0; i < 8; i++) Q.px(x + px + 1, y - 19 + i * 3, f[3]); });
    del(P, (Q) => { rorH(Q, x + 5, y - 26, 22, 4, f); rund(Q, x + 11, y - 27, 10, 6, SVART); Q.rect(x + 13, y - 24, 6, 1, KRAM); Q.rect(x + 13, y - 25, 1, 3, KRAM); Q.rect(x + 18, y - 25, 1, 3, KRAM); });
    for(const px of [3, 26]) del(P, (Q) => { Q.rect(x + px, y + 5, 3, 2, STAL[1]); Q.rect(x + px, y + 5, 3, 1, STAL[0]); Q.rect(x + px, y + 7, 3, 1, STAL[3]); });
    del(P, (Q) => { rorH(Q, x + 9, y + 8, 3, 2, [STAL[0], STAL[2]]); rorH(Q, x + 20, y + 8, 3, 2, [STAL[0], STAL[2]]); });
    for(const [px, py, hh, r] of [[1, -17, 11, TURK], [2, -4, 8, SVART], [27, -17, 11, ORANGE], [27, -4, 8, SVART]]) del(P, (Q) => { vikt(Q, x + px, y + py, 4, hh, r); Q.rect(x + px, y + py + 2, 1, hh - 4, KRAM); Q.rect(x + (px < 9 ? px - 1 : px + 4), y + py + (hh >> 1) - 1, 1, 2, STAL[1]); });
    rost(P, t, [[x + 6, y - 14], [x + 7, y - 3], [x + 25, y - 20], [x + 24, y + 4], [x + 8, y - 25]]); glans(P, t, [[x + 6, y - 22], [x + 6, y - 21], [x + 6, y - 20], [x + 23, y - 22], [x + 23, y - 21], [x + 7, y - 26], [x + 8, y - 26]]);
  },
  kabel(P, x, y, w, h, t){
    const f = t.f;
    golvmatta(P, x + 3, y + 13, w - 6, 18, f);
    sk(P, x + 1, y + 10, 31, 4);
    for(const tx of [x + 1, x + 25]) del(P, (Q) => {
      rund(Q, tx - 1, y + 10, 8, 4, FOT);
      Q.rect(tx, y - 24, 6, 35, f[1]); Q.rect(tx, y - 24, 1, 35, f[0]); Q.rect(tx + 5, y - 24, 1, 35, f[2]);
      Q.rect(tx + 1, y - 22, 4, 31, SVART[3]);
      Q.rect(tx + 1, y - 22, 1, 15, STAL[1]); Q.rect(tx + 4, y - 22, 1, 15, STAL[2]); Q.rect(tx + 2, y - 22, 1, 14, STAL[3]);
      for(let i = 0; i < 8; i++){ Q.rect(tx + 1, y - 8 + i * 2, 4, 1, SVART[0]); Q.rect(tx + 1, y - 7 + i * 2, 4, 1, SVART[1]); Q.px(tx + 4, y - 8 + i * 2, SVART[1]); }
      Q.rect(tx + 2, y - 2, 2, 1, GULD[1]); Q.px(tx + 5, y - 2, GULD[0]); Q.rect(tx + 1, y - 9, 4, 1, f[0]); });
    del(P, (Q) => { rorH(Q, x + 1, y - 28, 30, 4, f); rund(Q, x + 10, y - 29, 12, 6, SVART); Q.rect(x + 13, y - 26, 6, 1, TURK[1]); Q.px(x + 13, y - 27, TURK[0]); Q.px(x + 18, y - 25, TURK[1]); });
    del(P, (Q) => { for(const px of [9, 20]){ Q.rect(x + px, y - 24, 3, 3, SVART[1]); Q.px(x + px, y - 24, SVART[0]); } });
    // trissorna i axelhöjd (y+8): dit går figurens vajrar
    for(const [px, s] of [[x + 6, 1], [x + 26, -1]]) del(P, (Q) => { skiva(Q, px, y + 8, 3, STAL); Q.px(px, y + 8, SVART[2]);
      Q.rect(px + s * 2, y + 11, 1, 3, STAL[2]); Q.rect(px + s * 2 - 2, y + 14, 5, 1, SVART[1]); Q.rect(px + s * 2 - 2, y + 15, 5, 1, SVART[3]); Q.px(px + s * 2 - 2, y + 14, f[1]); Q.px(px + s * 2 + 2, y + 14, f[1]); });
    rost(P, t, [[x + 1, y - 10], [x + 1, y + 2], [x + 30, y - 18], [x + 30, y + 5], [x + 5, y - 27]]); glans(P, t, [[x + 1, y - 22], [x + 1, y - 21], [x + 1, y - 20], [x + 25, y - 22], [x + 25, y - 21], [x + 3, y - 28], [x + 4, y - 28]]);
  },
  sack(P, x0, y, w, h, t, _, fr = 0){
    const f = t.f, s = t.n >= 3 ? [0x8c74ac, 0x5e4884, 0x43325e, 0x2a1e40] : t.n === 2 ? ROD : [0xd4a47c, 0xb07e56, 0x8a5c3e, 0x5e3c2c];
    golvmatta(P, x0 + 1, y + 3, w - 2, 12, f);
    sk(P, x0 + 16, y + 11, 16, 4);
    // ställning: tung fot, stolpe till höger och arm ut över säcken
    del(P, (Q) => { kloss(Q, x0 + 17, y + 8, 14, 3, 3, SVART); Q.rect(x0 + 19, y + 9, 5, 1, f[1]); });
    del(P, (Q) => { ror(Q, x0 + 27, y - 28, 4, 37, f); });
    del(P, (Q) => { rorH(Q, x0 + 19, y - 30, 12, 4, f); for(let i = 0; i < 3; i++) Q.linje(x0 + 27, y - 22 + i, x0 + 23, y - 26 + i, f[i]); });
    // säcken och nedre kedjan gungar en bildpunkt åt sidorna (a6), ställningen står still
    const sw = [0, 1, 0, -1][fr], x = x0 + sw;
    P.rect(x0 + 22, y - 26, 1, 2, STAL[0]); P.rect(x0 + 22, y - 24, 1, 2, STAL[3]); P.rect(x0 + 22 + sw, y - 22, 1, 2, STAL[1]);
    del(P, (Q) => {
      Q.rect(x + 17, y - 19, 10, 24, s[1]); Q.rect(x + 18, y - 20, 8, 1, s[0]); Q.rect(x + 18, y + 5, 8, 1, s[3]);
      Q.rect(x + 17, y - 19, 1, 24, s[1]); Q.rect(x + 18, y - 19, 2, 24, s[0]); Q.rect(x + 24, y - 19, 2, 24, s[2]); Q.rect(x + 26, y - 19, 1, 24, s[3]);
      for(const yy of [-15, 0]){ Q.rect(x + 17, y + yy, 10, 2, t.n === 3 ? GULD[1] : s[3]); Q.rect(x + 18, y + yy, 2, 2, t.n === 3 ? GULD[0] : s[2]); if(t.n === 3) Q.rect(x + 24, y + yy, 3, 2, GULD[2]); }
      Q.rect(x + 20, y - 22, 4, 2, STAL[2]); Q.rect(x + 20, y - 22, 4, 1, STAL[0]);
      if(t.n === 1){ Q.rect(x + 19, y - 10, 6, 3, VITT[2]); Q.rect(x + 19, y - 10, 6, 1, VITT[0]); Q.rect(x + 21, y - 10, 1, 3, VITT[3]); Q.px(x + 23, y - 5, s[3]); Q.px(x + 22, y - 4, s[3]); Q.px(x + 23, y - 4, s[2]); }
      else { const c = t.n === 3 ? GULD : VITT; skiva(Q, x + 21, y - 7, 3, c); Q.rect(x + 20, y - 7, 3, 1, ROD[2]); Q.px(x + 20, y - 8, ROD[1]); Q.px(x + 22, y - 6, ROD[2]); } });
    rost(P, t, [[x0 + 28, y - 12], [x0 + 28, y - 2], [x0 + 21, y - 29]]); glans(P, t, [[x0 + 28, y - 25], [x0 + 28, y - 24], [x0 + 28, y - 23], [x0 + 20, y - 30], [x0 + 21, y - 30]]);
  },
  pullup(P, x, y, w, h, t){
    const f = t.f;
    golvmatta(P, x + 5, y + 5, 22, 10, f);
    sk(P, x, y + 11, 32, 4);
    for(const px of [x + 2, x + 27]) del(P, (Q) => { rund(Q, px - 2, y + 11, 7, 3, FOT); ror(Q, px, y - 12, 3, 24, f); for(let i = 0; i < 4; i++) Q.px(px + 1, y - 5 + i * 4, f[3]); Q.rect(px - 1, y - 13, 5, 1, SVART[0]); Q.rect(px - 1, y - 12, 5, 1, SVART[2]); });
    // stången sitter 25 bildpunkter över medlemmens fotpunkt (y+17)
    del(P, (Q) => { rorH(Q, x + 3, y - 9, 26, 2, [STAL[0], STAL[2]]); for(const gx of [8, 20]){ Q.rect(x + gx, y - 9, 4, 1, SVART[0]); Q.rect(x + gx, y - 8, 4, 1, SVART[2]); } });
    del(P, (Q) => { Q.linje(x + 5, y - 3, x + 8, y - 6, f[1]); Q.linje(x + 5, y - 2, x + 9, y - 6, f[2]); Q.linje(x + 26, y - 3, x + 23, y - 6, f[1]); Q.linje(x + 26, y - 2, x + 22, y - 6, f[2]); });
    del(P, (Q) => { rund(Q, x + 21, y + 8, 6, 5, [VITT[0], VITT[1], VITT[3]]); Q.rect(x + 22, y + 8, 4, 2, KRAM); Q.px(x + 23, y + 7, KRAM); });   // kritskålen
    rost(P, t, [[x + 2, y - 2], [x + 3, y + 6], [x + 28, y - 6], [x + 29, y + 1]]); glans(P, t, [[x + 2, y - 10], [x + 2, y - 9], [x + 27, y - 10], [x + 27, y - 9]]);
  },
  rigg(P, x, y, w, h, t){
    const f = t.f;
    golvmatta(P, x + 1, y + 8, w - 2, 23, f); for(let i = 1; i < 3; i++){ P.rect(x + i * 16, y + 9, 1, 21, MATTA[3]); P.rect(x + i * 16 + 1, y + 9, 1, 21, MATTA[0]); }
    sk(P, x, y + 11, 49, 4);
    for(const px of [x + 1, x + 23, x + 44]) del(P, (Q) => { rund(Q, px - 2, y + 11, 7, 3, FOT); ror(Q, px, y - 15, 3, 27, f); for(let i = 0; i < 7; i++) Q.px(px + 1, y - 10 + i * 3, f[3]); });
    del(P, (Q) => { rorH(Q, x + 1, y - 16, 46, 4, f); rund(Q, x + 7, y - 17, 13, 6, SVART); Q.rect(x + 10, y - 14, 7, 1, ORANGE[1]); Q.rect(x + 10, y - 15, 1, 3, ORANGE[1]); Q.rect(x + 16, y - 15, 1, 3, ORANGE[1]); });
    // pull-up-stången i vänstra facket, 25 över fotpunkten (y+17)
    del(P, (Q) => { rorH(Q, x + 4, y - 9, 19, 2, [STAL[0], STAL[2]]); for(const gx of [6, 17]){ Q.rect(x + gx, y - 9, 4, 1, SVART[0]); Q.rect(x + gx, y - 8, 4, 1, SVART[2]); } });
    // ringar i band och dipsräcken i högra facket
    for(const rx of [x + 30, x + 38]) del(P, (Q) => { Q.rect(rx, y - 12, 1, 10, ORANGE[1]); Q.rect(rx + 1, y - 12, 1, 10, ORANGE[3]); for(const [dx, dy, c] of [[-1, -2, 0], [0, -2, 0], [1, -2, 1], [2, -2, 1], [-2, -1, 0], [-2, 0, 0], [-2, 1, 1], [3, -1, 1], [3, 0, 2], [3, 1, 2], [-1, 2, 2], [0, 2, 2], [1, 2, 2], [2, 2, 3]]) Q.px(rx + dx, y + dy, TRA[c]); });
    del(P, (Q) => { rorH(Q, x + 38, y + 5, 6, 2, [STAL[0], STAL[2]]); rorH(Q, x + 26, y + 5, 5, 2, [STAL[0], STAL[2]]); });
    // hopplådan och en kettlebell längst fram till vänster
    del(P, (Q) => { kloss(Q, x + 3, y + 20, 11, 4, 6, TRA); Q.rect(x + 6, y + 26, 5, 2, TRA[3]); Q.rect(x + 6, y + 26, 5, 1, TRA[4]); }); kettle(P, x + 19, y + 28, SVART);
    rost(P, t, [[x + 1, y - 3], [x + 2, y + 5], [x + 24, y - 10], [x + 45, y - 1], [x + 30, y - 15]]); glans(P, t, [[x + 1, y - 13], [x + 1, y - 12], [x + 23, y - 12], [x + 44, y - 12], [x + 3, y - 16], [x + 4, y - 16]]);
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
