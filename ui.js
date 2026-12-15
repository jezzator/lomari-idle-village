/* Lomari: Idle Village — interface. Leest DATA, rekent via ENGINE. */
{
const D = window.DATA, E = window.ENGINE, LM = window.LOM, { RES, B, BAL } = D;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SLEUTEL = 'lomari-idle-v1';
const DKLEUR = { Takelom: '#b5483a', Rikilari: '#3d5f9a', Lomavii: '#4f7d3a', Dorukha: '#7a5a3a', Moloro: '#2f7a76', Frikto: '#45478a', Voelari: '#7b4f9e', Valunari: '#3f8aa0', Kroveli: '#c8902e', Lomaruun: '#a8432a' };

// ---------- getallen ----------
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx'];
function fmt(x) {
  if (!isFinite(x)) return '∞';
  const a = Math.abs(x);
  if (a < 10000) return Math.floor(x).toLocaleString('nl-NL');
  const e = Math.min(SUF.length - 1, Math.floor(Math.log10(a) / 3));
  if (e >= SUF.length - 1 && a >= 1e24) return x.toExponential(2).replace('.', ',');
  return (x / 10 ** (e * 3)).toFixed(1).replace('.', ',') + SUF[e];
}
function fmtR(x) {
  const a = Math.abs(x);
  if (a === 0) return '0';
  if (a < .01) return x.toPrecision(2).replace('.', ',');
  if (a < 1) return x.toFixed(2).replace('.', ',');
  if (a < 100) return x.toFixed(1).replace('.', ',');
  return fmt(x);
}
function duur(s) {
  s = Math.floor(s); const d = Math.floor(s / 86400), u = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return d ? `${d} d ${u} u` : u ? `${u} u ${m} m` : m ? `${m} m ${s % 60} s` : `${s} s`;
}
const ico = k => window.ART ? ART.res(k) : `<i style="background:${RES[k].kleur}"></i>`;
const kost = c => Object.entries(c).map(([k, v]) => `<span class="kc" data-r="${k}" data-v="${v}">${ico(k)}${fmt(v)} ${RES[k].naam.toLowerCase()}</span>`).join('');

// ---------- knoppen ----------
// Alle knopafbeeldingen staan in knoppen/<naam>_<toestand>.png. Een knop krijgt data-knop="<naam>";
// CSS kiest dan normaal / geselecteerd (aria-selected of .aan) / vergrendeld (disabled). Nieuwe knop = naam hier toevoegen.
const KNOPPEN = ['nav_dorp', 'nav_lomari', 'nav_gebieden', 'nav_taken', 'nav_meer', 'nav_sterrenstam', 'actie_verzamelen', 'actie_bouwen', 'actie_upgraden', 'actie_toewijzen'];
{ const st = document.createElement('style'); st.textContent = KNOPPEN.map(k => `[data-knop=${k}]{--kn:url(knoppen/${k}_normaal.png);--kg:url(knoppen/${k}_geselecteerd.png);--kv:url(knoppen/${k}_vergrendeld.png)}`).join('');
  document.head.append(st); }
// Navigatie: welke navigatieknop hoort bij welk paneel (Meer bundelt Upgrades, Sterrenstam en Instellingen).
const NAV = { dorp: 'dorp', lomari: 'lomari', gebieden: 'gebieden', prest: 'prest', meer: 'meer', upgrades: 'upgrades', stam: 'stam', instel: 'meer' };
const akKnop = (k, attr, label, onder = '') => `<span class="akw"><button class="ak" data-knop="actie_${k}" ${attr} aria-label="${label}"></button>${onder}</span>`;
function navSel() { const n = ladeOpen ? NAV[tab] : 'dorp'; $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === n)); }

// ---------- state ----------
let minOud = {}, minToast = {};
let flits = null, faseMoment = null, testUit = '', testBezig = false, S, tab = 'dorp', sel = 'Takelom', modus = 1, sig = '', melding = [];
function laad() {
  try { const x = JSON.parse(localStorage.getItem(SLEUTEL)); if (x && x.v === 1) return herstel(x); } catch (e) {}
  return E.nieuw();
}
function herstel(x) {
  const S0 = E.nieuw(); const S1 = Object.assign(S0, x);
  for (const k of ['lom', 'ooit', 'vondstBonus']) S1[k] = S1[k] || {}; S1.vondsten = S1.vondsten || []; S1.vondstTot = S1.vondstTot || 0; S1.vondstT = S1.vondstT || 0; S1.lichtT = S1.lichtT || 0; S1.gebeurtenissen = S1.gebeurtenissen || 0; S1.geb = S1.geb || []; S1.bouw = S1.bouw || []; S1.rune = S1.rune || {}; S1.act = S1.act || {}; S1.bouwKlaar = S1.bouwKlaar || []; S1.klok = S1.klok || 0; S1.gebT = S1.gebT || 0; S1.gave = S1.gave || { ...D.GAVE_START }; S1.gaveAan = S1.gaveAan || null; S1.gaveNieuw = []; S1.gaveKocht = S1.gaveKocht || {}; S1.reliek = S1.reliek || {}; S1.beproef = S1.beproef || null; S1.beproefKlaar = S1.beproefKlaar || {}; S1.jaar = S1.jaar || 0; S1.ring = S1.ring || {}; if (S1.kern == null) S1.kern = S1.jaar; S1.kernUit = S1.kernUit || 0; S1.bronwerk = S1.bronwerk || { t: 0, in: {} };
  E.RK.forEach(k => S1.r[k] = S1.r[k] || 0); E.BK.forEach(b => { S1.n[b] = S1.n[b] || 0; S1.fase[b] = S1.fase[b] || 1; });
  if (S1.lomV !== 2) { for (const l of Object.values(S1.lom)) l.boom = []; S1.act = {}; S1.lomV = 2; }   // canon-Lomari: nieuwe boom van 5 knopen, punten terug
  return S1;
}
function bewaar() { S.t = Date.now(); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) {} }

// ---------- tekeningen ----------
// In de lijsten: goedgekeurde afbeelding als die er is (tik = groot), anders de SVG-tekening. Het dorpsplaatje houdt de SVG.
function gebouwIco(b, fase) {
  const src = window.ART && ART.beeld(b);
  return src ? `<img class="gbeeld tikbaar" src="${src}" alt="${B[b].naam}" data-gbeeld="${b}" title="Bekijk ${B[b].naam}">` : gebouwSvg(b, fase);
}
function gebouwSvg(b, fase) {
  if (window.ART && ART.heeft(b)) return ART.gebouw(b, fase, !!B[b].o);
  const x = B[b], kl = DKLEUR[x.d];
  if (x.brug) return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 22q20 18 40 0" fill="none" stroke="#6b4a2a" stroke-width="3"/><path d="M4 22v10M44 22v10M12 28v6M20 31v5M28 31v5M36 28v6" stroke="#8a6a44" stroke-width="2"/><path d="M4 18q20 14 40 0" fill="none" stroke="#c9a46a" stroke-width="1.5"/></svg>`;
  if (x.o) return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="16" width="32" height="24" rx="3" fill="#7a5532"/><path d="M8 24h32M8 32h32" stroke="#4e3420" stroke-width="2"/><rect x="8" y="12" width="32" height="5" rx="2" fill="${kl}"/></svg>`;
  if (x.bed) return `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="32" rx="18" ry="9" fill="#8a6238"/><ellipse cx="24" cy="29" rx="13" ry="5" fill="#d9b98a"/><path d="M10 30q14 8 28 0" stroke="#5c3d22" stroke-width="2" fill="none"/><circle cx="34" cy="14" r="3" fill="#f2c46a" opacity=".9"/></svg>`;
  let s = `<rect x="21" y="8" width="6" height="36" rx="2" fill="#6b4a2a"/>`;
  for (let i = 0; i < Math.min(fase, 5); i++) { const y = 38 - i * 7, w = 14 + i * 2; s += `<rect x="${24 - w}" y="${y}" width="${w * 2}" height="3" rx="1.5" fill="#a77a48"/><rect x="${24 - w + 2}" y="${y - 4}" width="5" height="4" fill="${kl}"/>`; }
  s += `<path d="M14 ${38 - Math.min(fase, 5) * 7}l10-7 10 7z" fill="${kl}"/>`;
  if (fase >= 4) s += `<circle cx="36" cy="${30 - Math.min(fase, 5) * 3}" r="2.5" fill="#f2c46a"/><circle cx="12" cy="${34 - Math.min(fase, 5) * 3}" r="2" fill="#f2c46a"/>`;
  if (fase >= 5) s += `<circle cx="24" cy="4" r="3" fill="#c48ae8"/>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
}

// ---------- weergave ----------
const schatOud = {};
// Grondstoffenbalk (8 vakjes) en -overzicht, naar de ontwerpen van Jesse (4 dec 2026).
const GR = { gewoon: ['hout', 'bladeren', 'lianen', 'voedsel', 'steen', 'gereedschap', 'kristal', 'energie'], zeldzaam: ['nevelparel', 'kroonhars', 'wortelgloed'],
  verwerkt: ['plank', 'gepolijst', 'remedie', 'instrument', 'onderdeel', 'mechanisme'] };
const GR_BEELD = new Set([...GR.gewoon, ...GR.zeldzaam, 'plank', 'gepolijst', 'remedie']);
const grIco = k => GR_BEELD.has(k) ? `<img src="grondstof/${k}.png" alt="" draggable="false">` : ico(k);
const grDicht = k => (!!RES[k].zeldzaam && !S.open.includes(RES[k].zeldzaam) && S.r[k] <= 0) || (!!RES[k].product && S.r[k] <= 0 && !E.BK.some(b => B[b].p?.[k] && S.n[b]));
const SVG_TANDWIEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10.3 2h3.4l.5 2.6 1.7.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.7 2.6.5v3.4l-2.6.5-.7 1.7 1.5 2.2-2.4 2.4-2.2-1.5-1.7.7-.5 2.6h-3.4l-.5-2.6-1.7-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.7L2 13.7v-3.4l2.6-.5.7-1.7-1.5-2.2 2.4-2.4 2.2 1.5 1.7-.7zM12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z"/></svg>';
const SVG_KIST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 7l9-4 9 4v10l-9 4-9-4zm2 1.4v7.3l6 2.7v-7.3zm14 0l-6 2.7v7.3l6-2.7zM12 5.2L6.4 7.6 12 10l5.6-2.4z"/></svg>';
let grOpen = false;
function grOverzichtBouw() {
  const kaart = k => `<button class="gk" data-res="${k}" aria-label="${RES[k].naam}"><span>${grIco(k)}<i>${RES[k].naam}</i><b data-gv="${k}"></b></span></button>`;
  const kop = (titel, badge, cls = '') => `<div class="gsec-kop"><span class="gsb"><span>${badge}</span></span><span class="gpl"><span class="gpl-i">${titel}</span></span></div>`;
  const alle = [...GR.gewoon, ...GR.zeldzaam, ...GR.verwerkt];
  $('#grover').innerHTML = `<div class="gro" tabindex="-1">
    <div class="grb-kop"><span class="gpl"><span class="gpl-i"><img class="gemb" src="grondstof/embleem.png" alt=""><h1>Lomari: Idle Village</h1></span></span>
      <span class="gro-r"><span class="gpl nv"><span class="gpl-i"><img src="grondstof/nova.png" alt=""><span>Nova <b data-gnova></b></span></span></span><button class="gro-x" id="grDicht" aria-label="Overzicht sluiten"><span>×</span></button></span></div>
    <div class="gro-titel"><span class="gpl"><span class="gpl-i">Grondstoffen Overzicht</span></span></div>
    <p class="gro-sub" data-gnt></p>
    <section class="gsec">${kop('Gewone grondstoffen', '<img src="grondstof/bladeren.png" alt="">')}<div class="gpan"><div class="ggrid">${GR.gewoon.map(kaart).join('')}</div></div></section>
    <div class="gduo">
      <section class="gsec zz">${kop('Zeldzame grondstoffen', '<img src="grondstof/kristal.png" alt="">')}<div class="gpan"><div class="ggrid d3">${GR.zeldzaam.map(kaart).join('')}</div></div></section>
      <section class="gsec vw">${kop('Verwerkte materialen en producten', SVG_TANDWIEL)}<div class="gpan"><div class="ggrid d3">${GR.verwerkt.map(kaart).join('')}</div></div></section>
    </div>
    <section class="gsec">${kop('Productie per seconde', SVG_TANDWIEL)}<div class="gpan"><div class="gprod">${alle.map(k => `<div class="gp" data-gpr="${k}">${grIco(k)}<span>${RES[k].naam}</span><b data-gp="${k}"></b></div>`).join('')}</div></div></section>
    <section class="gsec">${kop('Opslag', SVG_KIST)}<div class="gpan"><div class="gops">${alle.map(k => `<div class="go" data-gor="${k}">${grIco(k)}<span>${RES[k].naam}</span><span class="gbalk"><i data-gb="${k}"></i></span><small data-gs="${k}"></small></div>`).join('')}</div></div></section>
  </div>`;
}
function grOverzicht(aan) {
  grOpen = aan; const o = $('#grover');
  if (aan && !o.children.length) grOverzichtBouw();
  o.hidden = !aan; document.body.classList.toggle('gr-open', aan); $('#grOpen').setAttribute('aria-expanded', aan);
  if (aan) { balk(); $('.gro').focus(); } else $('#grOpen').focus();
}
function balk() {
  const m = E.mods(S), R = E.rates(S, m);
  if (!$('#res').children.length) $('#res').innerHTML = GR.gewoon.map(k => `<button class="gt" data-res="${k}" aria-label="${RES[k].naam}: waar komt het vandaan?"><span>${grIco(k)}<b></b></span></button>`).join('');
  let schatNieuw = false, tekort = null;
  for (const k of E.RK) {
    const c = E.cap(S, k, R), net = R.prod[k] - R.use[k], vol = S.r[k] >= c * .999, bijna = S.r[k] >= c * .9;
    if (RES[k].zeldzaam) { const h = Math.floor(S.r[k]); if (schatOud[k] !== undefined && h > schatOud[k]) schatNieuw = true; schatOud[k] = h; }
    const el = $(`#res [data-res="${k}"]`);
    const daalt = net < -1e-9 && S.r[k] > 0;
    if (daalt && (!tekort || S.r[k] / -net < tekort.sec)) tekort = { k, net, sec: S.r[k] / -net };
    if (daalt && !minOud[k] && Date.now() - (minToast[k] || 0) > 6e5 && minOud[k] !== undefined) { minToast[k] = Date.now(); toast(`Let op: ${RES[k].naam.toLowerCase()} gaat in de min (${fmtR(net)}/s)`); }
    minOud[k] = !!daalt;
    if (el) { el.classList.toggle('vol', vol); el.classList.toggle('min', daalt); el.querySelector('b').textContent = fmt(S.r[k]); el.title = `${RES[k].naam}: ${fmt(S.r[k])} / ${fmt(c)} · ${net >= 0 ? '+' : ''}${fmtR(net)}/s`; }
    if (!grOpen) continue;
    const dicht = grDicht(k), o = $('#grover');
    const kd = o.querySelector(`.gk[data-res="${k}"]`); kd.classList.toggle('dicht', dicht); kd.classList.toggle('vol', vol); o.querySelector(`[data-gv="${k}"]`).textContent = fmt(S.r[k]);
    o.querySelector(`[data-gpr="${k}"]`).classList.toggle('dicht', dicht);
    const p = o.querySelector(`[data-gp="${k}"]`); p.textContent = `${net >= 0 ? '+' : ''}${fmtR(net)}/s`; p.classList.toggle('neg', net < 0);
    const r = o.querySelector(`[data-gor="${k}"]`); r.classList.toggle('dicht', dicht); r.classList.toggle('vol', vol); r.classList.toggle('bijna', bijna && !vol);
    o.querySelector(`[data-gb="${k}"]`).style.width = Math.min(100, S.r[k] / c * 100) + '%';
    o.querySelector(`[data-gs="${k}"]`).textContent = `${fmt(S.r[k])} / ${fmt(c)}`;
  }
  if (schatNieuw) { const p = $('#grOpen'); p.classList.remove('glans'); void p.offsetWidth; p.classList.add('glans'); klank('schatIn'); }
  const t = novaTijd(), nt = t.sec !== null ? `volgende Nova over ${kort(t.sec)}` : '';
  $('#nova').textContent = fmt(S.nova || 0); $('#novaPl').title = [S.nova ? `+${Math.round(S.nova * BAL.novaPct * 100)}% productie` : '', nt].filter(Boolean).join(' · ');
  if (grOpen) { $('#grover [data-gnova]').textContent = fmt(S.nova || 0); $('#grover [data-gnt]').textContent = [S.nova ? `Nova geeft +${Math.round(S.nova * BAL.novaPct * 100)}% productie` : '', nt].filter(Boolean).join(' · '); }
  const st = `${fmt(R.bed)} bewoners voor ${fmt(R.job)} werkplekken · bemanning ${Math.round(R.staff * 100)}%`;
  $('#bew').textContent = st;
  // Waarschuwing: voedseltekort, anders de grondstof die het snelst op is
  const hon = $('#hon'); hon.hidden = !R.honger && !tekort;
  hon.textContent = R.honger ? 'Voedseltekort: productie gehalveerd' : tekort ? `${RES[tekort.k].naam} gaat in de min: op over ${kort(tekort.sec)}` : '';
}

function gebiedKnoppen() {
  const g = Object.keys(D.GEBIEDEN).filter(d => S.open.includes(d));
  $('#gebieden').innerHTML = g.length ? '<span>Gebieden:</span>' + g.map(d => `<button class="${sel === d ? 'sel' : ''}" data-sel="${d}" style="--dk:${DKLEUR[d]}">${d}${E.inDistrict(S, d).length ? ` · ${E.inDistrict(S, d).map(id => E.lomDef(id).naam).join(', ')}` : ''}</button>`).join('') : '';
}
const DORP_HEEFT_GEBOUWEN = true;
function dorpGebouwen() {
  let h = '';
  for (const [d, x] of Object.entries(D.DISTRICTS)) {
    if (!S.open.includes(d)) continue;
    const [l, t, w, hh] = x.vak;
    const faseWijk = faseMoment && B[faseMoment]?.d, fmax = Math.max(1, ...E.BK.filter(b => B[b].d === d && S.n[b] > 0).map(b => S.fase[b]));
    if (fmax >= 2) h += `<span class="wijk${faseWijk === d ? ' groeit' : ''}" style="left:${d === 'Voelari' ? l + w * .1 : l < 50 ? l + w * .44 : l + w * .04}%;top:${t + 1}%;width:${w * (d === 'Voelari' ? .8 : .52)}%">${ART.slinger(fmax, DKLEUR[d])}</span>`;
    const lijst = E.BK.filter(b => B[b].d === d && S.n[b] > 0).sort((a, b) => (S.fase[b] - S.fase[a]) || (S.n[b] - S.n[a])).slice(0, 6);
    if (DORP_HEEFT_GEBOUWEN) continue;   // de dorpsplaat (canon, 3 dec 2026) toont alle gebouwen al
    lijst.forEach((b, i) => {
      const rij = i < 3 ? 0 : 1, kol = i % 3, f = S.fase[b];
      const cx = l + w * (.3 + kol * .2 + rij * .1), cy = t + hh * (rij ? .86 : .64);
      const size = 6 + f * .8 + Math.min(2, Math.log10(S.n[b] + 1));
      h += `<span style="left:${cx}%;top:${cy}%;width:${size}%;position:absolute;display:block;transform:translate(-50%,-100%)">${gebouwSvg(b, f).replace('<svg ', '<svg style="width:100%;height:auto;position:static;transform:none" ')}</span>`;
    });
  }
  $('#bouw').innerHTML = h;
}
function hotspots() {
  gebiedKnoppen(); dorpGebouwen(); setTimeout(gloed, 0);
  $('#spots').innerHTML = Object.entries(D.DISTRICTS).map(([d, x]) => {
    const [l, t, w, h] = x.vak, open = S.open.includes(d);
    const n = E.BK.filter(b => B[b].d === d).reduce((a, b) => a + S.n[b], 0);
    return `<button class="spot${open ? '' : ' dicht'}${sel === d ? ' sel' : ''}" data-sel="${d}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%" aria-label="${d}${open ? `, ${n} gebouwen` : ', gesloten'}">
      <span class="lmk">${E.inDistrict(S, d).map(id => `<img src="portret/${id}.jpg" alt="">`).join('')}</span><span class="tag">${open ? n : 'Gesloten'}</span></button>`;
  }).join('') + S.bouw.filter(x => D.DISTRICTS[B[x.b].d]).map(x => { const [l, t, w, hh] = D.DISTRICTS[B[x.b].d].vak;
    return `<button class="gebt bouwt" data-bouwhelp="${x.b}" style="left:${l + w * .45}%;top:${t + hh - 16}%" aria-label="${B[x.b].naam} wordt geüpgraded: tik om te helpen bouwen">🔨<span data-bouwover="${x.b}"></span></button>`; }).join('') + S.geb.filter(g => D.DISTRICTS[g.d]).map((g, i) => { const [l, t, w] = D.DISTRICTS[g.d].vak, j = S.geb.filter((x, y) => y < i && x.d === g.d).length;
    return `<button class="gebt" data-help="${g.k}" style="left:${l + w * .45 + j * 9}%;top:${t + 3}%" aria-label="${D.GEB[g.id].naam} in ${g.d}: tik om te helpen">${GEBICO[g.id]}<span data-gebover="${g.k}"></span></button>`; }).join('');
}

