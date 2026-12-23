// Grunden för all grafik: palett, cache och de små ritverktygen.
// 1 bildpunkt = 2×2 CSS-pixlar, en ruta = 16 bildpunkter, ljus uppifrån vänster, sel-out-kontur (ARK.Pix.kontur),
// varma toner och markskugga. Varje motiv ritas en gång i en ARK.Pix och cachas som canvas i bildpunkter;
// spel.js ritar dem ×2 utan utjämning.
const A = window.ARK;
export const PAL = A.PAL, Pix = A.Pix, mix = A.mix, mul = A.mul, hash = A.hash;
export const T = 16;            // bildpunkter per ruta
export const S = 2;             // CSS-pixlar per bildpunkt
const CACHE = new Map();
export function cache(key, fn){ let v = CACHE.get(key); if(!v){ v = fn(); CACHE.set(key, v); if(CACHE.size > 1400){ const k0 = CACHE.keys().next().value; CACHE.delete(k0); } } return v; }

// ramper (ljus → mörk). Ljuset drar åt gult och skuggan åt plommon, så att materialen får djup utan gradienter.
export const KRAM = 0xfff8ec, SKUGGA = 0x1e1a14, KONTUR = 0x2a1c1e;
export const GUMMI = [0x84706e, 0x685858, 0x544648, 0x40343a, 0x30262e];
export const BETONG = [0xd2c8b4, 0xbcb09c, 0xa49886, 0x887c70, 0x6a605a];
export const TEGEL = [0xe48c68, 0xc86a4c, 0xa8503e, 0x823a34, 0x5c282a];
export const FOG = 0xd8bc98;
export const STAL = [0xfaf6ee, 0xd4d0cc, 0xa4a0a4, 0x747078, 0x4c4854];
export const SVART = [0x7c6e78, 0x54485a, 0x3a303e, 0x281e2a];
export const TURK = [0xb4f4e4, 0x62d0be, 0x3fa7a0, 0x2a7a80, 0x1e545e];
export const ORANGE = [0xffc494, 0xf8925c, 0xe8643c, 0xb4442e, 0x7e2c2a];
export const GULD = [0xfff4b0, 0xf8d450, 0xdca434, 0xa86c24, 0x744420];
export const ROST = [0xdca878, 0xb87c4c, 0x905a36, 0x643e26, 0x48291e];
export const TRA = [0xf0c484, 0xd29856, 0xac7040, 0x80502e, 0x583420];
export const GRON = PAL.gras, VITT = [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a48c, 0x8e7a6c];
export const GLAS = [0xf0fcf8, 0xb4ecf0, 0x74c8e4, 0x4498cc, 0x2c6ca0];
export const LERA = [0xf4a878, 0xdc7e50, 0xb85a38, 0x883e2c];
export const LILA = PAL.lila, ROD = PAL.rod, BLA = PAL.bla, PAPPER = PAL.papper;
export const ROSA = [0xffd0dc, 0xf894b4, 0xd0608a, 0x943c66];
export const MATTA = [0x7c6a6e, 0x625458, 0x504448, 0x3e3238, 0x2e242c];   // gummimattorna under maskinerna
export const LEVF = [ROST, ORANGE, GULD];                         // nivåfärg: 1 sliten, 2 standard, 3 guld
export const PALETT = { GUMMI, BETONG, TEGEL, STAL, SVART, TURK, ORANGE, ROST };

