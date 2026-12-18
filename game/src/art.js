// Procedural ink-and-glass artwork: each warden is an SVG portrait built
// from their hue and motif, each card face gets a botanical plate drawn
// from its family and glyph. No image files anywhere in the game.

function petals(cx, cy, r, n, fill, opacity) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * 0.55).toFixed(1)}" ry="${(r * 0.3).toFixed(1)}" fill="${fill}" opacity="${opacity}" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return out;
}

function archRibs(hue) {
  let ribs = '';
  for (let i = 0; i < 7; i++) {
    const x = 20 + i * 43;
    ribs += `<path d="M${x} 300 L${x} 120 Q${x} 30 150 18" fill="none" stroke="hsla(${hue},45%,70%,.35)" stroke-width="2"/>`;
    ribs += `<path d="M${300 - x} 300 L${300 - x} 120 Q${300 - x} 30 150 18" fill="none" stroke="hsla(${hue},45%,70%,.35)" stroke-width="2"/>`;
  }
  return ribs;
}

const MOTIFS = {
  porter(h) {
    return `
      <path d="M70 300 Q60 190 105 150 L195 150 Q240 190 230 300 Z" fill="hsl(${h},38%,26%)"/>
      <circle cx="150" cy="112" r="42" fill="hsl(${h},30%,72%)"/>
      <path d="M96 104 Q150 40 204 104 L214 118 L86 118 Z" fill="hsl(${h},45%,30%)"/>
      ${petals(150, 66, 20, 8, `hsl(${h},60%,55%)`, 0.9)}
      <circle cx="134" cy="112" r="5" fill="#1d2b1d"/><circle cx="166" cy="112" r="5" fill="#1d2b1d"/>
      <path d="M132 138 Q150 148 168 138" stroke="#1d2b1d" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M60 300 Q40 210 78 176 M240 300 Q262 205 222 172" stroke="hsl(${h},50%,34%)" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${petals(72, 168, 15, 6, `hsl(${h + 40},65%,60%)`, 0.95)}
      ${petals(230, 164, 15, 6, `hsl(${h + 40},65%,60%)`, 0.95)}`;
  },
  nun(h) {
    return `
      <path d="M62 300 Q70 170 150 128 Q230 170 238 300 Z" fill="hsl(${h},34%,24%)"/>
      <path d="M96 300 Q104 190 150 158 Q196 190 204 300 Z" fill="hsl(${h},26%,88%)"/>
      <circle cx="150" cy="116" r="40" fill="hsl(${h},24%,76%)"/>
      <path d="M104 118 Q104 58 150 54 Q196 58 196 118 Q196 92 150 88 Q104 92 104 118Z" fill="hsl(${h},30%,92%)"/>
      <circle cx="135" cy="118" r="5" fill="#16222b"/><circle cx="165" cy="118" r="5" fill="#16222b"/>
      <path d="M138 142 Q150 136 162 142" stroke="#16222b" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${petals(150, 196, 24, 7, `hsl(${h},55%,62%)`, 0.9)}
      <path d="M40 286 Q90 262 140 284 T260 282" stroke="hsla(${h},70%,70%,.8)" stroke-width="5" fill="none"/>`;
  },
  twins(h) {
    const twin = (cx, flip) => `
      <path d="M${cx - 52} 300 Q${cx - 46} 196 ${cx} 168 Q${cx + 46} 196 ${cx + 52} 300 Z" fill="hsl(${h + flip * 30},40%,${flip ? 30 : 38}%)"/>
      <circle cx="${cx}" cy="128" r="36" fill="hsl(${h},28%,74%)"/>
      <path d="M${cx - 38} 122 Q${cx} 66 ${cx + 38} 122 Q${cx + 20} 96 ${cx} 98 Q${cx - 20} 96 ${cx - 38} 122Z" fill="hsl(${h + flip * 30},45%,26%)"/>
      <circle cx="${cx - 13}" cy="130" r="4.5" fill="#241426"/><circle cx="${cx + 13}" cy="130" r="4.5" fill="#241426"/>
      <path d="M${cx - 12} 152 Q${cx} ${flip ? 144 : 160} ${cx + 12} 152" stroke="#241426" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${petals(cx, 84, 15, 7, `hsl(${h + flip * 60},65%,62%)`, 0.95)}`;
    return twin(96, 0) + twin(204, 1) +
      `<path d="M132 226 L168 200 M168 226 L132 200" stroke="hsl(${h},30%,80%)" stroke-width="5" stroke-linecap="round"/>`;
  },
  undertow(h) {
    return `
      <path d="M58 300 Q66 176 150 140 Q234 176 242 300 Z" fill="hsl(${h},36%,22%)"/>
      <circle cx="150" cy="108" r="42" fill="hsl(${h},22%,68%)"/>
      <path d="M102 104 Q96 40 150 38 Q204 40 198 104 Q186 72 150 70 Q114 72 102 104Z" fill="hsl(${h},40%,30%)"/>
      <path d="M112 140 Q150 196 188 140 L182 210 Q150 232 118 210 Z" fill="hsl(${h},32%,34%)"/>
      <circle cx="134" cy="108" r="5" fill="#14102b"/><circle cx="166" cy="108" r="5" fill="#14102b"/>
      ${petals(150, 52, 17, 8, `hsl(${h + 50},60%,64%)`, 0.9)}
      <path d="M30 262 Q80 236 130 260 T270 256 M30 288 Q90 264 150 286 T270 284" stroke="hsla(${h},75%,72%,.85)" stroke-width="6" fill="none"/>`;
  },
  abbess(h) {
    return `
      <path d="M54 300 Q62 158 150 122 Q238 158 246 300 Z" fill="hsl(${h},42%,20%)"/>
      <path d="M98 300 Q106 182 150 150 Q194 182 202 300 Z" fill="hsl(${h},36%,30%)"/>
      <circle cx="150" cy="104" r="42" fill="hsl(${h},26%,74%)"/>
      <path d="M100 108 Q98 34 150 30 Q202 34 200 108 Q188 66 150 64 Q112 66 100 108Z" fill="hsl(${h},48%,36%)"/>
      ${petals(150, 40, 20, 9, `hsl(38,72%,58%)`, 0.95)}
      <circle cx="134" cy="106" r="5" fill="#10241e"/><circle cx="166" cy="106" r="5" fill="#10241e"/>
      <path d="M134 134 Q150 126 166 134" stroke="#10241e" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M228 300 L228 118" stroke="hsl(38,65%,52%)" stroke-width="7" stroke-linecap="round"/>
      <circle cx="228" cy="100" r="17" fill="none" stroke="hsl(38,72%,58%)" stroke-width="6"/>
      ${petals(150, 214, 27, 8, `hsl(${h},58%,56%)`, 0.92)}`;
  },
};