const GIDS = [
  { tekst: 'Tik een paar keer op Verzamelen onder de plaat. Zo krijg je je eerste hout.', klaar: () => S.tikken >= 3 || S.n.hakplek >= 1 },
  { tekst: 'Bouw een Houthakkersplek in Takelom. Die maakt vanaf nu elke seconde hout.', d: 'Takelom', klaar: () => S.n.hakplek >= 1 },
  { tekst: 'Bouw Bladplukkers in Lomavii. Bladeren heb je nodig voor woningen.', d: 'Lomavii', klaar: () => S.n.pluk >= 1 },
  { tekst: 'Bouw een Slaapnest in Moloro. Elk gebouw heeft werkers nodig, en die wonen hier.', d: 'Moloro', klaar: () => S.n.nest >= 1 },
  { tekst: 'Bouw 5 Houthakkersplekken. Elk nieuw exemplaar is iets duurder, maar maakt evenveel.', d: 'Takelom', klaar: () => S.n.hakplek >= 5 },
  { tekst: 'Bouw een Stammenrek. Is je opslag vol, dan gaat nieuwe productie verloren.', d: 'Takelom', klaar: () => S.n.stamrek >= 1 },
  { tekst: 'Open Dorukha. Daar maak je steen, nodig voor grotere gebouwen.', d: 'Dorukha', klaar: () => S.open.includes('Dorukha') },
  { tekst: 'Koop je eerste upgrade bij Upgrades.', tab: 'upgrades', klaar: () => Object.values(S.up).some(Boolean) },
];
function gids() {
  if (S.instel.gidsUit) return '';
  const i = GIDS.findIndex(g => !g.klaar()); if (i < 0) return '';
  const g = GIDS[i], ga = g.d ? ((DISTRICT_OVERZICHT.includes(g.d) ? tab === "gebieden" && gview === g.d : sel === g.d) ? '' : `<button class="knop klein" data-ga="${g.d}">Ga naar ${g.d}</button>`) : g.tab ? `<button class="knop klein" data-tab-ga="${g.tab}">Naar Upgrades</button>` : '';
  return `<div class="gids"><small>Eerste stappen · ${i + 1} van ${GIDS.length}</small><p>${g.tekst}</p><div class="rij">${ga}<button class="knop klein licht" id="gidsuit">Verberg</button></div>
    <p class="nb">Tip: tik bovenin op een grondstof om te zien waar hij vandaan komt.</p></div>`;
}
const GEBICO = { storm: '🌪', plaag: '🍂', instorting: '⛰', onweer: '⚡' };
function gebTekst(g) { return (g.remedie ? '🌿 ' : '') + (g.tev ? `${D.GEB[g.id].naam}: tevredenheid −${Math.round(BAL.gebTev * (E.mods(S).schild ? .5 : 1))}` : `${D.GEB[g.id].naam}: ${B[g.b].naam} ${E.mods(S).schild ? 'werkt op halve kracht' : 'ligt stil'}`) + (g.remedie ? ' (remedies: half zo lang)' : ''); }
function paneelDorp() {
  const d = sel, x = D.DISTRICTS[d] || D.GEBIEDEN[d], open = S.open.includes(d), m = E.mods(S);
  let h = gids() + `<div class="dkop" style="--dk:${DKLEUR[d]}">${window.ART ? ART.embleem(d, DKLEUR[d]) : ''}<div><h2>${d}</h2><p>${x.functie}</p></div></div>`;
  if (open) {
    const vb = E.verbindingen(S).filter(([a, b]) => a === d || b === d).map(([a, b]) => a === d ? b : a);
    const hier = E.inDistrict(S, d), thuis = LM.L.filter(l => l.d === d && S.lom[l.id]).map(l => l.naam);
    const db = window.ART && ART.districtBeeld(d);
    if (db) h += `<img class="dbeeld tikbaar" src="${db}" alt="${d}: alle gebouwen samen" data-dbeeld="${d}" title="Bekijk ${d}">`;
    if (D.GEBIEDEN[d]) h += `<p class="uitleg"><b>Gebied:</b> blijft open na elke Hergroei. ${D.GEBIEDEN[d].bonus}</p>`;
    const hierGeb = S.geb.filter(g => g.d === d);
    if (hierGeb.length) h += hierGeb.map(g => `<div class="gebk"><span>${GEBICO[g.id]}</span><div><b>${gebTekst(g)}</b><br><small>Nog <span data-gebover="${g.k}"></span></small></div><button class="knop klein" data-help="${g.k}">Help</button></div>`).join('');
    h += `<div class="dinfo">${S.lom.sora ? `<span>Tevredenheid <b>${Math.round(E.tevredenheid(S, d))}%</b></span>` : ''}
      ${hier.length > 2 ? `<span>Drukte: ${hier.length} Lomari</span>` : ''}
      ${(() => { const t = districtOpbrengst(d); const r = Object.entries(t).filter(([, v]) => v > 0); return r.length ? `<span data-vast="opb-${d}"><b>Maakt nu:</b> ${r.map(([k, v]) => `${ico(k)}${fmtR(v)} ${RES[k].naam.toLowerCase()}/s`).join(' · ')}</span>` : ''; })()}
      ${vb.length ? `<span>Verbonden met: ${vb.join(', ')}</span>` : ''}
      ${hier.length ? `<span>Lomari hier: ${hier.map(id => E.lomDef(id).naam).join(', ')}</span>` : ''}</div>`;
  }
  if (!open) return h + `<div class="kaart"><h3>${d} openen</h3><p class="kost">${kost(x.open)}</p><button class="knop" data-open="${d}">Open ${d}</button></div>`;
  h += `<div class="modi" role="group" aria-label="Aantal kopen">${[1, 10, 'max'].map(v => `<button data-modus="${v}" class="${modus === v ? 'aan' : ''}">${v === 'max' ? 'Max' : '×' + v}</button>`).join('')}</div>`;
  for (const b of E.BK.filter(b => B[b].d === d)) {
    const y = B[b], f = S.fase[b], n = S.n[b], ps = E.perStuk(S, b, m);
    const rs = (obj, x = 1) => Object.entries(obj).map(([k, v]) => `${fmtR(v * x)} ${RES[k].naam.toLowerCase()}`).join(' + ');
    let wat = '';
    if (y.p) {
      wat = n ? `<b>${rs(ps, n)}/s</b> · +1: +${rs(ps)}/s` : `+1: +${rs(ps)}/s`;
      if (y.c) { const kin = m.ketenIn * (y.d === 'Frikto' ? D.onderdeelF(S.r.onderdeel || 0) : 1), pm = (o, x) => Object.entries(o).map(([k, v]) => `${fmtR(v * x * 60)} ${RES[k].naam.toLowerCase()}`).join(' + ');
        const k0 = Object.keys(y.p)[0], sc = (ps[k0] || 0) / y.p[k0] / (m.res[k0] || 1) / (m.resD[y.d + ':' + k0] || 1);
        wat += ` · keten per stuk, per minuut: ${pm(y.c, sc * kin)} → ${pm(ps, 1)}`;
        const pk = Object.keys(y.p).find(k => D.PRODUCT[k]);
        if (pk === 'remedie') wat += ` · voorraad ${fmt(S.r.remedie)}: ${S.r.remedie >= D.PRODUCT.remedie.per ? 'de volgende bosgebeurtenis duurt half zo lang' : `vanaf ${D.PRODUCT.remedie.per} duurt een bosgebeurtenis half zo lang`}`;
        if (pk === 'plank') wat += ` · nu −${Math.round((1 - D.plankF(S.r.plank)) * 100)}% bouwtijd (max −${D.PRODUCT.plank.x * 100}% bij ${D.PRODUCT.plank.vol} planken)`;
        if (pk === 'onderdeel') wat += ` · nu −${Math.round((1 - D.onderdeelF(S.r.onderdeel)) * 100)}% verbruik in Frikto (max −${D.PRODUCT.onderdeel.x * 100}% bij ${D.PRODUCT.onderdeel.vol})`;
        if (pk === 'gepolijst') wat += ` · nu −${Math.round((1 - D.gepolijstF(S.r.gepolijst)) * 100)}% op fase-upgrades (max −${D.PRODUCT.gepolijst.x * 100}% bij ${D.PRODUCT.gepolijst.vol})`;
        if (pk === 'mechanisme') wat += ` · nu +${Math.round((D.mechanismeF(S.r.mechanisme) - 1) * 100)}% op alle ketens (max +${D.PRODUCT.mechanisme.x * 100}% bij ${D.PRODUCT.mechanisme.vol})`; }
    }
    else if (y.o) {
      const nu = Object.keys(y.o).map(k => [k, E.cap(S, k)]); S.n[b]++; const na = Object.keys(y.o).map(k => E.cap(S, k)); S.n[b]--;
      wat = `<b>Opslag ${nu.map(([k, c]) => `${fmt(c)} ${RES[k].naam.toLowerCase()}`).join(' · ')}</b> · +1: ${nu.map(([k, c], i) => `+${fmt(na[i] - c)} ${RES[k].naam.toLowerCase()}`).join(' · ')}`;
    }
    else if (y.bed) wat = `<b>+${String(+((y.bed + (m.bed[b] || 0)) * (1 + BAL.faseBed * (f - 1)) * m.bedX).toFixed(1)).replace(".", ",")} bewoners</b> per stuk`;
    else if (y.uitkijk) { const t = Math.min(n, D.RIKI.uitkijkMax); wat = `<b>Nu +${String(+(D.RIKI.uitkijk * 100 * t).toFixed(1)).replace('.', ',')}% kans op een verborgen plek</b> · +1: +${String(+(D.RIKI.uitkijk * 100).toFixed(1)).replace('.', ',')}% (max ${D.RIKI.uitkijkMax})`; }
    else if (y.hangpad) wat = `<b>Nu −${Math.round(Math.min(D.RIKI.hangpadMax, D.RIKI.hangpad * n) * 100)}% reistijd</b> · +1: −${Math.round(D.RIKI.hangpad * 100)}% (max −${Math.round(D.RIKI.hangpadMax * 100)}%)`;
    else if (y.brug) wat = `<b>+${Math.round(m.brug * 100)}% alle productie</b> per brug${S.n.brug >= D.BAL.brugVol ? ` (boven ${D.BAL.brugVol} bruggen de helft)` : ''} · verbindt twee districten`;
    else if (y.bron) wat = n ? `<b>Nu +${5 * f}% alle productie</b> · fase ${f} van 5${f < 5 ? ' · groeit vanzelf een fase bij elke Hergroei' : ''}` : '<b>+5% alle productie per fase</b> · blijft na Hergroei';
    if (y.nacht) wat += ` · 🌙 nachtgebouw: 's nachts ×${String(BAL.nachtGebNacht).replace('.', ',')}, overdag ×${String(BAL.nachtGebDag).replace('.', ',')}`;
    if (y.w) wat += ` · ${y.w} ${y.w > 1 ? 'werkers' : 'werker'}`;
    let fz = y.bron && n && f >= 5 ? bronwerkHTML() : '';
    const fb = y.p || y.bed;
    if (fb && f < BAL.faseMax) {
      const dr = E.faseDrempel(S, b), naar = ART.beeld?.(b) ? `<span class="fz">${gebouwIco(b, f)}<span>→ ${f + 1}</span></span>` : `<span class="fz">${gebouwSvg(b, f)}<span>→</span>${gebouwSvg(b, f + 1)}</span>`;
      const effect = y.bed ? `+${Math.round(BAL.faseBed * 100)}% bedden.` : n ? `${rs(ps, n)} → ${rs(ps, 2 * n)}/s.` : 'Productie ×2.';
      const bz = S.bouw.find(x => x.b === b), bezig = E.bouwBezig(S, y.d);
      if (bz) fz = `<div class="fase bouwk">${naar}<div><b>Fase ${f + 1} wordt gebouwd</b><br>Klaar over <span data-bouwover="${b}"></span></div><div class="bar"><i data-bouwbar="${b}"></i></div><div class="rij"><button class="knop klein" data-bouwhelp="${b}">Help bouwen</button>${S.open.includes('Valunari') ? `<button class="knop klein" data-zicht="${b}" title="Nevelzicht: 2 Nevelparels per kwartier dat nog over is">Nevelzicht: nu klaar · <span data-zichtk="${b}"></span> Nevelparels</button>` : ''}</div></div>`;
      else if (bezig && n >= dr) fz = `<small class="nb">Fase ${f + 1} kan na ${B[bezig.b].naam} (één tegelijk per district)</small>`;
      else fz = E.faseKlaar(S, b)
        ? `<div class="fase">${naar}<div><b>Upgrade naar fase ${f + 1}: ${D.FASE_NAAM[f]}</b><br>${effect} ${duur(E.bouwTijd(S, b))} bouwen.</div><span class="kost">${kost(E.faseKost(S, b))}</span>${akKnop('upgraden', `data-fase="${b}"`, `Upgrade naar fase ${f + 1}`)}</div>`
        : `<div class="bar" title="Naar groeifase ${f + 1}"><i style="width:${Math.min(100, n / dr * 100)}%"></i></div><small class="nb">Fase ${f + 1} (${y.bed ? `+${Math.round(BAL.faseBed * 100)}% bedden` : '×2'}): ${n} / ${dr}</small>`;
    } else if (fb) fz = `<small class="nb">Hoogste fase</small>`;
    if (y.p && (f >= D.runeFase || S.zegel?.[b])) fz += runeHTML(b);
    const ups = D.U.filter(u => u.fx.some(e => (e.t === 'prod' && (y.p?.[e.res] || e.d === d)) || (e.t === 'bed' && e.b === b) || (e.t === 'brug' && y.brug) || (e.t === 'opslag' && y.o)));
    const upl = ups.length ? `<p class="ups">${ups.map(u => { const st = S.up[u.id] ? 'heb' : E.eisOk(S, u.eis) ? 'kan' : 'nog';
      return `<button class="upl ${st}" data-tab-ga="upgrades" title="${esc(u.naam)}: ${st === 'heb' ? 'gekocht' : st === 'kan' ? 'te koop bij Upgrades' : 'vereist ' + esc(E.eisTekst(u.eis))}">${st === 'heb' ? '✓ ' : ''}${u.tekst}</button>`; }).join('')}</p>` : '';
    h += `<div class="gb${flits === b ? ' flits' : ''}${faseMoment === b ? ' groei' : ''}" data-gb="${b}"><div class="ico">${gebouwIco(b, f)}</div><div class="gi">
      <h3>${y.naam} <span class="n">${n}</span>${fb ? `<span class="fn">fase ${f} van ${BAL.faseMax}: ${D.FASE_NAAM[f - 1]}</span>` : ''}</h3><p>${wat}</p>
      <p class="kost" data-kost="${b}"></p>${fz}${upl}</div>
      ${akKnop('bouwen', `data-buy="${b}"`, `Bouw ${y.naam}`, `<small data-buyt="${b}"></small>`)}</div>`;
  }
  return h;
}

const CAT_UITLEG = { A: 'Meer productie van één grondstof of één district.', B: 'Goedkoper bouwen, meer opslag of minder voedselverbruik.',
  C: 'Dingen die het dorp vanzelf gaat doen, ook als jij niet kijkt.', G: 'Meer opbrengst en een langere limiet terwijl je weg bent.', F: 'Meer uit elke tik op Verzamelen. Vooral sterk aan het begin en voor wie actief speelt.', D: 'Magie uit Voelari: versterkt alles tegelijk.', E: 'Meer bewoners en sterkere samenwerking tussen districten.' };
