# Lomari: Idle Village

Idle-spel in Mirovan, de wereld van de Lomari: bouw het dorp in de zeven districten, zet de 18 Lomari in, en groei verder met Hergroei, Nova en de Sterrenstam.

Dit is een complete web-app (PWA) zonder build-stap. Zet hem online via https, dan kun je hem op je telefoon installeren.

## Bestanden
| Bestand | Inhoud |
| --- | --- |
| `data.js` | Alle balansgetallen: grondstoffen, gebouwen, districten, gebieden, upgrades, prestaties, Sterrenstam |
| `lomari.js` | De 18 Lomari, hun gaven, de Verbanden en de verbindingen tussen districten |
| `engine.js` | De rekenmotor (geen DOM): productie, kosten, opslag, offline, Hergroei |
| `balans.js` | Computerspeler voor de balanstest (Instellingen → Balanstest) |
| `ui.js`, `index.html` | De interface |
| `muziek.js`, `muziek/` | Muziek: eigen nummers (mp3, lijst NUMMERS in muziek.js) en anders klankvelden met Web Audio, dag en nacht |
| `sw.js`, `manifest.webmanifest`, `icoon-*.png` | Installeerbaar en offline |
| `portret/`, `dorp.jpg` | Afbeeldingen |
| `tools/simulatie-v1.py` | De eerste balanssimulatie (Python), uit het ontwerp |

Nieuwe gebouwen, upgrades of Lomari voeg je toe als regel in `data.js` of `lomari.js`.

## Waar het spel staat
- **Code:** deze repository, branch `main`. Elke push naar `main` bouwt automatisch een nieuwe Android-app (zie hieronder).
- **Spelen in de browser:** de versie op claude.ai. Die wordt na elke wijziging met de hand bijgewerkt.
- Wil je het als web-app op een eigen adres: elke statische host met https werkt (geen build-stap nodig), bijvoorbeeld GitHub Pages op deze repository.

## Installeren op je telefoon
- **iPhone (Safari):** open het adres → deelknop → *Zet op beginscherm*.
- **Android (Chrome):** open het adres → menu (⋮) → *App installeren*.

Daarna opent het spel vanaf je beginscherm, schermvullend, zonder browserbalk, en werkt het ook zonder internet.

## Goed om te weten
- Je voortgang staat in de opslag van die app op je telefoon, los van de versie op claude.ai. Wil je je voortgang meenemen: Instellingen → *Kopieer code* in de ene versie, *Laad geplakte code* in de andere.
- Bij een nieuwe versie: verhoog in `sw.js` het nummer achter `CACHE` (bijv. `lomari-v17`) en push naar `main`. De web-app werkt zich dan bij de volgende keer openen bij.

## Android-app
Bij elke push naar `main` bouwt GitHub automatisch een Android-app (zie het tabblad **Actions**).
De nieuwste staat onder **Releases → Latest** als `Lomari-<nummer>.apk`.

Installeren: open die pagina op je Android-telefoon, tik op het .apk-bestand en sta *installeren uit onbekende bronnen* toe voor je browser.
Een nieuwe versie installeer je op dezelfde manier: je voortgang blijft bewaard.

Zelf bouwen (met Android Studio): `npm install`, `npm run web`, `npx cap add android`, `npx cap open android`.

De app wordt ondertekend met de vaste ontwikkelaarssleutel in `signing/debug.keystore` (wachtwoord `android`). Zo installeert elke nieuwe versie over de vorige heen. Voor de Play Store is een aparte, geheime sleutel nodig.
