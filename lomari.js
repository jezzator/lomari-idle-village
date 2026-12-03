/* Lomari: Idle Village — de 18 Lomari, Verbanden en verbindingen.
   Canon (GDD v1, canon v75–v78): elke Lomari heeft één gave van +15% op één eigen bonussoort, in het thuisdistrict volledig,
   elders 40% (+6%). Koro is de vaste uitzondering: overal volledig. Upgradeknopen, Reliek en vaardigheden versterken dezelfde
   bonussoort; binnen één Lomari tellen ze bij elkaar op (stat), daarna werkt die som zoals fx(p) beschrijft.
   fx(p) = hoe de bonussoort in het spel uitwerkt (zie koppeling, goedgekeurd door Jesse op 3 december 2026). */
window.LOM = (() => {
  const L = [
    { id: 'melo', naam: 'Melo', titel: 'De Ontdekker', d: 'Dorukha', spec: 'Ontdekken',
      specTekst: 'Verborgen doorgangen, geheime ruimtes en bijzondere ontdekkingen.',
      kar: 'Nieuwsgierig, slim, avontuurlijk en vindingrijk; soms verstrooid.',
      gave: 'Verborgen Spoor', stat: 'ontdekkingskans', spel: 'kans op een verborgen plek per 10 minuten',
      eis: { start: true }, fx: p => [{ t: 'vondst', plus: p }] },
    { id: 'tiku', naam: 'Tiku', titel: 'De Snelle Bouwer', d: 'Takelom', spec: 'Bouwen',
      specTekst: 'Bouwen en bouwsnelheid.',
      kar: 'Speels, energiek, handig en vindingrijk; begint soms voordat het plan af is.',
      gave: 'Vlugge Handen', stat: 'bouwsnelheid', spel: 'upgrades naar een hogere fase bouwen sneller',
      eis: { start: true }, fx: p => [{ t: 'bouwX', x: 1 / (1 + p) }] },
    { id: 'beki', naam: 'Beki', titel: 'De Verzorgster', d: 'Lomavii', spec: 'Lianen en groei',
      specTekst: 'Lianen en groei.',
      kar: 'Zorgzaam, creatief, geduldig en sociaal; praat soms tegen planten.',
      gave: 'Levensrank', stat: 'lianenproductie', spel: 'lianen',
      eis: { start: true }, fx: p => [{ t: 'prod', res: 'lianen', x: 1 + p }] },
    { id: 'koro', naam: 'Koro', titel: 'De Onverzettelijke', d: 'Takelom', spec: 'Constructiesterkte', overal: true,
      specTekst: 'Constructiesterkte en versteviging.',
      kar: 'Krachtig, betrouwbaar, standvastig en beschermend; controleert verbindingen zorgvuldig.',
      gave: 'Onwrikbare Kracht', stat: 'constructiesterkte', spel: 'alle opslag, en stormen leggen minder vaak iets stil',
      eis: { gebouwen: 15 }, fx: p => [{ t: 'opslag', x: 1 + p }, { t: 'gebKansT', id: 'storm', x: 1 / (1 + p) }] },
    { id: 'varo', naam: 'Varo', titel: 'De Kristalzoeker', d: 'Dorukha', later: 'Lomaruun', spec: 'Kristaladers',
      specTekst: 'Verborgen kristaladers opsporen.',
      kar: 'Kalm, oplettend, geduldig en betrouwbaar.',
      gave: 'Kristalspoor', stat: 'kans op verborgen kristaladers', spel: 'kristallen uit Dorukha',
      eis: { district: 'Dorukha' }, fx: p => [{ t: 'resD', d: 'Dorukha', res: 'kristal', x: 1 + p }] },
    { id: 'piko', naam: 'Piko', titel: 'De Kroonverkenner', d: 'Rikilari', later: 'Kroveli', spec: 'Routes verkennen',
      specTekst: 'Nieuwe routes en locaties verkennen.',
      kar: 'Avontuurlijk, alert, nieuwsgierig en moedig; soms ongeduldig.',
      gave: 'Verre Blik', stat: 'ontdekkingskans', spel: 'kans op een reliek van een tocht',
      eis: { district: 'Rikilari' }, fx: p => [{ t: 'reliekX', x: 1 + p }] },
    { id: 'brakka', naam: 'Brakka', titel: 'De Houtbewerker', d: 'Takelom', spec: 'Houtbewerking',
      specTekst: 'Houtbewerking en bruikbare houtopbrengst. Meer bruikbaar hout uit dezelfde stammen, geen snelheid.',
      kar: 'Praktisch, geduldig, precies en inventief; wil verspilling voorkomen.',
      gave: 'Meesterlijke Houtbewerking', stat: 'bruikbare houtopbrengst', spel: 'hout en planken',
      eis: { fase3: 'Takelom' }, fx: p => [{ t: 'prod', res: 'hout', x: 1 + p }, { t: 'prod', res: 'plank', x: 1 + p }] },
    { id: 'sora', naam: 'Sora', titel: 'De Bessenkenner', d: 'Moloro', spec: 'Bessen en kruiden',
      specTekst: 'Bessen- en kruidenoogst.',
      kar: 'Vriendelijk, nieuwsgierig, zorgzaam en sociaal; gek op bijzondere bessen en kruiden.',
      gave: 'Groene Oogst', stat: 'voedselopbrengst', spel: 'voedsel',
      eis: { bewoners: 30 }, fx: p => [{ t: 'prod', res: 'voedsel', x: 1 + p }] },
    { id: 'liri', naam: 'Liri', titel: 'De Remediespecialist', d: 'Moloro', spec: 'Remedies',
      specTekst: 'Natuurlijke ingrediënten verwerken tot remedies.',
      kar: 'Slim, praktisch, nauwkeurig en behulpzaam; nieuwsgierig naar mengsels.',
      gave: 'Meesterlijke Mengkunst', stat: 'remedieopbrengst', spel: 'remedies, en tevredenheid in Moloro (1 punt per %)',
      eis: { gebeurtenissen: 1 }, fx: p => [{ t: 'prod', res: 'remedie', x: 1 + p }, { t: 'tev', d: 'Moloro', plus: 100 * p }] },
    { id: 'niko', naam: 'Niko', titel: 'De Meester van de Verbindingen', d: 'Rikilari', spec: 'Touw en bruggen',
      specTekst: 'Touwstructuren, knopen en brugverbindingen.',
      kar: 'Handig, geduldig, betrouwbaar en precies; soms eigenzinnig.',
      gave: 'Onwrikbare Verbinding', stat: 'constructiesterkte', spel: 'de bonus van elke verbinding tussen districten',
      eis: { gebeurtenissen: 3 }, fx: p => [{ t: 'verbindX', x: 1 + p }] },
    { id: 'nira', naam: 'Nira', titel: 'De Onderzoeker van de Nevel', d: 'Lomavii', later: 'Valunari', spec: 'Nevelonderzoek',
      specTekst: 'Nevelparel- en plantenonderzoek.',
      kar: 'Nieuwsgierig, bedachtzaam, leergierig, geduldig en dromerig.',
      gave: 'Nevelresonantie', stat: 'bijzondere plantontdekking', spel: 'Nevelparels',
      eis: { gebouw: ['werkbank', 1] }, fx: p => [{ t: 'prod', res: 'nevelparel', x: 1 + p }] },
    { id: 'ori', naam: 'Ori', titel: 'De Meester van de Mechanismen', d: 'Frikto', spec: 'Mechanismen',
      specTekst: 'Nieuwe mechanismen ontwerpen en ontdekken. Geen bouwsnelheid.',
      kar: 'Nieuwsgierig, analytisch, inventief en geduldig; kan de tijd vergeten.',
      gave: 'Mechanisch Vernuft', stat: 'kans op nieuwe mechanismen', spel: 'kans op een mechanisme per 10 minuten, en mechanismen uit de Radermakerij',
      eis: { upgrades: 20 }, fx: p => [{ t: 'vondstOri', plus: p }, { t: 'prod', res: 'mechanisme', x: 1 + p }] },
    { id: 'droki', naam: 'Droki', titel: 'De Meestersmid', d: 'Frikto', spec: 'Onderdelen',
      specTekst: 'Bestaande materialen verwerken tot onderdelen. Geen mijnbouw, geen machineontwerp.',
      kar: 'Energiek, zelfverzekerd, handig en experimenteel; trots op vakmanschap.',
      gave: 'Meesterlijke Metaalbewerking', stat: 'onderdelenopbrengst', spel: 'onderdelen en gereedschap',
      eis: { fase3: 'Frikto' }, fx: p => [{ t: 'prod', res: 'onderdeel', x: 1 + p }, { t: 'prod', res: 'gereedschap', x: 1 + p }] },
    { id: 'seli', naam: 'Seli', titel: 'De Harmonieweefster', d: 'Voelari', spec: 'Harmonie',
      specTekst: 'Harmonie en samenwerking door muziek. Geen directe grondstoffenbonus.',
      kar: 'Vrolijk, sociaal, creatief en gevoelig voor sfeer; brengt anderen samen met ritme en humor.',
      gave: 'Ritme van Verbinding', stat: 'samenwerkingsefficiëntie', spel: 'de bonussen van alle Verbanden',
      eis: { bewoners: 150 }, fx: p => [{ t: 'verband', plus: p }] },
    { id: 'elomi', naam: 'Elomi', titel: 'De Klankkunstenaar', d: 'Voelari', later: 'Lomaruun', spec: 'Instrumenten',
      specTekst: 'Natuurlijke muziekinstrumenten bouwen. Geen ruwe grondstoffen.',
      kar: 'Creatief, geduldig en handig; hoort muziek in natuurgeluiden.',
      gave: 'Meesterlijke Klankbouw', stat: 'instrumentopbrengst', spel: 'instrumenten',
      eis: { ooit: ['kristal', 1000] }, fx: p => [{ t: 'prod', res: 'instrument', x: 1 + p }] },
    { id: 'yomi', naam: 'Yomi', titel: 'De Meesteres van de Steenbewerking', d: 'Dorukha', spec: 'Steenbewerking',
      specTekst: 'Steen splijten, zagen, slijpen en polijsten. Geen mijnbouw.',
      kar: 'Geduldig, nauwkeurig, praktisch en perfectionistisch.',
      gave: 'Meesterlijke Steenbewerking', stat: 'opbrengst bij steenverwerking', spel: 'wat ketens maken die steen verbruiken',
      eis: { vondsten: 5 }, fx: p => [{ t: 'steenKeten', x: 1 + p }] },
    { id: 'kavo', naam: 'Kavo', titel: 'De Meester van de Hoogte', d: 'Rikilari', later: 'Kroveli', spec: 'Hoogteverkenning',
      specTekst: 'Hoge en moeilijk bereikbare plekken beklimmen en verkennen.',
      kar: 'Avontuurlijk, behendig en vindingrijk; soms overmoedig.',
      gave: 'Meesterlijke Klimkunst', stat: 'efficiëntie hoogteverkenning', spel: 'tochten zijn sneller terug',
      eis: { districten: 7 }, fx: p => [{ t: 'tochtX', x: 1 / (1 + p) }] },
    { id: 'veyra', naam: 'Veyra', titel: 'De Woudhoedster', d: 'Voelari', later: 'Lomaruun', spec: 'Natuurzorg',
      specTekst: 'Natuurzorg en herstel van het woud. Geen grondstoffenbonus.',
      kar: 'Zorgzaam, wijs, geduldig en beschermend.',
      gave: 'Hart van het Woud', stat: 'natuurlijk herstel', spel: 'bosgebeurtenissen zijn sneller voorbij',
      eis: { energie: 100000 }, fx: p => [{ t: 'herstel', x: 1 / (1 + p) }] },
  ];

  // Upgradeboom (canon): vijf knopen per Lomari met vaste namen en effecten op de eigen bonussoort.
  // Elke Band geeft 1 punt. Knoop 3 kost ook Nevelparels, knoop 5 (meesterknoop) ook Wortelgloed. De hele boom kost 50 punten.
  const BOOM_KOST = [3, 6, 10, 13, 18], SLEUTEL = 2, SLEUTEL_PAREL = 5, MEESTER = 4, MEESTER_GLOED = 5;
  const P = [.05, .10, .10, .10, .15];
  const boom = (...k) => k.map(([naam, tekst], i) => [naam, tekst, P[i]]);
  const BOOM = {
    melo:  boom(['Scherpe Blik', '+5% ontdekking'], ['Dieptespeurder', '+10% verborgen doorgangen'], ['Kristalkennis', '+10% bijzondere kristalontdekkingen'], ['Oude Geheimen', '+10% zeldzame ontdekkingen'], ['Meesterontdekker', '+15% ontdekkingsgerichte effecten']),
    tiku:  boom(['Snelle Handen', '+5% bouwsnelheid'], ['Stevige Verbindingen', '+10% bouwsnelheid bij constructies'], ['Slimme Constructies', '+10% bouwefficiëntie'], ['Onvermoeibare Bouwer', '+10% bouwsnelheid'], ['Meesterbouwer', '+15% bouweffecten']),
    beki:  boom(['Groene Vingers', '+5% lianenproductie'], ['Snelle Groei', '+10% lianengroeisnelheid'], ['Bloeiende Hangtuinen', '+10% tuinactiviteitsefficiëntie'], ['Sterke Ranken', '+10% lianenproductie'], ['Meester van de Lianen', '+15% lianeneffecten']),
    koro:  boom(['Stevige Grip', '+5% constructiesterkte'], ['Versterkte Verbindingen', '+10% verbindingssterkte'], ['Dragende Kracht', '+10% draagkracht'], ['Onverzettelijk', '+10% constructiesterkte'], ['Meester van de Fundamenten', '+15% constructie-effecten']),
    varo:  boom(['Gevoelige Zintuigen', '+5% kans verborgen kristaladers'], ['Dieptespeurder', '+10% kans diepgelegen kristaladers'], ['Kristalkennis', '+10% kans bijzondere kristaladers'], ['Resonantiegevoel', '+10% ontdekkingseffect'], ['Meester van de Kristalsporen', '+15% op alle Kristalspoor-effecten']),
    piko:  boom(['Scherpe Ogen', '+5% ontdekking'], ['Verre Blik', '+10% kans nieuwe routes'], ['Routekenner', '+10% kans bijzondere locaties'], ['Hoogteverkenner', '+10% verkenningseffect'], ['Meesterverkenner', '+15% verkenningseffecten']),
    brakka: boom(['Ervaren Handen', '+5% houtopbrengst'], ['Zuinig Bewerken', '+10% houtopbrengst'], ['Houtkennis', '+10% opbrengst houten producten'], ['Perfecte Afwerking', '+10% houtopbrengst'], ['Meesterbewerker', '+15% houtbewerkingseffecten']),
    sora:  boom(['Groene Vingers', '+5% voedselopbrengst'], ['Rijpe Bessen', '+10% bessenopbrengst'], ['Kruidenkennis', '+10% kruidenopbrengst'], ['Bloeiende Tuinen', '+10% tuinopbrengst'], ['Meester van de Bessentuin', '+15% tuin- en oogsteffecten']),
    liri:  boom(['Zorgvuldige Handen', '+5% opbrengst'], ['Zuinig Mengen', '+10% opbrengst'], ['Ingrediëntenkennis', '+10% verwerkingsopbrengst'], ['Perfecte Verhouding', '+10% opbrengst'], ['Meester van de Remedies', '+15% remedie-effecten']),
    niko:  boom(['Sterke Vezels', '+5% constructiesterkte'], ['Meesterlijke Knopen', '+10% knoopsterkte'], ['Stevige Bruggen', '+10% brugsterkte'], ['Dubbele Verbinding', '+10% constructiesterkte'], ['Meester van de Verbindingen', '+15% verbindingseffecten']),
    nira:  boom(['Scherpe Waarneming', '+5% ontdekking'], ['Nevelkennis', '+10% Nevelparelontdekking'], ['Plantenkennis', '+10% plantontdekking'], ['Nauwkeurig Onderzoek', '+10% onderzoekseffect'], ['Meester van de Nevel', '+15% onderzoekseffecten']),
    ori:   boom(['Technische Nieuwsgierigheid', '+5% ontdekking'], ['Tandwielkennis', '+10% kans tandwielmechanismen'], ['Uitvindersgeest', '+10% speciale ontwerpen'], ['Experimenteel Inzicht', '+10% ontdekkingseffect'], ['Meester van de Mechanismen', '+15% mechanische ontdekkingseffecten']),
    droki: boom(['Sterke Hamerslag', '+5% onderdelenopbrengst'], ['Materiaalkennis', '+10% bruikbare onderdelen'], ['Nauwkeurig Smeedwerk', '+10% onderdelenopbrengst'], ['Perfecte Afwerking', '+10% precisieonderdelen'], ['Meestersmid', '+15% smeedeffecten']),
    seli:  boom(['Gevoelig Ritme', '+5% samenwerkingsefficiëntie'], ['Zuivere Klanken', '+10% effect muzikale afstemming'], ['Gezamenlijke Melodie', '+10% efficiëntie gezamenlijk werk'], ['Harmonische Verbinding', '+10% samenwerkingsefficiëntie'], ['Meesteres van de Harmonie', '+15% samenwerkingseffecten']),
    elomi: boom(['Gevoelig Gehoor', '+5% instrumentopbrengst'], ['Materiaalkennis', '+10% efficiëntie instrumentbouw'], ['Meesterlijke Klankkasten', '+10% instrumentopbrengst'], ['Perfecte Afstemming', '+10% instrumentopbrengst'], ['Meesteres van de Klankbouw', '+15% instrumentbouweffecten']),
    yomi:  boom(['Ervaren Handen', '+5% opbrengst'], ['Zuiver Splijtwerk', '+10% bij splijten en zagen'], ['Nauwkeurig Slijpwerk', '+10% bij slijpen'], ['Perfecte Afwerking', '+10% bij polijsten'], ['Meesteres van de Steenbewerking', '+15% steenbewerkingseffecten']),
    kavo:  boom(['Behendige Voeten', '+5% hoogteverkenning'], ['Klimtechnieken', '+10% klim-efficiëntie'], ['Scherpe Hoogteblik', '+10% verkenningen op hoogte'], ['Veilige Beklimming', '+10% hoogteverkenning'], ['Meester van de Hoogte', '+15% hoogteverkenningseffecten']),
    veyra: boom(['Groene Waarneming', '+5% herstel'], ['Sterke Wortels', '+10% boom- en wortelherstel'], ['Levenskracht', '+10% plantherstel'], ['Beschermende Natuur', '+10% natuurzorg'], ['Meesteres van het Woud', '+15% natuurlijke hersteleffecten']),
  };

  // Actieve vaardigheid (canon): +50% op de eigen bonussoort, 30 seconden, afkoeltijd 5 minuten.
  // Ultiem (vanaf Band 20): +100%, 60 seconden, afkoeltijd 30 minuten. Alleen als de Lomari is ingezet.
  // direct = wat de vaardigheid daarnaast meteen doet, omdat de bonussoort anders in 30 seconden niets merkbaars doet.
  const ACT = {
    melo:   { naam: 'Kristalresonantie',       ult: 'Echo van de Diepte',          direct: 'vondst' },
    tiku:   { naam: 'Bliksembouw',             ult: 'Meesterlijke Doorbouw',       direct: 'bouw' },
    beki:   { naam: 'Rankenregen',             ult: 'Levend Netwerk' },
    koro:   { naam: 'Onbreekbare Verbinding',  ult: 'Fundament van de Oude Boom' },
    varo:   { naam: 'Kristalgloed',            ult: 'Resonantie van de Diepte' },
    piko:   { naam: 'Ogen van de Verkenner',   ult: 'Meester van de Boomkruinen',  direct: 'reliek' },
    brakka: { naam: 'Meesterlijke Zaagsnede',  ult: 'Oogst van de Meester' },
    sora:   { naam: 'Bloesemexplosie',         ult: 'Eeuwige Bessenbloei' },
    liri:   { naam: 'Perfecte Formule',        ult: 'Alchemie van het Woud' },
    niko:   { naam: 'Meesterlijke Knoop',      ult: 'Bruggen van de Eeuwigheid' },
    nira:   { naam: 'Nevelwaarneming',         ult: 'Geheimen van de Nevel' },
    ori:    { naam: 'Geniale Ingeving',        ult: 'Grenzen van het Vernuft',     direct: 'mech' },
    droki:  { naam: 'Perfecte Hamerslag',      ult: 'Het Meesterwerk' },
    seli:   { naam: 'Ritmische Afstemming',    ult: 'Symfonie van het Woud' },
    elomi:  { naam: 'Perfecte Klank',          ult: 'Symfonie van Creatie' },
    yomi:   { naam: 'Perfecte Steensnede',     ult: 'Meesterwerk van Steen' },
    kavo:   { naam: 'Behendige Beklimming',    ult: 'Heerser van de Boomkruinen',  direct: 'tocht' },
    veyra:  { naam: 'Herstel van het Woud',    ult: 'Bescherming van het Woud',    direct: 'herstel' },
  };
  const DIRECT = { vondst: 'en zoekt meteen naar een verborgen plek', mech: 'en zoekt meteen naar een mechanisme', bouw: 'en lopende upgrades schieten op',
    reliek: 'en Lomari op tocht krijgen meer kans op een reliek', tocht: 'en Lomari op tocht komen sneller terug', herstel: 'en lopende bosgebeurtenissen zijn sneller voorbij' };
  function pct(x) { return n1(x * 100) + '%'; }
  function n1(x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); }

  // Verbanden: alle 26 werken; Seli (verbandPlus) versterkt hun effect
  const V = [
    { id: 'diepe',   naam: 'Diepe stilte',     leden: ['melo', 'varo', 'yomi'], tekst: 'Dubbele vondstkans', fx: [{ t: 'vondstX', x: 2 }] },
    { id: 'openw',   naam: 'Open wegen',       leden: ['melo', 'kavo'], tekst: 'Ontdekte gebieden direct verbonden', fx: [{ t: 'openWegen' }] },
    { id: 'snel',    naam: 'Snel en sterk',    leden: ['tiku', 'brakka'], tekst: 'Bouwtijd in Takelom −15%', fx: [{ t: 'bouwD', d: 'Takelom', x: .85 }] },
    { id: 'lichtl',  naam: 'Lichtloop',        leden: ['tiku', 'piko'], tekst: 'Lichtbollen blijven twee keer zo lang en geven +25%', fx: [{ t: 'lichtX', duur: 2, x: 1.25 }] },
    { id: 'doorst',  naam: 'Doorstroom',       leden: ['tiku', 'kavo'], tekst: 'Reistijd tussen districten −50%', fx: [{ t: 'reis', x: .5 }] },
    { id: 'groen',   naam: 'Groen herstel',    leden: ['beki', 'liri'], tekst: 'Plantgebouwen zonder onderhoud: plagen leggen ze niet meer stil', fx: [{ t: 'geenGeb', id: 'plaag' }] },
    { id: 'bron',    naam: 'Bron en blad',     leden: ['beki', 'nira'], tekst: 'Ketens met plantinput +25%', fx: [{ t: 'ketenPlant', x: 1.25 }] },
    { id: 'samen',   naam: 'Samenzang',        leden: ['beki', 'seli'], tekst: 'Voedsel +10%, Voelari +10 tevredenheid', fx: [{ t: 'prod', res: 'voedsel', x: 1.1 }, { t: 'tev', d: 'Voelari', plus: 10 }] },
    { id: 'hart',    naam: 'Hart en hand',     leden: ['sora', 'seli'], tekst: 'Drukte-grens +2 in alle districten', fx: [{ t: 'drukte', plus: 2 }] },
    { id: 'zorg',    naam: 'Zorgkring',        leden: ['sora', 'liri'], tekst: 'Tevredenheid herstelt drie keer zo snel na een gebeurtenis', fx: [{ t: 'tevHerstel', x: 3 }] },
    { id: 'avond',   naam: 'Avondlicht',       leden: ['sora', 'piko'], tekst: "'s Nachts +5 tevredenheid", fx: [{ t: 'nachtTev', plus: 5 }] },
    { id: 'wacht',   naam: 'Wachtlijn',        leden: ['niko', 'varo'], tekst: 'Geen instortingen meer', fx: [{ t: 'geenGeb', id: 'instorting' }] },
    { id: 'schild',  naam: 'Schild en zorg',   leden: ['niko', 'liri'], tekst: 'Schade door gebeurtenissen maximaal de helft', fx: [{ t: 'schild' }] },
    { id: 'voorh',   naam: 'Voorhoede',        leden: ['niko', 'brakka'], tekst: 'Elke storm levert 1 uur houtproductie op', fx: [{ t: 'voorhoede' }] },
    { id: 'stevig',  naam: 'Stevige grond',    leden: ['koro', 'brakka'], tekst: 'Grondstoffen met een productiegebouw in fase 4 of hoger +25% opslag', fx: [{ t: 'stevig', x: 1.25 }] },
    { id: 'steen',   naam: 'Steenvast',        leden: ['koro', 'varo'], tekst: 'Steenopslag ×2', fx: [{ t: 'capRes', res: 'steen', x: 2 }] },
    { id: 'kist',    naam: 'Gereedschapskist', leden: ['koro', 'droki'], tekst: 'Gereedschapsopslag ×2', fx: [{ t: 'capRes', res: 'gereedschap', x: 2 }] },
    { id: 'water',   naam: 'Waterrad',         leden: ['nira', 'droki'], tekst: 'Ketens in Frikto +20%', fx: [{ t: 'prod', d: 'Frikto', x: 1.2 }] },
    { id: 'rivier',  naam: 'Rivierweg',        leden: ['nira', 'kavo'], tekst: 'Lomavii is verbonden met alle districten', fx: [{ t: 'rivier' }] },
    { id: 'kennis',  naam: 'Oude kennis',      leden: ['ori', 'elomi'], tekst: 'Runen kosten 20% minder kristallen', fx: [{ t: 'runeKost', x: .8 }] },
    { id: 'herin',   naam: 'Herinnerde bron',  leden: ['ori', 'veyra'], tekst: 'Hergroei levert 10% meer op', fx: [{ t: 'nova', x: 1.1 }] },
    { id: 'terug',   naam: 'Teruggewonnen',    leden: ['ori', 'droki'], tekst: 'Wat vanzelf gebouwd of geüpgraded wordt, kost 15% minder', fx: [{ t: 'autoKost', x: .85 }] },
    { id: 'lieder',  naam: 'Oude liederen',    leden: ['seli', 'elomi'], tekst: 'Voelari levert +10% Flohara-energie', fx: [{ t: 'prod', d: 'Voelari', x: 1.1 }] },
    { id: 'nacht',   naam: 'Nachtlicht',       leden: ['piko', 'yomi'], tekst: "'s Nachts levert een gevangen lichtbol het dubbele op", fx: [{ t: 'nachtBolX', x: 2 }] },
    { id: 'oorspr',  naam: 'Oorsprong',        leden: ['elomi', 'veyra'], tekst: 'Magische upgrades kosten 15% minder energie', fx: [{ t: 'magieE', x: .85 }] },
    { id: 'stil',    naam: 'Stille bron',      leden: ['yomi', 'veyra'], tekst: 'Offline Flohara-energie +25%', fx: [{ t: 'offlineEnergie', x: 1.25 }] },
  ];

  // Verbindingen tussen districten: de eerste twee zijn er altijd, elke Touwbrug legt de volgende aan.
  const VERB = [['Takelom', 'Lomavii'], ['Lomavii', 'Moloro'], ['Takelom', 'Rikilari'], ['Rikilari', 'Dorukha'], ['Lomavii', 'Voelari'],
    ['Moloro', 'Voelari'], ['Voelari', 'Dorukha'], ['Dorukha', 'Frikto'], ['Moloro', 'Frikto'], ['Takelom', 'Voelari'], ['Voelari', 'Frikto'], ['Rikilari', 'Voelari']];
  const VERB_GRATIS = 2;

  // Opslag die bij een district hoort (voor Koro)
  const OPSLAG_D = { Takelom: ['hout'], Dorukha: ['steen', 'kristal'], Lomavii: ['lianen', 'bladeren'], Moloro: ['voedsel'], Frikto: ['gereedschap'], Voelari: ['energie', 'instrument'], Rikilari: [], Valunari: ['nevelparel'], Kroveli: ['kroonhars'], Lomaruun: ['wortelgloed'] };

  const CFG = {
    buiten: .4, gave: .15, reisSec: 600, xpPerUur: 60, xpPerGebouw: .1, xpBasis: 100, xpGroei: 1.22, bandMax: 30, bandTop: 50, bandWortel: 2,
    actP: .5, actDuur: 30, actCd: 300, ultP: 1, ultBand: 20, ultDuur: 60, ultCd: 1800,
    drukteGrens: 2, druktePerLomari: 5, tevMin: 80, tevMax: 120, zangTev: .25, zangTevMax: 10,
    verbindPct: .01, vondstSec: 600, vondstMax: 3, vondstBuitSec: 7200, vondstBonus: .01,
    lichtSec: 150, lichtDuur: 20, lichtBuitSec: 30,
  };
  return { ACT, DIRECT, BOOM, BOOM_KOST, SLEUTEL, SLEUTEL_PAREL, MEESTER, MEESTER_GLOED, L, V, VERB, VERB_GRATIS, OPSLAG_D, CFG, pct };
})();