// Wat verandert er als je deze upgrade koopt? Rekent het verschil echt uit.
function effectNu(u) {
  const m0 = E.mods(S), R0 = E.rates(S, m0), cap0 = Object.fromEntries(E.RK.map(k => [k, E.cap(S, k)])), bed0 = E.bedden(S);
  S.up[u.id] = true; const m1 = E.mods(S), R1 = E.rates(S, m1), cap1 = Object.fromEntries(E.RK.map(k => [k, E.cap(S, k)])), bed1 = E.bedden(S); delete S.up[u.id];
  const t = [];
  for (const k of E.RK) if (R1.prod[k] - R0.prod[k] > 1e-6 && R0.prod[k] > 0) t.push(`${RES[k].naam.toLowerCase()} van ${fmtR(R0.prod[k])} naar ${fmtR(R1.prod[k])} per seconde`);
  for (const k of E.RK) if (cap1[k] > cap0[k] + .5) t.push(`opslag ${RES[k].naam.toLowerCase()} van ${fmt(cap0[k])} naar ${fmt(cap1[k])}`);
  if (bed1 > bed0) t.push(`bewoners van ${fmt(bed0)} naar ${fmt(bed1)}`);
  if (R1.use.voedsel < R0.use.voedsel - 1e-6) t.push(`voedselverbruik van ${fmtR(R0.use.voedsel)} naar ${fmtR(R1.use.voedsel)} per seconde`);
  if (u.fx.some(e => e.t === 'kost')) { const b = E.BK.filter(b => S.open.includes(B[b].d) && B[b].p).sort((a, c) => S.n[c] - S.n[a])[0];
    if (b) { const k = Object.keys(B[b].k)[0]; t.push(`volgende ${B[b].naam} van ${fmt(E.kostVan(S, b, m0)[k])} naar ${fmt(E.kostVan(S, b, m1)[k])} ${RES[k].naam.toLowerCase()}`); } }
  if (u.cat === 'F') {
    const w0 = E.tikWaarde(S, m0); S.up[u.id] = true; const w1 = E.tikWaarde(S); delete S.up[u.id];
    const tx = w => Object.entries(w).map(([k, v]) => `${fmtR(v)} ${RES[k].naam.toLowerCase()}`).join(' + ');
    if (tx(w0) !== tx(w1)) t.push(`een tik geeft nu ${tx(w0)}, daarna ${tx(w1)}`);
    if (u.fx.some(e => e.t === 'ritme')) t.push('tik 10 keer binnen 3 seconden en de tiende tik geeft ×4');
    if (u.fx.some(e => e.t === 'mandSec')) t.push('de manden tikken twee keer zo vaak');
  }
  if (u.cat === 'G') {
    const o0 = E.offlineInfo(S); S.up[u.id] = true; const o1 = E.offlineInfo(S); delete S.up[u.id];
    if (o1.rend !== o0.rend) t.push(`offline-opbrengst van ${Math.round(o0.rend * 100)}% naar ${Math.round(o1.rend * 100)}%`);
    if (o1.limiet !== o0.limiet) t.push(`offline-limiet van ${o0.limiet} naar ${o1.limiet} uur`);
    if (u.fx.some(e => e.t === 'nachtmanden')) t.push(E.autoAan(S, 'verzamel') ? 'je manden tikken door terwijl je weg bent' : 'werkt zodra je Verzamelmanden hebt');
  }
  if (u.fx.some(e => e.t === 'faseKost')) t.push('elke fase-upgrade kost 20% minder');
  if (u.fx.some(e => e.t === 'auto')) t.push('gaat vanzelf, je hoeft er niets voor te doen');
  if (!t.length && u.fx.some(e => e.t === 'prod')) t.push('werkt zodra je het bijbehorende gebouw hebt');
  return t;
}
function eisVoortgang(e) {
  const r = [];
  if (e?.b) r.push([`${e.b[1]}× ${B[e.b[0]].naam} (in ${B[e.b[0]].d})`, S.n[e.b[0]], e.b[1]]);
  if (e?.tot) r.push([`${e.tot} gebouwen in totaal`, E.totaal(S), e.tot]);
  if (e?.d) r.push([`${e.d} open`, S.open.includes(e.d) ? 1 : 0, 1]);
  if (e?.tik) r.push([`${e.tik} keer getikt op Verzamelen`, S.tikken || 0, e.tik]);
  if (e?.lom) r.push([`${e.lom} Lomari ontmoet`, Object.keys(S.lom).length, e.lom]);
  if (e?.u) for (const id of e.u) r.push([`eerst: ${D.U.find(x => x.id === id).naam}`, S.up[id] ? 1 : 0, 1]);
  return r.map(([t, nu, nodig]) => `<li class="${nu >= nodig ? 'ok' : ''}">${nu >= nodig ? '✓' : '○'} ${t}${nodig > 1 && nu < nodig ? ` · nu ${fmt(nu)}` : ''}</li>`).join('');
}
const CATICO = { A: '⚒', B: '⚖', C: '⚙', G: '☾', F: '✋', D: '✦', E: '❦' };
function upIco(u) { const r = (u.fx || []).find(f => f.res)?.res; return `<span class="upi">${r && RES[r] ? ico(r) : `<b>${CATICO[u.cat] || '✦'}</b>`}</span>`; }
function upgradeKaart(u) {
  const ok = E.eisOk(S, u.eis), c = E.upKost(S, u), nu = ok ? effectNu(u) : [];
  return `<div class="up${ok ? '' : ' slot'}">${upIco(u)}<div><h3>${u.naam}</h3><p class="wat">${u.tekst}</p>
    ${ok ? (nu.length ? `<p class="nu">Nu: ${nu.join('; ')}</p>` : '') + `<p class="kost">${kost(c)}</p>`
         : `<ul class="eisl">${eisVoortgang(u.eis)}</ul>`}</div>
    ${ok ? `<button class="knop" data-up="${u.id}">Koop</button>` : ''}</div>`;
}
// Upgradescherm naar het ontwerp van Jesse (4 dec 2026): negen categorieën als iconenrij, kaarten met drie statussen.
// De indeling van de spelcategorieën over de negen tabbladen is een voorstel (OPEN), de upgrades zelf zijn ongewijzigd.
const UPTAB = [['nu', 'Nu te koop'], ['woudkennis', 'Woudkennis'], ['ambachten', 'Ambachten'], ['runen', 'Runen'], ['gebouwen', 'Gebouwen'], ['productie', 'Productie'], ['opslag', 'Opslag'], ['lomari', 'Lomari'], ['verdieping', 'Verdieping']];
const upTabVan = u => u.cat === 'A' || u.cat === 'F' ? 'productie' : u.cat === 'B' ? (u.fx.some(f => f.t === 'opslag') ? 'opslag' : 'gebouwen') : u.cat === 'C' ? 'gebouwen' : u.cat === 'G' ? 'opslag' : u.cat === 'E' ? 'lomari' : 'verdieping';
let upTab = null;
// Alle kooprijen als één lijst: { tab, naam, wat, eff, st: 'open'|'slot'|'heb', kost, eis, knop, res }
function upItems() {
  const r = [], resVan = u => { const v = (u.fx || []).find(f => f.res)?.res, k = Array.isArray(v) ? v[0] : v; return RES[k] ? k : null; };
  for (const u of D.U) {
    const ok = E.eisOk(S, u.eis), heb = !!S.up[u.id], nu = ok && !heb ? effectNu(u) : [];
    r.push({ tab: upTabVan(u), naam: u.naam, wat: nu.length > 2 ? `${nu.slice(0, 2).join('; ')} en ${nu.length - 2} meer` : nu.join('; '), eff: u.tekst, st: heb ? 'heb' : ok ? 'open' : 'slot', kost: E.upKost(S, u), eis: ok ? '' : eisVoortgang(u.eis), knop: `data-up="${u.id}"`, res: resVan(u) });
  }
  const max = E.mods(S).magieMax, vo = S.open.includes('Voelari');
  r.push({ tab: 'verdieping', naam: `Flohara-resonantie${vo && S.magie < max ? ' ' + D.ROMEIN[S.magie] : ''}`, wat: vo ? `Nu: ${S.magie} / ${max}` : `${max} niveaus`, eff: 'Alle productie ×1,25', st: S.magie >= max ? 'heb' : vo ? 'open' : 'slot', kost: E.magieKost(S), eis: '<li>○ Voelari open</li>', knop: 'data-magie="1"', res: 'energie' });
  for (const [k, x] of Object.entries(D.KENNIS)) {
    const t = S.kennis?.[k] || 0, open = E.kennisOpen(S);
    r.push({ tab: 'woudkennis', naam: `${x.naam}${open ? ' ' + (t + 1) : ''}`, wat: open ? `Nu: ${t} ${t === 1 ? 'trede' : 'treden'}` : '', eff: x.tekst, st: open ? 'open' : 'slot', kost: { energie: E.kennisKost(S, k) }, eis: '<li>○ Voelari open</li>', knop: `data-kennis="${k}"`, res: null });
  }
  const stapT = String(D.AMB.stap).replace('.', ',');
  for (const k of E.RK) {
    if (!D.AMBACHT[k] || (RES[k].zeldzaam && !S.open.includes(RES[k].zeldzaam))) continue;
    const a = D.AMBACHT[k], t = E.ambTrede(S, k), max = E.ambMax(k), x = (D.AMB.stap ** t).toFixed(2).replace('.', ','), open = E.ambOpen(S, k), genoeg = S.n[a.b] >= a.open;
    r.push({ tab: 'ambachten', naam: `${a.naam}${open && t < max ? ' ' + D.ROMEIN[t] : ''}`, wat: open ? `Nu: ${t} / ${max} · ×${x}` : `${max} treden`, eff: t >= max ? `Alle ${max} treden (${RES[k].naam} ×${x})` : `${RES[k].naam} ×${stapT}`, st: t >= max ? 'heb' : open ? 'open' : 'slot', kost: E.ambKost(S, k), eis: `<li class="${genoeg ? 'ok' : ''}">${genoeg ? '✓' : '○'} ${a.open}× ${B[a.b].naam}</li>`, knop: `data-amb="${k}"`, res: k });
  }
  return r;
}
function upKaart(x) {
  const beeld = x.res && GR_BEELD.has(x.res) ? `<img src="grondstof/${x.res}.png" alt="">` : x.res ? ico(x.res) : `<img src="upgrade/cat-${x.tab}.png" alt="">`;
  const st = x.st === 'heb' ? 'gekocht' : x.st === 'slot' ? 'vergrendeld' : 'beschikbaar';
  const rechts = x.st === 'heb' ? '<div class="uk-gekocht"><span>Gekocht</span></div>'
    : x.st === 'slot' ? `<span class="uk-pil slot">Vergrendeld</span><div class="uk-eis"><b>Vereist:</b><ul>${x.eis}</ul></div>`
    : `<span class="uk-pil kan">Beschikbaar</span><div class="uk-kost"><span>Kosten:</span>${kost(x.kost)}</div><button class="uk-koop" ${x.knop}${E.kan(S, x.kost) ? '' : ' disabled'}>Kopen</button>`;
  return `<article class="uk ${x.st}"><img class="uk-st" src="upgrade/st-${st}.png" alt="${st[0].toUpperCase() + st.slice(1)}">
    <div class="uk-beeld">${beeld}</div>
    <div class="uk-tekst"><h3>${x.naam}</h3>${x.wat ? `<p>${x.wat[0].toUpperCase() + x.wat.slice(1)}</p>` : ''}<p class="uk-eff"><span>Effect:</span> <b>${x.eff}</b></p></div>
    <div class="uk-rechts">${rechts}</div></article>`;
}
function paneelUpgrades() {
  const items = upItems(), kanNu = x => x.st === 'open' && E.kan(S, x.kost);
  const tel = Object.fromEntries(UPTAB.map(([t]) => [t, items.filter(x => (t === 'nu' || x.tab === t) && kanNu(x)).length]));
  if (!upTab) upTab = tel.nu ? 'nu' : 'productie';
  let h = `<div class="upkop"><p class="upsub">Verbeter de mogelijkheden van je dorp</p></div>
    <nav class="uptabs" aria-label="Categorieën">${UPTAB.map(([t, n]) => `<button data-upt="${t}" aria-pressed="${upTab === t}" aria-label="${n}"><img src="upgrade/cat-${t}.png" alt="">${tel[t] ? `<i>${tel[t]}</i>` : ''}</button>`).join('')}</nav><div class="uplijst">`;
  if (upTab === 'runen') return h + `<div class="uk-runen">${runenOverzicht()}</div></div>`;
  const rang = x => x.st === 'heb' ? 3 : x.st === 'slot' ? 2 : E.kan(S, x.kost) ? 0 : 1;
  const lijst = items.filter(x => upTab === 'nu' ? kanNu(x) : x.tab === upTab).sort((a, b) => rang(a) - rang(b));
  const open = lijst.filter(x => x.st !== 'heb'), heb = lijst.filter(x => x.st === 'heb');
  h += open.map(upKaart).join('') || `<p class="uk-leeg">${upTab === 'nu' ? 'Nu niets te koop. Kijk bij de categorieën wat eraan komt.' : 'Alles in deze categorie is gekocht.'}</p>`;
  if (heb.length) h += `<details class="uk-heb"><summary><img src="upgrade/st-gekocht.png" alt="">${heb.length} gekocht</summary>${heb.map(upKaart).join('')}</details>`;
  return h + '</div>';
}
function runenOverzicht() {
  const lijst = E.BK.filter(b => B[b].p && S.n[b] > 0 && S.open.includes(B[b].d) && (S.fase[b] >= D.runeFase || S.zegel?.[b]));
  let h = `<h2 class="cat"><span>ᚱ</span>Runen</h2>`;
  if (!lijst.length) return h + `<p class="intro">Runen zet je in een productiegebouw vanaf fase ${D.runeFase}. Nog geen gebouw zo ver.</p>`;
  const n = Object.keys(S.rune || {}).filter(b => S.rune[b]).length;
  h += `<p class="intro">${n} ${n === 1 ? 'rune' : 'runen'} gezet. Elke nieuwe rune kost ${String(D.runeGroei).replace('.', ',')}× zoveel als de vorige; verzegelde runen tellen niet mee.</p><table class="runtab"><tr><th>Gebouw</th><th>Rune</th><th></th></tr>`;
  for (const b of lijst) { const r = S.rune?.[b];
    h += `<tr><td>${B[b].naam}<br><small class="nb">${B[b].d} · fase ${S.fase[b]}</small></td><td>${r ? D.RUNE[r].naam + (S.zegel?.[b] ? ' 🔒' : '') : '<span class="nb">nog geen</span>'}</td><td><button class="knop klein" data-ga="${B[b].d}">Ga naar</button></td></tr>`; }
  return h + '</table>';
}
function boomHTML(id) {
  const l = S.lom[id], p = E.punten(S, id), heb = l.boom || [];
  return `<details class="boom"${openBoom.has(id) ? ' open' : ''} data-boom="${id}"><summary>Upgradeboom · ${p} ${p === 1 ? 'punt' : 'punten'} vrij</summary>` + LM.BOOM[id].map(([naam, tekst], i) => {
    const st = heb.includes(i) ? 'heb' : E.boomKan(S, id, i) ? 'kan' : 'slot', sl = i === LM.SLEUTEL, ms = i === LM.MEESTER;
    const k = `${LM.BOOM_KOST[i]} ${LM.BOOM_KOST[i] === 1 ? 'punt' : 'punten'}${sl ? ` + ${LM.SLEUTEL_PAREL} Nevelparels` : ''}${ms ? ` + ${LM.MEESTER_GLOED} Wortelgloed` : ''}`;
    return `<div class="knoop ${st}${sl || ms ? ' sleutel' : ''}"><div><b>${st === 'heb' ? '✓ ' : ''}${naam}</b>${sl ? ' <small>sleutelknoop</small>' : ms ? ' <small>meesterknoop</small>' : ''}<br><small>${tekst}${st === 'heb' ? '' : ' · ' + k}</small></div>${st === 'heb' ? '' : `<button class="knop klein" data-knoop="${id}:${i}" ${st === 'kan' ? '' : 'disabled'}>Leer</button>`}</div>`;
  }).join('') + '</details>';
}
const openBoom = new Set();
function actHTML(id) {
  const A = LM.ACT[id], C = LM.CFG, l = S.lom[id], def = E.lomDef(id), dir = A.direct ? ' ' + LM.DIRECT[A.direct] : '';
  let h = `<div class="act"><p><b>Actief · ${A.naam}:</b> +50% ${def.stat}, 30 sec.${dir}. Afkoeltijd 5 min. <span class="nb" data-actst="${id}"></span></p>`
    + `<p><b>Ultiem · ${A.ult}:</b> +100% ${def.stat}, 60 sec.${dir}. Afkoeltijd 30 min.${l.band >= C.ultBand ? '' : ' Vanaf Band 20.'}</p><div class="rij"><button class="knop klein" data-act="${id}">Gebruik</button>`;
  if (l.band >= C.ultBand) h += `<button class="knop klein ult" data-ult="${id}" title="${A.ult}">Ultiem</button>`;
  h += '</div>';
  if (l.band < C.bandMax && S.open.includes('Valunari')) h += `<button class="knop klein" data-bad="${id}" title="Nevelbad: direct een Band erbij">Nevelbad: naar Band ${l.band + 1} · ${E.badKost(S)} Nevelparels</button>`;
  if (l.band >= C.bandMax && l.band < C.bandTop) h += `<button class="knop klein" data-doorbreek="${id}">Naar Band ${l.band + 1} · ${C.bandWortel} Wortelgloed</button>`;
  return h + '</div>';
}
function runeHTML(b) {
  const nu = S.rune[b], zg = S.zegel?.[b];
  if (zg) return `<div class="runen"><b>Rune:</b> ${D.RUNE[nu].naam}, verzegeld met Kroonhars. Werkt 1,5× zo sterk en blijft staan na Hergroei.</div>`;
  const zk = nu && S.open.includes('Kroveli') ? `<button class="upl" data-zegel="${b}" title="Harszegel: rune 1,5× zo sterk en blijvend">Harszegel: verzegel deze rune <span class="kost">${E.zegelKost(S)} Kroonhars</span></button>` : '';
  return `<div class="runen"><b>Rune:</b> ${nu ? `${D.RUNE[nu].naam} (${D.RUNE[nu].tekst.toLowerCase()})` : 'nog geen'}<div class="rij">${zk}${Object.entries(D.RUNE).filter(([r]) => r !== nu).map(([r, x]) =>
    `<button class="upl" data-rune="${b}:${r}" title="${x.tekst}">${x.naam}: ${x.tekst.toLowerCase()} <span class="kost">${kost(E.runeKost(S, r))}</span></button>`).join('')}</div></div>`;
}
function bronwerkHTML() {
  const W = D.BRONWERK, t = S.bronwerk.t, nova = Math.floor(t / W.novaElk);
  let h = `<div class="fase"><div style="grid-column:1/3"><b>Bronwerk · trede ${t} van ${W.max}</b><br>Nu: +${Math.round(W.prod * t * 100)}% op alle productie${nova ? ` en +${Math.round(((1 + W.nova) ** nova - 1) * 100)}% Nova bij Hergroei` : ''}.`;
  if (t >= W.max) return h + ' Het Bronwerk is voltooid.</div></div>';
  const kost = D.bronwerkKost(t), volgende = (t + 1) % W.novaElk === 0;
  h += ` Leg zeldzame grondstoffen in de bron. Wat je inlegt blijft bewaard, ook na Hergroei.<br><b>Trede ${t + 1}:</b> +${Math.round(W.prod * 100)}% op alle productie${volgende ? `, en +${Math.round(W.nova * 100)}% Nova` : ''}.</div>`;
  h += Object.entries(kost).map(([k, n]) => { const in_ = S.bronwerk.in[k] || 0;
    return `<div style="grid-column:1/3"><small>${RES[k].naam}: ${fmt(in_)} van ${fmt(n)} ingelegd</small><div class="bar"><i style="width:${Math.min(100, in_ / n * 100)}%"></i></div>${in_ < n ? `<button class="knop klein" data-leg="${k}" ${S.r[k] >= 1 ? '' : 'disabled'}>Leg ${RES[k].naam.toLowerCase()} in</button>` : ''}</div>`; }).join('');
  return h + '</div>';
}
function tochtHTML(id, m) {
  const [naam] = D.RELIEK[id], n = S.reliek[id] || 0, tekst = `+${LM.pct(D.reliekP(n))} ${E.lomDef(id).stat}`;
  const kk = E.kernKost(S, id), t = S.lom[id].tocht;
  let h = n ? `<p class="gave"><b>Reliek:</b> ${naam} ${D.ROMEIN[n - 1]} · ${tekst}${n >= D.RELIEK_TOP ? ' · vol' : n >= D.RELIEK_MAX ? ' · tochten vol' : ''}</p>` : '';
  if (kk !== null) h += `<button class="knop klein schatk" data-kern="${id}" title="Harskern: blijft na Hergroei">Harskern: naar ${D.ROMEIN[n]} · ${kk} Kroonhars</button>`;
  if (t && S.open.includes('Valunari')) h += t.gids ? '<p class="nb">Parelgids mee: dubbele reliekkans.</p>' : `<button class="knop klein schatk" data-gids="${id}" title="Reliekkans ×2 en een kwartier eerder terug">Parelgids · ${E.gidsKost(S)} Nevelparels</button>`;
  if (m.tocht && !t) h += `<div class="rij">${Object.entries(D.TOCHT).map(([k, T]) => `<button class="knop klein" data-tocht="${id}:${k}" ${E.tochtKan(S, id) ? '' : 'disabled'}>${T.naam}</button>`).join('')}</div>`;
  return h;
}
function gaveHTML(def) {
  const x = E.lomDelen(S, def.id), tot = x.gave + x.boom + x.reliek + x.act;
  const thuis = def.overal ? 'overal +15%' : `+15% in ${def.d}, elders +6%`;
  const delen = [x.gave && `gave ${LM.pct(x.gave)}`, x.boom && `knopen ${LM.pct(x.boom)}`, x.reliek && `reliek ${LM.pct(x.reliek)}`, x.act && `vaardigheid ${LM.pct(x.act)}`].filter(Boolean).join(' + ');
  return `<p class="gave"><b>Gave · ${def.gave}:</b> ${thuis} ${def.stat}. In het spel: ${def.spel}.</p>`
    + `<p class="nb">Nu: +${LM.pct(tot)} ${def.stat}${delen ? ` (${delen})` : ''}</p>`;
}
function paneelLomari() {
  const m = E.mods(S), n = Object.keys(S.lom).length;
  let h = `<p class="intro">${n} van ${LM.L.length} ontmoet · eigen district 100%, elders 40% · reizen ${Math.round(LM.CFG.reisSec * m.reis / 60)} min</p>`;
  if (S.vondsten.length) h += `<div class="kaart vd"><h2>Verborgen plekken</h2>` + S.vondsten.map((v, i) => `<div class="up"><div><h3>${v.mech ? 'Ori vond een mechanisme' : 'Melo vond een verborgen plek'}</h3><p>2 uur productie, of blijvend +1% ${RES[v.res].naam.toLowerCase()}</p></div>
    <div class="rij"><button class="knop klein" data-vondst="${i}" data-keuze="buit">Buit</button><button class="knop klein" data-vondst="${i}" data-keuze="bonus">+1% ${RES[v.res].naam.toLowerCase()}</button></div></div>`).join('') + '</div>';
  if (m.tocht) h += `<div class="kaart"><h2>Tochten</h2><p>${E.opTocht(S).length} van ${m.tocht} op pad</p>
    <p class="nb">${Object.values(D.TOCHT).map(T => `${T.naam}: ${duur(T.sec)}, ${Math.round(T.reliek * 100)}% kans op een reliek`).join(' · ')}</p></div>`;
  h += '<div class="lmgrid">' + LM.L.map(def => {
    const l = S.lom[def.id];
    if (!l) return `<div class="lm slot" style="--dk:${DKLEUR[def.d]}"><img src="portret/${def.id}.jpg" alt=""><div><h3>${def.naam}</h3><p class="spec">${def.titel} · thuis in ${def.d}</p><p class="eis">${esc(E.eisLomTekst(def.eis))}</p></div></div>`;
    const p = E.plek(S, def.id), sterk = !p ? null : (def.overal || p === def.d ? 100 : 40);
    const status = l.tocht ? `op ${D.TOCHT[l.tocht.soort].naam.toLowerCase()}, terug over <span data-tocht="${def.id}">${duur(l.tocht.over)}</span>` : l.reis > 0 ? `onderweg naar ${l.d}, nog <span data-reis="${def.id}">${duur(l.reis)}</span>` : !l.d ? 'vrij: gave werkt niet' : `in ${l.d} · ${sterk}%`;
    const opts = ['', ...S.open].map(d => `<option value="${d}" ${(l.d || '') === d ? 'selected' : ''}>${d || 'Vrij'}</option>`).join('');
    return `<div class="lm${l.d && !l.reis ? ' actief' : ''}" style="--dk:${DKLEUR[def.d]}"><img src="portret/${def.id}.jpg" alt="${def.naam}"${GROOT.has(def.id) ? ` data-groot="${def.id}" class="tikbaar" title="Bekijk ${def.naam}"` : ''}><div>
      <h3>${def.naam} <span class="n">Band ${l.band}</span></h3><p class="spec">${def.titel} · ${def.spec} · thuis in ${def.d}${def.later ? `, later ${def.later}` : ''}</p>
      <p class="kar">${def.kar}</p>
      ${gaveHTML(def)}
      <p class="st">${status}</p>
      <div class="bar" title="Band ${l.band + 1}"><i style="width:${l.band >= LM.CFG.bandTop ? 100 : Math.min(100, l.xp / E.xpNodig(l.band) * 100)}%"></i></div>
      ${l.tocht ? '' : `<label class="wlk"><span class="ak" data-knop="actie_toewijzen" aria-hidden="true"></span><select data-wijs="${def.id}" aria-label="Toewijzen: ${def.naam}">${opts}</select><small>${l.d || 'Vrij'}</small></label>`}${tochtHTML(def.id, m)}${actHTML(def.id)}${boomHTML(def.id)}</div></div>`;
  }).join('') + '</div>';
  h += `<h2 class="cat"><span>❦</span>Verbanden</h2>`;
  h += LM.V.map(v => {
    const act = m.verbanden.includes(v.id), heb = v.leden.every(id => S.lom[id]);
    return `<div class="vb${act ? ' aan' : ''}${v.b ? ' later' : ''}"><span class="vbl">${v.leden.map(id => `<img src="portret/${id}.jpg" alt="${E.lomDef(id).naam}" class="${S.lom[id] ? '' : 'grijs'}">`).join('')}</span>
      <div><h3>${v.naam}</h3><p>${v.tekst}</p><p class="eis">${act ? 'Actief' : heb ? 'Zet de leden samen' : 'Nog niet alle leden'}</p></div></div>`;
  }).join('');
  return h;
}
// Waarde van deze ronde en wanneer de volgende Nova komt (Nova = 3 × ∛(waarde / 200 miljard), daarna bonussen)
// Hoe lang tot de volgende hele Nova, bij de huidige productie (bruto, zoals Nova telt). null = geen productie.
function novaTijd() {
  const m = E.mods(S), R = E.rates(S, m), x = m.novaX, nu = Math.floor(D.novaFormule(S.earned) * x);
  let n = D.novaFormule(S.earned) + 1; while (Math.floor(n * x) <= nu) n++;
  const doel = D.novaWaarde(n), per = E.RK.reduce((a, k) => a + E.novaW(k) * R.prod[k], 0);
  const sec = per > 0 ? Math.max(0, (doel - S.earned) / per) : null;
  return { doel, sec: sec !== null && sec > 30 * 86400 ? null : sec };   // langer dan 30 dagen: niet tonen
}
function novaRegel() {
  const x = E.mods(S).novaX, t = novaTijd();
  return `Waarde deze ronde: <b>${fmt(S.earned)}</b>. Volgende Nova bij ${fmt(t.doel)}${t.sec !== null ? `, over <b>${kort(t.sec)}</b> bij je huidige productie` : ''}.` + (x > 1.0001 ? ` Bonus op Nova: +${Math.round((x - 1) * 100)}%.` : '');
}
// Uitleg van de berekening, met de waarden uit data.js
function novaUitleg() {
  const rijen = Object.keys(D.RES).map(k => `<tr><td>${D.RES[k].naam}</td><td id="nm-${k}"></td><td>× ${E.novaW(k).toLocaleString('nl-NL')}</td><td id="nb-${k}"></td></tr>`).join('');
  return `<details class="boom" ${window.novaOpen ? "open" : ""} ontoggle="window.novaOpen = this.open"><summary>Hoe wordt Nova berekend?</summary>
    <p><b>Waarde</b> = alles wat je dorp deze ronde maakt × de waarde per grondstof:</p>
    <table class="novat"><tr><th>Grondstof</th><th>Gemaakt</th><th>Waarde</th><th>Telt mee</th></tr>${rijen}
    <tr id="nm-ouder-r" hidden><td colspan="3">Van vóór deze uitleg</td><td id="nm-ouder"></td></tr>
    <tr><th colspan="3">Totaal</th><th id="nm-tot"></th></tr></table>
    <ul class="eisl"><li>Productie van gebouwen telt bruto: verbruik gaat er niet af, en ook bij volle opslag telt het mee.</li>
    <li>Offline telt mee met je offline-percentage.</li><li>Tikken op Verzamelen telt alleen wat nog in je opslag past.</li>
    <li>Lichtbollen en verborgen plekken tellen niet mee.</li><li>Uitgeven verlaagt de waarde niet; alleen een Hergroei zet hem op 0.</li></ul>
    <p><b>Nova</b> = 3 × ∛(waarde / ${fmt(D.novaWaarde(3))}), naar beneden afgerond, daarna × je Nova-bonus en weer naar beneden afgerond. Twee keer zoveel Nova kost acht keer zoveel waarde.</p></details>`;
}
// Live: per grondstof hoeveel er deze ronde gemaakt is en wat dat bijdraagt aan de waarde
function novaLive() {
  const per = S.earnedPer || {}; let som = 0;
  for (const k in D.RES) { const n = per[k] || 0, w = n * E.novaW(k); som += w;
    $('#nm-' + k).textContent = fmt(n); $('#nb-' + k).textContent = fmt(w); }
  const ouder = S.earned - som; $('#nm-ouder-r').hidden = ouder < 1; $('#nm-ouder').textContent = fmt(ouder);
  $('#nm-tot').textContent = fmt(S.earned);
}
function jaarHTML() {
  const J = D.JAAR, r = S.jaar || 0, kan = E.jaarKlaar(S), n = E.jaarWacht(S);
  if (!r && !kan) return '';
  const eff = x => `Nova bij Hergroei +${Math.round(J.nova * x * 100)}%, alle productie +${Math.round(J.prod * x * 100)}%`;
  let h = `<div class="kaart hg"><h2>Jaarringen</h2>${r ? `<p class="groot">${r} ${r === 1 ? 'ring' : 'ringen'}: ${eff(r)}.</p>` : ''}
    <p>Een Jaarring zet de oude boom een ring dikker. Nova en de hele Sterrenstam gaan terug naar nul en het dorp begint opnieuw. De ringen blijven voor altijd, net als prestaties, de Lomari, relieken, het Bronwerk, De oude bron en Beproevingen.</p>`;
  if (!kan) return h + '<p class="nb">Een nieuwe Jaarring kan zodra de hele Sterrenstam weer gegroeid is.</p></div>' + ringHTML();
  h += n ? `<p>Nu levert een Jaarring <b>${n} ${n === 1 ? 'ring' : 'ringen'}</b> op (${S.nova} Nova). Daarna: ${eff(r + n)}.</p><button class="knop" data-jaar="1">Jaarring</button>`
         : `<p class="nb">Voor de eerste ring heb je ${J.per} Nova nodig.</p>`;
  return h + `<p class="nb">Ringen = √(Nova / ${J.per}), naar beneden afgerond. Meer Nova verzamelen voor je ringt, levert meer ringen op.</p></div>` + ringHTML();
}
// Ringmijlpalen en Ringboom (Kernhout)
function ringHTML() {
  const r = S.jaar || 0, vrij = E.kernVrij(S);
  let h = `<div class="kaart"><h2>Ringmijlpalen</h2><p class="nb">Bij deze aantallen ringen krijg je iets voor altijd.</p>`
    + D.RINGMIJL.map(x => `<div class="up${r >= x.r ? ' heb' : ' slot'}"><div><h3>${x.r} ${x.r === 1 ? 'ring' : 'ringen'}: ${x.naam}</h3><p>${x.tekst}</p></div><p class="eis">${r >= x.r ? 'Bereikt' : `nog ${x.r - r}`}</p></div>`).join('') + '</div>';
  h += `<h2 class="cat"><span>✦</span>De Ringboom</h2><p class="intro">${vrij} Kernhout vrij · elke nieuwe ring geeft ${r >= D.KERN_DUBBEL ? 2 : 1} Kernhout. Kernhout en de Ringboom blijven altijd.</p>`;
  for (const t of [...new Set(D.RINGBOOM.map(s => s.tak))]) {
    h += `<h3 class="tak">${t}</h3>` + D.RINGBOOM.filter(s => s.tak === t).map(s => {
      const heb = S.ring?.[s.id], eis = s.eis && !S.ring?.[s.eis];
      return `<div class="up${heb ? ' heb' : eis ? ' slot' : ''}"><div><h3>${s.naam}</h3><p>${s.tekst}</p>
        <p class="eis">${heb ? 'Gegroeid' : eis ? 'Vereist: ' + D.RINGBOOM.find(x => x.id === s.eis).naam : s.k + ' Kernhout'}</p></div>
        ${heb || eis ? '' : `<button class="knop" data-ring="${s.id}" ${vrij < s.k ? 'disabled' : ''}>Laat groeien</button>`}</div>`;
    }).join('');
  }
  h += `<h3 class="tak">Altijd door</h3><p class="nb">Deze knopen houden nooit op. Elk niveau kost meer Kernhout en blijft voor altijd.</p>` + D.RING_DOOR.map(s => {
    const n = S.ringLv?.[s.id] || 0, k = D.ringDoorKost(s, n);
    return `<div class="up"><div><h3>${s.naam} · niveau ${n}</h3><p>${s.per}</p><p class="eis">${k} Kernhout</p></div><button class="knop" data-ringdoor="${s.id}" ${vrij < k ? 'disabled' : ''}>Laat groeien</button></div>`;
  }).join('');
  return h;
}
function starDoorHTML(vrij) {
  return `<h3 class="tak">Altijd door</h3><p class="nb">Deze knopen houden nooit op. Elk niveau kost meer Nova; bij een Jaarring gaan ze terug naar nul, net als de rest van de Sterrenstam.</p>` + D.STAR_DOOR.map(s => {
    const n = S.starLv?.[s.id] || 0, k = E.starDoorPrijs(S, s);
    return `<div class="up"><div><h3>${s.naam} · niveau ${n}</h3><p>${s.per}</p><p class="eis">${k} Nova</p></div><button class="knop" data-stardoor="${s.id}" ${vrij < k ? 'disabled' : ''}>Laat groeien</button></div>`;
  }).join('');
}
function beproefHTML(klaar) {
  const B0 = D.BEPROEF, nu = S.beproef;
  if (!E.beproefOpen(S) && !nu) return `<div class="kaart"><h2>Beproevingen</h2><p class="nb">Na ${D.BEPROEF_VANAF} keer Hergroei kun je een ronde met een beperking spelen, voor een beloning die altijd blijft. Nu: ${S.runs} van ${D.BEPROEF_VANAF}.</p></div>`;
  let h = `<div class="kaart"><h2>Beproevingen</h2>`;
  if (nu) h += `<p class="groot"><b>Deze ronde: ${B0[nu].naam}</b></p><p>${B0[nu].tekst}. Haal je de Hergroei, dan krijg je voor altijd: ${B0[nu].beloning.toLowerCase()}.</p><div class="rij"><button class="knop klein licht" data-beproefstop="1">Stop de beproeving</button></div>`;
  else h += `<p>Kies bij je volgende Hergroei een beperking voor de nieuwe ronde. Haal je in die ronde opnieuw de Hergroei, dan blijft de beloning altijd. Offline geldt de beperking niet.</p>`;
  const n = Object.keys(S.beproefKlaar).length;
  h += `<p class="nb">${n} van ${Object.keys(B0).length} gehaald</p>`;
  h += Object.entries(B0).map(([id, x]) => { const heb = S.beproefKlaar[id], dicht = x.slot && !E.slotOpen(S);
    return `<div class="up${heb ? ' heb' : ''}"><div><h3>${x.naam}</h3><p>${x.tekst}.</p><p class="eis">${heb ? 'Gehaald: ' : 'Beloning: '}${x.beloning}</p>${dicht && !heb ? '<p class="nb">Open als alle andere Beproevingen gehaald zijn.</p>' : ''}</div>${heb || nu === id || dicht ? '' : `<button class="knop klein" data-beproef="${id}" ${klaar ? '' : 'disabled'}>Hergroei hiermee</button>`}</div>`; }).join('');
  return h + (klaar ? '' : '<p class="nb">De knoppen werken zodra Hergroei beschikbaar is.</p>') + '</div>';
}
function gloedHTML() {
  if (!S.open.includes('Lomaruun') && !S.gloed) return '';
  const g = S.gloed || 0, vol = g >= E.gloedMax();
  return `<p class="gave"><b>Gloedoffer:</b> ${g} Wortelgloed geofferd · Nova +${Math.round((E.gloedX(S) - 1) * 100)}%${vol ? ' · vol' : ''}</p>${vol ? '' : `<div class="rij"><button class="knop klein schatk" data-offer="1">Offer ${D.GLOED.per} Wortelgloed</button><button class="knop klein schatk" data-offer="alles">Offer alles</button></div><p class="nb">Elke ${D.GLOED.per} gloed +${D.GLOED.nova * 100}% Nova, tot +${D.GLOED.max * 100}%. Alleen voor deze Hergroei.</p>`}`;
}
function paneelStam() {
  const vrij = S.nova - S.novaUit, wacht = E.novaWacht(S), klaar = E.hergroeiKlaar(S);
  const bl = E.bonusLijst(S), pc = x => (x >= 10 ? '×' + fmt(x) : '+' + Math.round((x - 1) * 100).toLocaleString('nl-NL') + '%');
  let h = `<div class="kaart"><h2>Je bonussen</h2><p class="groot">Alle productie <b>${pc(bl.totaal)}</b></p>${bl.lijst.length ? `<table>${bl.lijst.map(([n, w, x]) => `<tr><td>${n} <small class="nb">${w}</small></td><td>${pc(x)}</td></tr>`).join('')}</table>` : '<p class="nb">Nog geen bonussen op alle productie.</p>'}</div>`;
  h += `<div class="kaart hg"><h2>Hergroei</h2>
    <p>Begin opnieuw voor Nova. Je houdt Nova, Sterrenstam en prestaties.</p>
    ${klaar ? `<p class="groot">Nu <b id="wacht">${wacht}</b> Nova</p>${E.mods(S).veyra ? `<p>Veyra: deze ronde ${(wacht / Math.max(.1, (Date.now() - S.rondeStart) / 3600)).toFixed(2).replace('.', ',')} Nova per uur. Zolang dit stijgt, loont doorspelen.</p>` : ''}${gloedHTML()}<button class="knop" id="hergroei">Hergroei</button>`
      : `<p class="nb">Flohara-energie deze ronde</p><div class="bar"><i id="ebar" style="width:${Math.min(100, S.energieTot / BAL.hergroeiEnergie * 100)}%"></i></div><small class="nb" id="etekst">${fmt(S.energieTot)} van ${fmt(BAL.hergroeiEnergie)}</small>`}
    <p class="nb" id="nwaarde">${novaRegel()}</p>${novaUitleg()}</div>${beproefHTML(klaar)}${jaarHTML()}<h2 class="cat"><span>✦</span>De Sterrenstam</h2><p class="intro">${vrij} Nova vrij · bonus +${Math.round(S.nova * BAL.novaPct * 100)}%</p>`;
  const takken = [...new Set(D.STAR.map(s => s.tak))];
  for (const t of takken) {
    h += `<h3 class="tak">${t}</h3>` + D.STAR.filter(s => s.tak === t).map(s => {
      const heb = S.star[s.id], eis = s.eis && !S.star[s.eis], k = E.starKost(S, s);
      return `<div class="up${heb ? ' heb' : eis ? ' slot' : ''}"><div><h3>${s.naam}</h3><p>${s.tekst}</p>
        <p class="eis">${heb ? 'Gegroeid' : eis ? 'Vereist: ' + D.STAR.find(x => x.id === s.eis).naam : k + ' Nova' + (k < s.k ? ` <s>${s.k}</s>` : '')}</p></div>
        ${heb || eis ? '' : `<button class="knop" data-star="${s.id}" ${vrij < k ? 'disabled' : ''}>Laat groeien</button>`}</div>`;
    }).join('');
  }
  return h + starDoorHTML(vrij);
}
function vandaag() { return new Date().toLocaleDateString('sv-SE'); }
function dezeWeek() { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toLocaleDateString('sv-SE'); }   // maandag van deze week
function doelen() {   // dag bijhouden en net voltooide doelen melden
  const oud = S.dag?.datum; E.dagDoelen(S, vandaag()); E.weekDoel(S, dezeWeek()); if (oud && oud !== S.dag.datum) toast('Een nieuwe dag: drie nieuwe doelen');
  const l = E.doelMeld(S); if (l.length) { klank('doel'); toast(l[0].week ? `Weekdoel gehaald: haal je ${D.WEEK_NOVA} Nova op bij Doelen` : `Doel gehaald: ${D.DOEL[l[0].k].tekst(l[0].n)}. Haal je gave op bij Doelen`); render(); }
  doelBadge();
}
function doelBadge() { const n = (S.dag?.doelen || []).filter(d => !d.op && E.doelKlaar(S, d)).length + (S.week && !S.week.op && E.doelKlaar(S, S.week) ? 1 : 0), el = $('#dln'); if (el && el.textContent !== String(n || '')) el.textContent = n || ''; }
function doelHTML() {
  const dag = E.dagDoelen(S, vandaag());
  return `<div class="kaart"><h2>Doelen van vandaag</h2><p class="nb">Elk doel: Groeigave · alle drie: Bloeigave</p>` +
    dag.doelen.map((d, i) => { const st = E.doelStand(S, d), klaar = st >= d.n;
      return `<div class="doel${d.op ? ' heb' : ''}"><div><b>${D.DOEL[d.k].tekst(d.n)}</b><div class="bar"><i style="width:${st / d.n * 100}%"></i></div><small>${fmt(st)} / ${fmt(d.n)}</small></div>${d.op ? '<span class="nb">✓ Opgehaald</span>' : `<button class="knop klein" data-doel="${i}"${klaar ? '' : ' disabled'}>Haal gave</button>`}</div>`; }).join('') +
    (dag.bonus ? `<p class="nb">Alle doelen gehaald${dag.reeksGave ? ', en een Woudgave voor je reeks' : ''}. Tot morgen.</p>` : '') +
    `<p class="nb">Reeks: ${reeksNu()} / ${D.REEKS_DAGEN} dagen voor een Woudgave</p></div>` + weekHTML();
}
function reeksNu() {   // een reeks blijft staan tot een hele dag zonder alle drie voorbij is
  const r = S.reeks; if (!r?.laatst) return 0; const g = new Date(); g.setDate(g.getDate() - 1);
  return r.laatst === vandaag() || r.laatst === g.toLocaleDateString('sv-SE') ? r.n : 0;
}
function weekHTML() {
  const w = E.weekDoel(S, dezeWeek()), st = E.doelStand(S, w), klaar = st >= w.n;
  return `<div class="kaart"><h2>Weekdoel</h2><p class="nb">Tot zondag · ${D.WEEK_NOVA} Nova</p><div class="doel${w.op ? ' heb' : ''}"><div><b>${D.WEEKDOEL[w.k].tekst(w.n)}</b><div class="bar"><i style="width:${st / w.n * 100}%"></i></div><small>${fmt(st)} / ${fmt(w.n)}</small></div>${w.op ? '<span class="nb">✓ Opgehaald</span>' : `<button class="knop klein" data-week="1"${klaar ? '' : ' disabled'}>Haal Nova</button>`}</div></div>`;
}
// Gebieden: het goedgekeurde scherm van Jesse (5 dec 2026). Kaarten, titel en kopjes zijn uitsneden uit dat ontwerp.
// Testroute: Gebieden → Takelom → gebouw. Andere districten gaan nog naar de dorpsplaat.
let gview = null;   // null = Gebieden, 'Takelom' = districtoverzicht, 'b:<id>' = gebouwscherm
const GV_DISTRICT = 'Takelom', GV_GEBOUWEN = ['hakplek', 'zaag', 'kroon', 'stamrek', 'schaaf'];
// Districten met een eigen overzicht: elke tik naar zo'n district opent dat overzicht. Later hier de andere districten toevoegen.
const DISTRICT_OVERZICHT = [GV_DISTRICT];
const GRIJ = [['Takelom', 'Rikilari', 'Lomavii', 'Voelari'], ['Dorukha', 'Moloro', 'Frikto']], GGEB = ['Valunari', 'Kroveli', 'Lomaruun'];
// Eén bron voor de fase: S.fase[b] (huidige fase). De volgende fase is altijd S.fase[b] + 1.
const faseLabel = b => B[b].p ? `Fase ${S.fase[b]} van ${BAL.faseMax}: ${D.FASE_NAAM[S.fase[b] - 1]}` : 'Opslaggebouw';
const RUNE_ICO = { groei: '🌿', rust: '🌸', vlot: '💨', nacht: '🌙' };
function paneelGebieden() {
  if (gview?.startsWith('b:')) return gebouwScherm(gview.slice(2));
  if (gview === GV_DISTRICT) return districtScherm(GV_DISTRICT);
  const kaart = (d, gebied) => { const open = S.open.includes(d), hier = open ? E.inDistrict(S, d).map(id => E.lomDef(id).naam) : [];
    return `<button class="gkrt${open ? '' : ' dicht'}" data-gview="${d}" ${!open && gebied ? 'disabled' : ''} aria-label="${d}${open ? '' : gebied ? ': nog niet ontdekt' : ': nog dicht'}">
      <img src="gebied/kaart-${d.toLowerCase()}.jpg" alt="" draggable="false">${open ? '' : `<span class="gslot">${gebied ? 'Nog niet ontdekt' : 'Nog dicht'}</span>`}${hier.length ? `<span class="glom">${hier.join(', ')}</span>` : ''}</button>`; };
  return `<div class="gbd"><div class="gtitel"><img src="gebied/titel-gebieden.jpg" alt="Gebieden"><button class="gsluit" data-gterug aria-label="Sluiten"><img src="gebied/sluit.jpg" alt=""></button></div>
    <h2 class="gkopje"><img src="gebied/sec-districten.jpg" alt="Districten"></h2>
    ${GRIJ.map((r, i) => `<div class="grij r${i + 1}">${r.map(d => kaart(d, false)).join('')}</div>`).join('')}
    <h2 class="gkopje"><img src="gebied/sec-gebieden.jpg" alt="Gebieden"></h2>
    <div class="grij r3">${GGEB.map(d => kaart(d, true)).join('')}</div></div>`;
}
const gvKop = d => `<div class="tkop"><img src="gebied/kop-${d.toLowerCase()}.jpg" alt="${d}: ${D.DISTRICTS[d].functie}">
  <button class="tterug" data-gterug>‹ ${gview === d ? 'Gebieden' : d}</button><button class="tsluit" data-gterug aria-label="Terug naar ${gview === d ? 'Gebieden' : d}"></button></div>`;
