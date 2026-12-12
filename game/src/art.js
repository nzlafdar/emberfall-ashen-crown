// Original SVG art: layered scenery per act, the hero, every foe, and card motifs.
// Everything is drawn from shapes at runtime — no image files, no network.
const ACT_SKIES = [
  ['#2b1055', '#7597de', '#f6c177', '#3b1d5a'],   // Act I: dusk over the cinder fields
  ['#0f2027', '#2c5364', '#a8e063', '#12262e'],   // Act II: the flooded hollow
  ['#1a0505', '#5c0e0e', '#ff7a3c', '#2a0808'],   // Act III: the burning crown
];
export function scenerySvg(act, seedNum = 7) {
  const [top, mid, glow, hill] = ACT_SKIES[(act - 1) % 3];
  let stars = '';
  let s = seedNum * 7919 + act * 131;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 70; i++) stars += `<circle cx="${(rnd() * 1280).toFixed(0)}" cy="${(rnd() * 300).toFixed(0)}" r="${(rnd() * 1.8 + 0.6).toFixed(1)}" fill="#fff" opacity="${(0.25 + rnd() * 0.65).toFixed(2)}"/>`;
  const ridge = (base, amp, fill, op) => {
    let d = `M0 ${base}`;
    for (let x = 0; x <= 1280; x += 80) d += ` L${x} ${(base - rnd() * amp).toFixed(0)}`;
    return `<path d="${d} L1280 720 L0 720 Z" fill="${fill}" opacity="${op}"/>`;
  };
  const towers = act === 3
    ? `<g fill="#160404"><path d="M180 560 L215 300 L250 560Z"/><path d="M1010 560 L1055 250 L1100 560Z"/><rect x="1038" y="215" width="34" height="46"/><path d="M1030 218 L1055 175 L1080 218Z"/></g>
       <circle cx="1055" cy="238" r="11" fill="#ffb38a"/><circle cx="215" cy="330" r="8" fill="#ffb38a"/>`
    : act === 2
      ? `<g stroke="#0a1a20" stroke-width="13" fill="none" stroke-linecap="round"><path d="M150 580 Q140 430 105 380"/><path d="M1130 590 Q1150 440 1195 385"/><path d="M150 500 Q90 470 60 420"/><path d="M1135 510 Q1200 485 1235 435"/></g>
         <ellipse cx="640" cy="668" rx="560" ry="42" fill="#9fd8c9" opacity="0.16"/>`
      : `<g fill="#241033"><path d="M120 575 L160 395 L200 575Z"/><path d="M1085 575 L1130 365 L1175 575Z"/><rect x="1112" y="330" width="36" height="44"/><path d="M1104 334 L1130 292 L1156 334Z"/></g>
         <circle cx="1130" cy="352" r="10" fill="#ffd98a"/>`;
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky${act}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${glow}"/>
    </linearGradient></defs>
    <rect width="1280" height="720" fill="url(#sky${act})"/>${stars}
    <circle cx="${act === 2 ? 250 : 1020}" cy="148" r="44" fill="${glow}" opacity="0.9"/>
    <circle cx="${act === 2 ? 250 : 1020}" cy="148" r="70" fill="${glow}" opacity="0.22"/>
    ${ridge(430, 130, hill, 0.55)}${ridge(520, 95, hill, 0.8)}${towers}
    <path d="M0 600 Q320 555 640 592 T1280 585 L1280 720 L0 720Z" fill="#120806"/>
    <path d="M0 648 Q400 618 1280 640 L1280 720 L0 720Z" fill="#0a0503"/>
  </svg>`;
}
export function heroSvg() {
  return `<svg viewBox="0 0 220 260" aria-hidden="true">
    <path d="M62 246 Q52 150 78 96 L142 96 Q168 150 158 246 Q110 228 62 246Z" fill="#7c2d12"/>
    <path d="M74 246 Q68 160 88 104 L132 104 Q152 160 146 246 Q110 232 74 246Z" fill="#9a3412"/>
    <path d="M84 118 L136 118 L128 196 L92 196Z" fill="#44403c"/>
    <path d="M84 118 L136 118 L133 140 L87 140Z" fill="#78716c"/>
    <circle cx="110" cy="140" r="13" fill="#f2c14e" stroke="#fff3c4" stroke-width="3"/>
    <path d="M110 131 L117 144 L103 144Z" fill="#b91c1c"/>
    <circle cx="110" cy="76" r="30" fill="#e8b48c"/>
    <path d="M78 72 Q80 34 110 32 Q140 34 142 72 Q128 52 110 54 Q92 52 78 72Z" fill="#292524"/>
    <path d="M84 44 Q110 22 136 44 L130 58 Q110 44 90 58Z" fill="#b45309"/>
    <circle cx="99" cy="78" r="4" fill="#1c1917"/><circle cx="121" cy="78" r="4" fill="#1c1917"/>
    <path d="M100 94 Q110 99 120 94" stroke="#92400e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M140 118 Q178 96 196 58 L206 64 Q192 112 152 140Z" fill="#e8b48c"/>
    <g transform="rotate(24 198 60)"><rect x="193" y="6" width="10" height="66" rx="4" fill="#d6d3d1"/><path d="M188 10 L198 -14 L208 10Z" fill="#f5f5f4"/><rect x="182" y="70" width="32" height="8" rx="3" fill="#b45309"/><rect x="194" y="78" width="8" height="20" rx="3" fill="#451a03"/></g>
    <path d="M80 122 Q46 140 40 178 L58 186 Q66 156 88 142Z" fill="#e8b48c"/>
    <path d="M18 150 Q44 138 66 150 L62 208 Q40 226 22 208Z" fill="#57534e" stroke="#f2c14e" stroke-width="4"/>
    <path d="M42 162 L52 184 L32 184Z" fill="#ff7a3c"/>
  </svg>`;
}
// Foes are built from a body plan + palette so each species reads differently at a glance.
const FOE_ART = {
  imp:     { body: '#b91c1c', belly: '#fca5a5', kind: 'horned' },
  hound:   { body: '#44403c', belly: '#a8a29e', kind: 'beast' },
  cultist: { body: '#581c87', belly: '#c4b5fd', kind: 'robed' },
  golem:   { body: '#57534e', belly: '#d6d3d1', kind: 'golem' },
  wraith:  { body: '#155e75', belly: '#a5f3fc', kind: 'ghost' },
  serpent: { body: '#166534', belly: '#bbf7d0', kind: 'serpent' },
  knight:  { body: '#334155', belly: '#cbd5e1', kind: 'knight' },
  witch:   { body: '#701a3a', belly: '#fbcfe8', kind: 'robed' },
  brute:   { body: '#7c2d12', belly: '#fdba74', kind: 'horned' },
  spider:  { body: '#27272a', belly: '#fda4af', kind: 'spider' },
  sentinel:{ body: '#713f12', belly: '#fde68a', kind: 'golem' },
  queen:   { body: '#831843', belly: '#f9a8d4', kind: 'queen' },
  wyrm:    { body: '#991b1b', belly: '#fecaca', kind: 'serpent' },
  crown:   { body: '#451a03', belly: '#f2c14e', kind: 'queen' },
};
export function foeSvg(artKey) {
  const a = FOE_ART[artKey] || FOE_ART.imp;
  const eyes = `<circle cx="94" cy="92" r="7" fill="#fde047"/><circle cx="126" cy="92" r="7" fill="#fde047"/>
    <circle cx="94" cy="92" r="3" fill="#111"/><circle cx="126" cy="92" r="3" fill="#111"/>`;
  const mouth = `<path d="M92 118 Q110 132 128 118 L122 130 L114 121 L106 130 L98 121Z" fill="#fff"/>`;
  let inner = '';
  if (a.kind === 'horned') inner = `
    <path d="M52 246 Q44 140 78 96 L142 96 Q176 140 168 246 Q110 228 52 246Z" fill="${a.body}"/>
    <ellipse cx="110" cy="182" rx="34" ry="46" fill="${a.belly}" opacity="0.85"/>
    <circle cx="110" cy="88" r="42" fill="${a.body}"/>
    <path d="M74 62 Q48 30 34 44 Q52 78 76 84Z" fill="#e7e5e4"/><path d="M146 62 Q172 30 186 44 Q168 78 144 84Z" fill="#e7e5e4"/>
    ${eyes}${mouth}
    <path d="M58 150 Q22 170 16 212 L38 218 Q46 188 68 172Z" fill="${a.body}"/>
    <path d="M162 150 Q198 170 204 212 L182 218 Q174 188 152 172Z" fill="${a.body}"/>
    <path d="M14 210 L4 232 L24 224 L28 240 L40 218Z" fill="#e7e5e4"/><path d="M206 210 L216 232 L196 224 L192 240 L180 218Z" fill="#e7e5e4"/>`;
  else if (a.kind === 'beast') inner = `
    <ellipse cx="112" cy="180" rx="76" ry="52" fill="${a.body}"/>
    <ellipse cx="112" cy="198" rx="52" ry="32" fill="${a.belly}" opacity="0.8"/>
    <circle cx="178" cy="128" r="40" fill="${a.body}"/>
    <path d="M196 150 L238 166 L198 184Z" fill="${a.body}"/><path d="M204 168 L214 186 L224 168Z" fill="#fff"/>
    <path d="M152 96 L142 58 L172 82Z" fill="${a.body}"/><path d="M186 92 L196 52 L210 88Z" fill="${a.body}"/>
    <circle cx="188" cy="124" r="7" fill="#f87171"/><circle cx="188" cy="124" r="3" fill="#111"/>
    <path d="M44 158 Q8 140 6 104 L26 100 Q32 132 56 142Z" fill="${a.body}"/>
    <rect x="66" y="216" width="18" height="36" rx="8" fill="${a.body}"/><rect x="140" y="216" width="18" height="36" rx="8" fill="${a.body}"/>
    <path d="M84 132 L96 108 L108 132 L120 108 L132 132" stroke="#ff7a3c" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  else if (a.kind === 'robed') inner = `
    <path d="M56 250 Q60 130 110 78 Q160 130 164 250 Q110 232 56 250Z" fill="${a.body}"/>
    <path d="M76 250 Q82 150 110 108 Q138 150 144 250 Q110 238 76 250Z" fill="${a.belly}" opacity="0.35"/>
    <path d="M110 18 L146 92 Q110 74 74 92Z" fill="${a.body}"/>
    <ellipse cx="110" cy="92" rx="27" ry="31" fill="#171210"/>${eyes}
    <path d="M146 150 Q188 138 200 104 L214 110 Q204 156 158 172Z" fill="${a.body}"/>
    <rect x="204" y="42" width="8" height="76" rx="4" fill="#78350f" transform="rotate(10 208 80)"/>
    <circle cx="216" cy="40" r="17" fill="${a.belly}"/><circle cx="216" cy="40" r="30" fill="${a.belly}" opacity="0.25"/>
    <circle cx="110" cy="168" r="14" fill="none" stroke="${a.belly}" stroke-width="5"/>`;
  else if (a.kind === 'golem') inner = `
    <path d="M48 250 L58 130 L162 130 L172 250Z" fill="${a.body}"/>
    <path d="M66 250 L74 152 L146 152 L154 250Z" fill="${a.belly}" opacity="0.45"/>
    <rect x="72" y="52" width="76" height="70" rx="16" fill="${a.body}"/>
    <rect x="86" y="84" width="20" height="10" rx="5" fill="#fbbf24"/><rect x="114" y="84" width="20" height="10" rx="5" fill="#fbbf24"/>
    <path d="M88 112 L132 112" stroke="#292524" stroke-width="7" stroke-linecap="round"/>
    <path d="M58 140 Q14 160 12 214 L48 220 Q52 182 70 164Z" fill="${a.body}"/>
    <path d="M162 140 Q206 160 208 214 L172 220 Q168 182 150 164Z" fill="${a.body}"/>
    <circle cx="28" cy="224" r="24" fill="${a.body}"/><circle cx="192" cy="224" r="24" fill="${a.body}"/>
    <path d="M92 176 L110 148 L128 176 L118 206 L102 206Z" fill="#ff7a3c"/>
    <path d="M70 60 L96 40 L104 62Z" fill="${a.belly}"/><path d="M150 60 L126 38 L116 62Z" fill="${a.belly}"/>`;
  else if (a.kind === 'ghost') inner = `
    <path d="M58 238 Q46 120 110 62 Q174 120 162 238 L138 214 L116 240 L96 214 L76 240Z" fill="${a.body}" opacity="0.92"/>
    <path d="M80 226 Q74 132 110 92 Q146 132 140 226 L122 206 L106 228 L92 206Z" fill="${a.belly}" opacity="0.5"/>
    <ellipse cx="92" cy="112" rx="10" ry="15" fill="#082f3f"/><ellipse cx="128" cy="112" rx="10" ry="15" fill="#082f3f"/>
    <circle cx="92" cy="108" r="4" fill="#a5f3fc"/><circle cx="128" cy="108" r="4" fill="#a5f3fc"/>
    <ellipse cx="110" cy="146" rx="11" ry="16" fill="#082f3f"/>
    <path d="M60 158 Q18 150 8 118 L28 110 Q38 134 64 138Z" fill="${a.body}"/>
    <path d="M160 158 Q202 150 212 118 L192 110 Q182 134 156 138Z" fill="${a.body}"/>`;
  else if (a.kind === 'serpent') inner = `
    <path d="M30 246 Q110 196 188 240 Q196 262 160 262 L58 262 Q22 262 30 246Z" fill="${a.body}"/>
    <path d="M62 240 Q110 206 158 238" stroke="${a.belly}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M96 232 Q84 140 118 84 L152 96 Q128 152 134 226Z" fill="${a.body}"/>
    <path d="M108 222 Q100 152 126 104" stroke="${a.belly}" stroke-width="11" fill="none" stroke-linecap="round"/>
    <ellipse cx="140" cy="78" rx="42" ry="32" fill="${a.body}" transform="rotate(-14 140 78)"/>
    <path d="M168 92 L206 104 L170 116Z" fill="${a.body}"/>
    <path d="M204 104 L226 96 M204 104 L224 114" stroke="#e11d48" stroke-width="5" stroke-linecap="round"/>
    <circle cx="146" cy="70" r="8" fill="#fde047"/><circle cx="146" cy="70" r="3.5" fill="#111"/>
    <path d="M104 66 L84 34 L116 50Z" fill="${a.belly}"/><path d="M128 52 L122 16 L146 42Z" fill="${a.belly}"/>
    <path d="M176 104 L186 124 L194 102Z" fill="#fff"/>`;
  else if (a.kind === 'knight') inner = `
    <path d="M62 250 Q56 150 82 104 L138 104 Q164 150 158 250 Q110 234 62 250Z" fill="${a.body}"/>
    <path d="M84 116 L136 116 L130 200 L90 200Z" fill="${a.belly}" opacity="0.75"/>
    <path d="M110 128 L124 156 L110 184 L96 156Z" fill="#b91c1c"/>
    <path d="M76 96 Q76 38 110 34 Q144 38 144 96 L132 108 L88 108Z" fill="${a.body}"/>
    <rect x="88" y="72" width="44" height="10" rx="5" fill="#0f172a"/>
    <circle cx="100" cy="77" r="3.5" fill="#f87171"/><circle cx="120" cy="77" r="3.5" fill="#f87171"/>
    <path d="M110 34 Q132 6 162 12 Q140 34 118 44Z" fill="#b91c1c"/>
    <path d="M140 118 Q180 104 196 66 L208 72 Q196 120 152 142Z" fill="${a.body}"/>
    <g transform="rotate(20 200 64)"><rect x="195" y="2" width="10" height="72" rx="4" fill="#e2e8f0"/><path d="M190 6 L200 -18 L210 6Z" fill="#f8fafc"/><rect x="184" y="72" width="32" height="8" rx="3" fill="#b45309"/></g>
    <path d="M24 140 Q52 128 72 140 L68 206 Q44 224 28 206Z" fill="${a.body}" stroke="${a.belly}" stroke-width="4"/>`;
  else if (a.kind === 'spider') inner = `
    <g stroke="${a.body}" stroke-width="13" fill="none" stroke-linecap="round">
      <path d="M74 168 Q26 150 12 96"/><path d="M70 196 Q18 196 4 238"/><path d="M146 168 Q194 150 208 96"/><path d="M150 196 Q202 196 216 238"/>
      <path d="M80 146 Q44 112 44 66"/><path d="M140 146 Q176 112 176 66"/></g>
    <ellipse cx="110" cy="196" rx="58" ry="50" fill="${a.body}"/>
    <circle cx="110" cy="132" r="40" fill="${a.body}"/>
    <path d="M110 168 L126 198 L110 228 L94 198Z" fill="${a.belly}"/>
    <circle cx="92" cy="126" r="8" fill="#f43f5e"/><circle cx="128" cy="126" r="8" fill="#f43f5e"/>
    <circle cx="104" cy="112" r="5" fill="#f43f5e"/><circle cx="116" cy="112" r="5" fill="#f43f5e"/>
    <path d="M88 148 L96 172 L106 150Z" fill="#fff"/><path d="M132 148 L124 172 L114 150Z" fill="#fff"/>`;
  else inner = `<!-- queen / crowned -->
    <path d="M48 252 Q52 138 110 92 Q168 138 172 252 Q110 232 48 252Z" fill="${a.body}"/>
    <path d="M78 252 Q84 156 110 118 Q136 156 142 252 Q110 240 78 252Z" fill="${a.belly}" opacity="0.4"/>
    <circle cx="110" cy="76" r="34" fill="#e8b48c"/>
    <path d="M74 78 Q70 30 110 28 Q150 30 146 78 Q138 48 110 48 Q82 48 74 78Z" fill="#1c0a12"/>
    <path d="M78 40 L88 8 L102 32 L110 2 L118 32 L132 8 L142 40 Q110 52 78 40Z" fill="#f2c14e" stroke="#fff3c4" stroke-width="2.5"/>
    <circle cx="110" cy="34" r="6" fill="#e11d48"/>
    <circle cx="97" cy="78" r="4.5" fill="#7f1d1d"/><circle cx="123" cy="78" r="4.5" fill="#7f1d1d"/>
    <path d="M99 95 Q110 89 121 95" stroke="#9f1239" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M148 142 Q196 128 206 84 L220 90 Q212 144 160 164Z" fill="${a.body}"/>
    <circle cx="202" cy="76" r="17" fill="#ff7a3c"/><circle cx="202" cy="76" r="30" fill="#ff7a3c" opacity="0.25"/>
    <path d="M72 142 Q28 156 20 198 L42 206 Q50 176 80 164Z" fill="${a.body}"/>
    <circle cx="110" cy="150" r="13" fill="#f2c14e" stroke="#fff3c4" stroke-width="3"/>`;
  return `<svg viewBox="0 0 220 260" aria-hidden="true">${inner}</svg>`;
}
// Card motifs: one bold emblem per card family, drawn over a fiery gradient.
const MOTIF_BG = { attack: ['#7f1d1d', '#f97316'], skill: ['#075985', '#38bdf8'], power: ['#581c87', '#c084fc'] };
export function cardArtSvg(motif, type) {
  const [dark, bright] = MOTIF_BG[type] || MOTIF_BG.attack;
  const emblems = {
    sword: `<g transform="rotate(38 80 45)"><rect x="74" y="2" width="12" height="62" rx="5" fill="#f5f5f4"/><path d="M68 6 L80 -16 L92 6Z" fill="#fff"/><rect x="58" y="62" width="44" height="9" rx="4" fill="#f2c14e"/><rect x="75" y="71" width="10" height="20" rx="4" fill="#451a03"/></g>`,
    flame: `<path d="M80 6 Q104 38 96 62 Q112 48 108 76 Q104 96 80 96 Q54 96 50 72 Q48 52 64 38 Q62 56 74 62 Q66 34 80 6Z" fill="#fbbf24"/><path d="M80 44 Q94 62 88 78 Q84 90 76 88 Q64 84 68 68 Q70 56 80 44Z" fill="#fff7e0"/>`,
    shield: `<path d="M80 8 L122 24 L116 66 Q104 90 80 98 Q56 90 44 66 L38 24Z" fill="#cbd5e1" stroke="#f2c14e" stroke-width="5"/><path d="M80 24 L102 33 L98 62 Q92 78 80 84 Q68 78 62 62 L58 33Z" fill="#64748b"/><path d="M80 40 L90 60 L70 60Z" fill="#ff7a3c"/>`,
    bolt: `<path d="M92 2 L48 58 L76 58 L62 100 L116 40 L86 40Z" fill="#fde047" stroke="#fff7e0" stroke-width="3"/>`,
    eye: `<path d="M16 50 Q80 -6 144 50 Q80 104 16 50Z" fill="#f5f5f4"/><circle cx="80" cy="50" r="25" fill="#7e22ce"/><circle cx="80" cy="50" r="11" fill="#111"/><circle cx="88" cy="42" r="5" fill="#fff"/>`,
    heart: `<path d="M80 92 Q24 58 34 30 Q42 8 66 16 Q78 20 80 34 Q82 20 94 16 Q118 8 126 30 Q136 58 80 92Z" fill="#e11d48" stroke="#fda4af" stroke-width="4"/>`,
    claw: `<path d="M38 96 Q34 40 62 8 Q56 52 66 92Z" fill="#f5f5f4"/><path d="M76 98 Q76 38 104 6 Q96 54 102 94Z" fill="#e7e5e4"/><path d="M112 96 Q120 44 142 18 Q130 60 132 92Z" fill="#d6d3d1"/>`,
    wave: `<path d="M6 66 Q34 34 62 62 Q90 90 118 58 Q136 38 154 52 L154 96 L6 96Z" fill="#38bdf8"/><path d="M6 80 Q40 56 74 78 Q108 100 154 72 L154 96 L6 96Z" fill="#0369a1"/><circle cx="118" cy="30" r="13" fill="#e0f2fe"/>`,
    crown: `<path d="M30 78 L22 30 L58 54 L80 18 L102 54 L138 30 L130 78Z" fill="#f2c14e" stroke="#fff3c4" stroke-width="4"/><rect x="30" y="78" width="100" height="13" rx="5" fill="#b45309"/><circle cx="80" cy="62" r="9" fill="#e11d48"/>`,
    moon: `<path d="M104 8 Q52 26 52 54 Q52 86 104 96 Q66 104 42 78 Q20 54 34 30 Q52 4 104 8Z" fill="#fde68a"/><path d="M118 22 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z" fill="#fff"/>`,
    skull: `<path d="M80 10 Q118 10 118 48 Q118 70 104 80 L104 94 L56 94 L56 80 Q42 70 42 48 Q42 10 80 10Z" fill="#e7e5e4"/><circle cx="63" cy="50" r="11" fill="#1c1917"/><circle cx="97" cy="50" r="11" fill="#1c1917"/><path d="M80 62 L88 76 L72 76Z" fill="#1c1917"/><path d="M64 94 L64 82 M80 94 L80 82 M96 94 L96 82" stroke="#78716c" stroke-width="4"/>`,
    leaf: `<path d="M128 10 Q50 16 36 78 Q30 96 44 92 Q112 84 128 10Z" fill="#22c55e"/><path d="M44 90 Q76 52 120 20" stroke="#14532d" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    hammer: `<g transform="rotate(32 80 50)"><rect x="72" y="38" width="15" height="60" rx="6" fill="#92400e"/><rect x="38" y="6" width="84" height="36" rx="9" fill="#94a3b8"/><rect x="38" y="6" width="20" height="36" rx="9" fill="#64748b"/></g>`,
    star: `<path d="M80 4 L96 40 L134 42 L104 66 L114 102 L80 80 L46 102 L56 66 L26 42 L64 40Z" fill="#fde047" stroke="#fff7e0" stroke-width="3"/>`,
  };
  return `<svg viewBox="0 0 160 104" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="cg-${motif}-${type}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${bright}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
    <rect width="160" height="104" fill="url(#cg-${motif}-${type})"/>
    <circle cx="80" cy="52" r="46" fill="#fff" opacity="0.14"/>
    ${emblems[motif] || emblems.flame}</svg>`;
}
export function emberField(count = 26) {
  let html = '<div class="embers" aria-hidden="true">';
  for (let i = 0; i < count; i++) {
    const size = 3 + ((i * 37) % 6);
    html += `<i style="left:${(i * 41) % 100}%;width:${size}px;height:${size}px;animation-duration:${7 + (i % 7)}s;animation-delay:-${(i * 1.3) % 9}s"></i>`;
  }
  return html + '</div>';
}
