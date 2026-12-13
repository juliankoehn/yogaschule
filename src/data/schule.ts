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