const rsT = (obj, x = 1) => Object.entries(obj).map(([k, v]) => `${fmtR(v * x)} ${RES[k].naam.toLowerCase()}`).join(' + ');
function districtScherm(d) {
  const m = E.mods(S), t = districtOpbrengst(d), r = Object.entries(t).filter(([, v]) => v > 0), hier = E.inDistrict(S, d);
  let h = gvKop(d) + `<div class="tlijf"><div class="tdb"><img src="${ART.districtBeeld(d)}" alt="${d}: alle gebouwen samen" class="tikbaar" data-dbeeld="${d}"></div>`;
  h += `<div class="tinfo">${r.length ? `<span data-vast="topb"><b>Maakt nu:</b> ${r.map(([k, v]) => `${ico(k)}${fmtR(v)} ${RES[k].naam.toLowerCase()}/s`).join(' · ')}</span>` : ''}${hier.length ? `<span>Lomari hier: ${hier.map(id => E.lomDef(id).naam).join(', ')}</span>` : ''}</div>`;
  h += S.geb.filter(g => g.d === d).map(g => `<div class="gebk"><span>${GEBICO[g.id]}</span><div><b>${gebTekst(g)}</b><br><small>Nog <span data-gebover="${g.k}"></span></small></div><button class="knop klein" data-help="${g.k}">Help</button></div>`).join('');
  h += `<div class="tlint"><span>Gebouwen</span></div><div class="tgeb">`;
  for (const b of GV_GEBOUWEN) {
    const y = B[b], n = S.n[b], f = S.fase[b], ps = E.perStuk(S, b, m), bz = S.bouw.find(x => x.b === b);
    const regel = y.p ? (n ? `${rsT(ps, n)}/s` : `+${rsT(ps)}/s per bouw`) : y.o ? `Opslag ${Object.keys(y.o).map(k => `${fmt(E.cap(S, k))} ${RES[k].naam.toLowerCase()}`).join(' · ')}` : '';
    const status = bz ? `<em class="tst bouwt">Fase ${f + 1} wordt gebouwd</em>` : y.p && f < BAL.faseMax && E.faseKlaar(S, b) && !E.bouwBezig(S, d) ? `<em class="tst klaar">Upgrade naar fase ${f + 1}</em>` : '';
    h += `<button class="tgk" data-gview="b:${b}"><img src="${ART.beeldGroot(b)}" alt="" draggable="false"><span class="tgn">${y.naam}</span><span class="tgc">${n}×</span>
      <span class="tgt"><b>${faseLabel(b)}</b><small>${regel}</small>${status}</span></button>`;
  }
  return h + '</div></div>';
}
function gebouwScherm(b) {
  const y = B[b], d = y.d, m = E.mods(S), n = S.n[b], f = S.fase[b], ps = E.perStuk(S, b, m), fb = !!y.p;
  let info = `<div class="gfase">${faseLabel(b)}</div>`;
  if (y.p) {
    info += `<div class="gwaarde"><span class="tw">⚙</span><span>Productie<b>${rsT(ps, n)}/s</b></span></div><div class="gper">+${rsT(ps)}/s<br>per bouw</div>`;
    if (y.c) info += `<div class="gketen">${Object.keys(y.c).map(ico).join('')}<span>→</span>${Object.keys(y.p).map(ico).join('')}</div>`;
    if (y.w) info += `<div class="grg"><span>👷</span>Werkers <b>${y.w}</b><small>per bouw · ${y.w * n} in totaal</small></div>`;
    for (const k of new Set([...Object.keys(y.p), ...Object.keys(y.c || {})])) info += `<div class="grg">${ico(k)}<b>${fmt(S.r[k])}</b><small>/ ${fmt(E.cap(S, k))} ${RES[k].naam.toLowerCase()}</small></div>`;
  } else if (y.o) {
    const nu = Object.keys(y.o).map(k => [k, E.cap(S, k)]); S.n[b]++; const na = Object.keys(y.o).map(k => E.cap(S, k)); S.n[b]--;
    info += `<div class="gwaarde"><span class="tw">⚙</span><span>Opslag<b>${nu.map(([k, c]) => `${fmt(c)} ${RES[k].naam.toLowerCase()}`).join(' · ')}</b></span></div><div class="gper">${nu.map(([k, c], i) => `+${fmt(na[i] - c)} ${RES[k].naam.toLowerCase()}`).join(' · ')}<br>per bouw</div>`;
    for (const [k] of nu) info += `<div class="grg">${ico(k)}Voorraad <b>${fmt(S.r[k])}</b></div>`;
  }
  let h = gvKop(d) + `<div class="tlijf gbs${flits === b ? ' flits' : ''}${faseMoment === b ? ' groei' : ''}" data-gb="${b}"><div class="gtop"><div class="gfoto"><span class="gnaam">${y.naam}</span><img src="${ART.beeldGroot(b)}" alt="${y.naam}" class="tikbaar" data-gbeeld="${b}"></div><div class="ginfo">${info}</div></div>
    <div class="gkeuze"><span>Bouwkeuze</span><div class="modi" role="group" aria-label="Aantal bouwen">${[1, 10, 'max'].map(v => `<button data-modus="${v}" class="${modus === v ? 'aan' : ''}" aria-pressed="${modus === v}">${v === 'max' ? 'Max' : '×' + v}</button>`).join('')}</div></div>`;
  // fasevoortgang
  if (fb && f < BAL.faseMax) {
    const dr = E.faseDrempel(S, b), bz = S.bouw.find(x => x.b === b), bezig = E.bouwBezig(S, d), mini = `<img class="gmini" src="${ART.beeld(b)}" alt="">`;
    if (bz) h += `<section class="gblok"><div class="tlint"><span>Bouwvoortgang</span></div><div class="gbouw">${mini}<span class="gpijl">→ ${f + 1}</span>
      <div class="gbt"><b>Fase ${f + 1} wordt gebouwd</b><span>🕓 Klaar over <span data-bouwover="${b}"></span></span></div><button class="knop gknop" data-bouwhelp="${b}">Help bouwen</button></div>
      <div class="bar gbar"><i data-bouwbar="${b}"></i></div>${S.open.includes('Valunari') ? `<button class="gzicht" data-zicht="${b}">Nevelzicht: nu klaar · <span data-zichtk="${b}"></span> Nevelparels</button>` : ''}</section>`;
    else if (E.faseKlaar(S, b) && !(bezig && n >= dr)) h += `<section class="gblok"><div class="tlint"><span>Fase upgrade</span></div><div class="gup">
      <div class="gvan">${mini}<span>Fase ${f}<br>(${D.FASE_NAAM[f - 1]})</span><b class="gpijl2">➜</b>${mini}<span>Fase ${f + 1}<br>(${D.FASE_NAAM[f]})</span></div>
      <div class="gnaar"><div class="glint">Upgrade naar fase ${f + 1}</div><div class="gkr">🕓 Bouwtijd: <b>${duur(E.bouwTijd(S, b))}</b></div><div class="gksoort">Kosten fase-upgrade</div>${Object.entries(E.faseKost(S, b)).map(([k, v]) => `<div class="gkr kc" data-r="${k}" data-v="${v}">${ico(k)}${fmt(v)} ${RES[k].naam.toLowerCase()}</div>`).join('')}
      <div class="gkr">Productie ×2</div>${akKnop('upgraden', `data-fase="${b}"`, `Upgrade naar fase ${f + 1}`)}</div></div></section>`;
    else h += `<section class="gblok"><div class="tlint"><span>Fasevoortgang</span></div><div class="gvg"><b>${bezig && n >= dr ? `Fase ${f + 1} kan na ${B[bezig.b].naam} (één tegelijk per district)` : `Naar fase ${f + 1} (${D.FASE_NAAM[f]}): ${n} / ${dr} gebouwd`}</b>
      <div class="bar gbar"><i style="width:${Math.min(100, n / dr * 100)}%"></i></div></div></section>`;
  } else if (fb) h += `<section class="gblok"><div class="tlint"><span>Fasevoortgang</span></div><div class="gvg"><b>Hoogste fase bereikt</b></div></section>`;
  // bonussen
  const ups = D.U.filter(u => u.fx.some(e => (e.t === 'prod' && (y.p?.[e.res] || e.d === d)) || (e.t === 'opslag' && y.o)));
  if (ups.length) h += `<section class="gblok"><div class="tlint"><span>Bonussen</span></div><div class="gchips">${ups.map(u => { const st = S.up[u.id] ? 'heb' : E.eisOk(S, u.eis) ? 'kan' : 'nog';
    return `<button class="gchip ${st}" data-tab-ga="upgrades" title="${esc(u.naam)}: ${st === 'heb' ? 'gekocht' : st === 'kan' ? 'te koop bij Upgrades' : 'vereist ' + esc(E.eisTekst(u.eis))}">${st === 'heb' ? '✓ ' : ''}${u.tekst}${st === 'kan' ? ' <small>te koop</small>' : st === 'nog' ? ' <small>nog niet</small>' : ''}</button>`; }).join('')}</div></section>`;
  // runen
  if (y.p) { const open = f >= D.runeFase || S.zegel?.[b], nu = S.rune[b], zg = S.zegel?.[b];
    h += `<section class="gblok"><div class="tlint"><span>Runen</span></div>${open ? '' : `<p class="gnb">Runen kunnen vanaf fase ${D.runeFase}.</p>`}${zg ? `<p class="gnb">${D.RUNE[nu].naam} is verzegeld met Kroonhars: 1,5× zo sterk en blijft na Hergroei.</p>` : ''}<div class="grunen">${Object.entries(D.RUNE).map(([r, x]) =>
      `<button class="grune${nu === r ? ' aan' : ''}" ${open && !zg && nu !== r ? `data-rune="${b}:${r}"` : 'disabled'}><span class="gri">${RUNE_ICO[r] || '✦'}</span><span><b>${x.naam}:</b> ${x.tekst.toLowerCase()}${nu === r ? ' <em>(actief)</em>' : `<br><span class="gksoort in">Runekosten:</span> ${kost(E.runeKost(S, r))}`}</span></button>`).join('')}</div>
      ${nu && !zg && S.open.includes('Kroveli') ? `<button class="gchip" data-zegel="${b}">Harszegel: verzegel deze rune · ${E.zegelKost(S)} Kroonhars</button>` : ''}</section>`; }
  // bouwen
  h += `<section class="gkoop"><div class="gksoort">Bouwkosten <b data-kostn="${b}"></b></div><p class="kost" data-kost="${b}"></p><div class="gkooprij">
    ${akKnop('bouwen', `data-buy="${b}"`, `Bouw ${y.naam}`, `<small data-buyt="${b}"></small>`)}<span class="gaantal" title="Aantal dat je nu bouwt" data-buyn="${b}">×1</span></div><p class="gnb" style="text-align:center">Al gebouwd: <b>${n}</b></p></section>`;
  return h + '</div>';
}
// Meer: de overige onderdelen.
function paneelMeer() {
  return `<div class="meerk"><button data-tab-ga="instel">Instellingen<small>muziek, geluid, opslag</small></button></div>`;
}
function paneelPrest() {
  const n = E.achAantal(S);
  return doelHTML() + `<h2 class="cat"><span>✪</span>Prestaties</h2><p class="intro">${n} / ${D.ACH.length} · elk +1% productie</p><div class="bar"><i style="width:${n / D.ACH.length * 100}%"></i></div><div class="achgrid">` +
    D.ACH.map(a => `<div class="ach${S.ach[a.id] ? ' heb' : ''}"><span>${S.ach[a.id] ? '✓' : a.verborgen ? '?' : ''}</span>${a.verborgen && !S.ach[a.id] ? '<i>Verborgen prestatie</i>' : a.naam}</div>`).join('') + '</div>';
}
function paneelInstel() {
  const m = E.mods(S);
  const mz = S.instel.muziek ?? true, mv = Math.round((S.instel.volume ?? 0.5) * 100);
  return `<div class="kaart"><h2>Muziek</h2>
    <label class="sw"><input type="checkbox" id="muz" ${mz ? 'checked' : ''}> Muziek aan</label>
    <label class="sw">Volume <input type="range" id="muzvol" min="0" max="100" step="5" value="${mv}" style="flex:1;width:auto;height:auto" aria-label="Volume"></label></div>
    <div class="kaart"><h2>Geluid</h2>
    <label class="sw"><input type="checkbox" id="gel" ${(S.instel.geluid ?? true) ? 'checked' : ''}> Geluidseffecten aan</label>
    <label class="sw">Volume <input type="range" id="gelvol" min="0" max="100" step="5" value="${Math.round((S.instel.geluidVol ?? 0.5) * 100)}" style="flex:1;width:auto;height:auto" aria-label="Volume geluidseffecten"></label></div>
    ${(() => { const L = [['verzamel', 'Verzamelmanden', 'verzamelt vanzelf'], ['wonen', 'Nestenbouwers', 'bouwt vanzelf woningen'], ['voedsel', 'Voorraadwacht', 'bouwt vanzelf een Bessentuin'], ['fase', 'Groeiwachters', 'voert de Upgrade naar fase vanzelf uit']].filter(x => m.auto[x[0]]);
      return L.length ? `<div class="kaart"><h2>Automatisering</h2>${L.map(([id, n, t]) => `<label class="sw"><input type="checkbox" data-auto="${id}" ${S.instel.autoUit?.[id] ? '' : 'checked'}> ${n} <small style="opacity:.7">${t}</small></label>`).join('')}</div>` : ''; })()}
    <div class="kaart"><h2>Offline</h2>${(() => { const o = E.offlineInfo(S); return `<p>Nu ${Math.round(o.rend * 100)}%, max ${o.limiet} uur${o.manden ? ' · Verzamelmanden tikken door' : ''}</p>`; })()}
    <label class="sw"><input type="checkbox" id="offm" ${S.instel.offlineMelding ? 'checked' : ''}> Overzicht tonen bij terugkomst</label></div>
    <div class="kaart"><h2>Opslaan</h2><p class="nb">Kopieer de code om op een ander apparaat verder te spelen.</p>
    <textarea id="code" rows="3" aria-label="Spelcode"></textarea>
    <div class="rij"><button class="knop" id="kopieer">Kopieer code</button><button class="knop" id="laadcode">Laad geplakte code</button></div></div>
    <div class="kaart"><h2>Balanstest</h2>
    <div class="rij"><select id="dagen" aria-label="Aantal dagen"><option value="3">3 dagen</option><option value="7" selected>7 dagen</option><option value="14">14 dagen</option></select><button class="knop" id="test" ${testBezig ? 'disabled' : ''}>Start test</button></div>
    <div id="testuit">${testUit}</div></div>
    <div class="kaart"><h2>Opnieuw beginnen</h2><button class="knop rood" id="wis">Wis spel</button></div>`;
}

