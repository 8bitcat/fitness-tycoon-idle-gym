// Katalogen, personalen, lokalerna, målen och balansen i Fitness Tycoon: Idle Gym.
// Alla texter är par [engelska, svenska] (i18n.js L()). Priser i spelets mynt; dia = diamanter.
//
// Saker (SAKER): w×h rutor (rutfoten, där medlemmen också står), niva = gymnivån som krävs, pris, ink = mynt per pass,
// tid = sekunder per pass, typ = vad medlemmen vill träna (önskan), platser = var medlemmarna står (rutor från
// rutfotens hörn) med pose, larare = vilken personal som krävs, trivsel = poäng till betyget.
export const SAKER = {
  reception: { w: 3, h: 2, niva: 0, pris: 0, max: 1, kat: 'service', ikon: 'kassa', namn: ['Reception', 'Reception'], text: ['Members check in here and pay their fee.', 'Här blippar medlemmarna in och betalar avgiften.'] },
  lopband: { w: 1, h: 2, niva: 0, pris: 120, ink: 6, tid: 7, typ: 'spring', kat: 'maskin', ikon: 'lopband', platser: [[0.5, 1.55, 'spring']], namn: ['Treadmill', 'Löpband'], text: ['Cardio for everyone. Cheap and popular.', 'Kondition för alla. Billigt och populärt.'] },
  bank: { w: 1, h: 2, niva: 0, pris: 150, ink: 7, tid: 7, typ: 'bank', kat: 'vikter', ikon: 'hantel', platser: [[0.5, 1.45, 'bank']], namn: ['Bench press', 'Bänkpress'], text: ['The classic. Members get strong here.', 'Klassikern. Här blir medlemmarna starka.'] },
  cykel: { w: 1, h: 1, niva: 1, pris: 300, ink: 7, tid: 6, typ: 'cykel', kat: 'maskin', ikon: 'lopband', platser: [[0.42, 0.86, 'cykel']], namn: ['Spin bike', 'Spincykel'], text: ['Small and quick. Fits in any corner.', 'Liten och snabb. Får plats i varje hörn.'] },
  hantel: { w: 2, h: 2, niva: 1, pris: 400, ink: 9, tid: 7, typ: 'curl', kat: 'vikter', ikon: 'hantel', platser: [[1, 1.75, 'curl']], namn: ['Dumbbell rack', 'Hantelställ'], text: ['Free weights for curls and presses.', 'Fria vikter för curls och press.'] },
  rodd: { w: 2, h: 1, niva: 3, pris: 2500, ink: 11, tid: 7, typ: 'rodd', kat: 'maskin', ikon: 'lopband', platser: [[0.95, 0.85, 'rodd']], namn: ['Rowing machine', 'Roddmaskin'], text: ['Full-body cardio. Members love it.', 'Kondition för hela kroppen. Medlemmarna älskar den.'] },
  blipp: { w: 1, h: 1, niva: 4, pris: 5000, max: 2, kat: 'service', ikon: 'kassa', namn: ['Card gate', 'Blippgrind'], text: ['Members beep in with their card by themselves.', 'Medlemmarna blippar in med kortet själva.'] },
  sack: { w: 2, h: 1, niva: 4, pris: 8000, ink: 14, tid: 7, typ: 'boxa', kat: 'maskin', ikon: 'hjarta', platser: [[0.55, 0.9, 'boxa']], namn: ['Punching bag', 'Boxningssäck'], text: ['Jab, jab, cross! Boxing pays well.', 'Jabb, jabb, kross! Boxning betalar bra.'] },
  pullup: { w: 2, h: 1, niva: 5, pris: 20000, ink: 16, tid: 7, typ: 'pullup', kat: 'fritt', ikon: 'upp', platser: [[1, 0.95, 'pullup']], namn: ['Pull-up bar', 'Pull-up-ställning'], text: ['For the calisthenics crowd.', 'För calisthenics-folket.'] },
  snack: { w: 1, h: 1, niva: 2, pris: 800, salj: 6, kat: 'service', ikon: 'snack', namn: ['Snack machine', 'Snackautomat'], text: ['Members buy a protein bar after training.', 'Medlemmarna köper en proteinbar efter passet.'] },
  omkl: { w: 3, h: 2, niva: 6, pris: 40000, trivsel: 6, kat: 'service', ikon: 'svett', namn: ['Locker room', 'Omklädningsrum'], text: ['Lockers and showers. Members are happier.', 'Skåp och duschar. Medlemmarna blir nöjdare.'] },
  knaboj: { w: 2, h: 2, niva: 6, pris: 55000, ink: 22, tid: 8, typ: 'knaboj', kat: 'vikter', ikon: 'hantel', platser: [[1, 1.4, 'knaboj']], namn: ['Squat rack', 'Knäböjsställning'], text: ['Heavy squats. Big pay, big muscles.', 'Tunga knäböj. Bra betalt och stora muskler.'] },
  klader: { w: 2, h: 1, niva: 7, pris: 90000, salj: 30, kat: 'service', ikon: 'tshirt', namn: ['Gym clothes shop', 'Klädbutik'], text: ['Members buy your gym T-shirt and wear it.', 'Medlemmarna köper gymmets tröja och bär den.'] },
  yoga: { w: 3, h: 3, niva: 7, pris: 100000, ink: 20, tid: 10, typ: 'yoga', kat: 'ytor', larare: 'yoga', ikon: 'yoga', platser: [[0.75, 1.15, 'yoga'], [2.25, 1.15, 'yoga'], [0.75, 2.55, 'yoga'], [2.25, 2.55, 'yoga']], larPlats: [1.5, 0.35, 'yoga'], namn: ['Yoga studio', 'Yogasal'], text: ['Four mats. Needs a yoga teacher.', 'Fyra mattor. Kräver en yogalärare.'] },
  kabel: { w: 2, h: 2, niva: 8, pris: 115000, ink: 30, tid: 8, typ: 'kabel', kat: 'maskin', ikon: 'hantel', platser: [[1, 1.55, 'kabel']], namn: ['Cable machine', 'Kabelmaskin'], text: ['Pulls and presses from every angle.', 'Drag och press från alla håll.'] },
  rigg: { w: 3, h: 2, niva: 8, pris: 130000, ink: 26, tid: 8, typ: 'rigg', kat: 'fritt', ikon: 'upp', platser: [[0.8, 0.95, 'pullup'], [2.2, 1.6, 'hopp']], namn: ['Calisthenics rig', 'Calisthenics-rigg'], text: ['Rings, bars and dips for two at once.', 'Ringar, stänger och dips för två samtidigt.'] },
  bastu: { w: 2, h: 2, niva: 9, pris: 145000, salj: 35, trivsel: 8, kat: 'service', ikon: 'bastu', platser: [[1, 1.9, 'dold'], [1, 1.9, 'dold'], [1, 1.9, 'dold']], namn: ['Sauna', 'Bastu'], text: ['A warm rest after training. Members pay extra.', 'Varm vila efter passet. Medlemmarna betalar extra.'] },
  spin: { w: 4, h: 3, niva: 9, pris: 230000, ink: 32, tid: 10, typ: 'spin', kat: 'ytor', larare: 'spin', ikon: 'lopband', platser: [[0.6, 1.75, 'cykel'], [1.6, 1.75, 'cykel'], [2.6, 1.75, 'cykel'], [1.1, 2.75, 'cykel'], [2.1, 2.75, 'cykel']], larPlats: [3.5, 0.75, 'cykel'], namn: ['Spin studio', 'Spinsal'], text: ['Five bikes and loud music. Needs a spin instructor.', 'Fem cyklar och hög musik. Kräver en spininstruktör.'] },
  pump: { w: 4, h: 3, niva: 10, pris: 260000, ink: 40, tid: 10, typ: 'pump', kat: 'ytor', larare: 'pump', ikon: 'hantel', platser: [[0.85, 1.55, 'pump'], [2.0, 1.55, 'pump'], [3.15, 1.55, 'pump'], [1.4, 2.55, 'pump'], [2.6, 2.55, 'pump']], larPlats: [2, 0.55, 'pump'], namn: ['Pump studio', 'Pump-sal'], text: ['Group class for five. Needs a Pump instructor.', 'Gruppass för fem. Kräver en Pump-instruktör.'] },
  hyrox: { w: 4, h: 2, niva: 11, pris: 380000, ink: 60, tid: 10, typ: 'hyrox', kat: 'ytor', larare: 'hyrox', ikon: 'blixt', platser: [[0.7, 1.2, 'hyrox'], [2.0, 1.55, 'hopp'], [3.2, 1.3, 'hopp']], larPlats: [2.0, 0.6, 'coach'], namn: ['Hybrid lane', 'Hybrid-bana'], text: ['Sled, wall balls and sandbags. Top pay.', 'Släde, wall balls och sandsäckar. Bäst betalt.'] },
  // mittspelet (s1): en ny maskin för gym 8, 9 och 10
  klatter: { w: 2, h: 1, niva: 12, pris: 480000, ink: 70, tid: 10, typ: 'klattra', kat: 'fritt', ikon: 'upp', platser: [[0.55, 0.9, 'pullup'], [1.45, 0.9, 'pullup']], namn: ['Climbing wall', 'Klättervägg'], text: ['Colourful holds all the way up. Two climb at once.', 'Färgglada grepp ända upp. Två klättrar samtidigt.'] },
  isbad: { w: 2, h: 1, niva: 14, pris: 700000, ink: 120, tid: 12, typ: 'isbad', kat: 'service', ikon: 'svett', platser: [[0.5, 0.75, 'dold'], [1.5, 0.75, 'dold']], namn: ['Ice baths', 'Isbad'], text: ['Two ice-cold tubs after training. Brr – and well paid.', 'Två iskalla kar efter passet. Brr – och bra betalt.'] },
  boxring: { w: 3, h: 3, niva: 16, pris: 1200000, ink: 150, tid: 10, typ: 'ring', kat: 'ytor', ikon: 'hjarta', platser: [[1.05, 1.75, 'boxa'], [1.95, 1.75, 'boxa', 1]], namn: ['Boxing ring', 'Boxningsring'], text: ['A real ring with ropes. Two members spar at a time.', 'En riktig ring med rep. Två medlemmar sparrar åt gången.'] },
  vaxt: { w: 1, h: 1, niva: 0, pris: 80, trivsel: 1, kat: 'dekor', ikon: 'hjarta', namn: ['Plant', 'Växt'], text: ['A little green makes the gym nicer.', 'Lite grönt gör gymmet trivsammare.'] },
  vatten: { w: 1, h: 1, niva: 1, pris: 300, trivsel: 2, kat: 'dekor', ikon: 'svett', namn: ['Water cooler', 'Vattenautomat'], text: ['Free water. Members like that.', 'Gratis vatten. Det gillar medlemmarna.'] },
  spegel: { w: 1, h: 1, niva: 2, pris: 800, trivsel: 2, kat: 'dekor', ikon: 'stjarna', namn: ['Mirror', 'Spegel'], text: ['For checking your form. And your muscles.', 'För att kolla tekniken. Och musklerna.'] },
  hogtalare: { w: 1, h: 1, niva: 3, pris: 1200, trivsel: 3, kat: 'dekor', ikon: 'musik', namn: ['Speaker', 'Högtalare'], text: ['Pumping music for better workouts.', 'Pumpande musik för bättre pass.'] },
  staty: { w: 1, h: 1, niva: 0, dia: 120, trivsel: 6, kat: 'dekor', ikon: 'stjarna', namn: ['Golden dumbbell', 'Guldhantel'], text: ['A golden statue. Looks only.', 'En staty i guld. Bara utseende.'] },
};
export const KATEGORIER = [
  ['maskin', ['Machines', 'Maskiner'], 'lopband'], ['vikter', ['Weights', 'Vikter'], 'hantel'], ['fritt', ['Calisthenics', 'Calisthenics'], 'upp', ['Bars', 'Räck']],
  ['ytor', ['Studios', 'Salar'], 'yoga'], ['service', ['Service', 'Service'], 'kassa'], ['dekor', ['Decor', 'Dekor'], 'hjarta'],
];   // fjärde fältet: ett kortare namn under flikens ikon när hela namnet inte ryms
// En sak till av samma sort blir dyrare. Uppgraderingen ger nivå 2 och 3.
export const prisFor = (id, antal) => Math.round((SAKER[id].pris || 0) * Math.pow(1.35, antal) / 10) * 10;
// Uppgraderingen räknas på en dämpad del av priset, så att de dyra maskinerna inte får orimliga uppgraderingar.
const uppBas = (id) => Math.min(SAKER[id].pris || 100, 14 * Math.pow(SAKER[id].pris || 100, 0.72));
export const uppPris = (id, niva) => Math.round(uppBas(id) * (niva === 1 ? 1.5 : 5) / 10) * 10;
// Finslipning: efter Proffs går varje maskin att finslipa tjugo gånger, +4 % per pass varje gång. Det är det mynten går till mellan gymmen.
export const SLIP_MAX = 20, SLIP_INK = 0.04;
export const slipPrisFor = (id, f) => Math.round(22 * Math.pow(SAKER[id].pris || 100, 0.65) * Math.pow(1.15, f) / 10) * 10;
export const NIVA_INK = [0, 1, 2.2, 4.5], NIVA_TID = [0, 1, 0.85, 0.72];
export const NIVANAMN = [null, ['Worn', 'Sliten'], ['Standard', 'Standard'], ['Pro', 'Proffs']];

