/* Lomari: Idle Village — tekeningen: gebouwen (per fase), districtsemblemen en grondstofpictogrammen.
   Alles is inline SVG, zodat het overal scherp is en offline werkt. */
window.ART = (() => {
  const H = '#6b4a2a', H2 = '#8a6238', H3 = '#a77a48', BL = '#5f9a3e', BL2 = '#7fb85a', ST = '#8f8a80', ST2 = '#b3ada2', GOUD = '#f2c46a', VIOL = '#b98ae0', NEVEL = '#cfe6ef';
  const lantaarn = (x, y) => `<g><line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y - 2}" stroke="${H}" stroke-width="1"/><rect x="${x - 2.5}" y="${y - 2}" width="5" height="6" rx="1.5" fill="${GOUD}"/><circle cx="${x}" cy="${y + 1}" r="5" fill="${GOUD}" opacity=".25"/></g>`;
  const bloem = (x, y, c = VIOL) => `<g>${[0, 72, 144, 216, 288].map(a => `<circle cx="${x + 2.2 * Math.cos(a * Math.PI / 180)}" cy="${y + 2.2 * Math.sin(a * Math.PI / 180)}" r="1.6" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${y}" r="1.1" fill="${GOUD}"/></g>`;
  const schaduw = `<ellipse cx="32" cy="59" rx="22" ry="3.5" fill="#000" opacity=".22"/>`;
  const glans = id => `<defs><radialGradient id="g${id}"><stop offset="0" stop-color="${GOUD}" stop-opacity=".55"/><stop offset="1" stop-color="${GOUD}" stop-opacity="0"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#g${id})"/>`;
  let uid = 0;

  // Elk gebouw: f(fase) → SVG-inhoud in een 64×64 vak, grond op y≈58
  const G = {
    houwerij: f => `<rect x="10" y="40" width="44" height="17" rx="2" fill="${ST}"/><rect x="10" y="40" width="44" height="4" fill="${ST2}"/>
      <path d="M8 40l24-14 24 14z" fill="${H2}"/><rect x="26" y="46" width="12" height="11" rx="1.5" fill="#3d3328"/>
      ${Array.from({ length: Math.min(4, f) }, (_, i) => `<rect x="${12 + i * 10}" y="52" width="8" height="5" rx="1" fill="#cfc7b8" stroke="${ST}" stroke-width=".6"/><path d="M${13 + i * 10} 53.5h5" stroke="#fff" stroke-width=".6" opacity=".7"/>`).join('')}
      <line x1="46" y1="30" x2="52" y2="22" stroke="${H}" stroke-width="2" stroke-linecap="round"/><rect x="49" y="19" width="7" height="4" rx="1" transform="rotate(35 52 21)" fill="${ST2}"/>`,
    rader: f => `<rect x="12" y="36" width="40" height="21" rx="2" fill="${H2}"/><path d="M9 37l23-13 23 13z" fill="${H}"/>
      <g transform="translate(24 46)"><circle r="7" fill="#c9a35a"/><circle r="2.2" fill="#5a4320"/>${[0, 45, 90, 135].map(a => `<rect x="-1.4" y="-9.5" width="2.8" height="19" fill="#c9a35a" transform="rotate(${a})"/>`).join('')}</g>
      ${f >= 2 ? `<g transform="translate(40 49)"><circle r="4.5" fill="#a9adb8"/><circle r="1.5" fill="#4a4f5a"/>${[0, 60, 120].map(a => `<rect x="-1" y="-6.3" width="2" height="12.6" fill="#a9adb8" transform="rotate(${a})"/>`).join('')}</g>` : ''}
      <rect x="36" y="26" width="5" height="10" fill="${ST}"/>`,
    hakplek: f => `<rect x="20" y="44" width="16" height="12" rx="2" fill="${H2}"/><ellipse cx="28" cy="44" rx="8" ry="3" fill="${H3}"/><ellipse cx="28" cy="44" rx="4" ry="1.4" fill="none" stroke="${H}" stroke-width=".8"/>
      <line x1="30" y1="43" x2="40" y2="30" stroke="${H}" stroke-width="2.5" stroke-linecap="round"/><path d="M37 28l7 3-3 5z" fill="${ST2}"/>
      ${Array.from({ length: Math.min(4, f) }, (_, i) => `<rect x="${38 + (i % 2) * 6}" y="${52 - Math.floor(i / 2) * 5}" width="9" height="4.5" rx="2" fill="${i % 2 ? H3 : H2}"/>`).join('')}
      ${f >= 3 ? `<path d="M12 40l20-12 20 12" fill="none" stroke="${H}" stroke-width="2.5"/><line x1="14" y1="40" x2="14" y2="57" stroke="${H}" stroke-width="2"/><line x1="50" y1="40" x2="50" y2="57" stroke="${H}" stroke-width="2"/>` : ''}`,
    zaag: f => `${Array.from({ length: Math.min(3, Math.ceil(f / 2)) }, (_, i) => { const y = 46 - i * 12; return `<rect x="12" y="${y}" width="40" height="3.5" rx="1" fill="${H3}"/><line x1="15" y1="${y + 3}" x2="15" y2="${y + 12}" stroke="${H}" stroke-width="2.5"/><line x1="49" y1="${y + 3}" x2="49" y2="${y + 12}" stroke="${H}" stroke-width="2.5"/>`; }).join('')}
      <circle cx="32" cy="${40 - Math.min(3, Math.ceil(f / 2)) * 12 + 18}" r="7" fill="${ST2}" stroke="${ST}" stroke-width="1.5" stroke-dasharray="2 1.2"/><rect x="18" y="${44 - Math.min(3, Math.ceil(f / 2)) * 12 + 14}" width="28" height="3" fill="${H2}"/>`,
    kroon: f => `<path d="M28 58 C27 40 26 26 30 12 L34 12 C38 26 37 40 36 58z" fill="${H}"/>
      ${Array.from({ length: f }, (_, i) => { const y = 50 - i * 8, w = 10 + i * 2.5; return `<rect x="${32 - w}" y="${y}" width="${w * 2}" height="3" rx="1.5" fill="${H3}"/><rect x="${32 - w + 2}" y="${y - 5}" width="7" height="5" rx="1" fill="#c9a46a"/><path d="M${32 - w + 1} ${y - 5}l4.5-3 4.5 3z" fill="#b5483a"/>`; }).join('')}
      <circle cx="22" cy="${14 - f}" r="9" fill="${BL}"/><circle cx="42" cy="${14 - f}" r="9" fill="${BL}"/><circle cx="32" cy="${8 - f}" r="10" fill="${BL2}"/>`,
    pluk: f => `<circle cx="24" cy="44" r="${10 + f}" fill="${BL}"/><circle cx="36" cy="42" r="${11 + f}" fill="${BL2}"/>${Array.from({ length: f + 2 }, (_, i) => `<path d="M${18 + i * 6} ${36 - (i % 2) * 6}q3-4 6 0q-3 4-6 0z" fill="#9fd07a"/>`).join('')}
      <path d="M38 50h14l-2 8H40z" fill="#c9a46a" stroke="${H}" stroke-width="1"/><path d="M40 50q5-6 10 0" fill="none" stroke="${H}" stroke-width="1.2"/>`,
    liaan: f => `<path d="M4 10 Q32 4 60 10" stroke="${H}" stroke-width="4" fill="none"/>${Array.from({ length: f + 2 }, (_, i) => { const x = 10 + i * (44 / (f + 1)); return `<path d="M${x} 10 q4 12 0 22 q-4 10 0 ${18 + (i % 2) * 6}" stroke="#3f8a6a" stroke-width="2" fill="none"/><path d="M${x} ${24 + (i % 3) * 6}q4-3 7 0q-4 3-7 0z" fill="${BL2}"/>`; }).join('')}`,
    hangtuin: f => `<path d="M6 8 Q32 2 58 8" stroke="${H}" stroke-width="3.5" fill="none"/>${Array.from({ length: Math.min(5, f + 1) }, (_, i) => { const x = 12 + i * 10, y = 26 + (i % 2) * 12; return `<line x1="${x - 4}" y1="7" x2="${x - 5}" y2="${y}" stroke="#c9a46a"/><line x1="${x + 4}" y1="7" x2="${x + 5}" y2="${y}" stroke="#c9a46a"/><path d="M${x - 6} ${y}h12l-2 6h-8z" fill="#a0703c"/><circle cx="${x - 2}" cy="${y - 2}" r="3" fill="${BL}"/><circle cx="${x + 3}" cy="${y - 2}" r="2.5" fill="${BL2}"/>${bloem(x, y - 4)}`; }).join('')}`,
    nest: f => `<ellipse cx="32" cy="48" rx="22" ry="10" fill="${H2}"/><ellipse cx="32" cy="44" rx="16" ry="5" fill="#d9b98a"/><path d="M12 46q20 10 40 0M14 50q18 8 36 0" stroke="${H}" stroke-width="1.5" fill="none"/>${bloem(48, 40)}`,
    familie: f => `<path d="M10 56 Q10 24 32 22 Q54 24 54 56z" fill="${H2}"/><path d="M14 30 Q32 14 50 30" stroke="${BL}" stroke-width="6" fill="none"/><path d="M26 56v-12a6 6 0 0 1 12 0v12z" fill="#3a2614"/><circle cx="20" cy="40" r="3.5" fill="${GOUD}"/><circle cx="44" cy="40" r="3.5" fill="${GOUD}"/>${bloem(14, 28)}${bloem(50, 30, '#e48ab0')}`,
    bessen: f => `<circle cx="22" cy="44" r="11" fill="${BL}"/><circle cx="38" cy="42" r="13" fill="${BL2}"/>${Array.from({ length: 4 + f * 2 }, (_, i) => `<circle cx="${16 + (i * 7) % 30}" cy="${36 + (i * 5) % 14}" r="2" fill="#d23d4a"/>`).join('')}`,
    groeve: f => `<path d="M8 58 L18 38 L30 44 L40 30 L56 58z" fill="${ST}"/><path d="M18 38 L30 44 L26 58 M40 30 L44 58" stroke="${ST2}" stroke-width="1.5" fill="none"/>${Array.from({ length: f }, (_, i) => `<path d="M${10 + i * 6} 58l3-5 4 5z" fill="${ST2}"/>`).join('')}<line x1="44" y1="52" x2="54" y2="40" stroke="${H}" stroke-width="2"/><path d="M50 37q6 1 8 6" stroke="${ST2}" stroke-width="2.5" fill="none"/>`,
    tunnel: f => `<path d="M4 58 Q4 18 32 16 Q60 18 60 58z" fill="#6e5a44"/>${Array.from({ length: Math.min(3, Math.ceil(f / 2)) }, (_, i) => `<path d="M${16 + i * 3} 58v-16a${16 - i * 3} ${16 - i * 3} 0 0 1 ${32 - i * 6} 0v16" fill="${i === 0 ? '#3a2a1a' : 'none'}" stroke="${ST2}" stroke-width="2"/>`).join('')}<path d="M16 58h32" stroke="${H}" stroke-width="2"/>`,
    kristgrot: f => `<path d="M6 58 Q8 22 32 20 Q56 22 58 58z" fill="#5a4a3c"/><path d="M18 58 Q20 36 32 34 Q44 36 46 58z" fill="#241a12"/>${Array.from({ length: f + 1 }, (_, i) => { const x = 22 + i * (20 / Math.max(1, f)), h = 8 + (i % 2) * 6; return `<path d="M${x} 58 l3 -${h} 3 ${h}z" fill="#8fd3e8"/><path d="M${x + 3} ${58 - h} l1.5 ${h} -1.5 0z" fill="#e6fbff"/>`; }).join('')}<circle cx="32" cy="50" r="12" fill="#8fd3e8" opacity=".18"/>`,
    kristader: f => `<path d="M4 58 Q6 16 32 14 Q58 16 60 58z" fill="#4a3c30"/><path d="M14 58 Q16 30 32 28 Q48 30 50 58z" fill="#1c140e"/>${Array.from({ length: f + 2 }, (_, i) => { const x = 16 + i * (28 / (f + 1)), h = 10 + (i % 3) * 5; return `<path d="M${x} 58 l3.5 -${h} 3.5 ${h}z" fill="#b48ae8"/><path d="M${x + 3.5} ${58 - h} l1.5 ${h} -1.5 0z" fill="#f1e4ff"/>`; }).join('')}<path d="M10 40 l8 -6 M54 38 l-7 -5" stroke="#b48ae8" stroke-width="2"/><circle cx="32" cy="48" r="16" fill="#b48ae8" opacity=".15"/>`,
    slijperij: f => `<rect x="10" y="34" width="44" height="24" fill="#6b4a2a"/><path d="M6 36 L32 16 L58 36z" fill="#45478a"/><circle cx="22" cy="48" r="${7 + f * .6}" fill="#b3ada2" stroke="#6b6560" stroke-width="2"/><circle cx="22" cy="48" r="2" fill="#6b6560"/><path d="M38 52 l4 -12 4 12z" fill="#8fd3e8"/><path d="M42 40 l1.5 12 -1.5 0z" fill="#e6fbff"/>${f >= 3 ? '<path d="M46 54 l3 -8 3 8z" fill="#8fd3e8"/>' : ''}`,
    geode: f => `<ellipse cx="32" cy="46" rx="${18 + f}" ry="${13 + f * .6}" fill="#5a4a6a"/><ellipse cx="32" cy="46" rx="${12 + f}" ry="${8 + f * .5}" fill="#2a1f38"/>${Array.from({ length: f + 3 }, (_, i) => { const a = Math.PI * (1.1 + i * .8 / (f + 2)), x = 32 + Math.cos(a) * 10, y = 46 + Math.sin(a) * 6; return `<path d="M${x - 2.5} ${y + 6} l2.5 -9 2.5 9z" fill="#c9a6ea"/>`; }).join('')}<path d="M44 24 q4 -6 8 -2 M46 18 v8" stroke="#f2c46a" stroke-width="1.6" fill="none"/><circle cx="45" cy="27" r="2.2" fill="#f2c46a"/>`,
    werkbank: f => `<rect x="10" y="38" width="44" height="5" rx="1" fill="${H3}"/><line x1="14" y1="43" x2="14" y2="58" stroke="${H}" stroke-width="3"/><line x1="50" y1="43" x2="50" y2="58" stroke="${H}" stroke-width="3"/>
      <line x1="18" y1="36" x2="28" y2="28" stroke="${H}" stroke-width="2"/><rect x="25" y="24" width="8" height="5" rx="1" fill="${ST}" transform="rotate(-40 29 26)"/><path d="M38 36v-10h3v10" fill="${ST2}"/><circle cx="46" cy="33" r="3" fill="none" stroke="${ST}" stroke-width="1.5"/>${f >= 2 ? `<rect x="10" y="48" width="44" height="3" fill="${H2}"/>` : ''}`,
    smidse: f => `<rect x="10" y="30" width="44" height="28" fill="${H2}"/><path d="M6 32 L32 12 L58 32z" fill="#45478a"/><rect x="44" y="10" width="6" height="14" fill="${ST}"/><circle cx="47" cy="6" r="3" fill="#ccc" opacity=".5"/>
      <rect x="18" y="40" width="12" height="18" fill="#2a1a0e"/><circle cx="24" cy="48" r="4" fill="#f08a3a" opacity=".8"/><g transform="translate(42 44)"><circle r="6" fill="none" stroke="${GOUD}" stroke-width="2.5" stroke-dasharray="2.5 1.5"/><circle r="2" fill="${GOUD}"/></g>`,
    zangplek: f => `<ellipse cx="32" cy="50" rx="24" ry="8" fill="#7b4f9e"/><ellipse cx="32" cy="48" rx="20" ry="6" fill="#a47cc4"/><circle cx="32" cy="46" r="${4 + f}" fill="${VIOL}" opacity=".6"/>
      <path d="M38 18v18" stroke="#f3e6c8" stroke-width="2.5"/><ellipse cx="34.5" cy="36" rx="4" ry="3" fill="#f3e6c8"/><path d="M38 18q8 2 6 10" stroke="#f3e6c8" stroke-width="2.5" fill="none"/>`,
    ontmoet: f => `<path d="M28 58 C27 42 26 30 30 18 L34 18 C38 30 37 42 36 58z" fill="${H}"/><circle cx="32" cy="16" r="14" fill="${BL}"/><circle cx="22" cy="20" r="8" fill="${BL2}"/><circle cx="42" cy="20" r="8" fill="${BL2}"/>
      <path d="M16 28v12l3-2 3 2V28z" fill="#7b4f9e"/><path d="M42 28v12l3-2 3 2V28z" fill="#b5483a"/><ellipse cx="32" cy="57" rx="18" ry="3" fill="none" stroke="${VIOL}" stroke-width="2"/>`,
    brug: f => `<line x1="6" y1="20" x2="6" y2="58" stroke="${H}" stroke-width="3"/><line x1="58" y1="20" x2="58" y2="58" stroke="${H}" stroke-width="3"/><path d="M6 32 Q32 52 58 32" stroke="${H3}" stroke-width="3" fill="none"/><path d="M6 22 Q32 40 58 22" stroke="#c9a46a" stroke-width="1.5" fill="none"/>
      ${[14, 22, 32, 42, 50].map(x => `<line x1="${x}" y1="${23 + (16 - Math.abs(32 - x)) * .9}" x2="${x}" y2="${33 + (16 - Math.abs(32 - x)) * 1.1}" stroke="#c9a46a" stroke-width="1"/>`).join('')}`,
    uitkijk: f => `<path d="M30 58 C29 44 29 32 30 22 L34 22 C35 32 35 44 34 58z" fill="${H}"/><path d="M22 34 L31 28 M42 34 L33 28" stroke="${H2}" stroke-width="2.5"/><ellipse cx="32" cy="26" rx="22" ry="5" fill="${H3}"/><ellipse cx="32" cy="25" rx="22" ry="5" fill="none" stroke="#c9a46a" stroke-width="1.2"/>
      ${[12, 20, 28, 36, 44, 52].map(x => `<line x1="${x}" y1="${18 + Math.abs(32 - x) * .08}" x2="${x}" y2="${25 + Math.abs(32 - x) * .05}" stroke="#c9a46a" stroke-width="1"/>`).join('')}<path d="M10 18 Q32 14 54 18" stroke="#c9a46a" stroke-width="1.3" fill="none"/>
      <circle cx="32" cy="12" r="3.5" fill="#f3e6c8" opacity=".85"/><circle cx="32" cy="12" r="7" fill="#f3e6c8" opacity=".18"/><path d="M40 21v-7m0 0l-2 3m2-3l2 3" stroke="#3d5f9a" stroke-width="2" stroke-linecap="round"/>`,
    hangpad: f => `<path d="M2 14 Q8 6 14 14 L14 58 L2 58z" fill="#4f7d3a" opacity=".8"/><path d="M50 14 Q56 6 62 14 L62 58 L50 58z" fill="#4f7d3a" opacity=".8"/>
      <path d="M10 30 Q32 42 54 30" stroke="${H3}" stroke-width="4" fill="none"/>${[16, 22, 28, 34, 40, 46].map(x => `<line x1="${x}" y1="${31 + (10 - Math.abs(32 - x) * .45) * .9}" x2="${x}" y2="${35 + (10 - Math.abs(32 - x) * .45) * .9}" stroke="${H}" stroke-width="1.5"/>`).join('')}
      <path d="M10 22 Q32 32 54 22" stroke="#c9a46a" stroke-width="1.3" fill="none"/>${[16, 24, 32, 40, 48].map(x => `<line x1="${x}" y1="${23 + (10 - Math.abs(32 - x) * .45) * .85}" x2="${x}" y2="${31 + (10 - Math.abs(32 - x) * .45) * .9}" stroke="#c9a46a" stroke-width=".8"/>`).join('')}
      <circle cx="28" cy="30" r="2.6" fill="#3d5f9a"/><path d="M28 33v4m0 0l-3 3m3-3l3 2" stroke="#3d5f9a" stroke-width="1.6" stroke-linecap="round"/><path d="M18 44q2 6-1 10M44 43q-2 5 1 9" stroke="#4f7d3a" stroke-width="1.5" fill="none"/>`,
    valrad: f => `<path d="M4 8h18v12H4z" fill="#3f8aa0"/><path d="M20 12 Q28 14 28 30" stroke="${NEVEL}" stroke-width="4" fill="none"/><g transform="translate(36 38)"><circle r="16" fill="none" stroke="${H2}" stroke-width="3"/>${[0, 45, 90, 135].map(a => `<line x1="${-16 * Math.cos(a * Math.PI / 180)}" y1="${-16 * Math.sin(a * Math.PI / 180)}" x2="${16 * Math.cos(a * Math.PI / 180)}" y2="${16 * Math.sin(a * Math.PI / 180)}" stroke="${H3}" stroke-width="2"/>`).join('')}<circle r="3" fill="${H}"/></g><path d="M8 58q12-4 24 0t24 0" stroke="#3f8aa0" stroke-width="3" fill="none"/>`,
    nevel: f => `${[14, 32, 50].map((x, i) => `<line x1="${x}" y1="58" x2="${x}" y2="${20 + i * 4}" stroke="${H}" stroke-width="2"/><path d="M${x} ${22 + i * 4}q8 4 0 14q-6-6 0-14z" fill="${NEVEL}" opacity=".8"/>`).join('')}<circle cx="32" cy="50" r="5" fill="#f4fbff"/><circle cx="30.5" cy="48.5" r="1.5" fill="#fff"/>`,
    harst: f => `<path d="M22 58 C21 36 22 20 26 6 L38 6 C42 20 43 36 42 58z" fill="${H}"/><path d="M28 12v40M34 8v46" stroke="${H2}" stroke-width="1.5"/>${Array.from({ length: f + 1 }, (_, i) => `<path d="M${30 + (i % 2) * 6} ${20 + i * 7}q2 4 0 6q-2-2 0-6z" fill="#f0b04a"/>`).join('')}<path d="M40 44h8v8h-8z" fill="#c9a46a"/>`,
    lichtv: f => `<line x1="32" y1="58" x2="32" y2="10" stroke="${H}" stroke-width="3"/>${[18, 30, 42].slice(0, Math.min(3, Math.ceil(f / 2) + 1)).map((y, i) => `<path d="M${i % 2 ? 32 : 18} ${y}h14" stroke="${H3}" stroke-width="2"/><circle cx="${i % 2 ? 46 : 18}" cy="${y - 4}" r="5" fill="${GOUD}"/><circle cx="${i % 2 ? 46 : 18}" cy="${y - 4}" r="10" fill="${GOUD}" opacity=".2"/>`).join('')}`,
    wortelk: f => `<path d="M4 20 Q20 26 22 40 M60 18 Q44 26 42 40 M14 6 Q26 16 28 34 M50 6 Q38 16 36 34" stroke="${H}" stroke-width="4" fill="none"/><ellipse cx="32" cy="48" rx="16" ry="10" fill="#3a1e12"/><ellipse cx="32" cy="48" rx="${6 + f}" ry="${4 + f / 2}" fill="#e2643a" opacity=".8"/><circle cx="32" cy="48" r="16" fill="#e2643a" opacity=".15"/>`,
    oudebron: f => `<ellipse cx="32" cy="52" rx="22" ry="7" fill="${ST}"/><ellipse cx="32" cy="50" rx="17" ry="5" fill="#3f8aa0"/><ellipse cx="32" cy="50" rx="${6 + f * 2}" ry="${2 + f * .6}" fill="#8fe0f0"/>
      ${Array.from({ length: f }, (_, i) => `<circle cx="${24 + i * 4}" cy="${40 - (i % 2) * 8 - f}" r="1.6" fill="#c9f4ff"/>`).join('')}<path d="M32 50 Q30 34 32 ${24 - f * 2}" stroke="#c9f4ff" stroke-width="2" fill="none" opacity=".8"/>`,
    // opslag (geen fase)
    stamrek: () => `<line x1="12" y1="58" x2="12" y2="26" stroke="${H}" stroke-width="3"/><line x1="52" y1="58" x2="52" y2="26" stroke="${H}" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<circle cx="${18 + (i % 3) * 14}" cy="${52 - Math.floor(i / 3) * 10}" r="5" fill="${H3}" stroke="${H}" stroke-width="1"/><circle cx="${18 + (i % 3) * 14}" cy="${52 - Math.floor(i / 3) * 10}" r="2" fill="none" stroke="${H}" stroke-width=".7"/>`).join('')}`,
    netrek: () => `<line x1="8" y1="14" x2="56" y2="14" stroke="${H}" stroke-width="3"/><path d="M12 14 Q32 66 52 14" fill="#3f8a6a" opacity=".35" stroke="#3f8a6a" stroke-width="1.5"/>${[18, 26, 34, 42].map(x => `<path d="M${x} 14 Q32 ${50 - Math.abs(32 - x)} ${64 - x} 14" stroke="#3f8a6a" fill="none"/>`).join('')}<circle cx="28" cy="34" r="4" fill="${BL2}"/><circle cx="36" cy="30" r="3.5" fill="${BL}"/>`,
    voorraad: () => `<path d="M8 58 Q8 26 32 24 Q56 26 56 58z" fill="${H2}"/><path d="M20 58v-14a12 12 0 0 1 24 0v14z" fill="#3a2614"/>${[24, 32, 40].map(x => `<rect x="${x - 3}" y="48" width="6" height="10" rx="2" fill="#d86a5a"/>`).join('')}`,
    kelder: () => `<path d="M6 58 Q6 22 32 20 Q58 22 58 58z" fill="${ST}"/><path d="M18 58v-14a14 14 0 0 1 28 0v14z" fill="#2a1e14"/><path d="M18 44a14 14 0 0 1 28 0" stroke="${ST2}" stroke-width="3" fill="none"/><path d="M28 56l2-6 2 6z" fill="#8fd3e8"/>`,
    gerkist: () => `<rect x="10" y="34" width="44" height="24" rx="2" fill="${H2}"/><rect x="10" y="30" width="44" height="7" rx="2" fill="#45478a"/><rect x="29" y="38" width="6" height="6" fill="${GOUD}"/><path d="M16 30l6-12M46 30l-4-14" stroke="${ST}" stroke-width="3"/>`,
    lichtkr: () => `<ellipse cx="32" cy="50" rx="22" ry="7" fill="none" stroke="${VIOL}" stroke-width="3"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${32 + 22 * Math.cos(a * Math.PI / 180)}" cy="${50 + 7 * Math.sin(a * Math.PI / 180)}" r="3" fill="${VIOL}"/>`).join('')}<circle cx="32" cy="36" r="8" fill="${VIOL}" opacity=".5"/><circle cx="32" cy="36" r="4" fill="#fff" opacity=".8"/>`,
  };

  function gebouw(b, fase = 1, opslag = false) {
    const f = G[b]; if (!f) return '';
    const id = ++uid, s = opslag ? 1 : .78 + .055 * (Math.min(fase, 5) - 1);
    let extra = '';
    if (!opslag) {
      if (fase >= 3) extra += lantaarn(10, 30) + lantaarn(54, 26);
      if (fase >= 6) extra += `<circle cx="32" cy="34" r="${18 + 2 * (fase - 6)}" fill="none" stroke="${VIOL}" stroke-width="1.2" opacity=".55"/>`;
      if (fase >= 5) extra += bloem(14, 12) + bloem(50, 10, '#e48ab0') + `<path d="M32 2l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="${VIOL}"/>`;
    }
    return `<svg viewBox="0 0 64 64" aria-hidden="true">${!opslag && fase >= 4 ? glans(id) : ''}${schaduw}<g transform="translate(32 58) scale(${s}) translate(-32 -58)">${f(fase)}</g>${extra}</svg>`;
  }

  // Slinger boven een district: groeit mee met de hoogste fase daar. Fase 2 lantaarns, 3 bloemen, 4 vaantjes, 5 sterrenlicht.
  function slinger(fase, kleur) {
    if (fase < 2) return '';
    const n = 1 + fase, y = x => 5 + 16 * Math.sin(Math.PI * x / 200);
    const groot = (x, yy, g) => `<g transform="translate(${x} ${yy}) scale(2) translate(${-x} ${-yy})">${g}</g>`;
    let h = `<path d="M0 5 Q100 37 200 5" stroke="#2a1c10" stroke-width="3.4" fill="none"/><path d="M0 5 Q100 37 200 5" stroke="${H3}" stroke-width="1.8" fill="none"/>`;
    for (let i = 1; i < n; i++) {
      const x = i * 200 / n, yy = y(x);
      if (fase >= 4 && i % 2 === 0) h += `<path d="M${x - 7} ${yy} h14 l-7 15z" fill="${kleur}" stroke="#f2e4c4" stroke-width="1.2"/>`;
      else h += `<g class="lt">${groot(x, yy + 6, lantaarn(x, yy + 6))}</g>`;
      if (fase >= 3) h += groot(x + 100 / n, y(x + 100 / n) + 1, bloem(x + 100 / n, y(x + 100 / n) + 1, i % 2 ? VIOL : '#e48ab0'));
    }
    if (fase >= 5) for (let i = 0; i < 6; i++) h += `<path class="ster" style="animation-delay:${i * .7}s" transform="translate(${20 + i * 32} ${30 + (i % 3) * 5}) scale(1.8)" d="M0 -4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="${GOUD}"/>`;
    return `<svg viewBox="0 0 200 50" class="slinger f${fase}" aria-hidden="true">${h}</svg>`;
  }

  // Districtsemblemen (wit op de districtskleur, zoals de banieren op de dorpsplaat)
  const E = {
    Takelom: '<path d="M6 18L16 8M18 18L8 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M3 9l5-5 3 3-5 5zM21 9l-5-5-3 3 5 5z" fill="#fff"/>',
    Rikilari: '<path d="M3 16 Q12 6 21 16" stroke="#fff" stroke-width="2" fill="none"/><path d="M3 17h18M6 13v4M9 11v6M12 10.5v6.5M15 11v6M18 13v4" stroke="#fff" stroke-width="1.3"/>',
    Lomavii: '<path d="M5 4h14v10l-7 6-7-6z" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M5 8h14M5 12h14M9 4v14M12 4v16M15 4v14" stroke="#fff" stroke-width="1"/>',
    Dorukha: '<path d="M4 20V11a8 8 0 0 1 16 0v9" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M8 20v-8a4 4 0 0 1 8 0v8" fill="none" stroke="#fff" stroke-width="1.5"/>',
    Moloro: '<ellipse cx="12" cy="13" rx="9" ry="6" fill="none" stroke="#fff" stroke-width="2"/><ellipse cx="12" cy="13" rx="5" ry="3" fill="none" stroke="#fff" stroke-width="1.3"/><path d="M3 13q9 6 18 0" stroke="#fff" stroke-width="1" fill="none"/>',
    Frikto: '<circle cx="12" cy="12" r="5" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="12" cy="12" r="1.6" fill="#fff"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="11" y="2.5" width="2" height="4" fill="#fff" transform="rotate(${a} 12 12)"/>`).join(''),
    Voelari: '<path d="M14 4v12" stroke="#fff" stroke-width="2"/><ellipse cx="11.5" cy="16.5" rx="3.5" ry="2.6" fill="#fff"/><path d="M14 4q6 1 5 7" stroke="#fff" stroke-width="2" fill="none"/>',
    Valunari: '<path d="M12 3 Q19 12 19 15 a7 7 0 0 1 -14 0 Q5 12 12 3z" fill="none" stroke="#fff" stroke-width="2"/><path d="M9 15a3 3 0 0 0 3 3" stroke="#fff" stroke-width="1.4" fill="none"/>',
    Kroveli: '<path d="M4 17l2-9 4 4 2-7 2 7 4-4 2 9z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 20h16" stroke="#fff" stroke-width="2"/>',
    Lomaruun: '<path d="M12 3v8M12 11 Q6 14 4 21M12 11 Q18 14 20 21M12 11v10M12 15 Q8 17 8 21M12 15 Q16 17 16 21" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="12" cy="11" r="2.2" fill="#fff"/>',
  };
  const embleem = (d, kleur) => `<svg viewBox="0 0 32 40" class="banier" aria-hidden="true"><path d="M2 0h28v32l-14 8-14-8z" fill="${kleur}"/><path d="M2 0h28v3H2z" fill="#000" opacity=".2"/><path d="M5 3h22v27l-11 6-11-6z" fill="none" stroke="#f2e4c4" stroke-opacity=".5"/><g transform="translate(4 6)">${E[d] || ''}</g></svg>`;

  // Grondstofpictogrammen 16×16
  const R = {
    hout: '<circle cx="8" cy="8" r="6.5" fill="#b07a3e"/><circle cx="8" cy="8" r="4" fill="none" stroke="#7a5228" stroke-width=".9"/><circle cx="8" cy="8" r="1.6" fill="none" stroke="#7a5228" stroke-width=".9"/>',
    bladeren: '<path d="M3 13 Q2 4 13 3 Q14 12 3 13z" fill="#6fa24a"/><path d="M3.5 12.5 L11 5" stroke="#3e6a26" stroke-width="1"/>',
    lianen: '<path d="M3 2 q6 3 2 6 t3 6" stroke="#3f8a6a" stroke-width="2" fill="none"/><path d="M8 6q4-2 5 1q-3 2-5-1z" fill="#7fb85a"/>',
    voedsel: '<circle cx="5.5" cy="10" r="3.2" fill="#d23d4a"/><circle cx="10.5" cy="10.5" r="3.2" fill="#e05a5a"/><circle cx="8" cy="6" r="3" fill="#c22f40"/><path d="M8 3q2-3 4-1" stroke="#5f9a3e" stroke-width="1.3" fill="none"/>',
    steen: '<path d="M2 12 L5 5 L10 3 L14 8 L12 13z" fill="#9a948a"/><path d="M5 5l3 4 6-1M8 9l-1 4" stroke="#c9c4ba" stroke-width=".9" fill="none"/>',
    gereedschap: '<path d="M4 13l6-6" stroke="#8a6238" stroke-width="2.2" stroke-linecap="round"/><path d="M8 3h6v4h-2l-3 -1z" fill="#b3ada2"/>',
    kristal: '<path d="M8 1 L13 6 L8 15 L3 6z" fill="#8fd3e8"/><path d="M3 6h10M8 1v14" stroke="#e6fbff" stroke-width=".8"/>',
    energie: '<circle cx="8" cy="8" r="7" fill="#c48ae8" opacity=".3"/><path d="M8 8 m0 -1 a1 1 0 1 1 -1 1 a2 2 0 1 1 2 2 a3 3 0 1 1 -3 -3 a4.5 4.5 0 1 1 4.5 4.5" stroke="#c48ae8" stroke-width="1.5" fill="none"/>',
    instrument: '<path d="M5 2v9" stroke="#8a5a2b" stroke-width="1.6"/><ellipse cx="5" cy="12" rx="3.6" ry="2.8" fill="#d9a66b"/><path d="M9 3q4 1 4 5M9 6q2 .5 2 2.5" stroke="#d9a66b" stroke-width="1.3" fill="none"/>',
    remedie: '<path d="M6 2h4v3l2 3v6H4V8l2-3z" fill="#9bc26a"/><path d="M6 2h4" stroke="#5d7a3a" stroke-width="1.4"/><path d="M8 8v4M6 10h4" stroke="#f3f7e8" stroke-width="1.4"/>',
    plank: '<rect x="2" y="4" width="12" height="3" rx=".8" fill="#d8b27a"/><rect x="2" y="9" width="12" height="3" rx=".8" fill="#b88a52"/><path d="M4 5.5h5M6 10.5h6" stroke="#8a6238" stroke-width=".7"/>',
    gepolijst: '<path d="M3 6l5-3 5 3v5l-5 3-5-3z" fill="#cfc7b8"/><path d="M3 6l5 3 5-3M8 9v5" stroke="#8f8a80" stroke-width=".9" fill="none"/><path d="M5 5.5l2-1.2" stroke="#fff" stroke-width="1"/>',
    mechanisme: '<circle cx="6" cy="9" r="3.6" fill="#c9a35a"/><circle cx="6" cy="9" r="1.2" fill="#5a4320"/><path d="M6 4v1.4M6 12.6V14M1 9h1.4M9.6 9H11M2.5 5.5l1 1M8.5 11.5l1 1M2.5 12.5l1-1M8.5 6.5l1-1" stroke="#c9a35a" stroke-width="1.6"/><circle cx="12" cy="5" r="2.4" fill="#a9adb8"/><circle cx="12" cy="5" r=".8" fill="#4a4f5a"/>',
    onderdeel: '<circle cx="8" cy="8" r="4.2" fill="#a9adb8"/><circle cx="8" cy="8" r="1.6" fill="#4a4f5a"/><path d="M8 1.5v2.5M8 12v2.5M1.5 8h2.5M12 8h2.5M3.4 3.4l1.8 1.8M10.8 10.8l1.8 1.8M3.4 12.6l1.8-1.8M10.8 5.2l1.8-1.8" stroke="#a9adb8" stroke-width="2"/>',
    nevelparel: '<circle cx="8" cy="9" r="5" fill="#eef8fc"/><circle cx="6.5" cy="7.5" r="1.5" fill="#fff"/><path d="M2 4q3-2 6 0t6 0" stroke="#cfe6ef" stroke-width="1.2" fill="none"/>',
    kroonhars: '<path d="M8 2 Q13 9 13 11 a5 5 0 0 1 -10 0 Q3 9 8 2z" fill="#f0b04a"/><circle cx="6.5" cy="10" r="1.3" fill="#ffe2a0"/>',
    wortelgloed: '<circle cx="8" cy="8" r="7" fill="#e2643a" opacity=".25"/><path d="M8 2v6M8 8 Q4 10 3 14M8 8 Q12 10 13 14M8 8v6" stroke="#e2643a" stroke-width="1.6" fill="none"/><circle cx="8" cy="8" r="2" fill="#ffb27a"/>',
  };
  const res = k => `<svg viewBox="0 0 16 16" class="ri" aria-hidden="true">${R[k] || ''}</svg>`;

  // Goedgekeurde afbeeldingen. Nieuw district: zet de bestanden in gebouw/ (klein, 144×144),
  // gebouw/groot/ en gebouw/district/<naam>.jpg, en voeg de namen hieronder toe. Zonder afbeelding valt het spel terug op de SVG-tekening.
  const BEELD = new Set(['kruidhut', 'schaaf', 'smeed', 'hakplek', 'zaag', 'kroon', 'stamrek', 'pluk', 'liaan', 'hangtuin', 'netrek', 'nest', 'familie', 'bessen', 'voorraad', 'groeve', 'tunnel', 'kristgrot', 'kristader', 'kelder', 'werkbank', 'smidse', 'slijperij', 'gerkist', 'zangplek', 'ontmoet', 'geode', 'lichtkr', 'brug', 'uitkijk', 'hangpad', 'valrad', 'nevel', 'harst', 'lichtv', 'wortelk', 'oudebron']);
  const DBEELD = new Set(['Takelom', 'Lomavii', 'Moloro', 'Dorukha', 'Frikto', 'Voelari', 'Rikilari', 'Valunari', 'Kroveli', 'Lomaruun']);
  const beeld = b => BEELD.has(b) ? `gebouw/${b}.jpg` : null;
  const beeldGroot = b => BEELD.has(b) ? `gebouw/groot/${b}.jpg` : null;
  const districtBeeld = d => DBEELD.has(d) ? `gebouw/district/${d.toLowerCase()}.jpg` : null;
  const beeldLijst = () => [...[...BEELD].flatMap(b => [beeld(b), beeldGroot(b)]), ...[...DBEELD].map(districtBeeld)];

  return { gebouw, slinger, embleem, res, heeft: b => !!G[b], beeld, beeldGroot, districtBeeld, beeldLijst };
})();