function maakSig() {
  return JSON.stringify([tab, sel, modus, gview, tab === 'prest' ? S.tel : 0, S.dag?.doelen.map(d => d.op).join(), S.week?.op, S.kennis, S.n, S.fase, S.open, Object.keys(S.up).length, S.magie, S.amb, !!S.gaveAan, S.star, S.nova, S.novaUit,
    E.achAantal(S), E.hergroeiKlaar(S), GIDS.findIndex(g => !g.klaar()), S.instel.gidsUit, D.U.filter(u => E.eisOk(S, u.eis)).length,
    Object.entries(S.lom).map(([k, l]) => k + (l.d || '') + l.band + (l.reis > 0) + (l.tocht?.soort || '') + (l.tocht?.gids ? 'g' : '')).join(), S.reliek, S.gloed, S.gids, E.opTocht(S).length, S.bronwerk, S.beproef, S.beproefKlaar, S.jaar, S.ring, S.kern, S.vondsten.length, E.mods(S).verbanden.join(), S.geb.map(g => g.k).join(), E.isNacht(S), S.bouw.map(x => x.b).join(), S.rune, Object.values(S.lom).map(l => (l.boom || []).length).join()]);
}
function render() {
  sig = maakSig();
  navSel();
  $('#ladetitel').textContent = tab === 'dorp' ? '' : TITEL[tab];
  $('#lade').dataset.tab = tab;
  hotspots();
  const scroll = $('#paneel').scrollTop, oud = anker && $('#paneel').querySelector(anker), y0 = oud?.getBoundingClientRect().top;
  $('#paneel').innerHTML = { dorp: paneelDorp, lomari: paneelLomari, upgrades: paneelUpgrades, stam: paneelStam, prest: paneelPrest, instel: paneelInstel, gebieden: paneelGebieden, meer: paneelMeer }[tab]();
  $('#paneel').scrollTop = scroll;
  // De knop waarop net getikt is blijft onder de vinger staan, ook als de tekst erboven langer of korter wordt.
 flits = null; faseMoment = null;
  const beschikbaar = D.U.filter(u => !S.up[u.id] && E.eisOk(S, u.eis) && E.kan(S, E.upKost(S, u))).length + (E.magieOpen(S) && E.kan(S, E.magieKost(S)) ? 1 : 0) + E.RK.filter(k => E.ambOpen(S, k) && E.ambTrede(S, k) < E.ambMax(k) && E.kan(S, E.ambKost(S, k))).length;
  $('#lmn').textContent = S.vondsten.length || ''; doelBadge();
  $('#upn').textContent = beschikbaar ? beschikbaar : '';
  ververs();
  const nieuw = oud && $('#paneel').querySelector(anker); if (nieuw) $('#paneel').scrollTop += nieuw.getBoundingClientRect().top - y0;
}
let doelTel = 0, minNaK = {}, minNa = {}, minNaT = 0;
// Wat gaat er in de min als je n keer gebouw b bouwt? (productie per seconde vóór en na)
function minDoorBouw(b, n, m) {
  const sl = b + ':' + n; if (minNa[sl] !== undefined) return minNa[sl];
  const R0 = E.rates(S, m); S.n[b] += n; const R1 = E.rates(S, m); S.n[b] -= n;
  const ks = E.RK.filter(k => { const v = R0.prod[k] - R0.use[k], na = R1.prod[k] - R1.use[k]; return na < -1e-9 && na < v - 1e-9; });
  minNaK[sl] = ks; const l = ks.map(k => `${RES[k].naam.toLowerCase()} (${fmtR(R1.prod[k] - R1.use[k])}/s)`);
  return minNa[sl] = l.join(' en ');
}
function ververs() {
  if (maakSig() !== sig) return render();
  balk();
  const m = E.mods(S);
  if (Date.now() - minNaT > 1000) { minNa = {}; minNaT = Date.now(); }
  $$('[data-buy]').forEach(el => {
    const b = el.dataset.buy, n = modus === 'max' ? Math.max(1, E.maxN(S, b, m)) : modus, c = E.kostVanN(S, b, n, m);
    const kp = document.querySelector(`[data-kost="${b}"]`);
    const bt = document.querySelector(`[data-buyt="${b}"]`), zet = t => { if (bt) bt.textContent = t; else el.textContent = t; };
    if (B[b].max && S.n[b] >= B[b].max) { zet('Gebouwd'); el.disabled = true; if (kp) kp.innerHTML = ''; return; }
    const pastNiet = !E.past(S, c, m), kan = E.kan(S, c); zet(pastNiet ? 'Opslag te klein' : !kan ? 'Te weinig' : n > 1 ? n + '×' : ''); el.disabled = pastNiet || !kan;
    const w = minDoorBouw(b, n, m);
    if (kp) kp.innerHTML = kost(c) + (w ? `<span class="kmin">Let op: hierna gaat ${w} in de min</span>` : '');
    el.title = w ? `Hierna gaat ${w} in de min` : '';
    if (kp && pastNiet) kp.querySelectorAll('.kc').forEach(x => { const v = E.cap(S, x.dataset.r) < +x.dataset.v; x.classList.toggle('vol', v); if (v) x.title = 'Opslag te klein voor deze hoeveelheid'; });
    const kn = document.querySelector(`[data-kostn="${b}"]`); if (kn) kn.textContent = `voor ${n} ${n === 1 ? 'gebouw' : 'gebouwen'}`;
    const bn = document.querySelector(`[data-buyn="${b}"]`); if (bn) bn.textContent = '×' + n;
  });
  $$('[data-act]').forEach(el => { const id = el.dataset.act, a = S.act[id] || {}; el.disabled = !E.actKan(S, id, false);
    const st = document.querySelector(`[data-actst="${id}"]`); if (st) st.textContent = !E.plek(S, id) ? 'Werkt alleen als ingezet.' : a.over > 0 ? `Loopt nog ${duur(a.over)}.` : (a.cd > 0 ? `Weer klaar over ${duur(a.cd)}.` : 'Klaar.') + (a.ucd > 0 ? ` Ultiem weer klaar over ${duur(a.ucd)}.` : ''); });
  $$('[data-ult]').forEach(el => el.disabled = !E.actKan(S, el.dataset.ult, true));
  $$('[data-doorbreek]').forEach(el => el.disabled = !E.doorbreekKan(S, el.dataset.doorbreek));
  $$('[data-bad]').forEach(el => el.disabled = !E.badKan(S, el.dataset.bad));
  $$('[data-gids]').forEach(el => el.disabled = !E.gidsKan(S, el.dataset.gids));
  $$('[data-kern]').forEach(el => el.disabled = !E.kernKan(S, el.dataset.kern));
  $$('[data-offer]').forEach(el => el.disabled = S.r.wortelgloed < D.GLOED.per);
  $$('[data-zegel]').forEach(el => el.disabled = !E.zegelKan(S, el.dataset.zegel));
  $$('[data-zicht]').forEach(el => { const c = E.zichtKost(S, el.dataset.zicht); el.disabled = !(S.r.nevelparel >= c); const k = el.querySelector('[data-zichtk]'); if (k && isFinite(c)) k.textContent = c; });
  $$('[data-rune]').forEach(el => { const [b, r] = el.dataset.rune.split(':'); el.disabled = !E.kan(S, E.runeKost(S, r)); });
  $$('[data-fase]').forEach(el => el.disabled = !E.kan(S, E.faseKost(S, el.dataset.fase, m)));
  $$('[data-up]').forEach(el => el.disabled = !E.kan(S, E.upKost(S, D.U.find(u => u.id === el.dataset.up))));
  $$('[data-magie]').forEach(el => el.disabled = !E.kan(S, E.magieKost(S)));
  $$('[data-amb]').forEach(el => el.disabled = !E.kan(S, E.ambKost(S, el.dataset.amb)));
  $$('[data-kennis]').forEach(el => el.disabled = !E.kan(S, { energie: E.kennisKost(S, el.dataset.kennis) }));
  $$('[data-open]').forEach(el => { const c = D.DISTRICTS[el.dataset.open].open, p = E.past(S, c, m); el.disabled = !p || !E.kan(S, c); el.textContent = p ? `Open ${el.dataset.open}` : 'Opslag te klein: bouw eerst meer opslag'; });
  $$('.kc').forEach(el => el.classList.toggle('mis', S.r[el.dataset.r] < +el.dataset.v - 1e-9));
  $$('[data-reis]').forEach(el => { const l = S.lom[el.dataset.reis]; if (l) el.textContent = duur(l.reis); });
  $$('span[data-tocht]').forEach(el => { const l = S.lom[el.dataset.tocht]; if (l?.tocht) el.textContent = duur(l.tocht.over); });
  $$('[data-bouwover]').forEach(el => { const x = S.bouw.find(x => x.b === el.dataset.bouwover); if (x) el.textContent = duur(x.over); });
  $$('[data-bouwbar]').forEach(el => { const x = S.bouw.find(x => x.b === el.dataset.bouwbar); if (x) el.style.width = (100 - x.over / x.duur * 100) + '%'; });
  $$('[data-gebover]').forEach(el => { const g = S.geb.find(g => g.k === +el.dataset.gebover); if (g) { const t = Math.max(0, Math.ceil(g.over)); el.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; } });
  if (++doelTel % 4 === 1) doelRij();
  const di = E.dagInfo(S), dg = $('#dag');
  dg.textContent = di.nacht ? `🌙 Dag ${di.nr} · nacht · tikken ×${String(BAL.nachtTik).replace('.', ',')} · dag over ${kort(di.rest)}`
    : `${di.deel === 'ochtend' ? '🌄' : di.deel === 'avond' ? '🌇' : '☀'} Dag ${di.nr}${di.deel === 'dag' ? '' : ' · ' + di.deel} · nacht over ${kort(di.rest)}`;
  const pw = $('#plaatwrap'); pw.classList.toggle('nacht', di.nacht); pw.style.setProperty('--donker', (di.donker * .42).toFixed(3)); pw.style.setProperty('--gloed', (di.gloed * .3).toFixed(3));
  window.MUZIEK?.nacht(di.nacht);
  const bol = $('#bol'); if (S.bol) { bol.hidden = false; bol.style.left = S.bol.x + '%'; bol.style.top = S.bol.y + '%'; } else bol.hidden = true;
  const w = $('#wacht'); if (w) w.textContent = E.novaWacht(S);
  const nw = $('#nwaarde'); if (nw) nw.innerHTML = novaRegel();
  if ($('#nm-tot')) novaLive();
  const eb = $('#ebar'); if (eb) { eb.style.width = Math.min(100, S.energieTot / BAL.hergroeiEnergie * 100) + '%'; $('#etekst').textContent = `${fmt(S.energieTot)} van ${fmt(BAL.hergroeiEnergie)}`; }
  // Tekst die elke tik verandert mag niet krimpen: anders springt alles eronder (en de schuifpositie) op en neer.
  $$(VAST).forEach(vast);
}
const VAST = '.dorpinfo, #doelrij, #paneel [data-vast], #paneel #nwaarde, #paneel #wacht, #paneel #etekst, #paneel [data-kost], #paneel [data-actst], #paneel [data-reis], #paneel span[data-tocht], #paneel [data-bouwover], #paneel [data-gebover], #paneel [data-kostn]';
// data-vast="sleutel": de hoogte blijft ook bewaard als render() het element opnieuw tekent.
const VM = {};
function vast(el) { const k = el.dataset.vast, oud = k ? VM[k] || 0 : +el.dataset.mh || 0, h = el.offsetHeight;
  if (h > oud) { if (k) VM[k] = h; else el.dataset.mh = h; el.style.minHeight = h + 'px'; } else if (k && !el.style.minHeight) el.style.minHeight = oud + 'px'; }
