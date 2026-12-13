# Yogaschule „Kraft aus der Stille“ – yoga-kappeln-eckernfoerde.de

Statische Website von Monika Dia-Schübel (Yoga in Rabel bei Kappeln, Eckernförde
und online). Gebaut mit [Astro](https://astro.build), ohne Cookies und ohne
externe Ressourcen.

## Entwickeln

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # schreibt dist/
pnpm test         # Build-, SEO-, Kontrast- und Datentests (nach pnpm build)
pnpm preview --port 4321 && pnpm test:a11y   # axe, 320px, Tastatur (braucht Chrome)
```

## Was ändere ich wo?

| Was | Datei |
| --- | --- |
| Kurszeiten, Orte, Preise, Seminare, Presse | `src/data/schule.ts` |
| Texte der Unterseiten | `src/content/seiten/*.md` |
| Startseite | `src/pages/index.astro` |
| Ortsseiten Kappeln / Eckernförde | `src/pages/yoga-kappeln/`, `src/pages/yoga-eckernfoerde/` |
| Farben, Schriften, Abstände | `src/styles/tokens.css` |
| Fotos | `src/assets/fotos/` (Original hochladen, Astro verkleinert) |

Eine Kurszeit ändert sich in `kurse` in `src/data/schule.ts` und ist danach auf
Startseite, Ortsseite und „Termine und Preise“ gleichzeitig richtig.

## SEO

- Alle Adressen der alten WordPress-Seite bleiben erhalten (`tests/helpers.mjs`
  → `LEGACY_PATHS`). `/webinare-ueber-zoom-online/yoga-online/` leitet per 301
  auf die Zoom-Seite weiter (`public/_redirects`).
- Strukturierte Daten (YogaStudio, Person, Breadcrumbs) in `src/lib/jsonld.ts`.
- Nach dem Umzug: Sitemap `https://yoga-kappeln-eckernfoerde.de/sitemap-index.xml`
  in der Google Search Console einreichen und das Google-Unternehmensprofil
  mit Adresse, Telefonnummer und Website-Link abgleichen.

## Deploy

Der Ordner `dist/` ist die fertige Seite. `public/_redirects` wird von Netlify
und Cloudflare Pages verstanden. Den Hoster danach in der Datenschutzerklärung
eintragen (`src/content/seiten/datenschutz.md`, Abschnitt „Hosting“).

## Offene Fragen

Siehe `docs/offene-fragen.md`.

## Vorschau auf GitHub Pages

https://juliankoehn.github.io/yogaschule/ – zum Zeigen, für Suchmaschinen gesperrt
(`noindex`, eigene robots.txt), Canonical zeigt auf die echte Domain.

```bash
pnpm build:pages   # baut dist/ für den Pfad /yogaschule/
# dist/ als einzigen Commit auf den Branch gh-pages pushen
```
