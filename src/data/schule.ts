export const schule = {
  name: 'Yogaschule „Kraft aus der Stille“',
  kurzname: 'Kraft aus der Stille',
  lehrerin: 'Monika Dia-Schübel',
  seitJahren: 35,
};

export const kontakt = {
  telefon: '+49 4642 965668',
  telefonAnzeige: '04642 965 668',
  telefonHref: 'tel:+494642965668',
  email: 'schuebel.monika@gmail.com',
  strasse: 'Dorfstraße 4',
  plz: '24376',
  ort: 'Rabel',
};

export type NavEintrag = { href: string; text: string };

export const hauptnavigation: NavEintrag[] = [
  { href: '/termine-und-preise/', text: 'Termine & Preise' },
  { href: '/yoga-kappeln/', text: 'Kappeln/Rabel' },
  { href: '/yoga-eckernfoerde/', text: 'Eckernförde' },
  { href: '/webinare-ueber-zoom-online/', text: 'Online' },
  { href: '/mein-unterricht/', text: 'Unterricht' },
  { href: '/ueber-mich/', text: 'Über mich' },
];

export const weitereSeiten: NavEintrag[] = [
  { href: '/ueber-yoga/', text: 'Über Yoga' },
  { href: '/ueber-yoga/yoga-im-aelterwerden/', text: 'Yoga im Älterwerden' },
  { href: '/sample-page/yoga-und-praevention/', text: 'Yoga und Prävention' },
  { href: '/ueber-fussreflexzonen/', text: 'Fußreflexzonen' },
  { href: '/webinare-ueber-zoom-online/online-yoga-auf-dem-stuhl-fuer-menschen-mit-handicap/', text: 'Yoga auf dem Stuhl (online)' },
];

export type OrtId = 'rabel' | 'eckernfoerde-impulse' | 'eckernfoerde-tanzschule' | 'online';

export type Ort = {
  id: OrtId;
  name: string;
  stadt: 'Rabel' | 'Eckernförde' | 'Online';
  strasse?: string;
  plz?: string;
  ort?: string;
  hinweis?: string;
};

export const orte: Ort[] = [
  { id: 'rabel', name: 'Yogaraum in Rabel', stadt: 'Rabel', strasse: 'Dorfstraße 4', plz: '24376', ort: 'Rabel',
    hinweis: '3 km hinter Kappeln, die Bushaltestelle ist zu Fuß erreichbar.' },
  { id: 'eckernfoerde-impulse', name: 'Seminarhaus ImPulse', stadt: 'Eckernförde', strasse: 'Gasstraße 5', plz: '24340', ort: 'Eckernförde' },
  { id: 'eckernfoerde-tanzschule', name: 'Tanzschule Michele Böhmer', stadt: 'Eckernförde',
    strasse: 'Marienthaler Straße 7', plz: '24340', ort: 'Eckernförde', hinweis: 'Neben Reifen Andersch, Parkplätze direkt vor dem Studio.' },
  { id: 'online', name: 'Online über Zoom', stadt: 'Online' },
];

export type Tag = 'Montag' | 'Dienstag' | 'Mittwoch' | 'Donnerstag' | 'Freitag' | 'Samstag' | 'Sonntag';
export const TAGE: Tag[] = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

export type Kurs = {
  tag: Tag;
  von: string; // HH:MM
  bis: string; // HH:MM
  ortId: OrtId | null; // null = Ort auf Anfrage
  titel?: string;
  online?: boolean; // in Präsenz und zusätzlich online möglich
};

// Termine ändern sich selten. Offene Punkte: docs/offene-fragen.md
export const kurse: Kurs[] = [
  { tag: 'Dienstag', von: '10:30', bis: '12:00', ortId: 'eckernfoerde-tanzschule', titel: 'Yoga für aktive Senior:innen' },
  { tag: 'Dienstag', von: '18:30', bis: '20:00', ortId: 'rabel', online: true },
  { tag: 'Mittwoch', von: '10:00', bis: '11:30', ortId: 'rabel', online: true },
  { tag: 'Mittwoch', von: '16:15', bis: '17:45', ortId: 'eckernfoerde-impulse' },
  { tag: 'Donnerstag', von: '12:00', bis: '13:30', ortId: 'online', titel: 'Yoga auf dem Stuhl für Menschen mit Handicap' },
  { tag: 'Donnerstag', von: '18:30', bis: '20:00', ortId: 'rabel', online: true },
  { tag: 'Freitag', von: '10:30', bis: '12:00', ortId: 'eckernfoerde-tanzschule' },
];

export const kurseNachTag = () =>
  [...kurse].sort((a, b) => TAGE.indexOf(a.tag) - TAGE.indexOf(b.tag) || a.von.localeCompare(b.von));

export const ortVon = (id: OrtId | null) => orte.find((o) => o.id === id);

export type Preis = { bezeichnung: string; betrag: string; zusatz?: string };

export const preise: Preis[] = [
  { bezeichnung: 'Probestunde', betrag: 'kostenlos', zusatz: 'Die erste Stunde ist eine kostenlose Probestunde.' },
  { bezeichnung: 'Monatsbeitrag', betrag: '60 €', zusatz: 'Fortlaufende Wochengruppe, umsatzsteuerbefreit.' },
  { bezeichnung: 'Einzelstunde in der Gruppe', betrag: '20 €' },
  { bezeichnung: 'Einzelarbeit (60 Minuten)', betrag: '60 €' },
  { bezeichnung: 'Fußreflexzonen-Wellnessmassage (60 Minuten mit Fußbad)', betrag: '60 €' },
];

export const seminare: Preis[] = [
  { bezeichnung: 'Fußreflexzonen-Einführungsseminar', betrag: '140 €', zusatz: 'Sonntag, 11–18 Uhr, in Rabel – inkl. Arbeitsmaterial, Kaffee, Tee, Keksen und Gemüsesuppe.' },
  { bezeichnung: 'Fußreflexzonen-Vertiefungsseminar', betrag: '140 €', zusatz: 'Sonntag, 11–18 Uhr, nach dem Einführungsseminar – inkl. Verpflegung und Arbeitsmaterial.' },
  { bezeichnung: 'Monatliche Vertiefung', betrag: '60 €', zusatz: 'Jeden dritten Sonntag im Monat, 11–15 Uhr, oder nach Absprache mit der Gruppe.' },
];

export type Presseartikel = { titel: string; quelle: string; datum: string; url: string; teaser: string };

export const presse: Presseartikel[] = [
  {
    titel: 'Yoga in Eckernförde: Darum sind Senioren auch noch im Alter fit',
    quelle: 'Eckernförder Zeitung / shz.de',
    datum: '2025-10-22',
    url: 'https://www.shz.de/lokales/eckernfoerde/artikel/yoga-in-eckernfoerde-darum-sind-senioren-auch-noch-im-alter-fit-49424678',
    teaser: 'Die Zeitung hat meine Seniorengruppe in Eckernförde besucht – eine 80-jährige Teilnehmerin erzählt, warum Yoga ihr im Alltag hilft.',
  },
];
