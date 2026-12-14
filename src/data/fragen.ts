// Questions and answers for the location pages. Answers are plain text: the same string
// is shown on the page and written into the FAQPage structured data.
import { kontakt, kurseAn, ortVon, preise, tageAdverb, type Kurs } from './schule';

export type Frage = { frage: string; antwort: string };

const preis = (name: string) => preise.find((p) => p.bezeichnung.startsWith(name))?.betrag;
const ort = (id: Parameters<typeof ortVon>[0]) => ortVon(id)!;
const zeit = (k: Kurs) => `${k.tag}s von ${k.von} bis ${k.bis} Uhr`;
const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const kosten: Frage = {
  frage: 'Was kostet Yoga bei dir?',
  antwort: `Die erste Stunde ist eine kostenlose Probestunde. Danach kostet die fortlaufende Wochengruppe ${preis('Monatsbeitrag')} im Monat, eine einzelne Stunde in der Gruppe ${preis('Einzelstunde')}.`,
};
const anmeldung: Frage = {
  frage: 'Wie melde ich mich an?',
  antwort: `Ruf mich vorher kurz an unter ${kontakt.telefonAnzeige} oder schreib mir an ${kontakt.email}. In einem kurzen Vorgespräch klären wir, was dir guttut und welche Gruppe passt.`,
};
const vorkenntnisse: Frage = {
  frage: 'Brauche ich Vorkenntnisse?',
  antwort: 'Nein. Ich arbeite in kleinen Gruppen und gehe auf jeden Menschen einzeln ein. Es gibt keinen Leistungsdruck – jeder wird dort abgeholt, wo er gerade steht.',
};
const krank: Frage = {
  frage: 'Was ist, wenn ich einmal nicht kommen kann?',
  antwort: 'Ruf mich einfach an. Wenn du nicht persönlich kommen kannst, machst du von zu Hause aus in einer der Online-Gruppen über Zoom mit.',
};
const erkrankungen: Frage = {
  frage: 'Kann ich mitmachen, wenn ich Beschwerden oder Erkrankungen habe?',
  antwort: 'Sprich bestehende Erkrankungen bitte vorher mit mir ab, bei Unsicherheit auch mit deiner Ärztin oder deinem Arzt. Die Übungen passe ich an – jede und jeder achtet dabei auf die eigenen Grenzen.',
};

const mitbringen = (id: Parameters<typeof ortVon>[0]): Frage => ({ frage: 'Was muss ich mitbringen?', antwort: ort(id).mitbringen! });

export function fragenEckernfoerde(): Frage[] {
  const t = ort('eckernfoerde-tanzschule');
  const i = ort('eckernfoerde-impulse');
  return [
    {
      frage: 'Wo finden die Kurse in Eckernförde statt?',
      antwort: `${tageAdverb(kurseAn('eckernfoerde-tanzschule'))} in der ${t.name}, ${t.strasse}, ${t.plz} ${t.ort}. ${t.hinweis} ${tageAdverb(kurseAn('eckernfoerde-impulse')).replace(/^./, (c) => c.toUpperCase())} im ${i.name}, ${i.strasse}, ${i.plz} ${i.ort}.`.replace(/^./, (c) => c.toUpperCase()),
    },
    mitbringen('eckernfoerde-tanzschule'),
    vorkenntnisse,
    kosten,
    anmeldung,
    krank,
  ];
}

export function fragenKappeln(): Frage[] {
  const r = ort('rabel');
  const online = kurseAn('rabel').filter((k) => k.online);
  return [
    { frage: 'Wo genau ist der Yogaraum?', antwort: `Im ${r.name}, ${r.strasse}, ${r.plz} ${r.ort}. ${r.hinweis}` },
    mitbringen('rabel'),
    {
      frage: 'Kann ich auch online mitmachen?',
      antwort: `Ja. ${gross(tageAdverb(online))} kannst du die Gruppen in Rabel auch von zu Hause aus über Zoom mitmachen, zum Beispiel wenn du nicht persönlich kommen kannst oder der Weg zu weit ist. Beim Einrichten helfe ich dir gern.`,
    },
    vorkenntnisse,
    kosten,
    anmeldung,
  ];
}

export function fragenSenioren(gruppen: Kurs[], abend?: Kurs): Frage[] {
  const t = ort(gruppen[0].ortId);
  return [
    {
      frage: 'Bin ich zu alt oder zu unbeweglich für Yoga?',
      antwort: 'Nein. In meinen Gruppen üben auch Menschen über 80 mit. Es spielt keine Rolle, ob du ein paar Pfunde mehr hast oder dich unbeweglich fühlst – wir üben liegend, sitzend oder stehend, so wie es für dich passt.',
    },
    {
      frage: 'Wann und wo treffen sich die Seniorengruppen?',
      antwort: `${gross(gruppen.map(zeit).join(' und ').toLowerCase().replace(/ uhr/g, ' Uhr'))} in der ${t.name}, ${t.strasse}, ${t.plz} ${t.ort}. ${t.hinweis}`
        + (abend ? ` In Rabel gibt es ${abend.tag.toLowerCase()}s abends außerdem „${abend.titel}“, eine ruhige Abendgruppe.` : ''),
    },
    mitbringen(gruppen[0].ortId!),
    erkrankungen,
    kosten,
    anmeldung,
  ];
}