// Personalen. max = högst så många.
export const PERSONAL = {
  rec: { niva: 1, pris: 400, max: 1, ikon: 'kassa', namn: ['Receptionist', 'Receptionist'], text: ['Checks members in at the reception for you.', 'Blippar in medlemmarna i receptionen åt dig.'] },
  stad: { niva: 2, pris: 600, max: 3, ikon: 'svett', namn: ['Cleaner', 'Städare'], text: ['Mops up sweat so the gym stays fresh.', 'Torkar upp svett så att gymmet håller sig fräscht.'] },
  pt: { niva: 5, pris: 9000, max: 3, ikon: 'pt', namn: ['Personal trainer', 'Personlig tränare'], text: ['Walks around and coaches. +50% pay and faster muscles.', 'Går runt och peppar. +50 % betalt och snabbare muskler.'] },
  yoga: { niva: 7, pris: 40000, max: 2, ikon: 'yoga', namn: ['Yoga teacher', 'Yogalärare'], text: ['Leads the classes in the yoga studio.', 'Leder passen i yogasalen.'] },
  spin: { niva: 9, pris: 130000, max: 2, ikon: 'lopband', namn: ['Spin instructor', 'Spininstruktör'], text: ['Leads the classes in the spin studio.', 'Leder passen i spinsalen.'] },
  pump: { niva: 10, pris: 140000, max: 2, ikon: 'hantel', namn: ['Pump instructor', 'Pump-instruktör'], text: ['Leads Pump classes with barbells and music.', 'Leder Pump-passen med skivstång och musik.'] },
  hyrox: { niva: 11, pris: 130000, max: 2, ikon: 'blixt', namn: ['Hybrid coach', 'Hybrid-coach'], text: ['Runs the Hybrid lane: sleds, wall balls and running.', 'Kör Hybrid-banan: släde, wall balls och löpning.'] },
};
export const personalPris = (id, antal) => Math.round(PERSONAL[id].pris * Math.pow(1.8, antal) / 10) * 10;
export const NAMN_PERSONAL = ['Maja', 'Leo', 'Nora', 'Sami', 'Ines', 'Theo', 'Lova', 'Omar', 'Vera', 'Kai', 'Elsa', 'Nils', 'Aida', 'Juno'];