// ---------- ritverktyg ----------
export const canv = (P) => P.canvas();
export const sudd = (P, x, y) => { if(x >= 0 && y >= 0 && x < P.w && y < P.h) P.d[y * P.w + x] = -1; };
// en del med egen mjuk kontur mot det som redan är ritat: fn ritar i ett eget lager. Så skiljs delarna åt utan svarta streck.
export function del(P, fn, styrka = 0.5){
  const Q = Pix(P.w, P.h); fn(Q);
  for(let y = 0; y < P.h; y++) for(let x = 0; x < P.w; x++){ const c = Q.get(x, y); if(c >= 0){ P.px(x, y, c); continue; }
    if(P.get(x, y) < 0) continue;
    for(const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]){ const n = Q.get(x + dx, y + dy); if(n >= 0){ P.px(x, y, mix(mul(n, styrka), KONTUR, 0.35)); break; } } }
}
export function box(P, x, y, w, h, r){                    // platt yta: ljus över-/vänsterkant, skugga under/höger
  P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]);
  P.rect(x + 1, y + h - 1, w - 1, 1, r[2]); P.rect(x + w - 1, y + 1, 1, h - 1, r[2]);
}
export function rund(P, x, y, w, h, r){                   // box med avfasade hörn och en glimt
  P.rect(x + 1, y, w - 2, h, r[1]); P.rect(x, y + 1, w, h - 2, r[1]);
  P.rect(x + 1, y, w - 2, 1, r[0]); P.rect(x, y + 1, 1, h - 2, r[0]); P.rect(x + 1, y + h - 1, w - 2, 1, r[2]); P.rect(x + w - 1, y + 1, 1, h - 2, r[2]);
  if(r[3] && w > 5 && h > 4) P.rect(x + 2, y + h - 1, w - 3, 1, r[3]);
}
export function kloss(P, x, y, w, top, front, r){         // låda sedd snett uppifrån: ovansida + framsida
  P.rect(x, y, w, top, r[0]); P.rect(x, y, w, 1, mix(r[0], KRAM, 0.5)); P.rect(x + w - 1, y + 1, 1, top - 1, mix(r[0], r[1], 0.6));
  P.rect(x, y + top, w, front, r[1]); P.rect(x, y + top, w, 1, mix(r[1], r[2], 0.5)); P.rect(x, y + top, 1, front, mix(r[1], r[0], 0.5)); P.rect(x + w - 1, y + top, 1, front, r[2]); P.rect(x, y + top + front - 1, w, 1, r[2]);
}
// rör: ljusstråk en bit in från vänster och mörk högerkant
export function ror(P, x, y, w, h, r){
  P.rect(x, y, w, h, r[1]);
  if(w <= 2){ P.rect(x, y, 1, h, r[0]); if(w === 2) P.rect(x + 1, y, 1, h, r[2]); return; }
  P.rect(x, y, 1, h, w > 3 ? r[1] : r[0]); if(w > 3) P.rect(x + 1, y, 1, h, r[0]); P.rect(x + w - 1, y, 1, h, r[3] ?? r[2]); if(w > 3) P.rect(x + w - 2, y, 1, h, r[2]);
}
export function rorH(P, x, y, w, h, r){                   // liggande rör: ljust överst, mörkt under
  P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); if(h > 1) P.rect(x, y + h - 1, w, 1, h > 2 ? r[3] ?? r[2] : r[2]); if(h > 3) P.rect(x, y + h - 2, w, 1, r[2]);
}
export const stolpe = ror, balk = rorH;
export function skiva(P, cx, cy, rad, r){                 // rund skiva med ljus uppe till vänster och mörk kant nere till höger
  for(let y = -rad; y <= rad; y++) for(let x = -rad; x <= rad; x++){ const d = x * x + y * y, R = rad * rad + rad * 0.5; if(d > R) continue;
    const kant = (x + 1) * (x + 1) + y * y > R || (y + 1) * (y + 1) + x * x > R, ljus = (x - 1) * (x - 1) + y * y > R || (y - 1) * (y - 1) + x * x > R;
    P.px(cx + x, cy + y, kant ? r[3] ?? r[2] : ljus ? r[0] : x + y > rad * 0.6 ? r[2] : r[1]); }
}
export function viktskiva(P, cx, cy, rad, r){             // viktskiva: ring i färg, mörkt spår och stålnav
  skiva(P, cx, cy, rad, r); if(rad >= 4){ P.ellips(cx, cy, rad - 2, rad - 2, r[3] ?? r[2]); P.ellips(cx, cy, rad - 3, rad - 3, r[1]); }
  P.px(cx, cy, STAL[0]); if(rad >= 4) P.px(cx + 1, cy + 1, STAL[3]);
}
export function matta(P, x, y, w, h, r){                  // liggande matta med avfasade hörn och en söm innanför kanten
  P.rect(x + 1, y, w - 2, h, r[1]); P.rect(x, y + 1, w, h - 2, r[1]);
  P.rect(x + 1, y, w - 2, 1, r[0]); P.rect(x, y + 1, 1, h - 2, r[0]); P.rect(x + 1, y + h - 1, w - 2, 1, r[3] ?? r[2]); P.rect(x + w - 1, y + 1, 1, h - 2, r[2]);
}
export function golvmatta(P, x, y, w, h, kant){           // gummimattan under en maskin: korn, ljus kant och en smal färgrand
  matta(P, x, y, w, h, MATTA); P.rect(x + 1, y + h - 2, w - 2, 1, MATTA[2]);
  for(let j = 2; j < h - 3; j++) for(let i = 2; i < w - 2; i++){ const k = hash(i, j, w); if(k < 0.05) P.px(x + i, y + j, MATTA[0]); else if(k > 0.93) P.px(x + i, y + j, MATTA[2]); }
  if(kant){ P.rect(x + 2, y + h - 4, w - 4, 1, kant[2]); }
}
export function dyna(P, x, y, w, h, r){                   // stoppad dyna: rundade hörn, glans uppe till vänster och en söm
  P.rect(x + 1, y, w - 2, h, r[1]); P.rect(x, y + 1, w, h - 2, r[1]);
  P.rect(x + 1, y, w - 2, 1, r[0]); P.rect(x, y + 1, 1, h - 2, r[0]); P.rect(x + w - 1, y + 1, 1, h - 2, r[2]); P.rect(x + 1, y + h - 1, w - 2, 1, r[3] ?? r[2]); if(w > 5) P.rect(x + w - 2, y + 1, 1, h - 2, mix(r[1], r[2], 0.6));
  if(w > 6 && h > 5) P.rect(x + 2, y + 2, 1, Math.min(4, h - 4), mix(r[0], KRAM, 0.3));
}
export function skarm(P, x, y, w, h, r){                  // bildskärm: mörk ram, lysande ruta med reflex
  rund(P, x, y, w, h, SVART); P.rect(x + 1, y + 1, w - 2, h - 2, r[2]); P.rect(x + 1, y + 1, w - 2, 1, r[1]); P.px(x + 1, y + 1, r[0]);
}
export function poly(P, pts, fn){                         // fylld polygon, fn(x, y) → färg
  let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for(const [x, y] of pts){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){ let inne = false;
    for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if(((yi > y + 0.01) !== (yj > y + 0.01)) && (x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi)) inne = !inne; }
    if(inne) P.px(x, y, fn(x, y)); }
}
// bild ur tecken: rader av strängar, färg per tecken, '.' = tomt. För ikoner och små motiv som ska sitta exakt.
export function karta(P, x, y, rader, f){ rader.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const c = f[r[i]]; if(c != null) P.px(x + i, y + j, c); } }); }
// markskuggan läggs EFTER konturen och bara där inget är ritat, så att den hamnar under saken och inte smutsar den
export const sk = (P, x, y, w, h) => { (P.sk = P.sk || []).push([Math.round(x), Math.round(y), Math.round(w), Math.round(h)]); };
export function laggSkugga(P){
  for(const [x, y, w, h] of P.sk || []) for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){
    const kant = (i === 0 || i === w - 1) && (j === 0 || j === h - 1) || (h > 3 && w > 5 && ((i < 2 || i > w - 3) && (j === 0 || j === h - 1) || (i === 0 || i === w - 1) && (j < 2 || j > h - 3)));
    if(!kant && P.get(x + i, y + j) < 0) P.px(x + i, y + j, SKUGGA, 0.28); }
}
export function vikt(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, 1, h, r[0]); P.rect(x, y, w, 1, r[0]); P.rect(x + w - 1, y + 1, 1, h - 1, r[2]); P.rect(x, y + h - 1, w, 1, r[3] ?? r[2]); }
// krukväxt, krukans botten i by. Bladen är egna blad (inte en klump): mörka bak, ljusa fram uppe till vänster.
export function vaxt(P, cx, by, stor){
  const g = GRON, kh = stor ? 8 : 5, kw = stor ? 10 : 7, kx = cx - (kw >> 1), ty = by - kh;
  const blad = (x0, y0, x1, y1, c, l) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for(let i = 0; i <= n; i++){ const t = i / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * (stor ? 3 : 1.5)); const b = t > 0.25 && t < 0.85 ? 1 : 0; P.px(x, y, c); if(b){ P.px(x, y + 1, mix(c, g[4], 0.45)); if(stor || l) P.px(x, y - 1, l || c); } } };
  if(stor){
    for(const [x, y] of [[7, -9], [-7, -8], [5, -15], [-5, -15]]) blad(cx, ty, cx + x, ty + y, g[3]);
    for(const [x, y] of [[8, -5], [-8, -4], [1, -19], [4, -11]]) blad(cx, ty, cx + x, ty + y, g[2], g[1]);
    for(const [x, y] of [[-6, -11], [-3, -17], [-5, -6]]) blad(cx, ty, cx + x, ty + y, g[1], g[0]);
  } else {
    for(const [x, y] of [[4, -5], [-4, -5], [2, -9]]) blad(cx, ty, cx + x, ty + y, g[3]);
    for(const [x, y] of [[5, -2], [1, -8], [-5, -3]]) blad(cx, ty, cx + x, ty + y, g[2], g[1]);
    for(const [x, y] of [[-3, -7], [-2, -4]]) blad(cx, ty, cx + x, ty + y, g[1], g[0]);
  }
  del(P, (Q) => { for(let j = 0; j < kh; j++){ const i = j > kh / 2 ? 1 : 0; Q.rect(kx + i, ty + 1 + j, kw - i * 2, 1, LERA[1]); Q.px(kx + i, ty + 1 + j, LERA[0]); Q.rect(kx + kw - i - 2, ty + 1 + j, 2, 1, LERA[2]); }
    Q.rect(kx - 1, ty, kw + 2, 2, LERA[1]); Q.rect(kx - 1, ty, kw + 1, 1, LERA[0]); Q.px(kx + kw, ty + 1, LERA[3]); Q.rect(kx + 1, ty + 2, kw - 2, 1, LERA[3]); Q.rect(kx + 1, by, kw - 2, 1, LERA[3]); }, 0.6);
}
