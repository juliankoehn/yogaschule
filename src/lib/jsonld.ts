import { kontakt, orte, presse, schule } from '../data/schule';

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
    knowsAbout: ['Hatha-Yoga', 'Yoga für Senioren', 'Atemtherapie', 'Gesundheitspädagogik', 'Fußreflexzonenmassage'],
    worksFor: { '@id': ID.studio }, url: `${SITE}/ueber-mich/`,
  };
}

export function yogaStudioLd(bildUrl: string) {
  const eckernfoerde = orte.filter((o) => o.stadt === 'Eckernförde');
  return {
    '@type': ['YogaStudio', 'LocalBusiness'], '@id': ID.studio,
    name: schule.name, alternateName: 'Yoga in Kappeln/Rabel & Eckernförde',
    description: 'Sanftes, individuelles Yoga in kleinen Gruppen in Rabel bei Kappeln, Eckernförde und online – mit Diplom-Gesundheitspädagogin Monika Dia-Schübel.',
    url: `${SITE}/`, telephone: kontakt.telefon, email: kontakt.email, image: bildUrl,
    priceRange: '20–60 €', currenciesAccepted: 'EUR',
    address: adresse(kontakt.strasse, kontakt.plz, kontakt.ort),
    areaServed: ['Kappeln', 'Rabel', 'Angeln', 'Eckernförde'].map((name) => ({ '@type': 'City', name })),
    founder: { '@id': ID.person }, employee: { '@id': ID.person },
    department: eckernfoerde.map((o) => ({
      '@type': 'YogaStudio', name: `${schule.name} – ${o.name}`, telephone: kontakt.telefon,
      address: adresse(o.strasse!, o.plz!, o.ort!), url: `${SITE}/yoga-eckernfoerde/`,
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

export function breadcrumbLd(krumen: Krume[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Startseite', path: '/' }, ...krumen].map((k, i) => ({
      '@type': 'ListItem', position: i + 1, name: k.name, item: SITE + k.path,
    })),
  };
}