// Lokalerna: innermått i rutor, väggstil, golv, pris och nivå.
export const LOKALER = [
  { c: 6, r: 6, vagg: 0, golv: 0, pris: 0, niva: 0, namn: ['The Basement', 'Källaren'], text: ['A tiny basement with one bench and a broken treadmill.', 'En liten källare med en bänk och ett trasigt löpband.'] },
  { c: 7, r: 7, vagg: 0, golv: 0, pris: 1500, niva: 2, namn: ['The Storeroom', 'Förrådet'], text: ['Knock down the storeroom wall for a little more space.', 'Riv väggen till förrådet och få lite mer plats.'] },
  { c: 8, r: 8, vagg: 0, golv: 0, pris: 9000, niva: 3, namn: ['The Garage', 'Garaget'], text: ['The old garage next door. Room for free weights.', 'Det gamla garaget bredvid. Plats för fria vikter.'] },
  { c: 10, r: 9, vagg: 1, golv: 1, pris: 35000, niva: 5, namn: ['Street Level', 'Gatuplanet'], text: ['Up into the daylight with a door to the street.', 'Upp i dagsljuset med dörr mot gatan.'] },
  { c: 11, r: 10, vagg: 1, golv: 1, pris: 52000, niva: 6, namn: ['The Studio', 'Studion'], text: ['Wooden floors and room for the first classes.', 'Trägolv och plats för de första passen.'] },
  { c: 12, r: 11, vagg: 2, golv: 1, pris: 130000, niva: 8, namn: ['The Whole Floor', 'Hela våningen'], text: ['Big windows and a whole floor of training.', 'Stora fönster och en hel våning med träning.'] },
  { c: 13, r: 12, vagg: 2, golv: 2, pris: 185000, niva: 10, namn: ['The Corner House', 'Hörnhuset'], text: ['The best address in town.', 'Den bästa adressen i stan.'] },
  { c: 14, r: 13, vagg: 2, golv: 2, pris: 290000, niva: 12, namn: ['The Old Factory', 'Gamla fabriken'], text: ['High ceilings and space for big class rooms.', 'Högt i tak och plats för stora salar.'] },
  { c: 15, r: 13, vagg: 3, golv: 2, pris: 620000, niva: 13, namn: ['The Sports Hall', 'Sporthallen'], text: ['A real sports hall for the whole town.', 'En riktig sporthall för hela stan.'] },
  { c: 16, r: 14, vagg: 3, golv: 3, pris: 950000, niva: 14, namn: ['The City Arena', 'Stadsarenan'], text: ['The biggest gym in the country. You made it!', 'Landets största gym. Du klarade det!'] },
];
// Bortaintäkten räknas i minuter av gymmets intäkt: [timmar borta, minuter]. Den växer hela tiden men långsammare och långsammare, så att
// tiden borta ger högst ungefär dubbelt mot ett spelpass. Kassaskåpet bestämmer hur många timmar som räknas.
export const BORTA = [[0, 0], [2, 6], [4, 8], [6, 9.5], [8, 11], [12, 13], [24, 16]];
export function bortaMin(tim){ for(let i = 1; i < BORTA.length; i++) if(tim <= BORTA[i][0]){ const [a, b] = [BORTA[i - 1], BORTA[i]]; return a[1] + (b[1] - a[1]) * (tim - a[0]) / (b[0] - a[0]); } return BORTA[BORTA.length - 1][1]; }
// Kassaskåpet = taket för det gymmet tjänar medan spelaren är borta (timmar)
export const KASSA = [{ tim: 2, pris: 0 }, { tim: 4, pris: 2000 }, { tim: 6, pris: 15000 }, { tim: 8, pris: 80000 }, { tim: 12, pris: 300000 }];