addEventListener('resize', () => { for (const k in VM) VM[k] = 0; $$('[data-mh], [data-vast]').forEach(el => { el.removeAttribute('data-mh'); el.style.minHeight = ''; }); });

// ---------- Twee doelen (GDD §5): altijd één doel voor nu en één voor later ----------
function wachtTijd(c, R) {   // seconden tot je deze kosten hebt bij de huidige productie (null = nooit)
  let t = 0; for (const [k, v] of Object.entries(c)) { const mis = v - S.r[k]; if (mis <= 0) continue; const net = R.prod[k] - R.use[k]; if (net <= 0) return null; t = Math.max(t, mis / net); } return t;
}
function doelNu(m, R) {
  const BKp = E.BK.filter(b => (B[b].p || B[b].bed) && S.open.includes(B[b].d) && S.n[b] > 0);
  const klaar = BKp.filter(b => E.faseKlaar(S, b, m)).map(b => [b, wachtTijd(E.faseKost(S, b, m), R)]).filter(x => x[1] !== null).sort((a, b) => a[1] - b[1])[0];
  if (klaar) return { tekst: `Upgrade naar fase ${S.fase[klaar[0]] + 1}: ${B[klaar[0]].naam}`, over: klaar[1], ga: B[klaar[0]].d };
  const bijna = BKp.filter(b => S.fase[b] < BAL.faseMax).map(b => { const r = E.faseDrempel(S, b) - S.n[b], c = r > 0 ? E.kostVanN(S, b, r, m) : null; return [b, r, c && wachtTijd(c, R)]; })
    .filter(x => x[1] > 0 && x[2] !== null).sort((a, b) => a[2] - b[2])[0];
  if (bijna) return { tekst: `Bouw nog ${bijna[1]} × ${B[bijna[0]].naam}, dan fase ${S.fase[bijna[0]] + 1}`, over: bijna[2], ga: B[bijna[0]].d };
  const nieuw = E.BK.filter(b => S.open.includes(B[b].d) && !S.n[b] && !(B[b].max && S.n[b] >= B[b].max)).map(b => [b, wachtTijd(E.kostVan(S, b, m), R)]).filter(x => x[1] !== null).sort((a, b) => a[1] - b[1])[0];
  if (nieuw) return { tekst: `Bouw je eerste ${B[nieuw[0]].naam}`, over: nieuw[1], ga: B[nieuw[0]].d };
  return null;
}
function doelLater(m, R) {
  const dicht = Object.keys(D.DISTRICTS).filter(d => !S.open.includes(d)).map(d => [d, wachtTijd(D.DISTRICTS[d].open, R)]).sort((a, b) => (a[1] ?? 1e15) - (b[1] ?? 1e15))[0];
  if (dicht) return { tekst: `Open ${dicht[0]}`, over: dicht[1], ga: dicht[0] };
  const gebied = Object.keys(D.GEBIEDEN).find(g => !S.open.includes(g));
  if (gebied) { const s = D.STAR.find(x => x.id === D.GEBIEDEN[gebied].star), sk = E.starKost(S, s);
    if (S.nova - S.novaUit >= sk) return { tekst: `Open ${gebied} in de Sterrenstam`, tab: 'stam' };
    if (E.hergroeiKlaar(S)) return { tekst: `Hergroei: ${gebied} kost ${sk} Nova (vrij: ${S.nova - S.novaUit})`, tab: 'stam' }; }
  if (!E.hergroeiKlaar(S)) { const net = R.prod.energie - R.use.energie; return { tekst: `Flohara-energie voor de Hergroei${gebied ? `, dan ${gebied}` : ''}`, over: net > 0 ? (BAL.hergroeiEnergie - S.energieTot) / net : null, tab: 'stam' }; }
  const t = novaTijd(); return { tekst: 'Volgende Nova', over: t.sec, tab: 'stam' };
}
function doelRij() {
  const el = $('#doelrij'); if (!el) return;
  const m = E.mods(S), R = E.rates(S, m), rij = [['Nu', doelNu(m, R)], ['Later', doelLater(m, R)]].filter(x => x[1]);
  const h = rij.map(([w, x]) => `<button class="doel" ${x.ga ? `data-ga="${x.ga}"` : `data-tab-ga="${x.tab}"`}><small>${w}</small><span>${x.tekst}</span>${x.over > 1 ? `<em>${kort(x.over)}</em>` : x.over !== undefined && x.over !== null ? '<em>klaar</em>' : ''}</button>`).join('');
  if (el.innerHTML !== h) el.innerHTML = h;
}
$('#doelrij').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.ga) naarDistrict(b.dataset.ga); else { tab = b.dataset.tabGa; render(); lade(true); } };

// ---------- dialoog en meldingen ----------
let terug = null;
function volBeeld(src, alt) {
  const v = document.createElement('div'); v.className = 'volb'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', alt);
  v.innerHTML = `<div class="volrol"><img src="${src}" alt="${alt}"></div><div class="volbalk"><button data-vpast>Hele afbeelding</button><span>Veeg om rond te kijken</span><button data-vdicht>Sluiten</button></div>`;
  const rol = v.querySelector('.volrol'), img = v.querySelector('img'), tip = v.querySelector('span'), pk = v.querySelector('[data-vpast]');
  const midden = () => { rol.scrollLeft = (rol.scrollWidth - rol.clientWidth) / 2; };
  img.addEventListener('load', midden);
  pk.onclick = () => { const p = v.classList.toggle('past'); pk.textContent = p ? 'Groot' : 'Hele afbeelding'; tip.textContent = p ? '' : 'Veeg om rond te kijken'; midden(); };
  v.querySelector('[data-vdicht]').onclick = () => v.remove();
  document.body.appendChild(v); if (img.complete) midden();
}
function dialoog(titel, html, ja, nee) {
  $('#dt').textContent = titel; $('#db').innerHTML = html; $('#dja').textContent = ja || 'Verder';
  $('#dnee').hidden = !nee; terug = nee; $('#dlg').classList.add('open'); $('#dja').focus();
}
$('#dja').onclick = () => { $('#dlg').classList.remove('open'); const f = terug; terug = null; if (typeof f === 'function') f(); };
$('#dnee').onclick = () => { $('#dlg').classList.remove('open'); terug = null; };
function toast(t) {
  const box = $('#toasts'), max = innerWidth < 600 ? 1 : 3; while (box.children.length >= max) box.firstChild.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), innerWidth < 600 ? 2500 : 3500);
}

function kort(s) { s = Math.ceil(s); const d = Math.floor(s / 86400), u = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return d ? `${d}d ${u}u` : u ? `${u}u ${m}m` : m ? `${m}m` : `${s}s`; }
function volTekst(nu, c, net) {
  const smal = innerWidth < 600;
  if (nu >= c * .999) return 'vol';
  if (net > 1e-9) return (smal ? 'vol ' : 'vol over ') + kort((c - nu) / net);
  if (net < -1e-9) return (smal ? 'op ' : 'op over ') + kort(nu / -net);
  return '';
}
// ---------- grondstof-uitleg ----------
const HERKOMST = { nevelparel: 'Valunari', kroonhars: 'Kroveli', wortelgloed: 'Lomaruun', hout: 'Takelom', bladeren: 'Lomavii', lianen: 'Lomavii', voedsel: 'Moloro', steen: 'Dorukha', kristal: 'Dorukha', gereedschap: 'Frikto', energie: 'Voelari', instrument: 'Voelari', remedie: 'Moloro', plank: 'Takelom', onderdeel: 'Frikto', gepolijst: 'Dorukha', mechanisme: 'Frikto' };
const WAARVOOR = { nevelparel: 'sleutelknopen in de upgradebomen (5 per knoop), upgrades naar fase 6 tot 8, Nevelzicht (een upgrade direct afmaken), het Nevelbad (een Band erbij) en het Bronwerk', kroonhars: 'upgrades naar fase 5, 7 en 8, de Harszegel (een rune 1,5× sterker en blijvend) en het Bronwerk',
  wortelgloed: 'De oude bron, de upgrade naar fase 8, Band boven de 30 (2 per Band)', hout: 'bijna elk gebouw', bladeren: 'woningen, Voelari en upgrades', lianen: 'bruggen, Hangtuinen en het openen van districten',
  voedsel: 'je bewoners: elke bewoner eet een beetje. Is het op, dan halveert alle andere productie', steen: 'grotere gebouwen en groeifase 3 en hoger',
  gereedschap: 'groeifase 3 en hoger', kristal: 'magische upgrades en Voelari', instrument: 'niets: je betaalt er niet mee. Hoe meer je er hebt, hoe meer Flohara-energie de Zangplek en de Ontmoetingsboom maken. Elomi verhoogt de opbrengst', energie: 'magische upgrades en de Hergroei',
  remedie: `niets: je betaalt er niet mee. Komt er een bosgebeurtenis, dan gebruikt die ${D.PRODUCT.remedie.per} remedies en duurt hij half zo lang`,
  plank: `niets: je betaalt er niet mee. Hoe meer planken, hoe sneller je bouwt: tot −${D.PRODUCT.plank.x * 100}% bouwtijd bij ${D.PRODUCT.plank.vol} planken. De Radermakerij verwerkt ook planken`,
  onderdeel: `niets: je betaalt er niet mee. Hoe meer onderdelen, hoe minder de ketens in Frikto verbruiken: tot −${D.PRODUCT.onderdeel.x * 100}% bij ${D.PRODUCT.onderdeel.vol} onderdelen. De Radermakerij maakt er mechanismen van`,
  gepolijst: `niets: je betaalt er niet mee. Yomi's vak: hoe meer gepolijste steen, hoe goedkoper elke upgrade naar een hogere fase: tot −${D.PRODUCT.gepolijst.x * 100}% bij ${D.PRODUCT.gepolijst.vol}`,
  mechanisme: `niets: je betaalt er niet mee. Ori ontwerpt ze uit Droki's onderdelen en planken: hoe meer mechanismen, hoe meer alle ketens maken: tot +${D.PRODUCT.mechanisme.x * 100}% bij ${D.PRODUCT.mechanisme.vol}` };
function uitleg(k) {
  const m = E.mods(S), R = E.rates(S, m);
  const makers = E.BK.filter(b => B[b].p?.[k]), opslag = E.BK.filter(b => B[b].o?.[k]), verbruik = E.BK.filter(b => B[b].c?.[k] && S.n[b]);
  const rij = b => `<li>${B[b].naam} in ${B[b].d}: ${S.n[b] ? S.n[b] + ' gebouwd' : S.open.includes(B[b].d) ? 'nog niet gebouwd' : `${B[b].d} is nog gesloten`}</li>`;
  let h = `<p>Je hebt <b>${fmt(S.r[k])}</b> van maximaal ${fmt(E.cap(S, k, R))}. Er komt ${fmtR(R.prod[k])} per seconde bij${R.use[k] ? ` en gaat ${fmtR(R.use[k])} per seconde af` : ''}. Je opslag groeit mee: er past altijd minstens ${BAL.opslagUren === 1 ? 'een uur' : BAL.opslagUren + ' uur'} van je eigen productie in.
    ${(() => { const net = R.prod[k] - R.use[k], c = E.cap(S, k, R); return S.r[k] >= c * .999 ? '<b>Je opslag is vol:</b> wat er nu bijkomt gaat verloren. Bouw meer opslag of geef het uit. Wat je offline verdient komt wel altijd binnen.' : net > 1e-9 ? `Je opslag is vol over <b>${duur((c - S.r[k]) / net)}</b>.` : net < -1e-9 ? `Bij dit verbruik is het op over <b>${duur(S.r[k] / -net)}</b>.` : ''; })()}</p>
    <p>Nodig voor ${WAARVOOR[k]}.</p>
    <h3>Gemaakt door</h3><ul>${makers.map(rij).join('')}</ul>
    ${k === 'hout' || k === 'bladeren' ? '<p class="nb">Ook de knop Verzamelen geeft hout en bladeren.</p>' : ''}
    ${k === 'gereedschap' ? '<p class="nb">Werkbanken maken gereedschap van hout en steen.</p>' : ''}
    <h3>Meer opslag</h3><ul>${opslag.length ? opslag.map(rij).join('') : '<li>Alleen via upgrades zoals Ruime kelders</li>'}</ul>
    ${verbruik.length ? `<h3>Verbruikt door</h3><ul>${verbruik.map(rij).join('')}</ul>` : ''}
    <div class="rij"><button class="knop klein" data-ga="${HERKOMST[k]}">Ga naar ${HERKOMST[k]}</button></div>`;
  dialoog(RES[k].naam, h, 'Sluiten'); $('#dt').insertAdjacentHTML('afterbegin', ico(k));
}
$('#res').onclick = e => { const b = e.target.closest('[data-res]'); if (b) uitleg(b.dataset.res); };
$('#grOpen').onclick = () => grOverzicht(true);
$('#grover').onclick = e => { if (e.target.id === 'grover' || e.target.closest('#grDicht')) return grOverzicht(false); const b = e.target.closest('[data-res]'); if (b) uitleg(b.dataset.res); };
$('#db').onclick = e => { const b = e.target.closest('[data-ga]'); if (b) { $('#dlg').classList.remove('open'); if (grOpen) grOverzicht(false); naarDistrict(b.dataset.ga); } };

