# Överlämning – Fitness Tycoon: Idle Gym (22 dec 2026)

## Läget 23 dec: 1.0.3 ute, 1.1 på väg till Apple
- Självuppdatering 1.0.3 ligger på origin/master (omritad grafik, guide, läsbarhet; inget nytt innehåll, inget AI-ljud). Grenen `slapp-1.0.1`, arbetsmappen C:/GamesProjects/_gym-101.
- 1.1 bygge 4 (hela omritning-grenen, 40 förslag) är VALID och IN_BETA_TESTING, 0 ljudfiler. Version 1.1 är skapad i ASC (AFTER_APPROVAL), texter och granskningsanteckning uppe på 15 språk.
- **Bilderna till 1.1 är uppe (23 dec 15:26): 75 st, bara 6,9", alla 15 språk COMPLETE och kontrollerade mot filerna.** Ladda inte upp dem igen.
- **1.1 bygge 4 är inskickad 23 dec 16:55: inskick 4ad17641-702d-4132-9f9f-4708d9addff5, WAITING_FOR_REVIEW, AFTER_APPROVAL.** Rör inte inskicket.
- Balansen: bygge 4 har siffrorna FÖRE balansen (klarar inte alla mål). Rättningen ligger i grenen `balans` (grenens senaste commit, C:/GamesProjects/_balans/fitnesstycoonidlegym, krav.mjs: I BALANS). «balans fixaren» äger den. Ingen självuppdatering ut medan 1.1 granskas.
- Efter godkännandet: släpp `balans` som självuppdatering **1.1.1** till master (den innehåller hela omritning). `node C:/GamesProjects/balansagenten/slapp-gren.mjs C:/GamesProjects/_balans/fitnesstycoonidlegym 1.1.1 master "<text>"`.
  Under tiden går balansen ut som 1.1 bygge 5 till TestFlight.
- Pusha INTE omritning till master förrän 1.1 är READY_FOR_SALE. Därefter: PPO-testet p6.

## Ljudet väntar på Carl (23 dec)
AI-ljudet (spel/audio/: 1 musikslinga, 13 effekter) är INTE godkänt av Carl och tas inte med i paket eller byggen:
`LJUD_GODKANT = false` i app/build.mjs. Syntljuden spelas och musikknappen döljs. Filerna ligger kvar i repot. När Carl
har sagt ja: skriv det i BESLUT.md, sätt true och släpp på nytt. AI-ljudet har redan nått spelare i App Store-versionen 1.0
och självuppdateringen 1.0.1; från 1.0.2 är det borta. Kontroll av paketet: `node tools/ljudkoll.cjs`.

## Läget
- **Omritningen (22 dec, gren `omritning`):** all grafik är omritad i kod, 37 vyer. Moduler: `spel/js/bas.js` (palett och ritverktyg),
  `rum.js`, `figur.js`, `saker.js`, `ikoner.js`; panelerna och knapparna ligger i `spel.js` (platta/kork/lapp/knapp).
  Före och efter: https://kingensdator.taildec823.ts.net/rapport/fitness-tycoon-idle-gym-omritning/
  Bilderna: `node tools/omritning.cjs efter`, sidan: `python tools/omritning-sida.py "<släpptext>"`.
- TestFlight 1.0 bygge 3 innehåller omritningen och de 40 förslagen. Bygge 2 är det som granskas. Grenen är pushad men inte mergad till master.
- **När 1.0 är READY_FOR_SALE:** merga `omritning` till master och släpp som självuppdatering. Skicka samtidigt in version 1.1 med den nya
  appikonen och nya App Store-bilder (`node tools/storebilder.cjs alla` och `iap`), eftersom butiken visar den gamla grafiken.
- **1.0 (bygge 2) ligger hos App Review sedan 21 dec**, reviewSubmission `f470c73d…`, AFTER_APPROVAL. Alla 7 köp i samma inskick.
  174 länder utan Kina, gratis. Rör inte inskicket medan det ligger hos Apple.
- TestFlight: bygge 3 (omritningen) IN_BETA_TESTING, Carl INSTALLED. Bygge 2 finns också där. Job-000428 är avslutat, notis och KLAR är skickade 22 dec.
- Inget arbete pågår, ingen loop, inget köjobb och ingen bakgrundsprocess i den här sessionen.
- **Rapportens förslag: 40/41 byggda och committade på master** (framsteg.mjs). Inget är pushat eller släppt.
  Det enda kvar är p6 (PPO-test), satt som `--vantar` eftersom det kräver att 1.0 är READY_FOR_SALE.
  Commits och val per förslag: en rad per id i `BESLUT.md`. Senaste spelcommit `c7e7152` (s8).
- Servern (gym.8bitcat.io): skrivfixen ff3930c är deployad (version e11dd34a) och svarar igen 22 dec.
  Gym skrev 0 rader 22 dec 00–04 UTC. Kontot ligger på cirka 25–35k rader per dygn, så Workers Paid behövs inte nu
  (App Store-läget 22 dec). Ingen serverändring väntar på deploy.

## Nästa steg (när tornet väcker mig)
0. Tornets flytt är klar (22 dec). Grenen `omritning` är pushad till GitHub, `master` är det inte (väntar på godkännandet). Kolla läget med
   `node asc/asc-app.mjs inskick` (bara läsning). WAITING_FOR_REVIEW eller IN_REVIEW: gör inget. Godkänd: steg 1. Avslag: steg 3.