// Målen i tur och ordning. Gymnivån = antal klara mål / 3 (nivå 0 i början). typ:
//   laga · in (antal inblippade totalt) · har (antal av en sak) · anst (personal) · lokal · uppg (någon sak på nivå ≥ n)
//   starka (medlemmar med kroppssteg ≥ s) · betyg · tjana (mynt totalt)
export const MAL = [
  { typ: 'laga', id: 'lopband', mynt: 60, namn: ['Fix the treadmill', 'Laga löpbandet'] },
  { typ: 'in', n: 5, mynt: 80, namn: ['Check in 5 members', 'Blippa in 5 medlemmar'] },
  { typ: 'har', id: 'bank', n: 2, mynt: 120, dia: 5, namn: ['Have 2 bench presses', 'Ha 2 bänkpressar'] },
  { typ: 'uppg', n: 2, mynt: 150, namn: ['Upgrade a machine', 'Uppgradera en maskin'] },
  { typ: 'anst', id: 'rec', n: 1, mynt: 200, dia: 10, namn: ['Hire a receptionist', 'Anställ en receptionist'] },
  { typ: 'har', id: 'cykel', n: 1, mynt: 200, namn: ['Buy a spin bike', 'Köp en spincykel'] },
  { typ: 'lokal', n: 1, mynt: 400, dia: 10, namn: ['Expand into the storeroom', 'Bygg ut i förrådet'] },
  { typ: 'har', id: 'hantel', n: 1, mynt: 400, namn: ['Buy a dumbbell rack', 'Köp ett hantelställ'] },
  { typ: 'har', id: 'vaxt', n: 1, mynt: 450, namn: ['Put out a plant', 'Ställ ut en växt'] },
  { typ: 'lokal', n: 2, mynt: 1200, dia: 10, namn: ['Take over the garage', 'Ta över garaget'] },
  { typ: 'har', id: 'snack', n: 1, mynt: 500, namn: ['Buy a snack machine', 'Köp en snackautomat'] },
  { typ: 'anst', id: 'stad', n: 1, mynt: 600, dia: 10, namn: ['Hire a cleaner', 'Anställ en städare'] },
  { typ: 'starka', s: 1, n: 3, mynt: 800, namn: ['Get 3 members in shape', 'Få 3 medlemmar i form'] },
  { typ: 'har', id: 'rodd', n: 1, mynt: 500, namn: ['Buy a rowing machine', 'Köp en roddmaskin'] },
  { typ: 'har', id: 'blipp', n: 1, mynt: 900, dia: 15, namn: ['Put in a card gate', 'Ställ ut en blippgrind'] },
  { typ: 'har', id: 'sack', n: 1, mynt: 1500, namn: ['Hang a punching bag', 'Häng upp en boxningssäck'] },
  { typ: 'lokal', n: 3, mynt: 5000, dia: 20, namn: ['Move up to street level', 'Flytta upp till gatuplanet'] },
  { typ: 'anst', id: 'pt', n: 1, mynt: 2500, namn: ['Hire a personal trainer', 'Anställ en personlig tränare'] },
  { typ: 'har', id: 'pullup', n: 1, mynt: 4000, namn: ['Build a pull-up bar', 'Bygg en pull-up-ställning'] },
  { typ: 'har', id: 'omkl', n: 1, mynt: 8000, namn: ['Build a locker room', 'Bygg ett omklädningsrum'] },
  { typ: 'betyg', n: 4, mynt: 10000, dia: 20, namn: ['Reach a 4-star rating', 'Nå betyget 4 stjärnor'] },
  { typ: 'lokal', n: 4, mynt: 15000, dia: 20, namn: ['Open the studio', 'Öppna studion'] },
  { typ: 'har', id: 'knaboj', n: 1, mynt: 15000, namn: ['Buy a squat rack', 'Köp en knäböjsställning'] },
  { typ: 'har', id: 'klader', n: 1, mynt: 15000, namn: ['Open a clothes shop', 'Öppna en klädbutik'] },
  { typ: 'har', id: 'yoga', n: 1, mynt: 18000, namn: ['Build a yoga studio', 'Bygg en yogasal'] },
  { typ: 'anst', id: 'yoga', n: 1, mynt: 10000, dia: 20, namn: ['Hire a yoga teacher', 'Anställ en yogalärare'] },
  { typ: 'lokal', n: 5, mynt: 25000, dia: 20, namn: ['Take over the whole floor', 'Ta över hela våningen'] },
  { typ: 'har', id: 'kabel', n: 1, mynt: 20000, namn: ['Buy a cable machine', 'Köp en kabelmaskin'] },
  { typ: 'har', id: 'rigg', n: 1, mynt: 22000, namn: ['Build a calisthenics rig', 'Bygg en calisthenics-rigg'] },
  { typ: 'har', id: 'bastu', n: 1, mynt: 25000, dia: 30, namn: ['Build a sauna', 'Bygg en bastu'] },
  { typ: 'starka', s: 2, n: 5, mynt: 30000, namn: ['Make 5 members really strong', 'Gör 5 medlemmar riktigt starka'] },
  { typ: 'lokal', n: 6, mynt: 35000, dia: 30, namn: ['Move into the corner house', 'Flytta in i hörnhuset'] },
  { typ: 'har', id: 'spin', n: 1, mynt: 30000, namn: ['Build a spin studio', 'Bygg en spinsal'] },
  { typ: 'anst', id: 'spin', n: 1, mynt: 15000, dia: 30, namn: ['Hire a spin instructor', 'Anställ en spininstruktör'] },
  { typ: 'har', id: 'pump', n: 1, mynt: 35000, namn: ['Build a Pump studio', 'Bygg en Pump-sal'] },
  { typ: 'anst', id: 'pump', n: 1, mynt: 20000, dia: 40, namn: ['Hire a Pump instructor', 'Anställ en Pump-instruktör'] },
  { typ: 'lokal', n: 7, mynt: 60000, dia: 60, namn: ['Move into the old factory', 'Flytta in i gamla fabriken'] },
  { typ: 'har', id: 'hyrox', n: 1, mynt: 50000, namn: ['Build a Hybrid lane', 'Bygg en Hybrid-bana'] },
  { typ: 'anst', id: 'hyrox', n: 1, mynt: 25000, dia: 60, namn: ['Hire a Hybrid coach', 'Anställ en Hybrid-coach'] },
  { typ: 'har', id: 'klatter', n: 1, mynt: 50000, dia: 30, namn: ['Build a climbing wall', 'Bygg en klättervägg'] },
  { typ: 'uppg', id: 'yoga', n: 3, mynt: 40000, namn: ['Upgrade the yoga studio to Pro', 'Uppgradera yogasalen till Proffs'] },
  { typ: 'har', id: 'spin', n: 2, mynt: 45000, dia: 30, namn: ['Build a second spin studio', 'Bygg en andra spinsal'] },
  { typ: 'lokal', n: 8, mynt: 90000, dia: 80, namn: ['Move into the sports hall', 'Flytta in i sporthallen'] },
  { typ: 'anst', id: 'spin', n: 2, mynt: 40000, namn: ['Hire a second spin instructor', 'Anställ en andra spininstruktör'] },
  { typ: 'har', id: 'isbad', n: 1, mynt: 70000, dia: 40, namn: ['Put in ice baths', 'Ställ in isbad'] },
  { typ: 'starka', s: 2, n: 12, mynt: 80000, namn: ['Get 12 members really strong', 'Få 12 medlemmar riktigt starka'] },
  { typ: 'uppg', id: 'hyrox', n: 2, mynt: 60000, dia: 40, namn: ['Upgrade the Hybrid lane', 'Uppgradera Hybrid-banan'] },
  { typ: 'in', n: 5000, mynt: 100000, dia: 50, namn: ['Check in 5,000 members', 'Blippa in 5 000 medlemmar'] },
  { typ: 'in', n: 12000, mynt: 120000, dia: 50, namn: ['Check in 12,000 members', 'Blippa in 12 000 medlemmar'] },
  { typ: 'lokal', n: 9, mynt: 150000, dia: 100, namn: ['Open the City Arena', 'Öppna stadsarenan'] },
  { typ: 'har', id: 'boxring', n: 1, mynt: 120000, dia: 50, namn: ['Build a boxing ring', 'Bygg en boxningsring'] },
  { typ: 'uppg', id: 'spin', n: 3, mynt: 100000, namn: ['Upgrade a spin studio to Pro', 'Uppgradera en spinsal till Proffs'] },
  { typ: 'starka', s: 2, n: 20, mynt: 150000, dia: 60, namn: ['Get 20 members really strong', 'Få 20 medlemmar riktigt starka'] },
  { typ: 'in', n: 20000, mynt: 200000, dia: 50, namn: ['Check in 20,000 members', 'Blippa in 20 000 medlemmar'] },
  { typ: 'har', id: 'isbad', n: 2, mynt: 150000, dia: 50, namn: ['Put in a second ice bath', 'Ställ in ett andra isbad'] },
  { typ: 'in', n: 25000, mynt: 250000, dia: 60, namn: ['Check in 25,000 members', 'Blippa in 25 000 medlemmar'] },
];
// efter listan: «Tjäna X mynt» i det oändliga
export function malNr(i){
  if(i < MAL.length) return MAL[i];
  const k = i - MAL.length + 1, n = Math.round(6e6 * Math.pow(1.5, k - 1));   // s1: börjar där mittspelets lista slutar, och 1,5 i stället för 1,8 så att väntan inte växer för fort
  return { typ: 'tjana', n, mynt: Math.round(n / 8), dia: 20, namn: ['Earn {0} coins in total', 'Tjäna {0} mynt totalt'], arg: n };
}
export const gymNiva = (klara) => Math.floor(klara / 3);