// ---------- lade ----------
let ladeOpen = false;
const TITEL = { dorp: 'Dorp', lomari: 'Lomari', upgrades: 'Upgrades', stam: 'Sterrenstam', prest: 'Taken', instel: 'Instellingen', gebieden: 'Gebieden', meer: 'Meer' };
function lade(open) {
  ladeOpen = open; $('#lade').classList.toggle('open', open); navSel(); document.body.classList.toggle('lade-open', open);
  $('#ladetitel').textContent = tab === 'dorp' ? '' : TITEL[tab];
  if (open) $('#paneel').scrollTop = 0;
}
function maten() {
  document.documentElement.style.setProperty('--kop', $('.top').offsetHeight + 'px');
  document.documentElement.style.setProperty('--bar', $('#tabs').offsetHeight + 'px');
  const w = $('#plaatwrap'); if (zoom > 1) return;
  if (innerWidth < 900) w.style.height = Math.max(220, innerHeight - $('.top').offsetHeight - $('#tabs').offsetHeight - $('.dorpinfo').offsetHeight - ($('#doelrij')?.offsetHeight || 0) - 26) + 'px';
  else w.style.height = '';
}
// ---------- inzoomen en slepen op de dorpsplaat (GDD §10.1) ----------
// Knijpen (telefoon), scrollwiel of de knoppen + en − zoomen van 1× tot 2,5×; slepen schuift de plaat. Tikken blijft werken.
const ZMAX = 2.5; let zoom = 1, zbasis = null;
function zetZoom(nz, cx, cy) {
  const w = $('#plaatwrap'), p = w.querySelector('.plaat');
  nz = Math.min(ZMAX, Math.max(1, nz)); if (nz < 1.02) nz = 1; if (Math.abs(nz - zoom) < .001) return;
  const wr = w.getBoundingClientRect(), pr = p.getBoundingClientRect();
  if (zoom === 1) zbasis = { w: pr.width, h: w.clientHeight };
  const fx = cx ?? wr.left + wr.width / 2, fy = cy ?? wr.top + wr.height / 2;
  const rx = (fx - pr.left) / pr.width, ry = (fy - pr.top) / pr.height;
  zoom = nz;
  $('#zoomk [data-zoom="-1"]').disabled = zoom === 1; $('#zoomk [data-zoom="1"]').disabled = zoom >= ZMAX;
  if (zoom === 1) { w.classList.remove('zoom'); p.style.width = ''; zbasis = null; maten(); naarMidden(); return; }
  w.classList.add('zoom'); w.style.height = zbasis.h + 'px';
  const nw = zbasis.w * zoom; p.style.width = nw + 'px';
  w.scrollLeft = rx * nw - (fx - wr.left); w.scrollTop = ry * nw / (1440 / 812) - (fy - wr.top);
}
function naarMidden() { const w = $('#plaatwrap'); if (innerWidth < 900 && w.scrollWidth > w.clientWidth) w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2; }
$('#zoomk').onclick = e => { const b = e.target.closest('[data-zoom]'); if (b) zetZoom(zoom * (+b.dataset.zoom > 0 ? 1.4 : 1 / 1.4)); };
{
  const w = $('#plaatwrap'); let knijp = null, sleep = null, net = 0;
  const afst = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  w.addEventListener('touchstart', e => { if (e.touches.length === 2) knijp = { d: afst(e.touches), z: zoom }; }, { passive: true });
  w.addEventListener('touchmove', e => { if (!knijp || e.touches.length !== 2) return; e.preventDefault();
    zetZoom(knijp.z * afst(e.touches) / knijp.d, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2); }, { passive: false });
  w.addEventListener('touchend', e => { if (e.touches.length < 2) { if (knijp) net = Date.now(); knijp = null; } });
  w.addEventListener('wheel', e => { if (e.deltaY > 0 && zoom === 1) return; e.preventDefault(); zetZoom(zoom * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
  // slepen met de muis (de vinger schuift al vanzelf); na echt slepen telt de klik niet als tik
  w.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && zoom > 1) sleep = { x: e.clientX, y: e.clientY, l: w.scrollLeft, t: w.scrollTop, ver: false }; });
  addEventListener('pointermove', e => { if (!sleep) return; const dx = e.clientX - sleep.x, dy = e.clientY - sleep.y;
    if (!sleep.ver && Math.hypot(dx, dy) > 6) { sleep.ver = true; w.classList.add('sleept'); }
    if (sleep.ver) { w.scrollLeft = sleep.l - dx; w.scrollTop = sleep.t - dy; } });
  addEventListener('pointerup', () => { if (sleep?.ver) net = Date.now(); sleep = null; w.classList.remove('sleept'); });
  w.addEventListener('click', e => { if (Date.now() - net < 250) { e.stopPropagation(); e.preventDefault(); } }, true);
  w.addEventListener('dragstart', e => e.preventDefault());
}
addEventListener('resize', () => { if (zoom > 1) zetZoom(1); });
addEventListener('resize', maten); new ResizeObserver(maten).observe(document.querySelector('.top'));
$('#dicht').onclick = () => lade(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && grOpen && !$('#dlg').classList.contains('open')) return grOverzicht(false); if (e.key === 'Escape' && ladeOpen && !$('#dlg').classList.contains('open')) lade(false); });
function gvTerug() { if (!gview) return lade(false); gview = gview.startsWith('b:') ? GV_DISTRICT : null; render(); $('#paneel').scrollTop = 0; }
function naarDistrict(d) {
  if (DISTRICT_OVERZICHT.includes(d)) { sel = d; tab = 'gebieden'; gview = d; render(); lade(true); $('#paneel').scrollTop = 0; return; }
  sel = d; tab = 'dorp'; render(); lade(true);
  const w = $('#plaatwrap'), v = D.DISTRICTS[d]?.vak;
  if (v && (w.scrollWidth > w.clientWidth || w.scrollHeight > w.clientHeight)) w.scrollTo({ left: (v[0] + v[2] / 2) / 100 * w.scrollWidth - w.clientWidth / 2, top: (v[1] + v[3] / 2) / 100 * w.scrollHeight - w.clientHeight / 2, behavior: stil ? 'auto' : 'smooth' });
}

// ---------- invoer ----------
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.tab;
  if (t === 'gebieden' && tab === 'gebieden' && ladeOpen && gview) { gview = null; render(); $('#paneel').scrollTop = 0; return; }
  if (t === 'gebieden' && tab !== 'gebieden') gview = null;
  if (t === 'dorp' || (ladeOpen && NAV[tab] === t)) { if (t === 'dorp') tab = 'dorp'; return lade(false); }
  tab = t; render(); lade(true); };
$('#gebieden').onclick = e => { const b = e.target.closest('[data-sel]'); if (b) naarDistrict(b.dataset.sel); };
function helpGeb(k) {
  const r = E.help(S, k); if (!r) return;
  E.tel(S, 'help'); klank('help'); if (r.klaar) { toast(r.g.tev ? `${r.g.d} is weer tot rust gekomen` : `${B[r.g.b].naam} werkt weer`); render(); } else ververs();
}
function helpBouw(b) { if (E.helpBouw(S, b)) { E.tel(S, 'help'); klank('help'); meldBouw(); ververs(); } }
function meldBouw() { if (!S.bouwKlaar?.length) return; for (const b of S.bouwKlaar) toast(`${B[b].naam} is klaar: fase ${S.fase[b]}, ${B[b].bed ? "meer bedden" : "productie ×2"}`); faseMoment = S.bouwKlaar.at(-1); faseFx(faseMoment); S.bouwKlaar = []; render(); }
$('#spots').onclick = e => { const bh = e.target.closest('[data-bouwhelp]'); if (bh) return helpBouw(bh.dataset.bouwhelp); const h = e.target.closest('[data-help]'); if (h) return helpGeb(+h.dataset.help); const b = e.target.closest('[data-sel]'); if (b) naarDistrict(b.dataset.sel); };
let tikTijden = [], verzAan = 0;
$('#verzamel').onclick = () => {
  const nu = performance.now(); if (nu - (tikTijden.at(-1) || 0) < 200) return;   // max 5 tikken per seconde
  S.tikken = (S.tikken || 0) + 1; tikTijden = tikTijden.filter(t => nu - t < 3000); tikTijden.push(nu);
  const ritme = E.mods(S).ritme && tikTijden.length >= 10; if (ritme) tikTijden = [];
  const uit = E.verzamel(S, 1, ritme ? 4 : 1), f = document.createElement('span'); f.className = 'zweef' + (ritme ? ' ritme' : '');
  f.innerHTML = (ritme ? '<b>Ritme ×4</b> ' : '') + Object.entries(uit).filter(([, v]) => v > 0).map(([k, v]) => `${ico(k)}+${fmt(v)}`).join(' ');
  E.tel(S, 'tik'); if (E.isNacht(S)) { E.tel(S, 'nachttik'); S.nachtTik = (S.nachtTik || 0) + 1; S.tel.nachtTikMax = Math.max(S.tel.nachtTikMax || 0, S.nachtTik); } $('#verzamel').after(f); setTimeout(() => f.remove(), 900); $('#verzamel').classList.add('aan'); clearTimeout(verzAan); verzAan = setTimeout(() => $('#verzamel').classList.remove('aan'), 160); klank(ritme ? 'ritme' : 'tik'); ververs();
};
// Grote tekeningen van de Lomari (portret/groot/); tik op het portret in het Lomari-paneel.
const GROOT = new Set(['beki', 'brakka', 'droki', 'elomi', 'kavo', 'koro', 'liri', 'melo', 'niko', 'nira', 'ori', 'piko', 'seli', 'sora', 'tiku', 'varo', 'veyra', 'yomi']);
$('#paneel').addEventListener('click', e => { const t = e.target.closest('[data-upt]'); if (t) { upTab = t.dataset.upt; render(); $('#paneel').scrollTop = 0; } });
$('#paneel').addEventListener('click', e => {
  const gb = e.target.closest('[data-gbeeld]'), db = e.target.closest('[data-dbeeld]');
  if (gb) dialoog(B[gb.dataset.gbeeld].naam, `<img src="${ART.beeldGroot(gb.dataset.gbeeld)}" alt="${B[gb.dataset.gbeeld].naam}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:12px;display:block">`, 'Sluiten');
  else if (db) volBeeld(ART.districtBeeld(db.dataset.dbeeld), db.alt);
});
$('#paneel').addEventListener('click', e => { const g = e.target.closest('[data-groot]'); if (g) { const d = E.lomDef(g.dataset.groot); dialoog(d.naam, `<img src="portret/groot/${d.id}.jpg" alt="${d.naam}, thuis in ${d.d}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:12px;display:block">`, 'Sluiten'); } });
$('#paneel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.act || d.ult) { const id = d.act || d.ult, ult = !!d.ult, r = E.gebruik(S, id, ult); if (r) { const A = LM.ACT[id];
      toast(`${E.lomDef(id).naam}: ${ult ? A.ult : A.naam}${r.vondsten ? ` · ${A.direct === 'mech' ? 'een mechanisme' : 'een verborgen plek'} gevonden` : r.vondsten === 0 ? ' · niets gevonden' : r.geb !== undefined ? ` · ${r.geb} ${r.geb === 1 ? 'gebeurtenis' : 'gebeurtenissen'} sneller voorbij` : r.tocht !== undefined ? ` · ${r.tocht} op tocht` : r.bouw !== undefined ? ` · ${r.bouw} ${r.bouw === 1 ? 'upgrade' : 'upgrades'} sneller` : ''}`); E.tel(S, 'act'); klank('vaardig'); after(); } }
  else if (d.leg) { const t0 = S.bronwerk.t, v = E.leg(S, d.leg); if (v) { E.tel(S, 'leg'); toast(S.bronwerk.t > t0 ? `Het Bronwerk bereikt trede ${S.bronwerk.t}` : `${fmt(v)} ${RES[d.leg].naam.toLowerCase()} in de bron gelegd`); after(); } }
  else if (d.tocht) { const [id, k] = d.tocht.split(':'); if (E.stuur(S, id, k)) { toast(`${E.lomDef(id).naam} vertrekt op een ${D.TOCHT[k].naam.toLowerCase()}`); E.tel(S, 'tocht'); klank('tocht'); after(); } }
  else if (d.doorbreek) { if (E.doorbreek(S, d.doorbreek)) { E.tel(S, 'doorbreek'); toast(`${E.lomDef(d.doorbreek).naam} bereikt Band ${S.lom[d.doorbreek].band}`); klank('upgrade'); after(); } }
  else if (d.knoop) { const [id, i] = d.knoop.split(':'); openBoom.add(id); if (E.koopKnoop(S, id, +i)) { toast(`${E.lomDef(id).naam} leert ${LM.BOOM[id][+i][0]}`); klank('upgrade'); after(); } }
  else if (d.gids) { if (E.gids(S, d.gids)) { toast(`${E.lomDef(d.gids).naam} volgt de Parelgids: dubbele kans op een reliek`); klank('schat'); after(); } }
  else if (d.kern) { if (E.harskern(S, d.kern)) { toast(`${D.RELIEK[d.kern][0]} groeit met Kroonhars naar ${D.ROMEIN[S.reliek[d.kern] - 1]}`); klank('schat'); after(); } }
  else if (d.offer) { const v = E.offer(S, d.offer === 'alles'); if (v) { toast(`${v} Wortelgloed geofferd · Nova +${Math.round((E.gloedX(S) - 1) * 100)}%`); klank('schat'); after(); } }
  else if (d.bad) { if (E.nevelbad(S, d.bad)) { toast(`${E.lomDef(d.bad).naam} komt uit het Nevelbad: Band ${S.lom[d.bad].band}`); klank('upgrade'); after(); } }
  else if (d.zegel) { if (E.zegel(S, d.zegel)) { toast(`De rune van ${B[d.zegel].naam} is verzegeld met Kroonhars`); klank('upgrade'); after(); } }
  else if (d.zicht) { if (E.nevelzicht(S, d.zicht)) { klank('upgrade'); meldBouw(); } }
  else if (d.rune) { const [b, r] = d.rune.split(':'); if (E.zetRune(S, b, r)) { E.tel(S, 'rune'); toast(`${D.RUNE[r].naam} in ${B[b].naam}`); after(); } }
  else if (d.bouwhelp) helpBouw(d.bouwhelp);
  else if (d.help) helpGeb(+d.help);
  else if (d.ga) naarDistrict(d.ga);
  else if (d.gview) { if (d.gview.startsWith('b:')) { gview = d.gview; render(); $('#paneel').scrollTop = 0; } else naarDistrict(d.gview); }
  else if ('gterug' in d) gvTerug();
  else if (d.week) { if (E.haalWeek(S)) { klank('gave'); toast(`Weekdoel: +${D.WEEK_NOVA} Nova`); after(); } }
  else if (d.doel) { const alle = S.dag.bonus; if (E.haalDoel(S, +d.doel)) { klank('gave'); if (!alle && S.dag.bonus) toast('Alle doelen van vandaag gehaald: ook een Bloeigave'); after(); } }
  else if (d.tabGa) { tab = d.tabGa; render(); }
  else if (b.id === 'gidsuit') { S.instel.gidsUit = true; bewaar(); render(); }
  else if (d.modus) { modus = d.modus === 'max' ? 'max' : +d.modus; render(); }
  else if (d.buy) { const n = modus === 'max' ? Math.max(1, E.maxN(S, d.buy)) : modus; const w = minDoorBouw(d.buy, n, E.mods(S)); if (E.koop(S, d.buy, n)) { if (w) { toast(`Let op: door ${B[d.buy].naam} gaat ${w} in de min`); for (const k of minNaK[d.buy + ':' + n] || []) minToast[k] = Date.now(); }; flits = d.buy; E.tel(S, 'koop', n); klank('koop'); after(); } }
  else if (d.fase) { if (E.groei(S, d.fase)) { flits = d.fase; const x = S.bouw.find(x => x.b === d.fase); toast(x ? `Upgrade naar fase ${S.fase[d.fase] + 1} gestart: ${B[d.fase].naam} is klaar over ${duur(x.duur)}` : `${B[d.fase].naam} is geüpgraded naar fase ${S.fase[d.fase]}: ${B[d.fase].bed ? "meer bedden" : "productie ×2"}`); E.tel(S, 'fase'); if (!x) { faseMoment = d.fase; faseFx(d.fase); } else klank('bouw'); after(); } }
  else if (d.open) { if (E.openDistrict(S, d.open)) { E.tel(S, 'open'); toast(`${d.open} is open`); after(); } }
  else if (d.up) { if (E.koopUpgrade(S, d.up)) { klank('upgrade'); after(); } }
  else if (d.magie) { if (E.koopMagie(S)) { klank('upgrade'); after(); } }
  else if (d.kennis) { if (E.koopKennis(S, d.kennis)) { klank('upgrade'); after(); } }
  else if (d.amb) { if (E.koopAmb(S, d.amb)) { klank('upgrade'); after(); } }
  else if (d.star) { if (E.koopStar(S, d.star)) { klank('upgrade'); after(); } }
  else if (d.ring) { if (E.koopRing(S, d.ring)) { klank('upgrade'); after(); } }
  else if (d.stardoor) { if (E.koopStarDoor(S, d.stardoor)) { klank('upgrade'); after(); } }
  else if (d.ringdoor) { if (E.koopRingDoor(S, d.ringdoor)) { klank('upgrade'); after(); } }
  else if (d.vondst) { const r = E.kiesVondst(S, +d.vondst, d.keuze); if (r?.bonus) toast(`Blijvend +1% ${RES[r.bonus].naam.toLowerCase()}`); else if (r) toast('Buit binnengehaald'); after(); }
  else if (d.beproef) {
    const x = D.BEPROEF[d.beproef], n = E.novaWacht(S);
    dialoog(x.naam, `<p>Hergroei nu met <b>${n} Nova</b>. De nieuwe ronde heeft een beperking: ${x.tekst.toLowerCase()}.</p><p>Haal je in die ronde de Hergroei, dan krijg je voor altijd: ${x.beloning.toLowerCase()}. Je kunt de beproeving altijd stoppen.</p>`,
      'Hergroei hiermee', () => { klank('fase'); S = E.hergroei(S, d.beproef); sel = 'Takelom'; tab = 'stam'; after(); toast(`Hergroei: ${S.nova} Nova · beproeving ${x.naam}`); });
  }
  else if (d.jaar) {
    const n = E.jaarWacht(S);
    dialoog('Jaarring', `<p>Je krijgt <b>${n} ${n === 1 ? 'ring' : 'ringen'}</b>. Je ${S.nova} Nova en de hele Sterrenstam gaan terug naar nul, en het dorp begint opnieuw.</p><p>Elke ring geeft voor altijd +${Math.round(D.JAAR.nova * 100)}% Nova bij Hergroei en +${Math.round(D.JAAR.prod * 100)}% op alle productie, plus Kernhout voor de Ringboom.</p>`,
      'Zet de Jaarring', () => { klank('fase'); S = E.jaarring(S); sel = 'Takelom'; tab = 'stam'; after(); toast(`Jaarring: ${S.jaar} ${S.jaar === 1 ? 'ring' : 'ringen'}`); });
  }
  else if (d.beproefstop) {
    dialoog('Beproeving stoppen?', `<p>De beperking verdwijnt meteen. Je krijgt dan geen beloning voor ${D.BEPROEF[S.beproef].naam}.</p>`, 'Stop', () => { S.beproef = null; after(); toast('De beproeving is gestopt'); });
  }
  else if (b.id === 'hergroei') {
    const n = E.novaWacht(S);
    dialoog('Hergroei', `<p>Het dorp begint opnieuw en jij krijgt <b>${n} Nova</b>. Daarmee kom je op ${S.nova + n} Nova: +${Math.round((S.nova + n) * BAL.novaPct * 100)}% op alle productie.</p><p>Gebouwen, voorraad, upgrades en de districten Dorukha, Rikilari, Frikto en Voelari beginnen opnieuw.</p>`,
      'Hergroei', () => { klank('fase'); S = E.hergroei(S); sel = 'Takelom'; tab = 'stam'; after(); toast(`Hergroei: ${S.nova} Nova`); });
  }
  else if (b.id === 'kopieer') {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); const ta = $('#code'); ta.value = code; ta.select();
    try { navigator.clipboard.writeText(code).then(() => toast('Code gekopieerd'), () => toast('Code staat in het vak; kopieer hem zelf')); } catch (er) { toast('Code staat in het vak; kopieer hem zelf'); }
  }
  else if (b.id === 'laadcode') {
    try { const x = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (x.v !== 1) throw 0; S = herstel(x); after(); toast('Spel geladen'); }
    catch (er) { toast('Deze code klopt niet'); }
  }
  else if (b.id === 'wis') dialoog('Spel wissen?', '<p>Alle voortgang verdwijnt, ook Nova en prestaties. Dit kan niet ongedaan worden.</p>', 'Wis alles', () => { S = E.nieuw(); sel = 'Takelom'; tab = 'dorp'; after(); });
  else if (b.id === 'test') {
    testBezig = true; testUit = '<div class="bar"><i id="tb" style="width:0"></i></div>'; render();
    window.BALANS.draai(+$('#dagen').value, f => { const t = $('#tb'); if (t) t.style.width = f * 100 + '%'; }, r => {
      const rij = r.ev.filter(([h]) => h >= 8).map(([h, n]) => `<tr><td>${esc(n)}</td><td>${duur((h - 8) * 3600)}</td></tr>`).join('');
      const hg = r.resets.map(([h, n, tot], i) => `<tr><td>Hergroei ${i + 1} (+${n}, totaal ${tot} Nova)</td><td>${duur((h - 8) * 3600)}</td></tr>`).join('');
      testUit = `<table><thead><tr><th>Moment</th><th>Na</th></tr></thead><tbody>${rij}${hg}</tbody></table>
        <p class="intro">Na een Hergroei beginnen de momenten opnieuw. Aan het eind: ${fmt(r.eind.gebouwen)} gebouwen, ${r.eind.open} districten open, ${r.eind.nova} Nova.</p>`;
      testBezig = false; if (tab === 'instel') render();
    });
  }
});
let anker = null;
$('#paneel').addEventListener('click', e => { const b = e.target.closest('button'); const a = b && [...b.attributes].find(a => a.name.startsWith('data-'));
  anker = a ? `[${a.name}="${CSS.escape(a.value)}"]` : null; setTimeout(() => { anker = null; }, 0); }, true);
