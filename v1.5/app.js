/* =============================================================
   Energieplanung Prototyp — App logic (mock data, client-side only)
   ============================================================= */

/* ---------------------- MOCK DATA ---------------------- */

const STATUS_ORDER = ['Entwurf', 'Verabschiedung', 'Fördergesuch', 'Abschluss'];
const MASSNAHME_STATUS = ['Geplant', 'Umsetzung', 'Abschluss', 'Verworfen'];
// «Beendet» = Abschluss oder Verworfen: keine Frist-Überwachung, keine Prüfpflicht in der Nachführung (ausser neu oder geändert)
const massnahmeBeendet = m => m.prozessstatus === 'Abschluss' || m.prozessstatus === 'Verworfen';
const HANDLUNGSFELDER = ['Übergeordnete Massnahmen / Strategien', 'Wärme- und Kälteversorgung', 'Energieeffizienz', 'Ausbaupfad erneuerbare Energien', 'andere'];
const AKTIVITAETSBEREICHE = ['Strategie / Planung', 'Information', 'Beratung', 'Förderung', 'Vorschrift', 'Vollzug', 'Vorbildfunktion'];
const PRIORITAETEN = ['Hoch', 'Mittel', 'Tief'];
// Wählbarer Wert statt einer Person bei «Berater/in Energieplanung»: bewusst keine externe Begleitung (steht zuoberst in der Auswahl).
const KEINE_EXTERNE_BEGLEITUNG = 'Aktuell keine externe Begleitung';
// Massnahmenfelder, die im Änderungsprotokoll der Nachführung verglichen werden (Status wird separat geführt)
const NF_MASS_FELDER = [
  ['name', 'Name'], ['esNr', 'ES-Nr.'], ['beschreibung', 'Beschreibung'], ['handlungsfeld', 'Handlungsfeld'], ['aktivitaetsbereich', 'Aktivitätsbereich'],
  ['prioritaet', 'Priorität'], ['startdatum', 'Startdatum'], ['faelligkeitsdatum', 'Fälligkeit'], ['budget', 'Budget'],
  ['verantwortlichkeit', 'Verantwortlichkeit'], ['bemerkungen', 'Bemerkungen']
];
function nfMassnahmeDetails(m) {
  const d = {};
  NF_MASS_FELDER.forEach(([k]) => { d[k] = (m[k] === undefined || m[k] === null || m[k] === '-') ? '' : String(m[k]); });
  return d;
}
// Dummy: Massnahmenangaben «früher» (einzelne Felder waren anders: Termin, Budget, Beschreibung)
function dummyDetailsZurueck(d) {
  const n = Object.assign({}, d);
  if (rand() < 0.3) {
    const r = rand(), due = parseSwissDate(d.faelligkeitsdatum), st = parseSwissDate(d.startdatum);
    if (r < 0.35 && due) n.faelligkeitsdatum = formatDate(addDays(due, -randomInt(30, 400)));
    else if (r < 0.6) n.budget = formatChf(randomInt(2, 400) * 500);
    else if (r < 0.8) n.beschreibung = (String(d.beschreibung).split('.')[0] || '') + '.';
    else if (st) n.startdatum = formatDate(addDays(st, randomInt(20, 200)));
  }
  return n;
}
const MASSNAHME_VORLAGEN = {
  'Übergeordnete Massnahmen / Strategien': [
    { name: 'Energieleitbild der Gemeinde', beschreibung: 'Erarbeitung eines übergeordneten Energie- und Klimaleitbilds für die Gemeinde.' },
    { name: 'Energieapéro für die Bevölkerung', beschreibung: 'Durchführung jährlicher Informationsanlässe zu Energiethemen.' },
    { name: 'Schulprojekt Energie und Klima', beschreibung: 'Sensibilisierungsprojekt an der Volksschule zum Thema Energie und Klima.' },
    { name: 'Newsletter Energieplanung', beschreibung: 'Regelmässige Information der Bevölkerung über den Stand der Energieplanung.' },
    { name: 'Controlling Energieplanung', beschreibung: 'Jährliches Monitoring und Controlling der Umsetzung der Energieplanungsmassnahmen.' }
  ],
  'Wärme- und Kälteversorgung': [
    { name: 'Fernwärmeverbund Zentrum', beschreibung: 'Ausbau des Fernwärmenetzes im Ortszentrum zur Ablösung fossiler Heizsysteme.' },
    { name: 'Wärmeverbund Schulanlage', beschreibung: 'Realisierung eines Wärmeverbunds für die Schulanlage und angrenzende Liegenschaften.' },
    { name: 'Abwärmenutzung ARA', beschreibung: 'Nutzung der Abwärme der Abwasserreinigungsanlage für ein lokales Wärmenetz.' },
    { name: 'Erdsondenfeld Neubaugebiet', beschreibung: 'Erschliessung eines Erdsondenfelds zur Wärmeversorgung des geplanten Neubaugebiets.' },
    { name: 'Ersatz Ölheizungen Gemeindebauten', beschreibung: 'Ersatz bestehender Ölheizungen in kommunalen Liegenschaften durch Wärmepumpen.' }
  ],
  'Energieeffizienz': [
    { name: 'Energetische Sanierung Gemeindeliegenschaften', beschreibung: 'Umsetzung energetischer Sanierungen an kommunalen Gebäuden.' },
    { name: 'Energieberatung für Hauseigentümer', beschreibung: 'Aufbau eines Beratungsangebots für energetische Sanierungen bei Privaten.' },
    { name: 'LED-Sanierung Strassenbeleuchtung', beschreibung: 'Umstellung der öffentlichen Strassenbeleuchtung auf LED-Technologie.' },
    { name: 'Minergie-Standard für Neubauten', beschreibung: 'Vorgabe des Minergie-Standards bei kommunalen Neubauprojekten.' }
  ],
  'Ausbaupfad erneuerbare Energien': [
    { name: 'Photovoltaik auf Gemeindebauten', beschreibung: 'Installation von Photovoltaikanlagen auf geeigneten kommunalen Dächern.' },
    { name: 'Solaroffensive Gewerbezone', beschreibung: 'Förderung von Photovoltaikanlagen in der Gewerbezone.' },
    { name: 'Speicherkonzept erneuerbarer Strom', beschreibung: 'Erarbeitung eines Konzepts für lokale Stromspeicherlösungen.' },
    { name: 'Potenzialstudie Biomasse', beschreibung: 'Abklärung des lokalen Potenzials zur energetischen Nutzung von Biomasse.' },
    { name: 'Kleinwasserkraft Gemeindebach', beschreibung: 'Prüfung der Realisierbarkeit eines Kleinwasserkraftwerks am Gemeindebach.' },
    { name: 'Potenzialabklärung Tiefengeothermie', beschreibung: 'Untersuchung des Tiefengeothermie-Potenzials im Gemeindegebiet.' }
  ],
  'andere': [
    { name: 'Ausbau Ladeinfrastruktur', beschreibung: 'Errichtung öffentlicher Ladestationen für Elektrofahrzeuge.' },
    { name: 'Förderung Langsamverkehr', beschreibung: 'Ausbau von Velowegen und Fussgängerzonen im Gemeindegebiet.' },
    { name: 'Mobilitätsmanagement Verwaltung', beschreibung: 'Einführung eines betrieblichen Mobilitätsmanagements für die Gemeindeverwaltung.' },
    { name: 'Elektrifizierung Gemeindefahrzeuge', beschreibung: 'Ersatz des kommunalen Fuhrparks durch Elektrofahrzeuge.' },
    { name: 'GEAK-Kampagne', beschreibung: 'Sensibilisierungskampagne zum Gebäudeenergieausweis der Kantone (GEAK).' },
    { name: 'Sanierungsverpflichtung Altbauten', beschreibung: 'Prüfung einer Sanierungsverpflichtung für ältere Gebäude im Baubewilligungsverfahren.' },
    { name: 'Energiekonzept Arealentwicklung', beschreibung: 'Erarbeitung eines Energiekonzepts für ein neues Wohn- und Gewerbeareal.' }
  ]
};

const NETTO_NULL_ZIELE = [
  'Netto-null Treibhausgasemissionen bis spätestens 2050 erreichen.',
  'Klimaneutrale Gemeindeverwaltung bis 2040 anstreben.',
  'Reduktion der CO2-Emissionen um 60 % bis 2035.',
  'Fossilfreie Wärmeversorgung im ganzen Gemeindegebiet bis 2045.',
  'Netto-null Ziel gemäss kantonaler Energiestrategie 2050.',
  'CO2-Neutralität der öffentlichen Gebäude bis 2035.',
  'Die Gemeinde verfolgt das Ziel, die Treibhausgasemissionen bis 2050 auf netto null zu senken.\nZwischenziele:\n- 2030: Reduktion der Emissionen um 40 % gegenüber 2020\n- 2040: Reduktion um 75 %, Gemeindeverwaltung und öffentliche Gebäude klimaneutral\n- 2050: Netto-null im gesamten Gemeindegebiet\nDie Fortschritte werden alle zwei Jahre im Rahmen des Energie- und Klimaberichts überprüft.',
  'Netto-null bis 2045, d. h. fünf Jahre früher als in der kantonalen Energiestrategie vorgesehen.\nMassgebend sind die Sektoren Wärme, Mobilität und Strom. Für die Wärmeversorgung gilt ein vollständiger Ausstieg aus Öl- und Gasheizungen bis 2040; der Ausbau der Fernwärme wird in der Energierichtplanung festgelegt.',
  'Die Gemeinde strebt Netto-null bis 2050 an.\nSchwerpunkte:\n- Ersatz fossiler Heizungen in Gemeindebauten bis 2035\n- Elektrifizierung des kommunalen Fuhrparks\n- Sensibilisierung und Beratung der Bevölkerung\nDer Stand wird jährlich im Gemeinderat berichtet.'
];
const ENERGIEEFFIZIENZ_ZIELE = [
  'Senkung des Energieverbrauchs pro Kopf um 30 % bis 2035.',
  'Sanierungsrate der Gebäude auf 2 % pro Jahr erhöhen.',
  'Energetische Vorbildfunktion der Gemeindebauten stärken.',
  'Reduktion des Wärmebedarfs im Gebäudepark um 25 %.',
  'Steigerung der Energieeffizienz in Gewerbe und Industrie.',
  'Minergie-Standard bei allen Neubauten verbindlich vorschreiben.',
  'Der Energieverbrauch pro Kopf wird bis 2035 um 30 % gesenkt.\nMassnahmenschwerpunkte:\n- Erhöhung der Sanierungsrate auf 2 % pro Jahr\n- Energetische Sanierung aller Gemeindeliegenschaften bis 2032\n- Ersatz ineffizienter Beleuchtung (Strassen, Schulhäuser, Sportanlagen)\n- Beratungsangebot für private Eigentümerschaften (Gebäudeenergieberatung plus)',
  'Der Wärmebedarf der Gebäude sinkt bis 2040 um 25 %.\nDazu werden Sanierungen von Gemeindebauten priorisiert, Eigentümerschaften beraten und Neubauten nach Minergie-Standard erstellt.',
  'Steigerung der Energieeffizienz in Gewerbe und Industrie durch Zielvereinbarungen mit den zehn grössten Verbrauchern.\nDie Gemeinde unterstützt Betriebe bei Abwärmenutzung und Prozessoptimierung und prüft die Einführung eines kommunalen Förderprogramms.'
];
const STROMPRODUKTION_ZIELE = [
  'Ausbau der Photovoltaik auf 50 % des Strombedarfs bis 2040.',
  'Deckung des Gemeindebedarfs durch erneuerbaren Strom bis 2035.',
  'Verdopplung der lokalen Solarstromproduktion bis 2030.',
  'Förderung von PV-Anlagen auf allen geeigneten Dachflächen.',
  'Eigenversorgungsgrad mit erneuerbarem Strom auf 40 % steigern.',
  'Ausbau erneuerbarer Stromproduktion um 5 GWh bis 2035.',
  'Bis 2040 deckt die lokale Photovoltaik-Produktion mindestens 50 % des Strombedarfs der Gemeinde.\nUmsetzung:\n- Alle geeigneten Dächer öffentlicher Gebäude werden bis 2030 mit PV-Anlagen ausgestattet\n- Beratung und Förderbeiträge für private Anlagen\n- Prüfung von Solaranlagen an Fassaden, Parkplätzen und Lärmschutzwänden\n- Gründung einer Energiegenossenschaft für Bürgerbeteiligungen',
  'Verdopplung der lokalen Solarstromproduktion bis 2030, Ausbau der Kleinwasserkraft am Gemeindebach (Potenzial ca. 1.2 GWh/a) und Prüfung von Biogas aus der regionalen Landwirtschaft.\nDie Eigenversorgung soll durch lokale Speicherlösungen und ein Zusammenschluss zum Eigenverbrauch (ZEV) in neuen Quartieren erhöht werden.',
  'Der lokale Erneuerbaren-Anteil am Strom steigt auf 40 %.\nGeplant sind PV-Anlagen auf Schul- und Sportanlagen sowie die Prüfung einer Freiflächenanlage im Gewerbegebiet.'
];

// Dummy-Daten für "Kontoinformationen Förderbeitrag" — Konto lautet immer auf die jeweilige Gemeinde.
const KONTO_STRASSEN = [
  'Hauptstrasse', 'Dorfstrasse', 'Kirchweg', 'Bahnhofstrasse', 'Schulhausstrasse',
  'Seestrasse', 'Ringstrasse', 'Gartenweg', 'Poststrasse', 'Rainweg'
];
const KONTO_BANKEN = [
  'Luzerner Kantonalbank', 'Luzerner Kantonalbank', 'Luzerner Kantonalbank',
  'PostFinance AG', 'Raiffeisenbank Sursee', 'UBS Switzerland AG'
];
function randomGemeindeAdresse(gemeinde) {
  const plz = (typeof findGemeindePlz === 'function' && findGemeindePlz(gemeinde)) || 6000;
  return `${pick(KONTO_STRASSEN)} ${randomInt(1, 58)}, ${plz} ${gemeinde}`;
}
function randomIban() {
  const block = () => String(randomInt(0, 9999)).padStart(4, '0');
  return `CH${randomInt(10, 99)} ${block()} ${block()} ${block()} ${block()} ${randomInt(0, 9)}`;
}

function makeEnergieplanung(id, gemeinde, status, extra) {
  return Object.assign({
    id, name: `Energieplanung ${gemeinde}`, typ: 'Kommunale Energieplanung',
    jahr: 2026, gemeinde, status,
    epaBeratung: {
      name: `EPA Beratung ${id}`,
      prozessstatus: status,
      beratungsperson: '-',
      datumBeratungsbeginn: '-',
      geplanterStart: '-',
      bedarfEnergierichtplan: '-',
      bedarfKoordination: '-',
      gebieteKoordinationsbedarf: '-',
      epaAbschluss: '-', beratungAbschluss: '-',   // Meilensteine: EPA Beratung abgeschlossen (→ Verabschiedung) / Beratung abgeschlossen (→ Abschluss)
      gesuchseingang: '-', auszahlungsbetrag: 7200, gesuchsNr: '-', energiestadt: '-', kommentar: '-'
    },
    konto: {
      kontoinhaber: '-', adresse: '-', iban: '-', bankname: '-',
      vermerk: `204071003 Kommunale Energieplanung`
    },
    energieplanungFelder: {
      verantwortlichkeit: '-', beraterEnergieplanung: '-', nettoNullZiel: '-', energieeffizienzZiel: '-', stromproduktionZiel: '-'
    },
    // Wiederkehrende Prüfpflicht (alle 4 Jahre: ab Beratungsbeginn bzw. letzter Nachführung, sofern Status Abschluss) — siehe naechstePruefungFor().
    pruefstatus: { letzteUeberpruefung: '-' },
    massnahmen: []
  }, extra || {});
}

const contacts = [
  { vorname: 'Mathias', nachname: 'Benz', organisation: 'Benz AG', email: 'mathias.benz@lu.ch' },
  { vorname: 'Sabine', nachname: 'Grüter', organisation: 'Grüter Elektroplanung AG', email: 'sabine.grueter@demo.com' },
  { vorname: 'Markus', nachname: 'Fischer', organisation: 'Fischer GmbH', email: 'markus.fischer@demo.com' },
  { vorname: 'Meinrad', nachname: 'Franzen', organisation: 'Franzen GmbH', email: 'meinrad.franzen@lu.ch' },
  { vorname: 'Pino', nachname: 'Merino', organisation: 'Gemeinde Adligenswil', email: 'pino.merino@adligenswil.ch', gemeindeKontakt: true },
  { vorname: 'Julia', nachname: 'Keller', organisation: 'Keller Consulting', email: 'julia.keller@demo.com' },
  { vorname: 'Sandro', nachname: 'Peter', organisation: 'Luzern', email: 'sandro.peter@lu.ch', gemeindeKontakt: true },
  { vorname: 'Beat', nachname: 'Krummenacher', organisation: 'Krummenacher Bauphysik GmbH', email: 'beat.krummenacher@demo.com' },
  { vorname: 'Roger', nachname: 'Meier', organisation: 'Meier Bau AG', email: 'roger.meier@demo.com' },
];
// Externe Beratungsfirmen (keine Gemeindeverwaltungen) — Pool für "Berater/in Energieplanung".
const externeBeraterKontakte = contacts.filter(c => !c.gemeindeKontakt);
// Fester Pool für die Dummy-Generierung (Kontakte, die später ergänzt werden, würden sonst die Zufallsauswahl verschieben)
const KONTAKT_POOL = contacts.slice();

let nextPlanungSeq = 846;
let nextMassnahmeSeq = 1000;

/* ---------------------- DUMMY-MASSNAHMEN GENERATOR ---------------------- */
/* ---------------------- STABILE DUMMY-DATEN (seeded Zufall) ---------------------- */
// Die Dummy-Daten werden deterministisch erzeugt: jede Energieplanung seedet den Zufallsgenerator mit ihrer ID,
// dadurch sehen die Daten nach jedem Reload identisch aus. Alle Datumswerte sind relativ zu diesem festen Referenzdatum
// (nicht zu "heute"), sonst würden sich die Daten täglich verschieben.
const DUMMY_REFERENZDATUM = new Date(2026, 10, 9);
let _rngState = 123456789;
function seedRng(key) { _rngState = hashStr(String(key)) || 1; }
function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rand() {   // mulberry32
  _rngState = (_rngState + 0x6D2B79F5) >>> 0;
  let t = _rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function randomInt(min, max) { return Math.floor(rand() * (max - min + 1)) + min; }
function pick(arr) { return arr[randomInt(0, arr.length - 1)]; }
function pad2(n) { return String(n).padStart(2, '0'); }
function formatDate(d) { return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`; }
function formatChf(n) { return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'")} CHF`; }
function formatChfAmount(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'"); }
function randomDate(yearFrom, yearTo) { return new Date(randomInt(yearFrom, yearTo), randomInt(0, 11), randomInt(1, 28)); }
function addDays(date, days) { const d = new Date(date); d.setDate(d.getDate() + days); return d; }
function addYears(date, years) { const d = new Date(date); d.setFullYear(d.getFullYear() + years); return d; }

function formatContactLabel(contact) {
  return contact.organisation !== '-' ? `${contact.vorname} ${contact.nachname} (${contact.organisation})` : `${contact.vorname} ${contact.nachname}`;
}

// "Verantwortlichkeit Gemeinde" muss immer eine Person der jeweiligen Gemeinde sein (Format "Vorname Nachname (Gemeinde)").
const GEMEINDE_VERANTWORTLICHE_VORNAMEN = ['Priska', 'Urs', 'Monika', 'Beat', 'Claudia', 'Werner', 'Silvia', 'Peter', 'Karin', 'Fabian', 'Andrea', 'Markus', 'Regula', 'Thomas', 'Esther', 'Roland', 'Barbara', 'Daniel', 'Jolanda', 'Martin', 'Sandra', 'Heinz', 'Corinne', 'Stefan', 'Judith', 'Reto', 'Verena', 'Marcel', 'Heidi', 'Patrick', 'Ruth', 'Adrian', 'Yvonne', 'Christian', 'Margrit', 'Dominik', 'Brigitte', 'Samuel', 'Nicole', 'Kurt'];
const GEMEINDE_VERANTWORTLICHE_NACHNAMEN = ['Steiner', 'Bucher', 'Wicki', 'Bühler', 'Kaufmann', 'Bättig', 'Lustenberger', 'Schwegler', 'Hodel', 'Zimmermann', 'Achermann', 'Amrein', 'Arnold', 'Baumann', 'Birrer', 'Brun', 'Burri', 'Dahinden', 'Duss', 'Estermann', 'Felder', 'Fischer', 'Galliker', 'Graf', 'Gut', 'Häfliger', 'Huber', 'Hunkeler', 'Jost', 'Koller', 'Kurmann', 'Meier', 'Müller', 'Niederberger', 'Peter', 'Portmann', 'Renggli', 'Schmid', 'Stalder', 'Troxler', 'Wüest', 'Zihlmann'];
// Für einzelne Gemeinden ist die zuständige Person fix vorgegeben (z.B. für Demo-Zwecke).
const GEMEINDE_VERANTWORTLICHE_FIX = { Buchrain: 'Hans Muster' };
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}
function slugify(str) { return String(str).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
function gemeindeKontaktFor(gemeinde) {
  const org = 'Gemeinde ' + gemeinde;
  let c = contacts.find(x => x.organisation === org);
  if (!c) {
    const fix = GEMEINDE_VERANTWORTLICHE_FIX[gemeinde];
    let vorname, nachname;
    if (fix) { const t = fix.split(' '); vorname = t[0]; nachname = t.slice(1).join(' '); }
    else {
      // Namen sollen im ganzen Kanton nicht doppelt vorkommen: ab dem Hash-Startwert weitersuchen, bis die Kombination frei ist (stabil bei jedem Reload).
      const nV = GEMEINDE_VERANTWORTLICHE_VORNAMEN.length, nN = GEMEINDE_VERANTWORTLICHE_NACHNAMEN.length;
      const vergeben = new Set(contacts.map(x => (x.vorname + ' ' + x.nachname).toLowerCase()));
      const h = hashString(gemeinde);
      for (let i = 0; i < nV * nN; i++) {
        const k = h + i * 7;   // grosse Schrittweite, damit benachbarte Gemeinden verschiedene Namen bekommen
        vorname = GEMEINDE_VERANTWORTLICHE_VORNAMEN[k % nV];
        nachname = GEMEINDE_VERANTWORTLICHE_NACHNAMEN[Math.floor(k / nV) % nN];
        if (!vergeben.has((vorname + ' ' + nachname).toLowerCase())) break;
      }
    }
    c = { vorname, nachname, organisation: org, email: slugify(vorname) + '.' + slugify(nachname) + '@' + slugify(gemeinde) + '.ch', gemeindeKontakt: true };
    contacts.push(c);
  }
  return c;
}
function verantwortlichePersonGemeinde(gemeinde) {
  return formatContactLabel(gemeindeKontaktFor(gemeinde));
}

// Zeitlicher Ablauf einer Energieplanung, passend zum Status (alles relativ zum Referenzdatum):
//  Entwurf (Beratung noch nicht gestartet) -> geplanter Start; Entwurf (Beratung läuft) -> Beratungsbeginn in der jüngeren Vergangenheit;
//  Verabschiedung -> Beratung weit fortgeschritten; Fördergesuch -> Gesuch in Vorbereitung oder beim Kanton;
//  Abschluss -> Gesuch eingereicht, Nachführung alle 4 Jahre ab Beratungsbeginn bzw. letzter Überprüfung.
function planProzess(p) {
  const today = new Date(DUMMY_REFERENZDATUM);
  const d = n => addDays(today, n);
  const plan = { today, status: p.status, gestartet: true, beginn: null, geplanterStart: null, gesuchseingang: null, letztePruefung: null };
  if (p.status === 'Entwurf') {
    if (rand() < 0.45) { plan.gestartet = false; plan.geplanterStart = d(randomInt(-400, 420)); }
    else plan.beginn = d(-randomInt(20, 320));
  } else if (p.status === 'Verabschiedung') {
    plan.beginn = d(-randomInt(150, 600));
  } else if (p.status === 'Fördergesuch') {
    plan.beginn = d(-randomInt(300, 900));
    if (rand() < 0.5) plan.gesuchseingang = d(-randomInt(10, 150));   // Gesuch liegt beim Kanton
  } else {   // Abschluss
    // Optionales Szenario (p.nfSzenario) für gezielt verteilte Nachführungs-Beispiele:
    //  ruhend = Frist in über 12 Monaten · offen = Frist in den nächsten 12 Monaten · faellig = Frist verstrichen, nie nachgeführt ·
    //  review = Frist verstrichen und Nachführung erfolgt (nächste Frist wieder in ferner Zukunft)
    const sz = p.nfSzenario;
    // Mehrere erledigte Nachführungen: [Alter Beratungsbeginn min, max (Tage), Anzahl Nachführungen]
    const mehr = { review3: [4670, 4970, 3], review4: [6135, 6355, 4], faellig3: [6025, 6390, 3], faellig1: [3000, 3300, 1] }[sz];
    const alter = mehr ? randomInt(mehr[0], mehr[1]) : sz === 'ruhend' ? randomInt(420, 1000) : sz === 'offen' ? randomInt(1160, 1420) : sz === 'faellig' ? randomInt(1500, 2150) : sz === 'review' ? randomInt(1700, 2300) : randomInt(420, 2300);
    plan.beginn = d(-alter);
    plan.gesuchseingang = addDays(plan.beginn, randomInt(120, 300));
    const vierJahre = addYears(plan.beginn, 4);
    const pruefen = sz === 'review' ? true : (!sz && rand() < 0.5);
    if (mehr) {
      // Nachführungen nacheinander: vorzeitig, rechtzeitig oder verspätet. Nächste Frist = Nachführung + 4 Jahre, bei Verspätung ursprüngliche Frist + 4 Jahre.
      plan.nachfuehrungen = [];
      let frist = addYears(plan.beginn, 4);
      const grenze = addDays(today, -30);
      for (let i = 0; i < mehr[2]; i++) {
        const r = rand();
        const off = r < 0.3 ? -randomInt(30, 300) : r < 0.65 ? randomInt(0, 60) : randomInt(40, 400);
        let dd = addDays(frist, off);
        if (dd > grenze) dd = grenze;
        plan.nachfuehrungen.push(dd);
        frist = dd <= frist ? addYears(dd, 4) : addYears(frist, 4);
      }
      plan.letztePruefung = plan.nachfuehrungen[plan.nachfuehrungen.length - 1];
    } else if (pruefen && vierJahre < today) plan.letztePruefung = addDays(vierJahre, randomInt(0, Math.max(0, Math.round((today - vierJahre) / 86400000))));
  }
  const basis = plan.beginn || plan.geplanterStart;
  p.jahr = basis.getFullYear();
  return plan;
}

function buildMassnahme(index, planung, plan) {
  const today = plan.today;
  const d = n => addDays(today, n);
  const handlungsfeld = pick(HANDLUNGSFELDER);
  const vorlage = pick(MASSNAHME_VORLAGEN[handlungsfeld]);

  // Status der Massnahme hängt vom Prozessstand der Energieplanung ab
  let prozessstatus = 'Geplant';
  if (planung.status === 'Fördergesuch') prozessstatus = rand() < 0.15 ? 'Umsetzung' : 'Geplant';
  else if (planung.status === 'Abschluss') {
    const jahre = (today - plan.beginn) / (365 * 86400000);
    const anteilAbschluss = Math.min(0.6, 0.12 * jahre), r = rand();
    prozessstatus = r < anteilAbschluss ? 'Abschluss' : r < anteilAbschluss + 0.35 ? 'Umsetzung' : 'Geplant';
  }

  // Start-/Fälligkeitsdatum passend zum Massnahmenstatus: Geplant = Start in der Zukunft, Umsetzung = läuft (ein Teil überfällig),
  // Abschluss = vollständig in der Vergangenheit. Mehrjährige Massnahmen ergeben sich aus der Laufzeit.
  const frueh = addDays(plan.beginn || today, 30);
  const spanTage = Math.max(1, Math.round((d(-30) - frueh) / 86400000));
  let start, due;
  if (prozessstatus === 'Geplant') {
    start = rand() < 0.1 ? d(-randomInt(10, 90)) : d(randomInt(30, 540));
    due = addDays(start, randomInt(150, 1000));
  } else if (prozessstatus === 'Umsetzung') {
    start = frueh <= d(-30) ? addDays(frueh, randomInt(0, spanTage)) : d(-randomInt(10, 60));
    due = rand() < 0.2 ? d(-randomInt(10, 150)) : d(randomInt(30, 900));
    if (due <= start) due = addDays(start, randomInt(60, 300));
  } else {
    start = frueh <= d(-150) ? addDays(frueh, randomInt(0, Math.max(0, spanTage - 120))) : d(-300);
    due = addDays(start, randomInt(90, 700));
    if (due > d(-5)) due = d(-randomInt(5, 120));
    if (due <= start) start = addDays(due, -randomInt(60, 200));
  }
  // Umsetzungszeitraum aus Start und Ende ableiten: einjährig ("2026") oder mehrjährig ("2026–2028")
  const y1 = start.getFullYear(), y2 = Math.max(due.getFullYear(), y1);
  const umsetzungszeitraum = y1 === y2 ? String(y1) : `${y1}–${y2}`;

  const contact = rand() < 0.8 ? pick(KONTAKT_POOL) : null;
  const massnahme = {
    id: `M-${nextMassnahmeSeq++}`,
    esNr: rand() < 0.85 ? `${randomInt(1, 5)}.${randomInt(1, 4)}.${index + 1}` : '-',
    name: vorlage.name,
    prozessstatus,
    ausEpa: pick(['Ja', 'Ja', 'Ja', 'Nein']),
    beschreibung: vorlage.beschreibung,
    handlungsfeld,
    aktivitaetsbereich: pick(AKTIVITAETSBEREICHE),
    prioritaet: rand() < 0.75 ? pick(PRIORITAETEN) : '-',
    umsetzungszeitraum,
    startdatum: formatDate(start),
    faelligkeitsdatum: formatDate(due),
    budget: rand() < 0.9 ? formatChf(randomInt(2, 400) * 500) : '-',
    verantwortlichkeit: contact ? formatContactLabel(contact) : '-',
    bemerkungen: '-'
  };
  // Einzelne geplante Massnahmen wurden verworfen (aus einem Hash, damit sich die übrigen Dummy-Daten nicht verschieben)
  if (massnahme.prozessstatus === 'Geplant' && hashStr(planung.id + '|verworfen|' + index) % 100 < 6) massnahme.prozessstatus = 'Verworfen';
  // Pflichtangaben (wie im Massnahmenformular) sind in den Dummy-Daten immer ausgefüllt. Das Budget ist seit 2026-12-07 optional, die Dummy-Daten füllen es trotzdem. Der Ersatzwert kommt aus einem Hash (nicht aus rand()), damit sich die übrigen Dummy-Daten nicht verschieben.
  if (massnahme.budget === '-') massnahme.budget = formatChf(((hashStr(planung.id + '|' + index) % 398) + 2) * 500);
  // Geografische Markierung (Punkt / Linie / Kurve / Fläche) nur bei ortsgebundenen Massnahmen, innerhalb der Gemeinde der Planung (siehe dummy-massnahmen-geometrien.js)
  massnahme.geometrie = typeof erzeugeMassnahmeGeometrie === 'function'
    ? erzeugeMassnahmeGeometrie(massnahme, String(planung.gemeinde).split(',').map(g => g.trim()))
    : null;
  return massnahme;
}

function buildMassnahmen(planung, plan) {
  let count;
  if (planung.status === 'Entwurf') count = plan.gestartet ? randomInt(2, 10) : 0;   // in der Beratung entsteht das Massnahmenprogramm
  else if (planung.status === 'Verabschiedung') count = randomInt(6, 20);
  else count = randomInt(8, 25);
  const list = [];
  for (let i = 0; i < count; i++) list.push(buildMassnahme(i, planung, plan));
  return list;
}

// Beispielkommentare fürs Kommentarfeld im Bereich "Gesuch (intern)" — Grossteil der Gesuche
// bleibt unkommentiert, ein Teil trägt kurze Jahres-Korrekturen oder längere Notizen (wie im
// bisherigen Excel-Tracking üblich).
const EPA_KOMMENTAR_BEISPIELE = [
  '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-',
  'EPA vorgelagert zum ES-Prozess',
  'EPA vorgelagert zum ES-Prozess',
  'EPA vorgelagert zum ES-Prozess',
  'EPA vorgelagert zum ES-Prozess. Rezertifizierung wird aufs 2027 verschoben.',
  '2027 statt 2028',
  '2026 i.O.',
  '2025 i.O.',
  '2026 i.O.',
  '2027 i.O.',
  '2025 i.O.',
  '2025 statt 2027',
  '2025 statt 2026',
  '2025 statt 2026',
  '2025 statt 2026',
  '2024 statt 2026',
  'nicht 2024; Reaudit war im Sommer 2024',
  'Die Gmd. Ballwil wird anfangs Dez. 24 definitiv das Budget bewilligen damit wir u.a. eine EPA-Beratung im 2025 durchführen können (neben einem «Reaudit Energiestadt im Mai 2026»).',
  'wir sind da an der Erarbeitung eines Leitbilds hinsichtlich dem Reaudit, welches ja nächstes Jahr startet.',
  'die Gemeinde ist motiviert die EPA-Beratung vor der Festlegung ihrer neuer Legislaturziele anzugehen',
  '2025 statt 2024: Bemerkung Clara: Wegen Ortsplanungsrevision bleibt 2024',
  '2028 statt 2024; Bemerkung Clara: Gemeinde möchte Lärmrisikogebiete zeitnah koordinieren, daher bleibt 2024; Rückmeldung Moritz: GR muss noch Energie- und Klimastrategie beraten, daher 2025 statt 2024',
  '2026 statt 2025; Bemerkung Clara: Wegen Ortsplanungsrevision bleibt 2025',
  '2027 statt 2025; Bemerkung Clara: Wegen Ortsplanungsrevision bleibt 2025',
  'Gemeinde möchte vorwärts machen',
  'Gemeinde möchte vorwärts machen',
  'Nachgelagert an EPA wird nun eine räumliche Energieplanung erarbeitet',
];

// Zähler für die Gesuchs-Nr. (Jahr + dreistellige Laufnummer je Jahr, z.B. 2026011)
const gesuchsLaufNrByYear = {};
function nextGesuchsNr(jahr) {
  gesuchsLaufNrByYear[jahr] = (gesuchsLaufNrByYear[jahr] || 0) + 1;
  return Number(`${jahr}${String(gesuchsLaufNrByYear[jahr]).padStart(3, '0')}`);
}

// Füllt die Detailfelder passend zum Prozessstand (siehe planProzess): Angaben, die in einer Phase noch nicht anfallen, bleiben leer.
function fillPlanungDetails(planung, plan) {
  const s = planung.status;
  const lead = planung.gemeinde.split(',')[0].trim();
  const eb = planung.epaBeratung;
  const nachEntwurf = s !== 'Entwurf';                       // Beratung abgeschlossen / Gemeinderat hat verabschiedet
  const gesuchPhase = s === 'Fördergesuch' || s === 'Abschluss';
  const jn = anteil => (rand() < anteil ? pick(['Ja', 'Nein']) : '-');   // Entwurf: Fragen erst teilweise beantwortet
  const gesuchsJahr = plan.gesuchseingang ? plan.gesuchseingang.getFullYear() : null;

  // EPA-Beratung
  eb.geplanterStart = String((plan.geplanterStart || plan.beginn).getFullYear());   // Jahresplanung: in den Dummy-Daten immer gesetzt (geplanter Start bzw. Jahr des Beratungsbeginns)
  if (plan.gestartet) {
    eb.beratungsperson = formatContactLabel(pick(KONTAKT_POOL));
    eb.datumBeratungsbeginn = formatDate(plan.beginn);
    const anteil = nachEntwurf ? 1 : 0.6;
    eb.bedarfEnergierichtplan = jn(anteil);
    eb.bedarfKoordination = jn(anteil);
    eb.gebieteKoordinationsbedarf = jn(anteil);
  }
  eb.auszahlungsbetrag = rand() < 0.85 ? 7200 : pick([6000, 6500, 7800, 8200, 9000]);
  if (plan.gesuchseingang) {
    eb.gesuchseingang = formatDate(plan.gesuchseingang);
    eb.gesuchsNr = Number(`${gesuchsJahr}${String(planung.id).replace(/[^0-9]/g, '')}`);   // Jahr + ID, wie der Vorschlag im Tab "Kontrolle"
  }
  // Meilensteine für die Zeitleiste. Bewusst aus dem Planungs-ID abgeleitet (nicht über rand()), damit die übrigen Dummy-Daten unverändert bleiben.
  const bruch = salt => (hashStr(planung.id + salt) % 1000) / 1000;
  if (plan.gestartet && plan.beginn && s !== 'Entwurf') {
    const ende = addDays(plan.gesuchseingang || plan.today, -7);
    const spanMs = Math.max(0, ende - plan.beginn);
    eb.epaAbschluss = formatDate(new Date(plan.beginn.getTime() + spanMs * (0.35 + 0.5 * bruch('epa'))));
  }
  if (s === 'Abschluss' && plan.gesuchseingang) {
    const d = addDays(plan.gesuchseingang, 14 + Math.floor(bruch('abschluss') * 76));
    eb.beratungAbschluss = formatDate(d < plan.today ? d : addDays(plan.today, -1));
  }
  eb.energiestadt = pick(['Ja', 'Nein', 'Nein']);
  if (gesuchPhase || plan.gestartet) eb.kommentar = pick(EPA_KOMMENTAR_BEISPIELE);

  // Energieplanung: zuständige Personen und Ziele
  const ef = planung.energieplanungFelder;
  planung.gemeinde.split(',').forEach(g => gemeindeKontaktFor(g.trim()));   // Gemeindekontakte für das Dropdown sicherstellen
  if (plan.gestartet || rand() < 0.5) ef.verantwortlichkeit = verantwortlichePersonGemeinde(lead);
  if (plan.gestartet) ef.beraterEnergieplanung = formatContactLabel(pick(externeBeraterKontakte));
  if (plan.gestartet && hashStr(planung.id + 'beraterKeine') % 100 < 15) ef.beraterEnergieplanung = KEINE_EXTERNE_BEGLEITUNG;   // einzelne Planungen ohne externe Begleitung
  const zielAnteil = nachEntwurf ? 1 : (plan.gestartet ? 0.5 : 0);   // Ziele entstehen im Lauf der Beratung
  // Ziele: zwei Drittel mehrzeilig (Aufzählungen, Zwischenziele), ein Drittel einzeilig
  const pickZiel = liste => {
    const mehr = liste.filter(z => z.includes('\n')), ein = liste.filter(z => !z.includes('\n'));
    return rand() < 0.66 ? pick(mehr) : pick(ein);
  };
  if (rand() < zielAnteil) ef.nettoNullZiel = pickZiel(NETTO_NULL_ZIELE);
  if (rand() < zielAnteil) ef.energieeffizienzZiel = pickZiel(ENERGIEEFFIZIENZ_ZIELE);
  if (rand() < zielAnteil) ef.stromproduktionZiel = pickZiel(STROMPRODUKTION_ZIELE);

  // Konto: erst bei der Vorbereitung des Fördergesuchs erfasst
  if (gesuchPhase) {
    Object.assign(planung.konto, {
      kontoinhaber: `Gemeinde ${lead}${/region/i.test(planung.typ) ? ' (federführend)' : ''}`,
      adresse: randomGemeindeAdresse(lead),
      iban: randomIban(),
      bankname: pick(KONTO_BANKEN),
    });
  }

  // Wiederkehrende Überprüfung (nur Abschluss): letzte Überprüfung, falls die 4-Jahres-Frist schon einmal erreicht wurde
  if (plan.letztePruefung) planung.pruefstatus.letzteUeberpruefung = formatDate(plan.letztePruefung);
}

// Erzeugt für eine Energieplanung alle Dummy-Daten reproduzierbar (Seed = ID): Prozessstand, Angaben und Massnahmen.
function generiereProzessDaten(p) {
  seedRng(p.id);
  const plan = planProzess(p);
  fillPlanungDetails(p, plan);
  p.massnahmen = buildMassnahmen(p, plan);
  if (plan.letztePruefung) { dummyFaelligkeitenNachNachfuehrung(p, plan.letztePruefung); erzeugeNachfuehrungHistorie(p, plan); }
}
// Bei der Nachführung muss jede nicht abgeschlossene Massnahme eine Fälligkeit ab dem Tag der Nachführung haben. Der Ersatzwert kommt aus einem Hash (nicht aus rand()).
function dummyFaelligkeitenNachNachfuehrung(p, letzte) {
  p.massnahmen.forEach(m => {
    if (massnahmeBeendet(m)) return;
    const due = parseSwissDate(m.faelligkeitsdatum), st = parseSwissDate(m.startdatum);
    if (!due || due >= letzte) return;
    let neu = addDays(letzte, 30 + (hashStr(m.id) % 700));
    if (st && neu <= st) neu = addDays(st, 30);
    m.faelligkeitsdatum = formatDate(neu);
    const y1 = st ? st.getFullYear() : neu.getFullYear(), y2 = Math.max(neu.getFullYear(), y1);
    m.umsetzungszeitraum = y1 === y2 ? String(y1) : y1 + '–' + y2;
  });
}
// Bereits erfolgte Nachführung: Protokolleintrag mit Person und Stand von damals (Ziele, Massnahmenstatus), damit Zeitleiste
// und «Seit der letzten Nachführung» realistische Daten haben. Bewusst ohne NF_FELDER/nfSnapshot (werden erst später definiert).
function erzeugeNachfuehrungHistorie(p, plan) {
  if (plan.nachfuehrungen && plan.nachfuehrungen.length > 1) { erzeugeMehrfachHistorie(p, plan); return; }
  const ef = p.energieplanungFelder;
  const von = (ef.beraterEnergieplanung && ef.beraterEnergieplanung !== '-' && ef.beraterEnergieplanung !== KEINE_EXTERNE_BEGLEITUNG ? ef.beraterEnergieplanung : ef.verantwortlichkeit || 'Admin').replace(/ \(.*$/, '');   // Vor- und Nachname ohne die Organisation in Klammern
  const keys = ['verantwortlichkeit', 'beraterEnergieplanung', 'nettoNullZiel', 'energieeffizienzZiel', 'stromproduktionZiel'];
  const felder = {};
  keys.forEach(k => { felder[k] = ef[k] && ef[k] !== '-' ? ef[k] : ''; });
  // Stand damals: ein Teil der Angaben/Ziele war anders formuliert oder noch leer
  let geaendert = 0;
  ['nettoNullZiel', 'energieeffizienzZiel', 'stromproduktionZiel'].forEach(k => { if (rand() < 0.3) { felder[k] = rand() < 0.5 ? '' : pick(k === 'nettoNullZiel' ? NETTO_NULL_ZIELE : k === 'energieeffizienzZiel' ? ENERGIEEFFIZIENZ_ZIELE : STROMPRODUKTION_ZIELE); if (felder[k] !== (ef[k] && ef[k] !== '-' ? ef[k] : '')) geaendert++; } });
  // Massnahmen damals: manche weiter hinten im Prozess, ein, zwei erst seither hinzugekommen
  const massnahmen = {};
  const vorher = { 'Abschluss': 'Umsetzung', 'Umsetzung': 'Geplant' };
  p.massnahmen.forEach((m, i) => {
    if (i >= 3 && rand() < 0.2) return;   // damals noch nicht erfasst
    massnahmen[m.id] = rand() < 0.4 && vorher[m.prozessstatus] ? vorher[m.prozessstatus] : m.prozessstatus;
  });
  p.nfBasisAnzahl = 0; p.nfLegacyDatum = null;
  const namen = {}, details = {};
  p.massnahmen.forEach(m => { if (m.id in massnahmen) { namen[m.id] = m.name; details[m.id] = dummyDetailsZurueck(nfMassnahmeDetails(m)); } });
  p.nfHistorie = [{ datum: formatDate(plan.letztePruefung), von, aenderungen: geaendert, massnahmen: Object.keys(massnahmen).length, stand: { felder, massnahmen, namen, details } }];
}
// Mehrere erledigte Nachführungen: Stände rückwärts aus dem heutigen Zustand ableiten (früher weniger Massnahmen, frühere Status, andere Ziele/Personen/Termine)
function erzeugeMehrfachHistorie(p, plan) {
  const ef = p.energieplanungFelder, daten = plan.nachfuehrungen, n = daten.length;
  const keys = ['verantwortlichkeit', 'beraterEnergieplanung', 'nettoNullZiel', 'energieeffizienzZiel', 'stromproduktionZiel'];
  const pool = { nettoNullZiel: NETTO_NULL_ZIELE, energieeffizienzZiel: ENERGIEEFFIZIENZ_ZIELE, stromproduktionZiel: STROMPRODUKTION_ZIELE };
  const vorher = { 'Abschluss': 'Umsetzung', 'Umsetzung': 'Geplant' };
  const nameOnly = v => String(v).replace(/ \(.*$/, '');
  const stand = { felder: {}, massnahmen: {}, namen: {}, details: {} };
  keys.forEach(k => { stand.felder[k] = ef[k] && ef[k] !== '-' ? ef[k] : ''; });
  p.massnahmen.forEach(m => { stand.massnahmen[m.id] = m.prozessstatus; stand.namen[m.id] = m.name; stand.details[m.id] = nfMassnahmeDetails(m); });
  const stds = new Array(n);
  let archiv = 0;
  for (let k = n - 1; k >= 0; k--) {
    // Stand zum Zeitpunkt der Nachführung k = Stand der späteren Nachführung, aber früher war einiges anders
    const neuS = { felder: Object.assign({}, stand.felder), massnahmen: Object.assign({}, stand.massnahmen), namen: Object.assign({}, stand.namen), details: {} };
    Object.keys(stand.details).forEach(id => { neuS.details[id] = Object.assign({}, stand.details[id]); });
    keys.forEach(key => {
      if (rand() >= (k === n - 1 ? 0.2 : 0.35)) return;
      if (key === 'verantwortlichkeit') neuS.felder[key] = formatContactLabel(pick(KONTAKT_POOL));
      else if (key === 'beraterEnergieplanung') neuS.felder[key] = rand() < 0.4 ? KEINE_EXTERNE_BEGLEITUNG : formatContactLabel(pick(KONTAKT_POOL));
      else neuS.felder[key] = rand() < 0.3 ? '' : pick(pool[key]);
    });
    Object.keys(neuS.massnahmen).forEach((id, i) => {
      if (k < n - 1 && i >= 2 && rand() < 0.18) { delete neuS.massnahmen[id]; delete neuS.namen[id]; delete neuS.details[id]; return; }   // damals noch nicht erfasst
      if (rand() < 0.35 && vorher[neuS.massnahmen[id]]) neuS.massnahmen[id] = vorher[neuS.massnahmen[id]];
      if (neuS.details[id]) neuS.details[id] = dummyDetailsZurueck(neuS.details[id]);
    });
    // Massnahmen, die es damals gab und später nicht mehr (entfernt/verworfen)
    if (k < n - 1 && rand() < 0.5) {
      const v = pick(MASSNAHME_VORLAGEN[pick(HANDLUNGSFELDER)]);
      const id = 'M-A' + (++archiv);
      neuS.massnahmen[id] = pick(['Geplant', 'Umsetzung']); neuS.namen[id] = v.name;
      neuS.details[id] = { name: v.name, esNr: '', beschreibung: v.beschreibung, handlungsfeld: '', aktivitaetsbereich: '', prioritaet: '', startdatum: '', faelligkeitsdatum: '', budget: '', verantwortlichkeit: '', bemerkungen: '' };
    }
    stds[k] = neuS;
    Object.assign(stand, neuS);
  }
  const personen = [ef.verantwortlichkeit, ef.beraterEnergieplanung].filter(v => v && v !== '-' && v !== KEINE_EXTERNE_BEGLEITUNG);
  const zaehleFelder = (a, b) => keys.filter(key => (a[key] || '') !== (b[key] || '')).length;
  const eintraege = stds.map((st, k) => ({
    datum: formatDate(daten[k]),
    von: nameOnly(personen.length && rand() < 0.7 ? pick(personen) : formatContactLabel(pick(KONTAKT_POOL))),
    aenderungen: k > 0 ? zaehleFelder(st.felder, stds[k - 1].felder) : 0,
    massnahmen: Object.keys(st.massnahmen).length,
    stand: st
  }));
  p.nfBasisAnzahl = 0; p.nfLegacyDatum = null;
  p.nfHistorie = eintraege.reverse();   // neueste zuerst
}

const planungen = [
  makeEnergieplanung('EP-844', 'Adligenswil', 'Fördergesuch'),
  makeEnergieplanung('EP-713', 'Aesch', 'Abschluss', { nfSzenario: 'faellig' }),   // Nachführung fällig und bereits in Bearbeitung (siehe dummy-planungen-luzern.js)
  makeEnergieplanung('EP-842', 'Alberswil', 'Abschluss', { nfSzenario: 'faellig1' }),   // 1 Nachführung erledigt, 2. Nachführung fällig und in Bearbeitung
  makeEnergieplanung('EP-838', 'Ballwil', 'Entwurf'),
  makeEnergieplanung('EP-839', 'Buchrain', 'Abschluss'),
  makeEnergieplanung('EP-772', 'Buttisholz', 'Entwurf'),
];
planungen.forEach(generiereProzessDaten);

/* ---------------------- APP STATE ---------------------- */

const state = {
  tab: 'planungen',
  view: 'list',            // list | detail | contactForm
  planungId: null,
  planungTab: 'grunddaten', // grunddaten | epa | nachfuehrung | massnahmen | konto | kontrolle (Sub-Tabs in der Planungsdetailansicht)
  planungDetailsMode: 'view', // view | edit — Zustand des Planungsdetails-Tabs
  planungKontrolleMode: 'view', // view | edit — Zustand des Kontrolle-Tabs (nur Admin)
  nfKontoHinweis: false, // true: Formular zeigt, welche Kontoinfos für die Nachführung noch fehlen
  planungPendingStatus: null, // Zielstatus, wenn ein Stepper-Klick wegen fehlender Pflichtfelder ins Bearbeiten-Formular geleitet hat
  massnahmeId: null,
  mdMode: null,            // null (leer) | view | edit | new — Zustand des Massnahmen-Detailpanels rechts
  contactIndex: null,
  collapsed: {},           // section-id -> bool
  list: { search: '', filter: '', sortField: 'gemeinde', sortDir: 'asc' },
  massList: { search: '', filter: '', sortField: 'id', sortDir: 'asc', selected: new Set() },
  bulkEdit: { field: 'prozessstatus', value: 'Geplant' },
  contactList: { search: '', sortField: 'name', sortDir: 'asc', selected: new Set() },
  layoutMode: 'split',     // map | split | data
  role: 'Admin',  // Admin (default) | Energieberater | Gemeinde  — Rolle der angemeldeten Person
  personaId: 'admin',  // angemeldete Person (siehe rollenPersonas)
  benutzer: null,      // Kontakt-Anzeigename der angemeldeten Person (null = Admin)
  reportView: null,        // null (Menü) | planungen | ueberfaellig | budget | kontakte
  reportSort: {
    planungen: { field: 'id', dir: 'asc' },
    epaMasterplan: { field: 'gemeinde', dir: 'asc' },
    ueberfaellig: { field: 'faelligkeitsdatum', dir: 'asc' },
    budget: { field: 'budget', dir: 'desc' },
    kontakte: { field: 'name', dir: 'asc' },
  },
};

const BULK_FIELD_LABELS = { prozessstatus: 'Prozessstatus', prioritaet: 'Priorität', umsetzungszeitraum: 'Umsetzungszeitraum' };

const $panel = document.getElementById('panel-content');

function val(v) { return (v === undefined || v === null || v === '') ? '-' : v; }
function findPlanung(id) { return planungen.find(p => p.id === id); }
function findMassnahme(planung, id) { return planung.massnahmen.find(m => m.id === id); }

/* ---------------------- TOAST ---------------------- */
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------------------- TABS ---------------------- */
function setActiveTabButton(tabName) {
  document.querySelectorAll('.panel-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
}
document.querySelectorAll('.panel-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    setActiveTabButton(btn.dataset.tab);
    state.tab = btn.dataset.tab;
    if (state.tab === 'planungen') { state.view = 'list'; }
    render();
  });
});

document.querySelectorAll('[data-toast]').forEach(el => {
  el.addEventListener('click', () => toast(el.dataset.toast));
});

/* ---------------------- ROLLEN-SWITCHER (AVATAR) ---------------------- */
const $avatarBtn = document.getElementById('avatar-btn');
const $roleMenu = document.getElementById('role-menu');

function updateAvatar() {
  const pe = state.personaId === 'admin' ? { name: 'Admin', initials: 'A' } : (rollenPersonas().find(x => x.id === state.personaId) || { name: 'Admin', initials: 'A' });
  document.getElementById('avatar-initials').textContent = pe.initials;
  document.getElementById('user-name').textContent = pe.name;
  $avatarBtn.title = 'Angemeldet als ' + pe.name;
  document.querySelectorAll('#role-menu .role-menu-item').forEach(b => b.classList.toggle('active', b.dataset.persona === state.personaId));
}
// Menü mit Admin und einigen Demo-Personen (aus der Zugriffsverwaltung)
function renderRoleMenu() {
  const check = '<svg class="role-menu-check" viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 20.6 7.4 19.2 6z"/></svg>';
  $roleMenu.innerHTML = '<div class="role-menu-label">Benutzer wechseln</div>' + rollenPersonas().map(pe =>
    '<button class="role-menu-item' + (pe.id === state.personaId ? ' active' : '') + '" data-persona="' + escapeAttr(pe.id) + '">' +
    '<span class="role-menu-item-text"><span class="role-menu-item-name">' + escapeHtml(pe.name) + '</span><span class="role-menu-item-sub">' + escapeHtml(pe.sub) + '</span></span>' + check + '</button>').join('');
}
function wechsleBenutzer(id) {
  const pe = rollenPersonas().find(x => x.id === id);
  if (!pe) return;
  state.personaId = pe.id; state.role = pe.role; state.benutzer = pe.key;
  updateAvatar();
  $roleMenu.hidden = true;
  toast('Angemeldet als ' + pe.name + ' (' + pe.rolleText + ')');
  // Ist die geöffnete Planung für die Person nicht sichtbar, zurück zur Liste
  const offen = state.view === 'detail' && state.planungId && findPlanung(state.planungId);
  if (offen && !planungDarfSehen(offen)) { state.view = 'list'; state.planungId = null; }
  if (state.tab === 'zugriff' && pe.role !== 'Admin') state.tab = 'planungen';
  setActiveTabButton(state.tab);
  render();
  karteFachlayerBerechtigungNeu();
}

$avatarBtn.addEventListener('click', e => {
  e.stopPropagation();
  if ($roleMenu.hidden) renderRoleMenu();
  $roleMenu.hidden = !$roleMenu.hidden;
});
$roleMenu.addEventListener('click', e => {
  e.stopPropagation();
  const btn = e.target.closest('[data-persona]');
  if (btn) wechsleBenutzer(btn.dataset.persona);
});
document.addEventListener('click', () => { $roleMenu.hidden = true; });
updateAvatar();

/* ---------------------- ANWENDUNGEN-SWITCHER (VERSIONEN) ---------------------- */
document.querySelectorAll('#version-switch [data-nav]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.classList.contains('active')) return;
    window.location.href = btn.dataset.nav;
  });
});

/* ---------------------- ANSICHT: KARTE / BEIDES / DATEN ---------------------- */
const $appBody = document.querySelector('.app-body');
const $sidePanel = document.querySelector('.side-panel');
let panelWidth = 840;
var panelBreiteGesetzt = false;   // true, sobald die Breite per Splitter oder URL festgelegt wurde (dann steht sie als pw= in der URL)
$sidePanel.style.minWidth = '0';
$sidePanel.style.maxWidth = 'none';

document.querySelectorAll('#view-toggle [data-view-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    state.layoutMode = btn.dataset.viewMode;
    document.querySelectorAll('#view-toggle [data-view-mode]').forEach(b => b.classList.toggle('active', b === btn));
    $appBody.className = `app-body mode-${state.layoutMode}`;
    $sidePanel.style.width = state.layoutMode === 'split' ? `${panelWidth}px` : '';
    if (state.layoutMode !== 'data') setTimeout(() => map.invalidateSize(), 0);
  });
});

/* ---------------------- SPLITTER: DATENPANEL-BREITE ---------------------- */
const $resizer = document.getElementById('panel-resizer');
$sidePanel.style.width = `${panelWidth}px`;

$resizer.addEventListener('mousedown', e => {
  e.preventDefault();
  $resizer.classList.add('dragging');
  document.body.style.userSelect = 'none';
  document.body.style.cursor = 'col-resize';

  const onMouseMove = ev => {
    const min = 420;
    const max = Math.max(min, Math.round(window.innerWidth * 0.8));
    panelWidth = Math.min(max, Math.max(min, window.innerWidth - ev.clientX));
    panelBreiteGesetzt = true;
    $sidePanel.style.width = `${panelWidth}px`;
  };
  const onMouseUp = () => {
    $resizer.classList.remove('dragging');
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    map.invalidateSize();
    if (typeof urlReady !== 'undefined' && urlReady) history.replaceState(null, '', stateToHash());
  };
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
});

/* ---------------------- RENDER ROOT ---------------------- */
function render() {
  const kg = document.getElementById('karte-gruppe-titel'); if (kg) kg.textContent = state.role === 'Admin' ? 'Meine Energieplanungen' : meineTitel();
  updateGemeindeKarte();
  if (state.tab === 'planungen') {
    if (state.view === 'list') renderPlanungList();
    else if (state.view === 'detail') renderPlanungDetail();
  } else if (state.tab === 'kontakte') {
    if (state.view === 'contactForm') renderContactForm();
    else renderContactList();
  } else if (state.tab === 'zugriff') {
    renderZugriff();
  } else if (state.tab === 'reporting') {
    renderReporting();
  }
}

/* ---------------------- LIST: AKTUELLE PLANUNGEN ---------------------- */
function getFilteredPlanungen() {
  let list = planungen.filter(planungDarfSehen);   // Nicht-Admins sehen nur Planungen ihrer freigeschalteten Gemeinden
  const q = state.list.search.trim().toLowerCase();
  if (q) {
    list = list.filter(p =>
      p.id.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      String(p.jahr).includes(q) ||
      p.gemeinde.toLowerCase().includes(q) ||
      (p.regionName || '').toLowerCase().includes(q)
    );
  }
  if (state.list.filter) {
    list = list.filter(p => prozessSchrittFor(p).key === state.list.filter);
  }
  const field = state.list.sortField;
  const dir = state.list.sortDir === 'desc' ? -1 : 1;
  list.sort((a, b) => {
    if (field === 'jahr') return (a.jahr - b.jahr) * dir;
    if (field === 'termin') {
      const ta = terminFor(a), tb = terminFor(b);
      if (!ta && !tb) return 0;
      if (!ta) return 1;
      if (!tb) return -1;
      return (ta - tb) * dir;
    }
    if (field === 'status') {
      // Reihenfolge wie im Prozess: EPA-Beratung (Entwurf, Verabschiedung, Fördergesuch) -> Förderung -> Nachführung
      const ka = prozessSchrittFor(a).nr, kb = prozessSchrittFor(b).nr;
      return (ka - kb) * dir || a.id.localeCompare(b.id);
    }
    // Sortiert wird nach dem, was in der Liste steht (bei regionalen Planungen der Regionsname)
    const key = p => String(field === 'gemeinde' ? (p.regionName || p.gemeinde) : p[field]);
    return key(a).localeCompare(key(b), 'de', { numeric: true, sensitivity: 'base' }) * dir || a.id.localeCompare(b.id);
  });
  return list;
}

/* ---------------------- PROZESSSCHRITT-BADGE (Status-Spalte der Liste) ---------------------- */
// Fälligkeit: aktuell nur die wiederkehrende Überprüfung (Prüfpflicht) im Status Abschluss, sonst kein Termin.
// Kurzform des Planungstyps für die Liste: "Kommunale Energieplanung" -> "kommunal", "Regionale Energieplanung" -> "regional"
function typKurz(typ) {
  const t = String(typ || '');
  if (/region/i.test(t)) return 'regional';
  if (/kommun/i.test(t)) return 'kommunal';
  return t;
}
// Kürzere Form für schmale Ansichten: «komm.» / «reg.»
function typKurzer(typ) {
  const t = typKurz(typ);
  return t === 'kommunal' ? 'komm.' : t === 'regional' ? 'reg.' : String(t).slice(0, 4) + '.';
}
// Geplanter Start der EPA-Beratung ist nur eine Jahresplanung (Text «JJJJ»). Älterer Bestand mit Datum (dd.MM.yyyy) wird auf das Jahr gekürzt.
function geplanterStartJahr(v) { const m = /(\d{4})\s*$/.exec(String(v || '')); return m ? Number(m[1]) : null; }
// Ende des geplanten Jahres (31.12.): danach gilt der Start als überfällig
// Admin: Auswahl des Jahres. Alle anderen Rollen: schreibgeschützt.
function geplanterStartInput(v) {
  const j = geplanterStartJahr(v), jetzt = new Date().getFullYear();
  if (state.role !== 'Admin') return `<input type="text" id="f-eb-geplant" value="${j || ''}" placeholder="Noch nicht geplant" readonly title="Nur Admin können den geplanten Start ändern" aria-disabled="true"> <span class="np-hint">Nur Admin können dieses Feld bearbeiten.</span>`;
  const jahre = []; for (let y = jetzt - 2; y <= jetzt + 10; y++) jahre.push(y);
  if (j && !jahre.includes(j)) { jahre.push(j); jahre.sort((a, b) => a - b); }
  return '<select id="f-eb-geplant" class="select-input"><option value="">– Jahr wählen –</option>' + jahre.map(y => `<option value="${y}"${y === j ? ' selected' : ''}>${y}</option>`).join('') + '</select>';
}
function geplanterStartEnde(v) { const j = geplanterStartJahr(v); return j ? new Date(j, 11, 31) : null; }
// Entwurf ohne Beratungsbeginn: geplanter Start der EPA-Beratung; Abschluss: nächste Nachführung/Prüfung.
function beratungStartFor(p) {
  if (p.status !== 'Entwurf') return null;
  const eb = p.epaBeratung || {};
  if (parseSwissDate(eb.datumBeratungsbeginn)) return null;
  return geplanterStartEnde(eb.geplanterStart);
}
function terminFor(p) { return beratungStartFor(p) || naechstePruefungFor(p); }
// Überfällige Termine als «seit N Tagen» (Datum im Tooltip)
function seitTagenText(d) {
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  const tage = Math.max(1, Math.round((heute - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000));
  // Bei schmalem Panel «seit 481 d» statt «seit 481 Tagen» (siehe .tage-voll / .tage-kurz)
  return 'seit ' + tage + ' <span class="tage-voll">' + (tage === 1 ? 'Tag' : 'Tagen') + '</span><span class="tage-kurz" aria-hidden="true">d</span>';
}
function terminCell(p) {
  const t = terminFor(p);
  const start = beratungStartFor(p);
  if (start) {
    const late = start < new Date(new Date().setHours(0, 0, 0, 0));
    return late
      ? `<span class="termin-faellig" title="Geplanter Start der EPA-Beratung (Jahresplanung ${start.getFullYear()}) – überfällig">⚠ geplant ${start.getFullYear()}</span>`
      : `<span title="Geplanter Start der EPA-Beratung (Jahresplanung)">${start.getFullYear()}</span>`;
  }
  if (!t) return '<span class="muted">–</span>';
  if (pruefstatusFor(p) === 'faellig') return `<span class="termin-faellig" title="Fällig seit ${formatDate(t)}">⚠ ${seitTagenText(t)}</span>`;
  return formatDate(t);
}
// Prozessschritt einer Energieplanung gemäss den Tabs der Detailansicht:
// 1 Personen (Beratung noch nicht gestartet) · 2 EPA Beratung (Beratung läuft) · 3 Massnahmen (Verabschiedung) ·
// 4 Gesuch (Fördergesuch in Vorbereitung / beim Kanton) · 5 Nachführung (Abschluss, wiederkehrende Überprüfung)
function prozessSchrittFor(p) {
  const eb = p.epaBeratung || {};
  const gestartet = !!(eb.datumBeratungsbeginn && eb.datumBeratungsbeginn !== '-');
  const eingang = !!(eb.gesuchseingang && eb.gesuchseingang !== '-');
  let key, sub = '', warn = false;
  if (p.status === 'Abschluss') {
    key = 'nachfuehrung';
    const naechste = naechstePruefungFor(p);
    if (pruefstatusFor(p) === 'faellig') { sub = 'fällig'; warn = true; }
    else if (naechste && naechste < addYears(new Date(), 1)) sub = 'bald fällig';
  } else if (p.status === 'Fördergesuch') {
    key = 'konto'; sub = eingang ? 'beim Kanton' : 'in Vorbereitung';
  } else if (p.status === 'Verabschiedung') {
    key = 'massnahmen'; sub = 'Verabschiedung';
  } else if (gestartet) {
    key = 'epa'; sub = 'läuft';
  } else {
    key = 'grunddaten'; sub = 'Beratung geplant';
  }
  const idx = PROZESS_TABS.findIndex(t => t.key === key);
  return { key, nr: idx + 1, label: PROZESS_TABS[idx].label, sub, warn };
}
function phaseBadge(p) {
  const st = prozessSchrittFor(p);
  const segs = PROZESS_TABS.map((t, i) => `<i class="${i < st.nr ? 'on' : ''}"></i>`).join('');
  // Im Schritt Nachführung steht, die wievielte Nachführung ansteht bzw. läuft («1. Nachführung», «4. Nachführung» …)
  const label = st.key === 'nachfuehrung' && naechstePruefungFor(p) ? (nfErledigt(p) + 1) + '. Nachführung' : st.label;
  // Kurzform für ganz schmale Panels: «1. NF», «EPA», «Massn.»
  const kurz = label.replace(/Nachführung$/, 'NF').replace('EPA Beratung', 'EPA').replace('Massnahmen', 'Massn.');
  const bearb = nfInBearbeitung(p) ? nfDatumKurz(p.nfPruefung.bearbeitung.seit) : null;   // Punkt am Badge: Nachführung in Bearbeitung
  return `<span class="phase-badge phase-${st.key}${st.warn ? ' is-warn' : ''}${bearb ? ' is-bearbeitung' : ''}"${bearb ? ' title="Nachführung in Bearbeitung seit ' + bearb + '"' : ''}><span class="pseg" role="img" aria-label="Schritt ${st.nr} von ${PROZESS_TABS.length}" title="Schritt ${st.nr} von ${PROZESS_TABS.length}: ${label}">${segs}</span><span class="phase-label"><span class="pl-full">${label}</span><span class="pl-short" aria-hidden="true">${kurz}</span></span></span>`;
}


/* ---------------------- BESTÄTIGUNGS-DIALOG (ersetzt window.confirm) ---------------------- */
function confirmDialog(message, opts = {}) {
  const { title = 'Bestätigen', confirmLabel = 'OK', cancelLabel = 'Abbrechen', danger = false } = opts;
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box" role="alertdialog" aria-modal="true" aria-labelledby="cd-title" aria-describedby="cd-text">
        <h3 id="cd-title">${escapeHtml(title)}</h3>
        <p class="modal-text" id="cd-text">${escapeHtml(message)}</p>
        <div class="btn-row modal-actions">
          <button type="button" class="btn btn-secondary" data-cd="cancel">${escapeHtml(cancelLabel)}</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-cd="ok">${escapeHtml(confirmLabel)}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const done = result => { overlay.remove(); document.removeEventListener('keydown', onKey, true); resolve(result); };
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); done(false); }
      else if (e.key === 'Enter') { e.preventDefault(); done(true); }
    };
    document.addEventListener('keydown', onKey, true);
    overlay.addEventListener('click', e => { if (e.target === overlay) done(false); });
    overlay.querySelector('[data-cd="cancel"]').addEventListener('click', () => done(false));
    overlay.querySelector('[data-cd="ok"]').addEventListener('click', () => done(true));
    overlay.querySelector('[data-cd="cancel"]').focus();
  });
}

/* ---------------------- NEUE ENERGIEPLANUNG (mit Prüfung auf bestehende Planung je Gemeinde) ---------------------- */
const TYP_KOMMUNAL = 'Kommunale Energieplanung';
const TYP_REGIONAL = 'Regionale Energieplanung';
// Bestehende Planungen desselben Typs, die (mindestens) eine der Gemeinden betreffen.
function planungenFuerGemeinden(gemeinden, typ) {
  const set = new Set(gemeinden.map(g => String(g).trim().toLowerCase()));
  return planungen.filter(p => p.typ === typ &&
    String(p.gemeinde).split(',').some(x => set.has(x.trim().toLowerCase())));
}
// Öffnet eine Planung direkt im aktuellen Prozessschritt (Tab), in der Ansicht oder im Bearbeiten-Modus.
// Bearbeiten gibt es nur in den Formular-Tabs (Personen, EPA Beratung, Gesuch); Massnahmen und Nachführung sind direkt änderbar.
function openPlanung(id, edit) {
  karteHervorhebungEnde();
  const p = findPlanung(id);
  const tab = p ? prozessSchrittFor(p).key : 'grunddaten';
  const editierbar = !!edit && PANE_TABS.includes(tab);
  state.planungId = id;
  state.view = 'detail';
  state.planungTab = tab;
  state.planungDetailsMode = editierbar ? 'edit' : 'view';
  state.planungKontrolleMode = 'view';
  state.planungPendingStatus = editierbar && p ? p.status : null;
  state.massnahmeId = null;
  state.mdMode = null;
  state.nfAktivTab = null; state.nfOv = null; state.nfPruefId = null; state.nfFehler = {}; state.nfSort = null;
  state.collapsed = {};
  state.massList.selected.clear();
  render();
}
function openNeuePlanungDialog() {
  if (document.getElementById('neue-planung-dialog')) return;
  const gemeinden = GEMEINDEN_LUZERN_PLZ.map(g => g.name);
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'neue-planung-dialog';
  overlay.innerHTML = `
    <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="np-title">
      <h3 id="np-title">Neue Energieplanung</h3>
      <div class="form-field">
        <label>Planungstyp<span class="req">*</span> <span class="np-hint">(kann nach dem Erfassen nicht mehr geändert werden)</span></label>
        <div class="np-typ">
          <label class="np-radio"><input type="radio" name="np-typ" value="kommunal" checked> Kommunale Energieplanung <span class="np-hint">(genau eine Gemeinde)</span></label>
          <label class="np-radio"><input type="radio" name="np-typ" value="regional"> Regionale Energieplanung <span class="np-hint">(mehrere Gemeinden)</span></label>
        </div>
      </div>
      <div class="form-field" id="np-field-kommunal">
        <label for="np-gemeinde">Gemeinde<span class="req">*</span></label>
        <select id="np-gemeinde" class="select-input">
          <option value="">Bitte wählen…</option>
          ${gemeinden.map(n => `<option value="${escapeAttr(n)}">${n}</option>`).join('')}
        </select>
      </div>
      <div class="form-field" id="np-field-regional" hidden>
        <label>Gemeinden<span class="req">*</span> <span class="np-hint" id="np-count">(mindestens 2 wählen)</span></label>
        <input type="text" id="np-filter" placeholder="Gemeinde suchen…" class="np-filter">
        <div class="np-list" id="np-list">
          ${gemeinden.map(n => `<label class="np-item" data-name="${escapeAttr(n.toLowerCase())}"><input type="checkbox" value="${escapeAttr(n)}"> ${n}</label>`).join('')}
        </div>
      </div>
      <div class="modal-msg" id="np-msg" hidden></div>
      <div class="btn-row modal-actions">
        <button type="button" class="btn btn-secondary" id="np-cancel">Abbrechen</button>
        <button type="button" class="btn btn-primary" id="np-create">Erstellen</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const $msg = overlay.querySelector('#np-msg');
  const $sel = overlay.querySelector('#np-gemeinde');
  const $fk = overlay.querySelector('#np-field-kommunal');
  const $fr = overlay.querySelector('#np-field-regional');
  const $count = overlay.querySelector('#np-count');
  const typ = () => overlay.querySelector('input[name="np-typ"]:checked').value;
  const checked = () => [...overlay.querySelectorAll('#np-list input:checked')].map(i => i.value);
  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('#np-cancel').addEventListener('click', close);
  const showMsg = html => { $msg.innerHTML = html; $msg.hidden = false; };
  const updateCount = () => { const n = checked().length; $count.textContent = n ? `(${n} gewählt, mindestens 2)` : '(mindestens 2 wählen)'; };

  overlay.querySelectorAll('input[name="np-typ"]').forEach(r => r.addEventListener('change', () => {
    $msg.hidden = true;
    $fk.hidden = typ() !== 'kommunal';
    $fr.hidden = typ() !== 'regional';
  }));
  $sel.addEventListener('change', () => { $msg.hidden = true; });
  overlay.querySelector('#np-list').addEventListener('change', () => { $msg.hidden = true; updateCount(); });
  overlay.querySelector('#np-filter').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    overlay.querySelectorAll('#np-list .np-item').forEach(el => { el.hidden = !!q && !el.dataset.name.includes(q); });
  });
  $sel.focus();

  overlay.querySelector('#np-create').addEventListener('click', () => {
    const kommunal = typ() === 'kommunal';
    const gewaehlt = kommunal ? ($sel.value ? [$sel.value] : []) : checked();
    const typName = kommunal ? TYP_KOMMUNAL : TYP_REGIONAL;
    if (kommunal && !gewaehlt.length) { showMsg('Bitte wählen Sie eine Gemeinde.'); return; }
    if (!kommunal && gewaehlt.length < 2) { showMsg('Eine regionale Energieplanung betrifft mehrere Gemeinden. Bitte wählen Sie mindestens zwei Gemeinden.'); return; }

    const vorhanden = planungenFuerGemeinden(gewaehlt, typName);
    if (vorhanden.length) {
      const links = vorhanden.map(p => `<a href="#" data-open-existing="${p.id}">${p.id} (${escapeHtml(p.gemeinde)}, ${p.status})</a>`).join(', ');
      showMsg(kommunal
        ? `In der Gemeinde <strong>${escapeHtml(gewaehlt[0])}</strong> existiert bereits eine kommunale Energieplanung: ${links}. Es kann keine weitere erstellt werden.`
        : `Für mindestens eine der gewählten Gemeinden existiert bereits eine regionale Energieplanung: ${links}. Es kann keine weitere erstellt werden.`);
      $msg.querySelectorAll('[data-open-existing]').forEach(a => a.addEventListener('click', e => {
        e.preventDefault(); close(); openPlanung(a.dataset.openExisting);
      }));
      return;
    }
    const id = `EP-${nextPlanungSeq++}`;
    const gemeindeText = gewaehlt.join(', ');
    const p = makeEnergieplanung(id, gemeindeText, 'Entwurf', { typ: typName, name: `${typName} ${gemeindeText}` });
    gewaehlt.forEach(g => gemeindeKontaktFor(g));
    planungen.unshift(p);
    close();
    toast(`${id} wurde angelegt.`);
    openPlanung(id);
  });
}

function planungSortHeader(field, label) {
  const active = state.list.sortField === field;
  const arrow = active ? (state.list.sortDir === 'asc' ? '▲' : '▼') : '↕';
  return `<th data-psort="${field}">${label} <span class="sort-arrow">${arrow}</span></th>`;
}

// "X" im Suchfeld: Eingabe löschen
function searchClearBtn(id, value) {
  return value ? `<button type="button" class="search-clear" data-search-clear="${id}" aria-label="Eingabe löschen" title="Eingabe löschen">✕</button>` : '';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-search-clear]');
  if (!b) return;
  const id = b.dataset.searchClear;
  if (id === 'planung-search') { state.list.search = ''; renderPlanungList(); }
  else if (id === 'massnahme-search') { state.massList.search = ''; renderPlanungDetail(); }
  else if (id === 'contact-search') { state.contactList.search = ''; renderContactList(); }
  const el = document.getElementById(id);
  if (el) el.focus();
});

function renderPlanungList() {
  const list = getFilteredPlanungen();
  $panel.innerHTML = `
    <div class="panel-title-row">
      <h2 class="panel-title">${uebersichtTitel()}</h2>
      <button type="button" class="btn btn-primary" id="btn-add-planung">Neue Energieplanung</button>
    </div>
    <div class="toolbar-row">
      <div class="search-input-wrap${state.list.search ? ' has-value' : ''}">
        <input type="text" id="planung-search" placeholder="Name, ID, Jahr..." value="${escapeAttr(state.list.search)}">
        ${searchClearBtn('planung-search', state.list.search)}
        <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"/></svg>
      </div>
      <select class="select-input" id="planung-filter">
        <option value="">Filter...</option>
        ${PROZESS_TABS.map(t => `<option value="${t.key}" ${state.list.filter === t.key ? 'selected' : ''}>${t.label}</option>`).join('')}
      </select>
    </div>
    ${list.length === 0 ? `<div class="empty-state">Keine Energieplanungen gefunden.</div>` :
      `<div class="table-scroll"><table class="data-table planungen-table">
        <thead><tr>
          ${planungSortHeader('id', 'ID')}
          ${planungSortHeader('gemeinde', 'Gemeinde(n)')}
          ${planungSortHeader('typ', 'Typ').replace('<th ', '<th class="col-typ" ')}
          ${planungSortHeader('status', 'Status')}
          ${planungSortHeader('termin', 'Fälligkeit')}
          <th class="col-actions"><span class="sr-only">Aktionen</span></th>
        </tr></thead>
        <tbody>
          ${list.map(p => `
            <tr data-open-planung="${p.id}">
              <td>${p.id}</td>
              <td title="${escapeAttr(p.gemeinde)}">${planungGemeindeCell(p)}</td>
              <td class="col-typ" title="${p.typ}"><span class="t-full">${typKurz(p.typ)}</span><span class="t-short" aria-hidden="true">${typKurzer(p.typ)}</span></td>
              <td>${phaseBadge(p)}</td>
              <td class="cell-termin">${terminCell(p)}</td>
              <td class="col-actions">
                <button type="button" class="row-action" data-open-planung="${p.id}" title="Ansehen" aria-label="${p.id} ansehen"><svg viewBox="0 0 24 24"><path d="M12 5C7 5 2.7 8.1 1 12.5 2.7 16.9 7 20 12 20s9.3-3.1 11-7.5C21.3 8.1 17 5 12 5zm0 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg></button>
                <button type="button" class="row-action" data-open-planung="${p.id}" data-edit="1" title="Bearbeiten" aria-label="${p.id} bearbeiten"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table></div>`}
  `;

  document.getElementById('btn-add-planung').addEventListener('click', openNeuePlanungDialog);
  document.getElementById('planung-search').addEventListener('input', e => {
    state.list.search = e.target.value;
    renderPlanungList();
    const el = document.getElementById('planung-search');
    el.focus(); el.setSelectionRange(el.value.length, el.value.length);
  });
  document.getElementById('planung-filter').addEventListener('change', e => { state.list.filter = e.target.value; renderPlanungList(); });
  $panel.querySelectorAll('[data-psort]').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.dataset.psort;
      if (state.list.sortField === field) {
        state.list.sortDir = state.list.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.list.sortField = field;
        state.list.sortDir = 'asc';
      }
      renderPlanungList();
    });
  });
  // Zeile überfahren: Gemeinde(n) in der Karte hervorheben
  $panel.querySelectorAll('tr[data-open-planung]').forEach(tr => {
    tr.addEventListener('mouseenter', () => karteHebeHervor(findPlanung(tr.dataset.openPlanung)));
    tr.addEventListener('mouseleave', karteHervorhebungEnde);
  });
  $panel.querySelectorAll('[data-open-planung]').forEach(row => {
    row.addEventListener('click', e => {
      // Die Aktions-Buttons in der Zeile lösen nur einmal aus (sonst würde zusätzlich die Zeile klicken)
      if (row.tagName === 'TR' && e.target.closest('.row-action')) return;
      karteZoomAufPlanung(findPlanung(row.dataset.openPlanung));
      openPlanung(row.dataset.openPlanung, row.hasAttribute('data-edit'));
    });
  });
}

/* ---------------------- STEPPER ---------------------- */
function renderStepper(steps, id, nurLesen) {
  // steps: [{label, sub, state: 'done'|'current'|'upcoming'}]
  return `<div class="stepper${nurLesen ? ' is-readonly' : ''}"${id ? ` id="${id}"` : ''}>
    ${steps.map((s, i) => `
      ${i > 0 ? `<div class="step-line ${steps[i - 1].state === 'done' ? 'done' : ''}"></div>` : ''}
      <div class="step ${s.state}" data-step-label="${escapeAttr(s.label)}"${nurLesen ? '' : ` title="Status auf „${s.label}“ setzen"`}>
        <div class="step-circle">${s.state === 'done' ? checkSvg() : ''}</div>
        <div class="step-label">${s.label}</div>
        <div class="step-sub">${s.sub}</div>
      </div>
    `).join('')}
  </div>`;
}
function bindStepper(container, onSelect) {
  container.querySelectorAll('.stepper .step').forEach(el => {
    el.addEventListener('click', () => onSelect(el.dataset.stepLabel));
  });
}
function checkSvg() { return `<svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 20.6 7.4 19.2 6z"/></svg>`; }

/* ---------------------- BREADCRUMB & ZURÜCK ---------------------- */
function renderBreadcrumb(parts) {
  // parts: [{label, action}]  last part not a link
  return `<div class="breadcrumb">${parts.map((p, i) => {
    const isLast = i === parts.length - 1;
    return (isLast ? `<span>${p.label}</span>` : `<a data-crumb="${i}">${p.label}</a>`) +
      (isLast ? '' : `<span class="sep">&gt;</span>`);
  }).join('')}</div>`;
}
function bindBreadcrumb(handlers) {
  $panel.querySelectorAll('[data-crumb]').forEach(a => {
    a.addEventListener('click', () => handlers[Number(a.dataset.crumb)]());
  });
}
// Titel der Planungsübersicht: Admin sieht alle Energieplanungen, alle anderen nur «Meine Energieplanungen»
// Verantwortet jemand nur eine Energieplanung, heisst es im Singular: «Meine Energieplanung»
function meineTitel() { return planungen.filter(planungDarfSehen).length === 1 ? 'Meine Energieplanung' : 'Meine Energieplanungen'; }
function uebersichtTitel() { return state.role === 'Admin' ? 'Übersicht Energieplanungen' : meineTitel(); }
// Eine einzige Zurück-Zeile: "← <übergeordnete Ansicht>" (z.B. "← Übersicht Energieplanungen").
// Der Pfad (parts) wird nur noch für die Beschriftung verwendet: das erste Element ist das Ziel.
function renderNavRow(backLabel, parts) {
  const label = (parts && parts[0] && parts[0].label) || backLabel;
  return `<div class="nav-row">
    <button class="back-link" id="btn-back">
      <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z"/></svg>
      ${label}
    </button>
  </div>`;
}
function bindNavRow(backHandler) {
  document.getElementById('btn-back').addEventListener('click', backHandler);
}

/* ---------------------- PLANUNGSDETAILS: PFLICHTFELD-VALIDIERUNG ---------------------- */
// Immer Pflicht (Status "Entwurf" & "Verabschiedung"); ab Status "Fördergesuch"/"Abschluss" kommen die übrigen Felder dazu.
const PLANUNG_REQUIRED_FIELDS = [
  { id: 'f-eb-beratungsperson', label: 'Beratungsperson', get: p => p.epaBeratung.beratungsperson },
  { id: 'f-eb-datum', label: 'Datum Beratungsbeginn', get: p => p.epaBeratung.datumBeratungsbeginn },
  { id: 'f-eb-energierichtplan', label: 'Bedarf eines Energierichtplans?', get: p => p.epaBeratung.bedarfEnergierichtplan },
  { id: 'f-eb-koordination', label: 'Bedarf einer Koordination mit weiteren Gemeinden?', get: p => p.epaBeratung.bedarfKoordination },
  { id: 'f-eb-gebiete', label: 'Gebiete mit Koordinationsbedarf vorhanden?', get: p => p.epaBeratung.gebieteKoordinationsbedarf },
  { id: 'f-k-inhaber', label: 'Kontoinhaber/in', get: p => p.konto.kontoinhaber },
  { id: 'f-k-adresse', label: 'Adresse', get: p => p.konto.adresse },
  { id: 'f-k-iban', label: 'IBAN', get: p => p.konto.iban },
];
function statusRequiresExtendedFields(status) { return status === 'Fördergesuch' || status === 'Abschluss'; }
function requiredPlanungFieldsForStatus(status) {
  const extended = statusRequiresExtendedFields(status);
  return PLANUNG_REQUIRED_FIELDS.filter(f => f.always || extended);
}
function isEmptyRequiredValue(v) { return v === undefined || v === null || String(v).trim() === '' || v === '-'; }
// Prüft den gespeicherten Objektzustand (z.B. vor einem Statuswechsel über den Stepper).
function validatePlanungAgainstData(p, status) {
  return requiredPlanungFieldsForStatus(status).filter(f => isEmptyRequiredValue(f.get(p)));
}
// Prüft die aktuell im Formular eingegebenen (noch nicht gespeicherten) Werte.
function validatePlanungForm(status) {
  return requiredPlanungFieldsForStatus(status).filter(f => {
    const el = document.getElementById(f.id);
    return isEmptyRequiredValue(el ? el.value : '');
  });
}
function clearPlanungFieldErrors() {
  document.querySelectorAll('#planung-form .form-field.has-error').forEach(el => el.classList.remove('has-error'));
  document.querySelectorAll('#planung-form .field-error-msg').forEach(el => el.remove());
  document.querySelectorAll('#planung-form [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  const banner = document.getElementById('planung-form-error-banner');
  if (banner) banner.remove();
}
function showPlanungFieldErrors(missing, headline) {
  clearPlanungFieldErrors();
  if (missing.length === 0) return;
  missing.forEach(f => {
    const input = document.getElementById(f.id);
    if (!input) return;
    const field = input.closest('.form-field');
    field.classList.add('has-error');
    input.setAttribute('aria-invalid', 'true');
    const msg = document.createElement('div');
    msg.className = 'field-error-msg';
    msg.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 2 1 21h22L12 2zm1 15h-2v-2h2v2zm0-4h-2V9h2v4z"/></svg><span>Dieses Feld ist erforderlich.</span>`;
    field.appendChild(msg);
  });
  const form = document.getElementById('planung-form');
  const banner = document.createElement('div');
  banner.id = 'planung-form-error-banner';
  banner.className = 'form-error-banner';
  banner.setAttribute('role', 'alert');
  banner.innerHTML = `
    <svg viewBox="0 0 24 24"><path d="M12 2 1 21h22L12 2zm1 15h-2v-2h2v2zm0-4h-2V9h2v4z"/></svg>
    <div>
      <strong>${headline ? escapeHtml(headline) : missing.length + ' Pflichtfeld' + (missing.length > 1 ? 'er' : '') + ' fehlen.'}</strong>
      <div class="form-error-links">${missing.map(f => `<a href="#" data-jump-field="${f.id}">${escapeHtml(f.label)}</a>`).join('')}</div>
    </div>`;
  form.insertBefore(banner, form.firstChild);
  banner.querySelectorAll('[data-jump-field]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const el = document.getElementById(a.dataset.jumpField);
      if (el) { showPaneOf(el); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus(); }
    });
  });
  const firstInput = document.getElementById(missing[0].id);
  if (firstInput) { showPaneOf(firstInput); firstInput.scrollIntoView({ behavior: 'smooth', block: 'center' }); firstInput.focus(); }
}
// Liegt ein Feld in einem gerade versteckten Tab des Formulars, wird dieser Tab geöffnet.
function showPaneOf(el) {
  const pane = el.closest('[data-pane]');
  if (pane && pane.hidden) activatePane(pane.dataset.pane);
}
function clearSinglePlanungFieldError(id) {
  const input = document.getElementById(id);
  if (!input) return;
  const field = input.closest('.form-field');
  if (!field || !field.classList.contains('has-error')) return;
  field.classList.remove('has-error');
  input.removeAttribute('aria-invalid');
  const msg = field.querySelector('.field-error-msg');
  if (msg) msg.remove();
  if (!document.querySelector('#planung-form .form-field.has-error')) {
    const banner = document.getElementById('planung-form-error-banner');
    if (banner) banner.remove();
  }
}
function updatePlanungCondReqVisibility() {
  const statusEl = document.getElementById('f-status');
  if (!statusEl) return;
  const show = statusRequiresExtendedFields(statusEl.value);
  document.querySelectorAll('#planung-form .cond-req').forEach(el => { el.style.display = show ? 'inline' : 'none'; });
}

/* ---------------------- PRÜFPFLICHT (4-Jahres-Turnus: ab letzter Nachführung, bei Verspätung ab ursprünglicher Frist; nur Status Abschluss) ---------------------- */
const PRUEFPFLICHT_ENDE_JAHR = 2050; // Pflicht gilt nur bis zum letzten Termin VOR diesem Jahr

// Fristlogik: erste Frist = Beratungsbeginn + 4 Jahre. Nach jeder Nachführung gilt:
//  - rechtzeitig/vorzeitig erledigt → nächste Frist = Datum der Nachführung + 4 Jahre
//  - zu spät erledigt → die Frist-Reihe verschiebt sich nicht: nächste Frist = bisherige (ursprüngliche) Frist + 4 Jahre
function nfNaechsteFrist(p, start) { const l = nfFristen(p, start); return l[l.length - 1]; }
// Alle Fristen in zeitlicher Reihenfolge: bereits abgehakte Fristen und als letztes die nächste offene.
function nfFristen(p, start) { return nfFristPaare(p, start).map(x => x.frist); }
// Je Frist: Fälligkeit und – falls schon nachgeführt – das Datum der Nachführung (null = Datum unbekannt, z. B. alte Daten). Letzter Eintrag = nächste offene Frist.
function nfFristPaare(p, start) {
  nfInitLegacy(p);
  let frist = addYears(start, 4);
  const paare = [];
  const daten = [];
  for (let i = 0; i < p.nfBasisAnzahl - 1; i++) daten.push(null);          // alte Daten ohne Protokoll: regulärer Turnus angenommen
  if (p.nfBasisAnzahl > 0) daten.push(parseSwissDate(p.nfLegacyDatum));
  (p.nfHistorie || []).slice().reverse().forEach(h => daten.push(parseSwissDate(h.datum)));   // chronologisch
  daten.forEach(d => { paare.push({ frist, erledigt: d }); frist = d && d <= frist ? addYears(d, 4) : addYears(frist, 4); });
  paare.push({ frist, erledigt: null });
  return paare;
}
// Nächster Pflichttermin (Date) oder null, wenn keine (weitere) Prüfpflicht besteht.
function naechstePruefungFor(p) {
  if (p.status !== 'Abschluss') return null;
  const start = parseSwissDate(p.epaBeratung.datumBeratungsbeginn);
  if (!start) return null;
  const naechste = nfNaechsteFrist(p, start);
  if (naechste.getFullYear() >= PRUEFPFLICHT_ENDE_JAHR) return null;
  return naechste;
}
// 'ok' | 'faellig' | null (keine Prüfpflicht bzw. nicht anwendbar)
function pruefstatusFor(p) {
  const naechste = naechstePruefungFor(p);
  if (!naechste) return null;
  return new Date() >= naechste ? 'faellig' : 'ok';
}
function renderPruefstatusPill(p) {
  const status = pruefstatusFor(p);
  if (!status) return '';
  const naechste = naechstePruefungFor(p);
  return status === 'faellig'
    ? `<span class="status-pill status-pruefung-faellig">⚠ Nachführung fällig seit ${formatDate(naechste)}</span>`
    : `<span class="status-pill status-pruefung-ok">Nächste Nachführung: ${formatDate(naechste)}</span>`;
}
// Hinweis ausserhalb des Tabs "Nachführung": führt nur dorthin — abgeschlossen wird ausschliesslich im Tab (nach Prüfung).
function renderPruefungBanner(p) {
  const ph = nfPhase(p);
  if ((ph !== 'faellig' && ph !== 'offen') || state.planungTab === 'nachfuehrung') return '';
  return `<div class="pruefung-banner" id="pruefung-banner" role="alert">
    <svg viewBox="0 0 24 24"><path d="M12 2 1 21h22L12 2zm1 15h-2v-2h2v2zm0-4h-2V9h2v4z"/></svg>
    <div>
      <div class="pruefung-banner-title">${ph === 'faellig' ? 'Nachführung fällig' : 'Nachführung steht an'}</div>
      <div class="pruefung-banner-text">${ph === 'faellig' ? 'Verantwortliche Personen, Ziele und Massnahmen müssen alle 4 Jahre überprüft werden.' : 'Die Frist läuft in den nächsten ' + NF_VORLAUF_MONATE + ' Monaten ab. Sie können die Nachführung jetzt durchführen.'}</div>
      <div class="btn-row"><button class="btn btn-primary" id="btn-bestaetige-pruefung">Zur Nachführung</button></div>
    </div>
  </div>`;
}
function bindPruefungBanner(p) {
  const btn = document.getElementById('btn-bestaetige-pruefung');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (nachfuehrungGesperrt(p)) { nachfuehrungUmleiten(p); return; }
    state.planungTab = 'nachfuehrung';
    renderPlanungDetail();
    const sc = document.querySelector('.panel-content'); if (sc) sc.scrollTop = 0;
  });
}

/* ---------------------- PLANUNG DETAIL ---------------------- */
function planungStepsFor(currentLabel) {
  const stepIdx = STATUS_ORDER.indexOf(currentLabel);
  return STATUS_ORDER.map((label, i) => ({
    label,
    sub: i < stepIdx ? 'Erledigt' : (i === stepIdx ? 'In Bearbeitung' : 'Ausstehend'),
    state: i < stepIdx ? 'done' : (i === stepIdx ? 'current' : 'upcoming')
  }));
}
// Rendert nur den Stepper neu (z.B. nach einem Klick während des Bearbeitens), ohne das restliche
// Formular neu aufzubauen — sonst gingen noch nicht gespeicherte Eingaben in anderen Feldern verloren.
function refreshPlanungStepperVisual(currentLabel, onSelect) {
  const old = document.getElementById('planung-stepper');
  if (!old) return;
  old.outerHTML = renderStepper(planungStepsFor(currentLabel), 'planung-stepper');
  bindStepper(document.getElementById('planung-stepper'), onSelect);
}
function handleStepperClick(p, label) {
  if (state.planungDetailsMode === 'edit') {
    // Im Bearbeiten-Formular ist das Status-Feld die Quelle der Wahrheit: der Stepper stösst nur
    // dessen change-Verhalten an (Pflichtfeld-Sternchen/Fehleranzeige), ohne die Seite neu zu rendern.
    const statusEl = document.getElementById('f-status');
    const current = statusEl ? statusEl.value : (state.planungPendingStatus || p.status);
    if (label === current) return;
    if (statusEl) {
      // löst den change-Listener aus, der u.a. refreshPlanungStepperVisual aufruft
      statusEl.value = label;
      statusEl.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      state.planungPendingStatus = label;
      refreshPlanungStepperVisual(label, l => handleStepperClick(p, l));
    }
    return;
  }

  if (label === p.status) return;
  const missing = validatePlanungAgainstData(p, label);
  if (missing.length > 0) {
    toast(`Status „${label}“ benötigt ${missing.length} weitere Pflichtfeld${missing.length > 1 ? 'er' : ''}.`);
    state.planungDetailsMode = 'edit';
    state.planungPendingStatus = label;
    renderPlanungDetail();
    return;
  }
  p.status = label;
  p.epaBeratung.prozessstatus = label;
  toast(`Status wurde auf „${label}“ gesetzt.`);
  renderPlanungDetail();
}
/* ---------------------- FÖRDERABSCHLUSSFORMULAR (druckbare Vorlage, aus v2 übernommen) ---------------------- */
function foerderFormularHtml(p) {
  const e = p.epaBeratung, k = p.konto;
  const jn = v => `<span>${v === 'Ja' ? '☒' : '☐'} Ja</span> <span>${v === 'Nein' ? '☒' : '☐'} Nein</span>`;
  const mass = p.massnahmen.slice().sort((a, b) => (a.esNr || '').localeCompare(b.esNr || '', 'de', { numeric: true }));
  const beilagen = [['Kick-Off Präsentation', 1], ['Abschlusspräsentation', 1], ['Beratungscheckliste (für zertifizierte Energiestädte optional)', 0], ['Ausgefülltes Feedbackformular', 1], ['Kopie Rechnung Beratungsbüro', 1]];
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Förderabschlussformular ${escapeHtml(p.gemeinde)}</title><style>
    @page{size:A4; margin:18mm 20mm}
    body{font:11pt/1.4 "Segoe UI",Arial,sans-serif; color:#111; margin:0}
    .bar{background:#f4f6f8; padding:8px 20px; text-align:right} .bar button{font:inherit; padding:6px 14px; cursor:pointer}
    .page{max-width:170mm; margin:0 auto; padding:10mm 0}
    .logo{display:flex; align-items:center; gap:14px; font-size:20pt; line-height:1.05; letter-spacing:.5px} .logo i{display:block; width:12mm; height:16mm; background:#009fe3}
    .dept{margin:10px 0 28px; font-size:10.5pt}
    h1{font-size:22pt; line-height:1.15; margin:0 0 16px} h2{font-size:18pt; margin:26px 0 8px}
    .box{background:#dbe5f1; padding:6px 10px} .box table{width:100%} .box td:last-child{text-align:right}
    table.m{width:100%; border-collapse:collapse; margin-top:10px} table.m th{text-align:left; border-bottom:2px solid #111; padding:4px 6px}
    table.m td{padding:6px; border-bottom:1px solid #111} table.m tr:nth-child(odd) td{background:#dbe5f1}
    .row{display:flex; justify-content:space-between; padding:2px 0} .k td{padding:1px 14px 1px 0}
    .sig{display:flex; gap:12px} .sig>div{flex:1} .sig .line{height:22mm; background:#dbe5f1; border-bottom:1px solid #ccc; margin-top:8px}
    .sig .cap{background:#dbe5f1; font-size:9.5pt; padding:2px 6px; min-height:9mm}
    ul.b{list-style:none; padding:0; columns:2} ul.b li{margin-bottom:4px} ul.b li::before{content:"x "; font-weight:700}
    .pb{page-break-before:always} @media print{.bar{display:none}}
  </style></head><body>
  <div class="bar"><button onclick="window.print()">Drucken / Als PDF speichern</button></div>
  <div class="page">
    <div class="logo"><i></i><div>KANTON<br><b>LUZERN</b></div></div>
    <div class="dept">Bau-, Umwelt- und Wirtschaftsdepartement<br><b>Umwelt und Energie (uwe)<br>Energie</b></div>
    <h1>Förderabschlussformular:<br>Energiepotenzialanalyse für Gemeinden<br>(EPA-Beratung)</h1>
    <div class="box"><table><tr><td><b>${gemeindeLabel(p)}:</b></td><td>${escapeHtml(p.gemeinde)}</td></tr><tr><td><b>Energieplanung:</b></td><td>${escapeHtml(p.name)}</td></tr></table></div>
    <p>Dieses Dokument bestätigt die Durchführung der EPA-Beratung gemäss den Förderbedingungen und Qualitätsvorgaben des Kantons Luzern. Der Gemeinderat bezeugt die Kenntnisnahme der Massnahmen (vgl. Punkt 1) sowie des Bedarfs einer räumlichen Abstimmung (vgl. Punkt 2) und bestätigt die kontinuierliche Umsetzung und Nachführung der Massnahmen. Die Nachführung der Massnahmen soll in einem Turnus von vier Jahren erfolgen. Bei Energiestädten ist dieser abgestimmt mit dem Zeitpunkt der Re-Audits.<br>
    Das unterzeichnete Formular ist Bedingung für die Auszahlung der Fördergelder in Höhe von CHF 7’200.- und ist mit den vollständigen Beratungsunterlagen (vgl. Punkt 4) per E-Mail dem Kanton Luzern, Dienststelle Umwelt und Energie (uwe), Clara Bucher, Energieplanung.UWE@lu.ch zuzustellen.</p>
    <div class="pb"></div>
    <h2>1 Massnahmenprogramm</h2>
    <p>Nachfolgende Massnahmen wurden im Rahmen der EPA-Beratung beschlossen bzw. von bereits laufenden Programmen übernommen.</p>
    <table class="m"><tr><th>ES-Nr.</th><th>Nr.</th><th>Massnahme</th><th>Beschreibung</th></tr>
      ${mass.map(m => `<tr><td>${escapeHtml(m.esNr)}</td><td>${escapeHtml(m.id.replace(/^M-/, ''))}</td><td>${escapeHtml(m.name)}</td><td>${escapeHtml(m.beschreibung)}</td></tr>`).join('') || '<tr><td colspan="4">Keine Massnahmen erfasst.</td></tr>'}
    </table>
    <h2>2 Bedarf räumlicher Abstimmung</h2>
    <p>In der EPA-Beratung soll der Bedarf eines Energierichtplans (§ 5 Abs. 2 KEnG), der Bedarf einer Koordination mit weiteren Gemeinden (§ 5 Abs. 3 KEnG) sowie allfällige Gebiet mit Koordinationsbedarf (z. B. Lärmproblematik in dicht bebauten Gebieten) geklärt werden.</p>
    <p>Der / die EPA-Berater/in beurteilt den Bedarf räumlicher Abstimmung wie folgt:</p>
    <div class="box">
      <div class="row"><span>Bedarf eines Energierichtplans?</span><span>${jn(e.bedarfEnergierichtplan)}</span></div>
      <div class="row"><span>Bedarf einer Koordination mit weiteren Gemeinde(n)?</span><span>${jn(e.bedarfKoordination)}</span></div>
      <div class="row"><span>Gebiete mit Koordinationsbedarf vorhanden?</span><span>${jn(e.gebieteKoordinationsbedarf)}</span></div>
    </div>
    <h2>3 Kontoinformationen</h2>
    <p>Bitte teilen Sie uns mit untenstehendem Formular Ihre Kontoinformationen mit, damit die Zahlung des Förderbeitrags ausgelöst werden kann.</p>
    <div class="box"><table class="k"><tr><td>Name</td><td>${escapeHtml(k.kontoinhaber)}</td></tr><tr><td>Adresse</td><td>${escapeHtml(k.adresse)}</td></tr><tr><td>IBAN</td><td>${escapeHtml(k.iban)}</td></tr>${k.bankname && k.bankname !== '-' ? `<tr><td>Bank</td><td>${escapeHtml(k.bankname)}</td></tr>` : ''}</table></div>
    <div class="pb"></div>
    <h2>4 Bestätigung</h2>
    <div class="sig">
      <div><b>EPA-Berater/in</b><p>Der / die EPA-Berater/in bestätigt hiermit, die EPA-Beratung gemäss den aktuellen Förderbedingungen und gemäss den Qualitätsanforderungen des Pflichtenhefts durchgeführt zu haben.</p><div class="line"></div><div class="cap">${escapeHtml(e.beratungsperson || p.berater)}<br>Ort, Datum:</div></div>
      <div><b>Gemeinderat</b><p>Der Gemeinderat bestätigt hiermit, die vorgeschlagenen Massnahmen kontinuierlich umzusetzen und den Umsetzungsstatus im Energieplanungs-Modul nachzuführen.</p><div class="line"></div><div class="cap"><br>Ort, Datum:</div></div>
    </div>
    <h2>5 Beilagen</h2>
    <ul class="b">${beilagen.filter(b => b[1]).map(b => `<li>${escapeHtml(b[0])}</li>`).join('')}</ul>
  </div></body></html>`;
}

/* ---------------------- PROZESS-TABS (führen durch den Beratungsprozess) ---------------------- */
const PROZESS_TABS = [
  { key: 'grunddaten', label: 'Personen', short: 'Personen' },
  { key: 'epa', label: 'EPA Beratung', short: 'EPA' },
  { key: 'massnahmen', label: 'Massnahmen', short: 'Massn.' },
  { key: 'konto', label: 'Gesuch', short: 'Gesuch' },
  { key: 'nachfuehrung', label: 'Nachführung', short: 'Nachf.' },
];
// Nachführung ist erst möglich, wenn die Kontoinformationen erfasst sind (Kontoinhaber/in, Adresse, IBAN).
const NF_KONTO_HINWEIS = 'Die Nachführung ist erst möglich, wenn die Kontoinformationen erfasst sind (Kontoinhaber/in, Adresse, IBAN).';
function nachfuehrungGesperrt(p) { return !kontoAngabenVollstaendig(p); }
// Welche Kontoangaben fehlen noch? (Labels der Pflichtfelder)
function fehlendeKontoFelder(p) { return validatePlanungAgainstData(p, 'Fördergesuch').filter(f => f.id.startsWith('f-k-')); }
// Umleitung zum Gesuch-Tab im Bearbeitungsmodus mit Fehlermeldung, was für die Nachführung noch fehlt
function nachfuehrungUmleiten(p) {
  const fehlt = fehlendeKontoFelder(p).map(f => f.label);
  toast('Nachführung noch nicht möglich – es fehlen: ' + fehlt.join(', ') + '.');
  state.planungTab = 'konto'; state.planungDetailsMode = 'edit'; state.nfKontoHinweis = true;
  renderPlanungDetail();
}
function renderProzessTabs(p) {
  // In der Nachführung (Status «Abschluss») sind die Schritte 1–4 erledigt: sie stecken hinter «✓ Beratung abgeschlossen ▾»
  // und klappen erst auf Klick auf (oder wenn einer davon geöffnet ist). Der Fokus liegt auf Schritt 5.
  const nfPhaseAktiv = p.status === 'Abschluss';
  const haken = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 20.6 7.4 19.2 6z"/></svg>';
  const tabs = PROZESS_TABS.map((t, i) => {
    const active = state.planungTab === t.key;
    const past = nfPhaseAktiv && t.key !== 'nachfuehrung';
    const locked = t.key === 'nachfuehrung' && nachfuehrungGesperrt(p);
    // Kontrolle (nur Admin) liegt als Zwischenschritt «4.1» zwischen Gesuch (4) und Nachführung (5)
    const kontrolle = (t.key === 'konto' && state.role === 'Admin')
      ? `<button class="subtab-btn subtab-intern${nfPhaseAktiv ? ' is-past' : ''} ${state.planungTab === 'kontrolle' ? 'active' : ''}" data-subtab="kontrolle" title="Nur für Admin sichtbar"><span class="subtab-nr nr-sub ${state.planungTab === 'kontrolle' ? 'nr-current' : 'nr-upcoming'}">4.1</span><span class="subtab-label">Kontrolle</span></button>` : '';
    return { key: t.key, html: `<button class="subtab-btn ${active ? 'active' : ''}${locked ? ' is-locked' : ''}${past ? ' is-past' : ''}${nfPhaseAktiv && t.key === 'nachfuehrung' ? ' is-focus' : ''}" data-subtab="${t.key}"${locked ? ' aria-disabled="true"' : ''} title="${locked ? NF_KONTO_HINWEIS : 'Schritt ' + (i + 1) + ': ' + t.label + (past ? ' (erledigt)' : '')}">
      <span class="subtab-nr ${past ? 'nr-done' : active ? 'nr-current' : 'nr-upcoming'}">${past ? haken : i + 1}</span><span class="subtab-label"><span class="lbl-full">${t.label}</span><span class="lbl-short">${t.short}</span></span>
    </button>` + kontrolle };
  });
  if (!nfPhaseAktiv) return tabs.map(t => t.html).join('');
  const offen = state.beratungOffen || state.planungTab !== 'nachfuehrung';
  const schalter = `<button type="button" class="subtab-gruppe${offen ? ' is-open' : ''}" id="btn-beratung-toggle" aria-expanded="${offen}" title="${offen ? 'Schritte 1–4 zuklappen' : 'Schritte 1–4 anzeigen'}"><span class="subtab-gruppe-check">${haken}</span>Beratung abgeschlossen<span class="subtab-gruppe-pfeil">${offen ? '▴' : '▾'}</span></button>`;
  return schalter + tabs.filter(t => offen || t.key === 'nachfuehrung').map(t => t.html).join('');
}

// Aktion am Ende des aktuellen Prozessschritts: schliesst den Schritt ab und startet den nächsten (Statuswechsel im System).
// Nur im jeweils aktuellen Schritt (siehe prozessSchrittFor) gibt es die Aktion, sonst ein normales "Weiter".
function prozessAktionFor(p, tabKey) {
  const eb = p.epaBeratung || {};
  const gestartet = !!(eb.datumBeratungsbeginn && eb.datumBeratungsbeginn !== '-');
  const eingereicht = !!(eb.gesuchseingang && eb.gesuchseingang !== '-');
  if (tabKey === 'grunddaten' && p.status === 'Entwurf' && !gestartet) return { id: 'start', label: 'EPA Beratung starten' };
  if (tabKey === 'epa' && p.status === 'Entwurf' && gestartet) return { id: 'epa-abschluss', label: 'EPA Beratung abschliessen', ziel: 'Verabschiedung', weiter: 'massnahmen' };
  if (tabKey === 'massnahmen' && p.status === 'Verabschiedung') return { id: 'verabschiedung', label: 'Weiter zum Gesuch →', ziel: 'Fördergesuch', pruefe: 'Verabschiedung', toast: 'Verabschiedung abgeschlossen. Nächster Schritt: Fördergesuch erfassen.', weiter: 'konto' };
  if (tabKey === 'konto' && p.status === 'Fördergesuch' && !eingereicht) return { id: 'gesuch', label: 'Fördergesuch eingereicht', ziel: 'Fördergesuch' };
  if (tabKey === 'konto' && p.status === 'Fördergesuch' && eingereicht) return { id: 'beratung-abschluss', label: 'Beratung abschliessen', ziel: 'Abschluss', weiter: 'nachfuehrung' };
  if (tabKey === 'nachfuehrung' && nfAktiv(p)) {
    const offen = nfOffen(p);
    return { id: 'nachfuehrung', label: 'Nachführung abschliessen', disabled: offen.length > 0, hint: offen.length ? 'Noch zu bestätigen: ' + offen.join(', ') : '' };
  }
  return null;
}

function prozessAktionAusfuehren(p, a) {
  const today = formatDate(new Date());
  // Statuswechsel nur, wenn die Pflichtangaben des Zielstatus vorhanden sind; sonst Formular mit Hinweisen öffnen
  if (a.ziel) {
    const missing = validatePlanungAgainstData(p, a.pruefe || a.ziel);
    if (missing.length > 0) {
      toast(`Für «${a.ziel}» fehlen noch ${missing.length} Pflichtfeld${missing.length > 1 ? 'er' : ''}.`);
      // Bearbeiten gibt es nur in Formular-Tabs: zum Tab mit dem ersten fehlenden Feld wechseln
      if (!PANE_TABS.includes(state.planungTab)) {
        const id = missing[0].id;
        state.planungTab = id.startsWith('f-k-') ? 'konto' : id.startsWith('f-eb-') ? 'epa' : 'grunddaten';
      }
      state.planungDetailsMode = 'edit';
      state.planungPendingStatus = a.ziel;
      renderPlanungDetail();
      return;
    }
  }
  const vorher = tabStaende(p);
  if (a.id === 'start') {
    p.epaBeratung.datumBeratungsbeginn = today;
    toast('EPA Beratung wurde gestartet.');
    state.planungTab = 'epa';
  } else if (a.id === 'gesuch') {
    p.epaBeratung.gesuchseingang = today;
    if (!p.epaBeratung.gesuchsNr || p.epaBeratung.gesuchsNr === '-') p.epaBeratung.gesuchsNr = Number(vorschlagGesuchsNr(p));
    toast('Fördergesuch wurde als eingereicht erfasst.');
  } else if (a.id === 'nachfuehrung') {
    if (nfOffen(p).length) { toast('Noch nicht bestätigt: ' + nfOffen(p).join(', ') + '.'); return; }
    nfErledigt(p);   // alte Daten ohne Protokoll vor dem Überschreiben sichern
    const aend = nfAenderungen(p);
    if (!p.nfHistorie) p.nfHistorie = [];
    p.nfHistorie.unshift({ datum: today, von: aktuellerBenutzerName(), aenderungen: aend ? aend.felder.length : null, massnahmen: p.massnahmen.length, stand: nfSnapshot(p) });
    p.pruefstatus.letzteUeberpruefung = today;
    p.nfPruefung = null;   // nächster Zyklus beginnt ungeprüft
    state.nfEdit = {}; state.nfVorzeitigId = null; state.nfAlle = false;
    const next = naechstePruefungFor(p);
    toast(next ? `Nachführung abgeschlossen. Nächste Nachführung: ${formatDate(next)}.` : 'Nachführung abgeschlossen.');
  } else {
    if (a.id === 'epa-abschluss') p.epaBeratung.epaAbschluss = today;
    if (a.id === 'beratung-abschluss') p.epaBeratung.beratungAbschluss = today;
    p.status = a.ziel;
    p.epaBeratung.prozessstatus = a.ziel;
    toast(a.toast || `Schritt abgeschlossen: «${a.label}».`);
    if (a.weiter) state.planungTab = a.weiter;
  }
  stempleAenderungen(p, vorher);
  renderPlanungDetail();
  const sc = document.querySelector('.panel-content'); if (sc) sc.scrollTop = 0;
}

function renderTabFooter(p) {
  const i = PROZESS_TABS.findIndex(t => t.key === state.planungTab);
  if (i < 0 || (state.planungDetailsMode === 'edit' && PANE_TABS.includes(state.planungTab))) return '';
  const prev = PROZESS_TABS[i - 1], next = PROZESS_TABS[i + 1];
  const aktion = prozessAktionFor(p, state.planungTab);
  let right = '';
  if (aktion) right = `<button type="button" class="btn btn-primary btn-process" id="btn-prozess-aktion"${aktion.disabled ? ' disabled' : ''}${aktion.hint ? ' title="' + escapeAttr(aktion.hint) + '"' : ''}>${aktion.label}</button>`;
  else if (next) right = `<button type="button" class="btn btn-primary btn-process" data-goto-tab="${next.key}">Weiter: ${next.label} →</button>`;
  return `<div class="tab-footer">
    ${prev ? `<button type="button" class="btn-process-back" data-goto-tab="${prev.key}">← ${prev.label}</button>` : '<span class="btn-process-back-spacer"></span>'}
    ${aktion && aktion.hint ? `<div class="tab-footer-hint">${escapeHtml(aktion.hint)}</div>` : `<div class="tab-footer-label">Prozess · Schritt ${i + 1} von ${PROZESS_TABS.length}</div>`}
    <div class="tab-footer-right">${right}</div>
  </div>`;
}

/* ---- Schreibschutz in der Nachführung und «Zuletzt geändert» je Tab ---- */
// Ab Status «Abschluss» (Beratung abgeschlossen) sind die Tabs 1–4 für alle ausser Admin schreibgeschützt. Tab 5 «Nachführung» bleibt bearbeitbar.
function planungGesperrt(p) { return p.status === 'Abschluss' && state.role !== 'Admin'; }
const GESPERRT_TABS = ['grunddaten', 'epa', 'massnahmen', 'konto'];
const GESPERRT_HINWEIS = 'Nur Ansicht · Beratung abgeschlossen, Änderungen nur durch Admin';

// Welche Daten gehören zu welchem Tab? Ändert sich der Inhalt, erhält der Tab das heutige Datum.
function tabStaende(p) {
  const eb = p.epaBeratung, ef = p.energieplanungFelder;
  const stand = werte => JSON.stringify(werte);
  return {
    grunddaten: stand([ef.verantwortlichkeit, ef.beraterEnergieplanung]),
    epa: stand([eb.name, eb.beratungsperson, eb.geplanterStart, eb.datumBeratungsbeginn, eb.epaAbschluss, eb.bedarfEnergierichtplan, eb.bedarfKoordination, eb.gebieteKoordinationsbedarf, ef.nettoNullZiel, ef.energieeffizienzZiel, ef.stromproduktionZiel]),
    massnahmen: stand(p.massnahmen),
    konto: stand([p.konto, eb.gesuchseingang, eb.beratungAbschluss]),
    kontrolle: stand([eb.gesuchseingang, eb.gesuchsNr, eb.auszahlungsbetrag, eb.kommentar]),
  };
}
// Aufruf nach jeder Änderung mit dem Stand von vorher (tabStaende vor der Änderung)
function stempleAenderungen(p, vorher) {
  const nachher = tabStaende(p), heute = formatDate(new Date());
  p.geaendert = p.geaendert || {};
  Object.keys(nachher).forEach(tab => { if (nachher[tab] !== vorher[tab]) p.geaendert[tab] = heute; });
}
// Dummy-Daten: plausibler Ausgangswert aus den Meilensteinen der Planung
function initGeaendert(p) {
  const eb = p.epaBeratung;
  const erstes = (...werte) => werte.find(v => v && v !== '-') || null;
  const letzteNf = erstes(p.pruefstatus.letzteUeberpruefung);
  p.geaendert = {
    grunddaten: erstes(eb.datumBeratungsbeginn),
    epa: erstes(eb.epaAbschluss, eb.datumBeratungsbeginn),
    massnahmen: p.massnahmen.length ? erstes(letzteNf, eb.epaAbschluss, eb.datumBeratungsbeginn) : null,
    konto: erstes(eb.beratungAbschluss, eb.gesuchseingang),
    kontrolle: erstes(eb.gesuchseingang),
  };
}
function tabInfoHtml(p, tab) {
  if (tab === 'nachfuehrung') return '';
  const datum = p.geaendert && p.geaendert[tab];
  const hinweis = planungGesperrt(p) && GESPERRT_TABS.includes(tab) ? `<span class="tab-info-lock"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zm-7-2a2 2 0 0 1 4 0v2h-4V7z"/></svg>${GESPERRT_HINWEIS}</span>` : '';
  return `${hinweis}<span class="tab-info-date">${datum ? 'Zuletzt geändert: ' + escapeHtml(datum) : 'Noch keine Änderung'}</span>`;
}

// Löschen ist nur möglich, solange die EPA Beratung noch nicht gestartet ist (Prozessschritt Personen). Ab der EPA Beratung nicht mehr.
function planungLoeschbar(p) { return prozessSchrittFor(p).key === 'grunddaten'; }
function renderDeleteLink(p) {
  if (state.role !== 'Admin' || state.planungTab !== 'grunddaten' || state.planungDetailsMode === 'edit') return '';   // Löschen nur für Admin
  if (!planungLoeschbar(p)) return `<div class="danger-zone"><span class="muted">Diese Energieplanung kann nicht mehr gelöscht werden, weil die EPA Beratung bereits gestartet wurde.</span></div>`;
  return `<div class="danger-zone"><button type="button" class="btn-link-danger" id="btn-del-planung">Energieplanung löschen</button></div>`;
}

function bindTabFooter(p) {
  const aktionBtn = document.getElementById('btn-prozess-aktion');
  if (aktionBtn) aktionBtn.addEventListener('click', () => {
    const a = prozessAktionFor(p, state.planungTab);
    if (a) prozessAktionAusfuehren(p, a);
  });
  $panel.querySelectorAll('[data-goto-tab]').forEach(btn => btn.addEventListener('click', () => {
    state.planungTab = btn.dataset.gotoTab;
    renderPlanungDetail();
    $panel.scrollTop = 0;
    const sc = document.querySelector('.panel-content'); if (sc) sc.scrollTop = 0;
  }));
}

function renderPlanungDetail() {
  geoEditorStop();   // Neuzeichnen beendet den Karteneditor; der Entwurf (state.mfGeo) bleibt erhalten
  updateGemeindeKarte();
  const p = findPlanung(state.planungId);
  if (!p || !planungDarfSehen(p)) { state.view = 'list'; state.planungId = null; render(); return; }   // nur berechtigte Planungen, auch bei Aufruf über die URL

  // Das Kontrolle-Tab ist Admin-exklusiv — bei Rollenwechsel weg von Admin auf Planungsdetails zurückfallen.
  if (state.planungTab === 'kontrolle' && state.role !== 'Admin') {
    state.planungTab = 'grunddaten';
    state.planungKontrolleMode = 'view';
  }
  if (state.planungTab !== 'massnahmen') state.nfZurueck = false;
  if (state.planungTab === 'nachfuehrung' && nachfuehrungGesperrt(p)) { state.planungTab = 'konto'; state.planungDetailsMode = 'edit'; state.nfKontoHinweis = true; toast('Nachführung noch nicht möglich – es fehlen: ' + fehlendeKontoFelder(p).map(f => f.label).join(', ') + '.'); }

  // Schreibschutz: offene Bearbeitungsmodi beenden (z. B. nach Benutzerwechsel oder Umleitung)
  if (planungGesperrt(p)) {
    state.planungDetailsMode = 'view'; state.planungPendingStatus = null; state.nfKontoHinweis = false;
    if (state.planungTab === 'massnahmen') {
      if (state.mdMode === 'edit' || state.mdMode === 'new') state.mdMode = state.massnahmeId ? 'view' : null;
      state.massList.selected.clear();
    }
  }

  $panel.innerHTML = `<div class="detail-wrap">
    ${renderNavRow('Zurück zur Liste', [{ label: uebersichtTitel() }, { label: p.id }])}
    <h2 class="panel-title title-with-chip" style="margin-bottom:4px;">${planungTitel(p)}</h2>

    <div class="subtab-row">
      ${renderProzessTabs(p)}
    </div>

    <div class="subtab-content">
      ${/* Hinweise zur Nachführung stehen unter den Tabs, damit die Tabzeile beim Wechseln nicht springt. Banner ersetzt die Pill. */''}
      ${renderPruefungBanner(p) || (renderPruefstatusPill(p) && state.planungTab !== 'nachfuehrung' ? `<div class="process-label">${renderPruefstatusPill(p)}</div>` : '')}
      ${state.nfZurueck && state.planungTab === 'massnahmen' ? '<button type="button" class="nf-back" id="btn-nf-back">← Zurück zur Nachführung</button>' : ''}
      <div class="tab-info" id="tab-info">${tabInfoHtml(p, state.planungTab)}</div>
      ${PANE_TABS.includes(state.planungTab) ? renderPlanungDetailsTabContent(p)
        : state.planungTab === 'massnahmen' ? renderPlanungMassnahmenTabContent(p)
        : state.planungTab === 'nachfuehrung' ? renderPlanungNachfuehrungTabContent(p)
        : renderPlanungKontrolleTabContent(p)}
    </div>
    ${renderDeleteLink(p)}
    ${renderTabFooter(p)}
  </div>`;

  bindNavRow(() => { state.view = 'list'; render(); }, [() => { state.view = 'list'; render(); }]);
  bindPruefungBanner(p);
  bindTabFooter(p);
  const nfBack = document.getElementById('btn-nf-back');
  if (nfBack) nfBack.addEventListener('click', () => { state.planungTab = 'nachfuehrung'; state.nfZurueck = false; renderPlanungDetail(); });
  const beratungToggle = document.getElementById('btn-beratung-toggle');
  if (beratungToggle) beratungToggle.addEventListener('click', () => {
    // Zuklappen, während ein erledigter Schritt offen ist: zurück zur Nachführung
    if (beratungToggle.classList.contains('is-open')) { state.beratungOffen = false; if (state.planungTab !== 'nachfuehrung' && !nachfuehrungGesperrt(p)) { state.planungDetailsMode = 'view'; state.planungTab = 'nachfuehrung'; } }
    else state.beratungOffen = true;
    renderPlanungDetail();
  });
  $panel.querySelectorAll('[data-subtab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ziel = btn.dataset.subtab;
      if (ziel === 'nachfuehrung' && nachfuehrungGesperrt(p)) { nachfuehrungUmleiten(p); return; }
      // Im Bearbeitungsmodus zwischen den Formular-Tabs wechseln, ohne neu zu rendern (Eingaben bleiben erhalten).
      if (state.planungDetailsMode === 'edit' && PANE_TABS.includes(ziel) && PANE_TABS.includes(state.planungTab)) {
        activatePane(ziel);
        document.getElementById('tab-info').innerHTML = tabInfoHtml(p, ziel);
        return;
      }
      state.planungTab = ziel;
      if (ziel === 'nachfuehrung') state.beratungOffen = false;
      renderPlanungDetail();
    });
  });

  if (PANE_TABS.includes(state.planungTab)) bindPlanungDetailsTab(p);
  else if (state.planungTab === 'massnahmen') bindPlanungMassnahmenTab(p);
  else if (state.planungTab === 'nachfuehrung') bindPlanungNachfuehrungTab(p);
  else bindPlanungKontrolleTab(p);
}

/* ---------------------- NACHFÜHRUNG-TAB (Angaben und Massnahmen überprüfen) ---------------------- */
/* ---------------------- CSV-IMPORT DER MASSNAHMEN (Nachführung, aus v2 übernommen) ---------------------- */
const IMPORT_ALT_AKTIONEN = [['bleibt', 'Unverändert lassen'], ['Abschluss', 'Als abgeschlossen markieren'], ['Verworfen', 'Verworfen']];
// Ein CSV-Format für Export und Import: [Feld, Spaltentitel, weitere beim Import erkannte Titel]
const CSV_SPALTEN = [
  ['id', 'ID'], ['esNr', 'ES-Nr.'], ['name', 'Massnahme', 'Name'], ['beschreibung', 'Beschreibung'], ['ausEpa', 'Massnahme aus EPA'],
  ['handlungsfeld', 'Handlungsfeld'], ['aktivitaetsbereich', 'Aktivitätsbereich'], ['prioritaet', 'Priorität'], ['prozessstatus', 'Status', 'Prozessstatus'],
  ['startdatum', 'Startdatum'], ['faelligkeitsdatum', 'Fälligkeitsdatum', 'Fälligkeit'], ['umsetzungszeitraum', 'Umsetzungszeitraum'],
  ['budget', 'Budget', 'Budget in CHF'], ['verantwortlichkeit', 'Verantwortlichkeit'], ['bemerkungen', 'Bemerkung', 'Bemerkungen']
];
const IMPORT_STATUS_ALIAS = { 'geplant': 'Geplant', 'umsetzung': 'Umsetzung', 'in umsetzung': 'Umsetzung', 'abschluss': 'Abschluss', 'abgeschlossen': 'Abschluss', 'erledigt': 'Abschluss', 'verworfen': 'Verworfen' };

function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const head = text.split(/\r?\n/)[0] || '';
  const delim = (head.match(/;/g) || []).length >= (head.match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let row = [], cur = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else quoted = false; } else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === delim) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ''));
}

// Liest die Zeilen ein. Ungültige Werte werden nicht übernommen und je Zeile unter «hinweise» gemeldet.
function csvZuMassnahmen(p, rows) {
  const norm = h => h.trim().toLowerCase().replace(/[^a-zäöü]/g, '');
  const cols = rows[0].map(h => { const c = CSV_SPALTEN.find(([, ...titel]) => titel.some(t => norm(t) === norm(h))); return c && c[0]; });
  if (!cols.includes('name')) return null;
  const personen = [...contacts.map(formatContactLabel), ...p.massnahmen.map(m => m.verantwortlichkeit)];
  const ausListe = liste => v => liste.find(x => x.toLowerCase() === v.toLowerCase());
  const datum = v => { const d = parseCHDate(v); return d && formatDate(d); };
  const pruefer = {
    ausEpa: ausListe(['Ja', 'Nein']), handlungsfeld: ausListe(HANDLUNGSFELDER), aktivitaetsbereich: ausListe(AKTIVITAETSBEREICHE),
    prioritaet: ausListe(PRIORITAETEN), prozessstatus: v => IMPORT_STATUS_ALIAS[v.toLowerCase()],
    startdatum: datum, faelligkeitsdatum: datum, verantwortlichkeit: ausListe(personen),
    budget: v => { const z = v.replace(/CHF|['’\s]/gi, ''); return /^\d+$/.test(z) && formatChf(Number(z)); }
  };
  return rows.slice(1).map(r => {
    const o = { hinweise: [] };
    CSV_SPALTEN.forEach(([k]) => { o[k] = ''; });
    cols.forEach((k, i) => {
      let v = (r[i] || '').replace(/\r\n/g, '\n').trim();
      if (!k || !v || v === '-' || k === 'umsetzungszeitraum') return;   // Zeitraum wird immer berechnet
      if (pruefer[k]) {
        const ok = pruefer[k](v);
        if (!ok) { o.hinweise.push(`${CSV_SPALTEN.find(c => c[0] === k)[1]} «${v}» ungültig`); return; }
        v = ok;
      }
      o[k] = v;
    });
    if (o.startdatum && o.faelligkeitsdatum && parseCHDate(o.faelligkeitsdatum) <= parseCHDate(o.startdatum)) {
      o.hinweise.push('Fälligkeitsdatum liegt nicht nach dem Startdatum, beide Daten ungültig');
      o.startdatum = o.faelligkeitsdatum = '';
    }
    return o;
  }).filter(o => o.name);
}

// Felder, die sich durch die Zeile tatsächlich ändern (leere Zellen ändern nichts)
function importAenderungen(m, r) {
  const neu = {};
  CSV_SPALTEN.forEach(([k]) => {
    if (k !== 'id' && k !== 'umsetzungszeitraum' && r[k] && r[k] !== String(m[k] || '').replace(/\r\n/g, '\n').trim()) neu[k] = r[k];
  });
  return neu;
}

const importOffen = m => !massnahmeBeendet(m);

function importVorschlag(p, r) {
  const n = s => (s || '').trim().toLowerCase();
  const m = (r.id && p.massnahmen.find(x => n(x.id) === n(r.id))) || (r.esNr && p.massnahmen.find(x => n(x.esNr) === n(r.esNr))) || p.massnahmen.find(x => n(x.name) === n(r.name));
  return m ? m.id : '';
}

function importStarten(p, rows, datei) {
  state.import = { step: 2, datei, rows, auto: rows.map(r => importVorschlag(p, r)).map((id, i, alle) => alle.indexOf(id) === i ? id : ''), ziel: [], alt: {}, fehler: '' };
  state.import.ziel = state.import.auto.map(id => id || 'neu');
}

function importDemoZeilen(p) {
  const offen = p.massnahmen.filter(importOffen);
  const weiter = { 'Geplant': 'Umsetzung', 'Umsetzung': 'Abschluss' };
  const rows = offen.slice(0, 3).map(m => ({ esNr: m.esNr === '-' ? '' : m.esNr, name: m.name, beschreibung: m.beschreibung, status: weiter[m.prozessstatus] || m.prozessstatus, bemerkung: 'Stand gemäss Import aktualisiert.' }));
  if (offen[3]) rows.push({ esNr: '', name: offen[3].name + ' (neu formuliert)', beschreibung: offen[3].beschreibung, status: offen[3].prozessstatus, bemerkung: 'Umbenannt, ohne ES-Nr. – bitte zuordnen.' });
  rows.push({ esNr: '', name: 'Photovoltaik auf Schulhausdächern', beschreibung: 'Neue Massnahme aus der Importdatei.', status: 'Geplant', bemerkung: '' });
  return rows;
}

function importZielOptionen(p, wert) {
  const esNr = m => (m.esNr && m.esNr !== '-') ? m.esNr + ' · ' : '';
  const opt = (m, marke) => '<option value="' + escapeAttr(m.id) + '"' + (wert === m.id ? ' selected' : '') + (marke ? ' class="imp-opt-beendet"' : '') + '>' + escapeHtml(esNr(m) + m.name) + (marke ? '  [' + marke + ']' : '') + '</option>';
  const offen = p.massnahmen.filter(importOffen), beendet = p.massnahmen.filter(m => !importOffen(m));
  return '<option value="neu"' + (wert === 'neu' ? ' selected' : '') + '>Als neue Massnahme anlegen</option>' +
    '<option value="skip"' + (wert === 'skip' ? ' selected' : '') + '>Nicht importieren</option>' +
    '<optgroup label="Bestehende Massnahme aktualisieren">' + offen.map(m => opt(m)).join('') + '</optgroup>' +
    (beendet.length ? '<optgroup label="Abgeschlossen oder verworfen (aktualisieren)" class="imp-grp-beendet">' + beendet.map(m => opt(m, m.prozessstatus === 'Verworfen' ? '✕ Verworfen' : '✓ Abgeschlossen')).join('') + '</optgroup>' : '');
}

function importNichtErwaehnt(p) {
  return p.massnahmen.filter(m => importOffen(m) && !state.import.ziel.includes(m.id));
}

function renderImportDialog() {
  const p = findPlanung(state.planungId);
  const box = document.querySelector('#import-dialog .modal-box');
  if (!p || !box || !state.import) return;
  const imp = state.import;
  const oldBody = box.querySelector('.imp-body');
  const scrollTop = oldBody ? oldBody.scrollTop : 0;
  const plural = (n, e, m) => `${n} ${n === 1 ? e : m}`;
  const steps = ['Datei', 'Zuordnung', 'Zusammenfassung'];
  const stepper = `<ol class="imp-steps">${steps.map((s, i) => `<li class="${i + 1 === imp.step ? 'current' : i + 1 < imp.step ? 'done' : ''}"><span>${i + 1 < imp.step ? '✓' : i + 1}</span>${s}</li>`).join('')}</ol>`;
  let body = '', foot = '';
  if (imp.step === 1) {
    body = `<p>Laden Sie eine CSV-Datei mit den Massnahmen hoch. Im nächsten Schritt legen Sie fest, welche bestehenden Massnahmen aktualisiert werden und was mit den übrigen Massnahmen geschieht.</p>
      <div class="imp-drop">
        <label class="btn btn-primary">CSV-Datei auswählen<input type="file" accept=".csv,text/csv" data-import-file hidden></label>
        <span class="muted">oder</span>
        <button type="button" class="btn btn-outline" data-imp-action="demo">Beispieldatei verwenden</button>
      </div>
      ${imp.fehler ? `<div class="modal-msg">${escapeHtml(imp.fehler)}</div>` : ''}
      <h4 class="imp-section">Erwartete Spalten</h4>
      <p>${CSV_SPALTEN.map(c => `<code>${escapeHtml(c[1])}</code>`).join(' ')}</p>
      <p class="muted">Trennzeichen Semikolon oder Komma, Kopfzeile erforderlich. Pflichtspalte ist «Massnahme». Status: Geplant, Umsetzung, Abschluss oder Verworfen. Der Export hat dasselbe Format und kann nach dem Bearbeiten wieder importiert werden; der Umsetzungszeitraum wird berechnet. <button type="button" class="btn-link-inline" data-imp-action="template">Vorlage herunterladen</button></p>`;
    foot = `<span class="spacer"></span><button type="button" class="btn btn-outline" data-imp-action="close">Abbrechen</button>`;
  } else if (imp.step === 2) {
    const rest = importNichtErwaehnt(p);
    body = `<p><strong>${escapeHtml(imp.datei)}</strong> · ${plural(imp.rows.length, 'Massnahme', 'Massnahmen')} in der Datei.</p>
      <h4 class="imp-section">1 · Massnahmen aus der Datei</h4>
      <p class="muted">Entscheiden Sie pro Zeile, ob eine bestehende Massnahme aktualisiert, eine neue angelegt oder die Zeile ignoriert wird.</p>
      <ul class="imp-list">${imp.rows.map((r, i) => `<li class="imp-row">
        <div class="imp-main"><div class="imp-name">${escapeHtml(r.name)}${imp.auto[i] && imp.ziel[i] === imp.auto[i] ? '<span class="imp-badge">automatisch erkannt</span>' : ''}</div>
          <div class="imp-meta">${[r.esNr && 'ES-Nr. ' + escapeHtml(r.esNr), r.status && escapeHtml(r.status)].filter(Boolean).join(' · ') || 'keine weiteren Angaben'}</div>${r.hinweise && r.hinweise.length ? `<div class="imp-meta nf-warn-text">Wird nicht übernommen: ${escapeHtml(r.hinweise.join('; '))}</div>` : ''}</div>
        <select data-imp-ziel="${i}" aria-label="Zuordnung für ${escapeAttr(r.name)}">${importZielOptionen(p, imp.ziel[i])}</select>
      </li>`).join('')}</ul>
      <h4 class="imp-section">2 · Bestehende Massnahmen, die nicht in der Datei vorkommen</h4>
      ${rest.length ? `<div class="imp-bulk"><span class="muted">Für alle:</span>
          <select data-imp-alt-all aria-label="Für alle setzen"><option value="">Auswählen …</option>${IMPORT_ALT_AKTIONEN.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
        <ul class="imp-list">${rest.map(m => `<li class="imp-row">
          <div class="imp-main"><div class="imp-name">${escapeHtml(m.name)}</div><div class="imp-meta">${m.esNr && m.esNr !== '-' ? 'ES-Nr. ' + escapeHtml(m.esNr) + ' · ' : ''}aktuell ${escapeHtml(m.prozessstatus)}</div></div>
          <select data-imp-alt="${escapeAttr(m.id)}" aria-label="Was geschieht mit ${escapeAttr(m.name)}?">${IMPORT_ALT_AKTIONEN.map(([v, l]) => `<option value="${v}"${(imp.alt[m.id] || 'bleibt') === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
        </li>`).join('')}</ul>`
        : '<p class="muted">Alle offenen Massnahmen sind in der Datei enthalten.</p>'}`;
    foot = `<button type="button" class="btn btn-outline" data-imp-action="step" data-step="1">Zurück</button><span class="spacer"></span>
      <button type="button" class="btn btn-primary" data-imp-action="step" data-step="3">Weiter zur Zusammenfassung →</button>`;
  } else {
    const z = imp.ziel, rest = importNichtErwaehnt(p);
    const treffer = z.map((v, i) => { const m = p.massnahmen.find(x => x.id === v); return m && Object.keys(importAenderungen(m, imp.rows[i])).length > 0; });
    const nUeber = treffer.filter(t => t === true).length, nGleich = treffer.filter(t => t === false).length, nNeu = z.filter(v => v === 'neu').length, nSkip = z.filter(v => v === 'skip').length;
    const altN = a => rest.filter(m => (imp.alt[m.id] || 'bleibt') === a).length;
    const zeile = (n, t) => `<li class="${n ? '' : 'zero'}"><strong>${n}</strong><span>${t}</span></li>`;
    body = `<p>Bitte prüfen Sie die Zusammenfassung, bevor Sie importieren.</p>
      <ul class="imp-summary">
        ${zeile(nUeber, 'bestehende Massnahmen werden aktualisiert')}
        ${zeile(nGleich, 'bestehende Massnahmen sind unverändert')}
        ${zeile(nNeu, 'neue Massnahmen werden angelegt')}
        ${zeile(nSkip, 'Zeilen aus der Datei werden nicht importiert')}
        ${zeile(altN('Abschluss'), 'in der Datei nicht enthaltene Massnahmen werden als abgeschlossen markiert')}
        ${zeile(altN('Verworfen'), 'in der Datei nicht enthaltene Massnahmen werden auf «Verworfen» gesetzt')}
        ${zeile(altN('bleibt'), 'in der Datei nicht enthaltene Massnahmen bleiben unverändert')}
      </ul>
      <p class="muted">Beim Aktualisieren werden alle Angaben aus der Datei übernommen. Leere Felder in der Datei lassen den bisherigen Wert unverändert.</p>`;
    foot = `<button type="button" class="btn btn-outline" data-imp-action="step" data-step="2">Zurück</button><span class="spacer"></span>
      <button type="button" class="btn btn-primary" data-imp-action="run">Import durchführen</button>`;
  }
  box.innerHTML = `<div class="imp-head"><div><div class="imp-eyebrow">Nachführung ${escapeHtml(p.gemeinde)}</div><h3 id="imp-title">Massnahmen aus CSV importieren</h3></div>
      <button type="button" class="imp-close" data-imp-action="close" aria-label="Schliessen">✕</button></div>
    <div class="imp-body">${stepper}${body}</div>
    <div class="imp-foot">${foot}</div>`;
  const nb = box.querySelector('.imp-body');
  if (nb) nb.scrollTop = scrollTop;
}

function importAusfuehren(p) {
  const imp = state.import;
  let ueber = 0, neu = 0, alt = 0;
  const vorher = tabStaende(p);
  const nf = nfState(p), beruehre = id => { nf.beruehrt[id] = true; nf.massnahmen[id] = false; nfBearbeitet(p); };   // importierte/geänderte Massnahmen müssen noch geprüft und bestätigt werden
  imp.rows.forEach((r, i) => {
    const z = imp.ziel[i];
    if (z === 'skip') return;
    let m, werte;
    if (z === 'neu') {
      m = {
        id: `M-${nextMassnahmeSeq++}`, esNr: '-', name: '-', prozessstatus: 'Geplant', ausEpa: 'Nein',
        beschreibung: '-', handlungsfeld: '-', aktivitaetsbereich: '-', prioritaet: '-', umsetzungszeitraum: '-',
        startdatum: '-', faelligkeitsdatum: '-', budget: '-', verantwortlichkeit: '-', bemerkungen: '-'
      };
      werte = importAenderungen(m, r);
      p.massnahmen.push(m);
      neu++;
    } else {
      m = p.massnahmen.find(x => x.id === z);
      if (!m) return;
      werte = importAenderungen(m, r);
      if (!Object.keys(werte).length) return;   // unveränderte Zeile: Prüfstand bleibt
      ueber++;
    }
    Object.assign(m, werte);
    if (werte.startdatum || werte.faelligkeitsdatum) {
      const sd = parseCHDate(m.startdatum), dd = parseCHDate(m.faelligkeitsdatum);
      if (sd && dd) m.umsetzungszeitraum = umsetzungszeitraumFor(sd, dd);
    }
    beruehre(m.id);
  });
  importNichtErwaehnt(p).forEach(m => {
    const a = imp.alt[m.id] || 'bleibt';
    if (a === 'bleibt') return;
    m.prozessstatus = a; beruehre(m.id);
    alt++;
  });
  stempleAenderungen(p, vorher);
  return { ueber, neu, alt };
}

function openImportDialog() {
  if (document.getElementById('import-dialog')) return;
  state.import = { step: 1, datei: '', rows: [], auto: [], ziel: [], alt: {}, fehler: '' };
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'import-dialog';
  overlay.innerHTML = '<div class="modal-box modal-wide imp-box" role="dialog" aria-modal="true" aria-labelledby="imp-title"></div>';
  document.body.appendChild(overlay);
  const close = () => { overlay.remove(); state.import = null; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', e => {
    const p = findPlanung(state.planungId);
    if (e.target === overlay) { close(); return; }
    const btn = e.target.closest('[data-imp-action]');
    if (!btn || !p) return;
    const act = btn.dataset.impAction;
    if (act === 'close') close();
    else if (act === 'demo') { importStarten(p, importDemoZeilen(p), 'Beispieldatei_Massnahmen.csv'); renderImportDialog(); }
    else if (act === 'step') { state.import.step = Number(btn.dataset.step); renderImportDialog(); }
    else if (act === 'template') {
      csvHerunterladen('Vorlage_Massnahmen.csv', [{ esNr: '1.2.1', name: 'Beispiel-Massnahme', beschreibung: 'Kurze Beschreibung', prozessstatus: 'Umsetzung', bemerkungen: 'Aktueller Stand' }]);
    } else if (act === 'run') {
      const r = importAusfuehren(p);
      close();
      toast(`Import abgeschlossen: ${r.ueber} aktualisiert, ${r.neu} neu, ${r.alt} angepasst.`);
      renderPlanungDetail();
    }
  });
  overlay.addEventListener('change', e => {
    const t = e.target, p = findPlanung(state.planungId);
    if (!p || !state.import) return;
    if (t.matches('input[type=file][data-import-file]')) {
      const f = t.files[0];
      if (!f) return;
      f.arrayBuffer().then(buf => {
        let txt;
        try { txt = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (err) { txt = new TextDecoder('windows-1252').decode(buf); }
        const rows = parseCsv(txt);
        const items = rows.length ? csvZuMassnahmen(p, rows) : null;
        if (!items || !items.length) { state.import.fehler = 'Die Datei konnte nicht gelesen werden: Es braucht eine Kopfzeile mit der Spalte «Massnahme» und mindestens eine Zeile.'; renderImportDialog(); return; }
        importStarten(p, items, f.name);
        renderImportDialog();
      });
    } else if (t.dataset.impZiel !== undefined) { state.import.ziel[Number(t.dataset.impZiel)] = t.value; renderImportDialog(); }
    else if (t.dataset.impAlt !== undefined) { state.import.alt[t.dataset.impAlt] = t.value; }
    else if (t.matches('[data-imp-alt-all]')) {
      if (t.value) importNichtErwaehnt(p).forEach(m => { state.import.alt[m.id] = t.value; });
      renderImportDialog();
    }
  });
  renderImportDialog();
}

/* ---- Nachführung (alle 4 Jahre): Phasen, Prüfstand, Historie ---- */
const NF_VORLAUF_MONATE = 12;   // so früh vor der Frist öffnet sich die Nachführung (Banner, Prüfformular)

function aktuellerBenutzerName() {
  if (state.personaId === 'admin') return 'Admin';
  const pe = rollenPersonas().find(x => x.id === state.personaId);
  return pe ? pe.name : state.role;
}
// Bereits erledigte Nachführungen. Alte Daten ohne Protokoll: aus «letzte Überprüfung» abgeleitet (einmalig, bevor sie überschrieben wird).
function nfInitLegacy(p) {
  if (p.nfBasisAnzahl !== undefined) return;
  const l = parseSwissDate(p.pruefstatus && p.pruefstatus.letzteUeberpruefung), s = parseSwissDate(p.epaBeratung && p.epaBeratung.datumBeratungsbeginn);
  p.nfBasisAnzahl = l && s ? Math.max(1, Math.floor((l - s) / (365.25 * 86400000 * 4))) : 0;
  p.nfLegacyDatum = l ? formatDate(l) : null;
}
function nfErledigt(p) { nfInitLegacy(p); return p.nfBasisAnzahl + (p.nfHistorie || []).length; }
// Bisherige Nachführungen, neueste zuerst
function nfHistorie(p) {
  nfInitLegacy(p);
  const liste = (p.nfHistorie || []).slice();
  if (p.nfBasisAnzahl > 0 && p.nfLegacyDatum) liste.push({ datum: p.nfLegacyDatum, von: null, aenderungen: null, massnahmen: null });
  return liste;
}
// Phase: vorab (Beratung läuft noch) · keine (Prüfpflicht beendet) · ruhend (Frist > 12 Monate) · offen (Frist innerhalb 12 Monate) · faellig
function nfPhase(p) {
  if (p.status !== 'Abschluss') return 'vorab';
  const t = naechstePruefungFor(p);
  if (!t) return 'keine';
  const now = new Date();
  if (now >= t) return 'faellig';
  return now >= new Date(t.getFullYear(), t.getMonth() - NF_VORLAUF_MONATE, t.getDate()) ? 'offen' : 'ruhend';
}
// Prüfformular ist aktiv: Frist nah/überschritten oder bewusst vorzeitig gestartet
function nfAktiv(p) {
  const ph = nfPhase(p);
  return ph === 'faellig' || ph === 'offen' || (ph === 'ruhend' && state.nfVorzeitigId === p.id);
}

// Prüfstand des laufenden Zyklus
function nfState(p) {
  if (!p.nfPruefung) p.nfPruefung = { angaben: false, ziele: false, massnahmen: {}, beruehrt: {} };
  if (!p.nfPruefung.beruehrt) p.nfPruefung.beruehrt = {};
  return p.nfPruefung;
}
// Bearbeitungsvermerk: wer die laufende Nachführung seit wann bearbeitet und zuletzt angefasst hat (kein Sperren, nur Hinweis)
function nfBearbeitet(p) {
  const nf = nfState(p), jetzt = new Date().toISOString(), wer = aktuellerBenutzerName();
  if (!nf.bearbeitung) nf.bearbeitung = { seit: jetzt, von: wer };
  nf.bearbeitung.zuletzt = jetzt; nf.bearbeitung.zuletztVon = wer;
}
function nfInBearbeitung(p) { return !!(p.nfPruefung && p.nfPruefung.bearbeitung); }
const nfDatumKurz = iso => formatDate(new Date(iso));
const nfNorm = v => (v && v !== '-') ? String(v) : '';
function nfStand(p) { const h = (p.nfHistorie || [])[0]; return h && h.stand ? h : null; }
function nfSnapshot(p) {
  const ef = p.energieplanungFelder, felder = {};
  [...NF_FELDER.angaben, ...NF_FELDER.ziele].forEach(f => { felder[f.key] = nfNorm(ef[f.key]); });
  const massnahmen = {};
  const namen = {}, details = {};
  p.massnahmen.forEach(m => { massnahmen[m.id] = m.prozessstatus; namen[m.id] = m.name; details[m.id] = nfMassnahmeDetails(m); });
  return { felder, massnahmen, namen, details };
}
// Änderungen seit der letzten Nachführung
function nfAenderungen(p) {
  const h = nfStand(p);
  if (!h) return null;
  const ef = p.energieplanungFelder;
  const felder = [...NF_FELDER.angaben, ...NF_FELDER.ziele].filter(f => nfNorm(ef[f.key]) !== (h.stand.felder[f.key] || ''));
  const neu = [], status = [];
  p.massnahmen.forEach(m => {
    if (!(m.id in h.stand.massnahmen)) neu.push(m.id);
    else if (h.stand.massnahmen[m.id] !== m.prozessstatus) status.push(m.id);
  });
  const entfernt = Object.keys(h.stand.massnahmen).filter(id => !p.massnahmen.some(m => m.id === id));
  return { datum: h.datum, felder, neu, status, entfernt };
}
// Massnahmen, die geprüft werden müssen: noch nicht abgeschlossen oder seit der letzten Nachführung neu/geändert
function nfZuPruefen(p) {
  const a = nfAenderungen(p), nf = nfState(p);
  return p.massnahmen.filter(m => nf.beruehrt[m.id] || !massnahmeBeendet(m) || (a && (a.neu.includes(m.id) || a.status.includes(m.id))));
}
function nfGeprueftAnzahl(p) { const nf = nfState(p); return nfZuPruefen(p).filter(m => nf.massnahmen[m.id] && !nfIstUeberfaellig(m)).length; }
// Was fehlt noch bis zum Abschluss? (leer = alles bestätigt)
function nfOffen(p) {
  const nf = nfState(p), offen = [];
  if (!nf.angaben) offen.push('Verantwortliche Personen');
  if (!nf.ziele) offen.push('Ziele');
  const zp = nfZuPruefen(p), rest = zp.length - nfGeprueftAnzahl(p);
  if (rest > 0) offen.push(rest === zp.length ? 'Massnahmen' : rest + (rest === 1 ? ' Massnahme' : ' Massnahmen'));
  return offen;
}
const NF_FELDER = {
  angaben: [
    { key: 'verantwortlichkeit', label: 'Kontakt Gemeinde', id: 'nf-verantwortlichkeit' },
    { key: 'beraterEnergieplanung', label: 'Berater/in Energieplanung', id: 'nf-berater' }
  ],
  ziele: [
    { key: 'nettoNullZiel', label: 'Netto-null Ziel', id: 'nf-netto', stacked: true },
    { key: 'energieeffizienzZiel', label: 'Energieeffizienz Ziel', id: 'nf-effizienz', stacked: true },
    { key: 'stromproduktionZiel', label: 'Stromproduktion Ziel', id: 'nf-strom', stacked: true }
  ]
};
function nfEdit() {
  if (!state.nfEdit || state.nfEditPid !== state.planungId) { state.nfEdit = {}; state.nfEditPid = state.planungId; }
  return state.nfEdit;
}
const nfPersonUnbekannt = v => !!nfNorm(v) && v !== KEINE_EXTERNE_BEGLEITUNG && !contacts.some(c => formatContactLabel(c) === v);

// Zeitleiste: Beratungsbeginn, 4-Jahres-Fristen, erledigte Nachführungen (mit Details im Tooltip), heute
function renderNachfuehrungZeitleiste(p, legendeImmerOffen) {
  const start = parseSwissDate(p.epaBeratung && p.epaBeratung.datumBeratungsbeginn);
  const next = naechstePruefungFor(p);
  if (!start || !next || p.status !== 'Abschluss') return '';
  const heute = new Date();
  const ende = heute > next ? new Date(heute.getFullYear(), heute.getMonth() + 6, heute.getDate()) : next;
  const span = ende - start;
  const pos = d => Math.min(100, Math.max(0, (d - start) / span * 100));
  const ph = nfPhase(p);
  const n = nfErledigt(p);
  let h = '<div class="nf-tl" aria-label="Zeitleiste der Nachführungen"><div class="nf-tl-track"><div class="nf-tl-line"><div class="nf-tl-fill" style="width:' + pos(heute) + '%"></div>' + (ph === 'faellig' ? '<div class="nf-tl-overdue" style="left:' + pos(next) + '%; width:' + Math.max(0, pos(heute) - pos(next)) + '%" title="Überfällig seit ' + formatDate(next) + '"></div>' : '') + '</div>';
  // Beginn
  h += '<span class="nf-tl-dot is-start is-num" style="left:0" data-tip="Beratungsbeginn ' + formatDate(start) + '">1</span>';
  // Fristen (Beginn + 4 Jahre; danach je nach Nachführung, siehe nfFristen)
  const fristen = nfFristen(p, start);
  for (let k = 0; k < fristen.length; k++) {
    const f = fristen[k], last = k === fristen.length - 1;
    h += '<span class="nf-tl-tick' + (last ? ' is-next' + (ph === 'faellig' ? ' is-warn' : '') : '') + '" style="left:' + pos(f) + '%" data-tip="' + (last ? 'Nächste Frist ' : 'Frist ') + formatDate(f) + '"></span>' +
         '<span class="nf-tl-lab is-below' + (last ? ' is-next' : '') + '" style="left:' + pos(f) + '%">' + (last ? 'Frist ' + formatDate(f) : f.getFullYear()) + '</span>';
  }
  // Meilensteine der Beratung (nummeriert, Legende unter der Zeitleiste)
  const eb = p.epaBeratung;
  const meilensteine = [
    { nr: 1, text: 'Beratungsbeginn', datum: formatDate(start) },
    { nr: 2, text: 'EPA Beratung abgeschlossen', datum: eb.epaAbschluss },
    { nr: 3, text: 'Fördergesuch eingereicht', datum: eb.gesuchseingang },
    { nr: 4, text: 'Beratung abgeschlossen', datum: eb.beratungAbschluss }
  ].filter(m => parseSwissDate(m.datum));
  // Liegen Punkte zu nah beieinander (z. B. Gesuch und Abschluss im selben Monat), werden sie für die Lesbarkeit minimal auseinandergeschoben. Das genaue Datum steht im Tooltip und in der Legende.
  const MIN_ABSTAND = 5;   // in % der Zeitleistenbreite
  let letzte = 0;
  meilensteine.filter(m => m.nr > 1).forEach(m => {
    const x = Math.min(100, Math.max(pos(parseSwissDate(m.datum)), letzte + MIN_ABSTAND));
    letzte = x;
    h += '<span class="nf-tl-dot is-step is-num" style="left:' + x + '%" data-tip="' + escapeAttr(m.text + ' ' + m.datum) + '">' + m.nr + '</span>';
  });
  // Frühere Fristen mit Fälligkeit und tatsächlicher Nachführung (zu spät / vorzeitig sichtbar)
  const fruehere = nfFristPaare(p, start).slice(0, -1).map((x, i) => {
    const d = x.erledigt, rel = !d ? '' : d > x.frist ? ' (zu spät)' : d < x.frist ? ' (vorzeitig)' : '';
    return '<span class="nf-tl-leg"><span class="nf-tl-legring is-done"></span>' + (i + 1) + '. Nachführung fällig <strong>' + escapeHtml(formatDate(x.frist)) + '</strong>' + (d ? ', erledigt <strong>' + escapeHtml(formatDate(d)) + '</strong>' + rel : '') + '</span>';
  }).join('');
  const legende = '<div class="nf-tl-legend">' + meilensteine.map(m => '<span class="nf-tl-leg"><span class="nf-tl-legnr' + (m.nr === 1 ? ' is-start' : '') + '">' + m.nr + '</span>' + escapeHtml(m.text) + ' <strong>' + escapeHtml(m.datum) + '</strong></span>').join('') +
    fruehere + '<span class="nf-tl-leg"><span class="nf-tl-legring' + (ph === 'faellig' ? ' is-warn' : '') + '"></span>' + (n === 0 ? 'Erste Nachführung fällig' : 'Nächste Nachführung fällig') + ' <strong>' + escapeHtml(formatDate(next)) + '</strong></span></div>';
  // Erledigte Nachführungen
  const erledigt = nfHistorie(p).slice().reverse();
  erledigt.forEach(e => {
    const d = parseSwissDate(e.datum);
    if (!d) return;
    const tip = 'Nachführung ' + e.datum + (e.von ? ' · ' + e.von : '') +
      (e.massnahmen ? ' · ' + e.massnahmen + ' Massnahmen' : '');
    h += '<span class="nf-tl-dot is-done" style="left:' + pos(d) + '%" data-tip="' + escapeAttr(tip) + '"></span><span class="nf-tl-lab is-above" style="left:' + pos(d) + '%">' + escapeHtml(e.datum) + '</span>';
  });
  // Heute
  const hp = pos(heute);
  const nah = erledigt.some(e => { const d = parseSwissDate(e.datum); return d && Math.abs(pos(d) - hp) < 14; });
  h += '<span class="nf-tl-today" style="left:' + hp + '%" title="Heute"></span>' + (nah ? '' : '<span class="nf-tl-lab is-above is-today" style="left:' + hp + '%">Heute</span>');
  // Im aufgeklappten «Verlauf» steht die Datenliste direkt darunter (kein eigener Aufklapp-Knopf)
  if (legendeImmerOffen) return h + '</div><div class="nf-tl-details is-offen">' + legende + '</div></div>';
  return h + '</div>' + '<details class="nf-tl-details"><summary title="Daten anzeigen" aria-label="Daten anzeigen"></summary>' + legende + '</details></div>';
}

// Link zum Prozessschritt, in dem die Planung gerade steht (damit klar ist, wo es weitergeht)
function nfLinkZumAktuellenSchritt(p) {
  const st = prozessSchrittFor(p);
  if (st.key === 'nachfuehrung') return '';
  const nr = PROZESS_TABS.findIndex(t => t.key === st.key) + 1;
  return '<button type="button" class="nf-goto" data-goto-tab="' + st.key + '">Zum aktuellen Schritt: ' + nr + ' ' + escapeHtml(st.label) + (st.sub ? ' <span class="nf-goto-sub">(' + escapeHtml(st.sub) + ')</span>' : '') + ' →</button>';
}
// Termin-Hinweis oben im Tab (Regelwerk nur als Tooltip)
function renderNachfuehrungTermin(p, aktion) {
  const eb = p.epaBeratung || {};
  const beginn = parseSwissDate(eb.datumBeratungsbeginn);
  const letzte = nfHistorie(p)[0];
  const rel = d => {
    const tage = Math.round((d - new Date()) / 86400000);
    if (tage < 0) return 'seit ' + Math.abs(Math.round(tage / 30.4)) + ' Monaten überfällig';
    if (tage < 60) return 'in ' + tage + ' Tagen';
    return tage < 730 ? 'in ' + Math.round(tage / 30.4) + ' Monaten' : 'in ' + (tage / 365.25).toFixed(1) + ' Jahren';
  };
  const regel = 'Die Nachführung ist alle 4 Jahre fällig: die erste Frist 4 Jahre nach Beratungsbeginn, jede weitere 4 Jahre nach der letzten Nachführung. Wurde eine Nachführung zu spät gemacht, gilt als Ausgangspunkt die ursprüngliche Frist. Eine vorzeitige Nachführung ist jederzeit möglich.';
  const ph = nfPhase(p), t = naechstePruefungFor(p);
  let art = 'info', titel, text = '', link = '';
  if (ph === 'keine') { titel = 'Keine weitere Nachführung erforderlich'; text = 'Die Prüfpflicht endet mit dem Jahr ' + PRUEFPFLICHT_ENDE_JAHR + '.'; }
  else if (ph === 'faellig') { art = 'warn'; titel = 'Nachführung fällig seit ' + formatDate(t); text = 'Verantwortliche Personen, Ziele und Massnahmen prüfen, danach unten abschliessen.'; }
  else if (ph === 'offen') { art = 'info'; titel = 'Nachführung fällig am ' + formatDate(t); text = rel(t).charAt(0).toUpperCase() + rel(t).slice(1); }
  else if (ph === 'ruhend' && aktion) { art = 'info'; titel = 'Vorzeitige Nachführung'; text = 'Reguläre Frist am ' + formatDate(t) + ' (' + rel(t) + ')'; }
  else if (ph === 'ruhend') { art = 'ok'; titel = (nfErledigt(p) === 0 ? 'Erste' : 'Nächste') + ' Nachführung am ' + formatDate(t); text = rel(t).charAt(0).toUpperCase() + rel(t).slice(1); }
  else if (beginn) { titel = 'Erste Nachführung am ' + formatDate(addYears(beginn, 4)); text = 'Möglich nach Abschluss der Beratung.'; link = nfLinkZumAktuellenSchritt(p); }
  else { titel = 'Termin der ersten Nachführung noch offen'; text = 'Ergibt sich mit dem Start der EPA Beratung.'; link = nfLinkZumAktuellenSchritt(p); }
  return '<div class="nf-due is-' + art + '" title="' + escapeAttr(regel) + '"><div class="nf-due-main"><div class="nf-due-title">' + escapeHtml(titel) + '</div>' + (link ? '<div class="nf-due-text nf-due-line"><span>' + escapeHtml(text) + '</span>' + link + '</div>' : (text ? '<div class="nf-due-text">' + escapeHtml(text) + '</div>' : '')) + '</div>' + (aktion ? '<div class="nf-due-action">' + aktion + '</div>' : '') + renderNachfuehrungZeitleiste(p) + '</div>';
}

function renderNachfuehrungAnleitung() {
  return '<details class="nf-howto"' + (state.nfAnleitungZu ? '' : ' open') + ' id="nf-howto"><summary>So funktioniert die Nachführung</summary>' +
    '<ol><li>Massnahmen aus Ihrem Tool per CSV importieren (empfohlen) und Verantwortliche Personen, Ziele sowie offene Massnahmen prüfen.</li>' +
    '<li>Jeden Bereich bestätigen. Abgeschlossene, unveränderte Massnahmen sind automatisch bestätigt.</li>' +
    '<li>«Nachführung abschliessen». Die nächste Frist folgt in 4 Jahren (bei verspäteter Nachführung 4 Jahre nach der ursprünglichen Frist).</li></ol></details>';
}

// Block (Angaben/Ziele): Ansicht mit «Unverändert bestätigen» / «Ändern», im Ändern-Modus Formular mit Sofort-Speichern
function renderNachfuehrungBlock(p, art, titel) {
  const ef = p.energieplanungFelder, nf = nfState(p), edit = !!nfEdit()[art];
  const geprueft = nf[art], stand = nfStand(p);
  const unbekannt = f => art === 'angaben' && nfPersonUnbekannt(ef[f.key]) ? '<div class="nf-warn">⚠ Diese Person ist nicht mehr in den Kontakten. Bitte aktualisieren.</div>' : '';
  let body = '';
  if (edit) {
    // Verantwortliche Personen: Auswahl ist bis «Bestätigen» nur ein Entwurf und kann mit «Abbrechen» verworfen werden
    const entwurf = nfEdit().entwurf || {};
    body = NF_FELDER[art].map(f => {
      const inp = art === 'angaben'
        ? personSelect(f.id, f.key in entwurf ? entwurf[f.key] : ef[f.key], f.key === 'verantwortlichkeit' ? p.gemeinde : null, f.key === 'beraterEnergieplanung', f.key === 'beraterEnergieplanung' ? KEINE_EXTERNE_BEGLEITUNG : null)
        : '<textarea id="' + f.id + '" rows="3">' + escapeHtml(fixDash(ef[f.key])) + '</textarea>';
      return '<div class="form-field is-inline"><label>' + f.label + (f.key === 'verantwortlichkeit' ? kontaktGemeindeInfo() : '') + '</label><div class="form-field-body">' + inp + unbekannt(f) + '</div></div>';
    }).join('');
    body += '<div class="nf-block-actions"><span class="nf-autosave">' + (art === 'angaben' ? 'Änderungen werden mit «Bestätigen» gespeichert.' : 'Änderungen werden automatisch gespeichert.') + '</span>' +
      (art === 'angaben' ? '<button type="button" class="btn btn-outline btn-sm" id="btn-nf-angaben-abbrechen">Abbrechen</button>' : '') +
      '<button type="button" class="btn btn-primary btn-sm" data-nf-fertig="' + art + '">Bestätigen</button></div>';
  } else {
    body = NF_FELDER[art].map(f => {
      const row = f.stacked ? fieldStacked(f.label, ef[f.key]) : field(f.label, ef[f.key], f.key === 'verantwortlichkeit' ? kontaktGemeindeInfo() : '');
      const alt = stand ? (stand.stand.felder[f.key] || '') : null;
      const geaendert = stand && alt !== nfNorm(ef[f.key]);
      return row + unbekannt(f) + (geaendert ? '<details class="nf-vorher-d"><summary>geändert seit ' + escapeHtml(stand.datum) + ' · früheren Stand anzeigen</summary><div class="nf-vorher">' + (alt ? escapeHtml(alt) : '<em>leer</em>') + '</div></details>' : '');
    }).join('');
    body += '<div class="nf-block-actions">' +
      '<button type="button" class="btn btn-secondary btn-sm btn-with-icon" data-nf-aendern="' + art + '" title="Bearbeiten" aria-label="Bearbeiten"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></button>' +
      (geprueft ? '<span class="nf-bestaetigt"><svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 20.6 7.4 19.2 6z"/></svg>Bestätigt</span>' : '<button type="button" class="btn btn-secondary btn-sm btn-with-icon" data-nf-ok="' + art + '" title="Unverändert bestätigen"><svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 20.6 7.4 19.2 6z"/></svg><span>Bestätigen</span></button>') +
      '</div>';
  }
  return '<div class="nf-block"><div class="nf-block-head"><h3 class="subheading">' + titel + '</h3></div>' + body + '</div>';
}

// Stand einer früheren Nachführung (schreibgeschützt): Personen, Ziele und Massnahmen so, wie sie beim Abschluss jener Nachführung waren.
// Bewusst kein Vergleich mit anderen Ständen (Product Owner: Änderungsübersicht nicht nötig).
function renderNachfuehrungStandTeile(s) { return renderNachfuehrungStand(s, true); }
function renderNachfuehrungStand(s, nurTeile) {
  const personen = NF_FELDER.angaben.map(f => field(f.label, s.felder[f.key] || '-')).join('');
  const ziele = NF_FELDER.ziele.map(f => fieldStacked(f.label, s.felder[f.key] || '-')).join('');
  const nr = id => parseInt(String(id).replace(/\D/g, ''), 10) || 0;
  const ids = Object.keys(s.massnahmen).sort((a, b) => nr(a) - nr(b));
  const z = (l, v) => '<div class="nf-lesen-item"><span class="nf-lesen-label">' + l + '</span><span>' + escapeHtml(val(v)) + '</span></div>';
  const breit = (l, v) => v ? '<div class="nf-lesen-item is-wide"><span class="nf-lesen-label">' + l + '</span><span>' + escapeHtml(v) + '</span></div>' : '';
  const massnahmen = ids.map(id => {
    const d = (s.details && s.details[id]) || {};
    const name = (s.namen && s.namen[id]) || d.name || '';
    const kopf = '<span class="nf-chg-id">' + escapeHtml(id) + '</span> <strong>' + escapeHtml(name) + '</strong> <span class="nf-chg-meta">· ' + escapeHtml(s.massnahmen[id] || '-') + (d.faelligkeitsdatum ? ' · fällig ' + escapeHtml(d.faelligkeitsdatum) : '') + '</span>';
    if (!s.details || !s.details[id]) return '<li class="nf-stand-m nf-stand-m-flach">' + kopf + '</li>';
    return '<li class="nf-stand-m"><details><summary>' + kopf + '</summary><div class="nf-lesen">' +
      breit('Beschreibung', d.beschreibung || '-') +
      z('ES-Nr.', d.esNr) + z('Handlungsfeld', d.handlungsfeld) + z('Aktivitätsbereich', d.aktivitaetsbereich) +
      z('Startdatum', d.startdatum) + z('Fälligkeit', d.faelligkeitsdatum) + z('Priorität', d.prioritaet) +
      z('Budget', d.budget) + z('Verantwortlichkeit', d.verantwortlichkeit) +
      breit('Bemerkungen', d.bemerkungen) +
      '</div></details></li>';
  }).join('');
  if (nurTeile) return { personen, ziele, massnahmen: ids.length ? '<ul class="nf-stand-liste">' + massnahmen + '</ul>' : '<div class="nf-chg-leer">Keine Massnahmen erfasst.</div>' };
  return '<div class="nf-stand">' +
    '<div class="nf-stand-gruppe"><div class="nf-chg-titel">Verantwortliche Personen</div>' + personen + '</div>' +
    '<div class="nf-stand-gruppe"><div class="nf-chg-titel">Ziele</div>' + ziele + '</div>' +
    '<div class="nf-stand-gruppe"><div class="nf-chg-titel">Massnahmen (' + ids.length + ')</div>' +
      (ids.length ? '<ul class="nf-stand-liste">' + massnahmen + '</ul>' : '<div class="nf-chg-leer">Keine Massnahmen erfasst.</div>') + '</div>' +
    '</div>';
}
function renderNachfuehrungHistorie(p) {
  const hist = nfHistorie(p);
  if (!hist.length) return '';
  const total = nfErledigt(p);
  const zeilen = hist.map((h, i) => {
    const nr = total - i;   // neueste zuerst; der Altdaten-Eintrag (ohne Protokoll) zählt als letzte der alten Nachführungen
    const meta = [h.von ? 'von ' + h.von : '', h.stand ? Object.keys(h.stand.massnahmen).length + ' Massnahmen' : 'keine Details gespeichert'].filter(Boolean).join(' · ');
    const kopf = '<span class="nf-hist-datum">' + nr + '. Nachführung · ' + escapeHtml(h.datum) + '</span><span class="nf-hist-meta">' + escapeHtml(meta) + '</span>';
    const body = h.stand ? '<div class="nf-stand-hinweis">Stand beim Abschluss dieser Nachführung (nur lesen).</div>' + renderNachfuehrungStand(h.stand)
      : '<div class="nf-chg-leer">Zu dieser Nachführung sind keine Details gespeichert (Altdaten aus der Zeit vor dem Protokoll).</div>';
    return '<li class="nf-hist-eintrag"><details><summary>' + kopf + '</summary><div class="nf-hist-body">' + body + '</div></details></li>';
  });
  return '<div class="nf-historie"><div class="nf-historie-titel">Bisherige Nachführungen (' + hist.length + ')</div><div class="nf-historie-sub">Nachführung anwählen, um die damaligen Personen, Ziele und Massnahmen anzuzeigen.</div><ul class="nf-hist-liste">' + zeilen.join('') + '</ul></div>';
}

// Details einer Massnahme direkt unter der Zeile (ohne den Tab zu verlassen); alle Felder sind änderbar und werden sofort gespeichert
// ---------- Prüfung der Massnahmen in der Nachführung: jede Massnahme wird mit ALLEN Feldern gezeigt und ausdrücklich bestätigt ----------
const NF_VERGANGEN_MSG = 'Die Fälligkeit liegt in der Vergangenheit. Bitte das Datum anpassen oder den Status auf «Abschluss» setzen.';
// Fehler einer Massnahme (Pflichtangaben wie im Massnahmenformular, Datumsregeln, Fälligkeit nicht in der Vergangenheit)
function nfMassnahmeFehler(m) {
  const f = {}, leer = v => isEmptyRequiredValue(v);
  ['name', 'beschreibung', 'handlungsfeld', 'aktivitaetsbereich', 'startdatum', 'faelligkeitsdatum'].forEach(k => { if (leer(m[k])) f[k] = 'Dieses Feld ist erforderlich.'; });
  if (m.ausEpa !== 'Ja' && m.ausEpa !== 'Nein') f.ausEpa = 'Bitte Ja oder Nein wählen.';
  const sd = leer(m.startdatum) ? null : parseCHDate(m.startdatum), dd = leer(m.faelligkeitsdatum) ? null : parseCHDate(m.faelligkeitsdatum);
  if (!leer(m.startdatum) && !sd) f.startdatum = MF_DATE_MSG;
  if (!leer(m.faelligkeitsdatum) && !dd) f.faelligkeitsdatum = MF_DATE_MSG;
  if (sd && dd && dd <= sd) f.faelligkeitsdatum = 'Das Fälligkeitsdatum muss nach dem Startdatum liegen.';
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  if (dd && !f.faelligkeitsdatum && dd < heute && !massnahmeBeendet(m)) f.faelligkeitsdatum = NF_VERGANGEN_MSG;
  return f;
}
function nfIstUeberfaellig(m) {
  const d = parseSwissDate(m.faelligkeitsdatum), heute = new Date(); heute.setHours(0, 0, 0, 0);
  return !!(d && d < heute && !massnahmeBeendet(m));
}
function nfMarkHtml(p, m) {
  const nf = nfState(p), pruefen = nfZuPruefen(p).some(x => x.id === m.id);
  if (!pruefen) return '<span class="nf-mark is-auto" title="Abgeschlossen und unverändert, keine Bestätigung nötig">–</span>';
  if (nf.massnahmen[m.id] && !nfIstUeberfaellig(m)) return '<span class="nf-mark is-ok" title="Bestätigt">✓</span>';
  if (nfIstUeberfaellig(m)) return '<span class="nf-mark is-warn" title="Fälligkeit liegt in der Vergangenheit">!</span>';
  return '<span class="nf-mark" title="Noch zu prüfen"></span>';
}
// Ausgewählte Massnahme: gewählte, sonst die erste noch nicht bestätigte
// Angezeigte Liste der Prüfung (ggf. sortiert; ohne Sortierung in der Reihenfolge der Massnahmen)
function nfListe(p) {
  const basis = state.nfAlle ? p.massnahmen : nfZuPruefen(p), s = state.nfSort;
  if (!s) return basis;
  const dir = s.dir === 'desc' ? -1 : 1;
  const wert = m => s.field === 'faelligkeitsdatum' ? (parseSwissDate(m.faelligkeitsdatum) || null) : String(m[s.field] || '');
  return basis.slice().sort((a, b) => {
    const x = wert(a), y = wert(b);
    if (s.field === 'faelligkeitsdatum') { if (!x && !y) return 0; if (!x) return 1; if (!y) return -1; return (x - y) * dir; }
    return String(x).localeCompare(String(y), 'de', { numeric: true }) * dir;
  });
}
function nfPruefAuswahl(p) {
  const zp = nfZuPruefen(p), nf = nfState(p), liste = state.nfAlle ? p.massnahmen : zp;
  let id = state.nfPruefId;
  if (!id || !liste.some(m => m.id === id)) { const erste = zp.find(m => !nf.massnahmen[m.id]) || zp[0] || null; id = erste ? erste.id : null; }
  return id;
}

function renderNachfuehrungPruefKarte(p, m, liste) {
  const nf = nfState(p), zp = nfZuPruefen(p), inZp = zp.some(x => x.id === m.id);
  if (!geoEdit) state.mfGeo = undefined;   // kein Geodaten-Entwurf aus dem Massnahmenformular in die Prüfkarte übernehmen
  const err = (state.nfFehler && state.nfFehler[m.id]) || {};
  const ok = !inZp || (!!nf.massnahmen[m.id] && !nfIstUeberfaellig(m));
  const idx = liste.findIndex(x => x.id === m.id);
  const fid = k => 'nfp-' + m.id + '-' + k, dk = k => m.id + '|' + k;
  const esc = escapeHtml, att = escapeAttr;
  const feld = (key, label, control, req, wide) => '<div class="nfp-field' + (wide ? ' is-wide' : '') + (err[key] ? ' has-error' : '') + '" data-nfp-feld="' + key + '"><label for="' + fid(key) + '">' + label + (req ? '<span class="req">*</span>' : '') + '</label>' + control + (err[key] ? '<div class="field-error-msg">' + esc(err[key]) + '</div>' : '') + '</div>';
  const text = (key, ph) => '<input type="text" id="' + fid(key) + '" data-nfp="' + dk(key) + '" value="' + att(fixDash(m[key])) + '"' + (ph ? ' placeholder="' + att(ph) + '"' : '') + ' autocomplete="off">';
  const area = (key, rows) => '<textarea id="' + fid(key) + '" rows="' + rows + '" data-nfp="' + dk(key) + '">' + esc(fixDash(m[key])) + '</textarea>';
  const auswahl = (key, werte, platzhalter) => '<select id="' + fid(key) + '" data-nfp="' + dk(key) + '">' + (platzhalter ? '<option value=""' + (!m[key] || m[key] === '-' ? ' selected' : '') + '>' + platzhalter + '</option>' : '') + werte.map(w => '<option' + (w === m[key] ? ' selected' : '') + '>' + esc(w) + '</option>').join('') + '</select>';
  const datum = key => '<div class="date-field-wrap"><input type="text" id="' + fid(key) + '" data-nfp="' + dk(key) + '" placeholder="dd.MM.yyyy" autocomplete="off" value="' + att(fixDash(m[key])) + '"><button type="button" class="cal-btn" data-nfp-cal="' + fid(key) + '" aria-label="Datum wählen">📅</button></div>';
  const budgetWert = m.budget && m.budget !== '-' ? formatChfAmount(parseChfAmount(m.budget) ?? '') : '';
  const budget = '<input type="text" id="' + fid('budget') + '" data-nfp="' + dk('budget') + '" data-chf inputmode="numeric" placeholder="Budget in CHF (ganze Zahl)" autocomplete="off" value="' + att(budgetWert) + '">';
  const epa = yesNoSelect(fid('ausEpa'), m.ausEpa).replace('<input type="hidden"', '<input type="hidden" data-nfp="' + dk('ausEpa') + '"');
  const person = personSelect(fid('verantwortlichkeit'), m.verantwortlichkeit).replace('<select ', '<select data-nfp="' + dk('verantwortlichkeit') + '" ');
  const zeitraum = '<input type="text" id="' + fid('umsetzungszeitraum') + '" readonly tabindex="-1" value="' + att(fixDash(m.umsetzungszeitraum)) + '" placeholder="wird aus Start und Fälligkeit berechnet">';
  const status = ok
    ? '<span class="nfp-status is-ok" id="nfp-status">✓ Bestätigt</span>'
    : '<span class="nfp-status" id="nfp-status">Noch nicht bestätigt</span>';
  const warn = nfIstUeberfaellig(m) ? '<div class="nfp-warn" id="nfp-warn">⚠ ' + esc(NF_VERGANGEN_MSG) + '</div>' : '<div class="nfp-warn" id="nfp-warn" hidden></div>';
  const vorher = idx > 0 ? liste[idx - 1].id : null, nachher = idx >= 0 && idx < liste.length - 1 ? liste[idx + 1].id : null;
  const aktion = inZp
    ? '<button type="button" class="btn btn-primary" id="btn-nfp-ok">' + (ok ? 'Erneut bestätigen' : 'Bestätigen') + (nachher ? ' und weiter' : '') + '</button>'
    : '<span class="nfp-hinweis">Abgeschlossen und unverändert: keine Bestätigung nötig. Eine Änderung setzt die Massnahme wieder auf «zu prüfen».</span>';
  const verwerfen = nf.neu && nf.neu[m.id] ? '<button type="button" class="btn-link nfp-verwerfen" id="btn-nfp-verwerfen">Massnahme verwerfen</button>' : '';
  return '<div class="nfp-karte" id="nfp-karte">' +
    '<div class="nfp-kopf"><div class="nfp-titel"><span class="nfp-id">' + esc(m.id) + '</span><span class="nfp-name">' + esc(fixDash(m.name) || 'Neue Massnahme') + '</span></div>' + (inZp ? status : '') + '</div>' +
    '<div class="nfp-zaehler">Massnahme ' + (idx + 1) + ' von ' + liste.length + ' · alle Angaben prüfen und bei Bedarf anpassen · <button type="button" class="btn-link" id="btn-nfp-liste">↑ Zur Übersicht</button></div>' + warn +
    '<div class="nfp-grid">' +
      feld('name', 'Name', text('name'), true, true) +
      feld('esNr', 'ES-Nr.', text('esNr', 'bspw. 1.2.1')) +
      feld('ausEpa', 'Massnahme aus EPA', epa, true) +
      feld('beschreibung', 'Beschreibung', area('beschreibung', 3), true, true) +
      feld('handlungsfeld', 'Handlungsfeld', auswahl('handlungsfeld', HANDLUNGSFELDER, 'Handlungsfeld auswählen...'), true) +
      feld('aktivitaetsbereich', 'Aktivitätsbereich', auswahl('aktivitaetsbereich', AKTIVITAETSBEREICHE, 'Aktivitätsbereich auswählen...'), true) +
      feld('prioritaet', 'Priorität', auswahl('prioritaet', PRIORITAETEN, '–')) +
      feld('prozessstatus', 'Prozessstatus', auswahl('prozessstatus', MASSNAHME_STATUS), true) +
      feld('startdatum', 'Startdatum', datum('startdatum'), true) +
      feld('faelligkeitsdatum', 'Fälligkeitsdatum', datum('faelligkeitsdatum'), true) +
      feld('umsetzungszeitraum', 'Umsetzungszeitraum', zeitraum) +
      feld('budget', 'Budget in CHF', budget, false) +
      feld('verantwortlichkeit', 'Verantwortlichkeit', person, false, true) +
      feld('bemerkungen', 'Bemerkungen / aktueller Stand', area('bemerkungen', 2), false, true) +
      '<div class="nfp-field is-wide"><label>Geografische Markierung</label><div id="geo-editor">' + geoEditorHtml(p, m) + '</div></div>' +
    '</div>' +
    '<div class="nfp-fuss"><div class="nfp-nav">' +
      '<button type="button" class="btn btn-outline btn-sm" data-nfp-nav="' + att(vorher || '') + '"' + (vorher ? '' : ' disabled') + '>← Vorherige</button>' +
      '<button type="button" class="btn btn-outline btn-sm" data-nfp-nav="' + att(nachher || '') + '"' + (nachher ? '' : ' disabled') + '>Nächste →</button>' +
    '</div><div class="nfp-aktion">' + verwerfen + aktion + '</div></div></div>';
}

const NF_EXPORT_KNOPF = '<button type="button" class="btn btn-outline btn-sm" id="btn-nf-export" title="Alle Massnahmen als CSV herunterladen (auch abgeschlossene und verworfene)">CSV exportieren</button>';

function renderNachfuehrungMassnahmenPruefung(p) {
  const nf = nfState(p), zp = nfZuPruefen(p), a = nfAenderungen(p), alle = !!state.nfAlle;
  const liste = nfListe(p), selId = nfPruefAuswahl(p), sel = selId ? p.massnahmen.find(m => m.id === selId) : null;
  const abgeschl = p.massnahmen.length - zp.length;
  const rows = liste.map(m => {
    const marke = a && a.neu.includes(m.id) ? ' <span class="nf-tag">neu</span>' : a && a.status.includes(m.id) ? ' <span class="nf-tag">Status geändert</span>' : '';
    return '<tr class="nf-prow' + (m.id === selId ? ' is-aktiv' : '') + '" data-nf-prow="' + escapeAttr(m.id) + '"><td class="nf-mark-cell" data-nf-mark="' + escapeAttr(m.id) + '">' + nfMarkHtml(p, m) + '</td><td>' + escapeHtml(m.id) + '</td><td class="md-row-name">' + escapeHtml(m.name) + geoIcon(m) + marke + '</td><td>' + escapeHtml(m.prozessstatus) + '</td><td class="cell-termin' + (nfIstUeberfaellig(m) ? ' is-ueberfaellig' : '') + '" data-nf-termin="' + escapeAttr(m.id) + '">' + escapeHtml(val(m.faelligkeitsdatum)) + '</td></tr>';
  }).join('');
  const badge = '<span id="nf-mass-badge" class="nf-badge' + (nfGeprueftAnzahl(p) === zp.length ? ' is-done' : '') + '">' + nfGeprueftAnzahl(p) + ' von ' + zp.length + ' bestätigt</span>';
  const tools = '<span class="nf-pk-tools">' +
    (abgeschl > 0 ? '<button type="button" class="btn-link" id="btn-nf-toggle-alle">' + (alle ? 'Nur zu prüfende anzeigen' : 'Alle ' + p.massnahmen.length + ' anzeigen (' + abgeschl + ' beendet)') + '</button>' : '') +
    '<button type="button" class="btn btn-primary btn-sm btn-with-icon" id="btn-nf-neu" title="Neue Massnahme erfassen, ohne die Nachführung zu verlassen"><svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg><span>Neue Massnahme</span></button>' +
    '<button type="button" class="btn btn-outline btn-sm btn-with-icon" id="btn-nf-import" title="Bestehende Massnahmen werden aktualisiert, neue ergänzt. Betroffene Massnahmen müssen danach trotzdem geprüft und bestätigt werden."><svg viewBox="0 0 24 24"><path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/></svg><span>CSV importieren</span></button>' + NF_EXPORT_KNOPF + '</span>';
  if (!p.massnahmen.length) return '<div class="nf-pk-kopf">' + tools + '</div><div class="empty-state">Keine Massnahmen vorhanden.</div>';
  if (!liste.length) return '<div class="nf-pk-kopf">' + badge + tools + '</div><div class="empty-state">Alle Massnahmen sind abgeschlossen und unverändert, nichts zu prüfen.</div>';
  return '<div class="nf-pk-kopf">' + badge + tools + '</div>' +
    '<div class="table-scroll"><table class="data-table massnahmen-table nf-table nf-ptable"><thead><tr><th class="nf-mark-cell"></th>' + [['id', 'ID'], ['name', 'Name'], ['prozessstatus', 'Prozessstatus'], ['faelligkeitsdatum', 'Fälligkeit']].map(([f, l]) => '<th class="nf-sort" data-nf-sort="' + f + '" title="Sortieren">' + l + ' <span class="sort-arrow">' + (state.nfSort && state.nfSort.field === f ? (state.nfSort.dir === 'asc' ? '▲' : '▼') : '↕') + '</span></th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
    (sel ? renderNachfuehrungPruefKarte(p, sel, liste) : '');
}

// Gezielte Aktualisierung nach einer Änderung (ohne Neuaufbau, damit der Fokus beim Tippen/Tabben erhalten bleibt)
function nfRefresh(p, id) {
  const m = p.massnahmen.find(x => x.id === id), nf = nfState(p), zp = nfZuPruefen(p);
  if (!m) return;
  const mark = $panel.querySelector('[data-nf-mark="' + id + '"]'); if (mark) mark.innerHTML = nfMarkHtml(p, m);
  const ter = $panel.querySelector('[data-nf-termin="' + id + '"]'); if (ter) { ter.textContent = val(m.faelligkeitsdatum); ter.classList.toggle('is-ueberfaellig', nfIstUeberfaellig(m)); }
  const ok = !zp.some(x => x.id === id) || (!!nf.massnahmen[id] && !nfIstUeberfaellig(m));
  const st = document.getElementById('nfp-status'); if (st) { st.textContent = ok ? '✓ Bestätigt' : 'Noch nicht bestätigt'; st.classList.toggle('is-ok', ok); }
  const wn = document.getElementById('nfp-warn'); if (wn) { const u = nfIstUeberfaellig(m); wn.hidden = !u; wn.textContent = u ? '⚠ ' + NF_VERGANGEN_MSG : ''; }
  const badge = document.getElementById('nf-mass-badge'); if (badge) { const g = nfGeprueftAnzahl(p); badge.textContent = g + ' von ' + zp.length + ' bestätigt'; badge.classList.toggle('is-done', g === zp.length); }
  const pill = $panel.querySelector('[data-nf-atile="massnahmen"] .nf-tile-pill');
  if (pill) { const fertig = zp.length === 0 || nfGeprueftAnzahl(p) === zp.length; pill.textContent = fertig ? '✓ Bestätigt' : 'Zu prüfen'; pill.classList.toggle('is-done', fertig); }
  const btn = document.getElementById('btn-prozess-aktion');
  if (btn) {
    const akt = prozessAktionFor(p, 'nachfuehrung');
    if (akt) {
      btn.disabled = !!akt.disabled; if (akt.hint) btn.title = akt.hint; else btn.removeAttribute('title');
      const hint = document.querySelector('.tab-footer-hint, .tab-footer-label');
      if (hint) { hint.className = akt.hint ? 'tab-footer-hint' : 'tab-footer-label'; hint.textContent = akt.hint || ('Prozess · Schritt 5 von ' + PROZESS_TABS.length); }
    }
  }
}


// Eine Statuszeile statt Hinweiskasten: Zustand, Termin und die einzige Aktion (vorzeitig nachführen)
function renderNachfuehrungStatuszeile(p, ph) {
  const t = naechstePruefungFor(p), letzte = nfHistorie(p)[0];
  const rel = d => {
    const tage = Math.round((d - new Date()) / 86400000);
    return tage < 730 ? 'in ' + Math.round(tage / 30.4) + ' Monaten' : 'in ' + (tage / 365.25).toFixed(1) + ' Jahren';
  };
  if (ph === 'keine' || !t) {
    return '<div class="nf-status is-info"><span class="nf-status-icon" aria-hidden="true">i</span><div class="nf-status-text"><div class="nf-status-title">Keine weitere Nachführung erforderlich</div><div class="nf-status-sub">Die Prüfpflicht endet mit dem Jahr ' + PRUEFPFLICHT_ENDE_JAHR + '.</div></div></div>';
  }
  const erste = nfErledigt(p) === 0;
  return '<div class="nf-status is-ok"><span class="nf-status-icon" aria-hidden="true">✓</span><div class="nf-status-text">' +
    '<div class="nf-status-title">Alles in Ordnung · ' + (erste ? 'Erste' : 'Nächste') + ' Nachführung am ' + escapeHtml(formatDate(t)) + '</div>' +
    '<div class="nf-status-sub">' + escapeHtml(rel(t)) + ' · öffnet sich automatisch ' + NF_VORLAUF_MONATE + ' Monate vor der Frist</div></div>' +
    '<button type="button" class="btn btn-outline btn-sm" id="btn-nf-vorzeitig">Vorzeitig nachführen</button></div>';
}

// Lesende Detailzeile einer Massnahme (Übersicht)
function renderNachfuehrungMassnahmeLesen(m) {
  const z = (l, v) => '<div class="nf-lesen-item"><span class="nf-lesen-label">' + l + '</span><span>' + escapeHtml(val(v)) + '</span></div>';
  return '<tr class="nf-detail-row"><td colspan="5"><div class="nf-lesen">' +
    '<div class="nf-lesen-item is-wide"><span class="nf-lesen-label">Beschreibung</span><span>' + escapeHtml(val(m.beschreibung)) + '</span></div>' +
    z('Startdatum', m.startdatum) + z('Fälligkeit', m.faelligkeitsdatum) + z('Umsetzungszeitraum', m.umsetzungszeitraum) + z('Priorität', m.prioritaet) +
    z('Budget', m.budget) + z('Verantwortlichkeit', m.verantwortlichkeit) +
    (m.bemerkungen && m.bemerkungen !== '-' ? '<div class="nf-lesen-item is-wide"><span class="nf-lesen-label">Bemerkungen</span><span>' + escapeHtml(m.bemerkungen) + '</span></div>' : '') +
    '</div></td></tr>';
}

// Schreibgeschützte Übersicht als drei Kacheln: ein Klick öffnet genau einen Bereich darunter (alles bleibt im Tab Nachführung)
function renderNachfuehrungUebersicht(p) {
  const ef = p.energieplanungFelder, offen = state.nfOv || null;
  const jetzt = new Date();
  const nAbg = p.massnahmen.filter(massnahmeBeendet).length;
  const nUeber = p.massnahmen.filter(m => { const d = parseSwissDate(m.faelligkeitsdatum); return !massnahmeBeendet(m) && d && d < jetzt; }).length;
  const nZiele = NF_FELDER.ziele.filter(f => !isEmptyRequiredValue(ef[f.key])).length;
  const name = v => (!v || v === '-') ? '–' : (v === KEINE_EXTERNE_BEGLEITUNG ? 'ohne externe Begleitung' : extractContactName(v));
  const kachel = (key, titel, sub) => '<button type="button" class="nf-tile' + (offen === key ? ' is-open' : '') + '" data-nf-tile="' + key + '" aria-expanded="' + (offen === key) + '">' +
    '<span class="nf-tile-titel">' + titel + '</span><span class="nf-tile-sub">' + sub + '</span></button>';
  let detail = '';
  if (offen === 'personen') {
    detail = NF_FELDER.angaben.map(f => field(f.label, ef[f.key])).join('');
  } else if (offen === 'ziele') {
    detail = NF_FELDER.ziele.map(f => fieldStacked(f.label, ef[f.key])).join('');
  } else if (offen === 'massnahmen') {
    const alle = !!state.nfOvAlle, liste = alle ? p.massnahmen : p.massnahmen.filter(m => !massnahmeBeendet(m));
    const rows = liste.map(m => {
      const auf = !!(state.nfDetails && state.nfDetails[m.id]);
      return '<tr class="nf-ov-row' + (m.id === state.massnahmeId ? ' active' : '') + '" data-nf-ov-open="' + escapeAttr(m.id) + '"><td>' + escapeHtml(m.id) + '</td><td class="md-row-name">' + escapeHtml(m.name) + '</td><td>' + escapeHtml(m.prozessstatus) + '</td><td>' + escapeHtml(val(m.faelligkeitsdatum)) + '</td><td class="nf-go"><span aria-hidden="true">' + (auf ? '▾' : '›') + '</span></td></tr>' + (auf ? renderNachfuehrungMassnahmeLesen(m) : '');
    }).join('');
    detail = '<div class="nf-ov-kopf"><span class="nf-ov-kopf-titel">' + (alle ? 'Alle Massnahmen' : 'Offene Massnahmen') + ' (' + liste.length + ')</span><span class="nf-pk-tools">' + (nAbg > 0 ? '<button type="button" class="btn-link" id="btn-nf-ov-alle">' + (alle ? 'Nur offene anzeigen' : 'Alle ' + p.massnahmen.length + ' anzeigen (' + nAbg + ' beendet)') + '</button>' : '') + NF_EXPORT_KNOPF + '</span></div>' +
      (liste.length ? '<div class="table-scroll"><table class="data-table massnahmen-table nf-table nf-ov-table"><thead><tr><th>ID</th><th>Name</th><th>Prozessstatus</th><th>Fälligkeit</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<div class="empty-state">' + (p.massnahmen.length ? 'Alle Massnahmen sind abgeschlossen.' : 'Keine Massnahmen vorhanden.') + '</div>');
  }
  return '<div class="nf-uebersicht"><div class="nf-tiles">' +
    kachel('personen', 'Verantwortliche Personen', offen === 'personen' ? 'Details unten' : escapeHtml(name(ef.verantwortlichkeit)) + '<br>' + escapeHtml(name(ef.beraterEnergieplanung))) +
    kachel('ziele', 'Ziele', nZiele + ' von ' + NF_FELDER.ziele.length + ' erfasst') +
    kachel('massnahmen', 'Massnahmen', p.massnahmen.length + ' Massnahmen<br>' + nAbg + ' beendet' + (nUeber ? ' · <span class="nf-warn-text">' + nUeber + ' überfällig</span>' : '')) +
    '</div>' + (detail ? '<div class="nf-tile-detail">' + detail + '</div>' : '') + '</div>';
}

// Statuszeile für den aktiven Zustand (offen / fällig / vorzeitig), gleiche Optik wie bei «nichts zu tun»
function renderNachfuehrungStatusAktiv(p, ph) {
  const t = naechstePruefungFor(p), letzte = nfHistorie(p)[0];
  const rel = d => {
    const tage = Math.round((d - new Date()) / 86400000);
    if (tage < 0) return 'seit ' + Math.abs(Math.round(tage / 30.4)) + ' Monaten überfällig';
    if (tage < 60) return 'in ' + tage + ' Tagen';
    return tage < 730 ? 'in ' + Math.round(tage / 30.4) + ' Monaten' : 'in ' + (tage / 365.25).toFixed(1) + ' Jahren';
  };
  let art = 'info', icon = 'i', titel, sub, aktion = '';
  if (ph === 'faellig') { art = 'warn'; icon = '!'; titel = 'Nachführung fällig seit ' + formatDate(t); sub = ''; }
  else if (ph === 'offen') { titel = 'Nachführung fällig am ' + formatDate(t); sub = rel(t).charAt(0).toUpperCase() + rel(t).slice(1); }
  else {
    titel = 'Vorzeitige Nachführung'; sub = 'Reguläre Frist am ' + formatDate(t) + ' (' + rel(t) + ')';
    aktion = '<button type="button" class="btn btn-outline btn-sm btn-with-icon nf-abbrechen" id="btn-nf-vorzeitig-ende"><svg viewBox="0 0 24 24"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg><span>Vorzeitige Nachführung abbrechen</span></button>';
  }
  // Bearbeitungshinweis (keine Sperre): seit wann die Nachführung läuft, und wenn jemand anderes zuletzt daran gearbeitet hat, wer
  let bearb = '';
  const b = nfInBearbeitung(p) ? p.nfPruefung.bearbeitung : null;
  if (b) {
    bearb = '<div class="nf-status-sub nf-bearbeitung">In Bearbeitung seit ' + escapeHtml(nfDatumKurz(b.seit)) + (b.von ? ' (begonnen von ' + escapeHtml(b.von) + ')' : '') + '.' +
      (b.zuletztVon && b.zuletztVon !== aktuellerBenutzerName() ? ' <strong>' + escapeHtml(b.zuletztVon) + '</strong> hat zuletzt am ' + escapeHtml(nfDatumKurz(b.zuletzt)) + ' daran gearbeitet. Änderungen sind bereits gespeichert und für alle sichtbar.' : '') + '</div>';
  }
  return '<div class="nf-status is-' + art + '"><span class="nf-status-icon" aria-hidden="true">' + icon + '</span><div class="nf-status-text"><div class="nf-status-title">' + escapeHtml(titel) + '</div><div class="nf-status-sub">' + (art === 'warn' ? escapeHtml(sub) : sub) + '</div>' + bearb + '</div>' + aktion + '</div>';
}

// Aktive Nachführung: Statuszeile, drei Kacheln mit Bestätigungsstand, darunter genau ein Bereich zum Prüfen/Bestätigen
function renderNachfuehrungAktiv(p, ph) {
  const nf = nfState(p), ef = p.energieplanungFelder, zp = nfZuPruefen(p), jetzt = new Date();
  const massFertig = zp.length === 0 || nfGeprueftAnzahl(p) === zp.length;
  const fertig = { personen: !!nf.angaben, ziele: !!nf.ziele, massnahmen: massFertig };
  const reihenfolge = ['personen', 'ziele', 'massnahmen'];
  let offen = state.nfAktivTab;                       // null = automatisch der erste noch nicht bestätigte Bereich, '' = keiner
  if (offen === null || offen === undefined) offen = reihenfolge.find(k => !fertig[k]) || '';
  const nUeber = zp.filter(nfIstUeberfaellig).length;   // gleiche Regel wie die rote Markierung in der Tabelle (Fälligkeit vor heute, nicht beendet)
  const name = v => (!v || v === '-') ? '–' : (v === KEINE_EXTERNE_BEGLEITUNG ? 'ohne externe Begleitung' : extractContactName(v));
  const nZiele = NF_FELDER.ziele.filter(f => !isEmptyRequiredValue(ef[f.key])).length;
  const kachel = (key, titel, sub) => '<button type="button" class="nf-tile' + (offen === key ? ' is-open' : '') + (fertig[key] ? ' is-done' : '') + '" data-nf-atile="' + key + '" aria-expanded="' + (offen === key) + '">' +
    '<span class="nf-tile-kopf"><span class="nf-tile-titel">' + titel + '</span><span class="nf-tile-pill' + (fertig[key] ? ' is-done' : '') + '">' + (fertig[key] ? '✓ Bestätigt' : 'Zu prüfen') + '</span></span>' +
    '<span class="nf-tile-sub">' + sub + '</span></button>';
  const detail = offen === 'personen' ? renderNachfuehrungBlock(p, 'angaben', 'Verantwortliche Personen')
    : offen === 'ziele' ? renderNachfuehrungBlock(p, 'ziele', 'Ziele')
    : offen === 'massnahmen' ? renderNachfuehrungMassnahmenPruefung(p) : '';
  return '<div class="nf-aktiv">' +
    renderNachfuehrungStatusAktiv(p, ph) +
        nfAkkAktuell(p, '<div class="nf-tiles">' +
      kachel('personen', 'Verantwortliche Personen', offen === 'personen' ? 'Details unten' : escapeHtml(name(ef.verantwortlichkeit)) + '<br>' + escapeHtml(name(ef.beraterEnergieplanung))) +
      kachel('ziele', 'Ziele', offen === 'ziele' ? 'Details unten' : nZiele + ' von ' + NF_FELDER.ziele.length + ' erfasst') +
      kachel('massnahmen', 'Massnahmen', offen === 'massnahmen' ? 'Details unten' : nfGeprueftAnzahl(p) + ' von ' + zp.length + ' bestätigt' + (nUeber ? '<br><span class="nf-warn-text">' + nUeber + ' überfällig</span>' : '')) +
    '</div>' +
    (detail ? '<div class="nf-tile-detail nf-aktiv-detail">' + detail + '</div>' : ''), true) +
    renderNachfuehrungVergangene(p) +
    '</div>';
}

// Vergangene Nachführungen (neueste zuerst) mit Frist, Status und gespeichertem Stand
function nfVergangene(p) {
  const start = parseSwissDate(p.epaBeratung && p.epaBeratung.datumBeratungsbeginn);
  const hist = nfHistorie(p), total = nfErledigt(p);
  const paare = start ? nfFristPaare(p, start).slice(0, -1) : [];
  return hist.map((h, i) => {
    const nr = total - i, x = paare[nr - 1], d = parseSwissDate(h.datum);
    const status = !x || !d ? 'erledigt' : d > x.frist ? 'zu spät' : d < x.frist ? 'vorzeitig' : 'fristgerecht';
    return { nr, datum: h.datum, frist: x ? formatDate(x.frist) : null, status, statusArt: status === 'zu spät' ? 'warn' : 'ok', von: h.von, stand: h.stand || null };
  });
}
// Offen-Zustand der Akkordeon-Einträge je Planung: 'aktuell' standardmässig offen, vergangene zu
function nfAkk(p) {
  if (!state.nfAkk || state.nfAkk.pid !== p.id) state.nfAkk = { pid: p.id, offen: { aktuell: true }, tab: {} };
  return state.nfAkk;
}
// Ein Akkordeon-Eintrag: gleicher Kopf für aktuelle und vergangene Nachführungen
function nfAkkEintrag(key, titel, meta, statusHtml, body, offen) {
  return '<section class="nf-akk' + (offen ? ' is-offen' : '') + (key === 'aktuell' ? ' is-aktuell' : '') + '" id="nf-akk-' + key + '">' +
    '<button type="button" class="nf-akk-kopf" data-nf-akk="' + key + '" aria-expanded="' + offen + '"><span class="nf-akk-chev" aria-hidden="true"></span>' +
    '<span class="nf-akk-titel">' + escapeHtml(titel) + '</span><span class="nf-akk-meta">' + escapeHtml(meta) + '</span>' + statusHtml + '</button>' +
    (offen ? '<div class="nf-akk-body">' + body + '</div>' : '') + '</section>';
}
// Kopf für die aktuelle Nachführung
function nfAkkAktuell(p, body, aktiv) {
  const n = nfErledigt(p) + 1, t = naechstePruefungFor(p), ph = nfPhase(p), b = nfInBearbeitung(p) ? p.nfPruefung.bearbeitung : null;
  const titel = aktiv ? n + '. Nachführung (aktuell)' : 'Aktueller Stand';
  const meta = [t ? 'Frist ' + formatDate(t) : '', b ? 'begonnen ' + nfDatumKurz(b.seit) + (b.von ? ' von ' + b.von : '') : ''].filter(Boolean).join(' · ');
  const st = !aktiv ? '' : ph === 'faellig' ? '<span class="nf-vl-status is-bad">überfällig</span>' : '<span class="nf-vl-status is-info">in Bearbeitung</span>';
  return nfAkkEintrag('aktuell', titel, meta, st, body, !!nfAkk(p).offen.aktuell);
}
// Vergangene Nachführungen: gleiches Layout (drei Kacheln, ein Bereich darunter), nur lesen
function renderNachfuehrungVergangene(p) {
  const liste = nfVergangene(p);
  if (!liste.length) return '';
  const akk = nfAkk(p);
  const name = v => (!v || v === '-') ? '–' : (v === KEINE_EXTERNE_BEGLEITUNG ? 'ohne externe Begleitung' : extractContactName(v));
  const eintraege = liste.map(v => {
    const key = 'nf' + v.nr, offen = !!akk.offen[key];
    const meta = [v.datum, v.frist ? 'Frist ' + v.frist : '', v.von ? 'von ' + v.von : ''].filter(Boolean).join(' · ');
    const st = '<span class="nf-vl-status is-' + v.statusArt + '">' + escapeHtml(v.status) + '</span>';
    let body = '';
    if (offen) {
      const s = v.stand;
      if (!s) body = '<div class="nf-chg-leer">Zu dieser Nachführung sind keine Details gespeichert (Altdaten aus der Zeit vor dem Protokoll).</div>';
      else {
        const tab = akk.tab[key] || null;
        const ids = Object.keys(s.massnahmen);
        const nBeendet = ids.filter(id => ['Abschluss', 'Verworfen'].includes(s.massnahmen[id])).length;
        const nZiele = NF_FELDER.ziele.filter(f => s.felder[f.key] && s.felder[f.key] !== '-').length;
        const kachel = (k, titel, sub) => '<button type="button" class="nf-tile' + (tab === k ? ' is-open' : '') + '" data-nf-htile="' + key + ':' + k + '" aria-expanded="' + (tab === k) + '"><span class="nf-tile-titel">' + titel + '</span><span class="nf-tile-sub">' + sub + '</span></button>';
        const teile = renderNachfuehrungStandTeile(s);
        body = '<div class="nf-stand-hinweis">Stand beim Abschluss dieser Nachführung (nur lesen).</div><div class="nf-tiles">' +
          kachel('personen', 'Verantwortliche Personen', escapeHtml(name(s.felder.verantwortlichkeit)) + '<br>' + escapeHtml(name(s.felder.beraterEnergieplanung))) +
          kachel('ziele', 'Ziele', nZiele + ' von ' + NF_FELDER.ziele.length + ' erfasst') +
          kachel('massnahmen', 'Massnahmen', ids.length + ' Massnahmen<br>' + nBeendet + ' beendet') + '</div>' +
          (tab ? '<div class="nf-tile-detail">' + teile[tab] + '</div>' : '');
      }
    }
    return nfAkkEintrag(key, v.nr + '. Nachführung', meta, st, body, offen);
  }).join('');
  return '<div class="nf-akk-gruppe"><div class="nf-akk-gruppentitel">Vergangene Nachführungen (' + liste.length + ')</div>' + eintraege + '</div>';
}

function renderPlanungNachfuehrungTabContent(p) {
  const ph = nfPhase(p), aktiv = nfAktiv(p);
  if (!aktiv) {
    // Ruhend / keine Pflicht: eine Statuszeile, Kacheln als Übersicht. Vorab (Beratung läuft): nur der Termin mit Link.
    if (ph === 'ruhend' || ph === 'keine') {
      return `
        ${renderNachfuehrungStatuszeile(p, ph)}
                ${nfAkkAktuell(p, renderNachfuehrungUebersicht(p), false)}
        ${renderNachfuehrungVergangene(p)}
      `;
    }
    return renderNachfuehrungTermin(p);
  }
  return renderNachfuehrungAktiv(p, ph);
}

function bindPlanungNachfuehrungTab(p) {
  const nf = nfState(p), ef = p.energieplanungFelder;
  const rerender = () => { const sc = document.querySelector('.panel-content'); const top = sc ? sc.scrollTop : 0; renderPlanungDetail(); const sc2 = document.querySelector('.panel-content'); if (sc2) sc2.scrollTop = top; };
  // Übersicht (nichts zu tun): Kacheln öffnen genau einen Bereich. Alles bleibt im Tab Nachführung, auch bei Massnahmen.
  // Aktive Nachführung: Kacheln öffnen genau einen Bereich; nach dem Bestätigen springt die Auswahl zum nächsten offenen Bereich
  $panel.querySelectorAll('[data-nf-atile]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.nfAtile;
    state.nfAktivTab = (b.classList.contains('is-open')) ? '' : k;
    rerender();
  }));
  // Akkordeon (aktuelle und vergangene Nachführungen) und Kacheln der vergangenen Nachführungen
  $panel.querySelectorAll('[data-nf-akk]').forEach(b => b.addEventListener('click', () => { const a = nfAkk(p), k = b.dataset.nfAkk; a.offen[k] = !a.offen[k]; rerender(); }));
  $panel.querySelectorAll('[data-nf-htile]').forEach(b => b.addEventListener('click', () => { const a = nfAkk(p), [k, t] = b.dataset.nfHtile.split(':'); a.tab[k] = a.tab[k] === t ? null : t; rerender(); }));
  $panel.querySelectorAll('[data-nf-tile]').forEach(b => b.addEventListener('click', () => { state.nfOv = state.nfOv === b.dataset.nfTile ? null : b.dataset.nfTile; rerender(); }));
  const ovAlle = document.getElementById('btn-nf-ov-alle');
  if (ovAlle) ovAlle.addEventListener('click', () => { state.nfOvAlle = !state.nfOvAlle; rerender(); });
  $panel.querySelectorAll('[data-nf-ov-open]').forEach(tr => tr.addEventListener('click', () => {
    const id = tr.dataset.nfOvOpen;
    if (!state.nfDetails) state.nfDetails = {};
    state.nfDetails[id] = !state.nfDetails[id];
    state.massnahmeId = state.nfDetails[id] ? id : null;   // markiert die Massnahme auf der Karte, ohne den Tab zu wechseln
    state.mdMode = state.massnahmeId ? 'view' : null;
    rerender();
  }));
  const imp = document.getElementById('btn-nf-import');
  if (imp) imp.addEventListener('click', openImportDialog);
  const exp = document.getElementById('btn-nf-export');
  if (exp) exp.addEventListener('click', () => exportMassnahmenCsv(p));
  const vz = document.getElementById('btn-nf-vorzeitig');
  if (vz) vz.addEventListener('click', () => { state.nfVorzeitigId = p.id; rerender(); });
  const vzEnde = document.getElementById('btn-nf-vorzeitig-ende');
  if (vzEnde) vzEnde.addEventListener('click', () => { state.nfVorzeitigId = null; rerender(); });
  const howto = document.getElementById('nf-howto');
  if (howto) howto.addEventListener('toggle', () => { state.nfAnleitungZu = !howto.open; });

  // Sofort-Speichern: jede Änderung geht direkt in die Daten, der Stand der letzten Nachführung bleibt als Vergleich sichtbar
  ['angaben', 'ziele'].forEach(art => NF_FELDER[art].forEach(f => {
    const el = document.getElementById(f.id);
    if (!el) return;
    el.addEventListener('change', () => {
      const neu = el.value || '-';
      if (art === 'angaben') { const e = nfEdit(); e.entwurf = Object.assign({}, e.entwurf, { [f.key]: neu }); return; }
      if (neu === (ef[f.key] || '-')) return;
      const vorher = tabStaende(p);
      ef[f.key] = neu;
      stempleAenderungen(p, vorher);
      if (nfAktiv(p)) nfBearbeitet(p);
      toast('Gespeichert.');
    });
  }));
  $panel.querySelectorAll('[data-nf-aendern]').forEach(b => b.addEventListener('click', () => { nfEdit()[b.dataset.nfAendern] = true; rerender(); }));
  $panel.querySelectorAll('[data-nf-fertig]').forEach(b => b.addEventListener('click', () => {
    const art = b.dataset.nfFertig;
    if (art === 'angaben') {
      const vorher = tabStaende(p);
      Object.assign(ef, nfEdit().entwurf);
      stempleAenderungen(p, vorher);
      delete nfEdit().entwurf;
    }
    nfEdit()[art] = false;
    nf[art] = true; nfBearbeitet(p);
    state.nfAktivTab = null;
    rerender();
  }));
  const angabenAbbr = document.getElementById('btn-nf-angaben-abbrechen');
  if (angabenAbbr) angabenAbbr.addEventListener('click', () => { delete nfEdit().entwurf; nfEdit().angaben = false; rerender(); });
  $panel.querySelectorAll('[data-nf-ok]').forEach(b => b.addEventListener('click', () => { nf[b.dataset.nfOk] = true; nfBearbeitet(p); state.nfAktivTab = null; rerender(); }));

  // ---- Prüfung der Massnahmen: Auswahl, Navigation, Felder, Bestätigung ----
  const toggle = document.getElementById('btn-nf-toggle-alle');
  if (toggle) toggle.addEventListener('click', () => { state.nfAlle = !state.nfAlle; rerender(); });
  // Nach Auswahl zur Detailkarte scrollen (Karte oben im Sichtbereich)
  const zurKarte = () => { const k = document.getElementById('nfp-karte'); if (k) k.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  const waehle = id => { state.nfPruefId = id; state.massnahmeId = id; state.mdMode = 'view'; rerender(); zurKarte(); };
  $panel.querySelectorAll('[data-nf-prow]').forEach(tr => {
    tr.tabIndex = 0; tr.setAttribute('role', 'button'); tr.title = 'Details anzeigen';
    tr.addEventListener('click', () => waehle(tr.dataset.nfProw));
    tr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tr.click(); } });
  });
  $panel.querySelectorAll('[data-nfp-nav]').forEach(b => b.addEventListener('click', () => { if (!b.dataset.nfpNav) return; waehle(b.dataset.nfpNav); }));
  $panel.querySelectorAll('[data-nf-sort]').forEach(th => th.addEventListener('click', () => {
    const f = th.dataset.nfSort, s = state.nfSort;
    state.nfSort = s && s.field === f ? { field: f, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field: f, dir: 'asc' };
    rerender();
  }));
  const zurListe = document.getElementById('btn-nfp-liste');
  if (zurListe) zurListe.addEventListener('click', () => { const t = $panel.querySelector('.nf-ptable'); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  if (!state.nfFehler) state.nfFehler = {};
  const feldMeldung = (el, msg) => {
    const f = el.closest('.nfp-field'); if (!f) return;
    f.classList.toggle('has-error', !!msg);
    let m = f.querySelector('.field-error-msg');
    if (msg) { if (!m) { m = document.createElement('div'); m.className = 'field-error-msg'; f.appendChild(m); } m.textContent = msg; } else if (m) m.remove();
  };
  // Datepicker (eigener deutscher Kalender)
  $panel.querySelectorAll('[data-nfp-cal]').forEach(btn => {
    const text = document.getElementById(btn.dataset.nfpCal);
    btn.addEventListener('click', () => {
      let min = null;
      if (text.dataset.nfp.endsWith('|faelligkeitsdatum')) {
        const sd = parseCHDate(document.getElementById(text.id.replace('faelligkeitsdatum', 'startdatum')).value);
        if (sd) { sd.setDate(sd.getDate() + 1); min = sd; }
      }
      openDatePicker(btn, text, min);
    });
  });
  // Jede Änderung wird sofort gespeichert und setzt die Massnahme wieder auf «noch nicht bestätigt»
  $panel.querySelectorAll('[data-nfp]').forEach(el => {
    el.addEventListener('change', () => {
      const [id, key] = el.dataset.nfp.split('|');
      const m = p.massnahmen.find(x => x.id === id); if (!m) return;
      const warZuPruefen = nfZuPruefen(p).some(x => x.id === id);
      let v = (el.value || '').trim();
      if (key === 'budget') v = v.replace(/['’\s]/g, '');   // Tausendertrennzeichen entfernen
      if (key === 'startdatum' || key === 'faelligkeitsdatum') {
        if (v) { const d = parseCHDate(v); if (!d) { feldMeldung(el, MF_DATE_MSG); return; } v = formatDate(d); el.value = v; }
      } else if (key === 'budget') {
        if (v && !/^\d+$/.test(v)) { feldMeldung(el, MF_BUDGET_MSG); return; }
        v = v ? formatChf(Number(v)) : '';
      }
      const vorher = tabStaende(p);
      m[key] = v || '-';
      if (key === 'startdatum' || key === 'faelligkeitsdatum') {
        m.umsetzungszeitraum = umsetzungszeitraumFor(parseCHDate(m.startdatum), parseCHDate(m.faelligkeitsdatum));
        const z = document.getElementById('nfp-' + id + '-umsetzungszeitraum'); if (z) z.value = fixDash(m.umsetzungszeitraum);
        const dateEl = document.getElementById('nfp-' + id + '-faelligkeitsdatum');
        // Datumsregel direkt anzeigen (Fälligkeit nach Start, nicht in der Vergangenheit)
        const fe = nfMassnahmeFehler(m);
        if (dateEl) feldMeldung(dateEl, fe.faelligkeitsdatum || '');
        if (key === 'startdatum') { const se = document.getElementById('nfp-' + id + '-startdatum'); if (se) feldMeldung(se, fe.startdatum || ''); }
      } else feldMeldung(el, '');
      stempleAenderungen(p, vorher);
      if (state.nfFehler[id]) delete state.nfFehler[id][key];
      nf.beruehrt[id] = true; nf.massnahmen[id] = false; nfBearbeitet(p);
      // Beendete Massnahme wird durch die Änderung prüfpflichtig (z. B. Status auf «Umsetzung»): Karte neu aufbauen, damit «Bestätigen» sofort erscheint
      // Bei offenem Geodaten-Editor nicht neu aufbauen (die ungespeicherten Geodaten gingen verloren), siehe geoKarteNachziehen
      if (!warZuPruefen && !geoEdit) { state.nfPruefId = id; rerender(); return; }
      nfRefresh(p, id);
    });
  });
  // Neue Massnahme direkt in der Nachführung erfassen (leere Karte, alle Pflichtangaben müssen vor dem Bestätigen ausgefüllt werden)
  const neuBtn = document.getElementById('btn-nf-neu');
  if (neuBtn) neuBtn.addEventListener('click', () => {
    const id = 'M-' + (nextMassnahmeSeq++);
    const vorher = tabStaende(p);
    p.massnahmen.push({ id: id, esNr: '-', name: '-', prozessstatus: 'Geplant', ausEpa: '-', beschreibung: '-', handlungsfeld: '-', aktivitaetsbereich: '-', prioritaet: '-', umsetzungszeitraum: '-', startdatum: '-', faelligkeitsdatum: '-', budget: '-', verantwortlichkeit: '-', bemerkungen: '-' });
    stempleAenderungen(p, vorher);
    nf.neu = nf.neu || {}; nf.neu[id] = true; nf.beruehrt[id] = true; nf.massnahmen[id] = false; nfBearbeitet(p);
    state.nfPruefId = id; state.nfAktivTab = 'massnahmen';
    rerender();
    const n = document.getElementById('nfp-' + id + '-name'); if (n) { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); n.focus(); }
  });
  const verwBtn = document.getElementById('btn-nfp-verwerfen');
  if (verwBtn) verwBtn.addEventListener('click', async () => {
    const id = nfPruefAuswahl(p), m = p.massnahmen.find(x => x.id === id); if (!m) return;
    if (!await confirmDialog('Die in dieser Nachführung erfasste Massnahme ' + id + ' wirklich verwerfen?', { title: 'Massnahme verwerfen', confirmLabel: 'Verwerfen', danger: true })) return;
    const vorher = tabStaende(p);
    p.massnahmen = p.massnahmen.filter(x => x.id !== id);
    stempleAenderungen(p, vorher);
    delete nf.neu[id]; delete nf.beruehrt[id]; delete nf.massnahmen[id]; delete state.nfFehler[id];
    state.nfPruefId = null; state.massnahmeId = null; state.mdMode = null;
    toast(id + ' wurde verworfen.');
    rerender();
  });
  // Geodaten der Massnahme in der Prüfkarte (gleicher Editor wie im Massnahmenformular)
  const geoM = document.getElementById('nfp-karte') ? findMassnahme(p, nfPruefAuswahl(p)) : null;
  if (geoM) bindGeoEditor(p, geoM);
  // Bestätigen: alle Angaben müssen gültig sein, sonst bleibt die Massnahme offen und die Fehler werden angezeigt
  const ok = document.getElementById('btn-nfp-ok');
  if (ok) ok.addEventListener('click', () => {
    const id = nfPruefAuswahl(p), m = p.massnahmen.find(x => x.id === id); if (!m) return;
    const fe = nfMassnahmeFehler(m);
    if (Object.keys(fe).length) {
      state.nfFehler[id] = fe; rerender();
      toast(Object.keys(fe).length === 1 ? 'Bitte die markierte Angabe korrigieren.' : 'Bitte ' + Object.keys(fe).length + ' markierte Angaben korrigieren.');
      const erstes = document.querySelector('#nfp-karte .nfp-field.has-error'); if (erstes) erstes.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    delete state.nfFehler[id];
    nf.beruehrt[id] = true; nf.massnahmen[id] = true; nfBearbeitet(p);
    const zp = nfZuPruefen(p), liste = nfListe(p);
    const i = liste.findIndex(x => x.id === id);
    const weiter = liste.slice(i + 1).find(x => zp.some(z => z.id === x.id) && !nf.massnahmen[x.id]) || zp.find(x => !nf.massnahmen[x.id]);
    toast(id + ' wurde bestätigt.');
    if (weiter) { state.nfPruefId = weiter.id; state.massnahmeId = weiter.id; }
    else state.nfAktivTab = null;   // alle bestätigt: Auswahl springt zum nächsten offenen Bereich
    rerender();
  });
}

/* ---------------------- PLANUNGSDETAILS-TAB ---------------------- */
function renderPlanungDetailsTabContent(p) {
  return state.planungDetailsMode === 'edit' ? renderPlanungDetailsFormContent(p) : renderPlanungDetailsViewContent(p);
}

// Tabs, deren Inhalt zu den Planungsdetails (Ansicht/Formular) gehört
const PANE_TABS = ['grunddaten', 'epa', 'konto'];
function activatePane(key) {
  state.planungTab = key;
  document.querySelectorAll('#planung-form [data-pane]').forEach(el => { el.hidden = el.dataset.pane !== key; });
  document.querySelectorAll('[data-subtab]').forEach(b => b.classList.toggle('active', b.dataset.subtab === key));
  // Im Bearbeiten-Modus wird nicht neu gezeichnet, deshalb die URL hier nachführen (ersetzen, damit «Zurück» die Eingaben nicht verwirft)
  if (urlReady) history.replaceState(null, '', stateToHash());
}

function renderPlanungDetailsViewContent(p) {
  const eb = p.epaBeratung, k = p.konto, ef = p.energieplanungFelder;
  let body = '';
  if (state.planungTab === 'grunddaten') {
    body = `
    ${section('energieplanung', 'Energieplanung', `
      ${field('Verantwortlichkeit Gemeinde', ef.verantwortlichkeit, kontaktGemeindeInfo())}
      ${field('Berater/in Energieplanung', ef.beraterEnergieplanung)}
    `)}`;
  } else if (state.planungTab === 'epa') {
    body = `
    ${section('epa', 'EPA Beratung', `
      ${field('Name EPA-Beratung', eb.name)}
      ${field('Beratungsperson', eb.beratungsperson)}
      ${field('Geplanter Start EPA-Beratung', geplanterStartJahr(eb.geplanterStart))}
      ${field('Datum Beratungsbeginn', eb.datumBeratungsbeginn)}
      ${field('EPA Beratung abgeschlossen am', eb.epaAbschluss)}
      ${field('Bedarf eines Energierichtplans?', eb.bedarfEnergierichtplan)}
      ${field('Bedarf einer Koordination mit weiteren Gemeinde(n)?', eb.bedarfKoordination)}
      ${field('Gebiete mit Koordinationsbedarf vorhanden?', eb.gebieteKoordinationsbedarf)}
    `)}

    ${section('ziele', 'Ziele', `
      ${fieldStacked('Netto-null Ziel', ef.nettoNullZiel)}
      ${fieldStacked('Energieeffizienz Ziel', ef.energieeffizienzZiel)}
      ${fieldStacked('Stromproduktion Ziel', ef.stromproduktionZiel)}
    `)}`;
  } else {
    body = section('konto', 'Kontoinformationen Förderbeitrag', `
      ${field('Kontoinhaber/in', k.kontoinhaber)}
      ${field('Adresse', k.adresse)}
      ${field('IBAN', k.iban)}
      ${field('Bankname', k.bankname)}
    `) + renderFormularSection(p);
    body = renderGesuchStand(p) + body;
  }
  // "Bearbeiten" sitzt rechts in der Überschrift des ersten Abschnitts
  if (!planungGesperrt(p)) body = body.replace('</h3>', '</h3><button class="btn btn-secondary btn-sm btn-with-icon" id="btn-edit-planung"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg><span>Bearbeiten</span></button>');
  return `
    ${body}
  `;
}
// Ja/Nein-Umschalter. Ohne Auswahl ist keine Stellung aktiv und ein Hinweis "Keine Angabe" steht daneben; ein Klick auf die
// gewählte Stellung hebt die Auswahl wieder auf. Der Wert steckt in einem versteckten Feld mit der übergebenen id
// ('Ja' | 'Nein' | '-' = keine Angabe), damit Speichern und Validierung wie bisher über die id funktionieren.
function yesNoSelect(id, value) { return segSelect(id, value, ['Ja', 'Nein']); }
// Allgemeiner Umschalter für kurze, optionale Auswahllisten (z. B. Priorität); gleiches Verhalten wie Ja/Nein.
function segSelect(id, value, optionen) {
  const v = optionen.includes(value) ? value : '-';
  const opt = val => `<button type="button" role="radio" class="tri-opt${v === val ? ' active' : ''}" data-tri-value="${val}" aria-checked="${v === val}">${val}</button>`;
  return `<div class="tri-wrap">
    <div class="tri-switch${v === '-' ? ' is-empty' : ''}" role="radiogroup" data-tri-for="${id}">
      <input type="hidden" id="${id}" value="${v}">
      ${optionen.map(opt).join('')}
    </div>
    <span class="tri-hint">Keine Angabe</span>
  </div>`;
}
document.addEventListener('click', e => {
  const btn = e.target.closest('.tri-opt');
  if (!btn || !btn.dataset.triValue) return;   // nur Ja/Nein-Umschalter (der Status-Umschalter hat eigene Logik)
  const group = btn.closest('.tri-switch');
  const input = group.querySelector('input[type=hidden]');
  input.value = input.value === btn.dataset.triValue ? '-' : btn.dataset.triValue;
  group.classList.toggle('is-empty', input.value === '-');
  group.querySelectorAll('.tri-opt').forEach(b => {
    const on = b.dataset.triValue === input.value;
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', String(on));
  });
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
});

function renderPlanungDetailsFormContent(p) {
  const eb = p.epaBeratung, k = p.konto, ef = p.energieplanungFelder;
  const condReq = `<span class="req cond-req">*</span>`;
  const pane = key => `data-pane="${key}"${state.planungTab === key ? '' : ' hidden'}`;
  return `
    <div id="planung-form">
    <div ${pane('epa')}>
    <h3 class="subheading" style="margin-top:0;">EPA Beratung</h3>
    <div class="form-field"><label>Name EPA-Beratung</label><input type="text" id="f-eb-name" value="${escapeAttr(fixDash(eb.name))}"></div>
    <div class="form-field"><label>Beratungsperson${condReq}</label>${personSelect('f-eb-beratungsperson', eb.beratungsperson, null, true)}</div>
    <div class="form-field"><label>Geplanter Start EPA-Beratung</label>${geplanterStartInput(eb.geplanterStart)}</div>
    <div class="form-field"><label>Datum Beratungsbeginn${condReq}</label><input type="text" id="f-eb-datum" placeholder="dd.MM.yyyy" value="${escapeAttr(fixDash(eb.datumBeratungsbeginn))}"></div>
    <div class="form-field"><label>Bedarf eines Energierichtplans?${condReq}</label>${yesNoSelect('f-eb-energierichtplan', eb.bedarfEnergierichtplan)}</div>
    <div class="form-field"><label>Bedarf einer Koordination mit weiteren Gemeinde(n)?${condReq}</label>${yesNoSelect('f-eb-koordination', eb.bedarfKoordination)}</div>
    <div class="form-field"><label>Gebiete mit Koordinationsbedarf vorhanden?${condReq}</label>${yesNoSelect('f-eb-gebiete', eb.gebieteKoordinationsbedarf)}</div>

    <h3 class="subheading">Ziele</h3>
    <div class="form-field"><label>Netto-null Ziel</label><textarea id="f-netto" rows="5">${escapeHtml(fixDash(ef.nettoNullZiel))}</textarea></div>
    <div class="form-field"><label>Energieeffizienz Ziel</label><textarea id="f-effizienz" rows="5">${escapeHtml(fixDash(ef.energieeffizienzZiel))}</textarea></div>
    <div class="form-field"><label>Stromproduktion Ziel</label><textarea id="f-strom" rows="5">${escapeHtml(fixDash(ef.stromproduktionZiel))}</textarea></div>
    </div>

    <div ${pane('grunddaten')}>
    <h3 class="subheading" style="margin-top:0;">Energieplanung</h3>
    <input type="hidden" id="f-status" value="${escapeAttr(state.planungPendingStatus || p.status)}">
    <div class="form-field"><label>Verantwortlichkeit Gemeinde${kontaktGemeindeInfo()}</label>${personSelect('f-verantwortlichkeit', ef.verantwortlichkeit, p.gemeinde)}</div>
    <div class="form-field"><label>Berater/in Energieplanung</label>${personSelect('f-berater-energieplanung', ef.beraterEnergieplanung, null, true, KEINE_EXTERNE_BEGLEITUNG)}</div>
    </div>

    <div ${pane('konto')}>
    <h3 class="subheading" style="margin-top:0;">Kontoinformationen Förderbeitrag</h3>
    <div class="form-field"><label>Kontoinhaber/in${condReq}</label><input type="text" id="f-k-inhaber" value="${escapeAttr(fixDash(k.kontoinhaber))}"></div>
    <div class="form-field"><label>Adresse${condReq}</label><input type="text" id="f-k-adresse" value="${escapeAttr(fixDash(k.adresse))}"></div>
    <div class="form-field"><label>IBAN${condReq}</label><input type="text" id="f-k-iban" value="${escapeAttr(fixDash(k.iban))}"></div>
    <div class="form-field"><label>Bankname</label><input type="text" id="f-k-bankname" value="${escapeAttr(fixDash(k.bankname))}"></div>
    </div>

    <div class="btn-row right">
      <button class="btn btn-outline" id="btn-cancel">Abbrechen</button>
      <button class="btn btn-primary" id="btn-save">Speichern</button>
    </div>
    </div>
  `;
}

// Abschnitt im Tab Kontoinformationen: Förderabschlussformular erstellen (sobald die Kontoangaben vollständig sind)
function kontoAngabenVollstaendig(p) {
  const k = p.konto;
  return [k.kontoinhaber, k.adresse, k.iban].every(v => v && v !== '-');
}
function renderGesuchStand(p) {
  const eb = p.epaBeratung || {};
  const eingang = eb.gesuchseingang && eb.gesuchseingang !== '-';
  if (p.status === 'Abschluss') return '<div class="step-note is-ok">✓ Beratung abgeschlossen' + (eb.beratungAbschluss && eb.beratungAbschluss !== '-' ? ' am ' + escapeHtml(eb.beratungAbschluss) : '') + (eingang ? ' · Fördergesuch eingereicht am ' + escapeHtml(eb.gesuchseingang) : '') + '</div>';
  if (eingang) return '<div class="step-note is-ok">✓ Fördergesuch eingereicht am ' + escapeHtml(eb.gesuchseingang) + ' · liegt beim Kanton</div>';
  return '';
}
function renderFormularSection(p) {
  const ok = kontoAngabenVollstaendig(p);
  const doc = '<svg viewBox="0 0 24 24"><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5L14 3.5zM8 12h8v1.6H8V12zm0 3.4h8V17H8v-1.6z"/></svg>';
  return section('formular', 'Förderabschlussformular', `
    <p class="formular-intro">Das Formular muss von Berater/in und Gemeinderat unterschrieben werden.</p>
    <button type="button" class="btn btn-outline btn-sm btn-with-icon" id="btn-formular" ${ok ? '' : 'disabled'}>${doc}<span>Formular drucken / als PDF speichern</span></button>
    ${ok ? '' : '<p class="formular-hint">Bitte zuerst die Kontoinformationen vollständig erfassen (Kontoinhaber/in, Adresse, IBAN).</p>'}
  `);
}

function bindPlanungDetailsTab(p) {
  if (state.planungDetailsMode === 'edit') {
    bindPlanungDetailsForm(p);
    return;
  }
  bindSectionToggles();
  const formularBtn = document.getElementById('btn-formular');
  if (formularBtn) formularBtn.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([foerderFormularHtml(p)], { type: 'text/html' }));
    if (!window.open(url, '_blank')) toast('Das Formular konnte nicht geöffnet werden – bitte Pop-ups für diese Seite erlauben.');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
  const delBtn = document.getElementById('btn-del-planung');
  if (delBtn) delBtn.addEventListener('click', async () => {
    if (state.role !== 'Admin') { toast('Nur Admin dürfen Energieplanungen löschen.'); return; }
    if (!planungLoeschbar(p)) { toast('Diese Energieplanung kann nicht mehr gelöscht werden: Die EPA Beratung wurde bereits gestartet.'); return; }
    if (await confirmDialog(`Energieplanung ${p.id} wirklich löschen?`, { title: "Energieplanung löschen", confirmLabel: "Löschen", danger: true })) {
      const idx = planungen.findIndex(x => x.id === p.id);
      planungen.splice(idx, 1);
      toast(`${p.id} wurde gelöscht.`);
      state.view = 'list';
      render();
    }
  });
  const editBtn = document.getElementById('btn-edit-planung');
  if (editBtn) editBtn.addEventListener('click', () => {
    state.planungDetailsMode = 'edit';
    state.planungPendingStatus = p.status;
    renderPlanungDetail();
  });
}

function bindPlanungDetailsForm(p) {
  const eb = p.epaBeratung, k = p.konto, ef = p.energieplanungFelder;

  updatePlanungCondReqVisibility();
  document.getElementById('f-status').addEventListener('change', e => {
    state.planungPendingStatus = e.target.value;
    updatePlanungCondReqVisibility();
    refreshPlanungStepperVisual(e.target.value, l => handleStepperClick(p, l));
    // Wurden bereits Fehler angezeigt, an den neu gewählten Status anpassen (z.B. beim Zurückwechseln auf "Entwurf" wieder verschwinden lassen).
    if (document.getElementById('planung-form-error-banner')) {
      showPlanungFieldErrors(validatePlanungForm(e.target.value));
    }
  });
  PLANUNG_REQUIRED_FIELDS.forEach(f => {
    const el = document.getElementById(f.id);
    if (!el) return;
    el.addEventListener('input', () => clearSinglePlanungFieldError(f.id));
    el.addEventListener('change', () => clearSinglePlanungFieldError(f.id));
  });
  if (state.planungPendingStatus) {
    const missing = validatePlanungForm(state.planungPendingStatus);
    showPlanungFieldErrors(missing);
  }
  if (state.nfKontoHinweis) {
    state.nfKontoHinweis = false;
    const missing = validatePlanungForm('Fördergesuch').filter(f => f.id.startsWith('f-k-'));
    if (missing.length) showPlanungFieldErrors(missing, 'Für die Nachführung fehlen noch Kontoinformationen:');
  }

  document.getElementById('btn-cancel').addEventListener('click', () => {
    state.planungDetailsMode = 'view';
    state.planungPendingStatus = null;
    renderPlanungDetail();
  });
  document.getElementById('btn-save').addEventListener('click', () => {
    const targetStatus = document.getElementById('f-status').value;
    const missing = validatePlanungForm(targetStatus);
    if (missing.length > 0) {
      showPlanungFieldErrors(missing);
      toast(`${missing.length} Pflichtfeld${missing.length > 1 ? 'er' : ''} fehlen noch.`);
      return;
    }
    clearPlanungFieldErrors();
    const vorher = tabStaende(p);
    eb.name = document.getElementById('f-eb-name').value || eb.name;
    eb.beratungsperson = document.getElementById('f-eb-beratungsperson').value || '-';
    eb.datumBeratungsbeginn = document.getElementById('f-eb-datum').value || '-';
    if (state.role === 'Admin') eb.geplanterStart = document.getElementById('f-eb-geplant').value || '-';   // nur Admin dürfen die Jahresplanung ändern
    eb.bedarfEnergierichtplan = document.getElementById('f-eb-energierichtplan').value;
    eb.bedarfKoordination = document.getElementById('f-eb-koordination').value;
    eb.gebieteKoordinationsbedarf = document.getElementById('f-eb-gebiete').value;

    k.kontoinhaber = document.getElementById('f-k-inhaber').value || '-';
    k.adresse = document.getElementById('f-k-adresse').value || '-';
    k.iban = document.getElementById('f-k-iban').value || '-';
    k.bankname = document.getElementById('f-k-bankname').value || '-';

    p.status = document.getElementById('f-status').value;
    ef.verantwortlichkeit = document.getElementById('f-verantwortlichkeit').value || '-';
    ef.beraterEnergieplanung = document.getElementById('f-berater-energieplanung').value || '-';
    ef.nettoNullZiel = document.getElementById('f-netto').value || '-';
    ef.energieeffizienzZiel = document.getElementById('f-effizienz').value || '-';
    ef.stromproduktionZiel = document.getElementById('f-strom').value || '-';
    eb.prozessstatus = p.status;
    stempleAenderungen(p, vorher);

    toast('Energieplanung wurde gespeichert.');
    state.planungDetailsMode = 'view';
    state.planungPendingStatus = null;
    renderPlanungDetail();
  });
}

/* ---------------------- KONTROLLE-TAB (nur Admin) ---------------------- */
function renderPlanungKontrolleTabContent(p) {
  if (state.role !== 'Admin') return '';
  return state.planungKontrolleMode === 'edit' ? renderPlanungKontrolleFormContent(p) : renderPlanungKontrolleViewContent(p);
}

function renderPlanungKontrolleViewContent(p) {
  const eb = p.epaBeratung;
  const html = `
    ${section('gesuch', 'Gesuch (intern)', `
      ${field('Gesuchseingang', eb.gesuchseingang)}
      ${field('Gesuchs-Nr.', eb.gesuchsNr)}
      ${field('Auszahlungsbetrag CHF', formatChfAmount(eb.auszahlungsbetrag))}
      ${field('Kommentar', eb.kommentar)}
    `)}

  `;
  return html.replace('</h3>', '</h3><button class="btn btn-secondary btn-sm btn-with-icon" id="btn-edit-kontrolle"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg><span>Bearbeiten</span></button>');
}

// Eindeutiger Vorschlag für die Gesuchs-Nr.: aktuelles Jahr + ID der Energieplanung (z.B. EP-712 → 2026712)
function vorschlagGesuchsNr(p) {
  const vergeben = new Set(planungen.filter(x => x !== p).map(x => String(x.epaBeratung.gesuchsNr)));
  const basis = `${new Date().getFullYear()}${String(p.id).replace(/[^0-9]/g, '')}`;
  let nr = basis, n = 2;
  while (vergeben.has(nr)) nr = `${basis}${n++}`;
  return nr;
}

function renderPlanungKontrolleFormContent(p) {
  const eb = p.epaBeratung;
  return `
    <h3 class="subheading" style="margin-top:0;">Gesuch (intern)</h3>
    <div class="form-field"><label>Gesuchseingang</label><input type="text" id="f-eb-gesuchseingang" placeholder="dd.MM.yyyy" value="${escapeAttr(fixDash(eb.gesuchseingang))}"></div>
    <div class="form-field"><label>Gesuchs-Nr.</label><input type="number" id="f-eb-gesuchsnr" placeholder="Vorschlag nach Erfassen des Gesuchseingangs" value="${eb.gesuchsNr && eb.gesuchsNr !== '-' ? eb.gesuchsNr : (fixDash(eb.gesuchseingang) ? vorschlagGesuchsNr(p) : '')}"></div>
    <div class="form-field"><label>Auszahlungsbetrag CHF</label><input type="text" id="f-eb-auszahlungsbetrag" data-chf inputmode="numeric" value="${formatChfAmount(eb.auszahlungsbetrag)}"></div>
    <div class="form-field"><label>Kommentar</label>
      <textarea id="f-eb-kommentar" placeholder="Interner Kommentar...">${escapeHtml(eb.kommentar !== '-' ? eb.kommentar : '')}</textarea></div>

    <div class="btn-row right">
      <button class="btn btn-outline" id="btn-cancel-kontrolle">Abbrechen</button>
      <button class="btn btn-primary" id="btn-save-kontrolle">Speichern</button>
    </div>
  `;
}

function bindPlanungKontrolleTab(p) {
  if (state.role !== 'Admin') return;
  if (state.planungKontrolleMode === 'edit') {
    bindPlanungKontrolleForm(p);
    return;
  }
  bindSectionToggles();
  document.getElementById('btn-edit-kontrolle').addEventListener('click', () => {
    state.planungKontrolleMode = 'edit';
    renderPlanungDetail();
  });
}

function bindPlanungKontrolleForm(p) {
  const eb = p.epaBeratung;
  // Gesuchs-Nr. erst vorschlagen, wenn ein Gesuchseingang erfasst wird; eine von Hand eingegebene Nr. bleibt stehen
  const eingangFeld = document.getElementById('f-eb-gesuchseingang');
  const nrFeld = document.getElementById('f-eb-gesuchsnr');
  const nrVorschlagen = () => {
    if (eb.gesuchsNr && eb.gesuchsNr !== '-') return;
    const vorschlag = vorschlagGesuchsNr(p);
    if (nrFeld.value && nrFeld.value !== vorschlag) return;
    nrFeld.value = eingangFeld.value.trim() ? vorschlag : '';
  };
  eingangFeld.addEventListener('input', nrVorschlagen);
  eingangFeld.addEventListener('change', nrVorschlagen);
  document.getElementById('btn-cancel-kontrolle').addEventListener('click', () => {
    state.planungKontrolleMode = 'view';
    renderPlanungDetail();
  });
  document.getElementById('btn-save-kontrolle').addEventListener('click', () => {
    const vorher = tabStaende(p);
    eb.gesuchseingang = document.getElementById('f-eb-gesuchseingang').value || '-';
    eb.gesuchsNr = Number(document.getElementById('f-eb-gesuchsnr').value) || eb.gesuchsNr;
    eb.auszahlungsbetrag = Number(document.getElementById('f-eb-auszahlungsbetrag').value.replace(/['’\s]/g, '')) || eb.auszahlungsbetrag;
    eb.kommentar = document.getElementById('f-eb-kommentar').value || '-';
    stempleAenderungen(p, vorher);
    toast('Kontrolle wurde gespeichert.');
    state.planungKontrolleMode = 'view';
    renderPlanungDetail();
  });
}

/* ---------------------- MASSNAHMEN-TAB: MASTER-DETAIL ---------------------- */
function renderPlanungMassnahmenTabContent(p) {
  const massList = getFilteredMassnahmen(p);
  return `
    <div class="md-layout">
      <div class="md-left">${renderMassnahmenListPanel(p, massList)}</div>
      <div class="md-right">${renderMassnahmeDetailPanel(p)}</div>
    </div>
  `;
}

function renderMassnahmenListPanel(p, massList) {
  const nurLesen = planungGesperrt(p);
  return `
    <div class="toolbar-row">
      ${nurLesen ? '' : '<button class="btn-square" id="btn-add-massnahme" title="Neue Massnahme">+</button>'}
      <div class="search-input-wrap${state.massList.search ? ' has-value' : ''}">
        <input type="text" id="massnahme-search" placeholder="ID, ES-Nr., Name..." value="${escapeAttr(state.massList.search)}">
        ${searchClearBtn('massnahme-search', state.massList.search)}
        <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"/></svg>
      </div>
      <select class="select-input" id="massnahme-filter">
        <option value="">Filter...</option>
        ${MASSNAHME_STATUS.map(s => `<option value="${s}" ${state.massList.filter === s ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
    </div>
    ${renderBulkBar()}
    ${massList.length === 0 ? `<div class="empty-state">Keine Massnahmen gefunden.</div>` :
      `<div class="table-scroll"><table class="data-table massnahmen-table md-table">
        <thead><tr>
          ${nurLesen ? '' : '<th class="col-check"><input type="checkbox" id="select-all-massnahmen"></th>'}
          ${massnahmenSortHeader('name', 'Massnahme')}
          ${massnahmenSortHeader('prozessstatus', 'Status')}
        </tr></thead>
        <tbody>
          ${massList.map(m => `
            <tr data-open-massnahme="${m.id}" class="${state.massnahmeId === m.id ? 'active' : ''}">
              ${nurLesen ? '' : `<td class="col-check"><input type="checkbox" class="row-check" data-massnahme-id="${m.id}" ${state.massList.selected.has(m.id) ? 'checked' : ''}></td>`}
              <td>
                <div class="md-row-name">${m.name}${geoIcon(m)}</div>
                <div class="md-row-meta">${m.id} · ${val(m.umsetzungszeitraum)}</div>
              </td>
              <td><span class="status-pill status-${m.prozessstatus.toLowerCase()}">${m.prozessstatus}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table></div>`}

    <div class="btn-row right" style="margin-top:14px;">
      ${nurLesen ? '' : `<button type="button" class="btn btn-primary btn-sm btn-with-icon" id="btn-import-massnahmen" title="Bestehende Massnahmen werden aktualisiert, neue ergänzt."><svg viewBox="0 0 24 24"><path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/></svg><span>CSV importieren</span></button>`}
      <button class="btn btn-secondary" id="btn-export-massnahmen">Export Massnahmen CSV</button>
    </div>
  `;
}

function bindMassnahmenListPanel(p) {
  const addBtn = document.getElementById('btn-add-massnahme');
  if (addBtn) addBtn.addEventListener('click', () => {
    state.mfGeo = undefined;
    state.massnahmeId = null;
    state.mdMode = 'new';
    renderPlanungDetail();
  });
  document.getElementById('massnahme-search').addEventListener('input', e => {
    state.massList.search = e.target.value;
    renderPlanungDetail();
    const el = document.getElementById('massnahme-search');
    el.focus(); el.setSelectionRange(el.value.length, el.value.length);
  });
  document.getElementById('massnahme-filter').addEventListener('change', e => { state.massList.filter = e.target.value; renderPlanungDetail(); });
  const impBtn = document.getElementById('btn-import-massnahmen');
  if (impBtn) impBtn.addEventListener('click', openImportDialog);
  document.getElementById('btn-export-massnahmen').addEventListener('click', () => exportMassnahmenCsv(p));
  bindBulkBar(p);
  $panel.querySelectorAll('[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.dataset.sort;
      if (state.massList.sortField === field) {
        state.massList.sortDir = state.massList.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.massList.sortField = field;
        state.massList.sortDir = 'asc';
      }
      renderPlanungDetail();
    });
  });
  $panel.querySelectorAll('.row-check').forEach(cb => {
    cb.addEventListener('click', e => e.stopPropagation());
    cb.addEventListener('change', e => {
      const id = e.target.dataset.massnahmeId;
      if (e.target.checked) state.massList.selected.add(id); else state.massList.selected.delete(id);
      renderPlanungDetail();
    });
  });
  const selectAllCb = document.getElementById('select-all-massnahmen');
  if (selectAllCb) {
    const massList = getFilteredMassnahmen(p);
    selectAllCb.addEventListener('click', e => e.stopPropagation());
    selectAllCb.addEventListener('change', e => {
      if (e.target.checked) massList.forEach(m => state.massList.selected.add(m.id));
      else massList.forEach(m => state.massList.selected.delete(m.id));
      renderPlanungDetail();
    });
    const anySelected = massList.some(m => state.massList.selected.has(m.id));
    const allSelected = massList.length > 0 && massList.every(m => state.massList.selected.has(m.id));
    selectAllCb.checked = allSelected;
    selectAllCb.indeterminate = anySelected && !allSelected;
  }
  $panel.querySelectorAll('[data-open-massnahme]').forEach(row => {
    row.addEventListener('mouseenter', () => karteMassnahmeHover(row.dataset.openMassnahme, true));
    row.addEventListener('mouseleave', () => karteMassnahmeHover(null));
    row.addEventListener('click', () => {
      state.massnahmeId = row.dataset.openMassnahme;
      state.mdMode = 'view';
      renderPlanungDetail();
      // Schmales Panel: Liste und Details stehen untereinander, dann zur Detailkarte der gewählten Massnahme scrollen
      const lay = document.querySelector('.md-layout');
      if (lay && getComputedStyle(lay).flexDirection === 'column') {
        const det = lay.querySelector('.md-right');
        if (det) det.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    });
  });
}

function bindPlanungMassnahmenTab(p) {
  bindMassnahmenListPanel(p);
  bindMassnahmeDetailPanel(p);
}

/* ---------------------- MASSNAHMEN: MASSENMANIPULATION ---------------------- */
function renderBulkBar() {
  const count = state.massList.selected.size;
  if (count === 0) return '';
  return `<div class="bulk-bar">
    <span class="bulk-count">${count} ausgewählt</span>
    <button class="bulk-clear" id="bulk-clear" title="Auswahl aufheben">✕</button>
    <span class="bulk-sep"></span>
    <span class="bulk-label">Setzen:</span>
    <select class="select-input" id="bulk-field">
      <option value="prozessstatus" ${state.bulkEdit.field === 'prozessstatus' ? 'selected' : ''}>Prozessstatus</option>
      <option value="prioritaet" ${state.bulkEdit.field === 'prioritaet' ? 'selected' : ''}>Priorität</option>
      <option value="umsetzungszeitraum" ${state.bulkEdit.field === 'umsetzungszeitraum' ? 'selected' : ''}>Umsetzungszeitraum</option>
    </select>
    ${bulkValueInputHtml()}
    <button class="btn btn-primary btn-sm" id="bulk-apply">Anwenden</button>
  </div>`;
}

function bulkValueInputHtml() {
  const field = state.bulkEdit.field;
  if (field === 'prozessstatus') {
    return `<select class="select-input" id="bulk-value">${MASSNAHME_STATUS.map(s =>
      `<option ${state.bulkEdit.value === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`;
  }
  if (field === 'prioritaet') {
    return `<select class="select-input" id="bulk-value">
      <option value="-" ${state.bulkEdit.value === '-' ? 'selected' : ''}>Keine</option>
      ${PRIORITAETEN.map(pr => `<option ${state.bulkEdit.value === pr ? 'selected' : ''}>${pr}</option>`).join('')}
    </select>`;
  }
  return `<input type="text" class="bulk-text-input" id="bulk-value" placeholder="z.B. 2026 oder 2026–2028" value="${escapeAttr(state.bulkEdit.value)}">`;
}

function bindBulkBar(p) {
  const clearBtn = document.getElementById('bulk-clear');
  if (!clearBtn) return;
  clearBtn.addEventListener('click', () => { state.massList.selected.clear(); renderPlanungDetail(); });
  document.getElementById('bulk-field').addEventListener('change', e => {
    state.bulkEdit.field = e.target.value;
    state.bulkEdit.value = state.bulkEdit.field === 'prozessstatus' ? MASSNAHME_STATUS[0]
      : state.bulkEdit.field === 'prioritaet' ? PRIORITAETEN[0] : '';
    renderPlanungDetail();
  });
  const valueEl = document.getElementById('bulk-value');
  valueEl.addEventListener(state.bulkEdit.field === 'umsetzungszeitraum' ? 'input' : 'change', e => {
    state.bulkEdit.value = e.target.value;
  });
  document.getElementById('bulk-apply').addEventListener('click', async () => {
    const value = document.getElementById('bulk-value').value.trim();
    if (!value) { toast('Bitte einen Wert angeben.'); return; }
    const field = state.bulkEdit.field;
    const label = BULK_FIELD_LABELS[field];
    const count = state.massList.selected.size;
    if (!await confirmDialog(`${label} für ${count} Massnahme${count === 1 ? '' : 'n'} auf "${value}" setzen?`, { title: "Änderung bestätigen", confirmLabel: "Übernehmen" })) return;
    const vorher = tabStaende(p);
    p.massnahmen.forEach(m => { if (state.massList.selected.has(m.id)) m[field] = value; });
    stempleAenderungen(p, vorher);
    toast(`${label} wurde für ${count} Massnahme${count === 1 ? '' : 'n'} aktualisiert.`);
    state.massList.selected.clear();
    renderPlanungDetail();
  });
}

function massnahmenSortHeader(field, label) {
  const active = state.massList.sortField === field;
  const arrow = active ? (state.massList.sortDir === 'asc' ? '▲' : '▼') : '↕';
  return `<th data-sort="${field}">${label} <span class="sort-arrow">${arrow}</span></th>`;
}

function getFilteredMassnahmen(p) {
  let list = p.massnahmen.slice();
  const q = state.massList.search.trim().toLowerCase();
  if (q) list = list.filter(m => m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q) || (m.esNr || '').toLowerCase().includes(q));
  if (state.massList.filter) list = list.filter(m => m.prozessstatus === state.massList.filter);
  const field = state.massList.sortField;
  const dir = state.massList.sortDir === 'desc' ? -1 : 1;
  list.sort((a, b) => {
    const av = String(val(a[field])).toLowerCase();
    const bv = String(val(b[field])).toLowerCase();
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
  return list;
}

function csvHerunterladen(dateiname, massnahmen) {
  const zelle = v => `"${String(v === undefined || v === null || v === '-' ? '' : v).replace(/"/g, '""')}"`;
  const zeilen = [CSV_SPALTEN.map(c => c[1]), ...massnahmen.map(m => CSV_SPALTEN.map(([k]) => m[k]))];
  const csv = '\uFEFF' + zeilen.map(r => r.map(zelle).join(';')).join('\r\n');   // BOM, damit Excel die Umlaute erkennt
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url; a.download = dateiname;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function exportMassnahmenCsv(p) {
  csvHerunterladen(`Massnahmen_${p.id}.csv`, p.massnahmen);
  toast('CSV wurde exportiert.');
}

/* helpers for sections/fields */
function section(id, title, bodyHtml) {
  return `<div class="section" data-section="${id}">
    <div class="section-header">
      <h3>${title}</h3>
    </div>
    <div class="section-body">${bodyHtml}</div>
  </div>`;
}
// Leere Werte ('-', leer) als gedämpfter Hinweis statt Gedankenstrich
function fieldValueHtml(value) {
  return (value === undefined || value === null || value === '' || value === '-')
    ? '<span class="empty-val">Noch nicht erfasst</span>'
    : escapeHtml(value);
}
// Bezeichnung über dem Wert, Text über die volle Breite (für lange, mehrzeilige Inhalte wie Ziele)
function fieldStacked(label, value) {
  return `<div class="field-row stacked">
    <div class="field-label">${label}</div>
    <div class="field-value">${fieldValueHtml(value)}</div>
  </div>`;
}
// Hinweis-Icon (i) mit Text bei Hover/Fokus; für «Verantwortlichkeit Gemeinde» / «Kontakt Gemeinde»
const KONTAKT_GEMEINDE_HINWEIS = "Neue User bei uwe / Clara Bucher bestellen.";
function infoIcon(text) { return `<span class="info-icon" tabindex="0" role="note" aria-label="${escapeAttr(text)}" data-tip="${escapeAttr(text)}">i</span>`; }
const kontaktGemeindeInfo = () => infoIcon(KONTAKT_GEMEINDE_HINWEIS);
function field(label, value, info) {
  return `<div class="field-row">
    <div class="field-label">${label}${info || ""}</div>
    <div class="field-value">${fieldValueHtml(value)}</div>
  </div>`;
}
// Abschnitte sind nicht mehr einklappbar (kein Toggle nötig).
function bindSectionToggles() {}

// Kommunal: genau eine Gemeinde, regional: mehrere Gemeinden
// Liste: regionale Planungen zeigen den Regionsnamen (volle Gemeindeliste im Tooltip)
function planungGemeindeCell(p) {
  if (!/region/i.test(p.typ) || !p.regionName) return escapeHtml(p.gemeinde);
  return escapeHtml(p.regionName);
}
function gemeindeLabel(p) { return /region/i.test(p && p.typ) ? 'Gemeinden' : 'Gemeinde'; }
function planungTitel(p) { return `${p.typ} ${/region/i.test(p.typ) && p.regionName ? p.regionName : p.gemeinde}`; }

// Dropdown mit allen Personen aus den Kontakten. Wert = Anzeigename "Vorname Nachname (Organisation)", wie in den Daten gespeichert.
const NEUE_PERSON = '__neue_person__';
const istGemeindeKontakt = c => !!c.gemeindeKontakt || /^Gemeinde /.test(c.organisation || '');
// nurExtern: nur externe Fachpersonen (keine Gemeindekontakte) anbieten, ohne Gruppierung.
// Auswahl «Neue Person erfassen»: Auswahl zurücksetzen und Dialog öffnen (Capture-Phase, damit andere Change-Handler den Sonderwert nicht sehen).
document.addEventListener('change', e => {
  const el = e.target;
  if (!el.matches || !el.matches('select.person-select')) return;
  if (el.value === NEUE_PERSON) {
    e.stopImmediatePropagation();
    el.value = el.dataset.prev || '';
    openNeuePersonDialog(el);
  } else el.dataset.prev = el.value;
}, true);

function openNeuePersonDialog(sel) {
  if (state.role !== 'Admin' || document.getElementById('neue-person-dialog')) return;
  const gemeinden = sel.dataset.gemeinden ? sel.dataset.gemeinden.split('|') : null;   // Kontakt muss zu diesen Gemeinden gehören
  const extern = !!sel.dataset.extern;                                                  // nur externe Fachpersonen (keine Gemeindekontakte)
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'neue-person-dialog';
  const orgField = gemeinden
    ? '<select id="np2-org" class="select-input">' + gemeinden.map(g => '<option value="Gemeinde ' + escapeAttr(g) + '">Gemeinde ' + escapeHtml(g) + '</option>').join('') + '</select>'
    : '<input type="text" id="np2-org" placeholder="' + (extern ? 'Firma / Organisation (keine Gemeinde)' : 'Organisation') + '">';
  overlay.innerHTML = `
    <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="np2-title">
      <h3 id="np2-title">Neue Person erfassen</h3>
      <div class="form-field"><label>Vorname<span class="req">*</span></label><input type="text" id="np2-vorname"></div>
      <div class="form-field"><label>Nachname<span class="req">*</span></label><input type="text" id="np2-nachname"></div>
      <div class="form-field"><label>Organisation${extern ? '<span class="req">*</span>' : ''}</label>${orgField}</div>
      <div class="form-field"><label>E-Mail<span class="req">*</span></label><input type="text" id="np2-email" placeholder="name@beispiel.ch"></div>
      <div class="form-field"><label>Rollen <span class="np-hint">(Zugriff auf die Anwendung, mehrere möglich)</span></label>
        <div class="zg-rollen" id="np2-rollen">${ZUGRIFF_ROLLEN.map(r => `<label class="zg-role"><input type="checkbox" value="${r}"${(gemeinden && r === 'Gemeinde') || (extern && r === 'Energieberater') ? ' checked' : ''}${extern && r === 'Gemeinde' ? ' disabled' : ''}><span class="zg-role-name">${ROLLE_LABEL[r]}</span></label>`).join('')}</div>
        <div class="np-hint" id="np2-rollen-hint" style="margin-top:6px;">${extern ? 'Hier sind nur externe Fachpersonen möglich, daher ohne Rolle «Gemeinde».' : ''}</div></div>
      <div class="btn-row modal-actions">
        <button type="button" class="btn btn-secondary" id="np2-cancel">Abbrechen</button>
        <button type="button" class="btn btn-primary" id="np2-save">Person anlegen</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const $ = id => overlay.querySelector('#' + id);
  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  $('np2-cancel').addEventListener('click', close);
  const rollenHinweis = extern ? 'Hier sind nur externe Fachpersonen möglich, daher ohne Rolle «Gemeinde».' : '';
  $('np2-rollen').addEventListener('change', () => { $('np2-rollen-hint').textContent = rollenHinweis; $('np2-rollen-hint').classList.remove('is-error'); });
  $('np2-org').addEventListener('input', () => { if ($('np2-rollen-hint').classList.contains('is-error')) { $('np2-rollen-hint').textContent = rollenHinweis; $('np2-rollen-hint').classList.remove('is-error'); } });
  const fehler = (id, msg) => {
    const f = $(id).closest('.form-field');
    f.classList.add('has-error');
    const m = document.createElement('div'); m.className = 'field-error-msg'; m.textContent = msg; f.appendChild(m);
  };
  ['np2-vorname', 'np2-nachname', 'np2-org', 'np2-email'].forEach(id => $(id).addEventListener('input', () => {
    const f = $(id).closest('.form-field'); f.classList.remove('has-error'); const m = f.querySelector('.field-error-msg'); if (m) m.remove();
  }));
  $('np2-save').addEventListener('click', () => {
    overlay.querySelectorAll('.field-error-msg').forEach(m => m.remove());
    overlay.querySelectorAll('.has-error').forEach(f => f.classList.remove('has-error'));
    const vorname = $('np2-vorname').value.trim(), nachname = $('np2-nachname').value.trim(), email = $('np2-email').value.trim();
    const org = $('np2-org').value.trim();
    let ok = true;
    if (!vorname) { fehler('np2-vorname', 'Dieses Feld ist erforderlich.'); ok = false; }
    if (!nachname) { fehler('np2-nachname', 'Dieses Feld ist erforderlich.'); ok = false; }
    if (!email) { fehler('np2-email', 'Dieses Feld ist erforderlich.'); ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fehler('np2-email', 'Bitte eine gültige E-Mail-Adresse eingeben.'); ok = false; }
    if (extern && !org) { fehler('np2-org', 'Dieses Feld ist erforderlich.'); ok = false; }
    else if (extern && /^Gemeinde /i.test(org)) { fehler('np2-org', 'Hier sind nur externe Fachpersonen möglich (keine Gemeinde).'); ok = false; }
    let organisation = org || '-';
    if (ok && contacts.some(c => (c.vorname + ' ' + c.nachname).toLowerCase() === (vorname + ' ' + nachname).toLowerCase() && String(c.organisation).toLowerCase() === organisation.toLowerCase())) {
      fehler('np2-nachname', 'Diese Person existiert bereits in den Kontakten.'); ok = false;
    }
    // Zugriff: Gemeinde-Rolle gilt für die Gemeinde der Organisation, Energieberater/in-Rolle für die Gemeinden der aktuellen Planung
    const rollen = ZUGRIFF_ROLLEN.filter(r => overlay.querySelector('#np2-rollen input[value="' + r + '"]').checked);
    const zGemeinden = new Set();
    $('np2-rollen-hint').textContent = rollenHinweis;
    $('np2-rollen-hint').classList.remove('is-error');
    if (rollen.includes('Gemeinde')) {
      // Die Organisation muss eine Gemeinde des Kantons sein («Gemeinde Adligenswil» oder nur «Adligenswil»)
      const gName = (GEMEINDEN_LUZERN_PLZ.find(g => g.name.toLowerCase() === organisation.replace(/^Gemeinde /i, '').trim().toLowerCase()) || {}).name;
      if (gName) { zGemeinden.add(gName); organisation = 'Gemeinde ' + gName; }
      else if (ok) { $('np2-rollen-hint').textContent = 'Für die Rolle «Gemeinde» muss die Organisation eine Gemeinde sein (z. B. «Gemeinde Adligenswil»). Aktuell: «' + (organisation === '-' ? 'leer' : organisation) + '».'; $('np2-rollen-hint').classList.add('is-error'); ok = false; }
    }
    if (rollen.includes('Energieberater')) {
      const pl = findPlanung(state.planungId);
      if (pl) String(pl.gemeinde).split(',').forEach(g => zGemeinden.add(g.trim()));
    }
    if (!ok) return;
    const c = { vorname, nachname, organisation, email };
    contacts.push(c);
    // Zugriff sofort festlegen, damit die Person in der Zugriffsverwaltung korrekt erscheint (sonst würde er erst später und evtl. falsch berechnet)
    zugriffsdaten.set(formatContactLabel(c), { rollen, gemeinden: [...zGemeinden].sort((a, b) => a.localeCompare(b, 'de')) });
    const label = formatContactLabel(c);
    const o = document.createElement('option'); o.value = label; o.textContent = label;
    sel.appendChild(o);
    sel.value = label; sel.dataset.prev = label;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    close();
    toast(vorname + ' ' + nachname + ' wurde als Kontakt angelegt.');
  });
  $('np2-vorname').focus();
}

function personSelect(id, aktuell, nurGemeinden, nurExtern, keineOption) {
  const cur = aktuell && aktuell !== '-' ? aktuell : '';
  const gemeinden = nurGemeinden ? String(nurGemeinden).split(',').map(x => x.trim()).filter(Boolean) : null;
  const passt = c => (!gemeinden || gemeinden.some(g => c.organisation === 'Gemeinde ' + g || c.organisation === g)) && (!nurExtern || !istGemeindeKontakt(c));
  const sortiert = contacts.filter(passt).sort((x, y) => (x.nachname + ' ' + x.vorname).localeCompare(y.nachname + ' ' + y.vorname, 'de'));
  const opt = c => { const l = formatContactLabel(c); return '<option value="' + escapeAttr(l) + '"' + (l === cur ? ' selected' : '') + '>' + escapeHtml(l) + '</option>'; };
  const bekannt = new Set((nurExtern ? sortiert : contacts).map(formatContactLabel));
  const extra = cur && !bekannt.has(cur) && cur !== keineOption ? '<option value="' + escapeAttr(cur) + '" selected>' + escapeHtml(cur) + '</option>' : '';
  // Optionaler Sonderwert (z. B. «Aktuell keine externe Begleitung») steht zuoberst und ist hervorgehoben.
  const keine = keineOption ? '<option value="' + escapeAttr(keineOption) + '" class="person-keine"' + (cur === keineOption ? ' selected' : '') + '>' + escapeHtml(keineOption) + '</option><option disabled>──────────</option>' : '';
  const platzhalter = keineOption ? '<option value="" disabled hidden' + (cur ? '' : ' selected') + '>– Person auswählen –</option>' : '<option value="">– Person auswählen –</option>';
  // Admins können direkt in der Auswahl eine neue Person erfassen (siehe openNeuePersonDialog).
  const neu = state.role === 'Admin' ? '<option value="' + NEUE_PERSON + '" class="person-neu">＋ Neue Person erfassen …</option><option disabled>──────────</option>' : '';
  const attrs = (gemeinden ? ' data-gemeinden="' + escapeAttr(gemeinden.join('|')) + '"' : '') + (nurExtern ? ' data-extern="1"' : '') + ' data-prev="' + escapeAttr(cur) + '"';
  return '<select id="' + id + '" class="person-select"' + attrs + '>' + keine + platzhalter + neu + extra +
    (gemeinden || nurExtern ? sortiert.map(opt).join('') : '<optgroup label="Gemeinden">' + sortiert.filter(istGemeindeKontakt).map(opt).join('') + '</optgroup>' +
    '<optgroup label="Externe Fachpersonen">' + sortiert.filter(c => !istGemeindeKontakt(c)).map(opt).join('') + '</optgroup>') + '</select>';
}

function fixDash(v) { return v === '-' ? '' : v; }

/* ---------------------- MASSNAHME: DETAIL-/BEARBEITEN-PANEL (rechte Spalte) ---------------------- */
function renderMassnahmeDetailPanel(p) {
  if (state.mdMode === 'edit' || state.mdMode === 'new') {
    return renderMassnahmeFormPanel(p, state.mdMode === 'edit');
  }
  if (state.mdMode === 'view' && state.massnahmeId) {
    const m = findMassnahme(p, state.massnahmeId);
    if (m) return renderMassnahmeViewPanel(m, planungGesperrt(p));
  }
  return `<div class="md-empty">${planungGesperrt(p) ? 'Wähle links eine Massnahme aus.' : 'Wähle links eine Massnahme aus oder erstelle über "+" eine neue Massnahme.'}</div>`;
}

// Kleines Icon in Listen: Massnahme hat eine geografische Markierung (je nach Art Pin, Linie, Kurve oder Fläche)
const GEO_ICONS = {
  'Punkt': '<path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" fill="currentColor"/>',
  'Linie': '<path d="M4 19l5-8 5 4 6-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4" cy="19" r="2" fill="currentColor"/><circle cx="20" cy="5" r="2" fill="currentColor"/>',
  'Kurve': '<path d="M3 17c4-12 8 5 12-6 1.5-4 3.5-4 6-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="3" cy="17" r="2" fill="currentColor"/><circle cx="21" cy="8" r="2" fill="currentColor"/>',
  'Fläche': '<path d="M4 9l8-5 8 4-2 10-9 3z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  'Gemischt': '<path d="M11 4l8 3-1.5 7-7.5 1z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3 21l6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="5" cy="7" r="2.5" fill="currentColor"/>'
};
function geoIcon(m) {
  const g = m && m.geometrie;
  if (!g || !g.geometry) return '';
  return '<span class="geo-icon" title="Geografische Markierung: ' + escapeAttr(geometrieText(m)) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + (GEO_ICONS[g.art] || GEO_ICONS['Punkt']) + '</svg></span>';
}
// Kurzbeschreibung der geografischen Markierung, z. B. «3 Punkte · Emmen» oder «2 Punkte, 1 Fläche · Emmen»
// Eine Massnahme kann Punkte, Linien und Flächen gleichzeitig haben (art «Gemischt», geometry = GeometryCollection).
function geometrieText(m) {
  const g = m.geometrie;
  if (!g || !g.geometry) return '-';
  const n = { Point: 0, LineString: 0, Polygon: 0 };
  geoTeile(g.geometry).forEach(t => { n[t.type]++; });
  const bez = [['Point', 'Punkt', 'Punkte'], ['LineString', g.art === 'Kurve' ? 'Kurve' : 'Linie', g.art === 'Kurve' ? 'Kurven' : 'Linien'], ['Polygon', 'Fläche', 'Flächen']];
  const teile = bez.filter(b => n[b[0]]).map(b => n[b[0]] + ' ' + (n[b[0]] === 1 ? b[1] : b[2]));
  return teile.join(', ') + (g.gemeinde ? ' · ' + g.gemeinde : '');
}
// Status der Massnahme. Ansicht: farbige Pill im Kopf. Bearbeiten: Umschalter mit den drei Prozessstatus und abgesetzt «Verworfen».
// Der Wert steckt im versteckten Feld mf-status und wird erst mit «Speichern» übernommen.
function massnahmeStatusPill(status) { return `<span class="status-pill status-${status.toLowerCase()}">${escapeHtml(status)}</span>`; }
function massnahmeStatusSwitch(status) {
  const opt = st => `<button type="button" role="radio" class="tri-opt${st === status ? ' active' : ''}${st === 'Verworfen' ? ' seg-verworfen' : ''}" data-status-wert="${st}" aria-checked="${st === status}">${st}</button>`;
  return `<div class="status-switch" role="radiogroup" aria-label="Status">
    <input type="hidden" id="mf-status" value="${escapeAttr(status)}">
    <div class="tri-switch">${['Geplant', 'Umsetzung', 'Abschluss'].map(opt).join('')}<span class="status-sep" aria-hidden="true"></span>${opt('Verworfen')}</div>
  </div>`;
}
function renderMassnahmeViewPanel(m, nurLesen) {

  return `
    <div class="md-panel-header">
      <button type="button" class="md-close" id="btn-md-close" title="Auswahl aufheben" aria-label="Massnahme abwählen">✕</button>
      <span class="md-panel-id">${m.id}</span>
      <h3>${m.name} ${massnahmeStatusPill(m.prozessstatus)}</h3>
    </div>

    <div class="field-grid">
      ${field('ES-Nr.', m.esNr)}
      ${field('Massnahme aus EPA?', m.ausEpa)}
      ${field('Handlungsfeld', m.handlungsfeld)}
      ${field('Aktivitätsbereich', m.aktivitaetsbereich)}
      ${field('Priorität', m.prioritaet)}
      ${field('Umsetzungszeitraum', m.umsetzungszeitraum)}
      ${field('Startdatum', m.startdatum)}
      ${field('Fälligkeitsdatum', m.faelligkeitsdatum)}
      ${field('Budget', m.budget)}
      ${field('Verantwortlichkeit', m.verantwortlichkeit)}
      <div class="field-wide">${field('Beschreibung', m.beschreibung)}</div>
      <div class="field-wide">${field('Geografische Markierung', geometrieText(m))}</div>
      <div class="field-wide">${field('Bemerkungen / aktueller Stand', m.bemerkungen)}</div>
    </div>

    ${nurLesen ? '' : `<div class="md-actions">
      <button type="button" class="btn-outline-danger md-del" id="btn-del-massnahme" title="Massnahme löschen" aria-label="Massnahme löschen">
        <svg viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
      </button>
      <button class="btn btn-secondary btn-with-icon" id="btn-edit-massnahme"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg><span>Bearbeiten</span></button>
    </div>`}
  `;
}

// Springt an den Anfang der Massnahme (rechte Spalte) und setzt den Fokus, ohne zusätzlich zu scrollen
function zumMassnahmeKopf(fokusId) {
  const kopf = document.querySelector('.md-right'), sc = document.querySelector('.panel-content');
  if (kopf && sc) sc.scrollTop += kopf.getBoundingClientRect().top - sc.getBoundingClientRect().top - 12;
  const el = fokusId && document.getElementById(fokusId);
  if (el) el.focus({ preventScroll: true });
}
function renderMassnahmeFormPanel(p, isEdit) {
  const m = isEdit ? findMassnahme(p, state.massnahmeId) : null;

  return `
    <div class="md-panel-header">
      <h3>${isEdit ? 'Massnahme bearbeiten' : 'Neue Massnahme'}</h3>
    </div>

    <div class="form-field"><label>Name<span class="req">*</span></label>
      <input type="text" id="mf-name" placeholder="Name der Massnahme" value="${escapeAttr(m ? m.name : '')}"></div>
    ${isEdit ? `<div class="form-field"><label>Status</label>${massnahmeStatusSwitch(m.prozessstatus)}</div>` : ''}
    <div class="form-field"><label>ES-Nr.</label>
      <input type="text" id="mf-esnr" placeholder="bspw. 1.2.1" value="${escapeAttr(m && m.esNr !== '-' ? m.esNr : '')}"></div>
    <div class="form-field"><label>Beschreibung<span class="req">*</span></label>
      <textarea id="mf-beschreibung" placeholder="Detailbeschrieb zur Massnahme">${escapeHtml(m ? m.beschreibung : '')}</textarea></div>
    <div class="form-field"><label>Massnahme aus EPA<span class="req">*</span></label>
      ${yesNoSelect('mf-ausepa', m ? m.ausEpa : '-')}</div>
    <div class="form-field"><label>Handlungsfeld<span class="req">*</span></label>
      <select id="mf-handlungsfeld">
        <option value="" ${!m ? 'selected' : ''} disabled>Handlungsfeld auswählen...</option>
        ${HANDLUNGSFELDER.map(h =>
          `<option ${m && m.handlungsfeld === h ? 'selected' : ''}>${h}</option>`).join('')}
      </select></div>
    <div class="form-field"><label>Aktivitätsbereich<span class="req">*</span></label>
      <select id="mf-aktivitaetsbereich">
        <option value="" ${!m ? 'selected' : ''} disabled>Aktivitätsbereich auswählen...</option>
        ${AKTIVITAETSBEREICHE.map(a =>
          `<option ${m && m.aktivitaetsbereich === a ? 'selected' : ''}>${a}</option>`).join('')}
      </select></div>
    <div class="form-field"><label>Priorität</label>
      ${segSelect('mf-prioritaet', m ? m.prioritaet : '-', PRIORITAETEN)}</div>
    <div class="form-field"><label>Startdatum<span class="req">*</span></label>
      <div class="date-field-wrap"><input type="text" id="mf-start" placeholder="dd.MM.yyyy" autocomplete="off" value="${escapeAttr(m && m.startdatum !== '-' ? m.startdatum : '')}"><button type="button" class="cal-btn" data-cal-for="mf-start" aria-label="Datum wählen">📅</button></div></div>
    <div class="form-field"><label>Fälligkeitsdatum<span class="req">*</span></label>
      <div class="date-field-wrap"><input type="text" id="mf-due" placeholder="dd.MM.yyyy" autocomplete="off" value="${escapeAttr(m && m.faelligkeitsdatum !== '-' ? m.faelligkeitsdatum : '')}"><button type="button" class="cal-btn" data-cal-for="mf-due" aria-label="Datum wählen">📅</button></div></div>
    <div class="form-field"><label>Umsetzungszeitraum</label>
      <input type="text" id="mf-zeitraum" readonly tabindex="-1" placeholder="Wird aus Start- und Fälligkeitsdatum berechnet" value="${escapeAttr(m ? fixDash(m.umsetzungszeitraum) : '')}"></div>
    <div class="form-field"><label>Budget in CHF</label>
      <input type="text" id="mf-budget" data-chf inputmode="numeric" placeholder="Budget in CHF (ganze Zahl)" autocomplete="off" value="${escapeAttr(m && m.budget !== '-' ? formatChfAmount(parseChfAmount(m.budget) ?? '') : '')}"></div>
    <div class="form-field"><label>Verantwortlichkeit</label>
      ${personSelect('mf-verantwortlichkeit', m ? m.verantwortlichkeit : '')}</div>
    <div class="form-field"><label>Geografische Markierung</label><div id="geo-editor">${geoEditorHtml(p, m)}</div></div>
    <div class="form-field"><label>Bemerkungen / aktueller Stand</label>
      <textarea id="mf-bemerkungen" placeholder="Stand der Massnahme...">${escapeHtml(m && m.bemerkungen !== '-' ? m.bemerkungen : '')}</textarea></div>

    <div class="btn-row right">
      <button class="btn btn-outline" id="btn-cancel">Abbrechen</button>
      <button class="btn btn-primary" id="btn-save">Speichern</button>
    </div>
  `;
}

/* ---------------------- MASSNAHME-FORMULAR: VALIDIERUNG & DATEPICKER ---------------------- */
const MF_FIELDS = ['mf-name', 'mf-beschreibung', 'mf-ausepa', 'mf-handlungsfeld', 'mf-aktivitaetsbereich', 'mf-start', 'mf-due', 'mf-budget'];
const MF_DATE_MSG = 'Ungültiges Datum. Format: dd.MM.yyyy (z. B. 31.03.2027).';
const MF_BUDGET_MSG = 'Nur ganze Zahlen erlaubt (keine Dezimalstellen, Buchstaben oder Sonderzeichen).';
/* ---------------------- DATEPICKER (deutsch, Woche ab Montag; der native Browser-Kalender folgt der Browsersprache) ---------------------- */
const DP_MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const DP_TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
let dpOffen = null;
function schliesseDatePicker() {
  if (!dpOffen) return;
  dpOffen.remove(); dpOffen = null;
  document.removeEventListener('mousedown', dpAussen, true);
  document.removeEventListener('keydown', dpTaste, true);
}
function dpAussen(e) { if (dpOffen && !dpOffen.contains(e.target) && !e.target.closest('.cal-btn')) schliesseDatePicker(); }
function dpTaste(e) { if (e.key === 'Escape') { e.stopPropagation(); schliesseDatePicker(); } }
// btn = Kalender-Symbol, input = Textfeld (dd.MM.yyyy), minDatum = frühestes wählbares Datum (oder null)
function openDatePicker(btn, input, minDatum) {
  schliesseDatePicker();
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  const gew = parseCHDate(input.value);
  const min = minDatum ? new Date(minDatum.getFullYear(), minDatum.getMonth(), minDatum.getDate()) : null;
  let ansicht = new Date((gew || heute).getFullYear(), (gew || heute).getMonth(), 1);
  const pop = document.createElement('div');
  pop.className = 'dp-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Datum wählen');
  const melde = () => { input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true })); };
  const setze = d => { input.value = formatDate(d); melde(); schliesseDatePicker(); input.focus(); };
  const heuteGesperrt = !!(min && heute < min);
  const zeichne = () => {
    const y = ansicht.getFullYear(), mo = ansicht.getMonth();
    const erster = (new Date(y, mo, 1).getDay() + 6) % 7;   // Montag = 0
    const tage = new Date(y, mo + 1, 0).getDate();
    let h = '<div class="dp-kopf">' +
      '<button type="button" class="dp-nav" data-dp="-12" aria-label="Vorheriges Jahr" title="Vorheriges Jahr">«</button>' +
      '<button type="button" class="dp-nav" data-dp="-1" aria-label="Vorheriger Monat" title="Vorheriger Monat">‹</button>' +
      '<span class="dp-titel">' + DP_MONATE[mo] + ' ' + y + '</span>' +
      '<button type="button" class="dp-nav" data-dp="1" aria-label="Nächster Monat" title="Nächster Monat">›</button>' +
      '<button type="button" class="dp-nav" data-dp="12" aria-label="Nächstes Jahr" title="Nächstes Jahr">»</button></div>';
    h += '<div class="dp-wt">' + DP_TAGE.map(t => '<span>' + t + '</span>').join('') + '</div><div class="dp-tage">';
    for (let i = 0; i < erster; i++) h += '<span></span>';
    for (let t = 1; t <= tage; t++) {
      const d = new Date(y, mo, t);
      const cls = 'dp-tag' + (d.getTime() === heute.getTime() ? ' is-heute' : '') + (gew && d.getTime() === gew.getTime() ? ' is-gewaehlt' : '');
      h += '<button type="button" class="' + cls + '" data-dp-tag="' + t + '"' + (min && d < min ? ' disabled' : '') + '>' + t + '</button>';
    }
    h += '</div><div class="dp-fuss"><button type="button" class="dp-link" data-dp-leer>Löschen</button><button type="button" class="dp-link" data-dp-heute' + (heuteGesperrt ? ' disabled' : '') + '>Heute</button></div>';
    pop.innerHTML = h;
  };
  pop.addEventListener('click', e => {
    const n = e.target.closest('[data-dp]');
    if (n) { ansicht = new Date(ansicht.getFullYear(), ansicht.getMonth() + Number(n.dataset.dp), 1); zeichne(); return; }
    const t = e.target.closest('[data-dp-tag]');
    if (t && !t.disabled) { setze(new Date(ansicht.getFullYear(), ansicht.getMonth(), Number(t.dataset.dpTag))); return; }
    if (e.target.closest('[data-dp-heute]') && !heuteGesperrt) { setze(heute); return; }
    if (e.target.closest('[data-dp-leer]')) { input.value = ''; melde(); schliesseDatePicker(); input.focus(); }
  });
  zeichne();
  document.body.appendChild(pop);
  const r = btn.getBoundingClientRect(), w = pop.offsetWidth, hh = pop.offsetHeight;
  const left = Math.min(Math.max(8, r.right - w), window.innerWidth - w - 8);
  let top = r.bottom + 6; if (top + hh > window.innerHeight - 8) top = Math.max(8, r.top - hh - 6);
  pop.style.left = left + 'px'; pop.style.top = top + 'px';
  dpOffen = pop;
  document.addEventListener('mousedown', dpAussen, true);
  document.addEventListener('keydown', dpTaste, true);
}

function parseCHDate(str) {
  const mt = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(String(str).trim());
  if (!mt) return null;
  const d = new Date(+mt[3], +mt[2] - 1, +mt[1]);
  return d.getFullYear() === +mt[3] && d.getMonth() === +mt[2] - 1 && d.getDate() === +mt[1] ? d : null;
}
function dateToIso(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
// Umsetzungszeitraum wird immer aus Start- und Fälligkeitsdatum berechnet: "2026" oder "2025–2028".
function umsetzungszeitraumFor(sd, dd) {
  if (!sd || !dd) return '-';
  const y1 = sd.getFullYear(), y2 = dd.getFullYear();
  return y1 === y2 ? String(y1) : `${y1}–${y2}`;
}
function validateMassnahmeForm() {
  const val = id => document.getElementById(id).value.trim();
  const errs = [];
  const req = (id, msg) => { if (!val(id)) { errs.push({ id, msg: msg || 'Dieses Feld ist erforderlich.' }); return false; } return true; };
  req('mf-name'); req('mf-beschreibung');
  if (!val('mf-ausepa') || val('mf-ausepa') === '-') errs.push({ id: 'mf-ausepa', msg: 'Bitte Ja oder Nein wählen.' });
  req('mf-handlungsfeld', 'Bitte ein Handlungsfeld auswählen.');
  req('mf-aktivitaetsbereich', 'Bitte einen Aktivitätsbereich auswählen.');
  let sd = null, dd = null;
  if (req('mf-start')) { sd = parseCHDate(val('mf-start')); if (!sd) errs.push({ id: 'mf-start', msg: MF_DATE_MSG }); }
  if (req('mf-due')) { dd = parseCHDate(val('mf-due')); if (!dd) errs.push({ id: 'mf-due', msg: MF_DATE_MSG }); }
  if (sd && dd && dd <= sd) errs.push({ id: 'mf-due', msg: 'Das Fälligkeitsdatum muss nach dem Startdatum liegen.' });
  if (val('mf-budget') && !/^\d+$/.test(val('mf-budget').replace(/['’\s]/g, ''))) errs.push({ id: 'mf-budget', msg: MF_BUDGET_MSG });
  return errs;
}
function clearMassnahmeFieldError(id) {
  const input = document.getElementById(id);
  const field = input && input.closest('.form-field');
  if (!field) return;
  field.classList.remove('has-error');
  input.removeAttribute('aria-invalid');
  const msg = field.querySelector('.field-error-msg');
  if (msg) msg.remove();
}
function showMassnahmeFormErrors(errs, noFocus) {
  MF_FIELDS.forEach(clearMassnahmeFieldError);
  errs.forEach(e => {
    const input = document.getElementById(e.id);
    const field = input.closest('.form-field');
    field.classList.add('has-error');
    input.setAttribute('aria-invalid', 'true');
    const msg = document.createElement('div');
    msg.className = 'field-error-msg';
    msg.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2 1 21h22L12 2zm1 15h-2v-2h2v2zm0-4h-2V9h2v4z"/></svg><span></span>';
    msg.querySelector('span').textContent = e.msg;
    field.appendChild(msg);
  });
  if (!errs.length || noFocus) return;
  const first = document.getElementById(errs[0].id);
  const target = first.type === 'hidden' ? first.closest('.form-field') : first;
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (first.type !== 'hidden') first.focus();
  toast(errs.length === 1 ? 'Bitte die markierte Eingabe korrigieren.' : `Bitte ${errs.length} markierte Eingaben korrigieren.`);
}
function bindMassnahmeFormValidation() {
  ['mf-name', 'mf-beschreibung', 'mf-ausepa', 'mf-handlungsfeld', 'mf-aktivitaetsbereich'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => clearMassnahmeFieldError(id));
    el.addEventListener('change', () => clearMassnahmeFieldError(id));
  });
  // Budget: nur Ziffern; unzulässige Zeichen werden entfernt und mit Hinweis quittiert
  const budget = document.getElementById('mf-budget');
  budget.addEventListener('input', () => {
    const roh = budget.value.replace(/['’\s]/g, ''), cleaned = roh.replace(/\D/g, '');   // Tausendertrennzeichen sind erlaubt
    if (cleaned !== roh) {
      budget.value = cleaned;
      MF_FIELDS.forEach(clearMassnahmeFieldError);
      showMassnahmeFormErrors([{ id: 'mf-budget', msg: MF_BUDGET_MSG }], true);
    } else clearMassnahmeFieldError('mf-budget');
  });
  // Datum: Handeingabe oder Kalender (eigener deutscher Datepicker); Fälligkeit frühestens Tag nach Start
  const startEl = document.getElementById('mf-start'), dueEl = document.getElementById('mf-due');
  const zeitraumEl = document.getElementById('mf-zeitraum');
  const syncMin = () => { zeitraumEl.value = fixDash(umsetzungszeitraumFor(parseCHDate(startEl.value), parseCHDate(dueEl.value))); };
  [startEl, dueEl].forEach(el => {
    el.addEventListener('input', () => { clearMassnahmeFieldError(el.id); if (el === startEl) clearMassnahmeFieldError('mf-due'); syncMin(); });
    el.addEventListener('blur', () => { const d = parseCHDate(el.value); if (d) el.value = formatDate(d); });
  });
  document.querySelectorAll('[data-cal-for]').forEach(btn => {
    const text = document.getElementById(btn.dataset.calFor);
    btn.addEventListener('click', () => {
      let min = null;
      if (text === dueEl) { const sd = parseCHDate(startEl.value); if (sd) { sd.setDate(sd.getDate() + 1); min = sd; } }
      openDatePicker(btn, text, min);
    });
  });

  syncMin();
}

function bindMassnahmeDetailPanel(p) {
  if (state.mdMode === 'view' && state.massnahmeId) {
    const m = findMassnahme(p, state.massnahmeId);
    if (!m) return;
    document.getElementById('btn-md-close').addEventListener('click', massnahmeAbwaehlen);
    if (planungGesperrt(p)) return;
    document.getElementById('btn-del-massnahme').addEventListener('click', async () => {
      if (await confirmDialog(`Massnahme ${m.id} wirklich löschen?`, { title: "Massnahme löschen", confirmLabel: "Löschen", danger: true })) {
        const vorher = tabStaende(p);
        p.massnahmen = p.massnahmen.filter(x => x.id !== m.id);
        stempleAenderungen(p, vorher);
        state.massList.selected.delete(m.id);
        toast(`${m.id} wurde gelöscht.`);
        state.massnahmeId = null;
        state.mdMode = null;
        renderPlanungDetail();
      }
    });
    document.getElementById('btn-edit-massnahme').addEventListener('click', () => {
      state.mdMode = 'edit'; state.mfGeo = undefined;
      renderPlanungDetail();
      zumMassnahmeKopf('mf-name');   // Anfang der Massnahme, Cursor ins erste Feld
    });
    return;
  }

  if (state.mdMode !== 'edit' && state.mdMode !== 'new') return;
  const isEdit = state.mdMode === 'edit';
  const m = isEdit ? findMassnahme(p, state.massnahmeId) : null;

  document.getElementById('btn-cancel').addEventListener('click', () => {
    state.mdMode = isEdit ? 'view' : null; state.mfGeo = undefined;
    renderPlanungDetail();
  });
  // Status-Umschalter: Auswahl setzt nur das versteckte Feld, übernommen wird mit «Speichern»
  $panel.querySelectorAll('[data-status-wert]').forEach(b => b.addEventListener('click', () => {
    document.getElementById('mf-status').value = b.dataset.statusWert;
    $panel.querySelectorAll('[data-status-wert]').forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-checked', String(on)); });
  }));
  bindGeoEditor(p, m);
  bindMassnahmeFormValidation();
  mfStart = mfWerte();   // Ausgangsstand für die Warnung bei ungespeicherten Änderungen
  document.getElementById('btn-save').addEventListener('click', () => {
    const errors = validateMassnahmeForm();
    showMassnahmeFormErrors(errors);
    if (errors.length) return;
    const name = document.getElementById('mf-name').value.trim();
    const beschreibung = document.getElementById('mf-beschreibung').value.trim();
    const handlungsfeld = document.getElementById('mf-handlungsfeld').value;
    const aktivitaetsbereich = document.getElementById('mf-aktivitaetsbereich').value;
    const start = formatDate(parseCHDate(document.getElementById('mf-start').value));
    const due = formatDate(parseCHDate(document.getElementById('mf-due').value));
    const budgetRoh = document.getElementById('mf-budget').value.replace(/['’\s]/g, '').trim();
    const budget = budgetRoh ? formatChf(Number(budgetRoh)) : '-';   // Budget ist optional
    const data = {
      esNr: document.getElementById('mf-esnr').value.trim() || '-',
      name, beschreibung,
      ausEpa: document.getElementById('mf-ausepa').value,
      handlungsfeld, aktivitaetsbereich,
      prioritaet: document.getElementById('mf-prioritaet').value || '-',
      startdatum: start, faelligkeitsdatum: due, budget,
      bemerkungen: document.getElementById('mf-bemerkungen').value.trim() || '-',
      umsetzungszeitraum: umsetzungszeitraumFor(parseCHDate(start), parseCHDate(due)),
      verantwortlichkeit: document.getElementById('mf-verantwortlichkeit').value || '-',
      prozessstatus: m ? (document.getElementById('mf-status').value || m.prozessstatus) : 'Geplant',
    };
    if (state.mfGeo !== undefined) data.geometrie = state.mfGeo;   // Geodaten nur übernehmen, wenn sie im Editor geändert wurden
    state.mfGeo = undefined;
    const vorher = tabStaende(p);
    if (isEdit) {
      Object.assign(m, data);
      toast(`${m.id} wurde gespeichert.`);
      state.mdMode = 'view';
    } else {
      const id = `M-${nextMassnahmeSeq++}`;
      p.massnahmen.push(Object.assign({ id }, data));
      state.massnahmeId = id;
      toast(`${id} wurde angelegt.`);
      state.mdMode = 'view';
    }
    stempleAenderungen(p, vorher);
    renderPlanungDetail();
    zumMassnahmeKopf('btn-edit-massnahme');   // nach dem Speichern: Anfang der gespeicherten Massnahme, Fokus auf «Bearbeiten»
  });
}

/* ---------------------- KONTAKTE ---------------------- */
function getFilteredContacts() {
  let list = contacts.map((c, idx) => Object.assign({ __idx: idx }, c));
  const q = state.contactList.search.trim().toLowerCase();
  if (q) {
    list = list.filter(c =>
      c.vorname.toLowerCase().includes(q) || c.nachname.toLowerCase().includes(q) ||
      c.organisation.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }
  const field = state.contactList.sortField;
  const dir = state.contactList.sortDir === 'desc' ? -1 : 1;
  list.sort((a, b) => {
    const av = (field === 'name' ? `${a.vorname} ${a.nachname}` : a[field]).toLowerCase();
    const bv = (field === 'name' ? `${b.vorname} ${b.nachname}` : b[field]).toLowerCase();
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
  return list;
}

function contactSortHeader(field, label) {
  const active = state.contactList.sortField === field;
  const arrow = active ? (state.contactList.sortDir === 'asc' ? '▲' : '▼') : '↕';
  return `<th data-csort="${field}">${label} <span class="sort-arrow">${arrow}</span></th>`;
}

function renderContactBulkBar() {
  const count = state.contactList.selected.size;
  if (count === 0) return '';
  return `<div class="bulk-bar">
    <span class="bulk-count">${count} ausgewählt</span>
    <button class="bulk-clear" id="contact-bulk-clear" title="Auswahl aufheben">✕</button>
    <span class="bulk-sep"></span>
    <button class="btn btn-danger btn-sm" id="contact-bulk-delete">Löschen</button>
  </div>`;
}

/* ---------------------- KONTAKT LÖSCHEN: PRÜFUNG AUF VERWENDUNG ---------------------- */
// Wo ist der Kontakt noch eingetragen? (Der Zugriff in der Zugriffsverwaltung zählt nicht: er wird beim Löschen mit entfernt.) Liefert Einträge mit Text und Ziel (für den Link im Hinweisdialog).
function kontaktVerwendungen(c) {
  const label = formatContactLabel(c), items = [];
  const gleich = v => v === label;
  planungen.forEach(p => {
    const kopf = p.id + ' · ' + planungTitel(p);
    if (gleich(p.energieplanungFelder.verantwortlichkeit)) items.push({ text: kopf + ': Kontakt Gemeinde (Personen)', ziel: { typ: 'planung', planungId: p.id, tab: 'grunddaten' } });
    if (gleich(p.energieplanungFelder.beraterEnergieplanung)) items.push({ text: kopf + ': Berater/in Energieplanung (Personen)', ziel: { typ: 'planung', planungId: p.id, tab: 'grunddaten' } });
    if (gleich(p.epaBeratung.beratungsperson)) items.push({ text: kopf + ': Beratungsperson (EPA Beratung)', ziel: { typ: 'planung', planungId: p.id, tab: 'epa' } });
    p.massnahmen.forEach(m => { if (gleich(m.verantwortlichkeit)) items.push({ text: kopf + ': Massnahme ' + m.id + ' ' + m.name + ' (Verantwortlichkeit)', ziel: { typ: 'massnahme', planungId: p.id, massnahmeId: m.id } }); });
  });
  return items;
}
// Beim Löschen eines Kontakts wird auch sein Zugriff entfernt; war es die angemeldete Person, wechselt die Ansicht zu Admin
function kontaktAufraeumen(c) {
  const label = formatContactLabel(c);
  zugriffsdaten.delete(label);
  if (state.benutzer === label) { state.personaId = 'admin'; state.role = 'Admin'; state.benutzer = null; updateAvatar(); }
}
// Link im Hinweisdialog: springt an die Stelle, an der der Kontakt eingetragen ist
function springeZuKontaktVerwendung(ziel) {
  state.contactIndex = null;
  if (ziel.typ === 'zugriff') { state.tab = 'zugriff'; state.view = 'list'; setActiveTabButton('zugriff'); render(); return; }
  state.tab = 'planungen'; state.view = 'detail'; state.planungId = ziel.planungId;
  state.planungDetailsMode = 'view'; state.planungKontrolleMode = 'view';
  if (ziel.typ === 'massnahme') { state.planungTab = 'massnahmen'; state.massnahmeId = ziel.massnahmeId; state.mdMode = 'view'; }
  else { state.planungTab = ziel.tab; state.massnahmeId = null; state.mdMode = null; }
  setActiveTabButton('planungen');
  if (state.layoutMode === 'map') { const b = document.querySelector('#view-toggle [data-view-mode="split"]'); if (b) b.click(); }
  render();
}
// Hinweis: Kontakt(e) können nicht gelöscht werden, mit Liste der Stellen (je mit Link)
function zeigeKontaktVerwendungen(gruppen) {
  if (document.getElementById('kontakt-verwendung-dialog')) return;
  const MAX = 12;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay'; overlay.id = 'kontakt-verwendung-dialog';
  const alle = [];
  const body = gruppen.map(g => {
    const zeigen = g.items.slice(0, MAX);
    const rest = g.items.length - zeigen.length;
    return '<div class="kv-gruppe"><div class="kv-name">' + escapeHtml(g.kontakt.vorname + ' ' + g.kontakt.nachname) + (g.kontakt.organisation && g.kontakt.organisation !== '-' ? ' <span class="muted">(' + escapeHtml(g.kontakt.organisation) + ')</span>' : '') + ' <span class="kv-anzahl">' + g.items.length + (g.items.length === 1 ? ' Eintrag' : ' Einträge') + '</span></div><ul>' +
      zeigen.map(it => { alle.push(it.ziel); return '<li><a href="#" data-kv="' + (alle.length - 1) + '">' + escapeHtml(it.text) + '</a></li>'; }).join('') +
      (rest > 0 ? '<li class="muted">… und ' + rest + ' weitere</li>' : '') + '</ul></div>';
  }).join('');
  const einzel = gruppen.length === 1;
  overlay.innerHTML = '<div class="modal-box kv-box" role="alertdialog" aria-modal="true" aria-labelledby="kv-title">' +
    '<h3 id="kv-title">' + (einzel ? 'Kontakt kann nicht gelöscht werden' : 'Kontakte können nicht gelöscht werden') + '</h3>' +
    '<p class="modal-text">' + (einzel ? 'Dieser Kontakt ist noch eingetragen.' : 'Mindestens ein ausgewählter Kontakt ist noch eingetragen. Es wurde nichts gelöscht.') + ' Bitte zuerst dort entfernen oder ersetzen (Link anklicken):</p>' +
    '<div class="kv-liste">' + body + '</div>' +
    '<div class="btn-row modal-actions"><button type="button" class="btn btn-primary" id="kv-close">Schliessen</button></div></div>';
  document.body.appendChild(overlay);
  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('#kv-close').addEventListener('click', close);
  overlay.querySelectorAll('[data-kv]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const z = alle[Number(a.dataset.kv)]; close(); springeZuKontaktVerwendung(z); }));
  overlay.querySelector('#kv-close').focus();
}

function bindContactBulkBar() {
  const clearBtn = document.getElementById('contact-bulk-clear');
  if (!clearBtn) return;
  clearBtn.addEventListener('click', () => { state.contactList.selected.clear(); renderContactList(); });
  document.getElementById('contact-bulk-delete').addEventListener('click', async () => {
    const verwendet = [...state.contactList.selected].map(i => contacts[i]).filter(Boolean).map(k => ({ kontakt: k, items: kontaktVerwendungen(k) })).filter(g => g.items.length);
    if (verwendet.length) { zeigeKontaktVerwendungen(verwendet); return; }
    const count = state.contactList.selected.size;
    if (!await confirmDialog(`${count} Kontakt${count === 1 ? '' : 'e'} wirklich löschen?`, { title: "Kontakte löschen", confirmLabel: "Löschen", danger: true })) return;
    const toDelete = state.contactList.selected;
    for (let i = contacts.length - 1; i >= 0; i--) {
      if (toDelete.has(i)) { kontaktAufraeumen(contacts[i]); contacts.splice(i, 1); }
    }
    toast(`${count} Kontakt${count === 1 ? '' : 'e'} wurde${count === 1 ? '' : 'n'} gelöscht.`);
    state.contactList.selected.clear();
    renderContactList();
  });
}

function renderContactList() {
  const list = getFilteredContacts();
  $panel.innerHTML = `
    <h2 class="panel-title">Kontakte</h2>
    <div class="toolbar-row">
      <button class="btn-square" id="btn-add-contact" title="Neuer Kontakt">+</button>
      <div class="search-input-wrap${state.contactList.search ? ' has-value' : ''}">
        <input type="text" id="contact-search" placeholder="Organisation, Vorname, Nachname, E-Mail..." value="${escapeAttr(state.contactList.search)}">
        ${searchClearBtn('contact-search', state.contactList.search)}
        <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"/></svg>
      </div>
    </div>
    ${renderContactBulkBar()}
    ${list.length === 0 ? `<div class="empty-state">Keine Kontakte gefunden.</div>` :
      `<div class="table-scroll"><table class="data-table contacts-table">
        <thead><tr>
          <th class="col-check"><input type="checkbox" id="select-all-contacts"></th>
          ${contactSortHeader('name', 'Name')}
          ${contactSortHeader('organisation', 'Firma')}
          ${contactSortHeader('email', 'E-Mail').replace('<th ', '<th class="col-mail" ')}
        </tr></thead>
        <tbody>
          ${list.map(c => `
            <tr data-open-contact="${c.__idx}">
              <td class="col-check"><input type="checkbox" class="row-check" data-contact-idx="${c.__idx}" ${state.contactList.selected.has(c.__idx) ? 'checked' : ''}></td>
              <td>${c.vorname} ${c.nachname}</td>
              <td>${val(c.organisation)}</td>
              <td class="col-mail">${c.email}</td>
            </tr>
          `).join('')}
        </tbody>
      </table></div>`}
  `;
  document.getElementById('contact-search').addEventListener('input', e => {
    state.contactList.search = e.target.value;
    renderContactList();
    const el = document.getElementById('contact-search');
    el.focus(); el.setSelectionRange(el.value.length, el.value.length);
  });
  document.getElementById('btn-add-contact').addEventListener('click', () => {
    state.contactIndex = null;
    state.view = 'contactForm';
    render();
  });
  $panel.querySelectorAll('[data-csort]').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.dataset.csort;
      if (state.contactList.sortField === field) {
        state.contactList.sortDir = state.contactList.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.contactList.sortField = field;
        state.contactList.sortDir = 'asc';
      }
      renderContactList();
    });
  });
  bindContactBulkBar();
  $panel.querySelectorAll('.row-check').forEach(cb => {
    cb.addEventListener('click', e => e.stopPropagation());
    cb.addEventListener('change', e => {
      const idx = Number(e.target.dataset.contactIdx);
      if (e.target.checked) state.contactList.selected.add(idx); else state.contactList.selected.delete(idx);
      renderContactList();
    });
  });
  const selectAllCb = document.getElementById('select-all-contacts');
  if (selectAllCb) {
    selectAllCb.addEventListener('click', e => e.stopPropagation());
    selectAllCb.addEventListener('change', e => {
      if (e.target.checked) list.forEach(c => state.contactList.selected.add(c.__idx));
      else list.forEach(c => state.contactList.selected.delete(c.__idx));
      renderContactList();
    });
    const anySelected = list.some(c => state.contactList.selected.has(c.__idx));
    const allSelected = list.length > 0 && list.every(c => state.contactList.selected.has(c.__idx));
    selectAllCb.checked = allSelected;
    selectAllCb.indeterminate = anySelected && !allSelected;
  }
  $panel.querySelectorAll('[data-open-contact]').forEach(row => {
    row.addEventListener('click', () => {
      state.contactIndex = Number(row.dataset.openContact);
      state.view = 'contactForm';
      render();
    });
  });
}

function renderContactForm() {
  const isEdit = state.contactIndex !== null;
  const c = isEdit ? contacts[state.contactIndex] : null;
  $panel.innerHTML = `
    ${renderNavRow('Zurück zur Liste', [{ label: 'Kontakte' }, { label: isEdit ? `${c.vorname} ${c.nachname}` : 'Neuer Kontakt' }])}
    <h2 class="form-heading">${isEdit ? 'Kontakt bearbeiten' : 'Neuer Kontakt'}</h2>
    <div class="form-field"><label>Vorname<span class="req">*</span></label><input type="text" id="cf-vorname" value="${escapeAttr(c ? c.vorname : '')}"></div>
    <div class="form-field"><label>Nachname<span class="req">*</span></label><input type="text" id="cf-nachname" value="${escapeAttr(c ? c.nachname : '')}"></div>
    <div class="form-field"><label>Organisation</label><input type="text" id="cf-organisation" value="${escapeAttr(c && c.organisation !== '-' ? c.organisation : '')}"></div>
    <div class="form-field"><label>E-Mail<span class="req">*</span></label><input type="text" id="cf-email" placeholder="name@beispiel.ch" value="${escapeAttr(c ? c.email : '')}"></div>
    ${isEdit ? `
    <div class="btn-row">
      <button class="btn-outline-danger" id="btn-del-contact">
        <svg viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
        <span>Kontakt löschen</span>
      </button>
      <div class="btn-group">
        <button class="btn btn-outline" id="btn-cancel">Abbrechen</button>
        <button class="btn btn-primary" id="btn-save">Speichern</button>
      </div>
    </div>
    ` : `
    <div class="btn-row right">
      <button class="btn btn-outline" id="btn-cancel">Abbrechen</button>
      <button class="btn btn-primary" id="btn-save">Speichern</button>
    </div>
    `}
  `;
  const goBack = () => { state.view = 'list'; state.contactIndex = null; render(); };
  bindNavRow(goBack, [goBack]);
  document.getElementById('btn-cancel').addEventListener('click', goBack);
  if (isEdit) {
    document.getElementById('btn-del-contact').addEventListener('click', async () => {
      const verwendet = kontaktVerwendungen(c);
      if (verwendet.length) { zeigeKontaktVerwendungen([{ kontakt: c, items: verwendet }]); return; }
      if (await confirmDialog(`Kontakt ${c.vorname} ${c.nachname} wirklich löschen?`, { title: "Kontakt löschen", confirmLabel: "Löschen", danger: true })) {
        kontaktAufraeumen(c);
        contacts.splice(state.contactIndex, 1);
        state.contactList.selected.clear();
        toast('Kontakt wurde gelöscht.');
        state.view = 'list';
        state.contactIndex = null;
        render();
      }
    });
  }
  document.getElementById('btn-save').addEventListener('click', () => {
    const vorname = document.getElementById('cf-vorname').value.trim();
    const nachname = document.getElementById('cf-nachname').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    if (!vorname || !nachname || !email) { toast('Bitte alle Pflichtfelder (*) ausfüllen.'); return; }
    const organisation = document.getElementById('cf-organisation').value.trim() || '-';
    if (isEdit) {
      Object.assign(c, { vorname, nachname, organisation, email });
      toast('Kontakt wurde gespeichert.');
    } else {
      contacts.push({ vorname, nachname, organisation, email });
      toast('Kontakt wurde angelegt.');
    }
    state.view = 'list';
    state.contactIndex = null;
    render();
  });
}

/* ---------------------- REPORTING: DATENHILFEN ---------------------- */
function getAllMassnahmenFlat() {
  const list = [];
  planungen.forEach(p => {
    p.massnahmen.forEach(m => list.push(Object.assign({ planungId: p.id, gemeinde: p.gemeinde }, m)));
  });
  return list;
}

function parseSwissDate(str) {
  if (!str || str === '-') return null;
  const parts = str.split('.');
  if (parts.length !== 3) return null;
  const [d, m, y] = parts.map(Number);
  if (!d || !m || !y) return null;
  return new Date(y, m - 1, d);
}

function parseChfAmount(str) {
  if (!str || str === '-') return null;
  const n = Number(String(str).replace(/[^\d]/g, ''));
  return Number.isNaN(n) ? null : n;
}

function extractContactName(v) {
  const idx = v.indexOf(' (');
  return idx === -1 ? v : v.substring(0, idx);
}

function getUeberfaelligeMassnahmen() {
  const today = new Date();
  return getAllMassnahmenFlat().filter(m => {
    const due = parseSwissDate(m.faelligkeitsdatum);
    return due && due < today && !massnahmeBeendet(m);
  });
}

function getGrossbudgetMassnahmen() {
  return getAllMassnahmenFlat().filter(m => {
    const n = parseChfAmount(m.budget);
    return n !== null && n > 100000;
  });
}

function getUnassignedContacts() {
  const assigned = new Set();
  planungen.forEach(p => {
    const v = p.energieplanungFelder.verantwortlichkeit;
    if (v && v !== '-') assigned.add(extractContactName(v));
    p.massnahmen.forEach(m => {
      if (m.verantwortlichkeit && m.verantwortlichkeit !== '-') assigned.add(extractContactName(m.verantwortlichkeit));
    });
  });
  return contacts
    .map((c, idx) => Object.assign({ __idx: idx }, c))
    .filter(c => !assigned.has(`${c.vorname} ${c.nachname}`));
}

/* ---------------------- REPORTING ---------------------- */
const REPORTS = [
  { id: 'planungen', title: 'Alle Energieplanungen', desc: 'Übersicht aller Energieplanungen mit Gemeinde, Status und Anzahl Massnahmen.' },
  { id: 'epaMasterplan', title: 'EPA Masterplan', desc: 'Übersicht aller Energieplanungen mit dem Stand der EPA-Beratung.' },
  { id: 'ueberfaellig', title: 'Überfällige Massnahmen', desc: 'Massnahmen, deren Fälligkeitsdatum bereits verstrichen ist und die noch nicht abgeschlossen wurden.' },
  { id: 'budget', title: 'Massnahmen mit hohem Budget', desc: 'Massnahmen mit einem Budget über 100\'000 CHF.' },
  { id: 'kontakte', title: 'Nicht zugeordnete Kontakte', desc: 'Kontakte, die aktuell keiner Massnahme oder Energieplanung als Verantwortliche zugeordnet sind.' },
];

function renderReporting() {
  if (!state.reportView) renderReportMenu();
  else if (state.reportView === 'epaMasterplan') renderReportEpaMasterplan();
  else if (state.reportView === 'planungen') renderReportPlanungen();
  else if (state.reportView === 'ueberfaellig') renderReportUeberfaellig();
  else if (state.reportView === 'budget') renderReportBudget();
  else if (state.reportView === 'kontakte') renderReportKontakte();
}

function renderReportMenu() {
  const counts = {
    planungen: planungen.length,
    epaMasterplan: (typeof EPA_MASTERPLAN !== 'undefined') ? EPA_MASTERPLAN.length : 0,
    ueberfaellig: getUeberfaelligeMassnahmen().length,
    budget: getGrossbudgetMassnahmen().length,
    kontakte: getUnassignedContacts().length,
  };
  $panel.innerHTML = `
    <h2 class="panel-title">Reporting</h2>
    <div class="report-menu">
      ${REPORTS.map(r => `
        <div class="report-card" data-report="${r.id}">
          <div class="report-card-count">${counts[r.id]}</div>
          <div class="report-card-body">
            <div class="report-card-title">${r.title}</div>
            <div class="report-card-desc">${r.desc}</div>
          </div>
          <svg class="report-card-arrow" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>
        </div>
      `).join('')}
    </div>
  `;
  $panel.querySelectorAll('[data-report]').forEach(card => {
    card.addEventListener('click', () => { state.reportView = card.dataset.report; render(); });
  });
}

function reportBack() { state.reportView = null; render(); }

function bindReportMassnahmeRows() {
  $panel.querySelectorAll('[data-open-report-massnahme]').forEach(row => {
    row.addEventListener('click', () => {
      const [planungId, massnahmeId] = row.dataset.openReportMassnahme.split('|');
      state.tab = 'planungen';
      state.view = 'detail';
      state.planungTab = 'massnahmen';
      state.planungDetailsMode = 'view';
      state.planungKontrolleMode = 'view';
      state.planungId = planungId;
      state.massnahmeId = massnahmeId;
      state.mdMode = 'view';
      setActiveTabButton('planungen');
      render();
    });
  });
}

/* Sortiert Report-Zeilen anhand des in state.reportSort[reportId] hinterlegten Feldes;
   accessors liefert je Feldname eine Funktion, die den zu vergleichenden Wert (String, Zahl oder Date) liefert. */
function sortReportRows(reportId, rows, accessors) {
  const s = state.reportSort[reportId];
  const get = accessors[s.field];
  const mul = s.dir === 'desc' ? -1 : 1;
  return rows.slice().sort((a, b) => {
    let av = get(a), bv = get(b);
    if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
    if (av < bv) return -1 * mul;
    if (av > bv) return 1 * mul;
    return 0;
  });
}
function reportSortHeader(reportId, field, label) {
  const s = state.reportSort[reportId];
  const active = s.field === field;
  const arrow = active ? (s.dir === 'asc' ? '▲' : '▼') : '↕';
  return `<th data-rsort="${field}">${label} <span class="sort-arrow">${arrow}</span></th>`;
}
function bindReportSort(reportId, renderFn) {
  $panel.querySelectorAll('[data-rsort]').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.dataset.rsort;
      const s = state.reportSort[reportId];
      if (s.field === field) s.dir = s.dir === 'asc' ? 'desc' : 'asc';
      else { s.field = field; s.dir = 'asc'; }
      renderFn();
    });
  });
}

function renderReportPlanungen() {
  const rows = sortReportRows('planungen', planungen, {
    id: p => p.id, name: p => p.name, gemeinde: p => p.gemeinde,
    status: p => p.status, count: p => p.massnahmen.length
  });
  $panel.innerHTML = `
    ${renderNavRow('Zurück zu Reports', [{ label: 'Reporting' }, { label: 'Alle Energieplanungen' }])}
    <h2 class="panel-title">Alle Energieplanungen</h2>
    <div class="table-scroll"><table class="data-table report-table">
      <thead><tr>
        ${reportSortHeader('planungen', 'id', 'ID')}
        ${reportSortHeader('planungen', 'name', 'Name')}
        ${reportSortHeader('planungen', 'gemeinde', 'Gemeinden')}
        ${reportSortHeader('planungen', 'status', 'Status')}
        ${reportSortHeader('planungen', 'count', 'Anzahl Massnahmen')}
      </tr></thead>
      <tbody>
        ${rows.map(p => `
          <tr data-open-report-planung="${p.id}">
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.gemeinde}</td>
            <td>${p.status}</td>
            <td>${p.massnahmen.length}</td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>
  `;
  bindNavRow(reportBack, [reportBack]);
  bindReportSort('planungen', renderReportPlanungen);
  $panel.querySelectorAll('[data-open-report-planung]').forEach(row => {
    row.addEventListener('click', () => {
      state.tab = 'planungen';
      setActiveTabButton('planungen');
      openPlanung(row.dataset.openReportPlanung, false);
    });
  });
}

function renderReportEpaMasterplan() {
  const data = (typeof EPA_MASTERPLAN !== 'undefined') ? EPA_MASTERPLAN : [];
  const rows = sortReportRows('epaMasterplan', data, {
    gemeinde: r => r.gemeinde,
    epaBeratungAbgeschlossen: r => r.epaBeratungAbgeschlossen,
    epaGeplant: r => r.epaGeplant,
    epaBerater: r => r.epaBerater,
    epaFirma: r => r.epaFirma,
    epaKickoff: r => r.epaKickoff,
    epaGesuchseingang: r => r.epaGesuchseingang,
    epaGesuchsNr: r => r.epaGesuchsNr,
    epaAuszahlungsdatum: r => r.epaAuszahlungsdatum,
    esZert: r => r.esZert,
    regEp: r => r.regEp,
    regEpName: r => r.regEpName,
    regEpBuero: r => r.regEpBuero,
    regEpJahr: r => r.regEpJahr,
    komEp: r => r.komEp,
    komEpJahr: r => r.komEpJahr,
    komEpRevision: r => r.komEpRevision,
    gasnetz: r => r.gasnetz,
    gasversorger: r => r.gasversorger,
    ortsplanungsrevision: r => r.ortsplanungsrevision,
    info: r => r.info
  });
  $panel.innerHTML = `
    ${renderNavRow('Zurück zu Reports', [{ label: 'Reporting' }, { label: 'EPA Masterplan' }])}
    <h2 class="panel-title">EPA Masterplan</h2>
    ${rows.length === 0 ? `<div class="empty-state">Keine Daten vorhanden.</div>` : `
    <div class="table-scroll"><table class="data-table report-table epa-masterplan-table">
      <thead><tr>
        ${reportSortHeader('epaMasterplan', 'gemeinde', 'Gemeinde')}
        ${reportSortHeader('epaMasterplan', 'epaBeratungAbgeschlossen', 'EPA abgeschlossen')}
        ${reportSortHeader('epaMasterplan', 'epaGeplant', 'EPA geplant')}
        ${reportSortHeader('epaMasterplan', 'epaBerater', 'EPA-Berater')}
        ${reportSortHeader('epaMasterplan', 'epaFirma', 'EPA-Firma')}
        ${reportSortHeader('epaMasterplan', 'epaKickoff', 'Kick-off')}
        ${reportSortHeader('epaMasterplan', 'epaGesuchseingang', 'Gesuchseingang')}
        ${reportSortHeader('epaMasterplan', 'epaGesuchsNr', 'Gesuchs-Nr.')}
        ${reportSortHeader('epaMasterplan', 'epaAuszahlungsdatum', 'Auszahlungsdatum')}
        ${reportSortHeader('epaMasterplan', 'esZert', 'ES-Zertifizierung')}
        ${reportSortHeader('epaMasterplan', 'regEp', 'REG-EP')}
        ${reportSortHeader('epaMasterplan', 'regEpName', 'REG-EP Name')}
        ${reportSortHeader('epaMasterplan', 'regEpBuero', 'REG-EP Büro')}
        ${reportSortHeader('epaMasterplan', 'regEpJahr', 'REG-EP Jahr')}
        ${reportSortHeader('epaMasterplan', 'komEp', 'KOM-EP')}
        ${reportSortHeader('epaMasterplan', 'komEpJahr', 'KOM-EP Jahr')}
        ${reportSortHeader('epaMasterplan', 'komEpRevision', 'KOM-EP Revision')}
        ${reportSortHeader('epaMasterplan', 'gasnetz', 'Gasnetz')}
        ${reportSortHeader('epaMasterplan', 'gasversorger', 'Gasversorger')}
        ${reportSortHeader('epaMasterplan', 'ortsplanungsrevision', 'Ortsplanungsrevision')}
        ${reportSortHeader('epaMasterplan', 'info', 'Info')}
      </tr></thead>
      <tbody>
        ${rows.map(r => `
          <tr data-open-report-gemeinde="${escapeAttr(r.gemeinde)}">
            <td>${r.gemeinde}</td>
            <td>${r.epaBeratungAbgeschlossen}</td>
            <td>${r.epaGeplant}</td>
            <td>${r.epaBerater}</td>
            <td>${r.epaFirma}</td>
            <td>${r.epaKickoff}</td>
            <td>${r.epaGesuchseingang}</td>
            <td>${r.epaGesuchsNr}</td>
            <td>${r.epaAuszahlungsdatum}</td>
            <td>${r.esZert}</td>
            <td>${r.regEp}</td>
            <td>${r.regEpName}</td>
            <td>${r.regEpBuero}</td>
            <td>${r.regEpJahr}</td>
            <td>${r.komEp}</td>
            <td>${r.komEpJahr}</td>
            <td>${r.komEpRevision}</td>
            <td>${r.gasnetz}</td>
            <td>${r.gasversorger}</td>
            <td>${r.ortsplanungsrevision}</td>
            <td>${r.info}</td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>`}
  `;
  bindNavRow(reportBack, [reportBack]);
  bindReportSort('epaMasterplan', renderReportEpaMasterplan);
  $panel.querySelectorAll('[data-open-report-gemeinde]').forEach(row => {
    row.addEventListener('click', () => {
      state.tab = 'planungen';
      state.view = 'list';
      state.list.search = row.dataset.openReportGemeinde;
      setActiveTabButton('planungen');
      render();
    });
  });
}

function renderReportUeberfaellig() {
  const today = new Date();
  const unsorted = getUeberfaelligeMassnahmen();
  const rows = sortReportRows('ueberfaellig', unsorted, {
    id: m => m.id, name: m => m.name, planungId: m => m.planungId, gemeinde: m => m.gemeinde,
    prozessstatus: m => m.prozessstatus, faelligkeitsdatum: m => parseSwissDate(m.faelligkeitsdatum),
    tageUeberfaellig: m => Math.round((today - parseSwissDate(m.faelligkeitsdatum)) / 86400000)
  });
  $panel.innerHTML = `
    ${renderNavRow('Zurück zu Reports', [{ label: 'Reporting' }, { label: 'Überfällige Massnahmen' }])}
    <h2 class="panel-title">Überfällige Massnahmen</h2>
    ${rows.length === 0 ? `<div class="empty-state">Keine überfälligen Massnahmen gefunden.</div>` : `
    <div class="table-scroll"><table class="data-table report-table">
      <thead><tr>
        ${reportSortHeader('ueberfaellig', 'id', 'ID')}
        ${reportSortHeader('ueberfaellig', 'name', 'Name')}
        ${reportSortHeader('ueberfaellig', 'planungId', 'Energieplanung')}
        ${reportSortHeader('ueberfaellig', 'gemeinde', 'Gemeinde')}
        ${reportSortHeader('ueberfaellig', 'prozessstatus', 'Prozessstatus')}
        ${reportSortHeader('ueberfaellig', 'faelligkeitsdatum', 'Fälligkeitsdatum')}
        ${reportSortHeader('ueberfaellig', 'tageUeberfaellig', 'Tage überfällig')}
      </tr></thead>
      <tbody>
        ${rows.map(m => {
          const daysOverdue = Math.round((today - parseSwissDate(m.faelligkeitsdatum)) / 86400000);
          return `
          <tr data-open-report-massnahme="${m.planungId}|${m.id}">
            <td>${m.id}</td>
            <td>${m.name}</td>
            <td>${m.planungId}</td>
            <td>${m.gemeinde}</td>
            <td>${m.prozessstatus}</td>
            <td class="report-overdue">${m.faelligkeitsdatum}</td>
            <td class="report-overdue">${daysOverdue}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table></div>`}
  `;
  bindNavRow(reportBack, [reportBack]);
  bindReportSort('ueberfaellig', renderReportUeberfaellig);
  bindReportMassnahmeRows();
}

function renderReportBudget() {
  const unsorted = getGrossbudgetMassnahmen();
  const rows = sortReportRows('budget', unsorted, {
    id: m => m.id, name: m => m.name, planungId: m => m.planungId, gemeinde: m => m.gemeinde,
    budget: m => parseChfAmount(m.budget)
  });
  $panel.innerHTML = `
    ${renderNavRow('Zurück zu Reports', [{ label: 'Reporting' }, { label: 'Massnahmen mit hohem Budget' }])}
    <h2 class="panel-title">Massnahmen mit Budget &gt; 100'000 CHF</h2>
    ${rows.length === 0 ? `<div class="empty-state">Keine Massnahmen gefunden.</div>` : `
    <div class="table-scroll"><table class="data-table report-table">
      <thead><tr>
        ${reportSortHeader('budget', 'id', 'ID')}
        ${reportSortHeader('budget', 'name', 'Name')}
        ${reportSortHeader('budget', 'planungId', 'Energieplanung')}
        ${reportSortHeader('budget', 'gemeinde', 'Gemeinde')}
        ${reportSortHeader('budget', 'budget', 'Budget')}
      </tr></thead>
      <tbody>
        ${rows.map(m => `
          <tr data-open-report-massnahme="${m.planungId}|${m.id}">
            <td>${m.id}</td>
            <td>${m.name}</td>
            <td>${m.planungId}</td>
            <td>${m.gemeinde}</td>
            <td>${m.budget}</td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>`}
  `;
  bindNavRow(reportBack, [reportBack]);
  bindReportSort('budget', renderReportBudget);
  bindReportMassnahmeRows();
}

function renderReportKontakte() {
  const unsorted = getUnassignedContacts();
  const rows = sortReportRows('kontakte', unsorted, {
    name: c => `${c.vorname} ${c.nachname}`, organisation: c => c.organisation, email: c => c.email
  });
  $panel.innerHTML = `
    ${renderNavRow('Zurück zu Reports', [{ label: 'Reporting' }, { label: 'Nicht zugeordnete Kontakte' }])}
    <h2 class="panel-title">Nicht zugeordnete Kontakte</h2>
    ${rows.length === 0 ? `<div class="empty-state">Alle Kontakte sind zugeordnet.</div>` : `
    <div class="table-scroll"><table class="data-table report-table">
      <thead><tr>
        ${reportSortHeader('kontakte', 'name', 'Name')}
        ${reportSortHeader('kontakte', 'organisation', 'Firma')}
        ${reportSortHeader('kontakte', 'email', 'E-Mail')}
      </tr></thead>
      <tbody>
        ${rows.map(c => `
          <tr data-open-report-contact="${c.__idx}">
            <td>${c.vorname} ${c.nachname}</td>
            <td>${val(c.organisation)}</td>
            <td>${c.email}</td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>`}
  `;
  bindNavRow(reportBack, [reportBack]);
  bindReportSort('kontakte', renderReportKontakte);
  $panel.querySelectorAll('[data-open-report-contact]').forEach(row => {
    row.addEventListener('click', () => {
      state.tab = 'kontakte';
      state.view = 'contactForm';
      state.contactIndex = Number(row.dataset.openReportContact);
      setActiveTabButton('kontakte');
      render();
    });
  });
}

/* ---------------------- ZUGRIFFSVERWALTUNG (placeholder) ---------------------- */
/* ---------------------- ZUGRIFFSVERWALTUNG ---------------------- */
// Zugriffsrechte je Person aus der Kontaktliste: Rolle + Gemeinden, auf die die Person Zugriff hat.
//  Admin = Kanton (alle Gemeinden) · Energieberater = Gemeinden, in denen die Person berät · Gemeinde = eigene Gemeinde · Kein Zugriff
// Eine Person kann mehrere Rollen gleichzeitig haben (z. B. Admin + Gemeinde, Gemeinde + Energieberater/in). Keine Rolle = kein Zugriff.
const ZUGRIFF_ROLLEN = ['Admin', 'Energieberater', 'Gemeinde'];
const ROLLE_LABEL = { 'Admin': 'Admin', 'Energieberater': 'Energieberater/in', 'Gemeinde': 'Gemeinde', 'Kein Zugriff': 'Kein Zugriff' };
const hatRolle = (z, r) => !!z && z.rollen.includes(r);
const rollenText = z => z.rollen.length ? ZUGRIFF_ROLLEN.filter(r => z.rollen.includes(r)).map(r => ROLLE_LABEL[r]).join(' + ') : ROLLE_LABEL['Kein Zugriff'];
const zugriffsdaten = new Map();   // Anzeigename der Person -> { rollen: [], gemeinden: [] }  (Gemeinden gelten für Gemeinde und Energieberater/in)
const zugriffUi = { search: '', filter: 'aktiv', sortField: 'person', sortDir: 'asc' };   // Standard: Person A–Z

// Demo-Personen mit Zugriff auf Gemeinden, deren kommunale Energieplanungen in unterschiedlichen Prozessschritten stehen
// (Personen, EPA Beratung, Massnahmen, Gesuch, Nachführung): je Schritt `proSchritt` Gemeinden.
function gemeindenMitVerschiedenemFortschritt(eigene, proSchritt) {
  const gruppen = {};
  // Gemeinden in einer regionalen Planung auslassen, damit die Person genau so viele Planungen sieht, wie sie Gemeinden hat
  const regional = new Set();
  planungen.filter(p => /region/i.test(p.typ)).forEach(p => p.gemeinde.split(',').forEach(g => regional.add(g.trim())));
  planungen.filter(p => p.typ === 'Kommunale Energieplanung' && !regional.has(p.gemeinde))
    .sort((x, y) => (x.gemeinde === eigene ? -1 : 0) - (y.gemeinde === eigene ? -1 : 0) || x.gemeinde.localeCompare(y.gemeinde, 'de'))
    .forEach(p => { const k = prozessSchrittFor(p).key; (gruppen[k] = gruppen[k] || []).push(p.gemeinde); });
  return PROZESS_TABS.flatMap(t => (gruppen[t.key] || []).slice(0, proSchritt)).sort((x, y) => x.localeCompare(y, 'de'));
}
function standardZugriff(c, key) {
  if (c.email === 'julia.keller@demo.com') return { rollen: ['Energieberater'], gemeinden: gemeindenMitVerschiedenemFortschritt('', 2) };      // 10 Gemeinden, je 2 pro Schritt
  if ((c.email || '').endsWith('@lu.ch') && !istGemeindeKontakt(c)) return { rollen: ['Admin'], gemeinden: [] };
  if (istGemeindeKontakt(c)) return { rollen: ['Gemeinde'], gemeinden: [String(c.organisation).replace(/^Gemeinde /, '')] };
  const g = new Set();
  planungen.forEach(p => {
    if (p.epaBeratung.beratungsperson === key || p.energieplanungFelder.beraterEnergieplanung === key) p.gemeinde.split(',').forEach(x => g.add(x.trim()));
  });
  return { rollen: g.size ? ['Energieberater'] : [], gemeinden: [...g].sort((a, b) => a.localeCompare(b, 'de')) };
}
function ensureZugriff() {
  contacts.forEach(c => { const key = formatContactLabel(c); if (!zugriffsdaten.has(key)) zugriffsdaten.set(key, standardZugriff(c, key)); });
}
// Demo-Benutzer für den Rollenwechsel: Admin, die zwei Energieberater/innen mit den meisten Gemeinden und ein Gemeindekontakt
function rollenPersonas() {
  ensureZugriff();
  const initialen = c => (c.vorname[0] + c.nachname[0]).toUpperCase();
  const eintrag = (key, z, rolleText) => {
    const c = contacts.find(x => formatContactLabel(x) === key);
    const sub = z.rollen.length === 1 && hatRolle(z, 'Gemeinde') && z.gemeinden.length === 1 ? 'Gemeinde ' + z.gemeinden[0] : z.gemeinden.length + ' Gemeinden · ' + c.organisation;
    return { id: slugify(key), key, role: hatRolle(z, 'Admin') ? 'Admin' : z.rollen[0], rolleText: rollenText(z), rollen: z.rollen, name: c.vorname + ' ' + c.nachname, sub: rollenText(z) + ' · ' + sub, initials: initialen(c) };
  };
  const personas = [{ id: 'admin', key: null, role: 'Admin', rolleText: 'Admin', name: 'Admin', sub: 'Kanton Luzern · alle Gemeinden', initials: 'A' }];
  const eintragPerEmail = (email, rolleText) => {
    const c = contacts.find(x => x.email === email);
    const key = c ? formatContactLabel(c) : null;
    return key && zugriffsdaten.get(key) ? eintrag(key, zugriffsdaten.get(key), rolleText) : null;
  };
  const julia = eintragPerEmail('julia.keller@demo.com', 'Energieberater/in');
  const beat = [...zugriffsdaten.entries()].filter(([key, z]) => hatRolle(z, 'Energieberater') && (!julia || key !== julia.key))
    .sort((x, y) => y[1].gemeinden.length - x[1].gemeinden.length || x[0].localeCompare(y[0], 'de'))[0];
  if (beat) personas.push(eintrag(beat[0], beat[1], 'Energieberater/in'));
  if (julia) personas.push(julia);
  const pino = eintragPerEmail('pino.merino@adligenswil.ch', 'Gemeinde');
  if (pino) personas.push(pino);
  return personas;
}
// Admin sieht alles; alle anderen nur Energieplanungen der Gemeinden, für die sie in der Zugriffsverwaltung freigeschaltet sind
function planungDarfSehen(p) {
  if (state.role === 'Admin') return true;
  const z = state.benutzer ? zugriffsdaten.get(state.benutzer) : null;
  if (!z || !z.rollen.length) return false;
  if (hatRolle(z, 'Admin')) return true;
  const erlaubt = new Set(z.gemeinden);
  return p.gemeinde.split(',').some(g => erlaubt.has(g.trim()));
}
function zugriffGemeindenText(z) {
  if (hatRolle(z, 'Admin')) return 'Alle Gemeinden';
  if (!z.rollen.length || !z.gemeinden.length) return '–';
  return z.gemeinden.length <= 3 ? z.gemeinden.join(', ') : z.gemeinden.slice(0, 3).join(', ') + ' +' + (z.gemeinden.length - 3);
}

function zugriffSortHeader(field, label) {
  const active = zugriffUi.sortField === field;
  const arrow = active ? (zugriffUi.sortDir === 'asc' ? '▲' : '▼') : '↕';
  return `<th data-zsort="${field}">${label} <span class="sort-arrow">${arrow}</span></th>`;
}
function renderZugriff() {
  if (state.role !== 'Admin') {
    const z = state.benutzer ? zugriffsdaten.get(state.benutzer) : null;
    $panel.innerHTML = `
      <h2 class="panel-title">Zugriffsverwaltung</h2>
      <div class="empty-state">Die Zugriffsverwaltung ist nur für Admins sichtbar.${z ? `<br>Sie sind als <strong>${escapeHtml(state.benutzer)}</strong> angemeldet und sehen ${planungen.filter(planungDarfSehen).length} Energieplanungen in ${z.gemeinden.length} Gemeinden.` : ''}</div>`;
    return;
  }
  ensureZugriff();
  const q = zugriffUi.search.trim().toLowerCase();
  const rows = contacts.map(c => ({ c, key: formatContactLabel(c), z: zugriffsdaten.get(formatContactLabel(c)) }))
    .filter(r => zugriffUi.filter === 'alle' ? true : zugriffUi.filter === 'aktiv' ? r.z.rollen.length > 0 : zugriffUi.filter === 'Kein Zugriff' ? r.z.rollen.length === 0 : hatRolle(r.z, zugriffUi.filter))
    .filter(r => !q || (r.c.vorname + ' ' + r.c.nachname + ' ' + r.c.organisation + ' ' + r.z.gemeinden.join(' ')).toLowerCase().includes(q))
    .sort((a, b) => {
      const dir = zugriffUi.sortDir === 'desc' ? -1 : 1;
      const wert = r => zugriffUi.sortField === 'organisation' ? (r.c.organisation || '')
        : zugriffUi.sortField === 'rolle' ? (r.z.rollen.length ? rollenText(r.z) : '')
        : zugriffUi.sortField === 'gemeinden' ? (r.z.rollen.length ? (hatRolle(r.z, 'Admin') ? 'Alle Gemeinden' : r.z.gemeinden.join(', ')) : '')
        : r.c.vorname + ' ' + r.c.nachname;
      const wa = wert(a), wb = wert(b);
      if (!wa !== !wb) return wa ? -1 : 1;   // leere Werte stehen immer am Schluss
      return wa.localeCompare(wb, 'de', { numeric: true, sensitivity: 'base' }) * dir || (a.c.vorname + ' ' + a.c.nachname).localeCompare(b.c.vorname + ' ' + b.c.nachname, 'de');
    });
  const zaehl = r => [...zugriffsdaten.values()].filter(z => hatRolle(z, r)).length;
  const optF = (v, l) => `<option value="${v}"${zugriffUi.filter === v ? ' selected' : ''}>${l}</option>`;
  $panel.innerHTML = `
    <h2 class="panel-title">Zugriffsverwaltung</h2>
    <p class="zugriff-intro">Wer auf welche Energieplanungen zugreifen darf. Energieberater/innen sehen nur die Planungen ihrer freigeschalteten Gemeinden. Eine Person kann mehrere Rollen haben. Zurzeit: ${zaehl('Admin')} Admins · ${zaehl('Energieberater')} Energieberater/innen · ${zaehl('Gemeinde')} Gemeindekontakte.</p>
    <div class="toolbar-row">
      <div class="search-input-wrap${zugriffUi.search ? ' has-value' : ''}">
        <input type="text" id="zugriff-search" placeholder="Person, Organisation, Gemeinde..." value="${escapeAttr(zugriffUi.search)}">
        ${searchClearBtn('zugriff-search', zugriffUi.search)}
        <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"/></svg>
      </div>
      <select class="select-input" id="zugriff-filter">
        ${optF('aktiv', 'Mit Zugriff')}${optF('Admin', 'Admin')}${optF('Energieberater', 'Energieberater/in')}${optF('Gemeinde', 'Gemeinde')}${optF('Kein Zugriff', 'Kein Zugriff')}${optF('alle', 'Alle Personen')}
      </select>
    </div>
    ${rows.length === 0 ? '<div class="empty-state">Keine Personen gefunden.</div>' : `
    <div class="table-scroll"><table class="data-table zugriff-table">
      <thead><tr>${zugriffSortHeader('person', 'Person')}${zugriffSortHeader('organisation', 'Organisation')}${zugriffSortHeader('rolle', 'Rolle')}${zugriffSortHeader('gemeinden', 'Gemeinden')}<th class="col-actions"><span class="sr-only">Aktionen</span></th></tr></thead>
      <tbody>${rows.map(r => `
        <tr data-zugriff-key="${escapeAttr(r.key)}">
          <td class="zugriff-name">${escapeHtml(r.c.vorname + ' ' + r.c.nachname)}</td>
          <td>${escapeHtml(r.c.organisation || '–')}</td>
          <td>${(r.z.rollen.length ? ZUGRIFF_ROLLEN.filter(x => r.z.rollen.includes(x)) : ['Kein Zugriff']).map(x => `<span class="rolle-pill rolle-${slugify(x)}">${escapeHtml(ROLLE_LABEL[x])}</span>`).join(' ')}</td>
          <td title="${escapeAttr(hatRolle(r.z, 'Admin') ? 'Alle Gemeinden' : r.z.gemeinden.join(', '))}">${escapeHtml(zugriffGemeindenText(r.z))}</td>
          <td class="col-actions"><button type="button" class="row-action" data-zugriff-edit="${escapeAttr(r.key)}" title="Zugriff bearbeiten" aria-label="Zugriff bearbeiten"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></button></td>
        </tr>`).join('')}</tbody>
    </table></div>`}
  `;
  document.getElementById('zugriff-search').addEventListener('input', e => {
    zugriffUi.search = e.target.value;
    renderZugriff();
    const el = document.getElementById('zugriff-search');
    el.focus(); el.setSelectionRange(el.value.length, el.value.length);
  });
  document.getElementById('zugriff-filter').addEventListener('change', e => { zugriffUi.filter = e.target.value; renderZugriff(); });
  $panel.querySelectorAll('[data-zsort]').forEach(th => th.addEventListener('click', () => {
    const f = th.dataset.zsort;
    if (zugriffUi.sortField === f) zugriffUi.sortDir = zugriffUi.sortDir === 'asc' ? 'desc' : 'asc';
    else { zugriffUi.sortField = f; zugriffUi.sortDir = 'asc'; }
    renderZugriff();
  }));
  $panel.querySelectorAll('[data-zugriff-key]').forEach(tr => tr.addEventListener('click', () => openZugriffDialog(tr.dataset.zugriffKey)));
}

function openZugriffDialog(key) {
  const c = contacts.find(x => formatContactLabel(x) === key);
  const z = zugriffsdaten.get(key);
  if (!c || !z || document.getElementById('zugriff-dialog')) return;
  const alle = GEMEINDEN_LUZERN_PLZ.map(g => g.name);
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'zugriff-dialog';
  overlay.innerHTML = `
    <div class="modal-box zg-box" role="dialog" aria-modal="true" aria-labelledby="zg-title">
      <div class="zg-head">
        <span class="zg-avatar" aria-hidden="true">${escapeHtml((c.vorname[0] || '') + (c.nachname[0] || '')).toUpperCase()}</span>
        <div class="zg-head-text">
          <div class="zg-eyebrow">Zugriff bearbeiten</div>
          <h3 id="zg-title">${escapeHtml(c.vorname + ' ' + c.nachname)}</h3>
          <div class="zg-sub">${escapeHtml(c.organisation || '')} · ${escapeHtml(c.email || '')}</div>
        </div>
      </div>
      <div class="form-field"><label>Rollen <span class="np-hint">(mehrere möglich)</span></label>
        <div class="zg-rollen" id="zg-rollen">${ZUGRIFF_ROLLEN.map(r => `<label class="zg-role"><input type="checkbox" value="${r}"${z.rollen.includes(r) ? ' checked' : ''}><span class="zg-role-name">${ROLLE_LABEL[r]}</span></label>`).join('')}</div></div>
      <div class="form-field" id="zg-gemeinden-wrap">
        <label>Gemeinden mit Zugriff <span class="np-hint" id="zg-count"></span></label>
        <div class="zg-chips" id="zg-chips"></div>
        <input type="text" id="zg-filter" placeholder="Gemeinde suchen…" class="np-filter">
        <div class="np-list" id="zg-list">${alle.map(n => `<label class="np-item" data-name="${escapeAttr(n.toLowerCase())}"><input type="checkbox" value="${escapeAttr(n)}"${z.gemeinden.includes(n) ? ' checked' : ''}> ${n}</label>`).join('')}</div>
      </div>
      <p class="zg-hinweis muted" id="zg-hinweis"></p>
      <div class="btn-row modal-actions">
        <button type="button" class="btn btn-secondary" id="zg-cancel">Abbrechen</button>
        <button type="button" class="btn btn-primary" id="zg-save">Speichern</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const $rollen = overlay.querySelector('#zg-rollen'), $wrap = overlay.querySelector('#zg-gemeinden-wrap'), $hint = overlay.querySelector('#zg-hinweis'), $count = overlay.querySelector('#zg-count');
  const rollenGewaehlt = () => [...$rollen.querySelectorAll('input:checked')].map(i => i.value);
  const gewaehlt = () => [...overlay.querySelectorAll('#zg-list input:checked')].map(i => i.value);
  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  const update = () => {
    const r = rollenGewaehlt();
    const braucht = r.includes('Energieberater') || r.includes('Gemeinde');
    $wrap.hidden = !braucht;
    $hint.textContent = !r.length ? 'Ohne Rolle kann sich die Person nicht anmelden bzw. sieht keine Energieplanungen.'
      : r.includes('Admin') ? 'Admins haben Zugriff auf alle Gemeinden.' + (braucht ? ' Die gewählten Gemeinden gelten für die übrigen Rollen.' : '') : '';
    const sel = gewaehlt();
    $count.textContent = sel.length ? '(' + sel.length + ' gewählt)' : '';
    // Gewählte Gemeinden als Chips: sofort sichtbar und mit × abwählbar
    $chips.innerHTML = sel.length
      ? sel.map(n => '<span class="zg-chip">' + escapeHtml(n) + '<button type="button" data-zg-remove="' + escapeAttr(n) + '" title="Zugriff auf ' + escapeAttr(n) + ' entfernen" aria-label="' + escapeAttr(n) + ' entfernen">×</button></span>').join('') +
        (sel.length > 1 ? '<button type="button" class="zg-clear" id="zg-clear">Alle abwählen</button>' : '')
      : '<span class="zg-chips-empty">Noch keine Gemeinde gewählt.</span>';
  };
  const $chips = overlay.querySelector('#zg-chips');
  $chips.addEventListener('click', e => {
    const rm = e.target.closest('[data-zg-remove]');
    if (rm) { const cb = [...overlay.querySelectorAll('#zg-list input')].find(i => i.value === rm.dataset.zgRemove); if (cb) cb.checked = false; update(); return; }
    if (e.target.closest('#zg-clear')) { overlay.querySelectorAll('#zg-list input:checked').forEach(i => { i.checked = false; }); update(); }
  });
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('#zg-cancel').addEventListener('click', close);
  $rollen.addEventListener('change', update);
  overlay.querySelector('#zg-list').addEventListener('change', update);
  overlay.querySelector('#zg-filter').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    overlay.querySelectorAll('#zg-list .np-item').forEach(el => { el.hidden = !!q && !el.dataset.name.includes(q); });
  });
  overlay.querySelector('#zg-save').addEventListener('click', () => {
    const r = rollenGewaehlt();
    const braucht = r.includes('Energieberater') || r.includes('Gemeinde');
    const g = braucht ? gewaehlt() : [];
    if (braucht && g.length === 0) { $hint.textContent = 'Bitte mindestens eine Gemeinde wählen.'; return; }
    zugriffsdaten.set(key, { rollen: ZUGRIFF_ROLLEN.filter(x => r.includes(x)), gemeinden: g });
    close();
    toast('Zugriff für ' + c.vorname + ' ' + c.nachname + ' wurde gespeichert.');
    renderZugriff();
  });
  update();
}

/* ---------------------- UTIL ---------------------- */
function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
function escapeAttr(s) { return escapeHtml(s).replace(/"/g, '&quot;'); }

/* ---------------------- LEAFLET MAP ---------------------- */
const LUZERN_CENTER = [47.0502, 8.3093];
// Keine Hintergrundkarte: der Kanton Luzern wird mit seinen 79 Gemeinden dargestellt, eingefärbt nach Prozessstand der Energieplanung.
// Ist die Karte ausgeblendet oder 0 px breit (Datenpanel füllt das Fenster, schmales Fenster), rechnet Leaflet mit NaN und wirft Fehler.
// Das brach das Laden von app.js ab (u. a. die Aktualisierung der URL beim Tab-Wechsel). Darum gilt für die Berechnungen eine Mindestgrösse.
(function () {
  const orig = L.Map.prototype.getSize;
  L.Map.prototype.getSize = function () {
    const sz = orig.call(this);
    return (sz.x < 300 || sz.y < 300) ? new L.Point(Math.max(sz.x, 300), Math.max(sz.y, 300)) : sz;
  };
})();
const map = L.map('leaflet-map', { zoomControl: false, zoomSnap: 0.25, minZoom: 8 }).setView(LUZERN_CENTER, 10);
map.attributionControl.setPrefix(false);
map.attributionControl.addAttribution('Gemeinde- und Kantonsgrenzen &copy; <a href="https://www.swisstopo.admin.ch">swisstopo</a>');
map.attributionControl.addAttribution('Gebäude, Gewässer &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap-Mitwirkende</a>');

map.createPane('massnahmenPane').style.zIndex = 450;   // über den Gemeindeflächen (overlayPane 400), unter Tooltips
L.control.zoom({ position: 'topright' }).addTo(map);
L.control.scale({ imperial: false }).addTo(map);

/* ---- Gemeindekarte: Status je Gemeinde, Klick öffnet die Energieplanung ---- */
var gemeindeLayer = null;   // var: render() darf schon vor der Initialisierung aufgerufen werden
const KARTE_FARBEN = { grunddaten: '#d5dae0', epa: '#9ccbea', massnahmen: '#5aa2d6', konto: '#b9a6e8', nachfuehrung: '#6fc79a', warn: '#f0b84f', keine: '#f3f5f7' };
const KARTE_LEGENDE = [
  ['grunddaten', 'Personen'], ['epa', 'EPA Beratung'], ['massnahmen', 'Massnahmen'], ['konto', 'Gesuch'],
  ['nachfuehrung', 'Nachführung'], ['warn', 'Nachführung fällig'], ['keine', 'Keine Energieplanung']
];
const karteFilter = { kommunal: true, regional: true };
// Luftbild (swisstopo) unter den farbigen Gemeindeflächen. Standard: an, die Flächen sind dann leicht transparent.
const karteLuftbild = { an: true, deckkraft: 0.7 };   // deckkraft = Deckkraft der Gemeindeflächen über dem Luftbild (Regler im Karteninhalt)
let karteLuftbildAnwenden = () => {};

// Welche Planung zeigt eine Gemeinde unter dem aktuellen Filter? Kommunal hat Vorrang; regionale Zugehörigkeit wird zusätzlich gerahmt.
function karteInfoFor(name) {
  const sichtbar = planungen.filter(planungDarfSehen).filter(p => String(p.gemeinde).split(',').some(g => g.trim() === name));
  const kom = sichtbar.find(p => p.typ !== TYP_REGIONAL), reg = sichtbar.find(p => p.typ === TYP_REGIONAL);
  const gezeigt = (karteFilter.kommunal && kom) ? kom : (karteFilter.regional && reg) ? reg : null;
  return { gezeigt, kom, reg, regionalRand: karteFilter.regional && karteFilter.kommunal && !!reg };
}
// In der Detailansicht einer Planung: ihre Gemeinde(n) bleiben kräftig, alle anderen werden abgesenkt
function karteAuswahlNamen() {
  if (state.tab !== 'planungen' || state.view !== 'detail' || !state.planungId) return null;
  const p = findPlanung(state.planungId);
  return p ? new Set(String(p.gemeinde).split(',').map(g => g.trim())) : null;
}
// Deckkraft der Gemeindeflächen: ohne Luftbild wie bisher, mit Luftbild gemäss Regler (Hover etwas deckender, damit er auffällt)
const karteDeckkraft = (art) => {
  if (!karteLuftbild.an) return { normal: 0.9, hover: 1, gewaehlt: 1 }[art];
  const d = karteLuftbild.deckkraft;
  return art === 'hover' ? Math.min(1, d + 0.15) : d;
};
function karteStyleFor(feature, hover) {
  const info = karteInfoFor(feature.properties.name);
  let key = 'keine';
  if (info.gezeigt) { const st = prozessSchrittFor(info.gezeigt); key = st.warn ? 'warn' : st.key; }
  const sel = karteAuswahlNamen();
  if (sel && !hover) {
    return sel.has(feature.properties.name)
      ? { fillColor: KARTE_FARBEN[key], fillOpacity: karteDeckkraft('gewaehlt'), color: '#14324f', weight: 3, dashArray: null }
      : { fillColor: KARTE_FARBEN[key], fillOpacity: Math.min(0.28, karteDeckkraft('gewaehlt')), color: '#ffffff', weight: 1, dashArray: null };
  }
  return {
    fillColor: KARTE_FARBEN[key], fillOpacity: karteDeckkraft(hover ? 'hover' : 'normal'),
    color: hover ? '#14324f' : key === 'warn' ? '#b45309' : info.regionalRand ? '#34506b' : '#ffffff',
    weight: hover ? 2.5 : key === 'warn' ? 2.5 : info.regionalRand ? 2 : 1, dashArray: info.regionalRand && !hover ? '5 3' : null
  };
}
function karteTooltipFor(name) {
  const info = karteInfoFor(name);
  const zeile = (p, label) => {
    const st = prozessSchrittFor(p);
    return '<div>' + label + ': ' + escapeHtml(p.typ === TYP_REGIONAL ? (p.regionName || p.name) : p.id) + ' · ' + escapeHtml(st.label) + (st.sub ? ' <span class="karte-tt-sub">(' + escapeHtml(st.sub) + ')</span>' : '') + '</div>';
  };
  let h = '<strong>' + escapeHtml(name) + '</strong>';
  if (karteFilter.kommunal && info.kom) h += zeile(info.kom, 'Kommunal');
  if (karteFilter.regional && info.reg) h += zeile(info.reg, 'Regional');
  h += info.gezeigt ? '<div class="karte-tt-sub">Klicken zum Öffnen</div>' : '<div class="karte-tt-sub">Keine Energieplanung angezeigt</div>';
  return h;
}
var karteHighlight = null;
var karteListeLayer = null;   // Hervorhebung beim Überfahren einer Zeile in der Planungsliste
// Hebt die Gemeinden einer Planung (bei regionalen Planungen alle Gemeinden der Region) auf der Karte leicht hervor
function karteHebeHervor(p) {
  karteHervorhebungEnde();
  if (!gemeindeLayer || !p) return;
  const namen = new Set(String(p.gemeinde).split(',').map(g => g.trim()));
  const feats = GEMEINDEGRENZEN_LUZERN.features.filter(f => namen.has(f.properties.name));
  if (!feats.length) return;
  karteListeLayer = L.geoJSON({ type: 'FeatureCollection', features: feats }, {
    interactive: false,
    style: { fill: false, color: '#14324f', weight: 4, opacity: 1 }   // nur die Grenze, die Flächenfarbe (Prozessstand) bleibt unverändert
  }).addTo(map);
  karteListeLayer.bringToFront();
}
// Karte -> Tabelle: Zeile der Planung in der Übersicht hervorheben
function planungZeileHover(id, an) {
  document.querySelectorAll('tr[data-open-planung="' + id + '"]').forEach(row => {
    row.classList.toggle('is-map-hover', an);
    if (an) row.scrollIntoView({ block: 'nearest' });
  });
}
// Zoomt auf die Gemeinde(n) einer Planung (bei regionalen Planungen auf die ganze Region)
function karteZoomAufPlanung(p) {
  if (!gemeindeLayer || !p || map.getSize().x === 0) return;
  const namen = new Set(String(p.gemeinde).split(',').map(g => g.trim()));
  const layers = [];
  gemeindeLayer.eachLayer(l => { if (namen.has(l.feature.properties.name)) layers.push(l); });
  if (!layers.length) return;
  // Gleicher Ausschnitt wie beim Zoom auf eine Massnahme (Gemeindegrenze, Rand 24 px), damit beim Anklicken einer Massnahme nicht ein zweites Mal gezoomt wird
  map.fitBounds(L.featureGroup(layers).getBounds(), { padding: [24, 24], animate: true });
}
function karteHervorhebungEnde() { if (karteListeLayer) { karteListeLayer.remove(); karteListeLayer = null; } }
// Liste -> Karte: Massnahme per Hover betonen (ohne Auswahl und ohne Zoom). Liegt sie ausserhalb des Ausschnitts, wird die Karte nur verschoben.
function karteMassnahmeHover(id, schieben) {
  clearTimeout(karteHoverTimer);
  Object.keys(karteMassLayer).forEach(k => {
    const gewaehlt = k === state.massnahmeId;
    karteMassLayer[k].eachLayer(l => {
      const b = l._basis; if (!b) return;
      if (k === id && !gewaehlt) l.setStyle({ weight: Math.max(5, (b.weight || 3) + 3), color: '#14324f', fillOpacity: 0.65, radius: (b.radius || 6) + 4 });
      else l.setStyle({ weight: b.weight, color: b.color, fillOpacity: b.fillOpacity, radius: b.radius });
      if (k === id && l.bringToFront) l.bringToFront();
    });
  });
  if (id && schieben && karteMassLayer[id] && map.getSize().x > 0) {
    karteHoverTimer = setTimeout(() => {
      const ly = karteMassLayer[id]; if (!ly) return;
      const bd = ly.getBounds && ly.getBounds();
      if (bd && bd.isValid() && !map.getBounds().contains(bd)) map.panTo(bd.getCenter(), { animate: true });
    }, 250);   // kurze Verzögerung, damit die Karte beim Überfahren der Liste nicht herumspringt
  }
}
// Karte -> Liste: Zeile hervorheben
function karteListeZeileHover(id, an) {
  const row = document.querySelector('[data-open-massnahme="' + id + '"]');
  if (!row) return;
  row.classList.toggle('is-map-hover', an);
  if (an) row.scrollIntoView({ block: 'nearest' });
}
function karteHighlightEntfernen() { if (karteHighlight) { karteHighlight.remove(); karteHighlight = null; } }
// Zoom je Rolle: auf alle Gemeinden (bzw. Regionen), auf die die angemeldete Person Zugriff hat. Admin: ganzer Kanton.
var karteZoomKey = null;
function karteZoomAufZugriff() {
  if (!gemeindeLayer || map.getSize().x === 0) return;   // Karte ausgeblendet: beim nächsten Rendern nachholen
  const namen = new Set();
  planungen.filter(planungDarfSehen).forEach(p => String(p.gemeinde).split(',').forEach(g => namen.add(g.trim())));
  const key = state.personaId + '|' + [...namen].sort().join(',');
  if (key === karteZoomKey) return;
  karteZoomKey = key;
  if (karteStartzoomUnterdruecken) { karteStartzoomUnterdruecken = false; return; }   // Ansicht kommt aus der URL
  const layers = [];
  gemeindeLayer.eachLayer(l => { if (namen.has(l.feature.properties.name)) layers.push(l); });
  const bounds = layers.length ? L.featureGroup(layers).getBounds() : gemeindeLayer.getBounds();
    const alle = layers.length >= GEMEINDEGRENZEN_LUZERN.features.length || !layers.length;
  // Ganzer Kanton (Übersicht): so nah wie möglich, kaum Rand. Ausschnitte einzelner Gemeinden/Regionen: etwas Umgebung.
  if (alle) map.fitBounds(gemeindeLayer.getBounds(), { padding: [0, 0], animate: true });
  else map.fitBounds(bounds, { padding: [24, 24], animate: true });   // gleicher Massstab wie beim Zoom auf Planung/Massnahme
}
var karteHatteAuswahl = false;
var karteMassnahmenLayer = null;
var karteMassLayer = {};           // Massnahmen-ID -> Layer (für Hover-Hervorhebung)
var karteHoverTimer = null;
var karteMassId = null;          // zuletzt auf der Karte gewählte Massnahme (für Zoom beim Wechsel)
var karteAuswahlControl = null;  // Chip «Massnahme abwählen» auf der Karte
var karteUebersichtControl = null;  // Button «Übersicht anzeigen» auf der Karte (solange eine Energieplanung geöffnet ist)
// Zurück zur Übersicht: wie «Übersicht Energieplanungen» im Panel; die Karte zoomt dabei wieder auf alle Gemeinden mit Zugriff
function zurueckZurUebersicht() {
  state.view = 'list';
  render();
  const sc = document.querySelector('.panel-content'); if (sc) sc.scrollTop = 0;
}
// Massnahme abwählen: Detailfenster leeren, Karte ohne gewählte Massnahme
function massnahmeAbwaehlen() {
  state.massnahmeId = null;
  state.mdMode = null;
  renderPlanungDetail();
}
const karteMassFilter = { punkt: true, linie: true, flaeche: true };
const KARTE_MASS_FARBEN = { Geplant: '#5b6b7e', Umsetzung: '#e8710a', Abschluss: '#1f8f58', Verworfen: '#a9b2bd' };
// Massnahmen der geöffneten Energieplanung (Punkte, Linien/Kurven, Flächen) auf der Karte; die gewählte Massnahme ist hervorgehoben
/* ---------------------- GEODATEN-EDITOR (Massnahme bearbeiten) ----------------------
   Im Bearbeiten-Modus einer Massnahme: Punkte, Linien und Flächen (beliebig kombiniert) in der Karte einzeichnen,
   verschieben, Stützpunkte ändern und löschen. Änderungen landen im Entwurf state.mfGeo; «Geodaten speichern» speichert sie
   bei einer bestehenden Massnahme sofort, bei einer neuen werden sie mit «Speichern» der Massnahme übernommen. Wer das
   Formular mit ungespeicherten Geodaten verlässt, wird gefragt. Zeichnen und Bearbeiten: Leaflet-Geoman (free).
   Gespeichert wird { art, geometry, gemeinde }: eine Art → art = Punkt/Linie/Fläche (Kurve bei Altdaten) mit (Multi-)Geometrie,
   mehrere Arten → art = 'Gemischt' mit einer GeometryCollection. */
var geoEdit = null;   // { massnahmeId, layer (FeatureGroup), loeschen (bool), zeichnen (null | 'Punkt' | 'Linie' | 'Fläche') }
const GEO_ARTEN = ['Punkt', 'Linie', 'Fläche'];
const GEO_FORM = { Punkt: 'CircleMarker', Linie: 'Line', 'Fläche': 'Polygon' };
const GEO_STIL = { pane: 'geoEditPane', color: '#0b5cad', weight: 4, opacity: 1, fillColor: '#2f80d1', fillOpacity: 0.3, className: 'geo-edit-obj' };
const GEO_PUNKT_STIL = { pane: 'geoEditPane', className: 'geo-edit-obj', radius: 8, color: '#fff', weight: 2, opacity: 1, fillColor: '#0b5cad', fillOpacity: 1 };
// Prüfkarte der Nachführung: offener Editor gehört zur dort gewählten Massnahme
const geoInNachfuehrung = () => state.tab === 'planungen' && state.view === 'detail' && state.planungTab === 'nachfuehrung';
// Wurde eine beendete Massnahme durch eine Änderung prüfpflichtig, fehlt der Prüfkarte noch «Bestätigen»: nach dem Schliessen
// des Editors neu aufbauen (verzögert, damit ein wiederholter Klick aus der Rückfrage zuerst ankommt)
function geoKarteNachziehen(p) {
  if (!geoInNachfuehrung()) return;
  setTimeout(() => {
    if (geoEdit || !geoInNachfuehrung() || !document.getElementById('nfp-karte') || document.getElementById('btn-nfp-ok')) return;
    if (!nfZuPruefen(p).some(x => x.id === nfPruefAuswahl(p))) return;
    const sc = document.querySelector('.panel-content'), top = sc ? sc.scrollTop : 0;
    renderPlanungDetail();
    const sc2 = document.querySelector('.panel-content'); if (sc2) sc2.scrollTop = top;
  });
}
// Aktueller Stand für das Formular: Entwurf, sonst gespeicherter Wert
function geoEntwurf(m) { return state.mfGeo !== undefined ? state.mfGeo : (m && m.geometrie && m.geometrie.geometry ? m.geometrie : null); }
function geoText(m) { const g = geoEntwurf(m); return g ? geometrieText({ geometrie: g }) : 'Keine Markierung'; }
// Geometrie (auch Multi-Geometrien und GeometryCollection) in einzelne Objekte zerlegen
function geoTeile(geom) {
  if (!geom) return [];
  const t = geom.type, c = geom.coordinates;
  if (t === 'GeometryCollection') return geom.geometries.flatMap(geoTeile);
  if (t === 'MultiPoint') return c.map(x => ({ type: 'Point', coordinates: x }));
  if (t === 'MultiLineString') return c.map(x => ({ type: 'LineString', coordinates: x }));
  if (t === 'MultiPolygon') return c.map(x => ({ type: 'Polygon', coordinates: x }));
  return [geom];
}
function geoEditorHtml(p, m) {
  const geaendert = state.mfGeo !== undefined ? '<span class="geo-geaendert">Wird mit dem Speichern der Massnahme übernommen.</span>' : '';
  if (!geoEdit) return `<div class="geo-zu"><span class="geo-text">${escapeHtml(geoText(m))}${geaendert}</span>
    <button type="button" class="btn btn-outline btn-sm btn-with-icon" id="btn-geo-start"><svg viewBox="0 0 24 24"><path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5a.5.5 0 0 0 .5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5a.5.5 0 0 0-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/></svg><span>Geodaten editieren</span></button></div>`;
  const z = geoEdit.zeichnen;
  const hilfe = z
    ? { Punkt: 'In die Karte klicken, um den Punkt zu setzen.', Linie: 'Stützpunkte setzen, Klick auf den letzten Punkt schliesst ab.', 'Fläche': 'Eckpunkte setzen, Klick auf den ersten Punkt schliesst die Fläche.' }[z] + ' Esc bricht ab.'
    : geoEdit.loeschen ? 'Objekt in der Karte anklicken, um es zu löschen.'
    : 'Ziehen verschiebt Objekte und Stützpunkte. Klick auf eine Kantenmitte fügt einen Stützpunkt ein, Rechtsklick entfernt ihn.';
  const ICON_LOESCHEN = '<path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="currentColor"/>';
  const werkzeug = (attr, aktiv, icon, label, extra) => `<button type="button" class="geo-tool${aktiv ? ' is-active' : ''}${extra || ''}" ${attr} aria-pressed="${aktiv}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><span>${label}</span></button>`;
  return `<div class="geo-offen">
    <div class="geo-kopf"><span class="geo-titel">Geodaten bearbeiten</span><span class="geo-text">${escapeHtml(geoText(m))}</span></div>
    <div class="geo-tools" role="toolbar" aria-label="Werkzeuge">
      ${GEO_ARTEN.map(a => werkzeug(`data-geo-zeichnen="${a}" title="${a} einzeichnen"`, z === a, GEO_ICONS[a], '＋ ' + a)).join('')}
      ${werkzeug('id="btn-geo-loeschen" title="Objekt löschen"', geoEdit.loeschen, ICON_LOESCHEN, 'Löschen', ' geo-tool-loeschen')}
    </div>
    <p class="geo-hilfe">${escapeHtml(hilfe)}</p>
    <div class="geo-fuss"><button type="button" class="btn btn-secondary btn-sm" id="btn-geo-verwerfen">Verwerfen</button><button type="button" class="btn btn-primary btn-sm" id="btn-geo-fertig">${m ? 'Geodaten speichern' : 'Übernehmen'}</button></div>
  </div>`;
}
function geoEditorRefresh(p, m) {
  const box = document.getElementById('geo-editor');
  if (!box) return;
  box.innerHTML = geoEditorHtml(p, m);
  bindGeoEditor(p, m);
}
function geoTextAktualisieren(m) { document.querySelectorAll('#geo-editor .geo-text').forEach(el => { el.textContent = geoText(m); }); }
// Objekte aus der Karte in den Entwurf übernehmen
function geoSammle(p, m) {
  const teile = [];
  geoEdit.layer.eachLayer(l => teile.push(l.toGeoJSON().geometry));
  if (!teile.length) { state.mfGeo = null; return; }
  const alt = m && m.geometrie;
  const gruppen = [['Point', 'Punkt'], ['LineString', 'Linie'], ['Polygon', 'Fläche']].map(([typ, art]) => {
    const t = teile.filter(x => x.type === typ);
    return t.length ? { art, geometry: t.length === 1 ? t[0] : { type: 'Multi' + typ, coordinates: t.map(x => x.coordinates) } } : null;
  }).filter(Boolean);
  const eine = gruppen.length === 1 ? gruppen[0] : null;
  state.mfGeo = {
    art: eine ? (eine.art === 'Linie' && alt && alt.art === 'Kurve' ? 'Kurve' : eine.art) : 'Gemischt',
    geometry: eine ? eine.geometry : { type: 'GeometryCollection', geometries: gruppen.map(g => g.geometry) },
    gemeinde: gemeindeVonGeometrie(teile[0]) || (alt && alt.gemeinde) || p.gemeinde.split(',')[0].trim(),
  };
}
// Gemeinde, in der das erste Objekt liegt (Punkt-in-Fläche über die Gemeindegrenzen der Karte)
function gemeindeVonGeometrie(geom) {
  if (!gemeindeLayer) return null;
  let c = geom.coordinates;
  while (Array.isArray(c[0])) c = c[0];
  const pt = L.latLng(c[1], c[0]);
  const drin = ring => { let ok = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a.lat > pt.lat) !== (b.lat > pt.lat) && pt.lng < (b.lng - a.lng) * (pt.lat - a.lat) / (b.lat - a.lat) + a.lng) ok = !ok; } return ok; };
  let name = null;
  gemeindeLayer.eachLayer(l => {
    if (name || !l.getBounds || !l.getBounds().contains(pt)) return;
    const ll = l.getLatLngs();
    const polys = Array.isArray(ll[0]) && Array.isArray(ll[0][0]) ? ll : [ll];   // Polygon: [ringe], MultiPolygon: [[ringe]]
    if (polys.some(poly => drin(poly[0]))) name = l.feature.properties.name;
  });
  return name;
}
function geoLayerAktivieren(p, m, l) {
  if (l instanceof L.CircleMarker) l.setStyle(GEO_PUNKT_STIL); else if (l.setStyle) l.setStyle(GEO_STIL);
  if (l.pm) {
    l.pm.enable({ allowSelfIntersection: false, draggable: true });
    l.on('pm:edit pm:dragend pm:vertexremoved', () => { geoSammle(p, m); geoTextAktualisieren(m); });
  }
  l.on('click', e => {
    if (!geoEdit || !geoEdit.loeschen) return;
    L.DomEvent.stop(e);
    if (l.pm) l.pm.disable();
    geoEdit.layer.removeLayer(l);
    geoSammle(p, m); geoEditorRefresh(p, m);
  });
}
function geoEditorStart(p, m) {
  if (typeof L.PM === 'undefined') { toast('Der Karteneditor konnte nicht geladen werden (keine Internetverbindung?).'); return; }
  if (state.layoutMode === 'data') { const b = document.querySelector('#view-toggle [data-view-mode="split"]'); if (b) b.click(); }
  const g = geoEntwurf(m);
  geoEdit = { massnahmeId: m ? m.id : null, layer: L.featureGroup().addTo(map), loeschen: false, zeichnen: null, start: state.mfGeo };
  // Andere Kartenebenen (Gemeindeflächen der Energieplanungen, übrige Massnahmen, Fachlayer) reagieren während des Editierens
  // nicht auf Maus und Klick, sonst öffnen sie Tooltips oder eine andere Planung statt einzuzeichnen (siehe CSS .geo-edit-aktiv)
  map.getContainer().classList.add('geo-edit-aktiv');
  // Eigene Ebene über allen anderen (Fachlayer 445, Massnahmen 450), damit die Objekte sichtbar und bedienbar sind
  if (!map.getPane('geoEditPane')) map.createPane('geoEditPane').style.zIndex = 460;
  map.pm.setGlobalOptions({ panes: { layerPane: 'geoEditPane', vertexPane: 'markerPane', markerPane: 'markerPane' } });
  karteHighlightEntfernen(); map.eachLayer(l => l.closeTooltip && l.closeTooltip());
  geoTeile(g && g.geometry).forEach(t => {
    const l = t.type === 'Point' ? L.circleMarker([t.coordinates[1], t.coordinates[0]], GEO_PUNKT_STIL) : L.geoJSON(t, Object.assign({ style: () => GEO_STIL }, GEO_STIL)).getLayers()[0];
    geoEdit.layer.addLayer(l);
    geoLayerAktivieren(p, m, l);
  });
  map.off('pm:create'); map.off('pm:drawend');
  map.on('pm:create', e => {
    if (!geoEdit) { e.layer.remove(); return; }
    geoEdit.layer.addLayer(e.layer);
    geoLayerAktivieren(p, m, e.layer);
    geoSammle(p, m);
  });
  map.on('pm:drawend', () => { if (geoEdit && geoEdit.zeichnen) { geoEdit.zeichnen = null; geoEditorRefresh(p, m); } });
  updateMassnahmenKarte();
  if (geoEdit.layer.getLayers().length) map.fitBounds(geoEdit.layer.getBounds().pad(0.6), { maxZoom: 17, animate: true });
  else karteZoomAufPlanung(p);
  geoEditorRefresh(p, m);
}
function geoEditorStop() {
  if (!geoEdit) return;
  map.pm.disableDraw();
  map.off('pm:create'); map.off('pm:drawend');
  geoEdit.layer.eachLayer(l => l.pm && l.pm.disable());
  geoEdit.layer.remove();
  geoEdit = null;
  map.getContainer().classList.remove('geo-edit-aktiv');
  updateMassnahmenKarte();
}
// «Geodaten speichern» speichert bei einer bestehenden Massnahme sofort. Bei einer neuen Massnahme bleiben sie («Übernehmen»)
// im Entwurf, bis die Massnahme gespeichert wird (vorher gibt es sie noch nicht).
function geoSpeichern(p, m) {
  if (!m || state.mfGeo === undefined) return;
  const vorher = tabStaende(p);
  m.geometrie = state.mfGeo;
  stempleAenderungen(p, vorher);
  state.mfGeo = undefined;
  if (geoInNachfuehrung()) {   // wie jede Änderung in der Prüfkarte: wieder «noch nicht bestätigt»
    const nf = nfState(p);
    nf.beruehrt[m.id] = true; nf.massnahmen[m.id] = false; nfBearbeitet(p);
    state.nfPruefId = m.id;
    nfRefresh(p, m.id);
  }
  toast('Geodaten wurden gespeichert.');
}
function geoVerwerfen() { state.mfGeo = geoEdit ? geoEdit.start : undefined; }
// Gibt es Geodaten, die beim Verlassen des Formulars verloren gingen?
function geoUngespeichert() {
  if (geoInNachfuehrung()) return !!geoEdit && state.mfGeo !== undefined;
  if (!(state.tab === 'planungen' && state.view === 'detail' && state.planungTab === 'massnahmen')) return false;
  if (state.mdMode === 'edit') return state.mfGeo !== undefined;
  return state.mdMode === 'new' && !!geoEdit && state.mfGeo !== geoEdit.start;   // neue Massnahme: nur solange der Editor offen ist
}
// Rückfrage mit drei Antworten: 'speichern' | 'verwerfen' | 'weiter' (weiter bearbeiten)
function geoVerlassenDialog(neu) {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'geo-verlassen-dialog';
    overlay.innerHTML = `
      <div class="modal-box" role="alertdialog" aria-modal="true" aria-labelledby="gv-title">
        <h3 id="gv-title">Geodaten nicht gespeichert</h3>
        <p class="modal-text">${neu ? 'Die eingezeichneten Geodaten sind noch nicht übernommen und gehen beim Verlassen verloren.' : 'Die Geodaten wurden geändert, aber noch nicht gespeichert.'}</p>
        <div class="btn-row modal-actions">
          <button type="button" class="btn btn-secondary" data-gv="weiter">Weiter bearbeiten</button>
          <button type="button" class="btn btn-outline" data-gv="verwerfen">Verwerfen</button>
          ${neu ? '' : '<button type="button" class="btn btn-primary" data-gv="speichern">Geodaten speichern</button>'}
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const done = r => { overlay.remove(); document.removeEventListener('keydown', onKey, true); resolve(r); };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done('weiter'); } };
    document.addEventListener('keydown', onKey, true);
    overlay.addEventListener('click', e => { const b = e.target.closest('[data-gv]'); if (b) done(b.dataset.gv); else if (e.target === overlay) done('weiter'); });
    overlay.querySelector('[data-gv="weiter"]').focus();
  });
}
// Alle Klicks, die das Formular verlassen, laufen zuerst durch diese Prüfung (Capture-Phase). Danach wird der Klick wiederholt.
const GEO_VERLASSEN = '.panel-tab, [data-subtab], [data-goto-tab], [data-open-massnahme], #btn-add-massnahme, #btn-back, #btn-cancel, #btn-nf-back, #btn-beratung-toggle, #btn-bestaetige-pruefung, #btn-prozess-aktion, [data-nf-prow], [data-nfp-nav], [data-nf-atile], [data-nf-tile], [data-nf-akk], [data-nf-htile], [data-nf-sort], [data-nf-ok], [data-nf-fertig], [data-nf-aendern], #btn-nfp-ok, #btn-nfp-verwerfen, #btn-nf-neu, #btn-nf-import, #btn-nf-toggle-alle, #btn-nf-vorzeitig-ende, .karte-uebersicht button, .karte-auswahl button, #role-menu [data-persona], #version-switch [data-nav]';
document.addEventListener('click', async e => {
  const ziel = e.target.closest && e.target.closest(GEO_VERLASSEN);
  if (!ziel) return;
  if (mfUngespeichert()) {   // Formular «Massnahme bearbeiten/neu» mit geänderten Feldern (inkl. Geodaten)
    e.preventDefault(); e.stopPropagation();
    const antwort = await mfVerlassenDialog();
    if (antwort === 'weiter') return;
    if (antwort === 'speichern') {
      document.getElementById('btn-save').click();
      if (mfFormOffen()) return;   // Validierung fehlgeschlagen: im Formular bleiben
    } else {   // verwerfen: Geodaten-Editor schliessen, Formular als unverändert markieren, dann normal weiter
      geoEditorStop(); state.mfGeo = undefined; mfStart = mfWerte();
    }
    ziel.click();
    return;
  }
  if (!geoUngespeichert()) return;
  e.preventDefault(); e.stopPropagation();
  const p = findPlanung(state.planungId), neu = !geoInNachfuehrung() && state.mdMode === 'new';
  const m = neu ? null : findMassnahme(p, geoEdit && geoInNachfuehrung() ? geoEdit.massnahmeId : state.massnahmeId);
  const antwort = await geoVerlassenDialog(neu);
  if (antwort === 'weiter') return;
  if (antwort === 'speichern') geoSpeichern(p, m); else state.mfGeo = neu && geoEdit ? geoEdit.start : undefined;
  geoEditorStop(); geoEditorRefresh(p, m);
  ziel.click();
}, true);
// Schliessen oder Neuladen der Seite: Warnung des Browsers
window.addEventListener('beforeunload', e => { if (geoUngespeichert() || mfUngespeichert()) { e.preventDefault(); e.returnValue = ''; } });

// Ungespeicherte Änderungen im Formular «Massnahme bearbeiten/neu»: Vergleich aller Formularfelder mit dem Stand beim Öffnen.
let mfStart = null;
function mfFormOffen() {
  return state.tab === 'planungen' && state.view === 'detail' && state.planungTab === 'massnahmen'
    && (state.mdMode === 'edit' || state.mdMode === 'new') && !!document.getElementById('mf-name');
}
function mfWerte() {
  return JSON.stringify([...document.querySelectorAll('input[id^="mf-"], select[id^="mf-"], textarea[id^="mf-"]')].map(el => [el.id, el.value]));
}
function mfUngespeichert() {
  if (!mfFormOffen()) return false;
  return (mfStart !== null && mfWerte() !== mfStart) || geoUngespeichert();
}
function mfVerlassenDialog() {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box" role="alertdialog" aria-modal="true" aria-labelledby="mv-title">
        <h3 id="mv-title">Änderungen nicht gespeichert</h3>
        <p class="modal-text">Die Massnahme wurde geändert, aber noch nicht gespeichert. Beim Verlassen gehen die Änderungen verloren.</p>
        <div class="btn-row modal-actions">
          <button type="button" class="btn btn-secondary" data-mv="weiter">Weiter bearbeiten</button>
          <button type="button" class="btn btn-outline" data-mv="verwerfen">Verwerfen</button>
          <button type="button" class="btn btn-primary" data-mv="speichern">Speichern</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const done = r => { overlay.remove(); document.removeEventListener('keydown', onKey, true); resolve(r); };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done('weiter'); } };
    document.addEventListener('keydown', onKey, true);
    overlay.addEventListener('click', e => { const b = e.target.closest('[data-mv]'); if (b) done(b.dataset.mv); else if (e.target === overlay) done('weiter'); });
    overlay.querySelector('[data-mv="weiter"]').focus();
  });
}
function bindGeoEditor(p, m) {
  const start = document.getElementById('btn-geo-start');
  if (start) start.addEventListener('click', () => geoEditorStart(p, m));
  if (!geoEdit) return;
  document.querySelectorAll('[data-geo-zeichnen]').forEach(b => b.addEventListener('click', () => {
    const art = b.dataset.geoZeichnen, vorher = geoEdit.zeichnen;
    geoEdit.loeschen = false;
    map.pm.disableDraw();
    if (vorher === art) geoEdit.zeichnen = null;   // nochmals klicken bricht das Zeichnen ab
    else {
      geoEdit.zeichnen = art;
      map.pm.enableDraw(GEO_FORM[art], { continueDrawing: false, templineStyle: GEO_STIL, hintlineStyle: Object.assign({}, GEO_STIL, { dashArray: '5,5' }), pathOptions: art === 'Punkt' ? GEO_PUNKT_STIL : GEO_STIL });
    }
    geoEditorRefresh(p, m);
  }));
  document.getElementById('btn-geo-loeschen').addEventListener('click', () => {
    map.pm.disableDraw(); geoEdit.zeichnen = null;
    geoEdit.loeschen = !geoEdit.loeschen;
    geoEditorRefresh(p, m);
  });
  document.getElementById('btn-geo-fertig').addEventListener('click', () => { geoSpeichern(p, m); geoEditorStop(); geoEditorRefresh(p, m); geoKarteNachziehen(p); });
  document.getElementById('btn-geo-verwerfen').addEventListener('click', () => { geoVerwerfen(); geoEditorStop(); geoEditorRefresh(p, m); geoKarteNachziehen(p); });
}

function updateMassnahmenKarte() {
  if (karteMassnahmenLayer) { karteMassnahmenLayer.remove(); karteMassnahmenLayer = null; }
  if (karteAuswahlControl) { karteAuswahlControl.remove(); karteAuswahlControl = null; }
  if (karteUebersichtControl) { karteUebersichtControl.remove(); karteUebersichtControl = null; }
  if (state.tab !== 'planungen' || state.view !== 'detail' || !state.planungId) { karteMassId = null; return; }
  const p = findPlanung(state.planungId);
  if (!p) { karteMassId = null; return; }
  karteUebersichtControl = L.control({ position: 'topright' });
  karteUebersichtControl.onAdd = () => {
    const d = L.DomUtil.create('div', 'karte-uebersicht');
    d.innerHTML = '<button type="button" title="Zurück zur Übersicht der Energieplanungen">← Übersicht anzeigen</button>';
    L.DomEvent.disableClickPropagation(d);
    d.querySelector('button').addEventListener('click', zurueckZurUebersicht);
    return d;
  };
  karteUebersichtControl.addTo(map);
  const gruppe = L.layerGroup();
  karteMassLayer = {};
  // Im Bearbeiten-Modus zeigt die Karte den noch nicht gespeicherten Entwurf der Geodaten (state.mfGeo), nicht den gespeicherten Stand
  const imFormular = state.planungTab === 'massnahmen' && (state.mdMode === 'edit' || state.mdMode === 'new') && state.mfGeo !== undefined;
  const liste = p.massnahmen.map(m => imFormular && state.mdMode === 'edit' && m.id === state.massnahmeId ? Object.assign({}, m, { geometrie: state.mfGeo }) : m);
  if (imFormular && state.mdMode === 'new' && state.mfGeo) liste.push({ id: 'neu', name: 'Neue Massnahme', prozessstatus: 'Geplant', geometrie: state.mfGeo });
  liste.forEach(m => {
    const g = m.geometrie;
    if (!g || !g.geometry) return;
    if (geoEdit && (geoEdit.massnahmeId === m.id || (m.id === 'neu' && !geoEdit.massnahmeId))) return;   // wird im Editor gezeichnet
    // Filter im Karteninhalt je Objekt (eine Massnahme kann Punkte, Linien und Flächen haben)
    const sichtbar = geoTeile(g.geometry).filter(t => karteMassFilter[{ Point: 'punkt', LineString: 'linie', Polygon: 'flaeche' }[t.type]]);
    if (!sichtbar.length) return;
    const farbe = KARTE_MASS_FARBEN[m.prozessstatus] || '#5b6b7e', gewaehlt = m.id === state.massnahmeId || m.id === 'neu';
    const layer = L.geoJSON({ type: 'FeatureCollection', features: sichtbar.map(t => ({ type: 'Feature', properties: {}, geometry: t })) }, {   // je Objekt ein Layer (Hover-Hervorhebung)
      pane: 'massnahmenPane',
      pointToLayer: (f, ll) => L.circleMarker(ll, { pane: 'massnahmenPane', radius: gewaehlt ? 9 : 6, color: '#ffffff', weight: 2, fillColor: farbe, fillOpacity: 1 }),
      style: () => ({ color: gewaehlt ? '#14324f' : farbe, weight: gewaehlt ? 5 : 3, opacity: 1, fillColor: farbe, fillOpacity: gewaehlt ? 0.55 : 0.35 })
    });
    layer.bindTooltip('<strong>' + escapeHtml(m.name) + '</strong><div class="karte-tt-sub">' + escapeHtml(m.id + ' · ' + m.prozessstatus) + '</div>', { className: 'karte-tooltip', sticky: false });
    layer.on('click', () => {
      // Im Formular «Massnahme bearbeiten/neu» nicht wegnavigieren (sonst gingen ungespeicherte Eingaben verloren)
      if (state.planungTab === 'massnahmen' && (state.mdMode === 'edit' || state.mdMode === 'new')) {
        if (m.id !== state.massnahmeId && m.id !== 'neu') toast('Bitte die Massnahme zuerst speichern oder abbrechen.');
        return;
      }
      if (state.planungTab === 'nachfuehrung') {
        if (geoEdit) { toast('Bitte die Geodaten zuerst speichern oder verwerfen.'); return; }
        // In der Nachführung bleibt man dort: Massnahme in der Nachführungs-Ansicht öffnen statt in den Tab Massnahmen zu wechseln
        if (!state.nfDetails) state.nfDetails = {};
        state.nfDetails[m.id] = true; state.massnahmeId = m.id; state.mdMode = 'view';
        if (nfAktiv(p)) { state.nfAktivTab = 'massnahmen'; state.nfPruefId = m.id; if (!nfZuPruefen(p).some(x => x.id === m.id)) state.nfAlle = true; }
        else { state.nfOv = 'massnahmen'; if (massnahmeBeendet(m)) state.nfOvAlle = true; }
        renderPlanungDetail();
        const z = document.querySelector('#nfp-karte, [data-nf-ov-open="' + m.id + '"]'); if (z) z.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
      state.planungTab = 'massnahmen'; state.massnahmeId = m.id; state.mdMode = 'view'; renderPlanungDetail();
    });
    // Basisstil merken, damit die Hover-Hervorhebung sauber zurückgesetzt werden kann
    layer.eachLayer(l => { l._basis = { weight: l.options.weight, color: l.options.color, fillOpacity: l.options.fillOpacity, radius: l.options.radius }; });
    karteMassLayer[m.id] = layer;
    // Hover auf der Karte hebt die Zeile in der Liste hervor
    layer.on('mouseover', () => karteListeZeileHover(m.id, true));
    layer.on('mouseout', () => karteListeZeileHover(m.id, false));
    layer.addTo(gruppe);
  });
  karteMassnahmenLayer = gruppe.addTo(map);
  if (geoEdit) gruppe.eachLayer(l => l.eachLayer(x => x.setStyle && x.setStyle({ opacity: 0.35, fillOpacity: 0.12 })));   // andere Massnahmen abgeschwächt

  // Gewählte Massnahme: bei Wechsel auf die Gemeinde der Massnahme zoomen; bei Abwahl bleibt der Zoom
  const sel = state.massnahmeId && state.mdMode !== 'new' ? findMassnahme(p, state.massnahmeId) : null;
  const selId = sel ? sel.id : null;
  if (selId !== karteMassId) {
    karteMassId = selId;
    if (sel && sel.geometrie && sel.geometrie.geometry && map.getSize().x > 0) {
      // Immer auf die Gemeindegrenze der Massnahme zoomen (einheitlicher Massstab, weder zu nah noch zu weit weg)
      const gl = []; gemeindeLayer.eachLayer(l => { if (l.feature.properties.name === sel.geometrie.gemeinde) gl.push(l); });
      if (gl.length) map.fitBounds(L.featureGroup(gl).getBounds(), { padding: [24, 24], animate: true });
      else karteZoomAufPlanung(p);
    }   // Abwahl: Zoom bleibt unverändert
  }
  if (sel && sel.geometrie && sel.geometrie.geometry) {
    karteAuswahlControl = L.control({ position: 'topright' });
    karteAuswahlControl.onAdd = () => {
      const d = L.DomUtil.create('div', 'karte-auswahl');
      d.innerHTML = '<button type="button" title="Auswahl aufheben">✕ ' + escapeHtml(sel.name) + ' abwählen</button>';
      L.DomEvent.disableClickPropagation(d);
      d.querySelector('button').addEventListener('click', massnahmeAbwaehlen);
      return d;
    };
    karteAuswahlControl.addTo(map);
  }
}
// Fällige Nachführung: zusätzlich zur orangen Fläche ein «!»-Marker in der Gemeindemitte (bleibt auch bei Luftbild und transparenten Flächen gut sichtbar)
var karteFaelligMarker = [];
function karteFaelligAktualisieren() {
  karteFaelligMarker.forEach(m => m.remove()); karteFaelligMarker = [];
  if (typeof GEMEINDE_BESCHRIFTUNG === 'undefined') return;
  if (!map.getPane('faelligPane')) map.createPane('faelligPane').style.zIndex = 442;
  const sel = karteAuswahlNamen();
  GEMEINDE_BESCHRIFTUNG.forEach(b => {
    if (sel && !sel.has(b.n)) return;
    const p = karteInfoFor(b.n).gezeigt; if (!p) return;
    // orange: Nachführung fällig · grau: geplanter Start der EPA-Beratung überfällig (Schritt «Personen»)
    const start = beratungStartFor(p), startUeberfaellig = !!start && start < new Date(new Date().setHours(0, 0, 0, 0));
    const nachf = prozessSchrittFor(p).warn;
    if (!nachf && !startUeberfaellig) return;
    karteFaelligMarker.push(L.marker([b.lat, b.lon], { pane: 'faelligPane', interactive: false, keyboard: false, icon: L.divIcon({ className: 'karte-faellig' + (nachf ? '' : ' is-grau'), html: '<span title="' + (nachf ? 'Nachführung fällig' : 'Geplanter Start der EPA-Beratung überfällig') + '">!</span>', iconSize: [20, 20], iconAnchor: [10, 30] }) }).addTo(map));
  });
}
function updateGemeindeKarte() {
  if (!gemeindeLayer) return;
  // Zurück aus der Detailansicht (Übersicht Energieplanungen): wieder auf alle Gemeinden mit Zugriff herauszoomen
  const hatAuswahl = !!karteAuswahlNamen();
  if (karteHatteAuswahl && !hatAuswahl) karteZoomKey = null;
  karteHatteAuswahl = hatAuswahl;
  karteZoomAufZugriff();
  updateMassnahmenKarte();
  const sel = karteAuswahlNamen();
  gemeindeLayer.eachLayer(l => {
    l.setStyle(karteStyleFor(l.feature, false));
    l.setTooltipContent(karteTooltipFor(l.feature.properties.name));
    if (sel && sel.has(l.feature.properties.name)) l.bringToFront();
  });
  karteFaelligAktualisieren();
}
function initGemeindeKarte() {
  if (typeof GEMEINDEGRENZEN_LUZERN === 'undefined') return;
  // Nachbarkantone nur zur Orientierung: hellgraue Flächen mit Kantonsgrenze, nicht anklickbar, unter den Gemeinden
  let nachbarFlaeche = null;
  if (typeof KANTONSGRENZEN_UMGEBUNG !== 'undefined') {
    map.createPane('umgebungPane').style.zIndex = 350;
    nachbarFlaeche = L.geoJSON(KANTONSGRENZEN_UMGEBUNG, {
      pane: 'umgebungPane', interactive: false,
      // Breiter Rand in Landfarbe: schliesst die feinen Spalten zwischen den (anders vereinfachten) Gemeindegrenzen und den Kantonsflächen, sonst schiene dort die See-Schraffur durch
      style: { color: '#f3f5f7', weight: 8, opacity: 1, lineJoin: 'round', fillColor: '#f3f5f7', fillOpacity: 1 }
    }).addTo(map);
    L.geoJSON(KANTONSGRENZEN_UMGEBUNG, { pane: 'umgebungPane', interactive: false, style: { color: '#8693a1', weight: 1.5, opacity: 1, fill: false } }).addTo(map);
    if (typeof KANTONSBESCHRIFTUNG !== 'undefined') {
      map.createPane('umgebungLabelPane').style.zIndex = 355;
      KANTONSBESCHRIFTUNG.forEach(k => L.marker([k.lat, k.lon], { pane: 'umgebungLabelPane', interactive: false, keyboard: false, icon: L.divIcon({ className: 'karte-kanton-label', html: k.kanton, iconSize: [40, 16] }) }).addTo(map));
    }
  }
  // Seen: Die Schweiz als Ganzes (Umriss inkl. Seen) ist schraffiert (Wasser), die Land-Flächen (Gemeinden, Nachbarkantone) liegen opak darüber.
  // Ein See ist damit genau die Aussparung in den Landflächen, seine Grenze stimmt zwangsläufig mit den Gemeinde- und Kantonsgrenzen überein (keine separaten Seendaten).
  // Die Schraffur unterscheidet sich klar von den blauen Gemeindeflächen (Prozessstand).
  {
    map.createPane('seenPane').style.zIndex = 340;
    const seenRenderer = L.svg({ pane: 'seenPane' });
    // Basis ist der Umriss der Schweiz (einschliesslich der Seen), nicht ein Rechteck: Das Ausland bleibt ohne Schraffur
    const wasserBasis = typeof SCHWEIZ_UMRISS !== 'undefined' ? SCHWEIZ_UMRISS : L.rectangle(L.geoJSON(GEMEINDEGRENZEN_LUZERN).getBounds().pad(0.6)).toGeoJSON();
    L.geoJSON(wasserBasis, { renderer: seenRenderer, pane: 'seenPane', interactive: false, style: { stroke: false, fill: true, fillColor: 'url(#karte-see-muster)', fillOpacity: 1 } }).addTo(map);
    const svg = seenRenderer._container;
    if (svg) svg.insertAdjacentHTML('afterbegin', '<defs><pattern id="karte-see-muster" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#e2f2f6"/><line x1="0" y1="0" x2="0" y2="7" stroke="#8cc8d8" stroke-width="1.6"/></pattern></defs>');
  }
  // Deckende Basis unter den Gemeinden (gleiche Form): Die Gemeindefarben sind halbtransparent, ohne diese Basis schiene die See-Schraffur durch alle Flächen
  map.createPane('landBasisPane').style.zIndex = 360;
  L.geoJSON(GEMEINDEGRENZEN_LUZERN, { pane: 'landBasisPane', interactive: false, style: { stroke: false, fill: true, fillColor: '#e4ebf1', fillOpacity: 1 } }).addTo(map);
  // Luftbild (swisstopo SWISSIMAGE) ganz unten. Ist es an, entfallen Wasserschraffur, deckende Basis und Nachbarkanton-Flächen (das Luftbild zeigt Land und Seen selbst),
  // und die Gemeindeflächen werden leicht transparent (siehe karteStyleFor).
  map.createPane('luftbildPane').style.zIndex = 330;
  const luftbildLayer = L.tileLayer('https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg', {
    pane: 'luftbildPane', maxNativeZoom: 19, maxZoom: 21, attribution: 'Luftbild &copy; <a href="https://www.swisstopo.admin.ch">swisstopo</a>'
  });
  const nachbarFlaecheStil = an => an ? { stroke: false, fill: false } : { color: '#f3f5f7', weight: 8, opacity: 1, lineJoin: 'round', fill: true, fillColor: '#f3f5f7', fillOpacity: 1 };
  karteLuftbildAnwenden = () => {
    const an = karteLuftbild.an;
    if (an && !map.hasLayer(luftbildLayer)) luftbildLayer.addTo(map); else if (!an && map.hasLayer(luftbildLayer)) luftbildLayer.remove();
    ['seenPane', 'landBasisPane'].forEach(p => { const el = map.getPane(p); if (el) el.style.display = an ? 'none' : ''; });
    if (nachbarFlaeche) nachbarFlaeche.setStyle(nachbarFlaecheStil(an));
    map.getContainer().classList.toggle('mit-luftbild', an);
    const lg = document.getElementById('karte-legende'); if (lg) lg.classList.toggle('mit-luftbild', an);
    document.querySelectorAll('[data-karte-deckkraft]').forEach(r => { r.disabled = !an; r.closest('.layer-slider').classList.toggle('is-disabled', !an); });
    if (gemeindeLayer) updateGemeindeKarte();
  };
  gemeindeLayer = L.geoJSON(GEMEINDEGRENZEN_LUZERN, {
    style: f => karteStyleFor(f, false),
    onEachFeature: (f, layer) => {
      const name = f.properties.name;
      layer.bindTooltip(karteTooltipFor(name), { sticky: false, className: 'karte-tooltip', direction: 'auto', offset: [0, -4], opacity: 1 });
      layer.on('mouseover', () => {
        const pz = karteInfoFor(name).gezeigt; if (pz) planungZeileHover(pz.id, true);
        karteHighlightEntfernen();
        karteHighlight = L.geoJSON(f, { interactive: false, style: () => karteStyleFor(f, true) }).addTo(map);
      });
      layer.on('mouseout', () => { const pz = karteInfoFor(name).gezeigt; if (pz) planungZeileHover(pz.id, false); karteHighlightEntfernen(); });
      layer.on('click', () => {
        const p = karteInfoFor(name).gezeigt;
        karteHighlightEntfernen(); layer.closeTooltip();
        if (!p) { toast('Für ' + name + ' wird unter dem aktuellen Filter keine Energieplanung angezeigt.'); return; }
        state.tab = 'planungen';
        setActiveTabButton('planungen');
        if (state.layoutMode === 'map') { const b = document.querySelector('#view-toggle [data-view-mode="split"]'); if (b) b.click(); }
        openPlanung(p.id);
      });
    }
  }).addTo(map);
  map.on('movestart zoomstart', () => { karteHighlightEntfernen(); gemeindeLayer.eachLayer(l => l.closeTooltip()); });
  map.fitBounds(gemeindeLayer.getBounds(), { padding: [12, 12] });
  map.setMaxBounds(gemeindeLayer.getBounds().pad(1.0));   // grosszügiger Rahmen: Der Kanton lässt sich frei verschieben (z. B. unter dem Karteninhalt hervor), die Daten der Umgebung (Kantone, Luftbild) reichen weit genug
  // Nicht weiter herauszoomen, als die Umgebungsdaten (Nachbarkantone, Seen) reichen: sonst wären deren Zuschnittkanten und das Ausland sichtbar
  const minZoomAnpassen = () => { const sz = map.getSize(); if (sz.x > 0 && sz.y > 0) map.setMinZoom(map.getBoundsZoom(map.options.maxBounds, true)); };
  minZoomAnpassen(); map.on('resize', minZoomAnpassen);
  // Beschriftung von Gemeinden und Seen ab einer Zoomstufe. Gemeindenamen erscheinen nur, wenn die Fläche gross genug ist (Text passt hinein), so überlappen sie nicht.
  if (typeof GEMEINDE_BESCHRIFTUNG !== 'undefined') {
    map.createPane('beschriftungPane').style.zIndex = 440;   // über den Seen, unter den Massnahmen (450)
    const mk = (b, cls) => L.marker([b.lat, b.lon], { pane: 'beschriftungPane', interactive: false, keyboard: false, icon: L.divIcon({ className: cls, html: '<span>' + escapeHtml(b.n) + '</span>', iconSize: [0, 0] }) });
    const gemLabels = GEMEINDE_BESCHRIFTUNG.map(b => ({ b, m: mk(b, 'karte-gem-label') }));
    const seeLabels = (typeof SEEN_BESCHRIFTUNG !== 'undefined' ? SEEN_BESCHRIFTUNG : []).map(b => ({ b, m: mk(b, 'karte-see-label') }));
    const KARTE_LABEL_ZOOM_GEMEINDE = 10.5, KARTE_LABEL_ZOOM_SEE = 10;
    const labelsAktualisieren = () => {
      const z = map.getZoom(), pxProGrad = 256 * Math.pow(2, z) / 360;
      gemLabels.forEach(({ b, m }) => {
        const zeigen = z >= KARTE_LABEL_ZOOM_GEMEINDE && b.w * pxProGrad >= b.n.length * 6.5;
        if (zeigen && !map.hasLayer(m)) m.addTo(map); else if (!zeigen && map.hasLayer(m)) m.remove();
      });
      seeLabels.forEach(({ m }) => { const zeigen = z >= KARTE_LABEL_ZOOM_SEE; if (zeigen && !map.hasLayer(m)) m.addTo(map); else if (!zeigen && map.hasLayer(m)) m.remove(); });
    };
    map.on('zoomend', labelsAktualisieren); labelsAktualisieren();
  }
  // Legende
  // Legende: steht im Karteninhalt unter «Legende» (aufklappbar), nicht mehr als Kasten auf der Karte
  const legendeEl = document.getElementById('karte-legende');
  if (legendeEl) {
    legendeEl.classList.add('karte-legende');
    legendeEl.innerHTML = '<div class="karte-legende-titel">Prozessstand</div>' + KARTE_LEGENDE.map(([k, t]) => '<div class="karte-legende-row"><i style="background:' + KARTE_FARBEN[k] + '"></i>' + t + '</div>').join('') + '<div class="karte-legende-row karte-legende-see-row"><i class="karte-legende-see"></i>See</div>';
    const kopf = document.getElementById('legende-kopf');
    const umschalten = () => { const zu = legendeEl.hidden = !legendeEl.hidden; kopf.setAttribute('aria-expanded', String(!zu)); kopf.querySelector('.tree-toggle').textContent = zu ? '+' : '−'; };
    kopf.addEventListener('click', umschalten);
    kopf.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); umschalten(); } });
  }
  karteLuftbildAnwenden();
}
initGemeindeKarte();
// «schliessen» minimiert den Karteninhalt auf seine Kopfzeile; erneuter Klick (Kopfzeile oder Button) öffnet ihn wieder
function toggleKarteninhalt() {
  const sb = document.querySelector('.map-sidebar');
  const min = sb.classList.toggle('minimized');
  const btn = sb.querySelector('.sidebar-close-tab');
  if (btn) btn.textContent = min ? '⌂ öffnen' : '⌂ schliessen';
  const ch = sb.querySelector('.sidebar-panel-header .chevron');
  if (ch) ch.textContent = min ? '+' : '−';
}
document.querySelector('.sidebar-close-tab').addEventListener('click', toggleKarteninhalt);
document.querySelector('.sidebar-panel-header').addEventListener('click', toggleKarteninhalt);
toggleKarteninhalt();   // Standard: zugeklappt
// Filter «Kommunale / Regionale Energieplanungen» im Karteninhalt
// «−»/«+» im Karteninhalt klappt den jeweiligen Zweig zu bzw. auf (der Fachlayer-Baum hat seine eigene Steuerung)
document.querySelector('.layer-tree').addEventListener('click', e => {
  const t = e.target.closest('.tree-toggle');
  if (!t || t.classList.contains('fl-toggle') || t.classList.contains('fl-spacer')) return;
  const li = t.closest('.layer-node'), sub = li && li.querySelector(':scope > .layer-subtree');
  if (!sub) return;
  e.preventDefault();   // Klick liegt im Label: sonst würde der Haken umgeschaltet
  const zu = li.classList.toggle('is-zu');
  t.textContent = zu ? '+' : '−';
});
document.querySelectorAll('[data-karte-mass]').forEach(cb => cb.addEventListener('change', () => {
  karteMassFilter[cb.dataset.karteMass] = cb.checked;
  updateMassnahmenKarte();
}));
/* ---------------------- FACHLAYER IM KARTENINHALT (Baumstruktur, Karteninhalt aus Dummydaten: dummy-fachlayer.js) ---------------------- */
// Layerbaum laut Geoportal. Kürzel: i = Info-Symbol, g = ausgegraut (nicht schaltbar; aktuell ungenutzt), offen = aufgeklappt, l = Schlüssel der Dummydaten (FACHLAYER_DUMMY).
// Standardmässig sind alle Layer aus. Ein Layer, der an mehreren Stellen im Baum vorkommt, ist sichtbar, sobald eine davon angehakt ist.
const KL = (n, o) => Object.assign({ n }, o);
const KARTE_FACHLAYER = [
  KL('EPA-Karte', { kinder: [
    KL('Stromeinfrastruktur', { i: 1, offen: 1, kinder: [KL("Elektrizitätsproduktionsanlagen 1:10'000 bis 1:300'000", { l: 'strom_prod' }), KL("Elektrizitätsproduktionsanlagen bis 1:10'000", { l: 'strom_prod_klein' })] }),
    KL('Strompotential', { i: 1, offen: 1, kinder: [KL('Biogasanlagen', { l: 'biogas' }), KL('Elektrizität aus Kehrichtverbrennungsanlagen', { l: 'kva' }), KL('Gewässer mit Wasserkraftpotential (über 5kW m)', { l: 'wasserkraft' }), KL('Windenergiegebiete, gemäss Windenergiekonzept 2020', { l: 'wind' }), KL('Freies Solarpotential auf Hausdächern über 1000 m²', { l: 'solar_dach' })] }),
    KL('Wärmeinfrastruktur', { i: 1, offen: 1, kinder: [KL('Thermische Netze: bestehende Zentralen', { l: 'zentralen' }), KL('Luft-Wasser-Wärmepumpen, geplante und bewilligte Anlagen', { l: 'lwwp' }), KL('Bestehende Erdwärmesonden', { l: 'sonden' }), KL('Bestehende thermische Solaranlagen', { l: 'therm_solar' }), KL('Thermische Netze: angeschlossene Gebäude', { l: 'therm_geb' }), KL('Thermische Netze: bestehende Leitungen (unvollständig erfasst)', { l: 'therm_leit' }), KL('Gas: angeschlossene Gebäude mit Gasheizung', { l: 'gas_geb' }), KL('Gas: bestehende Leitungen (unvollständig erfasst)', { l: 'gas_leit' })] }),
    KL('Wärmepotential', { i: 1, offen: 1, kinder: [KL('Abwärme aus Kehrichtverbrennungsanlagen', { l: 'ab_kva' }), KL('Abwärme aus Industrie, hochwertig', { l: 'ab_ind_hoch' }), KL('Abwärme aus Industrie, niederwertig', { l: 'ab_ind_nieder' }), KL('Abwärme aus Abwasserreinigungsanlagen', { l: 'ab_ara' }), KL('Abwärme aus Abwasserkanälen (breiter als 1m)', { l: 'ab_kanal' }), KL('Erdwärme aus unüberbauten Bauzonen', { l: 'erd_bauzonen' }), KL('Wärmepotential aus Flüssen', { l: 'w_fluesse' }), KL('Wärmepotential aus Seen', { l: 'w_seen' }), KL('Grundwasservorkommen mit Wärmepotential', { l: 'grundwasser' }), KL('Abwärme aus Tunneln', { l: 'ab_tunnel' })] }),
    KL('Wärmeversorgungsszenario 2050 ohne thermische Netze', { i: 1, l: 'szenario' })
  ] }),
  KL('EPA-Indikatoren', { kinder: [
    KL('Indikatoren Energierichtplan', { i: 1, offen: 1, kinder: [
      KL('Indikator 1: Wärmebedarf grösser als 400 MWh/a', { l: 'ind1' }),
      KL('Indikator 2: Grössere Abwärmequellen', { offen: 1, kinder: [KL('Abwärme aus Kehrichtverbrennungsanlagen', { l: 'ab_kva' }), KL('Abwärme aus Industrie, hochwertig', { l: 'ab_ind_hoch' }), KL('Abwärme aus Industrie, niederwertig', { l: 'ab_ind_nieder' }), KL('Abwärme aus Abwasserreinigungsanlagen', { l: 'ab_ara' })] }),
      KL('Indikator 3: Bedeutendes Vorkommen ortsgebundener Umweltwärme', { offen: 1, kinder: [KL('Wärmepotential aus Seen', { l: 'w_seen' }), KL('Grundwasservorkommen mit Wärmepotential', { l: 'grundwasser' })] }),
      KL('Indikator 4: Bestehende Netzinfrastrukturen (Gas & Fernwärme)', { offen: 1, kinder: [KL('Thermische Netze: bestehende Zentralen', { l: 'zentralen' }), KL('Thermische Netze: angeschlossene Gebäude', { l: 'therm_geb' }), KL('Thermische Netze: bestehende Leitungen (unvollständig erfasst)', { l: 'therm_leit' }), KL('Gas: angeschlossene Gebäude mit Gasheizung', { l: 'gas_geb' }), KL('Gas: bestehende Leitungen (unvollständig erfasst)', { l: 'gas_leit' })] }),
      KL('Indikator 5: Grosse Siedlungsentwicklungsgebiete (aus Richtplanung 2015, Teilrevision)', { offen: 1, kinder: [KL('Entwicklungsschwerpunkt für Arbeitsnutzung, Reservezone', { l: 'ind5_reserve' }), KL('Entwicklungsschwerpunkt für Arbeitsnutzung, Bauzone', { l: 'ind5_bauzone' })] })
    ] }),
    KL('Indikatoren für Gebiete mit Koordinationsbedarf', { i: 1, offen: 1, kinder: [KL('LWWP-Lärmrisikogebiete', { l: 'lwwp_gebiete' }), KL('LWWP-Lärmrisikoparzellen', { l: 'lwwp_parzellen' })] })
  ] }),
  KL('Gültige räumliche Energieplanungen', { i: 1, kinder: [
    KL('Planungsstand', { i: 1, offen: 1, kinder: [KL('Planungsstand', { l: 'ps_stand' }), KL('Planungsebene regional', { l: 'ps_regional' }), KL('Planungsebene kommunal', { l: 'ps_kommunal' })] }),
    KL('Massnahmengebiete', { i: 1, offen: 1, kinder: [KL('Massnahmengebiete thermisches Netz', { l: 'mg_netz' }), KL('Massnahmengebiete individuelle Wärmeversorgung', { l: 'mg_individuell' })] }),
    KL('Gebiete mit Koordinationsbedarf', { i: 1, l: 'koordination' }),
    KL('Gasnetz', { i: 1, l: 'gasnetz' }),
    KL('Thermisches Netz', { l: 'thermisches_netz' })
  ] })
];
function karteFachlayerHtml(knoten) {
  return knoten.map(k => {
    const hat = Array.isArray(k.kinder), offen = !!k.offen;
    const info = k.i ? '<span class="fl-info" title="Informationen zum Layer (im Prototyp ohne Inhalt)" aria-label="Informationen zum Layer">i</span>' : '';
    const sub = hat ? '<ul class="layer-subtree">' + karteFachlayerHtml(k.kinder) + '</ul>' : '';
    return '<li class="layer-node fl-node' + (hat && !offen ? ' is-zu' : '') + (k.g ? ' is-grau' : '') + '"><div class="layer-row fl-row">' +
      (hat ? '<button type="button" class="tree-toggle fl-toggle" aria-label="Auf- oder zuklappen">' + (offen ? '−' : '+') + '</button>' : '<span class="tree-toggle fl-spacer" aria-hidden="true"></span>') +
      '<label class="fl-label"><input type="checkbox" data-fl-knoten' + (k.l ? ' data-fl-layer="' + k.l + '"' : '') + (k.g ? ' disabled' : '') + '><span>' + escapeHtml(k.n) + '</span></label>' + info + '</div>' + sub + '</li>';
  }).join('');
}
// Fachlayer auf der Karte: Ebenen werden beim ersten Einschalten aus den Dummydaten erzeugt (Canvas, Punkte/Linien/Flächen) und danach ein-/ausgeblendet.
const karteFachlayerEbenen = {};
let karteFachlayerRenderer = null;
// Gültige räumliche Energieplanungen: aus den echten Planungen des Prototyps (Gemeinden mit kommunaler bzw. regionaler Energieplanung)
function karteFachlayerPlanungen(key, opt) {
  const kom = new Set(), reg = new Set();
  planungen.filter(planungDarfSehen).forEach(p => String(p.gemeinde).split(',').forEach(g => (p.typ === TYP_REGIONAL ? reg : kom).add(g.trim())));
  const namen = key === 'ps_regional' ? reg : key === 'ps_kommunal' ? kom : new Set([...kom, ...reg]);
  const stil = { ps_kommunal: { color: '#6aa51a', weight: 1, fillColor: '#b4ef4a', fillOpacity: 0.75 }, ps_regional: { color: '#222', weight: 2, fillColor: '#f6efa5', fillOpacity: 0.8 }, ps_stand: { color: '#1d7a3a', weight: 3, fillColor: '#9bd5a5', fillOpacity: 0.4 } }[key];
  return L.geoJSON(GEMEINDEGRENZEN_LUZERN, { filter: f => namen.has(f.properties.name), renderer: opt.renderer, pane: opt.pane, interactive: false, style: () => stil });
}
// Fachlayer sind kantonale Grundlagen und für alle sichtbar. Ausnahme (schon vorher so): «Planungsstand / Planungsebene»
// werden aus den sichtbaren Energieplanungen abgeleitet und deshalb bei einem Benutzerwechsel neu aufgebaut.
const FACHLAYER_BERECHTIGT = ['ps_stand', 'ps_regional', 'ps_kommunal'];
// Nach einem Benutzerwechsel: berechtigungsabhängige Fachlayer verwerfen und (falls eingeschaltet) neu aufbauen
function karteFachlayerBerechtigungNeu() {
  FACHLAYER_BERECHTIGT.forEach(key => {
    const e = karteFachlayerEbenen[key];
    if (!e) return;
    if (map.hasLayer(e)) e.remove();
    delete karteFachlayerEbenen[key];
    karteFachlayerAnwenden(key);
  });
}
function karteFachlayerAnwenden(key) {
  const planung = key.indexOf('ps_') === 0;
  if (typeof GEMEINDEGRENZEN_LUZERN === 'undefined' || !(planung || (typeof erzeugeFachlayer === 'function' && FACHLAYER_DUMMY[key]))) return;
  if (!karteFachlayerRenderer) {
    map.createPane('fachlayerPane').style.zIndex = 445;   // über den Beschriftungen (440), unter den Massnahmen (450)
    map.getPane('fachlayerPane').classList.add('fachlayer-pane');
    karteFachlayerRenderer = L.canvas({ pane: 'fachlayerPane', padding: 0.3 });
  }
  const an = !!document.querySelector('[data-fl-layer="' + key + '"]:checked');
  if (an && !karteFachlayerEbenen[key]) karteFachlayerEbenen[key] = (planung ? karteFachlayerPlanungen : erzeugeFachlayer)(key, { renderer: karteFachlayerRenderer, pane: 'fachlayerPane' });
  const ebene = karteFachlayerEbenen[key];
  if (!ebene) return;
  if (an && !map.hasLayer(ebene)) ebene.addTo(map); else if (!an && map.hasLayer(ebene)) ebene.remove();
}
(function initKarteFachlayer() {
  const anker = document.querySelector('[data-karte-luftbild]');
  const luftbildLi = anker && anker.closest('li');
  if (!luftbildLi) return;
  luftbildLi.insertAdjacentHTML('beforebegin', '<li class="fl-wurzel"><ul class="layer-tree fl-tree">' + karteFachlayerHtml(KARTE_FACHLAYER) + '</ul></li>');
  const baum = luftbildLi.parentElement.querySelector('.fl-tree');
  // Zustand der Ober-Layer aus den Unter-Layern ableiten: alle an = angehakt, einige = teilweise. Ausgegraute (nicht verfügbare) Layer zählen nicht mit.
  const ableiten = li => {
    const kinder = [...li.querySelectorAll(':scope > .layer-subtree [data-fl-knoten]:not(:disabled)')], pc = li.querySelector(':scope > .fl-row [data-fl-knoten]');
    if (!kinder.length) return;
    const an = kinder.filter(c => c.checked).length;
    pc.checked = an === kinder.length; pc.indeterminate = an > 0 && an < kinder.length;
  };
  baum.addEventListener('click', e => {
    const t = e.target.closest('.fl-toggle'); if (!t) return;
    const li = t.closest('.fl-node'), zu = li.classList.toggle('is-zu');
    t.textContent = zu ? '+' : '−';
  });
  // Ober-Layer schaltet alle verfügbaren Unter-Layer; danach werden die betroffenen Karten-Ebenen ein- bzw. ausgeblendet.
  baum.addEventListener('change', e => {
    const cb = e.target.closest('[data-fl-knoten]'); if (!cb) return;
    const li = cb.closest('.fl-node');
    li.querySelectorAll('[data-fl-knoten]:not(:disabled)').forEach(c => { c.checked = cb.checked; c.indeterminate = false; });
    for (let p = li.parentElement.closest('.fl-node'); p; p = p.parentElement.closest('.fl-node')) ableiten(p);
    const keys = new Set([...li.querySelectorAll('[data-fl-layer]')].map(c => c.dataset.flLayer));
    keys.forEach(karteFachlayerAnwenden);
  });
})();
// Layer «Gebäude» (eigener Eintrag, standardmässig an, leicht transparent): echte Grundrisse im ganzen Kanton, ab Zoom 14
let karteGebaeudeEbene = null;
function karteGebaeudeAnwenden() {
  if (typeof erzeugeGebaeudeLayer !== 'function') return;
  const cb = document.querySelector('[data-karte-gebaeude]'); if (!cb) return;
  if (!karteGebaeudeEbene) {
    map.createPane('gebaeudePane').style.zIndex = 436;   // über Flächen und Wasser, unter Beschriftungen (440), Fachlayern (445) und Massnahmen (450)
    map.getPane('gebaeudePane').classList.add('fachlayer-pane');
    karteGebaeudeEbene = erzeugeGebaeudeLayer({ renderer: L.canvas({ pane: 'gebaeudePane', padding: 0.3 }), pane: 'gebaeudePane', deckkraft: 0.6 });
  }
  if (cb.checked && !map.hasLayer(karteGebaeudeEbene)) karteGebaeudeEbene.addTo(map); else if (!cb.checked && map.hasLayer(karteGebaeudeEbene)) karteGebaeudeEbene.remove();
}
document.querySelectorAll('[data-karte-gebaeude]').forEach(cb => cb.addEventListener('change', karteGebaeudeAnwenden));
// Layer «Gewässer» (eigener Eintrag, standardmässig aus): Seen und Fliessgewässer, unter den Gebäuden
let karteGewaesserEbene = null;
function karteGewaesserAnwenden() {
  if (typeof erzeugeGewaesserLayer !== 'function') return;
  const cb = document.querySelector('[data-karte-gewaesser]'); if (!cb) return;
  if (cb.checked && !karteGewaesserEbene) {
    map.createPane('gewaesserPane').style.zIndex = 434;
    map.getPane('gewaesserPane').classList.add('fachlayer-pane');
    karteGewaesserEbene = erzeugeGewaesserLayer({ renderer: L.canvas({ pane: 'gewaesserPane', padding: 0.3 }), pane: 'gewaesserPane' });
  }
  if (!karteGewaesserEbene) return;
  if (cb.checked && !map.hasLayer(karteGewaesserEbene)) karteGewaesserEbene.addTo(map); else if (!cb.checked && map.hasLayer(karteGewaesserEbene)) karteGewaesserEbene.remove();
}
document.querySelectorAll('[data-karte-gewaesser]').forEach(cb => cb.addEventListener('change', karteGewaesserAnwenden));
karteGebaeudeAnwenden();
document.querySelectorAll('[data-karte-luftbild]').forEach(cb => cb.addEventListener('change', () => {
  karteLuftbild.an = cb.checked;
  karteLuftbildAnwenden();
}));
document.querySelectorAll('[data-karte-deckkraft]').forEach(r => r.addEventListener('input', () => {
  karteLuftbild.deckkraft = Number(r.value) / 100;
  const out = r.closest('.layer-slider').querySelector('output'); if (out) out.textContent = r.value + ' %';
  if (karteLuftbild.an) updateGemeindeKarte();
}));
document.querySelectorAll('[data-karte-filter]').forEach(cb => cb.addEventListener('change', () => {
  karteFilter[cb.dataset.karteFilter] = cb.checked;
  updateGemeindeKarte();
}));

/* ---------------------- URL-ZUSTAND (Reload / Browser-Zurück behalten die aktuelle Ansicht) ---------------------- */
// Der Ansichts-Zustand steckt im URL-Hash, z.B. #tab=planungen&view=detail&planung=EP-844&ptab=epa&mass=M-3
// ---- Kartenzustand in der URL: Ausschnitt und Zoomstufe (map=lat,lng,zoom), Karteninhalt offen (ki), Luftbild (lb) und Deckkraft (op),
// Filter (kom/reg/mp/ml/mf = 0 wenn aus), eingeschaltete Fachlayer (fl = Positionen der angehakten Layer im Baum). Beim Laden der Seite wird er wiederhergestellt.
const KARTE_URL_FILTER = [['kom', '[data-karte-filter="kommunal"]'], ['reg', '[data-karte-filter="regional"]'], ['mp', '[data-karte-mass="punkt"]'], ['ml', '[data-karte-mass="linie"]'], ['mf', '[data-karte-mass="flaeche"]']];
function karteHashParams(q) {
  if (typeof map === 'undefined') return;
  // Solange die gespeicherte Ansicht noch nicht angewendet ist (Karte ohne Grösse), bleibt sie in der URL stehen
  const c = map.getCenter(), w = karteAnsichtWartet;
  q.set('map', w ? w[0].toFixed(5) + ',' + w[1].toFixed(5) + ',' + w[2].toFixed(2) : c.lat.toFixed(5) + ',' + c.lng.toFixed(5) + ',' + map.getZoom().toFixed(2));
  const sb = document.querySelector('.map-sidebar');
  if (sb && !sb.classList.contains('minimized')) q.set('ki', '1');
  if (!karteLuftbild.an) q.set('lb', '0');
  const gbx = document.querySelector('[data-karte-gebaeude]'); if (gbx && !gbx.checked) q.set('gb', '0');
  const gwx = document.querySelector('[data-karte-gewaesser]'); if (gwx && gwx.checked) q.set('gw', '1');
  if (Math.abs(karteLuftbild.deckkraft - 0.7) > 0.001) q.set('op', String(Math.round(karteLuftbild.deckkraft * 100)));
  KARTE_URL_FILTER.forEach(([k, sel]) => { const cb = document.querySelector(sel); if (cb && !cb.checked) q.set(k, '0'); });
  const an = [];
  document.querySelectorAll('[data-fl-layer]').forEach((cb, i) => { if (cb.checked) an.push(i); });
  if (an.length) q.set('fl', an.join('.'));
}
function karteWiederherstellen(q) {
  if (typeof map === 'undefined') return;
  const sb = document.querySelector('.map-sidebar');
  if (sb && (q.get('ki') === '1') === sb.classList.contains('minimized')) toggleKarteninhalt();
  const setze = (cb, an, ev) => { if (cb && cb.checked !== an) { cb.checked = an; cb.dispatchEvent(new Event(ev || 'change', { bubbles: true })); } };
  setze(document.querySelector('[data-karte-luftbild]'), q.get('lb') !== '0');
  setze(document.querySelector('[data-karte-gebaeude]'), q.get('gb') !== '0');
  setze(document.querySelector('[data-karte-gewaesser]'), q.get('gw') === '1');
  const op = Number(q.get('op'));
  const sl = document.querySelector('[data-karte-deckkraft]');
  if (sl) { sl.value = op >= 20 && op <= 100 ? op : 70; sl.dispatchEvent(new Event('input', { bubbles: true })); }
  KARTE_URL_FILTER.forEach(([k, sel]) => setze(document.querySelector(sel), q.get(k) !== '0'));
  const fl = new Set((q.get('fl') || '').split('.').filter(Boolean).map(Number));
  document.querySelectorAll('[data-fl-layer]').forEach((cb, i) => setze(cb, fl.has(i)));
  const m = (q.get('map') || '').split(',').map(Number);
  if (m.length === 3 && m.every(Number.isFinite)) { karteAnsichtWartet = m; karteStartzoomUnterdruecken = true; karteAnsichtAnwenden(); }
}
// Gespeicherte Ansicht (aus der URL) setzen. Hat die Karte beim Laden noch keine Grösse, wird das beim ersten 'resize' nachgeholt.
var karteAnsichtWartet = null, karteStartzoomUnterdruecken = false;   // var: wird schon beim Aufbau der Karte gelesen (vor dieser Zeile)
function karteAnsichtAnwenden() {
  if (!karteAnsichtWartet || map.getSize().x === 0 || map.getSize().y === 0) return;
  const m = karteAnsichtWartet; karteAnsichtWartet = null;
  map.setView([m[0], m[1]], Math.max(map.getMinZoom(), m[2]), { animate: false });
}
function stateToHash() {
  const q = new URLSearchParams();
  q.set('tab', state.tab);
  if (state.tab === 'planungen' && state.view === 'detail' && state.planungId) {
    q.set('view', 'detail');
    q.set('planung', state.planungId);
    q.set('ptab', state.planungTab);
    if (state.planungTab === 'massnahmen' && state.massnahmeId && state.mdMode !== 'new') q.set('mass', state.massnahmeId);
  }
  if (state.tab === 'kontakte' && state.view === 'contactForm') {
    q.set('view', 'contact');
    if (state.contactIndex != null) q.set('contact', state.contactIndex);
  }
  // Sortierung der Übersicht (nur wenn sie vom Standard «Gemeinde aufsteigend» abweicht)
  if (state.tab === 'planungen' && state.view === 'list' && (state.list.sortField !== 'gemeinde' || state.list.sortDir !== 'asc')) q.set('sort', state.list.sortField + '.' + state.list.sortDir);
  if (state.tab === 'reporting' && state.reportView) q.set('report', state.reportView);
  if (state.layoutMode !== 'split') q.set('layout', state.layoutMode);
  if (state.personaId !== 'admin') q.set('user', state.personaId);
  if (panelBreiteGesetzt && state.layoutMode === 'split') q.set('pw', (panelWidth / window.innerWidth * 100).toFixed(1));
  karteHashParams(q);
  return '#' + q.toString();
}
function applyHashToState(hash) {
  const q = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  const tab = q.get('tab');
  state.tab = ['planungen', 'kontakte', 'reporting', 'zugriff'].includes(tab) ? tab : 'planungen';
  state.view = 'list';
  const so = String(q.get('sort') || '').split('.');
  if (['gemeinde', 'id', 'typ', 'status', 'termin'].includes(so[0]) && ['asc', 'desc'].includes(so[1])) { state.list.sortField = so[0]; state.list.sortDir = so[1]; }
  else { state.list.sortField = 'gemeinde'; state.list.sortDir = 'asc'; }
  state.planungId = null; state.massnahmeId = null; state.mdMode = null; state.contactIndex = null; state.reportView = null;
  state.planungDetailsMode = 'view'; state.planungKontrolleMode = 'view'; state.planungPendingStatus = null; state.nfKontoHinweis = false;
  const pe = q.get('user') ? rollenPersonas().find(x => x.id === q.get('user')) : null;
  state.personaId = pe ? pe.id : 'admin'; state.role = pe ? pe.role : 'Admin'; state.benutzer = pe ? pe.key : null;
  const pw = Number(q.get('pw'));
  if (q.get('pw') && pw >= 10 && pw <= 80) { panelWidth = Math.min(Math.max(420, Math.round(window.innerWidth * 0.8)), Math.max(420, Math.round(pw / 100 * window.innerWidth))); panelBreiteGesetzt = true; }
  if (['map', 'split', 'data'].includes(q.get('layout'))) state.layoutMode = q.get('layout'); else state.layoutMode = 'split';

  if (state.tab === 'planungen' && q.get('view') === 'detail') {
    const p = findPlanung(q.get('planung'));
    if (p) {
      state.view = 'detail';
      state.planungId = p.id;
      const ptab = q.get('ptab');
      state.planungTab = ['grunddaten', 'epa', 'massnahmen', 'konto', 'nachfuehrung', 'kontrolle'].includes(ptab) ? ptab : 'grunddaten';
      const m = q.get('mass') && findMassnahme(p, q.get('mass'));
      if (m && state.planungTab === 'massnahmen') { state.massnahmeId = m.id; state.mdMode = 'view'; }
    }
  } else if (state.tab === 'kontakte' && q.get('view') === 'contact') {
    const idx = q.get('contact');
    if (idx === null) { state.view = 'contactForm'; }
    else if (contacts[Number(idx)]) { state.view = 'contactForm'; state.contactIndex = Number(idx); }
  } else if (state.tab === 'reporting' && q.get('report')) {
    state.reportView = q.get('report');
  }
}
function syncUiToState() {
  setActiveTabButton(state.tab);
  updateAvatar();
  document.querySelectorAll('#view-toggle [data-view-mode]').forEach(b => b.classList.toggle('active', b.dataset.viewMode === state.layoutMode));
  $appBody.className = `app-body mode-${state.layoutMode}`;
  $sidePanel.style.width = state.layoutMode === 'split' ? `${panelWidth}px` : '';
  setTimeout(() => map.invalidateSize(), 0);
}
let urlReady = false;   // erst nach dem Laden aller Daten (initApp) in die URL schreiben
function pushUrlState() {
  if (!urlReady) return;   // auch bei noch nicht angewendeter Kartenansicht (z. B. Datenansicht ohne Karte): karteHashParams behält sie in der URL
  const h = stateToHash();
  if (h !== location.hash) history.pushState(null, '', h);
}
window.addEventListener('popstate', () => { applyHashToState(location.hash); syncUiToState(); render(); karteFachlayerBerechtigungNeu(); });
// Jede Änderung des Datenpanels (Navigation, Tab-Wechsel, Auswahl) und der Layout-Umschalter aktualisiert die URL.
new MutationObserver(pushUrlState).observe($panel, { childList: true });
document.querySelectorAll('#view-toggle [data-view-mode]').forEach(b => b.addEventListener('click', () => setTimeout(pushUrlState, 0)));

/* ---------------------- INIT ---------------------- */
// Wird von index.html aufgerufen, nachdem alle Daten-Skripte (Kontakte, Planungen, Masterplan) geladen sind.
function initApp() {
  planungen.forEach(initGeaendert);
  applyHashToState(location.hash);
  syncUiToState();
  render();
  karteWiederherstellen(new URLSearchParams(String(location.hash || '').replace(/^#/, '')));
  history.replaceState(null, '', stateToHash());
  urlReady = true;
  // Kartenänderungen (Verschieben, Zoom, Layer, Filter, Karteninhalt) ersetzen den aktuellen URL-Eintrag, ohne den Browserverlauf zu füllen
  const kartenUrl = () => { if (urlReady) history.replaceState(null, '', stateToHash()); };
  map.on('resize', () => { karteAnsichtAnwenden(); kartenUrl(); });
  map.on('moveend', kartenUrl);
  const sbEl = document.querySelector('.map-sidebar');
  if (sbEl) ['change', 'input', 'click'].forEach(ev => sbEl.addEventListener(ev, () => setTimeout(kartenUrl, 0)));
}
