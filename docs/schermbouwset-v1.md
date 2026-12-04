# Schermbouwset v1 — Lomari

Status: eerste technische basis, nog niet de volledige visuele schermvernieuwing.

## Doel
Een gedeelde laag met herbruikbare visuele bouwstenen voor de schermen. De bestaande spelgegevens, rekenmotor, canon en goedgekeurde illustraties blijven ongewijzigd.

## Bestanden
- `schermstijl.css`: gedeelde kleuren, kaders, tabbladen, kaarten, linten, knoppen en voortgangsbalken.
- `index.html`: laadt de gedeelde stylesheet.
- `tools/kopieer-web.mjs`: neemt CSS-bestanden mee naar de Android-webmap.
- `sw.js`: neemt de stylesheet op in de offline cache; cacheversie verhoogd naar `lomari-v99`.

## Componentklassen
- `.ui-frame` en `.ui-frame--wood`: perkament- en houtkaders.
- `.ui-header-plank`: gedeelde houten kopbalk met optioneel embleem.
- `.ui-tabbar` en `.ui-tab`: horizontale tabs; `aria-selected="true"` markeert de actieve tab.
- `.ui-card`, `.ui-card--available`, `.ui-card--locked`: normale, beschikbare en vergrendelde kaart.
- `.ui-ribbon` en `.ui-ribbon--gold`: sectielint en gouden accentlint.
- `.ui-button`, `.ui-button--selected`: actieknop en geselecteerde variant; `disabled` toont de vergrendelde toestand.
- `.ui-progress` en `.ui-progress--gold`: voortgangsbalk; vulbreedte via CSS-variabele `--progress`.
- `.ui-resource-icon` en maatvarianten: vaste iconenmaat voor grondstoffen.

## Ontwerpgrenzen
- Kleurtaal blijft mosbruin, perkament, lantaarngoud en bloemviolet.
- De stylesheet bevat geen nieuwe lore, spelwaarden, recepten of effecten.
- Geen canonieke illustratie wordt vervangen of aangepast.
- De nieuwe klassen worden per scherm ingevoerd; bestaande schermen behouden hun gedrag tot de betreffende schermstap is omgebouwd.
- Afbeeldingen uit het schermvoorstel (9-slice kaders, emblemen, iconen en achtergronden) worden pas toegevoegd wanneer de juiste goedgekeurde bronillustraties beschikbaar zijn.

## Volgende stap
Gebruik de bouwset om eerst de grondstoffenbalk en daarna het Lomari-overzicht om te bouwen. Controleer op 390 px schermbreedte en op grotere schermen; controleer ook offline laden en Android-kopie.
