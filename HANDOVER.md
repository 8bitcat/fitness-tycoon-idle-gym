# Överlämning – Fitness Tycoon: Idle Gym (21 dec 2026)

## Läget
- **1.0 (bygge 2) inskickad till App Review 21 dec**, reviewSubmission `f470c73d…`, släpps efter godkännande (AFTER_APPROVAL).
  Alla 7 köp ligger som inAppPurchaseVersion i samma inskick. 174 länder utan Kina, gratis.
- TestFlight: bygge 2 IN_BETA_TESTING, Carl INSTALLED.
- Inskickskoll 0 fel/0 varningar. Likhetskoll: högst 14 % (Hotel, Hospital).
- Konceptfilen `D:/GamesProjects/studio/fabrik/koncept/k-202612211546-1.json`: fas `inskickad`.
- 1.0-rapporten är beställd i tornet (21 dec 20:20) och görs i `D:\GamesProjects\kontrolltorn\app\rapporter\fitness-tycoon-idle-gym\`.

## Nästa steg
1. Vänta på Apples beslut (tornet meddelar). Vid avslag: läs skälet, rätta, nytt bygge via BYGGKO, `asc-app.mjs bygge` + `skicka`.
2. Det rapporten hittar byggs i 1.0.1 eller som självuppdatering.
3. Valfritt: 6,5-tumsbilder saknas (Apple skalar ner 6,9-tum, inget krav).

## Verktyg i repot
- Spelet: `spel/` (index.html, js/spel.js, data.js, grafik.js, plattform.js, i18n/ med 13 språk + en/sv i koden).
- Test: `node spel/testa.cjs --snabb --lang sv` (guiden i 6 steg, alla skärmar, skärmbilder i `spel/bilder/`).
- Balans: `node tools/sim.cjs <dagar> <pass> <minuter>`. Texter: `node tools/texter.mjs` + `node tools/i18n-koll.mjs`.
- Butiksbilder: `node tools/storebilder.cjs alla` (och `iap`). ASC: `node asc/asc-app.mjs grund|info|version|bilder [--om]|granskning|pris|bygge|skicka`, köp: `node asc/asc-iap.mjs allt`.
- Bygge: `jobb.mjs ny --ko bygg …` och `MSYS_NO_PATHCONV=1 jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/fitness-tycoon-idle-gym/ios-linux/bygg.sh gym <version>`
  (utan MSYS_NO_PATHCONV gör Git Bash om /mnt-sökvägen).
- Den delade ASC-nyckeln slår i Apples timgräns (429) när flera sessioner kör samtidigt. asc-app.mjs väntar nu 120 s × 30.

## GitHub
- Publikt repo 8bitcat/fitness-tycoon-idle-gym, Pages på master. Support- och integritetssidorna ligger i spel/. Pusha med 8bitcat-token (`GH_TOKEN=$(gh auth token -u 8bitcat)`), byt inte aktivt gh-konto.

## Kvar att städa
- En kommentar i `ios-linux/asc-xtool.mjs:74` nämner fortfarande Museum Tycoon (påverkar inget).
- Spelets butikstext för VIP säger «free personal trainer» (bara i spelet, inte metadata).
