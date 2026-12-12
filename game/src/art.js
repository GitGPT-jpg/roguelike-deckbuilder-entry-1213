// art.js — all vector art as inline SVG: card motifs, intent icons, the night-keeper and
// ten distinct living-book enemies. No images, no emoji; everything is drawn paths and gradients.

const P = {
  flame:'M50 8 C62 30 78 40 78 62 A28 28 0 1 1 22 62 C22 44 38 34 44 20 C48 30 54 34 58 36 C54 26 52 16 50 8 Z',
  shield:'M50 6 L84 18 V48 C84 72 68 88 50 96 C32 88 16 72 16 48 V18 Z',
  spark:'M54 4 L22 56 H46 L40 96 L80 40 H54 Z',
  jab:'M14 78 L70 22 L84 36 L30 90 Z M70 22 L88 12 L78 34 Z',
  book:'M24 14 H76 V86 H24 Z M24 14 C34 24 66 24 76 14 M50 24 V80',
  twin:'M32 10 C40 28 52 34 52 52 A20 20 0 1 1 12 52 C12 38 24 30 28 20 Z M68 22 C74 36 86 42 86 56 A18 18 0 1 1 50 56 C50 44 60 38 64 30 Z',
  blade:'M18 84 L66 16 L84 8 L78 30 L34 88 Z M14 70 L30 86 L22 94 L8 78 Z',
  index:'M20 18 H80 M20 38 H80 M20 58 H62 M20 78 H70 M12 18 h.1 M12 38 h.1',
  storm:'M28 30 a18 14 0 1 1 8-26 a22 16 0 1 1 30 10 a16 12 0 1 1-6 22 H34 Z M46 58 L36 82 H50 L42 98 L66 68 H52 L60 58 Z',
  ink:'M50 8 C50 8 20 44 20 64 A30 28 0 1 0 80 64 C80 44 50 8 50 8 Z',
  redact:'M14 26 H86 V44 H14 Z M14 56 H64 V74 H14 Z',
  shelf:'M16 22 H84 M16 52 H84 M16 82 H84 M28 22 V52 M44 22 V52 M64 52 V82 M34 52 V82',
  note:'M30 14 H72 V70 H30 Z M30 70 L72 70 L58 88 H30 Z M40 32 H62 M40 46 H56',
  xref:'M24 20 C44 20 56 80 76 80 M76 20 C56 20 44 80 24 80 M24 12 v16 M76 72 v16',
  veil:'M20 14 C40 34 60 34 80 14 V72 C60 90 40 90 20 72 Z M36 30 v34 M50 36 v36 M64 30 v34',
  lamp:'M38 22 H62 L70 58 H30 Z M50 22 V12 M34 70 H66 M42 82 H58 M50 58 V70',
  bind:'M28 12 H72 V88 H28 Z M28 30 H72 M28 70 H72 M42 12 V88',
  soot:'M26 74 a16 14 0 1 1 6-28 a20 16 0 1 1 34 6 a14 12 0 1 1-4 22 Z',
  pyre:'M20 84 H80 M30 84 L50 34 L70 84 M38 62 H62 M50 12 C58 24 66 28 66 40 A16 16 0 1 1 34 40 C34 30 44 24 50 12 Z',
  triple:'M18 84 L44 20 L56 84 M44 20 L70 84 M30 56 H62',
  quill:'M78 10 C50 16 26 44 20 82 L14 92 L26 86 C62 78 86 46 78 10 Z M26 78 C42 56 58 38 74 24',
  catalog:'M18 20 H82 V84 H18 Z M18 38 H82 M18 56 H82 M34 20 V84',
  bookmark:'M34 8 H66 V92 L50 74 L34 92 Z',
  reread:'M24 50 a26 26 0 1 1 8 18 M24 34 V52 H42',
  notes:'M22 16 H78 M22 36 H78 M22 56 H56 M22 76 H66 M84 66 l8 18 M76 84 h16',
  heart:'M50 88 C20 64 14 44 14 32 A18 18 0 0 1 50 24 A18 18 0 0 1 86 32 C86 44 80 64 50 88 Z',
  pact:'M50 12 a38 38 0 1 0 .1 0 M50 30 l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2 Z',
  seal:'M50 14 a30 30 0 1 0 .1 0 M38 88 L50 66 L62 88 L56 96 L50 88 L44 96 Z',
  wildfire:'M14 86 C30 60 26 44 40 26 C44 40 52 44 58 40 C56 26 62 14 72 6 C74 30 90 42 88 64 A26 24 0 0 1 40 88 Z',
  final:'M22 12 H78 V88 H22 Z M34 30 H66 M34 46 H66 M50 58 l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1 Z',
  living:'M20 84 C20 40 34 18 50 18 C66 18 80 40 80 84 C64 72 36 72 20 84 Z M38 44 h.1 M62 44 h.1 M40 60 C46 66 54 66 60 60',
  phoenix:'M50 90 C34 70 18 62 12 38 C26 46 34 44 40 34 C38 20 46 8 58 4 C54 18 62 24 74 22 C66 34 76 42 88 40 C80 64 64 76 50 90 Z',
  inferno:'M50 4 C58 26 84 36 84 62 A34 32 0 1 1 16 62 C16 42 34 32 40 16 C44 28 50 32 56 34 C50 24 48 12 50 4 Z',
  vault:'M18 14 H82 V86 H18 Z M50 34 a16 16 0 1 0 .1 0 M50 50 v12 M30 14 v72',
  dawn:'M14 78 H86 M26 78 a24 24 0 0 1 48 0 M50 22 V10 M24 36 L16 28 M76 36 L84 28',
  library:'M14 88 V34 L34 22 V88 M34 88 V18 L56 12 V88 M56 88 V30 L86 20 V88 M14 88 H86',
  gilded:'M50 10 a40 40 0 1 0 .1 0 M50 28 v44 M62 40 C56 32 38 34 38 46 C38 58 62 56 62 66 C62 78 42 78 36 68',
  sword:'M20 80 L68 20 L84 12 L80 32 L34 86 Z M14 66 L34 86 L24 94 L8 76 Z',
  arrow:'M50 8 L78 40 H60 V92 H40 V40 H22 Z',
  droplet:'M50 8 C50 8 24 42 24 62 A26 26 0 1 0 76 62 C76 42 50 8 50 8 Z',
  crack:'M54 6 L38 40 H56 L34 94 L74 44 H52 L68 6 Z',
  coin:'M50 12 a38 38 0 1 0 .1 0 M50 30 v40 M64 40 C58 32 40 34 40 46 C40 58 60 56 60 66 C60 78 42 78 36 68',
  heartSmall:'M50 86 C22 62 16 44 16 32 A17 17 0 0 1 50 26 A17 17 0 0 1 84 32 C84 44 78 62 50 86 Z',
  deck:'M26 14 H74 V86 H26 Z M18 22 H26 M18 22 V78 H66',
  map:'M14 24 L38 14 L62 24 L86 14 V76 L62 86 L38 76 L14 86 Z M38 14 V76 M62 24 V86',
  camp:'M50 14 C60 32 74 40 74 60 A24 24 0 1 1 26 60 C26 44 40 36 44 24 C48 32 54 36 58 37 C54 29 52 21 50 14 Z M18 88 H82',
  chest:'M16 38 H84 V84 H16 Z M16 38 C16 22 84 22 84 38 M42 54 H58 V68 H42 Z',
  shop:'M22 34 H78 L84 88 H16 Z M36 34 a14 14 0 0 1 28 0',
  elite:'M50 6 L62 34 L92 36 L68 56 L76 88 L50 70 L24 88 L32 56 L8 36 L38 34 Z',
  question:'M36 34 a14 14 0 1 1 20 12 C50 50 50 56 50 62 M50 78 h.1',
  skull:'M50 12 a34 30 0 1 0 .1 0 M36 52 h.1 M64 52 h.1 M40 84 v-14 M50 86 v-14 M60 84 v-14',
};
export function motif(name, size = 54, color = '#ffd98a') {
  const d = P[name] || P.flame;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
export function icon(name, size = 18, color = 'currentColor') {
  const d = P[name] || P.flame;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="vertical-align:-3px" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/** A living-book enemy figure: cover, pages, eyes and kind-specific limbs, tinted by hue. */
export function enemyFigure(kind, hue, scale = 1) {
  const c = `hsl(${hue} 62% 46%)`, dark = `hsl(${hue} 58% 26%)`, glow = `hsl(${hue} 95% 72%)`;
  const extras = {
    moth: `<path d="M70 90 C20 50 6 110 44 150 C60 132 68 118 70 104 Z M170 90 C220 50 234 110 196 150 C180 132 172 118 170 104 Z" fill="${c}" opacity=".55"/>`,
    sprite: `<circle cx="52" cy="70" r="14" fill="${glow}" opacity=".8"/><circle cx="188" cy="70" r="14" fill="${glow}" opacity=".8"/>`,
    golem: `<rect x="30" y="96" width="34" height="86" rx="12" fill="${dark}"/><rect x="176" y="96" width="34" height="86" rx="12" fill="${dark}"/>`,
    candle: `<path d="M120 6 C132 28 146 36 146 54 A26 24 0 1 1 94 54 C94 38 112 28 120 6Z" fill="#ffb84d"/>`,
    wraith: `<path d="M78 196 l14-22 14 22 14-22 14 22 14-22 14 22" fill="none" stroke="${glow}" stroke-width="6"/>`,
    archivist: `<path d="M84 30 L120 6 L156 30 L146 48 H94 Z" fill="#f2b544"/>`,
    binder: `<path d="M40 120 H200 M40 160 H200" stroke="#d9c9a3" stroke-width="7"/>`,
    'pyre-knight': `<path d="M120 0 L138 44 H102 Z" fill="#ff7a3c"/><path d="M196 70 L226 150 L204 158 L182 88 Z" fill="#cfd8e6"/>`,
    'first-book': `<circle cx="120" cy="66" r="34" fill="none" stroke="${glow}" stroke-width="5"/><path d="M120 32 v-18 M120 100 v14 M86 66 H66 M174 66 h-20" stroke="${glow}" stroke-width="5"/>`,
    tome: `<path d="M52 150 C30 168 22 190 30 206 M188 150 C210 168 218 190 210 206" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  }[kind] || '';
  return `<svg viewBox="0 0 240 230" width="${Math.round(196 * scale)}" height="${Math.round(188 * scale)}" aria-hidden="true">
    <ellipse cx="120" cy="216" rx="76" ry="12" fill="rgba(0,0,0,.45)"/>
    ${extras}
    <path d="M62 44 C86 30 154 30 178 44 V196 C154 182 86 182 62 196 Z" fill="${dark}"/>
    <path d="M70 52 C92 40 148 40 170 52 V188 C148 176 92 176 70 188 Z" fill="#f3e5c3"/>
    <path d="M120 44 V190" stroke="${dark}" stroke-width="5"/>
    <path d="M82 128 H108 M82 144 H108 M132 128 H158 M132 144 H158" stroke="#b49b6d" stroke-width="5" stroke-linecap="round"/>
    <circle cx="94" cy="92" r="13" fill="#fff"/><circle cx="146" cy="92" r="13" fill="#fff"/>
    <circle cx="96" cy="94" r="6.5" fill="#1c1426"/><circle cx="144" cy="94" r="6.5" fill="#1c1426"/>
    <path d="M80 72 L108 82 M160 72 L132 82" stroke="#1c1426" stroke-width="6" stroke-linecap="round"/>
    <path d="M100 166 C112 156 128 156 140 166 L132 178 L120 168 L108 178 Z" fill="#1c1426"/>
    <circle cx="120" cy="118" r="9" fill="${glow}"/>
  </svg>`;
}
/** The night-keeper: hooded archivist with a brass lamp. */
export function keeperFigure() {
  return `<svg viewBox="0 0 240 230" width="188" height="180" aria-hidden="true">
    <ellipse cx="120" cy="216" rx="72" ry="12" fill="rgba(0,0,0,.45)"/>
    <path d="M120 18 C84 18 62 52 60 92 L48 206 H192 L180 92 C178 52 156 18 120 18Z" fill="#2c3e63"/>
    <path d="M120 34 C96 34 82 58 82 86 C82 112 98 128 120 128 C142 128 158 112 158 86 C158 58 144 34 120 34Z" fill="#e8b98d"/>
    <path d="M82 78 C88 44 152 44 158 78 C140 62 100 62 82 78Z" fill="#1d2a47"/>
    <circle cx="104" cy="88" r="5" fill="#241a12"/><circle cx="136" cy="88" r="5" fill="#241a12"/>
    <path d="M108 110 C116 116 124 116 132 110" stroke="#8a5a34" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M84 140 H156 L166 206 H74 Z" fill="#3d5484"/>
    <path d="M96 152 h48 M96 170 h48" stroke="#f2b544" stroke-width="5" stroke-linecap="round"/>
    <path d="M176 128 h34 l6 44 h-46 Z" fill="#8a6420"/><rect x="182" y="136" width="22" height="28" rx="4" fill="#ffd98a"/>
    <path d="M193 128 v-14 M182 114 h22" stroke="#c9973f" stroke-width="6" stroke-linecap="round"/>
    <circle cx="193" cy="150" r="34" fill="rgba(255,196,86,.22)"/>
  </svg>`;
}
