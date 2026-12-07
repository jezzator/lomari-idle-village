/* Lomari: Idle Village — rekenmotor. Puur rekenwerk op een state-object S, geen DOM.
   Dezelfde functies draaien het spel én de balanstest. */
window.ENGINE = (() => {
  const D = window.DATA, LM = window.LOM, { RES, BAL, B } = D, C = LM.CFG;
  const RK = Object.keys(RES), BK = Object.keys(B);
  const novaW = k => RES[k].nova ?? RES[k].waarde;   // wat een grondstof meetelt voor Nova
  const fx = id => (D.U.find(u => u.id === id) || D.STAR.find(n => n.id === id)).fx;

  function nieuw(prev) {
    const S = {
      v: 1, r: {}, n: {}, fase: {}, open: [...D.START_OPEN], up: {}, magie: 0, amb: {},
      nova: prev ? prev.nova : 0, novaUit: prev ? prev.novaUit : 0, star: prev ? prev.star : {}, starLv: prev ? { ...(prev.starLv || {}) } : {},
      ach: prev ? prev.ach : {}, runs: prev ? prev.runs : 0,
      earned: 0, earnedPer: {}, energieTot: 0, houtTot: 0, t: Date.now(), start: prev ? prev.start : Date.now(),
      rondeStart: Date.now(), verzamelT: 0, lomV: 2, instel: prev ? prev.instel : { offlineMelding: true },
      lom: prev ? prev.lom || {} : {}, ooit: prev ? prev.ooit || {} : {}, vondsten: [], vondstTot: prev ? prev.vondstTot || 0 : 0,
      vondstBonus: prev ? prev.vondstBonus || {} : {}, vondstT: 0, lichtT: 0, bol: null, gebeurtenissen: prev ? prev.gebeurtenissen || 0 : 0, tikken: prev ? prev.tikken || 0 : 0,
      klok: prev ? prev.klok || 0 : 0, geb: [], gebT: 0, bouw: [], bouwKlaar: [], rune: prev?.zegel ? Object.fromEntries(Object.keys(prev.zegel).filter(b => prev.rune?.[b]).map(b => [b, prev.rune[b]])) : {}, zegel: prev ? { ...(prev.zegel || {}) } : {}, act: {},
      reliek: prev ? prev.reliek || {} : {}, jaar: prev ? prev.jaar || 0 : 0, ring: prev ? { ...(prev.ring || {}) } : {}, ringLv: prev ? { ...(prev.ringLv || {}) } : {}, kern: prev ? prev.kern || 0 : 0, kernUit: prev ? prev.kernUit || 0 : 0, beproef: prev?.beproefVolgende || null, beproefKlaar: prev ? prev.beproefKlaar || {} : {}, bronwerk: prev?.bronwerk ? { t: prev.bronwerk.t || 0, in: { ...(prev.bronwerk.in || {}) } } : { t: 0, in: {} }, tel: prev ? prev.tel || {} : {}, dag: prev ? prev.dag || null : null, week: prev ? prev.week || null : null, reeks: prev ? prev.reeks || null : null, gave: prev ? prev.gave || {} : { ...D.GAVE_START }, gaveAan: prev ? prev.gaveAan || null : null, gaveNieuw: [], gaveKocht: {},
    };
    RK.forEach(k => S.r[k] = 0); BK.forEach(b => { S.n[b] = 0; S.fase[b] = 1; });
    S.r.hout = 30; S.r.voedsel = 150; S.n.bessen = 1;
    const m = mods(S);
    for (const [k, v] of Object.entries(m.start)) S.r[k] += v;
    m.startOpen.forEach(d => S.open.includes(d) || S.open.push(d));
    for (const x of m.startFase) BK.forEach(b => { if (B[b].d === x.d && (B[b].p || B[b].bed)) S.fase[b] = Math.max(S.fase[b], x.f); });
    if (prev) for (const id of m.startGave) geefGave(S, id);
    for (const id in S.lom) { const l = S.lom[id]; l.reis = 0; if (l.d && !S.open.includes(l.d)) l.d = null; }
    if (prev?.n?.oudebron) { S.n.oudebron = 1; S.fase.oudebron = Math.min(5, (prev.fase.oudebron || 1) + 1); }   // De oude bron blijft en groeit
    return S;
  }

  // ---------- Lomari: waar staan ze, welke verbindingen, welke Verbanden ----------
  const lomDef = id => LM.L.find(l => l.id === id);
  const plek = (S, id) => { const l = S.lom[id]; if (!l) return null; if (l.reis > 0 || l.tocht) return null; return l.d; };
  const verbandPlek = (S, id) => { const l = S.lom[id]; if (!l || l.reis > 0 || l.tocht) return null; return l.d || lomDef(id).d; };
  function verbindingen(S) {
    return LM.VERB.slice(0, LM.VERB_GRATIS + S.n.brug).filter(([a, b]) => S.open.includes(a) && S.open.includes(b));
  }
  function verbonden(S, a, b, rivier, lijst = verbindingen(S)) {
    if (a === b) return true;
    if ((a === 'Kroveli' || b === 'Kroveli') && ['piko', 'kavo'].some(id => plek(S, id) === 'Kroveli')) return true;
    if (rivier && (a === 'Lomavii' || b === 'Lomavii') && S.open.includes(a) && S.open.includes(b)) return true;
    return lijst.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  }
  function verbandActief(S, v, rivier, lijst) {
    const p = v.leden.map(id => verbandPlek(S, id));
    if (p.some(x => !x)) return false;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (!verbonden(S, p[i], p[j], rivier, lijst)) return false;
    return true;
  }
  const xpNodig = band => C.xpBasis * C.xpGroei ** band;
  const echteOpen = S => S.open.filter(d => D.DISTRICTS[d]).length;
  const inDistrict = (S, d) => Object.keys(S.lom).filter(id => plek(S, id) === d);

  // Lomari-percentages per bonussoort, los per onderdeel (voor de kaart in het spel)
  function lomDelen(S, id) {
    const def = lomDef(id), l = S.lom?.[id], d = plek(S, id), geen = bep(S, 'lomari'), a = S.act?.[id];
    const sterk = !l || !d ? 0 : def.overal || d === def.d ? 1 : C.buiten;
    return {
      gave: geen ? 0 : C.gave * sterk, sterk,
      boom: geen || !l ? 0 : (l.boom || []).reduce((x, i) => x + (LM.BOOM[id][i]?.[2] || 0), 0),
      reliek: bep(S, 'thuis') ? 0 : D.reliekP(S.reliek?.[id] || 0),
      act: !geen && a?.over > 0 && d ? (a.ult ? C.ultP : C.actP) : 0,
    };
  }
  function lomP(S) {
    const uit = {};
    for (const def of LM.L) { const x = lomDelen(S, def.id); uit[def.id] = x.gave + x.boom + x.reliek + x.act; }
    return uit;
  }
  // Alle effecten samengevoegd: upgrades, Sterrenstam, prestaties, vondsten, Lomari, Verbanden
  // Loopt deze Beproeving (of De lange winter, die Lange nacht en Losse draden samen is)?
  const ringFx = S => [...D.RINGMIJL.filter(x => (S.jaar || 0) >= x.r), ...D.RINGBOOM.filter(x => S.ring?.[x.id])].flatMap(x => x.fx)
    .concat(D.RING_DOOR.flatMap(x => S.ringLv?.[x.id] ? x.fx(S.ringLv[x.id]) : []));
  const starDoorFx = S => D.STAR_DOOR.flatMap(x => S.starLv?.[x.id] ? x.fx(S.starLv[x.id]) : []);
  const bep = (S, id) => S.beproef === id || (S.beproef === 'winter' && (id === 'nacht' || id === 'verband'));
  function mods(S) {
    const m = { res: {}, dist: {}, kost: 1, opslag: 1, onderhoud: 1, bed: {}, brug: .04, perDistrict: 0,
      faseKost: 1, auto: {}, offline: BAL.offlineUren, magieMax: BAL.magieMax, start: {}, startOpen: [], faseMin: 0,
      verzamel: 1, capD: {}, capRes: {}, kostRes: {}, faseHoog: 1, ketenIn: 1, upKost: 1, offlineEff: 0, tev: {}, drukte: 0,
      verbandPlus: 0, verbind: 0, vondst: 0, vondstX: 1, licht: 0, lichtDuur: 1, lichtX: 1, reis: 1, rivier: false, novaX: 1,
      magieE: 1, offlineEnergie: 1, veyra: false, verbanden: [], tikX: 1, alles: 1, nachtTik: 1, lichtVaak: 1, gaveDuur: 1, bedX: 1, doelPlus: 0, tocht: 0, tikRes: [], ritme: false, tikLomari: 0, tikSec: BAL.verzamelSec, mandSec: 10, stevig: 1, autoKost: 1, nachtBolX: 1,
      herstel: 1, resD: {}, reliekX: 1, tochtX: 1, verbindX: 1, steenKeten: 1, vondstOri: 0, gebKans: 1, gebKansT: {}, geenGeb: {}, nacht: 0, nachtTev: 0, tevHerstel: 1, schild: false, voorhoede: false, geenNacht: false, bouwX: 1, bouwD: {}, runeKost: 1, tochtBuit: 1, ambKost: 1, openWegen: false, ketenPlant: 1, tevAlle: 0, helpPer: 0, helpMax: 0, hongerF: .5, offlineMax: BAL.offlineMax, startFase: [], starHalf: 0, startGave: [], beproefS: 1, starKost: 1 };
    const zet = (e, s = 1) => {               // s = sterkte (1 of 0,4); vermenigvuldigers schalen als 1 + (x−1)·s
      const sx = x => 1 + (x - 1) * s;
      if (e.t === 'prod') { if (e.res) m.res[e.res] = (m.res[e.res] || 1) * sx(e.x); else m.dist[e.d] = (m.dist[e.d] || 1) * sx(e.x); }
      else if (e.t === 'kost') m.kost *= e.x;
      else if (e.t === 'opslag') m.opslag *= e.x;
      else if (e.t === 'onderhoud') m.onderhoud *= sx(e.x);
      else if (e.t === 'bed') m.bed[e.b] = (m.bed[e.b] || 0) + e.plus;
      else if (e.t === 'brug') m.brug += e.plus;
      else if (e.t === 'perDistrict') m.perDistrict += e.plus;
      else if (e.t === 'faseKost') m.faseKost *= e.x;
      else if (e.t === 'auto') m.auto[e.id] = true;
      else if (e.t === 'offline') m.offline += e.uren;
      else if (e.t === 'magieMax') m.magieMax += e.plus;
      else if (e.t === 'start') for (const [k, v] of Object.entries(e.r)) m.start[k] = (m.start[k] || 0) + v;
      else if (e.t === 'startOpen') m.startOpen.push(e.d);
      else if (e.t === 'faseBij') m.faseMin += e.min;
      else if (e.t === 'verzamel') m.verzamel *= sx(e.x);
      else if (e.t === 'capD') for (const k of LM.OPSLAG_D[e.d] || []) m.capD[k] = (m.capD[k] || 1) * sx(e.x);
      else if (e.t === 'stevig') m.stevig *= sx(e.x);
      else if (e.t === 'autoKost') m.autoKost *= sx(e.x);
      else if (e.t === 'nachtBolX') m.nachtBolX *= sx(e.x);
      else if (e.t === 'capRes') m.capRes[e.res] = (m.capRes[e.res] || 1) * sx(e.x);
      else if (e.t === 'kostRes') for (const k of e.res) m.kostRes[k] = (m.kostRes[k] || 1) * sx(e.x);
      else if (e.t === 'faseHoog') m.faseHoog *= sx(e.x);
      else if (e.t === 'ketenIn') m.ketenIn *= sx(e.x);
      else if (e.t === 'upKost') m.upKost *= sx(e.x);
      else if (e.t === 'offlineEff') m.offlineEff += e.plus * s;
      else if (e.t === 'offlineMax') m.offlineMax += e.plus * s;
      else if (e.t === 'tev') m.tev[e.d] = (m.tev[e.d] || 0) + e.plus * s;
      else if (e.t === 'drukte') m.drukte += Math.floor(e.plus * s);
      else if (e.t === 'verband') m.verbandPlus += e.plus * s;
      else if (e.t === 'verbind') m.verbind += e.plus * s;
      else if (e.t === 'vondst') m.vondst += e.plus * s;
      else if (e.t === 'vondstX') m.vondstX *= sx(e.x);
      else if (e.t === 'licht') m.licht = e.sec / s;
      else if (e.t === 'lichtX') { m.lichtDuur *= sx(e.duur); m.lichtX *= sx(e.x); }
      else if (e.t === 'reis') m.reis *= sx(e.x);
      else if (e.t === 'rivier') m.rivier = true;
      else if (e.t === 'nova') m.novaX *= sx(e.x);
      else if (e.t === 'magieE') m.magieE *= sx(e.x);
      else if (e.t === 'offlineEnergie') m.offlineEnergie *= sx(e.x);
      else if (e.t === 'veyra') m.veyra = true;
      else if (e.t === 'tikX') m.tikX *= e.x;
      else if (e.t === 'tikRes') m.tikRes.push(...e.res);
      else if (e.t === 'ritme') m.ritme = true;
      else if (e.t === 'nachtmanden') m.nachtmanden = true;
      else if (e.t === 'tikLomari') m.tikLomari += e.plus;
      else if (e.t === 'tikSec') m.tikSec = Math.max(m.tikSec, e.sec);
      else if (e.t === 'mandSec') m.mandSec = Math.min(m.mandSec, e.sec);
      else if (e.t === 'herstel') m.herstel *= sx(e.x);
      else if (e.t === 'gebKans') m.gebKans *= sx(e.x);
      else if (e.t === 'gebKansT') m.gebKansT[e.id] = (m.gebKansT[e.id] || 1) * sx(e.x);
      else if (e.t === 'geenGeb') m.geenGeb[e.id] = true;
      else if (e.t === 'nacht') m.nacht += e.plus * s;
      else if (e.t === 'nachtTev') m.nachtTev += e.plus * s;
      else if (e.t === 'tevHerstel') m.tevHerstel *= sx(e.x);
      else if (e.t === 'schild') m.schild = true;
      else if (e.t === 'voorhoede') m.voorhoede = true;
      else if (e.t === 'bouwX') m.bouwX *= sx(e.x);
      else if (e.t === 'tevAlle') m.tevAlle += e.plus * s;
      else if (e.t === 'runeKost') m.runeKost *= sx(e.x);
      else if (e.t === 'openWegen') m.openWegen = true;
      else if (e.t === 'ketenPlant') m.ketenPlant *= sx(e.x);
      else if (e.t === 'tocht') m.tocht += e.plus;
      else if (e.t === 'alles') m.alles *= sx(e.x);
      else if (e.t === 'nachtTik') m.nachtTik *= e.x;
      else if (e.t === 'lichtVaak') m.lichtVaak *= e.x;
      else if (e.t === 'gaveDuur') m.gaveDuur *= e.x;
      else if (e.t === 'bedX') m.bedX *= e.x;
      else if (e.t === 'doelPlus') m.doelPlus += e.plus;
      else if (e.t === 'helpers') { m.helpPer = Math.max(m.helpPer, e.per); m.helpMax += e.max; }
      else if (e.t === 'helpMax') m.helpMax *= e.x;
      else if (e.t === 'hongerF') m.hongerF = Math.max(m.hongerF, e.x);
      else if (e.t === 'tochtBuit') m.tochtBuit *= e.x;
      else if (e.t === 'ambKost') m.ambKost *= e.x;
      else if (e.t === 'resD') m.resD[e.d + ':' + e.res] = (m.resD[e.d + ':' + e.res] || 1) * e.x;
      else if (e.t === 'reliekX') m.reliekX *= e.x;
      else if (e.t === 'tochtX') m.tochtX *= e.x;
      else if (e.t === 'startFase') m.startFase.push(e);
      else if (e.t === 'starHalf') m.starHalf += e.n;
      else if (e.t === 'startGave') m.startGave.push(e.id);
      else if (e.t === 'beproefS') m.beproefS *= e.x;
      else if (e.t === 'starKost') m.starKost *= e.x;
      else if (e.t === 'verbindX') m.verbindX *= e.x;
      else if (e.t === 'steenKeten') m.steenKeten *= e.x;
      else if (e.t === 'vondstOri') m.vondstOri += e.plus;
      else if (e.t === 'bouwD') m.bouwD[e.d] = (m.bouwD[e.d] || 1) * sx(e.x);
    };
    const ids = [...Object.keys(S.up).filter(k => S.up[k]), ...(bep(S, 'stam') ? [] : Object.keys(S.star).filter(k => S.star[k]))];
    for (const e of ringFx(S)) zet(e);   // Jaarringen: mijlpalen en Ringboom
    if (!bep(S, 'stam')) for (const e of starDoorFx(S)) zet(e);   // doorlopende Sterrenstam-knopen
    for (const id in S.beproefKlaar || {}) for (const e of D.BEPROEF[id].fx) zet(e, m.beproefS);   // Beloningen van Beproevingen
    for (const [k, t] of Object.entries(S.kennis || {})) if (t > 0 && D.KENNIS[k]) zet(D.KENNIS[k].fx(t));   // Woudkennis
    const geenGaven = bep(S, 'lomari');
    for (const id of ids) for (const e of fx(id)) if (!e.als || plek(S, e.als[0]) === e.als[1]) zet(e);   // als = [Lomari, district]: werkt alleen zolang die Lomari daar staat
    for (const [k, v] of Object.entries(S.vondstBonus || {})) m.res[k] = (m.res[k] || 1) * (1 + v);
    // Rikilari: Uitkijkplatforms zien verborgen plekken, Hangpaden korten de reistijd in
    m.vondst += D.RIKI.uitkijk * Math.min(S.n.uitkijk || 0, D.RIKI.uitkijkMax);
    m.reis *= 1 - Math.min(D.RIKI.hangpadMax, D.RIKI.hangpad * (S.n.hangpad || 0));
    // Lomari (canon): per Lomari één bonussoort. Gave (alleen als ingezet: 100% thuis, elders 40%, Koro overal 100%),
    // upgradeknopen, Reliek en een lopende vaardigheid tellen op tot één percentage p; daarna werkt fx(p) één keer.
    m.lomP = lomP(S);
    for (const def of LM.L) { const p = m.lomP[def.id]; if (p > 0) for (const e of def.fx(p)) zet(e); }
    if (!m.licht && S.open.includes('Rikilari')) m.licht = C.lichtSec;   // lichtbollen boven Rikilari
    m.novaX *= 1 + D.JAAR.nova * (S.jaar || 0);   // Jaarringen
    // Bronwerk: elke 5e trede +5% Nova
    m.novaX *= (1 + D.BRONWERK.nova) ** Math.floor((S.bronwerk?.t || 0) / D.BRONWERK.novaElk);
    // Gebieden: bonus als hun Lomari er staan
    if (plek(S, 'nira') === 'Valunari') m.dist.Valunari = (m.dist.Valunari || 1) * 2;
    m.kroveliAlles = ['piko', 'kavo'].some(id => plek(S, id) === 'Kroveli');
    const wortel = ['veyra', 'varo', 'elomi'].filter(id => plek(S, id) === 'Lomaruun').length;
    if (wortel) m.dist.Lomaruun = (m.dist.Lomaruun || 1) * (1 + .25 * wortel);
    // Verbanden
    const lijst = verbindingen(S);
    m.rivier = !bep(S, 'verband') && LM.V.some(v => v.id === 'rivier' && !v.b && verbandActief(S, v, false, lijst));
    for (const v of LM.V) if (!bep(S, 'verband') && verbandActief(S, v, m.rivier, lijst)) {
      m.verbanden.push(v.id);
      if (!v.b && v.fx) for (const e of v.fx) zet(e, 1 + m.verbandPlus);
    }
    if (bep(S, 'onrust')) m.gebKans *= 3;
    if (bep(S, 'traag')) m.bouwX *= 3;
    if (bep(S, 'schuur')) m.opslag *= .5;
    if (!bep(S, 'ruw')) for (const k in S.amb || {}) m.res[k] = (m.res[k] || 1) * D.AMB.stap ** S.amb[k];   // Ambachten
    return m;
  }

  // Tevredenheid en verbindingen per district
  function tevredenheid(S, d, m = mods(S)) {
    const over = Math.max(0, inDistrict(S, d).length - (C.drukteGrens + m.drukte));
    const dip = (S.geb || []).filter(g => g.tev && g.d === d).length * BAL.gebTev * (m.schild ? .5 : 1);
    return 100 + (m.tev[d] || 0) + m.tevAlle + Math.min(C.zangTevMax, C.zangTev * S.n.zangplek) - over * C.druktePerLomari
      + (isNacht(S) ? m.nachtTev : 0) - dip;
  }
  // Dag en nacht: S.klok loopt alleen als je speelt (en offline door, zonder nacht-effect)
  const isNacht = S => bep(S, 'nacht') || ((S.klok || 0) % BAL.dagSec) >= BAL.dagSec * (1 - BAL.nachtDeel);
  const nachtF = (S, m) => !m.geenNacht && isNacht(S) ? Math.min(1, BAL.nachtProd + m.nacht) : 1;
  // Per gebouw: nachtgebouwen (Zangplek, Ontmoetingsboom, Nevelvangers) werken 's nachts juist beter
  const nachtB = (S, b, m) => m.geenNacht ? 1 : !B[b].nacht ? nachtF(S, m) : isNacht(S) ? BAL.nachtGebNacht + m.nacht : BAL.nachtGebDag;
  const stilF = (S, b, m) => (S.geb || []).some(g => g.b === b) ? (m.schild ? .5 : 0) : 1;
  function dagInfo(S) {
    const t = (S.klok || 0) % BAL.dagSec, grens = BAL.dagSec * (1 - BAL.nachtDeel), nacht = t >= grens;
    const deel = nacht ? 'nacht' : t < BAL.schemerSec ? 'ochtend' : t >= grens - BAL.schemerSec ? 'avond' : 'dag';
    // donker: 0 overdag tot 1 in de nacht, geleidelijk door ochtend en avond; gloed: warm licht in de avond
    const donker = nacht ? 1 : deel === 'ochtend' ? 1 - t / BAL.schemerSec : deel === 'avond' ? (t - grens + BAL.schemerSec) / BAL.schemerSec * .6 : 0;
    const gloed = deel === 'avond' ? Math.sin(Math.PI * (t - grens + BAL.schemerSec) / BAL.schemerSec) : deel === 'ochtend' ? .5 * Math.sin(Math.PI * t / BAL.schemerSec) : 0;
    return { nacht, deel, donker, gloed, nr: Math.floor((S.klok || 0) / BAL.dagSec) + 1, rest: nacht ? BAL.dagSec - t : grens - t };
  }
  const tevFactor = (S, d, m) => Math.min(C.tevMax, Math.max(C.tevMin, tevredenheid(S, d, m))) / 100;
  function verbindFactor(S, d, m, lijst) {
    let n = lijst.filter(([a, b]) => a === d || b === d).length;
    if (m.openWegen) n += D.GEBIEDEN[d] ? echteOpen(S) : S.open.filter(x => D.GEBIEDEN[x]).length;
    if (m.rivier) n = d === 'Lomavii' ? S.open.length - 1 : Math.max(n, lijst.some(([a, b]) => (a === d && b === 'Lomavii') || (b === d && a === 'Lomavii')) ? n : n + (S.open.includes('Lomavii') ? 1 : 0));
    return 1 + n * (C.verbindPct * m.verbindX + m.verbind);
  }

  const achAantal = S => Object.values(S.ach).filter(Boolean).length;
  const brugTel = S => Math.min(S.n.brug, BAL.brugVol) + Math.max(0, S.n.brug - BAL.brugVol) * BAL.brugNa;   // Touwbruggen boven brugVol tellen half
  function globaal(S, m) {
    return (1 + m.brug * brugTel(S)) * (S.n.oudebron ? 1 + .05 * S.fase.oudebron : 1) * (1 + D.BRONWERK.prod * (S.bronwerk?.t || 0)) * (1 + D.JAAR.prod * (S.jaar || 0)) * 1.25 ** S.magie * (1 + BAL.novaPct * S.nova)
      * (1 + .01 * achAantal(S)) * m.alles * (1 + m.perDistrict * S.open.length) * (m.geenNacht ? 1 : gaveX(S));
  }
  // Dezelfde factoren als globaal(), los, voor het overzicht "Je bonussen". Alleen wat iets doet.
  function bonusLijst(S, m = mods(S)) {
    const l = [
      ['Nova', `${S.nova} × +${Math.round(BAL.novaPct * 100)}%`, 1 + BAL.novaPct * S.nova],
      ['Flohara-resonantie', `${S.magie} × ×1,25`, 1.25 ** S.magie],
      ['Prestaties', `${achAantal(S)} × +1%`, 1 + .01 * achAantal(S)],
      ['Touwbruggen', `${S.n.brug} × +${Math.round(m.brug * 100)}%${S.n.brug > BAL.brugVol ? ` (boven ${BAL.brugVol} de helft)` : ''}`, 1 + m.brug * brugTel(S)],
      ['Werkliederen', `${S.open.length} districten × +${Math.round(m.perDistrict * 100)}%`, 1 + m.perDistrict * S.open.length],
      ['De oude bron', `fase ${S.fase.oudebron}`, S.n.oudebron ? 1 + .05 * S.fase.oudebron : 1],
      ['Bronwerk', `trede ${S.bronwerk?.t || 0}`, 1 + D.BRONWERK.prod * (S.bronwerk?.t || 0)],
      ['Jaarringen', `${S.jaar || 0}`, 1 + D.JAAR.prod * (S.jaar || 0)],
      ['Gave van het woud', 'loopt nu', gaveX(S)],
    ].filter(x => x[2] > 1.0001);
    return { lijst: l, totaal: l.reduce((a, x) => a * x[2], 1) };
  }
  const bedden = (S, m) => BAL.startBedden + BK.reduce((a, b) => a + S.n[b] * ((B[b].bed || 0) + (B[b].bed ? (m.bed[b] || 0) : 0)) * (B[b].bed ? 1 + BAL.faseBed * (S.fase[b] - 1) : 1) * m.bedX, 0);
  // Helpende handen: bewoners zonder baan helpen mee. Per 10% meer bewoners dan banen +helpPer·10 productie, hoogstens helpMax.
  // Gerekend als verhouding, zodat een nieuwe werkplek de bonus maar een klein beetje verlaagt. Helpers eten ook.
  const helpers = (bed, job, m) => m.helpPer > 0 && job > 0 ? Math.max(0, Math.min(bed - job, job * m.helpMax / m.helpPer)) : 0;
  const helpF = (bed, job, m) => 1 + (job > 0 ? helpers(bed, job, m) / job * m.helpPer : 0);
  const banen = S => BK.reduce((a, b) => a + S.n[b] * (B[b].w || 0), 0);
  // Opslag = basis + opslaggebouwen + een buffer van BAL.opslagUren productie, alles × opslagbonussen
  const cap = (S, k, m, R = rates(S, m)) => (RES[k].cap + BK.reduce((a, b) => a + (B[b].o?.[k] || 0) * (BAL.opslagGroei ** S.n[b] - 1) / (BAL.opslagGroei - 1), 0)
    + R.prod[k] * 3600 * BAL.opslagUren) * m.opslag * (m.capD[k] || 1) * (m.capRes[k] || 1)
    * (m.stevig > 1 && BK.some(b => B[b].p?.[k] && S.n[b] > 0 && S.fase[b] >= 4) ? m.stevig : 1);   // Stevige grond
  // Grondstof erbij: tot de opslaggrens; offline (m.geenCap) zonder grens. Wat al boven de grens zit, blijft staan.
  function vul(S, k, v, m, R) {
    const voor = S.r[k], na = Math.max(0, voor + v);
    S.r[k] = m.geenCap || v <= 0 ? na : Math.max(Math.min(voor, na), Math.min(cap(S, k, m, R), na));
    return S.r[k] - voor;
  }

  // Productie en verbruik per seconde. Ketens kunnen stilvallen zonder input.
  function rates(S, m = mods(S), dt = 1) {
    const g = globaal(S, m), bed = bedden(S, m), job = banen(S), lijst = verbindingen(S);
    const staff = (job ? Math.min(1, bed / job) : 1) * helpF(bed, job, m), hulp = helpers(bed, job, m);
    const prod = {}, use = {}; RK.forEach(k => { prod[k] = 0; use[k] = 0; });
    const dF = {}; for (const d of [...Object.keys(D.DISTRICTS), ...Object.keys(D.GEBIEDEN)]) dF[d] = (m.dist[d] || 1) * tevFactor(S, d, m) * verbindFactor(S, d, m, lijst);
    const keten = [];
    for (const b of BK) {
      const x = B[b]; if (!x.p || !S.n[b]) continue;
      const f = S.n[b] * 2 ** (S.fase[b] - 1) * staff * g * BAL.productieSchaal * dF[x.d] * nachtB(S, b, m) * stilF(S, b, m) * runeGroeiX(S, b, m);
      if (x.kp) keten.push([b, f, x.kp, x.kc]);
      if (x.c) { keten.push([b, f, x.p, x.c]); continue; }
      const fi = x.instr ? D.instrF(S.r.instrument) : 1;
      for (const [k, v] of Object.entries(x.p)) prod[k] += v * f * fi * (m.res[k] || 1) * (m.resD[x.d + ':' + k] || 1);
    }
    use.voedsel += BAL.onderhoud * Math.min(bed, job + BAL.startBedden + hulp) * m.onderhoud;
    const ondF = D.onderdeelF(S.r.onderdeel || 0), mechF = D.mechanismeF(S.r.mechanisme || 0);
    for (const [b, f, xp, xc] of keten) {
      const x = B[b]; let ratio = 1; const kin = m.ketenIn * (x.d === 'Frikto' ? ondF : 1);
      for (const [k, v] of Object.entries(xc)) {
        const need = v * f * kin * dt, have = S.r[k] + (prod[k] - use[k]) * dt;
        ratio = Math.min(ratio, need > 0 ? Math.max(0, have / need) : 1);
      }
      for (const [k, v] of Object.entries(xc)) use[k] += v * f * kin * ratio;
      const plant = m.ketenPlant !== 1 && Object.keys(xc).some(k => ['hout', 'bladeren', 'lianen', 'voedsel'].includes(k)) ? m.ketenPlant : 1;
      const steen = xc.steen ? m.steenKeten : 1;
      for (const [k, v] of Object.entries(xp)) prod[k] += v * f * ratio * plant * steen * mechF * (m.res[k] || 1) * (m.resD[x.d + ':' + k] || 1);
    }
    const honger = S.r.voedsel <= 0 && prod.voedsel < use.voedsel;
    if (honger) RK.forEach(k => { if (k !== 'voedsel') prod[k] *= m.hongerF; });
    return { prod, use, staff, bed, job, honger, g, hulp };
  }

  function tick(S, dt, rendement = 1, m = mods(S)) {
    const R = rates(S, m, dt);
    bouwTick(S, dt); actTick(S, dt); if (!m.geenNacht) gaveTick(S, dt);
    for (const k of RK) {
      const eff = rendement * (m.geenNacht && k === 'energie' ? m.offlineEnergie : 1);
      const net = (R.prod[k] - R.use[k]) * eff;
      vul(S, k, net * dt, m, R);
      if (R.prod[k] > 0) {
        const gemaakt = R.prod[k] * eff * dt;
        S.earned += novaW(k) * gemaakt; (S.earnedPer = S.earnedPer || {})[k] = (S.earnedPer[k] || 0) + gemaakt;
        S.ooit[k] = (S.ooit[k] || 0) + gemaakt;
        if (k === 'energie') S.energieTot += gemaakt;
        if (k === 'hout') S.houtTot += gemaakt;
      }
    }
    return { m, R };
  }

  // ---------- prijzen ----------
  const rk = (m, k) => m.kost * (m.kostRes[k] || 1);
  const kostVan = (S, b, m = mods(S)) => Object.fromEntries(Object.entries(B[b].k).map(([k, v]) => [k, v * BAL.kostGroei ** S.n[b] * rk(m, k)]));
  function kostVanN(S, b, n, m = mods(S)) {
    const f = BAL.kostGroei ** S.n[b] * (BAL.kostGroei ** n - 1) / (BAL.kostGroei - 1);
    return Object.fromEntries(Object.entries(B[b].k).map(([k, v]) => [k, v * f * rk(m, k)]));
  }
  function maxN(S, b, m = mods(S)) {
    let n = 0; if (B[b].max) return Math.max(0, Math.min(B[b].max - S.n[b], kan(S, kostVanN(S, b, 1, m)) ? 1 : 0));
    while (n < 1000 && kan(S, kostVanN(S, b, n + 1, m)) && past(S, kostVanN(S, b, n + 1, m), m)) n++;
    return n;
  }
  const faseDrempel = (S, b, m) => BAL.faseBij[S.fase[b] - 1] - (S.fase[b] === 1 ? m.faseMin : 0);
  function faseKost(S, b, m = mods(S)) {
    const i = S.fase[b] - 1, base = B[b].k, waarde = Object.entries(base).reduce((a, [k, v]) => a + RES[k].waarde * v, 0);
    const c = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v * BAL.faseKostMult[i]]));
    for (const [k, f] of Object.entries(BAL.faseExtra[i])) c[k] = (c[k] || 0) + waarde * BAL.faseKostMult[i] * f / RES[k].waarde;
    const gp = D.gepolijstF(S.r.gepolijst || 0);   // gepolijste steen (Yomi): tot −20%
    for (const k in c) c[k] *= gp * m.faseKost * (i >= 1 ? m.faseHoog : 1) * (m.kostRes[k] || 1);
    Object.assign(c, BAL.faseZeldzaam[i] || {});   // vanaf fase 5 vaste zeldzame grondstoffen
    return c;
  }
  const faseKlaar = (S, b, m = mods(S)) => !!(B[b].p || B[b].bed) && S.fase[b] < BAL.faseMax && S.n[b] >= faseDrempel(S, b, m) && !bouwBezig(S, B[b].d);
  // Bouwtijd: een upgrade naar een hogere fase is pas klaar na de bouwtijd. Tot dan produceert het gebouw op de oude fase.
  const bouwBezig = (S, d) => (S.bouw || []).find(x => B[x.b].d === d) || null;
  const bouwTijd = (S, b, m = mods(S)) => Math.round(BAL.bouwSec[S.fase[b] - 1] * m.bouwX * (m.bouwD[B[b].d] || 1) * runeVlotX(S, b) * D.plankF(S.r.plank || 0));
  // Runen
  // Kale wanden: runen werken niet; gehaald: runen 25% sterker
  const runeSt = S => S.beproefKlaar?.wanden ? D.BEPROEF_RUNE : 1;
  // Rune van de nacht: 's nachts +80% (gemiddeld over een etmaal ~+24%, onder Eeuwige nacht altijd)
  const runeGroeiX = (S, b, m) => { const r = S.rune?.[b]; if (bep(S, 'wanden') || !(r === 'groei' || (r === 'nacht' && !m?.geenNacht && isNacht(S)))) return 1;
    return 1 + (r === 'groei' ? .5 : .8) * (S.zegel?.[b] ? D.ZEGEL.sterk : 1) * runeSt(S); };
  const runeVlotX = (S, b) => S.rune?.[b] === 'vlot' && !bep(S, 'wanden') ? 1 - (1 - (S.zegel?.[b] ? 1 / 3 : .5)) * runeSt(S) : 1;
  const runeKost = (S, r, m = mods(S)) => { const f = D.runeGroei ** Object.keys(S.rune || {}).filter(b => !S.zegel?.[b]).length;
    return Object.fromEntries(Object.entries(D.RUNE[r].kost).map(([k, v]) => [k, v * f * (k === 'kristal' ? m.runeKost : 1)])); };
  function zetRune(S, b, r) {
    if (!B[b].p || S.fase[b] < D.runeFase || S.rune?.[b] === r || S.zegel?.[b]) return false;
    S.rune = S.rune || {}; const oud = S.rune[b]; delete S.rune[b];
    const c = runeKost(S, r); if (!kan(S, c)) { if (oud) S.rune[b] = oud; return false; }
    betaal(S, c); S.rune[b] = r; return true;
  }
  // Harszegel en Nevelparels
  const zegelKost = S => Math.ceil(D.ZEGEL.kost * D.ZEGEL.groei ** Object.keys(S.zegel || {}).length);
  const zegelKan = (S, b) => !!S.rune?.[b] && !S.zegel?.[b] && S.r.kroonhars >= zegelKost(S);
  function zegel(S, b) { if (!zegelKan(S, b)) return false; S.r.kroonhars -= zegelKost(S); (S.zegel = S.zegel || {})[b] = true; return true; }
  const zichtKost = (S, b) => { if (bep(S, 'traag')) return Infinity; const x = (S.bouw || []).find(x => x.b === b); return x ? Math.max(1, Math.ceil(x.over / D.NEVEL.zichtSec)) : Infinity; };
  function nevelzicht(S, b) { const c = zichtKost(S, b); if (!(S.r.nevelparel >= c)) return false; S.r.nevelparel -= c; S.bouw.find(x => x.b === b).over = 0; bouwTick(S, 0); return true; }
  const badKost = S => Math.ceil(D.NEVEL.bad * D.NEVEL.badGroei ** (S.nevelbad || 0));
  const badKan = (S, id) => { const l = S.lom[id]; return !!l && l.band < C.bandMax && S.r.nevelparel >= badKost(S); };
  function nevelbad(S, id) { if (!badKan(S, id)) return false; S.r.nevelparel -= badKost(S); S.nevelbad = (S.nevelbad || 0) + 1; S.lom[id].band++; return true; }
  // Upgradebomen
  const punten = (S, id) => { const l = S.lom[id]; return l ? l.band - (l.boom || []).reduce((a, i) => a + LM.BOOM_KOST[i], 0) : 0; };
  function boomKan(S, id, i) {
    const l = S.lom[id]; if (!l || (l.boom || []).includes(i)) return false;
    if (i > 0 && !(l.boom || []).includes(i - 1)) return false;
    if (punten(S, id) < LM.BOOM_KOST[i]) return false;
    if (i === LM.MEESTER && !(S.r.wortelgloed >= LM.MEESTER_GLOED)) return false;
    return i !== LM.SLEUTEL || S.r.nevelparel >= LM.SLEUTEL_PAREL;
  }
  function koopKnoop(S, id, i) {
    if (!boomKan(S, id, i)) return false;
    if (i === LM.SLEUTEL) S.r.nevelparel -= LM.SLEUTEL_PAREL;
    if (i === LM.MEESTER) S.r.wortelgloed -= LM.MEESTER_GLOED;
    (S.lom[id].boom = S.lom[id].boom || []).push(i); return true;
  }
  // ---------- Gaven van het woud ----------
  const gaveX = S => S.gaveAan?.over > 0 ? D.GAVE[S.gaveAan.id].x : 1;
  function geefGave(S, id) {
    S.gave = S.gave || {}; if ((S.gave[id] || 0) >= D.GAVE_MAX) return false;
    S.gave[id] = (S.gave[id] || 0) + 1; (S.gaveNieuw = S.gaveNieuw || []).push(id); return true;
  }
  const gaveKan = (S, id) => (S.gave?.[id] || 0) > 0 && (!(S.gaveAan?.over > 0) || S.gaveAan.id === id);
  function zetGave(S, id) {
    if (!gaveKan(S, id)) return false;
    S.gave[id]--; S.gaveAan = { id, over: (S.gaveAan?.over > 0 ? S.gaveAan.over : 0) + D.GAVE[id].sec * mods(S).gaveDuur }; return true;
  }
  const gavePrijs = (S, id) => { const [k, v] = D.GAVE[id].koop; return [k, Math.ceil(v * D.GAVE_KOOPGROEI ** (S.gaveKocht?.[id] || 0))]; };
  const gaveHeb = (S, k) => k === 'nova' ? S.nova - S.novaUit : S.r[k];
  const gaveKoopKan = (S, id) => { const [k, v] = gavePrijs(S, id); return (S.gave?.[id] || 0) < D.GAVE_MAX && gaveHeb(S, k) >= v; };
  function koopGave(S, id) {
    if (!gaveKoopKan(S, id)) return false; const [k, v] = gavePrijs(S, id);
    if (k === 'nova') S.novaUit += v; else S.r[k] -= v;
    S.gaveKocht = S.gaveKocht || {}; S.gaveKocht[id] = (S.gaveKocht[id] || 0) + 1;
    S.gave[id] = (S.gave[id] || 0) + 1; return true;
  }
  function gaveTick(S, dt) { if (S.gaveAan) { S.gaveAan.over -= dt; if (S.gaveAan.over <= 0) S.gaveAan = null; } }

  function bouwTick(S, dt) {
    if (!S.bouw?.length) return;
    for (const x of S.bouw) x.over -= dt;
    for (const x of S.bouw.filter(x => x.over <= 0)) { S.fase[x.b]++; (S.bouwKlaar = S.bouwKlaar || []).push(x.b); geefGave(S, 'groei'); }
    S.bouw = S.bouw.filter(x => x.over > 0);
  }
  function actTick(S, dt) {
    for (const [id, a] of Object.entries(S.act || {})) { a.over = Math.max(0, a.over - dt); a.cd = Math.max(0, a.cd - dt); a.ucd = Math.max(0, (a.ucd || 0) - dt); if (!a.over && !a.cd && !a.ucd) delete S.act[id]; }
  }
  // Een vaardigheid gebruiken (canon): actief +50% op de eigen bonussoort, 30 s, afkoeltijd 5 min;
  // ultiem (vanaf Band 20) +100%, 60 s, afkoeltijd 30 min. Sommige doen daarnaast meteen iets (LM.ACT[id].direct).
  function actKan(S, id, ult) {
    const l = S.lom[id], a = S.act?.[id] || {}; if (!l || !plek(S, id) || bep(S, 'lomari')) return false;
    if (ult) return l.band >= C.ultBand && !(a.ucd > 0) && !(a.over > 0);
    return !(a.cd > 0) && !(a.over > 0);
  }
  function gebruik(S, id, ult = false) {
    if (!actKan(S, id, ult)) return null;
    const A = LM.ACT[id], a = (S.act = S.act || {})[id] = S.act[id] || { over: 0, cd: 0, ucd: 0 }, uit = {};
    if (ult) a.ucd = C.ultCd; else a.cd = C.actCd;
    a.ult = ult; a.over = ult ? C.ultDuur : C.actDuur;
    const m = mods(S), p = ult ? C.ultP : C.actP;
    const vind = (kans, mech) => { if (S.vondsten.length >= C.vondstMax || Math.random() >= kans) return 0;
      const opties = RK.filter(k => !RES[k].zeldzaam && (k !== 'energie' || S.open.includes('Voelari')));
      S.vondsten.push(mech ? { res: 'gereedschap', mech: true } : { res: opties[Math.floor(Math.random() * opties.length)] }); S.vondstTot++; return 1; };
    if (A.direct === 'vondst') uit.vondsten = vind(m.vondst * m.vondstX, false);
    else if (A.direct === 'mech') uit.vondsten = vind(m.vondstOri * m.vondstX, true);
    else if (A.direct === 'bouw') { for (const x of S.bouw || []) x.over /= 1 + p; uit.bouw = (S.bouw || []).length; }
    else if (A.direct === 'herstel') { for (const g of S.geb || []) g.over /= 1 + p; uit.geb = (S.geb || []).length; }
    else if (A.direct === 'tocht') { const t = opTocht(S); for (const x of t) S.lom[x].tocht.over /= 1 + p; uit.tocht = t.length; }
    else if (A.direct === 'reliek') { const t = opTocht(S); for (const x of t) S.lom[x].tocht.piko = Math.max(S.lom[x].tocht.piko || 0, p); uit.tocht = t.length; }
    return uit;
  }
  // Band boven de 30: de XP loopt door, en elke volgende Band kost Wortelgloed
  const doorbreekKan = (S, id) => { const l = S.lom[id]; return !!l && l.band >= C.bandMax && l.band < C.bandTop && l.xp >= xpNodig(l.band) && S.r.wortelgloed >= C.bandWortel; };
  function doorbreek(S, id) { if (!doorbreekKan(S, id)) return false; const l = S.lom[id]; S.r.wortelgloed -= C.bandWortel; l.xp -= xpNodig(l.band); l.band++; return true; }
  function helpBouw(S, b) {   // tikken helpt bouwen: elke tik 1% van de bouwtijd (minstens 2 seconden)
    const x = (S.bouw || []).find(x => x.b === b); if (!x) return false;
    x.over -= Math.max(BAL.bouwTikMin, x.duur * BAL.bouwTik); if (x.over <= 0) bouwTick(S, 0); return true;
  }
  const kan = (S, c) => Object.entries(c).every(([k, v]) => S.r[k] >= v - 1e-9);
  const past = (S, c, m = mods(S)) => Object.entries(c).every(([k, v]) => cap(S, k, m) >= v);
  const betaal = (S, c) => { for (const [k, v] of Object.entries(c)) S.r[k] = Math.max(0, S.r[k] - v); };
  const upKost = (S, u, m = mods(S)) => Object.fromEntries(Object.entries(u.k).map(([k, v]) => [k, v * m.upKost]));
  const magieKost = (S, m = mods(S)) => { const c = D.magieKost(S.magie); return { kristal: c.kristal * m.upKost, energie: c.energie * m.upKost * m.magieE }; };

  // auto: vanzelf gekocht (Teruggewonnen maakt dat goedkoper)
  const autoX = (c, m) => { if (m.autoKost < 1) for (const k in c) c[k] *= m.autoKost; return c; };
  function koop(S, b, n = 1, auto = false) {
    const m = mods(S); if (!S.open.includes(B[b].d)) return false;
    if (B[b].max && S.n[b] + n > B[b].max) return false;
    const c = kostVanN(S, b, n, m); if (auto) autoX(c, m); if (!kan(S, c)) return false;
    betaal(S, c); S.n[b] += n; return true;
  }
  function groei(S, b, auto = false) {
    const m = mods(S); if (!faseKlaar(S, b, m)) return false;
    const c = faseKost(S, b, m); if (auto) autoX(c, m); if (!kan(S, c)) return false;
    betaal(S, c); const t = bouwTijd(S, b, m); S.bouw = S.bouw || [];
    if (t <= 0) { S.fase[b]++; geefGave(S, 'groei'); } else S.bouw.push({ b, over: t, duur: t });
    return true;
  }
  function openDistrict(S, d) {
    if (S.open.includes(d) || !D.DISTRICTS[d]) return false; const c = D.DISTRICTS[d].open;
    if (!kan(S, c)) return false; betaal(S, c); S.open.push(d); return true;
  }

  // ---------- upgrades ----------
  const totaal = S => BK.reduce((a, b) => a + S.n[b], 0);
  function eisOk(S, e) {
    if (!e) return true;
    if (e.u && !e.u.every(u => S.up[u])) return false;
    if (e.b && S.n[e.b[0]] < e.b[1]) return false;
    if (e.d && !S.open.includes(e.d)) return false;
    if (e.tot && totaal(S) < e.tot) return false;
    if (e.tik && (S.tikken || 0) < e.tik) return false;
    if (e.lom && Object.keys(S.lom || {}).length < e.lom) return false;
    if (e.b2 && S.n[e.b2[0]] < e.b2[1]) return false;
    if (e.heeft && !S.lom?.[e.heeft]) return false;
    return true;
  }
  function eisTekst(e) {
    const t = [];
    if (e?.u) t.push(e.u.map(u => D.U.find(x => x.id === u).naam).join(' + '));
    if (e?.b) t.push(`${e.b[1]}× ${B[e.b[0]].naam}`);
    if (e?.d) t.push(`${e.d} open`);
    if (e?.tot) t.push(`${e.tot} gebouwen`);
    if (e?.tik) t.push(`${e.tik} keer getikt`);
    if (e?.lom) t.push(`${e.lom} Lomari ontmoet`);
    if (e?.b2) t.push(`${e.b2[1]}× ${B[e.b2[0]].naam}`);
    if (e?.heeft) t.push(`${LM.L.find(l => l.id === e.heeft).naam} ontmoet`);
    return t.join(', ');
  }
  function koopUpgrade(S, id) {
    const u = D.U.find(x => x.id === id), c = upKost(S, u);
    if (S.up[id] || !eisOk(S, u.eis) || !kan(S, c)) return false;
    betaal(S, c); S.up[id] = true; return true;
  }
  // Ambachten
  const ambMax = k => RES[k].zeldzaam ? D.AMB.zeldzaamMax : D.AMB.max;
  const ambTrede = (S, k) => S.amb?.[k] || 0;
  const ambOpen = (S, k) => !!D.AMBACHT[k] && S.n[D.AMBACHT[k].b] >= D.AMBACHT[k].open;
  const ambKost = (S, k, m = mods(S)) => Object.fromEntries(Object.entries(D.ambKost(k, ambTrede(S, k))).map(([r, v]) => [r, v * m.upKost * m.ambKost]));
  function koopAmb(S, k) {
    if (!ambOpen(S, k) || ambTrede(S, k) >= ambMax(k)) return false; const c = ambKost(S, k);
    if (!kan(S, c)) return false; betaal(S, c); (S.amb = S.amb || {})[k] = ambTrede(S, k) + 1; return true;
  }
  const magieOpen = S => S.open.includes('Voelari') && S.magie < mods(S).magieMax;
  function koopMagie(S) {
    if (!magieOpen(S)) return false; const c = magieKost(S);
    if (!kan(S, c)) return false; betaal(S, c); S.magie++; return true;
  }

  // ---------- verzamelen en automatisering ----------
  // Wat één tik oplevert (zonder het toe te passen)
  function tikWaarde(S, m = mods(S), x = 1) {
    const R = rates(S, m), ingezet = Object.keys(S.lom || {}).filter(id => plek(S, id)).length, uit = {};
    const f = m.verzamel * m.tikX * (1 + m.tikLomari * ingezet) * x * (isNacht(S) ? BAL.nachtTik * m.nachtTik : 1);
    const sec = m.tikSec / (1 + totaal(S) / BAL.tikDemp);   // hoe groter het dorp, hoe kleiner het deel dat een tik bijdraagt
    for (const k of ['hout', 'bladeren', ...m.tikRes]) uit[k] = Math.max(BAL.tikMin, R.prod[k] * sec) * f;
    return uit;
  }
  function verzamel(S, keer = 1, x = 1, geenCap = false) {
    if (bep(S, 'tik')) return {};
    const m = mods(S); m.geenCap = geenCap; const w = tikWaarde(S, m, x), uit = {};
    for (const [k, v0] of Object.entries(w)) {
      uit[k] = vul(S, k, v0 * keer, m);
      S.earned += uit[k] * novaW(k); (S.earnedPer = S.earnedPer || {})[k] = (S.earnedPer[k] || 0) + uit[k]; if (k === 'hout') S.houtTot += uit[k];
    }
    return uit;
  }
  // Automatisering staat aan als je hem hebt en hem niet zelf hebt uitgezet (Instellingen)
  function autoAan(S, id, m = mods(S)) { return !!m.auto[id] && !S.instel?.autoUit?.[id]; }
  function automatiseer(S, dt) {
    const m = mods(S), gedaan = [], a = id => autoAan(S, id, m);
    if (a('verzamel')) { S.verzamelT += dt; while (S.verzamelT >= m.mandSec) { S.verzamelT -= m.mandSec; verzamel(S, 1, BAL.mandX); } }
    if (a('wonen') && bedden(S, m) < banen(S) * (1 + (m.helpPer ? m.helpMax / m.helpPer : 0)) + 1) {
      for (const b of ['familie', 'nest']) if (S.open.includes(B[b].d) && koop(S, b, 1, true)) { gedaan.push(b); break; }
    }
    if (a('voedsel')) { const R = rates(S, m); if (R.prod.voedsel < R.use.voedsel * 1.05 && koop(S, 'bessen', 1, true)) gedaan.push('bessen'); }
    if (a('fase')) for (const b of BK) if (faseKlaar(S, b, m) && groei(S, b, true)) gedaan.push('fase ' + b);
    return gedaan;
  }

  // ---------- Lomari: vrijspelen, inzet, Band, vondsten, lichtbollen ----------
  function eisLomOk(S, e, m) {
    if (e.start) return true;
    if (e.gebouwen) return totaal(S) >= e.gebouwen;
    if (e.district) return S.open.includes(e.district);
    if (e.fase3) return BK.some(b => B[b].d === e.fase3 && S.fase[b] >= 3);
    if (e.bewoners) return bedden(S, m) >= e.bewoners;
    if (e.gebeurtenissen) return S.gebeurtenissen >= e.gebeurtenissen;
    if (e.gebouw) return S.n[e.gebouw[0]] >= e.gebouw[1];
    if (e.upgrades) return Object.values(S.up).filter(Boolean).length + S.magie >= e.upgrades;
    if (e.ooit) return (S.ooit[e.ooit[0]] || 0) >= e.ooit[1];
    if (e.vondsten) return S.vondstTot >= e.vondsten;
    if (e.districten) return echteOpen(S) >= e.districten;
    if (e.energie) return S.energieTot >= e.energie;
    return false;
  }
  function eisLomTekst(e) {
    if (e.start) return 'Vanaf het begin';
    if (e.gebouwen) return `${e.gebouwen} gebouwen`;
    if (e.district) return `${e.district} open`;
    if (e.fase3) return `Een gebouw in ${e.fase3} in groeifase 3`;
    if (e.bewoners) return `${e.bewoners} bewoners`;
    if (e.gebeurtenissen) return `${e.gebeurtenissen === 1 ? 'Eerste bosgebeurtenis' : e.gebeurtenissen + ' bosgebeurtenissen'} `;
    if (e.gebouw) return `Eerste ${B[e.gebouw[0]].naam}`;
    if (e.upgrades) return `${e.upgrades} upgrades gekocht`;
    if (e.ooit) return `${e.ooit[1].toLocaleString('nl-NL')} ${RES[e.ooit[0]].naam.toLowerCase()} gemaakt`;
    if (e.vondsten) return `${e.vondsten} verborgen plekken gevonden`;
    if (e.districten) return 'Alle zeven districten open';
    if (e.energie) return `${e.energie.toLocaleString('nl-NL')} Flohara-energie in één ronde`;
    return '';
  }
  function wijs(S, id, d) {
    const l = S.lom[id]; if (!l || l.d === d || l.tocht) return false;
    if (d && !S.open.includes(d)) return false;
    const m = mods(S);
    l.reis = l.d && d ? C.reisSec * m.reis : 0;   // van vrij naar een district of terug: direct; tussen districten: reistijd
    l.d = d || null; return true;
  }
  function lomTick(S, dt, m = mods(S), offline = false) {
    const ev = [];
    for (const def of LM.L) if (!S.lom[def.id] && eisLomOk(S, def.eis, m)) { S.lom[def.id] = { d: S.open.includes(def.d) ? def.d : null, xp: 0, band: 1, reis: 0 }; ev.push({ t: 'nieuw', id: def.id }); }
    for (const id in S.lom) {
      const l = S.lom[id];
      if (l.tocht) {   // op tocht: groeit gewoon in Band, zonder bonus voor gebouwen
        l.tocht.over -= dt;
        if (l.band < C.bandTop) l.xp += dt / 3600 * C.xpPerUur;
        if (l.tocht.over <= 0) ev.push(terug(S, id, m));
      } else {
        if (l.reis > 0) { l.reis = Math.max(0, l.reis - dt); continue; }
        if (!l.d || l.band >= C.bandTop) continue;
        const nGeb = BK.filter(b => B[b].d === l.d).reduce((a, b) => a + S.n[b], 0);
        l.xp += dt / 3600 * C.xpPerUur * (1 + C.xpPerGebouw * nGeb);
      }
      while (l.band < C.bandMax && l.xp >= xpNodig(l.band)) { l.xp -= xpNodig(l.band); l.band++; ev.push({ t: 'band', id, band: l.band }); }
      if (l.band >= C.bandMax) l.xp = Math.min(l.xp, xpNodig(l.band));
    }
    if (m.vondst > 0 || m.vondstOri > 0) {
      S.vondstT += dt;
      while (S.vondstT >= C.vondstSec) {
        S.vondstT -= C.vondstSec;
        if (S.vondsten.length < C.vondstMax && Math.random() < m.vondst * m.vondstX) {
          const opties = RK.filter(k => !RES[k].zeldzaam && (k !== 'energie' || S.open.includes('Voelari')));
          S.vondsten.push({ res: opties[Math.floor(Math.random() * opties.length)] }); S.vondstTot++; ev.push({ t: 'vondst' });
        }
        if (S.vondsten.length < C.vondstMax && Math.random() < m.vondstOri * m.vondstX) { S.vondsten.push({ res: 'gereedschap', mech: true }); S.vondstTot++; ev.push({ t: 'vondst', mech: true }); }
      }
    }
    if (!offline && m.licht > 0) {
      if (S.bol) { S.bol.over -= dt; if (S.bol.over <= 0) S.bol = null; }
      else { S.lichtT += dt; if (S.lichtT >= m.licht / m.lichtVaak / (isNacht(S) ? BAL.nachtLicht : 1)) { S.lichtT = 0; S.bol = { x: 8 + Math.random() * 84, y: 10 + Math.random() * 78, over: C.lichtDuur * m.lichtDuur }; } }
    }
    return ev;
  }
  // Tochten: een Lomari gaat op pad en komt terug met buit en soms een reliek
  const opTocht = S => Object.keys(S.lom || {}).filter(id => S.lom[id].tocht);
  const tochtKan = (S, id, m = mods(S)) => { const l = S.lom[id]; return !!l && !l.tocht && !bep(S, 'thuis') && opTocht(S).length < m.tocht; };
  function stuur(S, id, soort) {
    if (!D.TOCHT[soort] || !tochtKan(S, id)) return false;
    const l = S.lom[id]; l.reis = 0; l.tocht = { soort, over: D.TOCHT[soort].sec * mods(S).tochtX }; return true;
  }
  function terug(S, id, m) {
    const l = S.lom[id], T = D.TOCHT[l.tocht.soort], R = rates(S, m), buit = {};
    tel(S, 'tochtTot'); if (l.tocht.soort === 'ver') tel(S, 'verTot');
    const gids = !!l.tocht.gids, piko = 1 + (l.tocht.piko || 0); l.tocht = null;
    const thuis = LM.OPSLAG_D[lomDef(id).d] || [], soorten = thuis.length ? thuis : ['hout'];
    for (const k of soorten) if (R.prod[k] > 0) buit[k] = vul(S, k, R.prod[k] * T.sec * T.buit * m.tochtBuit, m, R);
    const n = S.reliek[id] || 0; let reliek = false;
    if (n < D.RELIEK_MAX && !bep(S, 'thuis') && Math.random() < T.reliek * (gids ? D.GIDS.reliekX : 1) * m.reliekX * piko) { S.reliek[id] = n + 1; reliek = true; }
    return { t: 'tocht', id, soort: T.naam, buit, reliek, trede: S.reliek[id] || 0 };
  }
  // Parelgids (Nevelparels), Harskern (Kroonhars) en Gloedoffer (Wortelgloed)
  const gidsKost = S => Math.ceil(D.GIDS.kost * D.GIDS.groei ** (S.gids || 0));
  const gidsKan = (S, id) => { const t = S.lom[id]?.tocht; return !!t && !t.gids && S.r.nevelparel >= gidsKost(S); };
  function gids(S, id) { if (!gidsKan(S, id)) return false; S.r.nevelparel -= gidsKost(S); S.gids = (S.gids || 0) + 1; const t = S.lom[id].tocht; t.gids = true; t.over = Math.max(1, t.over - D.GIDS.sec); return true; }
  const kernKost = (S, id) => { const n = S.reliek?.[id] || 0; return n >= D.RELIEK_MAX && n < D.RELIEK_TOP ? D.HARSKERN[n - D.RELIEK_MAX] : null; };
  const kernKan = (S, id) => { const k = kernKost(S, id); return k !== null && S.r.kroonhars >= k; };
  function harskern(S, id) { if (!kernKan(S, id)) return false; S.r.kroonhars -= kernKost(S, id); S.reliek[id]++; return true; }
  const gloedMax = () => Math.round(D.GLOED.max / D.GLOED.nova) * D.GLOED.per;
  const gloedX = S => 1 + Math.min(D.GLOED.max, Math.floor((S.gloed || 0) / D.GLOED.per) * D.GLOED.nova);
  function offer(S, alles) {
    const ruimte = gloedMax() - (S.gloed || 0), heb = Math.floor(S.r.wortelgloed / D.GLOED.per) * D.GLOED.per;
    const v = Math.min(ruimte, alles ? heb : D.GLOED.per); if (!(v > 0) || S.r.wortelgloed < v) return 0;
    S.r.wortelgloed -= v; S.gloed = (S.gloed || 0) + v; return v;
  }
  // Bronwerk: zeldzame grondstoffen inleggen in De oude bron (fase 5). Ingelegd blijft bewaard, ook na Hergroei.
  const bronwerkOpen = S => !!S.n.oudebron && S.fase.oudebron >= 5 && (S.bronwerk?.t || 0) < D.BRONWERK.max;
  function leg(S, k) {
    if (!bronwerkOpen(S)) return 0;
    const bw = S.bronwerk, kost = D.bronwerkKost(bw.t), v = Math.min(Math.floor(S.r[k]), kost[k] - (bw.in[k] || 0));
    if (!(v > 0)) return 0;
    S.r[k] -= v; bw.in[k] = (bw.in[k] || 0) + v;
    if (Object.entries(kost).every(([r, n]) => (bw.in[r] || 0) >= n)) { bw.t++; bw.in = {}; }
    return v;
  }
  function kiesVondst(S, i, keuze) {
    const v = S.vondsten[i]; if (!v) return null;
    S.vondsten.splice(i, 1);
    if (keuze === 'bonus') { S.vondstBonus[v.res] = (S.vondstBonus[v.res] || 0) + C.vondstBonus; return { bonus: v.res }; }
    const m = mods(S), R = rates(S, m), uit = {};
    for (const k of RK) if (R.prod[k] > 0) uit[k] = vul(S, k, R.prod[k] * C.vondstBuitSec, m, R);
    return { buit: uit };
  }
  function vangBol(S) {
    if (!S.bol) return null; S.bol = null; tel(S, 'bolTot'); if (isNacht(S)) tel(S, 'nachtBol');
    const m = mods(S), R = rates(S, m), opt = RK.filter(k => R.prod[k] > 0); if (!opt.length) return null;
    const k = opt[Math.floor(Math.random() * opt.length)], v = R.prod[k] * C.lichtBuitSec * m.lichtX * (isNacht(S) ? m.nachtBolX : 1);
    return { res: k, v: vul(S, k, v, m, R) };
  }

  // ---------- dag, nacht en bosgebeurtenissen (alleen als je speelt) ----------
  function startGeb(S, m) {
    const opties = [];
    for (const [id, x] of Object.entries(D.GEB)) {
      if (m.geenGeb[id] || (x.nacht && !isNacht(S))) continue;
      const doelen = x.tev ? S.open.filter(d => D.DISTRICTS[d] && !S.geb.some(g => g.tev && g.d === d))
        : x.doel.filter(b => S.n[b] > 0 && S.open.includes(B[b].d) && !S.geb.some(g => g.b === b) && (S.rune?.[b] !== 'rust' || bep(S, 'wanden') || bep(S, 'onrust')));
      if (doelen.length) opties.push([id, x, doelen, m.gebKansT[id] || 1]);
    }
    let r = Math.random() * opties.reduce((a, o) => a + o[3], 0);
    const o = opties.find(o => (r -= o[3]) < 0); if (!o) return null;
    const [id, x, doelen] = o, doel = doelen[Math.floor(Math.random() * doelen.length)];
    const rem = (S.r.remedie || 0) >= D.PRODUCT.remedie.per; if (rem) S.r.remedie -= D.PRODUCT.remedie.per;   // remedies: half zo lang
    const duur = Math.round(BAL.gebDuur * m.herstel / (x.tev ? m.tevHerstel : 1) * (rem ? D.PRODUCT.remedie.x : 1));
    S.gebeurtenissen = (S.gebeurtenissen || 0) + 1;
    const g = { k: S.gebeurtenissen, id, over: duur, duur, ...(rem ? { remedie: true } : {}), ...(x.tev ? { tev: true, d: doel } : { b: doel, d: B[doel].d }) };
    if (id === 'storm' && m.voorhoede) { const R = rates(S, m); g.buit = vul(S, 'hout', R.prod.hout * 3600, m, R); }
    S.geb.push(g); return g;
  }
  function wereld(S, dt, m = mods(S)) {
    const ev = [], wasNacht = isNacht(S);
    S.klok = (S.klok || 0) + dt; S.geb = S.geb || [];
    if (isNacht(S) !== wasNacht) { ev.push({ t: isNacht(S) ? 'nacht' : 'dag' }); if (isNacht(S)) { tel(S, 'nachtTot'); S.nachtTik = 0; } }
    for (const g of S.geb) g.over -= dt;
    for (const g of S.geb.filter(g => g.over <= 0)) { ev.push({ t: 'gebKlaar', g }); tel(S, 'gebTot'); if (Math.random() < D.GAVE_GEBKANS) geefGave(S, 'bloei'); }
    S.geb = S.geb.filter(g => g.over > 0);
    S.gebT = (S.gebT || 0) + dt;
    while (S.gebT >= BAL.gebSec) {
      S.gebT -= BAL.gebSec;
      if (totaal(S) >= BAL.gebVanaf && S.geb.length < BAL.gebMax && Math.random() < BAL.gebKans * m.gebKans) { const g = startGeb(S, m); if (g) ev.push({ t: 'geb', g }); }
    }
    return ev;
  }
  function help(S, k) {   // tikken op een gebeurtenis helpt: elke tik haalt een paar seconden van de duur af
    const g = (S.geb || []).find(g => g.k === k); if (!g) return null;
    g.over -= BAL.helpSec; if (g.over <= 0) { S.geb = S.geb.filter(x => x !== g); tel(S, 'gebTot'); if (Math.random() < D.GAVE_GEBKANS) geefGave(S, 'bloei'); return { klaar: true, g }; }
    return { klaar: false, g };
  }

  function stats(S) {
    const m = mods(S);
    return { tot: totaal(S), bedden: bedden(S, m), open: echteOpen(S), gebieden: S.open.length - echteOpen(S), maxFase: Math.max(...BK.map(b => S.fase[b])),
      hout: S.houtTot, magie: S.magie, runs: S.runs, nova: S.nova, lomari: Object.keys(S.lom).length, tikken: S.tikken || 0,
      t: S.tel || {}, jaar: S.jaar || 0, bron: S.bronwerk?.t || 0, beproef: Object.keys(S.beproefKlaar || {}).length, winter: !!S.beproefKlaar?.winter,
      f5d: Object.keys(D.DISTRICTS).filter(d => BK.some(b => B[b].d === d && S.n[b] > 0 && S.fase[b] >= 5)).length,
      band: Math.max(0, ...Object.values(S.lom).map(l => l.band || 0)), reliek: Math.max(0, ...Object.values(S.reliek || {})),
      verbandAlle: m.verbanden.length >= LM.V.length, stamVol: (S.jaar || 0) > 0 || D.STAR.every(x => x.extra || S.star[x.id]) };
  }
  // ---------- Woudkennis ----------
  const kennisKost = (S, k) => Math.ceil(D.KENNIS[k].basis * D.KENNIS_GROEI ** (S.kennis?.[k] || 0));
  const kennisOpen = S => S.open.includes('Voelari');
  function koopKennis(S, k) {
    if (!D.KENNIS[k] || !kennisOpen(S)) return false; const c = kennisKost(S, k); if (S.r.energie < c) return false;
    S.r.energie -= c; S.kennis = S.kennis || {}; S.kennis[k] = (S.kennis[k] || 0) + 1; return true;
  }
  // ---------- Dagelijkse doelen ----------
  const tel = (S, k, n = 1) => { S.tel = S.tel || {}; S.tel[k] = (S.tel[k] || 0) + n; };
  function weekDoel(S, week) {   // nieuwe week (maandag): één nieuw weekdoel
    if (S.week?.week === week) return S.week;
    const pot = Object.keys(D.WEEKDOEL).filter(k => !D.WEEKDOEL[k].kan || D.WEEKDOEL[k].kan(S)), k = pot[Math.floor(Math.random() * pot.length)];
    S.week = { week, k, n: D.WEEKDOEL[k].n, van: S.tel?.[k] || 0, op: false, gemeld: false };
    return S.week;
  }
  function haalWeek(S) { const w = S.week; if (!w || w.op || doelStand(S, w) < w.n) return false; w.op = true; S.nova += D.WEEK_NOVA; return true; }
  function dagDoelen(S, datum) {   // nieuwe dag: drie nieuwe doelen; de tellers lopen gewoon door, elk doel onthoudt de beginstand
    if (S.dag?.datum === datum) return S.dag;
    S.tel = S.tel || {};
    const pot = Object.keys(D.DOEL).filter(k => !D.DOEL[k].kan || D.DOEL[k].kan(S)), keuze = [];
    while (keuze.length < D.DOEL_AANTAL + mods(S).doelPlus && pot.length) keuze.push(pot.splice(Math.floor(Math.random() * pot.length), 1)[0]);
    S.dag = { datum, doelen: keuze.map(k => ({ k, n: D.DOEL[k].n, van: S.tel[k] || 0, op: false, gemeld: false })), bonus: false };
    return S.dag;
  }
  const doelStand = (S, d) => Math.min(d.n, (S.tel?.[d.k] || 0) - d.van);
  const doelKlaar = (S, d) => doelStand(S, d) >= d.n;
  // Een doelbeloning mag boven het maximum van 5 uitkomen: wat je verdiend hebt, raak je niet kwijt.
  const geefVrij = (S, id) => { S.gave = S.gave || {}; S.gave[id] = (S.gave[id] || 0) + 1; (S.gaveNieuw = S.gaveNieuw || []).push(id); };
  function haalDoel(S, i) {   // beloning ophalen: Groeigave, en bij het laatste van de drie ook een Bloeigave
    const d = S.dag?.doelen[i]; if (!d || d.op || !doelKlaar(S, d)) return false;
    d.op = true; geefVrij(S, 'groei');
    if (!S.dag.bonus && S.dag.doelen.every(x => x.op)) {
      S.dag.bonus = true; geefVrij(S, 'bloei');
      const gister = new Date(S.dag.datum + 'T12:00'); gister.setDate(gister.getDate() - 1);
      const r = S.reeks || { n: 0, laatst: null }; r.n = r.laatst === gister.toLocaleDateString('sv-SE') ? r.n + 1 : 1; r.laatst = S.dag.datum; S.reeks = r;
      if (r.n % D.REEKS_DAGEN === 0) { geefVrij(S, 'woud'); S.dag.reeksGave = true; }
    }
    return true;
  }
  function doelMeld(S) {   // net voltooide doelen, één keer
    const uit = []; for (const d of S.dag?.doelen || []) if (!d.gemeld && doelKlaar(S, d)) { d.gemeld = true; uit.push(d); }
    if (S.week && !S.week.gemeld && doelKlaar(S, S.week)) { S.week.gemeld = true; uit.push({ ...S.week, week: true }); } return uit;
  }
  function checkAch(S) {
    const st = stats(S), nieuw = [];
    for (const a of D.ACH) if (!S.ach[a.id] && a.test(st)) { S.ach[a.id] = true; nieuw.push(a); geefGave(S, 'groei'); }
    return nieuw;
  }

  // ---------- Hergroei ----------
  const hergroeiKlaar = S => S.energieTot >= BAL.hergroeiEnergie;
  const novaWacht = S => hergroeiKlaar(S) ? Math.floor(D.novaFormule(S.earned) * mods(S).novaX * gloedX(S)) : 0;
  const beproefOpen = S => S.runs >= D.BEPROEF_VANAF;
  // De lange winter (slotproef): pas te kiezen als alle andere Beproevingen gehaald zijn
  const slotOpen = S => Object.keys(D.BEPROEF).every(id => D.BEPROEF[id].slot || S.beproefKlaar?.[id]);
  const beproefKan = (S, id) => !!D.BEPROEF[id] && beproefOpen(S) && (!D.BEPROEF[id].slot || slotOpen(S));
  // Jaarring: kan als de hele Sterrenstam gegroeid is. Nova en Sterrenstam terug naar nul; ringen blijven.
  const jaarKlaar = S => D.STAR.every(s => s.extra || S.star[s.id]);   // de extra takken zijn niet nodig
  const jaarWacht = S => jaarKlaar(S) ? D.jaarFormule(S.nova) : 0;
  function jaarring(S) {
    const n = jaarWacht(S); if (n < 1) return null;
    let kern = 0; for (let i = (S.jaar || 0) + 1; i <= (S.jaar || 0) + n; i++) kern += i >= D.KERN_DUBBEL ? 2 : 1;   // Kernhout per nieuwe ring
    const T = nieuw({ ...S, nova: 0, novaUit: 0, star: {}, starLv: {}, jaar: (S.jaar || 0) + n, kern: (S.kern || 0) + kern, runs: S.runs + 1, beproefVolgende: null });
    for (let i = 0; i < 2; i++) geefGave(T, 'woud'); T.gaveNieuw = []; return T;
  }
  function hergroei(S, beproef = null) {
    const n = novaWacht(S); if (n < 1) return null;
    if (Date.now() - (S.rondeStart || Date.now()) < 864e5) tel(S, 'snel');
    const klaar = S.beproef ? { ...S.beproefKlaar, [S.beproef]: true } : S.beproefKlaar;   // ronde gehaald: beloning voor altijd
    const volgende = beproef && beproefKan(S, beproef) ? beproef : null;
    const T = nieuw({ ...S, nova: S.nova + n, runs: S.runs + 1, beproefKlaar: klaar, beproefVolgende: volgende }); for (let i = 0; i < 2; i++) geefGave(T, 'woud'); T.gaveNieuw = []; return T;
  }
  // Sterrenstam-prijs: Ringzaad maakt goedkoper; mijlpaal Bekend pad halveert de eerste knopen na een Jaarring
  function starKost(S, s, m = mods(S)) {
    const half = Object.values(S.star).filter(Boolean).length < m.starHalf ? .5 : 1;
    return Math.max(1, Math.ceil(s.k * m.starKost * half));
  }
  // Ringboom: knopen kopen met Kernhout
  const kernVrij = S => (S.kern || 0) - (S.kernUit || 0);
  function koopRing(S, id) {
    const s = D.RINGBOOM.find(x => x.id === id); S.ring = S.ring || {};
    if (!s || S.ring[id] || (s.eis && !S.ring[s.eis]) || kernVrij(S) < s.k) return false;
    S.kernUit = (S.kernUit || 0) + s.k; S.ring[id] = true; return true;
  }
  // Doorlopende knopen: geen einde, elk niveau duurder
  const starDoorPrijs = (S, s, m = mods(S)) => Math.max(1, Math.ceil(D.starDoorKost(s, S.starLv?.[s.id] || 0) * m.starKost));
  function koopStarDoor(S, id) {
    const s = D.STAR_DOOR.find(x => x.id === id), k = s && starDoorPrijs(S, s);
    if (!s || S.nova - S.novaUit < k) return false;
    S.starLv = S.starLv || {}; S.novaUit += k; S.starLv[id] = (S.starLv[id] || 0) + 1; return true;
  }
  function koopRingDoor(S, id) {
    const s = D.RING_DOOR.find(x => x.id === id); if (!s) return false;
    S.ringLv = S.ringLv || {}; const k = D.ringDoorKost(s, S.ringLv[id] || 0);
    if (kernVrij(S) < k) return false;
    S.kernUit = (S.kernUit || 0) + k; S.ringLv[id] = (S.ringLv[id] || 0) + 1; return true;
  }
  function koopStar(S, id) {
    const s = D.STAR.find(x => x.id === id);
    const k = starKost(S, s);
    if (S.star[id] || (s.eis && !S.star[s.eis]) || S.nova - S.novaUit < k) return false;
    S.novaUit += k; S.star[id] = true;
    for (const e of s.fx) if (e.t === 'startOpen' && !S.open.includes(e.d)) S.open.push(e.d);   // gebied direct open
    return true;
  }

  // Offline: in stappen doorrekenen, met rendement en limiet. Band en vondsten lopen door.
  function offline(S, sec) {
    const m = mods(S), limiet = Math.min(24, m.offline), eff = Math.min(sec, limiet * 3600), voor = { ...S.r }, rend = Math.min(m.offlineMax, BAL.offlineRendement + m.offlineEff);
    const stappen = Math.max(1, Math.min(60, Math.ceil(eff / 60))), vondstVoor = S.vondstTot, ev = [];
    S.geb = []; S.gebT = 0;   // gebeurtenissen lossen zich op terwijl je weg bent; er komen geen nieuwe
    for (let i = 0; i < stappen; i++) { const mm = mods(S); mm.geenNacht = true; mm.geenCap = true; tick(S, eff / stappen, rend, mm); ev.push(...lomTick(S, eff / stappen, mm, true)); }
    S.klok = (S.klok || 0) + sec;
    if (m.nachtmanden && autoAan(S, 'verzamel', m)) verzamel(S, Math.floor(eff / m.mandSec) * rend, BAL.mandX, true);
    const winst = {}; RK.forEach(k => winst[k] = S.r[k] - voor[k]);
    return { sec, eff, winst, limiet, rend, vondsten: S.vondstTot - vondstVoor, ev };
  }

  // Productie per stuk van een gebouw, met alle bonussen (voor de uitleg in het spel)
  function perStuk(S, b, m = mods(S)) {
    const x = B[b]; if (!x.p) return {};
    const lijst = verbindingen(S), bed = bedden(S, m), job = banen(S), staff = (job ? Math.min(1, bed / job) : 1) * helpF(bed, job, m);
    const f = 2 ** (S.fase[b] - 1) * staff * globaal(S, m) * nachtB(S, b, m) * stilF(S, b, m) * runeGroeiX(S, b, m) * BAL.productieSchaal * (m.dist[x.d] || 1) * tevFactor(S, x.d, m) * verbindFactor(S, x.d, m, lijst);
    const fi = x.instr && !x.c ? D.instrF(S.r.instrument) : 1, st = x.c?.steen ? m.steenKeten : 1, mf = D.mechanismeF(S.r.mechanisme || 0);
    return Object.fromEntries([...Object.entries(x.p), ...Object.entries(x.kp || {})].map(([k, v]) => [k, v * f * (x.kp?.[k] ? mf : fi * st * (x.c ? mf : 1)) * (m.res[k] || 1) * (m.resD[x.d + ':' + k] || 1)]));
  }
  function waardeRate(S, m = mods(S)) { const R = rates(S, m); return RK.reduce((a, k) => a + RES[k].waarde * (R.prod[k] - R.use[k]), 0); }

  return { RK, BK, nieuw, mods, rates, tick, cap: (S, k, R) => { const m = mods(S); return cap(S, k, m, R || rates(S, m)); }, kostVan, kostVanN, maxN, faseKost, faseKlaar,
    faseDrempel: (S, b) => faseDrempel(S, b, mods(S)), kan, past, koop, groei, openDistrict, eisOk, eisTekst, koopUpgrade, upKost, magieKost,
    kennisKost, kennisOpen, koopKennis, tel, weekDoel, haalWeek, dagDoelen, doelStand, doelKlaar, haalDoel, doelMeld, gaveX, gaveKan, zetGave, geefGave, gavePrijs, gaveKoopKan, koopGave,
    novaW, bonusLijst: S => bonusLijst(S), magieOpen, koopMagie, ambMax, ambTrede, ambOpen, ambKost, koopAmb, verzamel, automatiseer, autoAan, stats, checkAch, hergroeiKlaar, novaWacht, hergroei, koopStar, offline,
    waardeRate, perStuk, tikWaarde, offlineInfo: S => { const m = mods(S); return { rend: Math.min(m.offlineMax, BAL.offlineRendement + m.offlineEff), limiet: Math.min(24, m.offline), manden: !!(m.nachtmanden && autoAan(S, 'verzamel', m)) }; }, globaal: S => globaal(S, mods(S)), bedden: S => bedden(S, mods(S)), banen, totaal, achAantal,
    lomDef, lomDelen, plek, wijs, lomTick, kiesVondst, vangBol, xpNodig, eisLomOk: (S, e) => eisLomOk(S, e, mods(S)), eisLomTekst,
    jaarKlaar, jaarWacht, jaarring, starKost, kernVrij, koopRing, starDoorPrijs, koopStarDoor, koopRingDoor, beproefOpen, beproefKan, slotOpen, bronwerkOpen, leg, actKan, gebruik, doorbreekKan, doorbreek, opTocht, tochtKan: (S, id) => tochtKan(S, id), stuur,
    runeKost: (S, r) => runeKost(S, r, mods(S)), zetRune, zegelKost, zegelKan, zegel, zichtKost, nevelzicht, badKost, badKan, nevelbad, gidsKost, gidsKan, gids, kernKost, kernKan, harskern, gloedMax, gloedX, offer, punten, boomKan, koopKnoop,
    wereld, help, dagInfo, isNacht, bouwBezig, bouwTijd: (S, b) => bouwTijd(S, b, mods(S)), helpBouw,
    tevredenheid: (S, d) => tevredenheid(S, d, mods(S)), verbindingen, verbandActief: (S, v) => { const m = mods(S); return m.verbanden.includes(v.id); }, inDistrict };
})();