// Dagens belöning: sju kort. Mynten växer med gymnivån.
export const DAGKORT = [{ mynt: 1 }, { mynt: 1.5 }, { dia: 10 }, { mynt: 2.5 }, { dia: 25, sallsynt: 1 }, { mynt: 4 }, { mynt: 6, dia: 50, stor: 1 }];
export const dagMynt = (niva) => 150 + niva * 220;

// Medlemmarnas namn (internationella, så att de passar på alla språk)
export const NAMN = ['Ada', 'Ali', 'Alma', 'Ana', 'Ben', 'Bo', 'Cleo', 'Dan', 'Eli', 'Ella', 'Emil', 'Eva', 'Finn', 'Gus', 'Hana', 'Ida', 'Ivan', 'Jade', 'Jon', 'Kim', 'Lea', 'Leo', 'Liv', 'Luca', 'Mai', 'Max', 'Mia', 'Milo', 'Nadia', 'Nico', 'Noor', 'Ola', 'Otto', 'Pia', 'Rafa', 'Rosa', 'Sam', 'Sara', 'Sven', 'Tara', 'Tim', 'Uma', 'Vik', 'Yara', 'Zoe', 'Hugo', 'Ines', 'Jamal', 'Kenji', 'Lina', 'Mateo', 'Nina', 'Oscar', 'Priya', 'Rami', 'Sofia', 'Tobias', 'Wei', 'Yusuf', 'Zara'];
// Stjärnmedlemmar (s2): ibland kommer en namngiven medlem med ett eget mål. typ = önskan (passen räknas där), namn = målet.
// Bara mål vars maskin redan står i gymmet väljs. Klart = diamanter och ett guldkort i albumet.
export const STJARNMAL = [
  { typ: 'spring', namn: ['run 5 km', 'springa 5 km'] }, { typ: 'bank', namn: ['bench press 100 kg', 'bänka 100 kg'] },
  { typ: 'cykel', namn: ['cycle 20 km', 'cykla 2 mil'] }, { typ: 'curl', namn: ['get bigger arms', 'få större armar'] },
  { typ: 'rodd', namn: ['row 2,000 metres', 'ro 2 000 meter'] }, { typ: 'boxa', namn: ['learn to box', 'lära sig boxas'] },
  { typ: 'pullup', namn: ['do a pull-up', 'klara en pull-up'] }, { typ: 'knaboj', namn: ['squat 100 kg', 'böja 100 kg'] },
  { typ: 'kabel', namn: ['get a stronger back', 'få en starkare rygg'] }, { typ: 'yoga', namn: ['touch the floor', 'nå golvet med händerna'] },
  { typ: 'spin', namn: ['make it through a spin class', 'klara ett helt spinpass'] }, { typ: 'pump', namn: ['lift to the beat', 'lyfta i takt med musiken'] },
  { typ: 'hyrox', namn: ['finish a hybrid race', 'klara ett hybridlopp'] }, { typ: 'rigg', namn: ['do a muscle-up', 'klara en muscle-up'] },
  { typ: 'klattra', namn: ['climb to the top', 'klättra hela vägen upp'] }, { typ: 'ring', namn: ['win a sparring round', 'vinna en sparringrunda'] },
];
// Veckans händelse (s5): ett tema i 7 dagar. Nyårslöftet 1–7 januari, annars byter temat varje vecka (ISO-veckan % 3).
// typer = träningen som ger +50 % och räknas i första målet (null = allt, och fler medlemmar kommer in i stället).
// Varje tema har en sak som finns från nivå 0–1 (löpband, bänk, hantlar), så att första målet alltid går att klara.
export const HANDELSER = {
  nyar: { namn: ['New Year\'s resolution', 'Nyårslöftet'], kort: ['New Year', 'Nyår'], text: ['Everyone wants to start training! More members come in this week.', 'Alla vill börja träna! Fler medlemmar kommer in den här veckan.'], typer: null, farg: ['gul', 'rod'] },
  maraton: { namn: ['Marathon week', 'Maratonveckan'], kort: ['Marathon', 'Maraton'], text: ['Cardio pays +50% this week.', 'Kondition ger +50 % den här veckan.'], typer: ['spring', 'cykel', 'rodd', 'spin', 'hyrox', 'klattra'], farg: ['turk', 'orange'] },
  styrka: { namn: ['Strength week', 'Styrkeveckan'], kort: ['Strength', 'Styrka'], text: ['Weights pay +50% this week.', 'Vikter ger +50 % den här veckan.'], typer: ['bank', 'curl', 'knaboj', 'kabel', 'pullup', 'rigg', 'pump'], farg: ['rod', 'gul'] },
  sommar: { namn: ['Summer body', 'Sommarkroppen'], kort: ['Summer', 'Sommar'], text: ['Arms, classes and boxing pay +50% this week.', 'Armar, pass och boxning ger +50 % den här veckan.'], typer: ['curl', 'yoga', 'pump', 'spin', 'hyrox', 'boxa', 'ring'], farg: ['gul', 'turk'] },
};
export const HAND_ROTATION = ['maraton', 'styrka', 'sommar'];

