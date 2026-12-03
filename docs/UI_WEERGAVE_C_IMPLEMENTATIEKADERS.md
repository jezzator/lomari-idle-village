# UI-weergave C — implementatiekaders voor Lomari

Status: voorbereid op basis van de bestaande repository op branch `main`.
Doel: de goedgekeurde UI-weergave C verfijnen zonder het bestaande spel opnieuw te bouwen.

## 1. Bestaande architectuur (behouden)

- `index.html`: HTML-structuur, CSS en koppeling van scripts.
- `ui.js`: schermweergave, navigatie, districtselectie, panelen en invoer.
- `art.js`: SVG-illustraties en visuele helpers.
- `data.js`: speldata, grondstoffen, districten en gebouwen.
- `lomari.js`: personages, gaven en Verbanden.
- `engine.js`: productie, spelregels, offline voortgang en opslagberekeningen.
- `knoppen/`: PNG-bestanden voor de navigatie- en actieknoppen.
- `dorp.jpg`: de huidige dorpsplaat.
- `sw.js`: offlinecache en cacheversie.
- `tools/kopieer-web.mjs`: kopieert de webbestanden en afbeeldingen naar `www/` voor Capacitor.

De app is een HTML/CSS/JavaScript-PWA met Capacitor voor Android. Er is geen frontend-buildstap nodig voor de gewone webversie.

## 2. UI-weergave C zoals die nu is opgebouwd

De bestaande code heeft al de belangrijkste drie lagen:

1. **Dorpsplaat** — `dorp.jpg` met klikbare district-hotspots in `#spots`.
2. **Districtweergave** — `paneelDorp()` toont het gekozen district, het districtbeeld, de gebouwen, productie, toewijzingen en acties.
3. **Detailpaneel** — het paneel toont gebouwinformatie en bediening. Op mobiel verschijnt dit als een uitschuifbare lade.

De vijf knoppen onderaan zijn gekoppeld aan de tabs Dorp, Lomari, Gebieden, Taken en Meer. De detailonderdelen Upgrades, Sterrenstam en Instellingen worden via Meer geopend.

## 3. Knoppen: niet opnieuw aanmaken

De bestaande code koppelt in `ui.js` negen knopfamilies via `data-knop`:
- Navigatie: `nav_dorp`, `nav_lomari`, `nav_gebieden`, `nav_taken`, `nav_meer`.
- Acties: `actie_verzamelen`, `actie_bouwen`, `actie_upgraden`, `actie_toewijzen`.

Per knopfamilie bestaan de toestanden:
- `normaal`
- `geselecteerd`
- `vergrendeld`

De CSS kiest de toestand op basis van `aria-selected`, de klasse `.aan` of `disabled`. De PNG's bevatten al hun eigen pictogram en label. Voeg geen tweede set knoppen of dubbele labels toe zonder eerst te controleren waarom een bestaande asset niet voldoet.

De knopbestanden worden al:
- gekopieerd naar de Android-webmap door `tools/kopieer-web.mjs`;
- opgenomen in de offlinecache in `sw.js`.

## 4. Vaste ontwerp- en canonregels

- Behandel de goedgekeurde dorpsplaat v71 als vaste visuele bron. Verplaats of herontwerp de zeven districten niet.
- De canonieke districtposities blijven: Rikilari bovenaan; Takelom linksboven; Lomavii rechtsboven; Voelari middenlinks; Frikto middenrechts; Dorukha linksonder; Moloro rechtsonder.
- Behoud de vastgelegde districtnamen, gebouwnamen, Lomari-namen en speltermen.
- Districtschermen gebruiken de goedgekeurde districtbeelden en gebouwplaatsingen. Geen nieuwe gebouwen of alternatieve districtindelingen verzinnen.
- De bestaande productie- en spelregels in `engine.js`, `data.js` en `lomari.js` zijn geen onderdeel van een zuivere UI-wijziging.
- Bewaar voortgangscompatibiliteit: de UI gebruikt `lomari-idle-v1` en speldata met `v === 1`. Wijzig dit niet bij het aanpassen van de vormgeving.

## 5. Technische aandachtspunten bij UI-wijzigingen

- Maak eerst een kleine wijziging in een afzonderlijke branch; werk niet rechtstreeks op `main`.
- Behoud de bestaande mobiele bediening: district kiezen, lade openen/sluiten, terug naar Dorp.
- Behoud toegankelijkheidslabels (`aria-label`), duidelijke focusstijlen en ondersteuning voor `prefers-reduced-motion`.
- Test zowel smalle mobiele breedtes als desktop/tabletbreedtes.
- Controleer bij nieuwe of gewijzigde afbeeldingen altijd drie onderdelen: pad in de code, kopie naar `www/`, en opname in `sw.js`.
- Verhoog de `CACHE`-versie in `sw.js` wanneer gecachete bestanden veranderen, zodat bestaande installaties de nieuwe bestanden ophalen.
- Een push naar `main` activeert de bestaande Android-workflow. Een featurebranch bouwt niet automatisch de gepubliceerde Android-release.

## 6. Acceptatiecriteria voor de volgende UI-iteratie

- De dorpsplaat blijft herkenbaar en komt overeen met de goedgekeurde v71-bron.
- Alle zeven districten blijven op hun canonieke plek selecteerbaar.
- De vijf navigatieknoppen behouden hun bestaande pictogrammen, labels en drie toestanden.
- Het districtpaneel is op een telefoon prettig te openen, te sluiten en te bedienen.
- Gebouwdetails en acties zijn visueel consistent met de goedgekeurde hout/perkament/goud-stijl.
- Alle bestaande acties blijven functioneel; de UI-update verandert geen productieformules, spelvoortgang of personagegegevens.
- De PWA blijft offline werken en de Capacitor Android-kopie bevat alle benodigde afbeeldingen.

## 7. Werkwijze voor Claude Code

Lees vóór elke wijziging eerst `README.md`, `index.html`, `ui.js`, `art.js`, `data.js` en `sw.js`.
Beschrijf kort wat al bestaat en welke bestanden echt aangepast moeten worden.
Pas alleen de noodzakelijke UI-bestanden aan, behoud bestaande spelregels en voortgang, en rapporteer exact welke bestanden zijn gewijzigd en hoe de mobiele en desktopweergave zijn gecontroleerd.