// Vasthouden = herhaald kopen. De knop wordt bij elke aankoop opnieuw getekend, dus we zoeken hem telkens op via zijn data-sleutel.
const HERHAAL = ['buy', 'magie', 'amb', 'kennis', 'leg', 'bouwhelp'];
let houd = null;
function houdStop() { if (houd) { clearTimeout(houd.t); houd = null; } }
$('#paneel').addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || e.button > 0) return;
  const k = HERHAAL.find(k => b.dataset[k] !== undefined); if (!k) return;
  houdStop(); const sel = `[data-${k}="${b.dataset[k]}"]`, x = e.clientX, y = e.clientY;
  const stap = wacht => { houd.t = setTimeout(() => { const nu = $('#paneel').querySelector(sel); if (!nu || nu.disabled) return houdStop(); houd.herhaald = true; nu.click(); if (houd) stap(Math.max(k === 'bouwhelp' ? 125 : 45, wacht * .85)); }, wacht); };
  houd = { x, y, herhaald: false }; stap(380);
});
addEventListener('pointermove', e => { if (houd && Math.hypot(e.clientX - houd.x, e.clientY - houd.y) > 12) houdStop(); });
['pointerup', 'pointercancel', 'blur'].forEach(t => addEventListener(t, () => { if (houd?.herhaald) slik = true; houdStop(); }));
// Na herhaald kopen telt het loslaten niet nog eens als tik.
let slik = false;
$('#paneel').addEventListener('click', e => { if (slik && e.isTrusted) { slik = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
$('#paneel').addEventListener('pointerdown', () => { slik = false; }, true);
$('#paneel').addEventListener('contextmenu', e => { if (e.target.closest('button')) e.preventDefault(); });
$('#paneel').addEventListener('toggle', e => { const id = e.target.dataset?.boom; if (id) e.target.open ? openBoom.add(id) : openBoom.delete(id); }, true);
$('#paneel').addEventListener('input', e => { if (e.target.id === 'muzvol') { S.instel.volume = e.target.value / 100; muziekInstel(); } else if (e.target.id === 'gelvol') { S.instel.geluidVol = e.target.value / 100; geluidInstel(); } });
$('#paneel').addEventListener('change', e => {
  if (e.target.id === 'gel' || e.target.id === 'gelvol') { S.instel.geluid = $('#gel').checked; S.instel.geluidVol = $('#gelvol').value / 100; geluidInstel(); if (e.target.id === 'gelvol') klank('koop'); bewaar(); }
  else if (e.target.dataset?.auto) { (S.instel.autoUit = S.instel.autoUit || {})[e.target.dataset.auto] = !e.target.checked; bewaar(); }
  else if (e.target.id === 'offm') { S.instel.offlineMelding = e.target.checked; bewaar(); }
  else if (e.target.id === 'muz' || e.target.id === 'muzvol') { S.instel.muziek = $('#muz').checked; S.instel.volume = $('#muzvol').value / 100; muziekInstel(); bewaar(); }
  else if (e.target.dataset.wijs) { const id = e.target.dataset.wijs; if (E.wijs(S, id, e.target.value || null)) { const l = S.lom[id]; toast(l.reis > 0 ? `${E.lomDef(id).naam} gaat op weg naar ${l.d}` : l.d ? `${E.lomDef(id).naam} werkt nu in ${l.d}` : `${E.lomDef(id).naam} is vrij`); after(); } }
});
$('#bol').onclick = () => { const r = E.vangBol(S); if (r) { klank('bol'); E.tel(S, 'bol'); } if (r) toast(`Lichtbol: +${fmt(r.v)} ${RES[r.res].naam.toLowerCase()}`); ververs(); };
function tochtTekst(e) {
  const buit = Object.entries(e.buit).map(([k, v]) => `+${fmt(v)} ${RES[k].naam.toLowerCase()}`).join(', ');
  return `${E.lomDef(e.id).naam} is terug van een ${e.soort.toLowerCase()}${buit ? `: ${buit}` : ''}${e.reliek ? ` · reliek ${D.RELIEK[e.id][0]} ${D.ROMEIN[e.trede - 1]}` : ''}`;
}
function lomEv(ev) {
  const nieuw = ev.filter(e => e.t === 'nieuw').map(e => E.lomDef(e.id).naam);
  if (nieuw.length) toast(nieuw.length === 1 ? `${nieuw[0]} sluit zich aan bij het dorp` : `${nieuw.slice(0, -1).join(', ')} en ${nieuw.at(-1)} sluiten zich aan bij het dorp`);
  for (const e of ev) {
    if (e.t === 'nieuw') continue;
    else if (e.t === 'band' && (e.band % 5 === 0)) toast(`${E.lomDef(e.id).naam} bereikt Band ${e.band}`);
    else if (e.t === 'vondst') toast('Melo heeft een verborgen plek gevonden');
    else if (e.t === 'tocht') { toast(tochtTekst(e)); klank('tocht'); }
  }
}
function wereldEv(ev) {
  for (const e of ev) {
    if (e.t === 'nacht') toast('De nacht valt over het dorp: tikken levert meer op en de nachtgebouwen werken beter');
    else if (e.t === 'dag') toast('Het wordt dag in het dorp');
    else if (e.t === 'geb') toast(`${D.GEB[e.g.id].naam} in ${e.g.d}: ${e.g.tev ? 'de bewoners slapen slecht' : B[e.g.b].naam + ' ligt stil'}${e.g.buit ? ` · Voorhoede: +${fmt(e.g.buit)} hout` : ''}`);
    else if (e.t === 'gebKlaar') toast(e.g.tev ? `${e.g.d} is weer tot rust gekomen` : `${B[e.g.b].naam} werkt weer`);
  }
}
function prest(l) { if (l.length) klank('prest'); if (l.length) toast(l.length === 1 ? `Prestatie: ${l[0].naam}` : l.length <= 3 ? `${l.length} prestaties: ${l.map(a => a.naam).join(', ')}` : `${l.length} nieuwe prestaties behaald`); }
// ---------- Gaven van het woud ----------
let gaveHtml = '';
function gaveKnop() {
  const el = $('#gaven'); if (!el) return; const a = S.gaveAan, n = Object.values(S.gave || {}).reduce((x, y) => x + y, 0);
  const kort = s => s >= 60 ? Math.ceil(s / 60) + ' m' : Math.ceil(s) + ' s';
  const t = a?.over > 0 ? `×${D.GAVE[a.id].x} · ${kort(a.over)}` : `Gaven ${n}`; el.title = a?.over > 0 ? `${D.GAVE[a.id].naam} loopt nog ${duur(a.over)}` : 'Gaven van het woud';
  if (el.textContent !== t) el.textContent = t; el.classList.toggle('aan', !!(a?.over > 0));
  const g = $('#db .gaven'); if ($('#dlg').classList.contains('open') && g) { const h = gaveLijst(); if (h !== gaveHtml) { gaveHtml = h; g.outerHTML = h; } }
}
function gaveLijst() {
  const a = S.gaveAan;
  return `<div class="gaven">${a?.over > 0 ? `<p><b>${D.GAVE[a.id].naam} loopt nog ${duur(a.over)}.</b> Alle productie ×${D.GAVE[a.id].x}.</p>` : ''}` + Object.entries(D.GAVE).map(([id, g]) =>
    `<div class="gv"><div><h3>${g.naam} <span class="nb">${S.gave?.[id] || 0} / ${D.GAVE_MAX}</span></h3><p>${g.tekst}</p></div><div class="gk"><button class="knop klein" data-gave="${id}"${E.gaveKan(S, id) ? '' : ' disabled'}>${a?.over > 0 && a.id === id ? 'Verleng' : 'Zet in'}</button><button class="knop klein licht" data-gkoop="${id}"${E.gaveKoopKan(S, id) ? '' : ' disabled'}>Koop: ${gaveKostTekst(id)}</button></div></div>`).join('') + '</div>';
}
function gaveKostTekst(id) { const [k, v] = E.gavePrijs(S, id); return k === 'nova' ? `${v} Nova` : `${ico(k)}${fmt(v)}`; }
function gaveDialoog() {
  dialoog('Gaven van het woud', `${gaveLijst()}<p class="nb">Eén gave tegelijk; dezelfde opnieuw inzetten verlengt de tijd. De tijd staat stil terwijl je weg bent. Je krijgt een Groeigave bij elke voltooide fase en elke prestatie, soms een Bloeigave als een bosgebeurtenis voorbij is, en twee Woudgaven bij elke Hergroei. Kopen kan ook: elke aankoop maakt de volgende ×1,5 duurder, tot de volgende Hergroei.</p>`, 'Sluiten');
}
$('#gaven').onclick = gaveDialoog;
$('#db').addEventListener('click', e => { const kb = e.target.closest('[data-gkoop]');
  if (kb) { const id = kb.dataset.gkoop; if (E.koopGave(S, id)) { toast(`${D.GAVE[id].naam} gekocht`); bewaar(); $('#db .gaven').outerHTML = gaveLijst(); ververs(); } return; }
  const b = e.target.closest('[data-gave]'); if (!b) return;
  const id = b.dataset.gave; if (E.zetGave(S, id)) { toast(`${D.GAVE[id].naam}: alle productie ×${D.GAVE[id].x}`); E.tel(S, 'gave'); klank('gave'); bewaar(); gaveKnop(); ververs(); } });
function gaveMeld() { if (!S.gaveNieuw?.length) return; const l = S.gaveNieuw; S.gaveNieuw = [];
  const tel = {}; l.forEach(id => tel[id] = (tel[id] || 0) + 1);
  klank('gave'); toast('Gave ontvangen: ' + Object.entries(tel).map(([id, n]) => (n > 1 ? n + '× ' : '') + D.GAVE[id].naam).join(', ')); }
function after() { prest(E.checkAch(S)); bewaar(); render(); }
const klank = s => window.GELUID?.speel(s);
function geluidInstel() { window.GELUID?.instel(S.instel.geluid ?? true, S.instel.geluidVol ?? 0.5); }
// Een fase klaar: geluid en een gouden golf over het district op de plaat.
function faseFx(b) {
  klank('fase'); const d = B[b]?.d; if (stil || !D.DISTRICTS[d]) return;
  const [x, y] = MIDDEN(d), el = document.createElement('div'); el.className = 'golf'; el.style.left = x + '%'; el.style.top = y + '%';
  $('#fx').appendChild(el); setTimeout(() => el.remove(), 1600);
}

// ---------- leven op de dorpsplaat: vuurvliegjes, gloed en opstijgende opbrengst ----------
const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIDDEN = d => { const v = D.DISTRICTS[d].vak; return [v[0] + v[2] / 2, v[1] + v[3] / 2]; };
function districtOpbrengst(d) {
  const m = E.mods(S), tot = {};
  for (const b of E.BK) if (B[b].d === d && S.n[b]) for (const [k, v] of Object.entries(E.perStuk(S, b, m))) tot[k] = (tot[k] || 0) + v * S.n[b];
  return tot;
}
function gloed() {
  for (const el of $$('.spot')) { const d = el.dataset.sel; const op = S.open.includes(d) && Object.values(districtOpbrengst(d)).some(v => v > 0); el.classList.toggle('leeft', op); }
}
let fxT = 0;
function opbrengstFx(dt) {
  if (stil || document.hidden) return; fxT += dt; if (fxT < 2.2) return; fxT = 0;
  const kand = S.open.filter(d => D.DISTRICTS[d]).map(d => [d, districtOpbrengst(d)]).filter(([, t]) => Object.keys(t).length);
  if (!kand.length) return;
  const [d, t] = kand[Math.floor(Math.random() * kand.length)];
  const [k, v] = Object.entries(t).sort((a, b) => b[1] * RES[b[0]].waarde - a[1] * RES[a[0]].waarde)[0];
  const [x, y] = MIDDEN(d), el = document.createElement('div'); el.className = 'stijg';
  el.innerHTML = `${ico(k)}+${fmtR(v * 2.2)}`; el.style.left = (x + (Math.random() * 10 - 5)) + '%'; el.style.top = (y + 4) + '%';
  $('#fx').appendChild(el); setTimeout(() => el.remove(), 2200);
}
// Seli (GDD §9): zolang Ritmische Afstemming of de Symfonie loopt, pulseren de districten die via een actief Verband
// samenwerken, met een lichtende lijn ertussen en opstijgende noten. Alleen beeld: de bonus zelf zit al in de Verbanden.
let seliT = 0;
function seliFx(dt) {
  const a = S.act?.seli; if (stil || document.hidden || !(a?.over > 0)) { seliT = 9; return; }
  seliT += dt; if (seliT < (a.ult ? 1.1 : 1.6)) return; seliT = 0;
  const m = E.mods(S), waar = id => { const l = S.lom[id]; return l && E.inDistrict(S, l.d).includes(id) && D.DISTRICTS[l.d] ? l.d : null; };
  const paren = [], wijken = new Set();
  for (const v of LM.V.filter(v => m.verbanden.includes(v.id))) {
    const ds = [...new Set(v.leden.map(waar).filter(Boolean))]; ds.forEach(d => wijken.add(d));
    for (let i = 1; i < ds.length; i++) paren.push([ds[0], ds[i]]);
  }
  if (!wijken.size && waar('seli')) wijken.add(waar('seli'));
  const fx = $('#fx'), kl = a.ult ? 'ult' : '';
  if (paren.length) {
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'harmlijn ' + kl); sv.setAttribute('viewBox', '0 0 100 100'); sv.setAttribute('preserveAspectRatio', 'none');
    sv.innerHTML = [...new Map(paren.map(p => [p.slice().sort().join(), p])).values()].map(([x, y]) => { const [x1, y1] = MIDDEN(x), [x2, y2] = MIDDEN(y); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" vector-effect="non-scaling-stroke"/>`; }).join('');
    fx.appendChild(sv); setTimeout(() => sv.remove(), 1500);
  }
  for (const d of wijken) {
    const [x, y] = MIDDEN(d), p = document.createElement('div'); p.className = 'harm ' + kl; p.style.left = x + '%'; p.style.top = y + '%'; fx.appendChild(p); setTimeout(() => p.remove(), 1500);
    const n = document.createElement('div'); n.className = 'noot'; n.textContent = Math.random() < .5 ? '♪' : '♫';
    n.style.left = (x + Math.random() * 8 - 4) + '%'; n.style.top = (y - 2) + '%'; fx.appendChild(n); setTimeout(() => n.remove(), 2000);
  }
}
(function vliegjes() {
  const c = $('#vlieg'); if (!c || stil) return; const g = c.getContext('2d'); let W = 0, Hh = 0;
  const pas = () => { const r = c.getBoundingClientRect(); W = c.width = r.width * devicePixelRatio; Hh = c.height = r.height * devicePixelRatio; };
  new ResizeObserver(pas).observe(c); pas();
  const P = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .0006, vy: (Math.random() - .5) * .0004, f: Math.random() * 6.28, r: .6 + Math.random() * 1.2 }));
  (function teken() {
    if (!document.hidden) {
      g.clearRect(0, 0, W, Hh);
      for (const p of P) {
        p.x += p.vx + Math.sin(p.f) * .0003; p.y += p.vy + Math.cos(p.f * .7) * .0002; p.f += .02;
        if (p.x < 0 || p.x > 1) p.vx *= -1; if (p.y < 0 || p.y > 1) p.vy *= -1;
        const a = .35 + .35 * Math.sin(p.f * 1.7), x = p.x * W, y = p.y * Hh, r = p.r * devicePixelRatio;
        const gr = g.createRadialGradient(x, y, 0, x, y, r * 6); gr.addColorStop(0, `rgba(255,226,140,${a})`); gr.addColorStop(1, 'rgba(255,226,140,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 6, 0, 6.29); g.fill();
        g.fillStyle = `rgba(255,248,215,${a + .2})`; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
      }
    }
    requestAnimationFrame(teken);
  })();
})();

// ---------- lus ----------
S = laad();
{
  const weg = (Date.now() - S.t) / 1000;
  if (weg > 60) {
    const o = E.offline(S, weg);
    const regels = E.RK.filter(k => Math.abs(o.winst[k]) >= 1).map(k => `<tr><td>${RES[k].naam}</td><td>${o.winst[k] > 0 ? '+' : ''}${fmt(o.winst[k])}</td></tr>`).join('');
    if (S.instel.offlineMelding && regels) dialoog('Welkom terug', `<p>Je was ${duur(o.sec)} weg. Het dorp werkte ${duur(o.eff)} door op ${Math.round(o.rend * 100)}%${o.sec > o.eff ? ` (de limiet is ${o.limiet} uur)` : ''}.</p><table><tbody>${regels}</tbody></table>${o.vondsten ? `<p>Melo vond ${o.vondsten} verborgen ${o.vondsten > 1 ? 'plekken' : 'plek'}. Kies je beloning bij Lomari.</p>` : ''}${o.ev.filter(e => e.t === 'tocht').map(e => `<p>${tochtTekst(e)}.</p>`).join('')}`);
  }
}
let vorige = performance.now(), sinds = 0, achT = 0, verborgen = false;
setInterval(() => {
  if (verborgen) return;
  const nu = performance.now(), dt = Math.min(5, (nu - vorige) / 1000); vorige = nu;
  E.tick(S, dt); meldBouw(); lomEv(E.lomTick(S, dt)); wereldEv(E.wereld(S, dt)); const auto = E.automatiseer(S, dt); for (const x of auto) E.tel(S, String(x).startsWith('fase ') ? 'fase' : 'koop');   // automatisch bouwen en upgraden telt ook mee voor de doelen
  sinds += dt; achT += dt;
  if (achT > 1) { achT = 0; prest(E.checkAch(S)); doelen(); }
  gaveMeld(); gaveKnop();
  if (sinds > 10) { sinds = 0; bewaar(); }
  if (auto.length && maakSig() !== sig) render(); else ververs();
  opbrengstFx(dt); seliFx(dt);
}, 250);
addEventListener('pagehide', bewaar);
document.addEventListener('visibilitychange', () => { if (document.hidden) { verborgen = true; bewaar(); } else { verborgen = false; const weg = (Date.now() - S.t) / 1000; if (weg > 60) { const o = E.offline(S, weg); toast(`Terug na ${duur(o.sec)}: het dorp heeft ${duur(o.eff)} doorgewerkt`); } vorige = performance.now(); } });
render(); maten();
function muziekInstel() { window.MUZIEK?.instel(S.instel.muziek ?? true, S.instel.volume ?? 0.5); }
muziekInstel(); geluidInstel(); doelen();
if (!S.instel.gidsUit && GIDS.some(g => !g.klaar())) lade(true);
}
