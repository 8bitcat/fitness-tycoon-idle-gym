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
const HUD_BAD = PAL.hud[1];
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
    const g = [0xffeccc, 0xf0d6a4, 0xdcbc86, 0xc09c68, 0x94724a], pp = PAPPER;
    // golv av ljus bambu på längden med mörk ram
    P.rect(x, y, w, h, TRA[3]); P.rect(x, y, 1, h, TRA[2]); P.rect(x, y + h - 1, w, 1, TRA[4]); P.rect(x + 1, y + 1, w - 2, h - 2, g[1]);
    for(let i = 0; i < 8; i++){ const bx = x + 1 + i * 6; P.rect(bx + 5 > x + w - 2 ? x + w - 2 : bx + 5, y + 1, 1, h - 2, g[2]); P.rect(bx, y + 1, 1, h - 2, g[0]); if(i % 3 === 1) P.rect(bx + 1, y + 1, 4, h - 2, mix(g[1], g[2], 0.35)); const ny = y + 7 + ((i * 19) % 34); P.rect(bx, ny, 5, 1, g[3]); P.rect(bx, ny + 1, 5, 1, g[0]); }
    P.rect(x + 1, y + 1, w - 2, 2, mix(g[2], g[3], 0.6)); P.rect(x + 1, y + 3, w - 2, 1, g[2]); P.rect(x + 1, y + h - 2, w - 2, 1, g[3]);
    // skärmvägg av rispapper, ljuset faller igenom med en sol bakom
    del(P, (Q) => { Q.rect(x, y - 16, w, 17, TRA[2]); Q.rect(x, y - 16, w, 1, TRA[0]); Q.rect(x, y - 15, w, 1, TRA[1]); Q.rect(x, y, w, 1, TRA[4]);
      for(let i = 0; i < 4; i++){ const px = x + 2 + i * 11; Q.rect(px, y - 13, 10, 11, pp[0]); Q.rect(px, y - 13, 10, 2, KRAM); Q.rect(px, y - 4, 10, 2, pp[1]); Q.rect(px + 9, y - 13, 1, 11, pp[1]); }
      skiva(Q, x + 14, y - 8, 4, [ORANGE[0], ORANGE[1], mix(ORANGE[1], pp[0], 0.35)]);
      for(const [bx, by, l] of [[37, -3, 9], [40, -3, 7]]){ for(let k = 0; k < l; k++) Q.px(x + bx + (k > 4 ? 1 : 0), y + by - k, GRON[3]); Q.px(x + bx + 1, y + by - l + 2, GRON[2]); Q.px(x + bx + 2, y + by - l + 1, GRON[1]); Q.px(x + bx - 1, y + by - l + 4, GRON[2]); Q.px(x + bx - 2, y + by - l + 3, GRON[1]); }
      for(let i = 0; i < 4; i++){ const px = x + 2 + i * 11; Q.rect(px + 4, y - 13, 1, 11, TRA[1]); Q.rect(px, y - 7, 10, 1, TRA[1]); if(i) Q.rect(px - 1, y - 14, 1, 13, TRA[3]); } });
    // mattor: lärarens längst fram vid väggen, fyra till medlemmarna
    const mt = (cx, cy, r) => del(P, (Q) => { matta(Q, cx - 10, cy - 5, 20, 9, r); Q.rect(cx - 8, cy - 4, 1, 7, r[0]); Q.rect(cx + 7, cy - 4, 1, 7, r[2]); Q.rect(cx - 4, cy - 1, 8, 1, r[0]); Q.rect(cx - 9, cy + 2, 18, 1, r[2]); Q.px(cx - 9, cy - 3, KRAM); Q.px(cx - 9, cy - 2, KRAM); }, 0.65);
    mt(x + 24, y + 8, ORANGE); mt(x + 12, y + 20, LILA); mt(x + 36, y + 20, TURK); mt(x + 12, y + 43, [0xd4f0a0, 0x8cc460, 0x5c9a44, 0x3c7440]); mt(x + 36, y + 43, ROSA);
    // korg med rullade mattor, växt och ljuslykta
    del(P, (Q) => { for(const [dx, c, hh] of [[3, TURK, 6], [6, LILA, 8], [8, ORANGE, 5]]){ Q.rect(x + dx, y + 6 - hh, 3, hh, c[1]); Q.rect(x + dx, y + 6 - hh, 1, hh, c[0]); Q.rect(x + dx + 2, y + 6 - hh, 1, hh, c[2]); Q.px(x + dx + 1, y + 6 - hh, c[3] ?? c[2]); } });
    del(P, (Q) => { rund(Q, x + 2, y + 4, 10, 8, TRA); for(let j = 0; j < 3; j++) for(let i = 0; i < 4; i++) Q.px(x + 3 + i * 2 + (j & 1), y + 6 + j * 2, TRA[2]); });
    vaxt(P, x + 42, y + 11, false);
    del(P, (Q) => { rund(Q, x + 22, y + 28, 5, 6, [SVART[0], SVART[1], SVART[3]]); Q.rect(x + 23, y + 29, 3, 4, GULD[1]); Q.rect(x + 24, y + 30, 1, 2, KRAM); Q.px(x + 24, y + 32, ORANGE[1]); Q.rect(x + 23, y + 27, 3, 1, SVART[1]); });
    if(t.n >= 2) for(const [cx, cy] of [[x, y + 1], [x + w - 3, y + 1], [x, y + h - 3], [x + w - 3, y + h - 3]]){ P.rect(cx, cy, 3, 3, t.f[1]); P.rect(cx, cy, 3, 1, t.f[0]); P.rect(cx, cy + 2, 3, 1, t.f[2]); }
  },
  pump(P, x, y, w, h, t){
    const g = [0xeab080, 0xcc8858, 0xb06c42, 0x8a4c30, 0x5e3224];
    // sviktande trägolv i breda brädor med förskjutna skarvar
    P.rect(x, y, w, h, SVART[2]); P.rect(x, y, w, 1, SVART[1]); P.rect(x + 1, y + 1, w - 2, h - 2, g[1]);
    for(let r = 0; r < 6; r++){ const ry = y + 1 + r * 8; if(r % 2) P.rect(x + 1, ry, w - 2, 7, mix(g[1], g[2], 0.3)); P.rect(x + 1, ry, w - 2, 1, g[0]); if(r < 5) P.rect(x + 1, ry + 7, w - 2, 1, g[3]);
      for(let k = 0; k < 2; k++){ const sx = x + 6 + ((r * 23 + k * 31) % (w - 10)); P.rect(sx, ry, 1, 7, g[3]); P.rect(sx + 1, ry, 1, 7, g[0]); P.rect(x + 4 + ((r * 17 + k * 29) % (w - 16)), ry + 3 + k, 6, 1, g[2]); } }
    P.rect(x + 1, y + 1, w - 2, 2, g[3]); P.rect(x + 1, y + 3, w - 2, 1, g[2]);
    // spegelvägg med stång längst bak
    del(P, (Q) => { Q.rect(x, y - 18, w, 19, TRA[3]); Q.rect(x, y - 18, w, 1, TRA[1]); Q.rect(x, y, w, 1, TRA[4]);
      for(let i = 0; i < 4; i++){ const px = x + 1 + i * 16; Q.rect(px, y - 16, 15, 15, GLAS[1]); Q.rect(px, y - 16, 15, 1, KRAM); Q.rect(px, y - 5, 15, 4, mix(GLAS[1], g[1], 0.45)); Q.rect(px, y - 5, 15, 1, mix(GLAS[2], g[2], 0.4));
        for(const [a, b, c] of [[2, 7, 1], [3, 8, 1], [7, 12, 0]]) Q.linje(px + a, y - 6, px + b, y - 14, c ? GLAS[0] : mix(GLAS[1], GLAS[0], 0.6)); Q.rect(px + 14, y - 16, 1, 15, GLAS[2]); } });
    del(P, (Q) => { rorH(Q, x + 1, y - 5, w - 2, 2, [TRA[0], TRA[2]]); for(let i = 0; i < 5; i++) Q.rect(x + 2 + i * 15, y - 3, 1, 2, STAL[2]); });
    // instruktörens scen med ljuslist
    del(P, (Q) => { kloss(Q, x + 18, y + 3, 28, 10, 4, SVART); Q.rect(x + 19, y + 13, 26, 1, GULD[1]); Q.rect(x + 19, y + 14, 26, 1, ORANGE[2]); for(let i = 0; i < 13; i++) for(let j = 0; j < 4; j++) if((i + j) % 2) Q.px(x + 20 + i * 2, y + 5 + j * 2, SVART[1]); });
    // stegbrädor under medlemmarna
    const c = t.n >= 3 ? GULD : TURK;
    for(const [ax, ay] of [[14, 27], [32, 27], [50, 27], [22, 43], [42, 43]]){
      P.rect(x + ax - 7, y + ay + 3, 16, 1, g[4]); P.rect(x + ax + 8, y + ay - 1, 1, 4, g[3]);
      del(P, (Q) => { kloss(Q, x + ax - 8, y + ay - 4, 16, 4, 3, [STAL[1], STAL[2], STAL[3], STAL[4]]); Q.rect(x + ax - 6, y + ay - 3, 12, 2, STAL[2]); for(let i = 0; i < 6; i++) Q.px(x + ax - 6 + i * 2, y + ay - 3, STAL[1]); for(const dx of [-8, 5]){ Q.rect(x + ax + dx, y + ay, 3, 3, c[2]); Q.rect(x + ax + dx, y + ay, 3, 1, c[1]); } }); }
    // ställ med stänger och viktskivor, högtalare
    del(P, (Q) => { for(const px of [2, 14]) ror(Q, x + px, y - 7, 2, 18, STAL); rorH(Q, x + 1, y + 10, 16, 2, STAL); });
    for(let i = 0; i < 3; i++) del(P, (Q) => { const r = [ROD, TURK, GULD][i], by = y - 5 + i * 5; Q.rect(x + 3, by + 1, 12, 1, STAL[0]); Q.rect(x + 3, by + 2, 12, 1, STAL[3]); for(const dx of [1, 13]) vikt(Q, x + dx, by - 1, 3, 5, r); });
    sk(P, x + 50, y + 10, 14, 3);
    del(P, (Q) => { rund(Q, x + 50, y - 12, 12, 24, SVART); skiva(Q, x + 56, y - 6, 3, [SVART[2], SVART[2], SVART[3], SVART[0]]); Q.rect(x + 55, y - 7, 2, 2, ORANGE[1]); skiva(Q, x + 56, y + 4, 4, [SVART[2], SVART[2], SVART[3], SVART[0]]); skiva(Q, x + 56, y + 4, 2, ORANGE); Q.px(x + 60, y - 10, 0x98cc5c); });
  },
  spin(P, x, y, w, h, t, _, fr = 0){
    const g = [0x7c6a88, 0x5a4a68, 0x463a54, 0x32283e, 0x221a2c];
    // mörkt gummigolv med färgade ljuspölar och en lysande list runt om
    P.rect(x, y, w, h, g[4]); P.rect(x + 1, y + 1, w - 2, h - 2, g[2]);
    for(let j = 0; j < 3; j++) for(let i = 0; i < 4; i++){ P.rect(x + 1 + i * 16, y + 1 + j * 16, Math.min(15, w - 2 - i * 16), 15, (i + j) % 2 ? g[2] : mix(g[2], g[1], 0.45)); }
    for(const [cx, cy, rx, ry, c] of [[17, 36, 13, 6, TURK[1]], [42, 22, 13, 5, ORANGE[1]], [26, 10, 11, 4, LILA[0]]]){ P.ellips(x + cx, y + cy, rx, ry, mix(g[2], c, 0.2)); P.ellips(x + cx, y + cy, rx - 4, ry - 2, mix(g[2], c, 0.36)); }
    P.ram(x + 2, y + 3, w - 4, h - 5, LILA[2]); P.rect(x + 2, y + 3, w - 4, 1, LILA[1]); for(let i = 0; i < 8; i++){ P.rect(x + 5 + i * 7, y + 3, 2, 1, LILA[0]); P.rect(x + 4 + i * 7, y + h - 3, 3, 1, TURK[1]); } P.rect(x + 1, y + h - 2, w - 2, 1, g[3]);
    // bakvägg med ljusramp och storskärm med pulskurva
    del(P, (Q) => { Q.rect(x, y - 20, w, 22, SVART[2]); Q.rect(x, y - 20, w, 1, SVART[0]); Q.rect(x, y - 19, w, 1, SVART[1]); Q.rect(x, y, w, 2, SVART[3]); for(let i = 1; i < 6; i++) Q.rect(x + i * 11, y - 18, 1, 18, SVART[3]);
      for(let i = 0; i < 6; i++){ const c = [GULD, TURK, ORANGE, ROD, LILA, GULD][i], lx = x + 3 + i * 11; Q.rect(lx, y - 18, 3, 1, STAL[3]); Q.rect(lx, y - 17, 3, 2, c[1]); Q.px(lx + 1, y - 16, KRAM); for(let k = 0; k < 4; k++) Q.rect(lx - (k >> 1), y - 15 + k, 3 + (k >> 1) * 2, 1, mix(SVART[2], c[1], 0.34 - k * 0.07)); } });
    del(P, (Q) => { rund(Q, x + 17, y - 13, 26, 13, SVART); Q.rect(x + 18, y - 12, 24, 11, 0x2a2048); Q.rect(x + 18, y - 12, 24, 1, 0x4c3c7c); let py = y - 6; for(let i = 0; i < 20; i++){ const d = [0, 0, -1, -4, 3, 1, 0, 0, -1, -3, 2, 0][i % 12], c = d ? ORANGE[1] : TURK[1]; Q.px(x + 20 + i, py + d, c); Q.px(x + 20 + i, py + d + 1, mix(c, 0x2a2048, 0.55)); } Q.rect(x + 20, y - 10, 4, 1, ROD[1]); Q.rect(x + 37, y - 10, 3, 1, GULD[1]); });
    del(P, (Q) => { rund(Q, x + 3, y - 14, 11, 21, SVART); skiva(Q, x + 8, y - 8, 3, [SVART[2], SVART[2], SVART[3], SVART[0]]); Q.rect(x + 7, y - 9, 2, 2, LILA[0]); skiva(Q, x + 8, y + 1, 3, [SVART[2], SVART[2], SVART[3], SVART[0]]); skiva(Q, x + 8, y + 1, 1, LILA); Q.px(x + 12, y - 13, 0x98cc5c); });
    // instruktörens podium uppe till höger
    del(P, (Q) => { kloss(Q, x + 45, y + 6, 18, 10, 4, [STAL[2], STAL[3], STAL[4], SVART[3]]); Q.rect(x + 46, y + 16, 16, 1, GULD[1]); Q.rect(x + 46, y + 17, 16, 1, ORANGE[2]); Q.ram(x + 47, y + 8, 14, 6, STAL[3]); });
    // cyklarna står där platserna i data.js ligger
    ritaCykel(P, x + 56, y + 14, ORANGE, t, fr);
    for(const [ax, ay] of [[10, 30], [26, 30], [42, 30], [18, 46], [34, 46]]){ P.rect(x + ax - 7, y + ay - 1, 18, 2, g[3]); ritaCykel(P, x + ax, y + ay, t.n === 1 ? TURK : t.f, t, fr + ax); }
  },
  hyrox(P, x, y, w, h, t){
    const g = [0x8cdcb0, 0x58b48c, 0x3e9474, 0x2e7460, 0x1e5048], f = t.f;
    // konstgräs i klippta fält med banlinjer, startrutor och meterstreck
    P.rect(x, y, w, h, g[4]); P.rect(x + 1, y + 1, w - 2, h - 2, g[1]);
    for(let i = 0; i < 8; i++) if(i % 2) P.rect(x + 1 + i * 8, y + 1, Math.min(8, w - 2 - i * 8), h - 2, mix(g[1], g[2], 0.5));
    for(let i = 0; i < 64; i++){ const px = x + 2 + Math.floor(hash(i, 3, 11) * (w - 5)), py = y + 3 + Math.floor(hash(i, 5, 12) * (h - 7)); P.px(px, py, i % 3 ? g[2] : g[0]); if(i % 3) P.px(px, py + 1, g[2]); }
    P.rect(x + 1, y + 1, w - 2, 1, g[3]); for(const ly of [2, 15, h - 3]){ P.rect(x + 1, y + ly, w - 2, 1, KRAM); P.rect(x + 1, y + ly + 1, w - 2, 1, g[3]); }
    for(let i = 1; i < 8; i++){ P.rect(x + i * 8, y + 3, 1, i % 2 ? 2 : 3, KRAM); P.rect(x + i * 8, y + h - (i % 2 ? 5 : 6), 1, i % 2 ? 2 : 3, KRAM); }
    for(let j = 0; j < 12; j++) for(let i = 0; i < 2; i++){ if(j === 6) continue; P.rect(x + 1 + i * 2, y + 3 + j * 2 + (j > 6 ? 1 : 0), 2, 2, (i + j) % 2 ? KRAM : SVART[2]); }
    P.rect(x + w - 4, y + 3, 3, h - 6, ORANGE[2]); P.rect(x + w - 4, y + 3, 1, h - 6, ORANGE[0]); P.rect(x + w - 2, y + 3, 1, h - 6, ORANGE[3]);
    // släden: handtagen står i x+22, dit medlemmens händer når
    P.rect(x + 19, y + 22, 15, 1, g[4]); P.rect(x + 20, y + 23, 12, 1, g[3]);
    del(P, (Q) => { rorH(Q, x + 18, y + 20, 14, 2, [STAL[0], STAL[2]]); kloss(Q, x + 20, y + 14, 11, 3, 4, SVART); Q.rect(x + 21, y + 18, 9, 1, f[1]); });
    for(const px of [22, 28]) del(P, (Q) => { ror(Q, x + px, y + 6, 2, 9, [STAL[0], STAL[2]]); Q.rect(x + px, y + 6, 2, 3, SVART[1]); Q.px(x + px, y + 6, SVART[0]); });
    for(let i = 0; i < 3; i++) del(P, (Q) => { const r = i === 1 ? f : i ? TURK : SVART; Q.rect(x + 24, y + 12 - i * 3, 4, 3, r[2]); Q.rect(x + 24, y + 12 - i * 3, 4, 1, r[0]); Q.rect(x + 24, y + 13 - i * 3, 3, 1, r[1]); });
    // wall ball-målet, bollar, klocka, sandsäck och kettlebells
    del(P, (Q) => { rund(Q, x + 54, y + 4, 9, 3, FOT); ror(Q, x + 57, y - 20, 3, 25, STAL); });
    del(P, (Q) => { skiva(Q, x + 58, y - 20, 6, ORANGE); skiva(Q, x + 58, y - 20, 4, [KRAM, KRAM, VITT[1], VITT[2]]); skiva(Q, x + 58, y - 20, 2, ROD); Q.px(x + 58, y - 20, KRAM); });
    P.rect(x + 41, y + 9, 13, 1, g[3]); del(P, (Q) => skiva(Q, x + 44, y + 6, 3, TURK)); del(P, (Q) => { skiva(Q, x + 50, y + 5, 4, SVART); Q.rect(x + 46, y + 5, 9, 1, ORANGE[1]); Q.px(x + 48, y + 3, KRAM); });
    del(P, (Q) => { for(const px of [5, 14]) ror(Q, x + px, y - 5, 2, 10, STAL); });
    del(P, (Q) => { rund(Q, x + 2, y - 14, 17, 10, SVART); Q.rect(x + 3, y - 13, 15, 8, 0x301828); const S1 = ROD[0], sg = (dx, m) => { m.forEach((r, j) => { for(let i = 0; i < 3; i++) if(r[i] === '#') Q.px(x + dx + i, y - 12 + j, S1); }); };
      sg(4, ['###', '# #', '# #', '# #', '###']); sg(7, []); Q.px(x + 8, y - 11, S1); Q.px(x + 8, y - 9, S1); sg(10, ['###', '  #', '###', '  #', '###']); sg(14, ['###', '# #', '# #', '# #', '###']); });
    P.rect(x + 5, y + 28, 12, 1, g[3]); del(P, (Q) => { rund(Q, x + 5, y + 22, 11, 6, ROST); Q.rect(x + 9, y + 22, 3, 6, ROST[3]); Q.rect(x + 9, y + 22, 3, 1, ROST[1]); Q.rect(x + 9, y + 21, 3, 1, SVART[1]); Q.rect(x + 7, y + 23, 1, 2, ROST[0]); });
    kettle(P, x + 41, y + 28, f); kettle(P, x + 49, y + 28, t.n === 2 ? TURK : SVART);
    glans(P, t, [[x + 20, y + 14], [x + 21, y + 14], [x + 22, y + 9]]);
  },
  snack(P, x, y, w, h, t){
    const c = t.n >= 3 ? GULD : t.n === 2 ? ROD : [0xe4a088, 0xbc7060, 0x98504a, 0x6c3438];
    sk(P, x + 2, y + 10, 15, 4);
    del(P, (Q) => { rund(Q, x + 1, y - 26, 14, 39, c); Q.rect(x + 2, y - 26, 12, 2, c[0]); Q.rect(x + 13, y - 24, 1, 35, c[2]); Q.rect(x + 1, y + 10, 14, 2, c[3] ?? c[2]); Q.rect(x + 2, y + 12, 3, 1, SVART[3]); Q.rect(x + 11, y + 12, 3, 1, SVART[3]); });
    // lysande skylt, glas med hyllor, knappsats och lucka
    del(P, (Q) => { rund(Q, x + 2, y - 24, 12, 6, [KRAM, KRAM, VITT[1]]); for(const [dx, hh] of [[4, 3], [11, 3]]) Q.rect(x + dx, y - 21 - (hh >> 1), 1, hh, TURK[2]); Q.rect(x + 3, y - 21, 1, 1, TURK[2]); Q.rect(x + 12, y - 21, 1, 1, TURK[2]); Q.rect(x + 5, y - 21, 6, 1, ORANGE[2]); });
    P.rect(x + 2, y - 17, 10, 20, SVART[3]); P.rect(x + 3, y - 16, 8, 18, 0x4c5c78); P.rect(x + 3, y - 16, 8, 1, GLAS[1]);
    const va = [GULD, TURK, ORANGE, LILA, ROD, GRON];
    for(let r = 0; r < 3; r++){ for(let k = 0; k < 3; k++){ const cc = va[(r * 2 + k) % 6], bx = x + 3 + k * 3, by = y - 14 + r * 6; P.rect(bx, by, 2, 3, cc[1]); P.rect(bx, by, 1, 3, cc[0]); P.px(bx + 1, by + 2, cc[2]); } P.rect(x + 3, y - 11 + r * 6, 8, 1, STAL[1]); P.rect(x + 3, y - 10 + r * 6, 8, 1, 0x343c54); }
    P.linje(x + 8, y - 11, x + 10, y - 15, GLAS[0]); P.linje(x + 3, y - 3, x + 5, y - 7, mix(GLAS[1], 0x4c5c78, 0.4));
    P.rect(x + 12, y - 16, 2, 9, SVART[2]); P.px(x + 12, y - 15, 0xd0f090); P.px(x + 13, y - 15, 0x98cc5c); for(const dy of [-13, -11, -9]){ P.px(x + 12, y + dy, STAL[0]); P.px(x + 13, y + dy, STAL[2]); } P.rect(x + 12, y - 5, 2, 3, SVART[3]); P.px(x + 12, y - 4, GULD[1]);
    P.rect(x + 3, y + 5, 9, 4, SVART[3]); P.rect(x + 4, y + 6, 7, 2, SVART[1]); P.rect(x + 4, y + 6, 7, 1, SVART[0]);
    if(t.n === 1){ for(const [dx, dy] of [[1, -4], [2, -3], [14, 4], [13, 5], [6, 10], [2, 6]]) P.px(x + dx, y + dy, c[3]); P.rect(x + 3, y - 1, 3, 2, VITT[1]); } glans(P, t, [[x + 2, y - 15], [x + 2, y - 14], [x + 2, y - 13]]);
  },
  klader(P, x, y, w, h, t){
    sk(P, x + 1, y + 11, 32, 4);
    // klädstång med gymmets tröjor på galgar över en låg hylla med vikta plagg
    for(const px of [2, 18]) del(P, (Q) => { rund(Q, x + px - 1, y + 11, 4, 2, FOT); ror(Q, x + px, y - 22, 2, 33, STAL); });
    del(P, (Q) => rorH(Q, x + 1, y - 24, 20, 3, [t.f[0], t.f[1], t.f[2]]));
    [TURK, ORANGE, LILA, ROD].forEach((c, i) => del(P, (Q) => { const sx = x + 4 + i * 4; Q.px(sx + 1, y - 21, STAL[1]); Q.px(sx + 1, y - 20, STAL[2]);
      Q.rect(sx - 1, y - 19, 5, 5, c[1]); Q.rect(sx, y - 14, 4, 11, c[1]); Q.rect(sx - 1, y - 19, 2, 1, c[0]); Q.rect(sx - 1, y - 18, 1, 4, c[0]); Q.rect(sx, y - 14, 1, 11, c[0]); Q.rect(sx + 3, y - 19, 1, 16, c[2]); Q.rect(sx, y - 4, 4, 1, c[3] ?? c[2]); Q.px(sx + 1, y - 19, c[3] ?? c[2]); if(i !== 2) Q.rect(sx + 1, y - 12, 2, 1, KRAM); }));
    del(P, (Q) => { kloss(Q, x + 3, y + 2, 15, 2, 8, TRA); Q.rect(x + 4, y + 5, 13, 4, TRA[4]); });
    for(let i = 0; i < 3; i++){ const c = [TURK, ORANGE, VITT][i]; P.rect(x + 5 + i * 4, y + 6, 3, 1, c[0]); P.rect(x + 5 + i * 4, y + 7, 3, 1, c[1]); P.rect(x + 5 + i * 4, y + 8, 3, 1, c[2]); del(P, (Q) => { const k = [VITT, LILA, TURK][i]; Q.rect(x + 4 + i * 5, y - 1, 4, 4, k[1]); Q.rect(x + 4 + i * 5, y - 1, 4, 1, k[0]); Q.rect(x + 4 + i * 5, y + 1, 4, 1, k[0]); Q.rect(x + 4 + i * 5, y, 4, 1, k[2]); Q.rect(x + 4 + i * 5, y + 2, 4, 1, k[2]); }); }
    // skyltdocka med tröja och shorts
    del(P, (Q) => { rund(Q, x + 22, y + 10, 10, 3, FOT); ror(Q, x + 26, y + 3, 2, 8, STAL); });
    del(P, (Q) => { Q.rect(x + 23, y - 3, 8, 7, SVART[1]); Q.rect(x + 23, y - 3, 1, 7, SVART[0]); Q.rect(x + 27, y, 1, 4, SVART[3]); Q.rect(x + 30, y - 3, 1, 7, SVART[2]); Q.rect(x + 23, y + 3, 8, 1, ORANGE[2]); });
    del(P, (Q) => { rund(Q, x + 25, y - 23, 5, 7, [KRAM, VITT[1], VITT[2]]); Q.rect(x + 26, y - 17, 3, 3, VITT[2]); });
    del(P, (Q) => { Q.rect(x + 22, y - 14, 10, 5, TURK[1]); Q.rect(x + 23, y - 9, 8, 8, TURK[1]); Q.rect(x + 22, y - 14, 10, 1, TURK[0]); Q.rect(x + 22, y - 13, 1, 4, TURK[0]); Q.rect(x + 23, y - 9, 1, 8, TURK[0]); Q.rect(x + 30, y - 9, 1, 8, TURK[2]); Q.rect(x + 31, y - 13, 1, 4, TURK[2]); Q.rect(x + 29, y - 8, 1, 7, mix(TURK[1], TURK[2], 0.6)); Q.rect(x + 23, y - 2, 8, 1, TURK[3]); Q.rect(x + 26, y - 14, 3, 1, TURK[3]); Q.rect(x + 25, y - 8, 1, 3, KRAM); Q.rect(x + 29, y - 8, 1, 3, KRAM); Q.rect(x + 26, y - 7, 3, 1, KRAM); });
    if(t.n === 1) rost(P, t, [[x + 2, y - 10], [x + 18, y - 2], [x + 6, y - 23]]); glans(P, t, [[x + 3, y - 24], [x + 4, y - 24], [x + 5, y - 24]]);
  },
  omkl(P, x, y, w, h, t){
    const k = [0xfafffa, 0xe4f2ec, 0xc4dcd4, 0x94c0b8, 0x64948e], lr = t.n >= 3 ? [0x8874a4, 0x5e4c78, 0x44365c, 0x2a203c] : TURK;
    // klinkergolv i rutor med fog
    P.rect(x, y, w, h, k[4]); P.rect(x + 1, y + 1, w - 2, h - 2, k[1]);
    for(let j = 0; j < 8; j++) for(let i = 0; i < 12; i++){ const px = x + i * 4, py = y + j * 4; if((i + j) % 2) P.rect(px, py, 4, 4, k[2]); P.rect(px + 3, py, 1, 4, mix(k[2], k[3], 0.5)); P.rect(px, py + 3, 4, 1, mix(k[2], k[3], 0.5)); if((i * 7 + j * 3) % 9 === 0) P.px(px + 1, py + 1, KRAM); }
    P.ram(x, y, w, h, k[4]); P.rect(x + 1, y + 1, w - 2, 4, k[3]); P.rect(x + 1, y + 5, w - 2, 1, mix(k[2], k[3], 0.6));
    // skåp i två våningar längst bak, med lameller, lås och ett öppet skåp
    del(P, (Q) => { Q.rect(x + 1, y - 27, 32, 31, lr[3]); Q.rect(x + 1, y - 27, 32, 3, lr[0]); Q.rect(x + 1, y - 27, 32, 1, mix(lr[0], KRAM, 0.6)); Q.rect(x + 1, y - 24, 32, 1, lr[2]);
      for(let i = 0; i < 4; i++) for(const sy of [y - 23, y - 10]){ const sx = x + 1 + i * 8; if(i === 2 && sy > y - 12){ Q.rect(sx, sy, 7, 12, SVART[3]); Q.rect(sx, sy, 7, 1, SVART[2]); Q.rect(sx + 2, sy + 2, 3, 6, ORANGE[1]); Q.rect(sx + 2, sy + 2, 1, 6, ORANGE[0]); Q.rect(sx + 3, sy + 1, 1, 1, STAL[1]); Q.rect(sx + 1, sy + 9, 5, 2, VITT[1]); Q.rect(sx + 1, sy + 9, 5, 1, KRAM); continue; }
        Q.rect(sx, sy, 7, 12, lr[1]); Q.rect(sx, sy, 7, 1, lr[0]); Q.rect(sx, sy, 1, 12, lr[0]); Q.rect(sx + 6, sy + 1, 1, 11, lr[2]); Q.rect(sx, sy + 11, 7, 1, lr[2]); for(const dy of [2, 4]) Q.rect(sx + 2, sy + dy, 3, 1, lr[3]); Q.rect(sx + 5, sy + 6, 1, 2, GULD[1]); Q.px(sx + 5, sy + 7, GULD[2]); Q.rect(sx + 1, sy + 7, 2, 1, KRAM); } });
    if(t.n >= 2){ P.rect(x + 1, y - 25, 32, 1, t.f[1]); }
    // dusch: kaklad nisch, munstycke, vatten, draperi och brunn
    const dx = x + 34;
    del(P, (Q) => { Q.rect(dx, y - 27, 13, 32, GLAS[1]); for(let j = 0; j < 8; j++){ Q.rect(dx, y - 24 + j * 4, 13, 1, GLAS[0]); for(let i = 0; i < 3; i++) Q.rect(dx + 2 + i * 4 + (j % 2) * 2, y - 23 + j * 4, 1, 3, GLAS[0]); } Q.rect(dx + 11, y - 25, 2, 29, mix(GLAS[1], GLAS[2], 0.6)); });
    for(let i = 0; i < 6; i++) for(let c = 0; c < 3; c++) P.rect(dx + 5 + c * 2, y - 17 + i * 4 - c % 2 * 2, 1, 2, c === 1 ? KRAM : GLAS[2]);
    del(P, (Q) => { Q.rect(dx + 11, y - 23, 1, 14, STAL[2]); Q.rect(dx + 8, y - 23, 4, 1, STAL[1]); Q.rect(dx + 5, y - 21, 6, 2, STAL[1]); Q.rect(dx + 5, y - 21, 6, 1, STAL[0]); Q.rect(dx + 10, y - 9, 3, 2, STAL[1]); Q.px(dx + 12, y - 9, ROD[1]); });
    del(P, (Q) => { kloss(Q, dx - 1, y + 3, 15, 4, 3, [KRAM, VITT[1], VITT[2]]); Q.rect(dx + 6, y + 4, 3, 1, STAL[3]); });
    del(P, (Q) => { rorH(Q, dx - 1, y - 28, 15, 2, [STAL[0], STAL[2]]); for(let i = 0; i < 4; i++){ Q.rect(dx - 1 + i, y - 26, 1, 29, i % 2 ? ORANGE[2] : i ? ORANGE[1] : ORANGE[0]); Q.px(dx - 1 + i, y + 3 - (i % 2), ORANGE[3]); } });
    P.rect(dx + 1, y + 19, 12, 1, k[3]); del(P, (Q) => { matta(Q, dx, y + 12, 12, 7, TURK); Q.rect(dx + 2, y + 14, 8, 1, KRAM); Q.rect(dx + 2, y + 16, 8, 1, KRAM); }, 0.7);
    // bänk med handduk och väska
    P.rect(x + 5, y + 24, 25, 1, k[3]); P.rect(x + 6, y + 23, 25, 1, k[3]);
    del(P, (Q) => { for(const px of [6, 25]) ror(Q, x + px, y + 19, 2, 5, [STAL[1], STAL[2], STAL[3]]); kloss(Q, x + 4, y + 13, 25, 4, 2, TRA); Q.rect(x + 4, y + 15, 25, 1, TRA[1]); });
    del(P, (Q) => { Q.rect(x + 7, y + 11, 7, 6, KRAM); Q.rect(x + 7, y + 13, 7, 1, TURK[1]); Q.rect(x + 7, y + 14, 7, 1, VITT[2]); Q.rect(x + 7, y + 16, 7, 1, VITT[2]); Q.rect(x + 13, y + 11, 1, 6, VITT[1]); });
    del(P, (Q) => { rund(Q, x + 17, y + 9, 10, 7, ORANGE); Q.rect(x + 20, y + 7, 4, 1, SVART[1]); Q.px(x + 19, y + 8, SVART[1]); Q.px(x + 24, y + 8, SVART[1]); Q.rect(x + 19, y + 9, 1, 7, SVART[1]); Q.rect(x + 24, y + 9, 1, 7, SVART[1]); Q.rect(x + 21, y + 12, 2, 2, KRAM); });
  },
  bastu(P, x, y, w, h, t){
    const r = TRA, st = PAL.sten;
    sk(P, x + 2, y + 28, 32, 5);
    // stockstuga: runda stockar, knutar i hörnen, stenfot och mörkt spåntak
    del(P, (Q) => { for(let i = 0; i < 10; i++){ const ly = y - 19 + i * 5; Q.rect(x + 2, ly, 28, 5, r[1]); Q.rect(x + 2, ly, 28, 1, r[0]); Q.rect(x + 2, ly + 1, 28, 1, mix(r[1], r[0], 0.35)); Q.rect(x + 2, ly + 3, 28, 1, r[2]); Q.rect(x + 2, ly + 4, 28, 1, r[3]); Q.rect(x + 5 + (i * 9) % 18, ly + 2, 5, 1, r[2]); } });
    del(P, (Q) => { for(let i = 0; i < 9; i++) for(const kx of [x, x + 28]){ const ly = y - 19 + i * 5; rund(Q, kx, ly, 4, 5, r); Q.px(kx + 1, ly + 2, r[2]); Q.px(kx + 2, ly + 2, r[3]); } });
    del(P, (Q) => { Q.rect(x, y + 27, 32, 4, st[2]); for(let i = 0; i < 5; i++){ rund(Q, x + i * 7 - (i ? 1 : 0), y + 27, i === 4 ? 5 : 7, 4, [st[0], st[1], st[2], st[3]]); } });
    del(P, (Q) => { ror(Q, x + 8, y - 34, 5, 8, STAL); Q.rect(x + 7, y - 35, 7, 2, STAL[2]); Q.rect(x + 7, y - 35, 6, 1, STAL[0]); });   // skorstenen (ångan ritas av spelet ovanför)
    del(P, (Q) => { for(let j = 0; j < 3; j++) for(let i = 0; i < 7; i++){ const sx = x - 1 + i * 5 - (j % 2) * 2, sy = y - 27 + j * 3; for(let q = 0; q < 5; q++){ if(sx + q < x - 1 || sx + q > x + 32) continue; Q.px(sx + q, sy, q === 4 ? SVART[3] : ROST[2]); Q.px(sx + q, sy + 1, q === 4 ? SVART[3] : ROST[3]); Q.px(sx + q, sy + 2, SVART[3]); if(q < 2 && j === 0) Q.px(sx + q, sy, ROST[1]); } } Q.rect(x - 1, y - 28, 34, 1, ROST[1]); Q.rect(x - 1, y - 18, 34, 1, r[4]); });
    // dörr med varmt glas, där medlemmarna går in
    del(P, (Q) => { Q.rect(x + 10, y + 2, 12, 25, r[3]); Q.rect(x + 10, y + 2, 12, 1, r[1]); Q.rect(x + 10, y + 2, 1, 25, r[2]); Q.rect(x + 11, y + 4, 10, 23, 0xe4b070); for(let i = 0; i < 3; i++) Q.rect(x + 14 + i * 3, y + 4, 1, 23, 0xb47c46); Q.rect(x + 11, y + 4, 1, 23, 0xfad69c);
      Q.rect(x + 12, y + 6, 8, 11, r[4]); Q.rect(x + 13, y + 7, 6, 9, ORANGE[1]); Q.rect(x + 13, y + 7, 6, 6, GULD[1]); Q.rect(x + 13, y + 7, 6, 2, GULD[0]); Q.linje(x + 14, y + 13, x + 17, y + 8, KRAM); Q.rect(x + 19, y + 19, 1, 4, r[4]); Q.px(x + 19, y + 19, GULD[0]); });
    P.rect(x + 10, y + 27, 12, 1, st[0]);
    // skylten med ånga, litet fönster, hink med skopa
    del(P, (Q) => { rund(Q, x + 9, y - 14, 14, 11, r); Q.rect(x + 10, y - 13, 12, 9, PAPPER[0]); for(const ax of [13, 16, 19]){ Q.px(x + ax, y - 12, ROD[1]); Q.px(x + ax - 1, y - 11, ROD[1]); Q.px(x + ax, y - 10, ORANGE[2]); Q.px(x + ax - 1, y - 9, ORANGE[2]); } Q.rect(x + 11, y - 7, 10, 2, STAL[3]); Q.rect(x + 11, y - 7, 10, 1, STAL[1]); for(let i = 0; i < 3; i++) Q.rect(x + 12 + i * 3, y - 8, 2, 1, STAL[4]); });
    del(P, (Q) => { Q.rect(x + 23, y + 5, 6, 8, r[4]); Q.rect(x + 24, y + 6, 4, 6, GULD[1]); Q.rect(x + 24, y + 6, 4, 2, GULD[0]); Q.rect(x + 24, y + 10, 4, 2, ORANGE[1]); Q.rect(x + 24, y + 9, 4, 1, r[3]); Q.rect(x + 22, y + 13, 8, 1, r[0]); });
    del(P, (Q) => { Q.linje(x + 7, y + 19, x + 9, y + 13, r[1]); Q.linje(x + 8, y + 19, x + 10, y + 13, r[3]); rund(Q, x + 1, y + 20, 8, 9, [r[0], r[1], r[3]]); Q.rect(x + 2, y + 20, 6, 1, GLAS[2]); Q.rect(x + 1, y + 22, 8, 1, STAL[2]); Q.rect(x + 1, y + 26, 8, 1, STAL[3]); Q.rect(x + 4, y + 23, 1, 3, r[2]); });
    if(t.n >= 2){ P.rect(x - 1, y - 28, 34, 1, t.f[1]); P.rect(x - 1, y - 18, 34, 1, t.f[2]); }
  },
  // ---- mittspelet (s1): klätterväggen (gym 8), isbaden (gym 9) och boxningsringen (gym 10) ----
  // Klättrarna står på mattan med händerna uppe (pose pullup), så att de ser ut att hänga i greppen.
  klatter(P, x, y, w, h, t){
    const f = t.f, ply = [0xfaecb8, 0xeccc8c, 0xd4ae6c, 0xa88050];
    sk(P, x + 1, y + 12, 32, 5);
    // väggen i skivor med olika lutning: ljus upptill, mörkare längre ner
    del(P, (Q) => { Q.rect(x + 2, y - 36, 28, 45, ply[1]); Q.rect(x + 2, y - 36, 28, 15, mix(ply[1], ply[0], 0.6)); Q.rect(x + 2, y - 7, 28, 16, mix(ply[1], ply[2], 0.45)); for(const sy of [-22, -8]){ Q.rect(x + 2, y + sy, 28, 1, ply[3]); Q.rect(x + 2, y + sy + 1, 28, 1, ply[0]); } Q.rect(x + 16, y - 36, 1, 45, ply[2]);
      for(let j = 0; j < 7; j++) for(let i = 0; i < 4; i++) Q.px(x + 5 + i * 7, y - 33 + j * 6, ply[3]); });
    const GR = [ORANGE, TURK, GULD, LILA, GRON, ROD];
    const H = [[5, -33, 0], [11, -30, 1], [22, -34, 2], [26, -28, 3], [6, -25, 4], [14, -25, 5], [20, -20, 0], [25, -17, 1], [4, -16, 2], [11, -13, 3], [18, -13, 4], [24, -7, 5], [7, -5, 0], [14, -2, 1], [21, 1, 2], [4, 3, 5], [26, 3, 3]];
    for(const [hx, hy, c] of H) del(P, (Q) => { const r = GR[c]; Q.rect(x + hx, y + hy, 3, 2, r[1]); Q.rect(x + hx, y + hy, 2, 1, r[0]); Q.px(x + hx + 1, y + hy + 2, r[2]); Q.px(x + hx + 2, y + hy + 1, r[2]); if(c % 2) Q.px(x + hx + 3, y + hy, r[1]); }, 0.6);
    for(const px of [0, 30]) del(P, (Q) => ror(Q, x + px, y - 37, 3, 47, f)); del(P, (Q) => { rorH(Q, x, y - 40, 33, 4, f); rund(Q, x + 11, y - 41, 11, 6, SVART); Q.rect(x + 13, y - 38, 2, 1, KRAM); Q.linje(x + 14, y - 37, x + 16, y - 39, TURK[1]); Q.linje(x + 16, y - 39, x + 19, y - 37, TURK[1]); });
    del(P, (Q) => { for(let j = 0; j < 22; j++){ Q.px(x + 9, y - 36 + j, j % 3 ? ORANGE[1] : KRAM); Q.px(x + 10, y - 36 + j, j % 3 ? ORANGE[3] : ORANGE[1]); } Q.ram(x + 8, y - 14, 4, 4, STAL[1]); Q.px(x + 11, y - 11, STAL[3]); });
    del(P, (Q) => { kloss(Q, x + 1, y + 7, 31, 4, 5, [0x9cd4dc, 0x6cacc0, 0x4888a0, 0x2c607c]); Q.rect(x + 16, y + 7, 1, 9, 0x4888a0); Q.rect(x + 17, y + 7, 1, 4, 0xc4ecec); for(const dx of [3, 19]) Q.rect(x + dx + 4, y + 13, 5, 1, 0x4888a0); });
    rost(P, t, [[x + 1, y - 20], [x + 31, y - 5], [x + 6, y - 38]]); glans(P, t, [[x, y - 36], [x, y - 35], [x, y - 34], [x + 30, y - 36], [x + 4, y - 40], [x + 5, y - 40]]);
  },
  // fr = vilka kar som har en badare (bit 0 vänster, bit 1 höger): då syns huvud och axlar i vattnet med en badmössa.
  isbad(P, x, y, w, h, t, _, fr = 0){
    const r = TRA, f = t.f, hud = HUD_BAD, v = [0xeafcff, 0xb0e8f4, 0x74c8e4, 0x4498cc];
    sk(P, x + 1, y + 12, 32, 5);
    // skylten med snöflingan på en pinne mellan karen
    del(P, (Q) => ror(Q, x + 15, y - 14, 2, 20, [r[0], r[2]])); del(P, (Q) => { rund(Q, x + 10, y - 25, 12, 12, [KRAM, VITT[0], VITT[2], VITT[3]]); const cx = x + 16, cy = y - 19; for(let k = -4; k <= 4; k++){ Q.px(cx, cy + k, v[3]); if(Math.abs(k) < 4) Q.px(cx + k, cy + Math.round(k * 0.5), v[2]), Q.px(cx + k, cy - Math.round(k * 0.5), v[2]); } for(const s of [-1, 1]){ Q.px(cx - 1, cy + s * 3, v[3]); Q.px(cx + 1, cy + s * 3, v[3]); } Q.px(cx, cy, KRAM); });
    for(const [i, bx] of [[0, x + 1], [1, x + 17]]){
      // karet: rund kant, vatten med isbitar, staver och två band i nivåns färg
      del(P, (Q) => { for(let j = 0; j < 13; j++){ const a = j > 9 ? 1 : 0; for(let q = a; q < 14 - a; q++){ const s = q % 3 === 2 ? 1 : 0; Q.px(bx + q, y + j, q < 2 ? r[0] : q > 11 ? r[3] : q > 8 ? (s ? r[3] : r[2]) : s ? r[2] : r[1]); } }
        for(const by of [2, 8]){ Q.rect(bx, y + by, 14, 2, f[1]); Q.rect(bx, y + by, 4, 1, f[0]); Q.rect(bx + 10, y + by, 4, 2, f[2]); Q.rect(bx, y + by + 1, 14, 1, f[2]); } Q.rect(bx + 1, y + 12, 12, 1, r[4]); });
      del(P, (Q) => { Q.rect(bx + 1, y - 5, 12, 6, r[0]); Q.rect(bx, y - 4, 14, 4, r[0]); Q.rect(bx + 2, y - 4, 10, 4, v[2]); Q.rect(bx + 1, y - 3, 12, 2, v[2]); Q.rect(bx + 2, y - 4, 10, 1, v[3]); Q.rect(bx + 1, y, 12, 1, r[1]); Q.rect(bx + 2, y - 1, 10, 1, v[1]);
        for(const [ix, iy] of [[2, -3], [9, -2], [6, -4]]){ Q.rect(bx + ix, y + iy, 3, 2, v[0]); Q.rect(bx + ix, y + iy + 1, 3, 1, v[1]); Q.px(bx + ix, y + iy, 0xffffff); } });
      if(fr & (1 << i)) del(P, (Q) => {   // badaren: axlar i vattnet, huvud och badmössa
        const m = i ? ROD : TURK; Q.rect(bx + 2, y - 5, 10, 3, hud[1]); Q.rect(bx + 2, y - 5, 10, 1, hud[0]); Q.px(bx + 11, y - 4, hud[2]);
        Q.rect(bx + 3, y - 13, 8, 8, hud[1]); Q.rect(bx + 3, y - 13, 1, 8, hud[0]); Q.rect(bx + 10, y - 12, 1, 7, hud[2]); Q.rect(bx + 3, y - 15, 8, 5, m[1]); Q.rect(bx + 4, y - 16, 6, 1, m[0]); Q.rect(bx + 3, y - 15, 1, 5, m[0]); Q.rect(bx + 10, y - 15, 1, 5, m[2]); Q.rect(bx + 3, y - 11, 8, 1, m[2]);
        Q.rect(bx + 5, y - 9, 1, 2, SVART[3]); Q.rect(bx + 8, y - 9, 1, 2, SVART[3]); Q.rect(bx + 6, y - 6, 2, 1, hud[2]); Q.px(bx + 1, y - 3, KRAM); Q.px(bx + 12, y - 3, KRAM); });
    }
    glans(P, t, [[x + 1, y + 2], [x + 2, y + 2], [x + 17, y + 2], [x + 18, y + 2]]);
  },
  // Repen fram ligger lågt, under boxarnas fötter, så att de inte skär genom figurerna.
  boxring(P, x, y, w, h, t){
    const f = t.f, duk = [0xfcf4e0, 0xecdcbc, 0xd0bc98, 0xac9470];
    sk(P, x + 1, y + 44, 48, 5);
    // plattformen: duken uppifrån och kjolen framtill i nivåns färg
    del(P, (Q) => { Q.rect(x + 1, y + 1, 46, 38, duk[1]); Q.rect(x + 1, y + 1, 46, 1, duk[2]); Q.rect(x + 1, y + 1, 2, 38, duk[0]); Q.rect(x + 45, y + 1, 2, 38, duk[2]); Q.rect(x + 1, y + 37, 46, 2, duk[2]); Q.rect(x + 4, y + 4, 40, 1, TURK[1]); Q.rect(x + 4, y + 35, 40, 1, TURK[1]); Q.rect(x + 4, y + 4, 1, 32, TURK[1]); Q.rect(x + 43, y + 4, 1, 32, TURK[2]);
      for(let k = 0; k < 7; k++) Q.rect(x + 7 + k * 5, y + 8 + (k * 11) % 23, 3, 1, duk[2]);
      Q.ellips(x + 24, y + 18, 9, 6, f[1]); Q.ellips(x + 24, y + 18, 8, 5, duk[0]); Q.rect(x + 20, y + 17, 8, 2, f[2]); for(const [dx, hh] of [[18, 4], [19, 6], [28, 6], [29, 4]]) Q.rect(x + dx, y + 18 - (hh >> 1), 1, hh, f[2]);
      Q.rect(x + 1, y + 39, 46, 7, f[1]); Q.rect(x + 1, y + 39, 46, 1, f[0]); Q.rect(x + 1, y + 44, 46, 2, f[2]); for(let k = 1; k < 7; k++){ Q.rect(x + k * 7, y + 40, 1, 5, f[2]); Q.rect(x + k * 7 + 1, y + 40, 1, 4, f[0]); } });
    const REP = [ROD, [KRAM, VITT[1], VITT[3]], BLA];
    // repen bak och på sidorna, sedan hörnstolparna bak
    del(P, (Q) => { REP.forEach((c, i) => { Q.rect(x + 3, y - 10 + i * 3, 42, 1, c[0]); Q.rect(x + 3, y - 9 + i * 3, 42, 1, c[2]); }); });
    del(P, (Q) => REP.forEach((c, i) => { Q.rect(x + 1 + i, y - 8, 1, 36, c[i === 1 ? 0 : 1]); Q.rect(x + 46 - i, y - 8, 1, 36, c[i === 1 ? 1 : 2]); }));
    const horn = (px, py, hh, c) => del(P, (Q) => { ror(Q, x + px, y + py, 4, hh, STAL); rund(Q, x + px, y + py + 2, 4, hh - 5, c); Q.rect(x + px, y + py - 1, 4, 2, GULD[1]); Q.px(x + px, y + py - 1, GULD[0]); Q.rect(x + px + 1, y + py + 4, 1, 3, KRAM); });
    horn(0, -14, 18, ROD); horn(44, -14, 18, BLA);
    del(P, (Q) => REP.forEach((c, i) => { Q.rect(x + 3, y + 29 + i * 3, 42, 1, c[0]); Q.rect(x + 3, y + 30 + i * 3, 42, 1, c[2]); }));
    horn(0, 25, 17, BLA); horn(44, 25, 17, ROD);
    del(P, (Q) => { kloss(Q, x + 35, y + 40, 8, 2, 2, STAL); kloss(Q, x + 35, y + 43, 8, 2, 3, STAL); });
    rost(P, t, [[x + 10, y + 41], [x + 23, y + 43], [x + 32, y + 40]]); glans(P, t, [[x + 6, y + 39], [x + 7, y + 39], [x + 8, y + 39]]);
  },
  vaxt(P, x, y, w, h){ sk(P, x + 3, y + 10, 12, 4); vaxt(P, x + 8, y + 12, true); },
  staty(P, x, y, w, h){
    const s = PAL.sten; sk(P, x + 2, y + 10, 15, 4);
    del(P, (Q) => { kloss(Q, x, y + 9, 16, 2, 3, s); kloss(Q, x + 2, y + 1, 12, 3, 6, s); Q.rect(x + 2, y + 8, 12, 1, s[2]); rund(Q, x + 4, y + 5, 8, 3, GULD); });
    // guldhanteln på högkant
    del(P, (Q) => { Q.rect(x + 6, y - 16, 4, 14, GULD[1]); Q.rect(x + 7, y - 16, 1, 14, GULD[0]); Q.rect(x + 9, y - 16, 1, 14, GULD[2]); for(let i = 0; i < 4; i++) Q.rect(x + 6, y - 14 + i * 3, 4, 1, GULD[2]); });
    for(const hy of [y - 24, y - 6]) del(P, (Q) => { rund(Q, x + 1, hy + 3, 14, 4, GULD); rund(Q, x + 3, hy, 10, 9, GULD); Q.rect(x + 5, hy + 2, 2, 3, KRAM); Q.rect(x + 5, hy + 5, 1, 2, GULD[0]); Q.rect(x + 10, hy + 2, 2, 5, GULD[2]); Q.rect(x + 4, hy + 8, 8, 1, GULD[3]); });
    for(const [gx, gy] of [[14, -26], [0, -12]]){ P.px(x + gx, y + gy, KRAM); for(const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.px(x + gx + a, y + gy + b, GULD[0]); }
  },
  vatten(P, x, y, w, h){
    sk(P, x + 4, y + 10, 11, 4);
    del(P, (Q) => { rund(Q, x + 3, y - 4, 10, 17, [KRAM, VITT[1], VITT[2], VITT[3]]); Q.rect(x + 3, y + 11, 10, 2, STAL[3]); Q.rect(x + 5, y - 1, 6, 5, STAL[4]); Q.rect(x + 5, y - 1, 6, 1, SVART[3]); Q.rect(x + 6, y, 1, 2, BLA[1]); Q.rect(x + 9, y, 1, 2, ROD[1]); Q.rect(x + 5, y + 3, 6, 1, STAL[1]); Q.rect(x + 7, y + 7, 2, 2, TURK[1]); });
    del(P, (Q) => { Q.rect(x + 5, y - 7, 6, 3, BLA[2]); Q.rect(x + 5, y - 7, 6, 1, BLA[1]); });
    del(P, (Q) => { rund(Q, x + 3, y - 18, 10, 11, [GLAS[1], GLAS[2], GLAS[3], GLAS[3]]); Q.rect(x + 5, y - 20, 6, 2, GLAS[2]); Q.rect(x + 5, y - 20, 6, 1, GLAS[0]); Q.rect(x + 4, y - 16, 8, 1, GLAS[0]); Q.rect(x + 5, y - 14, 1, 5, GLAS[0]); Q.rect(x + 6, y - 14, 1, 2, KRAM); Q.rect(x + 4, y - 11, 8, 1, GLAS[3]); Q.px(x + 9, y - 13, GLAS[0]); Q.px(x + 8, y - 10, GLAS[0]); });
    del(P, (Q) => { Q.rect(x + 13, y + 2, 2, 7, KRAM); Q.rect(x + 14, y + 2, 1, 7, VITT[2]); for(let i = 0; i < 3; i++) Q.px(x + 13, y + 3 + i * 2, VITT[2]); });
  },
  hogtalare(P, x, y, w, h){
    sk(P, x + 3, y + 10, 13, 4);
    del(P, (Q) => { rund(Q, x + 2, y - 18, 12, 30, SVART); Q.rect(x + 3, y + 11, 3, 2, SVART[3]); Q.rect(x + 10, y + 11, 3, 2, SVART[3]); });
    del(P, (Q) => { skiva(Q, x + 8, y - 12, 3, [SVART[3], SVART[2], SVART[2], SVART[0]]); Q.rect(x + 7, y - 13, 2, 2, ORANGE[1]); Q.px(x + 7, y - 13, ORANGE[0]); }, 0.6);
    del(P, (Q) => { skiva(Q, x + 8, y + 2, 5, [SVART[3], SVART[2], SVART[2], SVART[0]]); skiva(Q, x + 8, y + 2, 3, ORANGE); Q.rect(x + 7, y + 1, 2, 2, SVART[2]); Q.px(x + 7, y + 1, SVART[0]); }, 0.6);
    P.px(x + 4, y - 16, 0x98cc5c); P.rect(x + 5, y - 6, 6, 1, SVART[0]); P.rect(x + 5, y - 5, 4, 1, TURK[1]);
    for(const [nx, ny, c] of [[14, -24, TURK], [1, -26, LILA]]){ P.rect(x + nx, y + ny, 1, 5, c[1]); P.rect(x + nx, y + ny, 2, 1, c[1]); P.rect(x + nx - 1, y + ny + 4, 2, 2, c[1]); P.px(x + nx - 1, y + ny + 4, c[0]); }
  },
  spegel(P, x, y, w, h){
    sk(P, x + 2, y + 10, 15, 4);
    for(const px of [0, 11]) del(P, (Q) => rund(Q, x + px, y + 9, 5, 4, TRA));
    del(P, (Q) => { rund(Q, x + 1, y - 27, 14, 39, TRA); Q.rect(x + 3, y - 25, 10, 35, TRA[3]); Q.rect(x + 4, y - 24, 8, 33, GLAS[1]); Q.rect(x + 4, y - 24, 8, 1, KRAM); Q.rect(x + 4, y + 1, 8, 8, mix(GLAS[1], TRA[1], 0.35)); Q.rect(x + 4, y + 1, 8, 1, mix(GLAS[2], TRA[2], 0.4)); Q.rect(x + 11, y - 23, 1, 32, GLAS[2]);
      for(const [a, b, l] of [[4, -6, 7], [4, -5, 7], [5, -1, 6]]) for(let k = 0; k < l; k++){ Q.px(x + a + k, y + b - k * 2, KRAM); Q.px(x + a + k, y + b - 1 - k * 2, KRAM); } });
    del(P, (Q) => { rund(Q, x + 5, y - 30, 6, 4, GULD); });
  },
};
