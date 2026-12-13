# Relaunch yoga-kappeln-eckernfoerde.de — Design

## Intent

Monika Dia-Schübel (Yogaschule „Kraft aus der Stille“, Rabel bei Kappeln,
Kurse in Eckernförde und online) bekommt eine neue, bunte, statische Website.
Zweck: Menschen aus der Region finden sie über „Yoga Kappeln“ / „Yoga
Eckernförde“ und rufen an bzw. vereinbaren die kostenlose Probestunde.

## Goals

- Rankings halten und verbessern, Schwerpunkt Local SEO (Kappeln/Rabel,
  Eckernförde, online).
- Barrierefreiheit nach WCAG 2.2 AA — Zielgruppe umfasst ältere Menschen und
  Menschen mit Behinderung (große Schrift, hohe Kontraste, Tastatur, Screenreader,
  reduzierte Bewegung, große Klickflächen).
- Bunt und warm, aus dem Yogaraum abgeleitet; persönlich statt Stock-Wellness.
- Statisch, schnell (Lighthouse ≥ 95 in allen Kategorien), keine Cookies,
  kein Cookie-Banner nötig.

## Non-goals

- Kein Online-Buchungssystem, keine Zahlungen, kein Kontaktformular mit Backend
  (Kontakt bleibt Telefon + E-Mail).
- Kein Blog.

## Anti-goals

- Verlust bestehender URLs ohne Weiterleitung.
- Externe Ressourcen, die ohne Einwilligung Daten übertragen (Google Fonts,
  Maps-Embed beim Laden).
- Kleine graue Schrift, reine Icon-Buttons, Animationen ohne
  `prefers-reduced-motion`.

## Constraints

- Alle Pfade aus der bisherigen `page-sitemap.xml` bleiben erreichbar
  (gleiche URL mit Trailing Slash) oder werden per 301 weitergeleitet.
- Inhalte (Texte, Fotos) kommen von der bestehenden Seite; Widersprüche
  (30/35 Jahre, Freitag-Uhrzeit) und abgelaufene Seminartermine werden
  markiert, nicht erfunden.
- Pflege: Termine und Preise liegen in einer Datendatei; Änderungen macht
  Julian (kein CMS in v1).

## Approaches

1. **Astro (gewählt)** — Markdown/YAML-Inhalte, Komponenten, Bild-Optimierung
   (AVIF/WebP, responsive), Sitemap-Integration, null JS per Default.
2. Handgeschriebenes HTML/CSS — minimal, aber Duplikation über 13+ Seiten,
   keine Bildpipeline.
3. Eleventy — vergleichbar, aber schwächere Bildpipeline/Komponenten.

Astro gewählt: beste Kombination aus statischem Output, Bildoptimierung und
Wartbarkeit.

## Design (vereinbart)

- **Stack:** Astro, pnpm, selbst gehostete Fonts, plain CSS mit Custom
  Properties. Hosting Cloudflare Pages oder Netlify (`_redirects`).
- **Palette:** aus dem Yogaraum — Terrakotta, Safran, Rosé, Petrol auf warmem
  Creme; alle Textkombinationen ≥ 4.5:1.
- **Startseite:** H1 „Yoga in Kappeln/Rabel & Eckernförde“, nächste
  Kurszeiten, kostenlose Probestunde, großer Anruf-Button.
- **Ortsseiten:** neu `/yoga-kappeln/` und `/yoga-eckernfoerde/` mit Adresse,
  Kurszeiten, Anfahrt, Karte per Klick (Zwei-Klick, OpenStreetMap-Link).
- **Bestehende Seiten** unter bisherigen URLs, inkl. `/sample-page/yoga-und-praevention/`.
- **SEO:** `YogaStudio`/`LocalBusiness`-JSON-LD (Rabel als Hauptsitz,
  Eckernförde-Standorte), `Person`, `BreadcrumbList`; Title/Description je
  Seite; echte H1; Alt-Texte; `sitemap.xml`, `robots.txt`, Canonicals, OG-Tags.
- **Illustrationen:** Hairline-Linienfiguren (Yoga-Haltungen) als Akzente.
- **Abschluss-Check:** Vercel Web Design Guidelines + axe/Lighthouse.

## Left to the builder

Typografie-Wahl, exakte Farbwerte, Seitenlayout im Detail, Texte der neuen
Ortsseiten (aus vorhandenem Inhalt zusammengestellt).