1. **När 1.0 är READY_FOR_SALE:**
   - Merga först: `git checkout master && git merge omritning`. Annars släpps den gamla grafiken.
   - Sedan 1.1 med ny appikon och nya App Store-bilder (se Läget).
   - Släpp allt som självuppdatering: `node tools/slapp.mjs 1.0.1 "<titel>"`, sedan pusha med `bash tools/push.sh`.
     Det skapar paketet, version.json och taggen.
   - Kolla först: `node spel/testa.cjs --snabb --lang sv` och `--lang de` ska sluta «inga fel»,
     och `node tools/i18n-koll.mjs` ska ge 0 fel.
   - Skicka en klart-notis (`D:/GamesProjects/kontrolltorn/app/tools/klart.mjs`) per del som gått ut.
   - Släppet tar också med klientfixen (högst ett /reg + /dag per 10 min, cirka 8 skrivningar per speltimme i stället för 720).
2. **p6:** PPO-test av produktsidan via ASC-API:t, när 1.0 är READY_FOR_SALE. Sedan `framsteg.mjs … --klar p6`.
3. **Vid avslag från Apple:** läs skälet, rätta, bygg nytt via BYGGKO (`jobb.mjs ny --ko bygg …`), sedan `asc-app.mjs bygge` + `skicka`.
   Observera att master innehåller alla 40 förslag och grenen `omritning` dessutom den nya grafiken. Ska bara skälet rättas: gör det från taggen/commiten för 1.0
   (bygge 2) och lägg förslagen i nästa version.
4. **TestFlight-kontroll av s8:** att «Dela» på före/efter-bilden delar PNG-filen på en riktig iPhone (Web Share med filer).
   Fungerar det inte delas bara text och länk.

## Öppna frågor till Carl
- Inga om balansen. Betyget som fastnade runt 4,0 är rättat på grenen `balans` (se BESLUT.md).

## Bevis
- Skärmbilder från testerna: `spel/bilder/` (git-ignorerad, skapas av testa.cjs). Där finns bland annat
  `sv-62-nya-maskiner.png` (s1) och `sv-fore-efter-delad.png` (s8).
- Balanssimuleringen före/efter per förslag står i `BESLUT.md`.
- Rapporten: https://kingensdator.taildec823.ts.net/rapport/fitness-tycoon-idle-gym/
- Mätningen av serverskrivningar: `node tools/cf-rader.mjs <datum>`.

## Verktyg i repot
- Spelet: `spel/` (index.html, js/spel.js, data.js, grafik.js, plattform.js, vanner.js, i18n/ med 13 språk).
- Test: `node spel/testa.cjs --snabb --lang sv|de` (stubbar servern; `--server-nere` låter varje anrop misslyckas).
- Balans: `node tools/sim.cjs <dagar> <pass> <minuter>` (`SIM_DETALJ=1` ger detaljer per dag).
- Texter: `node tools/texter.mjs` + `node tools/i18n-koll.mjs`.
- Butiksbilder: `node tools/storebilder.cjs alla` (och `iap`).
- ASC: `node asc/asc-app.mjs grund|info|version|bilder [--om]|granskning|pris|bygge|skicka`. Köp: `node asc/asc-iap.mjs allt`.
- Bygge: `jobb.mjs ny --ko bygg …`, sedan
  `MSYS_NO_PATHCONV=1 jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/fitness-tycoon-idle-gym/ios-linux/bygg.sh gym <version>`.
- Självuppdatering: `tools/slapp.mjs` + `app/paket.mjs`. Spelet läser `https://8bitcat.github.io/fitness-tycoon-idle-gym/version.json`.
- Den delade ASC-nyckeln slår i Apples timgräns (429) när flera sessioner kör samtidigt. asc-app.mjs väntar 120 s × 30.

## GitHub
- Publikt repo 8bitcat/fitness-tycoon-idle-gym, Pages på master. Support- och integritetssidorna ligger i spel/.
- Pusha med `bash tools/push.sh` eller `GH_TOKEN=$(gh auth token -u 8bitcat)`. Byt inte aktivt gh-konto.
- **Pusha inte master innan 1.0 är READY_FOR_SALE.** Pages serverar master, och självuppdateringen följer version.json.

## Servern och Cloudflare-gränsen
- Hela 8bitcat-kontot har 100 000 skrivna Durable Object-rader per dygn (gratisnivån).
  21 dec skrev gym 54 645 av 102 638, och alla spelservrar gav 500 (1101).
- Serverfixen (ff3930c, version e11dd34a) skriver bara vid ändring. GET /vanner skriver ingenting.
- Rollback: `cd server && npx wrangler rollback 16f32473-a343-4036-bebd-d1af3e6263ff` (tagg `server-fore-skrivfix`).
- **Provkörningar med snabbspolad klocka får aldrig gå mot gym.8bitcat.io.** Använd stubben i Playwright
  (`tools/serverstub.cjs`) eller `wrangler dev --local --port 8967` (8787/8799/8841 används av andra sessioner).
- Mät skrivna rader per dygn med `node tools/cf-rader.mjs 2026-12-22`. Kör `npx wrangler whoami` i server/ först om token har gått ut.
- s6 (lyfttävlingen) använder fältet `tips` i /dag, som den deployade servern redan sparar. Inget att deploya.

## Kvar att städa
- En kommentar i `ios-linux/asc-xtool.mjs:74` nämner fortfarande Museum Tycoon (påverkar inget).
