import { PAL, Pix, mix, mul, hash, T, cache, KRAM, SKUGGA, KONTUR, GUMMI, BETONG, TEGEL, FOG, STAL, SVART, TURK, ORANGE, GULD, ROST, TRA, GRON, VITT, GLAS, LERA, LILA, ROD, BLA, PAPPER, ROSA, MATTA, LEVF, canv, sudd, del, box, rund, kloss, ror, rorH, stolpe, balk, skiva, viktskiva, matta, golvmatta, dyna, skarm, poly, karta, sk, laggSkugga, vikt, vaxt } from './bas.js';
// ---------- figurerna (gymbesökare och personal) ----------
// Egen figur för gymmet i Drömgårdens proportioner: ca 28 bildpunkter hög, stort huvud, ögon med glimt och rosa kind.
// Tre kroppssteg (0 nybörjare, 1 i form, 2 stark): bredare axlar, tjockare armar och markerade bröst- och magmuskler –
// aldrig smalare. Ritas i en buffert 32×40 med fotpunkten i (16, 37).
// Figuren byggs av materialytor (ramp + kroppsdel). Ljus och skugga läggs på efteråt: ljus kant uppe till vänster,
// skugga nere till höger och där en annan kroppsdel tar vid. Sist sel-out-kontur och markskugga.
export const FW = 32, FH = 40, FAX = 16, FAY = 37;
export const HUD = PAL.hud;
export const HAR = [[0xffe9a0, 0xf2c860, 0xc89438], [0xb88458, 0x8a5a34, 0x5e3a20], [0x6a6478, 0x46405a, 0x2c2840], [0xffb85c, 0xe8822e, 0xb4541e], [0xff9a8c, 0xe85a5c, 0xb0303e], [0xf2f0ec, 0xcfccd4, 0xa09cac], [0x8a5a34, 0x5e3a20, 0x3a2212]];
const TROJA = [TURK, ORANGE, PAL.lila, PAL.bla, PAL.rod, PAL.gul, VITT, [0x8ed8a0, 0x52ac70, 0x347e52], [0xf0a0c0, 0xd86894, 0xa8446e], SVART];
const BYXA = [SVART, PAL.bla, [0xa8b4c8, 0x74829c, 0x4e5a74], [0xb88458, 0x8a5a34, 0x5e3a20], PAL.lila, [0x5cc8b8, 0x3fa7a0, 0x2a7a78]];
const R3 = (r) => [mix(r[0], r[1], 0.35), r[1], mix(r[1], r[2], 0.75), mix(r[2], 0x3a1c34, 0.32), r[0]];   // ljus, bas, skugga, djup, glans
export const OGA = 0x2a1a26;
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
    platt(x, y, c, p){ let r = PL.get(c); if(!r){ r = F.ramp([c, c, c, c, c]); PL.set(c, r); } F.px(x, y, r, p); const i = ix(x, y); if(i >= 0) fx[i] = c; },
    till(P, spegla){
      const at = (x, y) => x < 0 || y < 0 || x >= FW || y >= FH ? -1 : y * FW + (spegla ? FW - 1 - x : x);
      for(let y = 0; y < FH; y++) for(let x = 0; x < FW; x++){ const i = at(x, y), r = rp[i]; if(!r) continue;
        if(fx[i] >= 0){ P.px(x, y, fx[i]); continue; }
        const e = (j) => j < 0 || !rp[j], dp = (j) => j >= 0 && rp[j] > 0 && pt[j] !== pt[i];
        const L = at(x - 1, y), U = at(x, y - 1), R = at(x + 1, y), D = at(x, y + 1), R2 = at(x + 2, y), DD = at(x, y + 2);
        // djup: strax under eller intill en del som ligger ovanpå (hakan mot tröjan, armen mot bålen). skugga: höger- och
        // underkanten. ljus: över- och vänsterkanten. Rundningen får ett steg till på breda delar.
        const over = dp(U) && pt[U] > pt[i], t = over && pt[i] < 13 ? 3 : e(D) && e(R) ? 3 : e(R) || e(D) || dp(R) && pt[R] > pt[i] || dp(D) && pt[D] > pt[i] && pt[i] !== 6 ? 2 : e(L) || e(U) || dp(L) && pt[L] < pt[i] || dp(U) ? 0 : pt[i] === 4 && (e(R2) || dp(R2)) ? 2 : (pt[i] === 6 || pt[i] === 7) && (e(R2) || e(DD)) ? 2 : 1;
        P.px(x, y, RL[r][t]); }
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
  const far = (r) => [r[1], r[2], r[3], mix(r[3], 0x2a1c1e, 0.3), r[0]];
  const s3 = R3(hud), t3 = R3(tr), b3 = R3(by), a3 = R3(arm || tr), k3 = R3(sko);
  K.rs = F.ramp(s3); K.rsF = F.ramp(far(s3)); K.rt = F.ramp(t3); K.ra = F.ramp(a3); K.raF = F.ramp(far(a3)); K.rb = F.ramp(b3); K.rbF = F.ramp(far(b3));
  K.rsk = F.ramp(k3); K.rskF = F.ramp(far(k3)); K.har = har; K.rh = F.ramp(K.frisyr === 3 ? [mix(har[1], hud[1], 0.3), mix(har[2], hud[1], 0.25), har[2], mix(har[2], 0x2a1c1e, 0.3), har[1]] : R3(har));
  K.rst = F.ramp([STAL[0], STAL[1], STAL[2], STAL[3], STAL[0]]); K.rsv = F.ramp([SVART[0], SVART[1], SVART[2], SVART[3], 0xa498a4]); K.rtu = F.ramp(R3(TURK)); K.ror = F.ramp(R3(ORANGE)); K.rvi = F.ramp([KRAM, VITT[1], VITT[2], VITT[3], KRAM]);
  K.rlu = F.ramp([VITT[0], VITT[1], VITT[2], VITT[3], KRAM]); K.rro = F.ramp(R3(PAL.rod)); K.rtr = F.ramp([TRA[0], TRA[1], TRA[2], TRA[3], TRA[0]]); K.rgu = F.ramp(R3(GULD));
  if(K.keps) K.rk = F.ramp(R3(K.keps)); if(K.band){ K.rbd = F.ramp(R3(K.band)); K.rbdf = K.band; } else if(K.frisyr === 4 && !K.keps){ K.rbd = F.ramp(R3(tr)); K.rbdf = tr; }
  if(K.handske) K.rhs = F.ramp(R3(K.handske)); if(K.mitt) K.rm = F.ramp(R3(K.mitt)); if(K.rand) K.rrd = F.ramp(R3(K.rand)); if(K.brost) K.rbr = F.ramp(R3(K.brost)); if(K.strumpa) K.rsp = F.ramp(R3(K.strumpa));
  K.sula = sko === VITT ? [ORANGE[1], ORANGE[2]] : [KRAM, VITT[2]];
  K.hud = hud; K.kind = mix(hud[1], 0xf08070, 0.55); K.mun = mix(hud[2], 0x8c2636, 0.55);
  return K;
}
// huvudet: 12 brett och 10 högt. cx = mitten (spänner cx-6..cx+5), ty = pannans översta rad (håret går en rad högre).
// vy 0 fram, 1 bak, 3 profil åt höger. Håret ritas som egna delar med en glansbåge, ansiktet med ögon i 2×3 med glimt.
const SKALLE = [[-4, 3], [-5, 4], [-6, 5], [-6, 5], [-6, 5], [-6, 5], [-6, 5], [-6, 5], [-5, 4], [-4, 3]];
function huvud(F, cx, ty, vy, K, Q){
  const s = K.rs, hr = K.rh, HP = 6, HH = 7, fr = K.frisyr, lang = fr === 5, bob = K.flicka && (fr === 0 || fr === 4);
  SKALLE.forEach(([a, b], j) => F.rect(cx + a, ty + j, b - a + 1, 1, s, HP));
  const h = (j, a, b, p = HH) => F.rect(cx + a, ty + j, b - a + 1, 1, hr, p);
  const glans = (pts) => { if(fr !== 3) for(const [x, y] of pts) F.ton(cx + x, ty + y, 4); };
  const keps = (bred) => { h2(-1, -4, 3); h2(0, -5, 4); h2(1, -6, 5); h2(2, -6, 5); if(bred){ F.rect(cx - 6, ty + 3, 12, 1, K.rk, 18); for(let x = -6; x <= 5; x++) F.ton(cx + x, ty + 3, 2); } F.ton(cx - 4, ty, 4); F.ton(cx - 3, ty, 4); F.ton(cx - 4, ty + 1, 4); };
  const h2 = (j, a, b) => F.rect(cx + a, ty + j, b - a + 1, 1, K.rk, 8);
  if(fr !== 3) h(-1, -3, 2);
  h(0, -5, 4); h(1, -6, 5);
  if(vy === 0){
    if(fr !== 3) h(2, -6, 5);
    if(fr === 0){ h(3, -6, 0); h(3, 4, 5); h(4, -6, -5); h(4, 5, 5); F.px(cx - 6, ty + 5, hr, HH); if(!K.flicka){ F.px(cx + 1, ty - 2, hr, HH); F.px(cx + 2, ty - 1, hr, HH); F.px(cx + 3, ty - 1, hr, HH); } }
    else if(fr === 1){ h(3, -6, -4); h(3, 1, 5); h(4, -6, -6); h(4, 4, 5); F.px(cx - 6, ty + 5, hr, HH); F.px(cx + 5, ty + 5, hr, HH); F.rect(cx + 6, ty, 2, 2, hr, 10); F.rect(cx + 7, ty + 1, 2, 5, hr, 10); F.px(cx + 7, ty + 6, hr, 10); F.det(cx + 6, ty + 1, ORANGE[2]); }
    else if(fr === 2){ h(3, -6, -3); h(3, 2, 5); h(4, -6, -6); h(4, 5, 5); F.px(cx - 6, ty + 5, hr, HH); F.px(cx + 5, ty + 5, hr, HH); F.rect(cx - 2, ty - 4, 4, 1, hr, 10); F.rect(cx - 3, ty - 3, 6, 2, hr, 10); }
    else if(fr === 3){ h(2, -6, -5); h(2, 4, 5); F.px(cx - 6, ty + 3, hr, HH); F.px(cx + 5, ty + 3, hr, HH); }
    else if(fr === 4){ h(3, -6, -5); h(3, 4, 5); h(4, -6, -6); h(4, 5, 5); F.px(cx - 4, ty - 2, hr, HH); F.px(cx - 1, ty - 2, hr, HH); F.px(cx + 2, ty - 2, hr, HH); }
    else { h(3, -6, -2); h(3, 1, 5); h(4, -6, -5); h(4, 4, 5); for(let j = 3; j <= 11; j++){ F.px(cx - 7, ty + j, hr, 10); F.px(cx + 6, ty + j, hr, 10); if(j >= 5){ F.px(cx - 6, ty + j, hr, 10); F.px(cx + 5, ty + j, hr, 10); } } F.px(cx - 5, ty + 11, hr, 10); F.px(cx + 4, ty + 11, hr, 10); }
    if(bob){ for(let j = 5; j <= 8; j++){ F.px(cx - 6, ty + j, hr, HH); F.px(cx + 5, ty + j, hr, HH); } for(let j = 5; j <= 7; j++){ F.px(cx - 7, ty + j, hr, HH); F.px(cx + 6, ty + j, hr, HH); } }
    glans([[-3, 0], [-2, 0], [-4, 1], [-1, 0], [2, 1]]);
    // ansiktet
    const ey = ty + 5, bryn = mix(K.har[2], K.hud[2], 0.35);
    const oga = (x) => { F.det(x, ey - 1, OGA); F.det(x + 1, ey - 1, OGA); F.det(x, ey, KRAM); F.det(x + 1, ey, OGA); F.det(x, ey + 1, OGA); F.det(x + 1, ey + 1, 0x6a4a5a); };
    if(Q.blunda || Q.kamp){ for(const x of [cx - 4, cx + 2]){ F.det(x, ey + 1, OGA); F.det(x + 1, ey + 1, OGA); } F.det(cx - 5, ey, Q.kamp ? K.hud[1] : OGA); F.det(cx + 4, ey, Q.kamp ? K.hud[1] : OGA); if(Q.kamp){ F.det(cx - 4, ey - 1, bryn); F.det(cx - 3, ey, bryn); F.det(cx + 3, ey - 1, bryn); F.det(cx + 2, ey, bryn); } }
    else if(Q.glad){ for(const x of [cx - 5, cx + 2]){ F.det(x, ey + 1, OGA); F.det(x + 1, ey, OGA); F.det(x + 2, ey + 1, OGA); } }
    else if(Q.ledsen){ for(const x of [cx - 4, cx + 2]){ F.det(x, ey, OGA); F.det(x + 1, ey, OGA); F.det(x, ey + 1, OGA); F.det(x + 1, ey + 1, OGA); } F.det(cx - 5, ey - 1, bryn); F.det(cx - 4, ey - 2, bryn); F.det(cx + 4, ey - 1, bryn); F.det(cx + 3, ey - 2, bryn); F.det(cx + 4, ey + 2, 0x8cdcf0); }
    else { oga(cx - 4); oga(cx + 2); if(K.flicka){ F.det(cx - 5, ey - 1, OGA); F.det(cx + 4, ey - 1, OGA); } }
    for(const x of [cx - 5, cx - 4, cx + 3, cx + 4]) F.det(x, ty + 7, K.kind);
    if(Q.glad){ for(let x = -2; x <= 1; x++) F.det(cx + x, ty + 7, KRAM); F.det(cx - 1, ty + 8, 0xc84850); F.det(cx, ty + 8, 0xc84850); F.det(cx - 2, ty + 8, 0x7a2434); F.det(cx + 1, ty + 8, 0x7a2434); }
    else if(Q.ledsen){ F.det(cx - 1, ty + 7, K.mun); F.det(cx, ty + 7, K.mun); F.det(cx - 2, ty + 8, K.mun); F.det(cx + 1, ty + 8, K.mun); }
    else if(Q.kamp){ F.det(cx - 2, ty + 8, 0x7a2434); F.det(cx - 1, ty + 8, KRAM); F.det(cx, ty + 8, KRAM); F.det(cx + 1, ty + 8, 0x7a2434); }
    else if(Q.svett){ F.det(cx - 1, ty + 8, 0x7a2434); F.det(cx, ty + 8, 0xc84850); }
    else { F.det(cx - 2, ty + 7, K.mun); F.det(cx - 1, ty + 8, K.mun); F.det(cx, ty + 8, K.mun); F.det(cx + 1, ty + 7, K.mun); }
    if(K.rbd){ F.rect(cx - 6, ty + 2, 12, 1, K.rbd, 8); F.rect(cx - 6, ty + 3, 12, 1, K.rbd, 8); F.ton(cx - 4, ty + 2, 4); F.ton(cx - 3, ty + 2, 4); }
    if(K.rk){ keps(1); F.det(cx - 1, ty, KRAM); F.det(cx, ty, KRAM); F.det(cx - 1, ty + 1, KRAM); F.det(cx, ty + 1, KRAM); }
    if(K.lur){ F.rect(cx - 7, ty + 4, 2, 4, K.rtu, 9); F.rect(cx + 5, ty + 4, 2, 4, K.rtu, 9); F.rect(cx - 4, ty - 1, 8, 1, K.rlu, 9); F.px(cx - 5, ty, K.rlu, 9); F.px(cx + 4, ty, K.rlu, 9); for(let j = 0; j < 4; j++){ F.px(cx - (j ? 6 : 6), ty + j, K.rlu, 9); F.px(cx + 5, ty + j, K.rlu, 9); } F.det(cx - 5, ty + 8, SVART[1]); F.det(cx - 4, ty + 9, SVART[1]); F.det(cx - 3, ty + 9, ORANGE[1]); }
    if(Q.pipa){ F.det(cx, ty + 8, GULD[1]); F.det(cx + 1, ty + 8, GULD[2]); F.det(cx + 1, ty + 7, GULD[0]); F.det(cx - 1, ty + 8, K.mun); F.det(cx - 2, ty + 7, K.hud[1]); }
  } else if(vy === 1){
    for(let j = 2; j <= 6; j++) h(j, -6, 5);
    if(fr === 3){ for(let j = 5; j <= 6; j++) F.rect(cx - 6, ty + j, 12, 1, s, HP); }
    else { h(7, -6, 5); h(8, -4, 3); }
    if(bob){ h(8, -6, 5); h(9, -5, 4); for(let j = 5; j <= 8; j++){ F.px(cx - 7, ty + j, hr, HH); F.px(cx + 6, ty + j, hr, HH); } }
    if(lang){ for(let j = 7; j <= 12; j++) h(j, j > 11 ? -5 : -6, j > 11 ? 4 : 5); for(let j = 4; j <= 11; j++){ F.px(cx - 7, ty + j, hr, HH); F.px(cx + 6, ty + j, hr, HH); } for(const x of [-4, 0, 3]) for(let j = 6; j <= 11; j++) F.ton(cx + x, ty + j, 2); }
    if(fr === 0 && !K.flicka){ F.px(cx + 1, ty - 2, hr, HH); F.px(cx + 2, ty - 2, hr, HH); }
    if(fr === 1){ F.rect(cx - 1, ty + 2, 3, 2, hr, 10); F.rect(cx - 2, ty + 4, 5, 5, hr, 10); F.rect(cx - 1, ty + 9, 3, 2, hr, 10); F.px(cx, ty + 11, hr, 10); for(let x = -1; x <= 1; x++) F.det(cx + x, ty + 3, ORANGE[2]); F.det(cx - 1, ty + 3, ORANGE[1]); }
    if(fr === 2){ F.rect(cx - 2, ty - 4, 4, 1, hr, 10); F.rect(cx - 3, ty - 3, 6, 3, hr, 10); F.ton(cx - 1, ty - 3, 4); }
    if(fr === 4){ F.px(cx - 4, ty - 2, hr, HH); F.px(cx - 1, ty - 2, hr, HH); F.px(cx + 2, ty - 2, hr, HH); }
    glans([[-4, 1], [-3, 0], [-2, 0], [-1, 1], [0, 1], [1, 1], [-5, 2], [-4, 2]]);
    if(K.rbd){ F.rect(cx - 6, ty + 2, 12, 2, K.rbd, 8); F.det(cx, ty + 4, K.rbdf[1]); F.det(cx + 1, ty + 5, K.rbdf[2]); }
    if(K.rk){ keps(0); F.rect(cx - 6, ty + 3, 12, 1, K.rk, 8); F.det(cx - 1, ty + 3, K.hud[2]); F.det(cx, ty + 3, K.hud[2]); F.det(cx - 1, ty + 2, KRAM); F.det(cx, ty + 2, KRAM); }
    if(K.lur){ F.rect(cx - 7, ty + 4, 2, 4, K.rtu, 9); F.rect(cx + 5, ty + 4, 2, 4, K.rtu, 9); F.rect(cx - 4, ty - 1, 8, 1, K.rlu, 9); F.px(cx - 5, ty, K.rlu, 9); F.px(cx + 4, ty, K.rlu, 9); for(let j = 0; j < 4; j++){ F.px(cx - (j ? 6 : 6), ty + j, K.rlu, 9); F.px(cx + 5, ty + j, K.rlu, 9); } }
  } else {
    if(fr === 3){ h(2, -6, -2); h(3, -6, -4); }
    else { h(2, -6, 5); h(3, -6, fr === 4 ? -1 : 2); if(fr !== 4) F.px(cx + 5, ty + 3, hr, HH); for(let j = 4; j <= 7; j++) h(j, -6, -2); h(8, -5, -4); }
    if(fr === 0 && !K.flicka){ F.px(cx + 3, ty - 1, hr, HH); F.px(cx + 4, ty - 1, hr, HH); F.px(cx + 5, ty, hr, HH); }
    if(bob){ h(7, -7, -2); h(8, -6, -3); h(6, -7, -2); }
    if(lang){ for(let j = 3; j <= 11; j++) h(j, -7, -3, 10); h(12, -6, -4, 10); }
    if(fr === 1){ F.rect(cx - 8, ty + 1, 3, 2, hr, 10); F.rect(cx - 9, ty + 2, 3, 5, hr, 10); F.rect(cx - 9, ty + 7, 2, 2, hr, 10); F.det(cx - 7, ty + 2, ORANGE[2]); F.det(cx - 7, ty + 1, ORANGE[1]); }
    if(fr === 2){ F.rect(cx - 5, ty - 3, 5, 3, hr, 10); F.rect(cx - 4, ty - 4, 3, 1, hr, 10); }
    if(fr === 4){ F.px(cx - 3, ty - 2, hr, HH); F.px(cx, ty - 2, hr, HH); F.px(cx + 3, ty - 1, hr, HH); }
    glans([[-3, 0], [-2, 0], [-1, 0], [-4, 1], [1, 1]]);
    F.px(cx + 6, ty + 6, s, HP);                                                       // näsa
    F.px(cx - 1, ty + 5, s, HP); F.px(cx - 1, ty + 6, s, HP); F.ton(cx - 1, ty + 5, 0); F.ton(cx - 1, ty + 6, 2);      // öra
    const ey = ty + 5;
    if(Q.blunda || Q.kamp || Q.ledsen){ F.det(cx + 2, ey + 1, OGA); F.det(cx + 3, ey + 1, OGA); if(Q.kamp){ F.det(cx + 3, ey - 1, mix(K.har[2], K.hud[2], 0.35)); F.det(cx + 4, ey, mix(K.har[2], K.hud[2], 0.35)); } }
    else { F.det(cx + 2, ey - 1, OGA); F.det(cx + 3, ey - 1, OGA); F.det(cx + 2, ey, KRAM); F.det(cx + 3, ey, OGA); F.det(cx + 2, ey + 1, OGA); F.det(cx + 3, ey + 1, 0x6a4a5a); }
    F.det(cx + 1, ty + 7, K.kind); F.det(cx + 2, ty + 7, K.kind);
    if(Q.glad || Q.kamp){ F.det(cx + 3, ty + 8, 0x7a2434); F.det(cx + 4, ty + 8, KRAM); } else if(Q.svett){ F.det(cx + 4, ty + 8, 0x7a2434); } else { F.det(cx + 3, ty + 8, K.mun); F.det(cx + 4, ty + 7, K.mun); }
    if(K.rbd){ F.rect(cx - 6, ty + 2, 12, 2, K.rbd, 8); F.ton(cx - 1, ty + 2, 4); }
    if(K.rk){ keps(0); F.rect(cx - 6, ty + 3, 8, 1, K.rk, 8); F.rect(cx + 1, ty + 3, 8, 1, K.rk, 18); for(let x = 1; x <= 8; x++) F.ton(cx + x, ty + 3, 2); }
    if(K.lur){ F.rect(cx - 2, ty + 4, 3, 4, K.rtu, 9); F.ton(cx - 1, ty + 5, 4); for(let j = -1; j < 4; j++) F.px(cx - 1, ty + j, K.rlu, 9); F.det(cx + 1, ty + 8, SVART[1]); F.det(cx + 2, ty + 9, SVART[1]); F.det(cx + 3, ty + 9, ORANGE[1]); }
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
export function figPix(look, steg, pose, f, spegla, roll, gym, ra){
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
    else { F.rect(ft[0] - 1, ft[1] + 2, sida ? 4 : 3, 2, fj ? K.rskF : K.rsk, part + 20); for(let i = 0; i < (sida ? 4 : 3); i++) F.det(ft[0] - 1 + i, ft[1] + 3, fj ? K.sula[1] : K.sula[0]); } };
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
  const hc = sp[0] + (Q.hx || 0) + (sida ? 1 : 0), ht = sp[1] - 10 + (Q.hy || 0);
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
  if(!Q.lig && !Q.sitt){ const lyft = (Q.lyft || 0) + (Q.hang ? 3 : 0), rx = lyft > 1 ? 5 : 6 + (steg >= 2 ? 1 : 0), cx = FAX + hip[0];
    for(let j = 0; j < 3; j++) for(let i = -rx - (j === 1 ? 1 : 0); i < rx + (j === 1 ? 1 : 0); i++) if(P.get(mx(cx + i), FAY - 1 + j) < 0) P.px(mx(cx + i), FAY - 1 + j, SKUGGA, 0.28); }
  // svettdroppar läggs på efter konturen (de ska glittra)
  if(Q.svett && f % 4 >= 2){ const sx = FAX + hc + (sida ? -8 : 7), sy = FAY + ht + 2; if(sy > 0){ P.px(mx(sx), sy, 0x6cc4e4); P.px(mx(sx), sy + 1, 0xa8e4f0); if(steg < 2 && f % 4 === 3) P.px(mx(sx + (sida ? -1 : 1)), sy + 3, 0x6cc4e4); } }
  return P;
}
// roll: 0 medlem, 'pt', 'rec', 'stad', 'yoga', 'spin', 'pump', 'hyrox' – personalen har egna kläder
export function figur(look, steg, pose, f, spegla, roll = 0, gymtroja = 0){
  const fr = ((f | 0) % (POSFRAMES[pose] || 4) + (POSFRAMES[pose] || 4)) % (POSFRAMES[pose] || 4);
  const key = `f${look.hud}${look.har}${look.frisyr}${look.troja}${look.byxa}${look.linne}${look.flicka}${look.sko}.${steg}.${pose}.${fr}.${spegla ? 1 : 0}.${roll}.${gymtroja ? 1 : 0}`;
  return cache(key, () => canv(figPix(look, steg, pose, fr, !!spegla, roll, gymtroja, false)));
}
