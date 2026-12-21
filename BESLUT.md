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
