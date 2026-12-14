import { kontakt, orte, preise, presse, schule, type Kurs } from '../data/schule';

export const SITE = 'https://yoga-kappeln-eckernfoerde.de';
const ID = { studio: `${SITE}/#yogaschule`, person: `${SITE}/#monika`, website: `${SITE}/#website` };

export type Krume = { name: string; path: string };

const adresse = (strasse: string, plz: string, ort: string) => ({
  '@type': 'PostalAddress', streetAddress: strasse, postalCode: plz, addressLocality: ort,
  addressRegion: 'Schleswig-Holstein', addressCountry: 'DE',
});

export function personLd() {
  return {
    '@type': 'Person', '@id': ID.person, name: schule.lehrerin,
    jobTitle: 'Diplom-Gesundheitspädagogin und Yogalehrerin',
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'Diplom-Gesundheitspädagogin' },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'Staatlich anerkannte Altenpflegerin' },
    ],
    knowsAbout: ['Hatha-Yoga', 'Yoga nach Selvarajan Yesudian', 'Yoga für Senioren', 'Atemtherapie nach Middendorf', 'Gesundheitspädagogik', 'Fußreflexzonenmassage'],
    worksFor: { '@id': ID.studio }, url: `${SITE}/ueber-mich/`,
  };
}

export function yogaStudioLd(bildUrl: string) {
  return {
    '@type': 'SportsActivityLocation', '@id': ID.studio,
    name: schule.name, alternateName: 'Yoga in Kappeln/Rabel & Eckernförde',
    description: 'Sanftes, individuelles Yoga in kleinen Gruppen in Rabel bei Kappeln, Eckernförde und online – mit Diplom-Gesundheitspädagogin Monika Dia-Schübel.',
    url: `${SITE}/`, telephone: kontakt.telefon, email: kontakt.email, image: bildUrl,
    priceRange: '20–140 €', currenciesAccepted: 'EUR',
    address: adresse(kontakt.strasse, kontakt.plz, kontakt.ort),
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${schule.name}, ${kontakt.strasse}, ${kontakt.plz} ${kontakt.ort}`)}`,
    areaServed: [
      ...['Kappeln', 'Rabel', 'Eckernförde'].map((name) => ({ '@type': 'City', name })),
      { '@type': 'Place', name: 'Angeln' },
    ],
    founder: { '@id': ID.person }, employee: { '@id': ID.person },
    location: orte.filter((o) => o.strasse).map((o) => ({
      '@type': 'Place', name: o.name, address: adresse(o.strasse!, o.plz!, o.ort!),
    })),
    subjectOf: presse.map((a) => ({
      '@type': 'NewsArticle', headline: a.titel, datePublished: a.datum, url: a.url,
      publisher: { '@type': 'Organization', name: 'Eckernförder Zeitung (shz.de)' },
    })),
  };
}

export function websiteLd() {
  return { '@type': 'WebSite', '@id': ID.website, url: `${SITE}/`, name: schule.name, inLanguage: 'de', publisher: { '@id': ID.studio } };
}

const WOCHENTAG: Record<string, string> = {
  Montag: 'Monday', Dienstag: 'Tuesday', Mittwoch: 'Wednesday', Donnerstag: 'Thursday',
  Freitag: 'Friday', Samstag: 'Saturday', Sonntag: 'Sunday',
};

/** a weekly group class as schema.org Course with one CourseInstance per weekly slot */
export function kursLd(name: string, beschreibung: string, ks: Kurs[]) {
  const monat = preise.find((p) => p.bezeichnung === 'Monatsbeitrag');
  return {
    '@type': 'Course', name, description: beschreibung, inLanguage: 'de',
    provider: { '@id': ID.studio },
    offers: monat && {
      '@type': 'Offer', category: 'Monatsbeitrag', priceCurrency: 'EUR', price: monat.betrag.replace(/[^\d,]/g, ''),
    },
    hasCourseInstance: ks.map((k) => {
      const o = orte.find((x) => x.id === k.ortId)!;
      const nurOnline = k.ortId === 'online';
      return {
        // blended: in person, and the same group can be joined over Zoom
        '@type': 'CourseInstance', courseMode: nurOnline ? 'online' : k.online ? 'blended' : 'onsite', instructor: { '@id': ID.person },
        location: nurOnline
          ? { '@type': 'VirtualLocation', name: 'Zoom', url: `${SITE}/webinare-ueber-zoom-online/` }
          : { '@type': 'Place', name: o.name, address: adresse(o.strasse!, o.plz!, o.ort!) },
        courseSchedule: {
          '@type': 'Schedule', repeatFrequency: 'P1W', byDay: `https://schema.org/${WOCHENTAG[k.tag]}`,
          startTime: k.von, endTime: k.bis, scheduleTimezone: 'Europe/Berlin',
        },
      };
    }),
  };
}

export function faqLd(fragen: { frage: string; antwort: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: fragen.map((f) => ({ '@type': 'Question', name: f.frage, acceptedAnswer: { '@type': 'Answer', text: f.antwort } })),
  };
}

export function breadcrumbLd(krumen: Krume[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Startseite', path: '/' }, ...krumen].map((k, i) => ({
      '@type': 'ListItem', position: i + 1, name: k.name, item: SITE + k.path,
    })),
  };
}