// Golv och väggar (s7): köps en gång för diamanter och gäller i alla gym (även i nästa stad); sedan byter spelaren fritt.
// g/v = golvtypen och väggstilen i grafik.js (golvRuta/vaggRuta). «Gymmets eget» (null) följer lokalen som förut.
export const TEMA = {
  golv: [
    { id: 'tra', g: 1, dia: 60, namn: ['Wooden floor', 'Trägolv'] },
    { id: 'marmor', g: 3, dia: 120, namn: ['Marble', 'Marmor'] },
    { id: 'neon', g: 4, dia: 130, namn: ['Neon', 'Neon'] },
    { id: 'skola', g: 5, dia: 140, namn: ['Old school', 'Gammal skola'] },
  ],
  vagg: [
    { id: 'tegel', v: 0, dia: 80, namn: ['Brick', 'Tegel'] },
    { id: 'malad', v: 1, dia: 100, namn: ['Painted', 'Målad'] },
    { id: 'arena', v: 3, dia: 150, namn: ['Arena', 'Arena'] },
    { id: 'neon', v: 4, dia: 160, namn: ['Neon', 'Neon'] },
    { id: 'skola', v: 5, dia: 160, namn: ['Old school', 'Gammal skola'] },
  ],
};
export const HAND_DIA = 50;

