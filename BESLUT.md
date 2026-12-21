# Beslut – Fitness Tycoon: Idle Gym

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-21: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

## 2026-12-21 – start
- Startsignalen från tornet nådde inte sessionen vid släppet 16:32. Den kom fram 16:4x via SendMessage. Ingen dubblettsession fanns (ListAgents).
- Grund: byggkedjan (app/, asc/, ios-linux/, server/, tools/) och klientmodulerna stats8, flerspel8, vanner, plattform, ljud, i18n, kit och figur är kopierade från Hotel Tycoon: Pixel Resort (samma dag, Drömgården-stilen). Själva spelet (spellogik, grafik, menyer, texter) skrivs nytt. Konceptets förslag att utgå från Pixel Pizzas motor följs inte: Burger Tycoon fick avslag 4.3 för att den var en kopia av Pixel Pizza.
- Namnet reserverat i App Store Connect: «Fitness Tycoon: Idle Gym», Apple ID **6850289725**, bundle-id `io.eightbitcat.fitnesstycoonidlegym`, primärspråk en-US. App Privacy «samlar inget» (statistik och kompisar läggs till före inskick), DSA = false. Servern blir `gym.8bitcat.io` (ledig 21 dec).
- Grafikstil: pixel enligt konceptet och Carls kommentar, alltså Drömgården-stilen (kit.js, 1 bildpunkt = 2×2 överallt). Fable ritar allt i kod.
- Spelet följer Carls kommentar vid släppet: man börjar i en mini-lokal (källaren) och ställer själv ut receptionen och varje maskin på ett rutnät. Lokalen byggs ut i steg (större golv), och nya zoner låses upp: yogasal, gruppträningssal (Body Pump, Hyrox, spinning), calisthenics-ställningar, omklädningsrum, bastu och klädbutik. Personal anställs: receptionist, PT som går runt, städare, yogalärare och gruppinstruktör. Medlemmar blippar in vid en kortläsare i receptionen.
- Konceptets «sju rum» (löparhörna, boxning, yoga, pool, bastu, arena) blir zoner i samma byggbara lokal i stället för fasta rum, eftersom Carl vill att man ställer ut allt själv.
- Medlemmarna blir starkare och gladare i tre kroppssteg, aldrig smalare (konceptets risk om kroppsideal).
- 2026-12-21: Köpet «Personlig tränare» heter Guldkortet i spelet (2× intäkt och 2× kassaskåp), så att det inte krockar med PT:n man anställer.
- 2026-12-21: VIP kostar $19.99 (G3-prisstegen); startpaketet ($1.99) visas en gång från tredje sessionen efter första utbyggnaden, i 72 timmar.
- 2026-12-21: Carls kommentar «olika instruktörer»: egen instruktör per sal (yogalärare, spinninginstruktör, Body Pump-instruktör, Hyrox-coach) och en spinningsal till.
- 2026-12-21: Carl: «i början har man liten yta och man ska se att det finns 10 st gym». Tio lokaler (Källaren 6×6 → Stadsarenan 16×14). Syns som «Gym 1/10» med tio prickar under målet, en sida med alla tio gymmen, «Gym 2 av 10» på utbyggnadskortet, en streckad markering med skylt på gräset där nästa gym tar vid, och i guidens första steg.
- 2026-12-21: Grafiken lämnas till en Fable-agent (regeln «Fable ritar i kod»).
- 2026-12-21: Köpen i ASC = spelets butik: shake/burkS/burkM/burkL förbrukningsköp, startpaket/guldkort/vip engångsköp (återställs; transaktions-id hindrar dubbel utdelning).
- 2026-12-21: Guiden kortad till sex steg där spelaren trycker på den utpekade saken (grundregel 1c), inga Nästa-knappar.
- 2026-12-21: Varumärken bort (APPLE-FEL 2.3.10): Body Pump → Pump, Hyrox → Hybrid, Spinning → Spin, crossfit ur nyckelorden. Gäller spelet, alla språk och butikstexterna.
- 2026-12-21: VIP-köpets text i App Store Connect: «free trainer»/«gratis PT» → «personal trainer»/«personlig tränare» (inga prisord). asc-iap.mjs uppdaterar nu befintliga språk med PATCH.
- 2026-12-21: Likhetskoll mot nio tycoonspel: högst 14 % (Hotel, Hospital), Road Diner 4 %.
- 2026-12-21: Support- och integritets-URL:en gav 404. Publikt repo 8bitcat/fitness-tycoon-idle-gym med Pages på master (som airport-tycoon m.fl.), båda sidorna svarar 200. Repot genomsökt efter hemligheter först.
- 2026-12-21: Apprapport (UX, Spelmoment, Animationer, Utbyggnad, Försäljning) klar i tornet: https://kingensdator.taildec823.ts.net/rapport/fitness-tycoon-idle-gym/ – 41 förslag, 40 som självuppdatering. Ingen kod ändrad.
- 2026-12-21: u1 Toppen läsbar: eget typsnitt PixGym (tools/typsnitt/bygg.py) ur Pixelify Sans med raka 2, 3, 5, 6, 9 och B ritade i kod på typsnittets rutnät och utan fi/fl-ligaturer (valde omritade glyfer i stället för Silkscreen: samma storlek och stil som resten av texten, inget nytt typsnitt att blanda in). Kanten i txt() ligger 1 punkt ut i stället för 2. Målets lapp visar «Nivå 0 · 3 mål till nivå 1 · öppnar …» i stället för den gröna rutan med 0, dagens utmaning är en lapp bredvid gymstegen (trycket öppnar Mål), och Kompisar/Album är 44 punkter höga med namnet under. 3, 6, 9 och B togs med eftersom de med kanten också blev 8 (B: «8ygg», «Gutik»). Fyra texter med apostrof (bl.a. «Today's challenge») låg i dubbla citattecken och översattes aldrig; nu översatta på alla 13 språk.
- 2026-12-21: p1 Priser och saldon: ingen egen kodändring, samma typsnitt som u1. Kollat i 3× på butiken ($0.99, $2.99, $4.99, $5.99, $11.99, $19.99), Bygg (160) och toppen (2 195 mynt, 25 diamanter): 2 och 5 läses rätt.
