# Integratie gebouwontwerpen Moloro, Takelom en Frikto

Datum: 4 december 2026

## Canonieke plaatsingen

Deze plaatsingen zijn leidend; bestaande gebouwen en hun plaatsingen blijven behouden.

- **Moloro — Kruidenhut:** vijfde ondergrondse ruimte, aan de rand en verbonden met het centrale plein. Gebouw hoort bij Liri.
- **Takelom — Schaafbank:** naast het Zaagplatform, op hetzelfde niveau. Gebouw hoort bij Brakka.
- **Frikto — Smeedhoek:** direct naast de Grote werkplaats op het stenen werkplein. Gebouw hoort bij Droki.

## Controle van de repository

De drie gebouwen waren al opgenomen in de speldata op `main`:

- `data.js`: `kruidhut` is Moloro, `schaaf` is Takelom en `smeed` is Frikto.
- `art.js`: alle drie staan in de lijst met goedgekeurde gebouwafbeeldingen.
- De kleine en grote gebouwafbeeldingen bestaan onder `gebouw/` en `gebouw/groot/`.
- De districtillustraties bestaan onder `gebouw/district/moloro.jpg`, `gebouw/district/takelom.jpg` en `gebouw/district/frikto.jpg`.
- De afbeeldingen van de gebouwen en districten staan al in de offlinecachelijst van `sw.js`.

Daarom zijn bestaande illustraties, speldata, gebouwdefinities en gebouwplaatsingen niet opnieuw aangemaakt of vervangen. De integratiebranch verhoogt alleen de service-workercache van `lomari-v96` naar `lomari-v97`, zodat clients de bijgewerkte versie opnieuw ophalen.

## Acceptatiecontrole

- [x] De drie gebouwdefinities en districttoewijzingen bestaan.
- [x] De kleine en grote gebouwafbeeldingen bestaan.
- [x] De drie districtillustraties bestaan.
- [x] De genoemde beeldbestanden zijn opgenomen in de offlinecache.
- [x] Bestaande canonieke illustraties en plaatsingen zijn ongemoeid gelaten.
- [ ] Browsercontrole van de drie districtpanelen.
- [ ] Android-build en installatiecontrole.
- [ ] Eindcontrole door de projecteigenaar vóór samenvoegen naar `main`.

## Belangrijke beperking

De afbeeldingsbestanden zijn als bestaande repository-assets gecontroleerd op aanwezigheid en koppeling. Deze wijziging maakt geen nieuwe illustraties en herschikt geen pixels in districtillustraties. De exacte visuele plaatsingen moeten daarom nog in de draaiende app worden beoordeeld voordat deze wijziging als definitief visueel akkoord geldt.