export const STEG_XP = [0, 6, 20];          // xp för steg 1 (i form) och 2 (stark)
export const STEGNAMN = [['Beginner', 'Nybörjare'], ['In shape', 'I form'], ['Strong', 'Stark']];
// önskan → ikon i pratbubblan
export const TYPIKON = { klattra: 'upp', isbad: 'svett', ring: 'hjarta', spring: 'lopband', bank: 'hantel', cykel: 'lopband', curl: 'hantel', rodd: 'lopband', boxa: 'hjarta', pullup: 'upp', knaboj: 'hantel', kabel: 'hantel', rigg: 'upp', yoga: 'yoga', pump: 'hantel', hyrox: 'blixt', spin: 'lopband' };
export const TYPNAMN = { klattra: ['climb the wall', 'klättra'], isbad: ['take an ice bath', 'isbada'], ring: ['box in the ring', 'boxas i ringen'], spring: ['run on the treadmill', 'springa på löpbandet'], bank: ['bench press', 'köra bänkpress'], cykel: ['ride a spin bike', 'cykla'], curl: ['lift dumbbells', 'lyfta hantlar'], rodd: ['row', 'ro'], boxa: ['box', 'boxas'], pullup: ['do pull-ups', 'göra pull-ups'], knaboj: ['squat', 'köra knäböj'], kabel: ['use the cable machine', 'köra kabelmaskinen'], rigg: ['train on the rig', 'träna i riggen'], yoga: ['do yoga', 'köra yoga'], pump: ['do Pump', 'köra Pump'], hyrox: ['do hybrid training', 'köra hybridträning'], spin: ['join a spin class', 'köra spin'] };