export function wardenPortrait(warden) {
  const h = warden.hue;
  return `<svg viewBox="0 0 300 300" role="img" aria-label="${warden.name}">
    <defs><radialGradient id="sky-${warden.motif}" cx="50%" cy="26%" r="85%">
      <stop offset="0%" stop-color="hsl(${h},52%,82%)"/>
      <stop offset="55%" stop-color="hsl(${h},44%,52%)"/>
      <stop offset="100%" stop-color="hsl(${h},48%,24%)"/>
    </radialGradient></defs>
    <rect width="300" height="300" fill="url(#sky-${warden.motif})"/>
    ${archRibs(h)}
    <circle cx="150" cy="86" r="46" fill="hsla(46,90%,78%,.55)"/>
    ${MOTIFS[warden.motif](h)}
    <path d="M0 300 L0 272 Q75 252 150 270 T300 268 L300 300 Z" fill="hsla(${h},45%,16%,.75)"/>
  </svg>`;
}

// The little botanical plate on every card face.
export function cardPlate(def, family) {
  const seed = [...def.id].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const n = 5 + (seed % 5);
  const tilt = (seed % 40) - 20;
  return `<svg viewBox="0 0 120 84" aria-hidden="true">
    <rect width="120" height="84" fill="${family.paper}"/>
    <path d="M0 84 Q30 58 60 74 T120 70 L120 84 Z" fill="${family.deep}" opacity=".28"/>
    <path d="M60 84 Q${58 + tilt} 52 60 34" stroke="${family.deep}" stroke-width="3.5" fill="none"/>
    <path d="M60 62 Q40 56 34 42 Q52 42 60 56Z" fill="${family.deep}" opacity=".75"/>
    <path d="M60 54 Q80 48 86 34 Q68 34 60 48Z" fill="${family.deep}" opacity=".55"/>
    ${petals(60, 30, 15, n, family.deep, 0.88)}
    <circle cx="60" cy="30" r="8.5" fill="${family.glow}"/>
    <text x="60" y="36" text-anchor="middle" font-size="13" fill="${family.ink}" font-family="Georgia,serif">${def.glyph}</text>
  </svg>`;
}

// The title-screen conservatory: nine glass houses, the ninth lit.
export function titleArt() {
  let houses = '';
  for (let i = 0; i < 9; i++) {
    const x = 26 + i * 62;
    const hgt = 96 + ((i * 37) % 64);
    const lit = i === 8;
    houses += `
      <path d="M${x} 300 L${x} ${300 - hgt} Q${x + 26} ${252 - hgt} ${x + 52} ${300 - hgt} L${x + 52} 300 Z"
        fill="${lit ? 'hsla(42,92%,66%,.92)' : 'hsla(160,38%,58%,.30)'}"
        stroke="${lit ? '#ffe2a0' : 'hsla(150,40%,78%,.55)'}" stroke-width="2"/>
      <path d="M${x + 26} 300 L${x + 26} ${268 - hgt}" stroke="hsla(150,40%,80%,.4)" stroke-width="1.6"/>
      ${petals(x + 26, 292 - hgt * 0.42, lit ? 13 : 9, 7, lit ? '#c2436f' : 'hsla(150,45%,70%,.7)', 0.9)}`;
  }
  return `<svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Nine glass conservatories under a green dusk, the ninth lit gold">
    <defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0d2b26"/><stop offset="58%" stop-color="#17503f"/><stop offset="100%" stop-color="#2b7a52"/>
    </linearGradient></defs>
    <rect width="600" height="320" fill="url(#dusk)"/>
    <circle cx="512" cy="58" r="30" fill="#ffe9b0"/>
    <circle cx="500" cy="50" r="27" fill="#0d2b26" opacity=".35"/>
    ${houses}
    <path d="M0 320 L0 296 Q150 278 300 294 T600 292 L600 320 Z" fill="#0a211b"/>
  </svg>`;
}