// ---------- före balansen (sparfiler med v 1) ----------
// Den som redan spelade behåller sitt pris på det som var upplåst och på nästa gym, belöningen för målet den höll på med och
// värdet på det som är köpt. Golv och väggar behåller sitt gamla pris för alltid. Listan i S.fast skapas en gång (spel.js flyttaSpar) och gäller tills spelaren öppnar i en ny stad.
export const GAMLA = {saker: {rodd: 1200, blipp: 2000, sack: 3000, pullup: 5000, omkl: 8000, knaboj: 12000, klader: 15000, yoga: 25000, kabel: 45000, rigg: 60000, bastu: 80000, spin: 200000, pump: 400000, hyrox: 900000, klatter: 700000, isbad: 2000000, boxring: 5000000}, pers: {pt: 6000, yoga: 20000, spin: 120000, pump: 250000, hyrox: 600000}, lokal: [0, 1500, 6000, 20000, 60000, 180000, 500000, 1400000, 4000000, 12000000], mal: [60, 80, 120, 100, 200, 200, 400, 400, 450, 1200, 500, 600, 800, 900, 1000, 1200, 2500, 2500, 2800, 3500, 4000, 6000, 5000, 6000, 7000, 8000, 12000, 14000, 16000, 20000, 25000, 50000, 40000, 40000, 60000, 60000, 250000, 300000, 300000, 150000, 100000, 150000, 600000, 250000, 400000, 800000, 600000, 1000000, 1200000, 1500000, 1500000, 1500000, 2000000, 2500000, 2500000, 3000000]};
const NYA = { saker: Object.fromEntries(Object.keys(SAKER).map(k => [k, SAKER[k].pris])), pers: Object.fromEntries(Object.keys(PERSONAL).map(k => [k, PERSONAL[k].pris])), lokal: LOKALER.map(l => l.pris), mal: MAL.map(m => m.mynt) };
// målet «Blippa in 10 000 medlemmar» är 12 000 i dag, men inte för den som redan höll på med det
const NYTT_IN = { n: 12000, namn: ['Check in 12,000 members', 'Blippa in 12 000 medlemmar'] }, GAMMALT_IN = { n: 10000, namn: ['Check in 10,000 members', 'Blippa in 10 000 medlemmar'] };
const TEMA_NY = Object.fromEntries(Object.entries(TEMA).map(([typ, l]) => [typ, l.map(t => t.dia)])), TEMA_GAMMAL = { golv: [40, 60, 60, 60], vagg: [40, 40, 60, 60, 60] };
export function sattPriser(fast, gammalTema){
  for(const typ in TEMA) TEMA[typ].forEach((t, i) => { t.dia = (gammalTema ? TEMA_GAMMAL : TEMA_NY)[typ][i]; });
  Object.assign(MAL[MAL.findIndex(m => m.typ === 'in' && (m.n === NYTT_IN.n || m.n === GAMMALT_IN.n))], fast && MAL[fast.mal] && MAL[fast.mal].typ === 'in' && [NYTT_IN.n, GAMMALT_IN.n].includes(MAL[fast.mal].n) ? GAMMALT_IN : NYTT_IN);
  for(const k in SAKER) if(SAKER[k].pris) SAKER[k].pris = fast && fast.niva >= SAKER[k].niva ? Math.min(NYA.saker[k], GAMLA.saker[k] || Infinity) : NYA.saker[k];
  for(const k in PERSONAL) PERSONAL[k].pris = fast && fast.niva >= PERSONAL[k].niva ? Math.min(NYA.pers[k], GAMLA.pers[k] || Infinity) : NYA.pers[k];
  LOKALER.forEach((l, i) => { l.pris = fast && i <= fast.lokal + 1 ? Math.min(NYA.lokal[i], GAMLA.lokal[i]) : NYA.lokal[i]; });
  MAL.forEach((m, i) => { m.mynt = fast && i === fast.mal ? Math.max(NYA.mal[i], GAMLA.mal[i]) : NYA.mal[i]; });
}
// ---------- slut före balansen ----------
