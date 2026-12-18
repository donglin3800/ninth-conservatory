// The Ninth Conservatory — renderer.
// Every screen is one template string built from state; input is delegated
// through data-action attributes so re-rendering never loses a listener.
// Cards always print cost, family, kind and full rules text: a screenshot
// of any moment should be readable as a complete card game at a glance.

import { DIFFICULTIES, FAMILIES, WARDENS } from './cards.js';
import { deckSummary, forecast, intentLine, intentOf } from './engine.js';
import { cardPlate, titleArt, wardenPortrait } from './art.js';

const RARITY_MARK = { starter: '', common: '●', uncommon: '◆', rare: '★' };
const RARITY_COLOR = { common: '#8a7a4d', uncommon: '#2e7d9f', rare: '#c9971c' };

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

export function cardHtml(card, opts = {}) {
  const def = card.def || card;
  const fam = FAMILIES[def.family];
  const kindLine = def.kind === 'seed'
    ? `${fam.label} seed · blooms in ${def.need}`
    : `${fam.label} ${def.kind}`;
  const classes = ['card'];
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  const attrs = opts.action
    ? `data-action="${opts.action}" data-uid="${card.uid ?? ''}" data-id="${def.id}"`
    : '';
  return `<button type="button" class="${classes.join(' ')}" ${attrs}
      style="border-color:${fam.deep};background:linear-gradient(175deg,#fffdf4,${fam.paper})"
      aria-label="${esc(def.name)}, cost ${def.cost}, ${esc(def.text)}">
    <span class="cost" title="Sunlight cost">${def.cost}</span>
    ${def.rarity !== 'starter' ? `<span class="rarity" style="color:${RARITY_COLOR[def.rarity]}" title="${def.rarity}">${RARITY_MARK[def.rarity]}</span>` : ''}
    <span class="cname" style="color:${fam.ink}">${esc(def.name)}</span>
    <span class="plate">${cardPlate(def, fam)}</span>
    <span class="ctype">${kindLine}</span>
    <span class="ctext">${esc(def.text)}</span>
    ${opts.key ? `<span class="key">${opts.key}</span>` : ''}
  </button>`;
}

function ladderHtml(state) {
  const pips = WARDENS.map((w, i) => {
    const cls = i < state.wardenIndex || state.screen === 'victory' ? 'done'
      : i === state.wardenIndex ? 'now' : '';
    const mark = cls === 'done' ? '❀' : String(i + 1);
    return `<span class="pip ${cls}" title="${esc(w.name)}">${mark}</span>`;
  }).join('');
  return `<span class="ladder" aria-label="Wardens defeated: ${state.wins} of ${WARDENS.length}">${pips}</span>`;
}

export function topbarHtml(state, muted) {
  return `<div class="topbar">
    <span class="brand">The <b>Ninth Conservatory</b></span>
    ${ladderHtml(state)}
    <span class="spacer"></span>
    <span class="chip">Deck <b>${state.deck.length}</b> cards</span>
    <span class="chip">Relics <b>${state.relics.length}</b></span>
    <span class="chip">${esc(state.difficulty.name)}</span>
    <button class="iconbtn" data-action="help" title="How to play (H)">? Rules</button>
    <button class="iconbtn" data-action="mute" title="Sound on/off (M)">${muted ? '♪ off' : '♪ on'}</button>
    ${state.screen !== 'title' ? '<button class="iconbtn" data-action="restart" title="Abandon this run">↺ New run</button>' : ''}
  </div>`;
}

export function titleHtml(state, chosenDiff) {
  const diffs = DIFFICULTIES.map((d) => `
    <button class="diff" data-action="difficulty" data-id="${d.id}" aria-pressed="${d.id === chosenDiff.id}">
      <span class="dname">${d.name}</span>
      <span class="dnote">${d.note}</span>
    </button>`).join('');
  const best = state.best
    ? `<p class="bestline">Best run so far: ${state.best.wins} of ${WARDENS.length} wardens · ${state.best.blooms} blooms · ${state.best.pollinations} pollinations</p>`
    : '<p class="bestline">Five wardens. Three beds. One lit window at the end of the row.</p>';
  return `<div class="titlewrap">
    <div class="titleart">${titleArt()}</div>
    <div class="titlecard">
      <p class="kicker">A card duel of planted time</p>
      <h1>The <span class="ninth">Ninth</span><br>Conservatory</h1>
      <p class="lede">Eight glass houses stand dark. In the ninth, five wardens still
        keep the beds — and every card you play is a seed that needs <em>time</em> to bloom.
        Plant early, read the warden's intent, and make two flowers open on the same
        turn so the bees do the rest.</p>
      <ul class="howto">
        <li><b>☀ Sunlight</b> — 3 each turn pays card costs.</li>
        <li><b>❀ Seeds</b> — planted in a bed, bloom after 1–4 turns.</li>
        <li><b>♕ Pollination</b> — 2+ blooms together: bonus damage + draw.</li>
        <li><b>♜ Bark</b> — armour that absorbs blows, then falls away.</li>
        <li><b>♣ Spores / ✺ Pollen</b> — poison ticks; pollen makes hits land half again as hard.</li>
        <li><b>⚠ Intent</b> — the warden's next move is always shown. Plan around blight.</li>
      </ul>
      <div class="diffs">${diffs}</div>
      <button class="bigbtn" data-action="begin">Enter the ninth house →</button>
      ${best}
    </div>
  </div>`;
}

function statusChips(state) {
  const d = state.duel;
  const chips = [];
  if (d.enemy.bark > 0) chips.push(`<span class="status good">♜ ${d.enemy.bark} bark</span>`);
  if (d.enemy.spore > 0) chips.push(`<span class="status bad">♣ ${d.enemy.spore} spores</span>`);
  if (d.enemy.pollen > 0) chips.push(`<span class="status bad">✺ pollen ${d.enemy.pollen} (hits +50%)</span>`);
  if (d.enemy.sap > 0) chips.push(`<span class="status good">♆ sapped −${d.enemy.sap}</span>`);
  return chips.join('') || '<span class="status">no afflictions</span>';
}

function bedHtml(state, bed, index) {
  const d = state.duel;
  const selected = d.hand.find((c) => c.uid === d.selected);
  const targetable = selected && selected.def.kind === 'seed' && !bed;
  if (!bed) {
    return `<div class="bed empty ${targetable ? 'targetable' : ''}" data-action="bed" data-index="${index}"
        role="button" aria-label="Empty bed ${index + 1}${targetable ? ', plant here' : ''}">
      <div><div class="bedlabel">Bed ${index + 1}</div>
      <p class="hint">${targetable ? 'Plant here ↓' : 'bare soil,<br>waiting for a seed'}</p></div>
      <div class="soil"></div></div>`;
  }
  const pips = Array.from({ length: bed.need }, (_, i) =>
    `<i class="${i < bed.growth ? 'on' : ''}"></i>`).join('');
  const when = bed.growth + 1 >= bed.need ? 'blooms at end of turn!' : `blooms in ${bed.need - bed.growth} turns`;
  return `<div class="bed" aria-label="Bed ${index + 1}: ${esc(bed.card.def.name)}, ${when}">
    <div class="bedlabel">Bed ${index + 1}</div>
    <div class="planted">${cardHtml(bed.card)}</div>
    <div class="growth">${pips}<span class="glabel">${when}</span></div>
    <div class="soil"></div></div>`;
}

export function battleHtml(state) {
  const d = state.duel;
  const intent = intentOf(state);
  const calm = intent.kind === 'ward' || intent.kind === 'sap';
  const sunPips = Array.from({ length: Math.max(3, d.sun) }, (_, i) =>
    `<i class="${i < d.sun ? 'on' : ''}">☀</i>`).join('');
  const hand = d.hand.map((card, i) => cardHtml(card, {
    action: 'card',
    selected: d.selected === card.uid,
    unaffordable: card.def.cost > d.sun,
    key: i + 1,
  })).join('');
  const playerChips = [
    d.bark > 0 ? `<span class="status good">♜ ${d.bark} bark</span>` : '',
    d.thorns > 0 ? `<span class="status good">♜ ${d.thorns} thorns</span>` : '',
    d.sunNext !== 0 ? `<span class="status ${d.sunNext > 0 ? 'good' : 'bad'}">☀ ${d.sunNext > 0 ? '+' : ''}${d.sunNext} next turn</span>` : '',
  ].join('');
  const rites = d.rites.length
    ? `<div class="rites"><h3>Rites in force</h3>${d.rites.map((r) =>
        `<div class="relic">${r.def.glyph} <b>${esc(r.def.name)}</b> — ${esc(r.def.text.replace('Rite: ', ''))}</div>`).join('')}</div>`
    : '';
  const relics = state.relics.length
    ? `<div class="relicrow"><h3 style="margin:0;font-size:14px;letter-spacing:.22em;text-transform:uppercase;color:#5c6a52">Relics</h3>${
        state.relics.map((r) => `<div class="relic">${r.glyph} <b>${esc(r.name)}</b> — ${esc(r.text)}</div>`).join('')}</div>`
    : '';
  return `<div class="battle">
    <aside class="panel" id="warden-panel">
      <div class="warden-portrait">${wardenPortrait(d.spec)}</div>
      <h2 class="warden-name">${esc(d.spec.name)}</h2>
      <p class="warden-epithet">${esc(d.spec.epithet)} · warden ${state.wardenIndex + 1} of ${WARDENS.length}</p>
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, d.enemy.hp / d.enemy.maxHp * 100)}%"></div>
        <span class="num">♥ ${Math.max(0, d.enemy.hp)} / ${d.enemy.maxHp}</span></div>
      <div class="statusrow">${statusChips(state)}</div>
      <div class="intent ${calm ? 'calm' : ''}"><span class="ilabel">Next move — plan around it</span>${esc(intentLine(state))}</div>
      <p class="taunt">“${esc(d.spec.taunt)}”</p>
    </aside>

    <section class="table">
      <div class="beds n${d.beds.length}">${d.beds.map((bed, i) => bedHtml(state, bed, i)).join('')}</div>
      <div class="forecast">End of turn: <b>${esc(forecast(state))}</b></div>
      <div class="panel playerbar" id="player-panel">
        <span class="who">❦ You, the gardener</span>
        <span class="hpwrap"><span class="hpbar player"><span class="fill" style="width:${Math.max(0, state.player.hp / state.player.maxHp * 100)}%;display:block;height:100%"></span>
          <span class="num">♥ ${state.player.hp} / ${state.player.maxHp}</span></span></span>
        <span class="sun" title="Sunlight">${sunPips}<span>${d.sun} sunlight</span></span>
        <span class="pilecounts">deck ${d.drawPile.length} · discard ${d.discard.length} · turn ${d.turn}</span>
        <button class="endbtn" data-action="end-turn">End turn ⏎</button>
        ${playerChips ? `<span class="statusrow" style="margin:0">${playerChips}</span>` : ''}
      </div>
      <div class="hand" aria-label="Your hand">${hand || '<p style="color:#cfe0bd;font-style:italic">Your hand is empty — end the turn.</p>'}</div>
    </section>

    <aside class="panel logpanel">
      <h3>Garden log</h3>
      <div class="log">${state.log.slice(0, 14).map((line) => `<p>${esc(line)}</p>`).join('')}</div>
      ${rites}${relics}
    </aside>
  </div>`;
}

export function draftHtml(state) {
  const beaten = WARDENS[state.wardenIndex];
  const next = WARDENS[state.wardenIndex + 1];
  if (state.relicChoices.length) {
    return `<div class="centerwrap">
      <div class="banner"><p class="kicker">${esc(beaten.name)} defeated</p>
        <h2>Choose a relic</h2>
        <p>Kept for the rest of the run. ${next ? `Next: <b>${esc(next.name)}</b>, ${esc(next.epithet.toLowerCase())}.` : ''}</p></div>
      <div class="choices">${state.relicChoices.map((r) => `
        <button class="card" data-action="relic" data-id="${r.id}" style="border-color:#9a720e;background:linear-gradient(175deg,#fffdf4,#f7ead0)">
          <span class="cname" style="margin-left:0;color:#6b3d05">${r.glyph} ${esc(r.name)}</span>
          <span class="ctype">relic</span>
          <span class="ctext">${esc(r.text)}</span>
        </button>`).join('')}</div>
    </div>`;
  }
  return `<div class="centerwrap">
    <div class="banner"><p class="kicker">${esc(beaten.name)} defeated · ♥ ${state.player.hp}/${state.player.maxHp}</p>
      <h2>Draft a card for your deck</h2>
      <p>${next ? `Next warden: <b>${esc(next.name)}</b> — ${esc(next.epithet.toLowerCase())}, ${Math.round(next.hp * state.difficulty.hpMul)} health.` : ''}
        Your deck holds ${state.deck.length} cards.</p></div>
    <div class="choices">${state.draftChoices.map((def) =>
      cardHtml({ def }, { action: 'draft' })).join('')}</div>
    <div class="skiprow"><button class="skipbtn" data-action="draft-skip">Skip the draft — rest and heal 6 ♥</button></div>
  </div>`;
}

function summaryHtml(state) {
  const stats = [
    [state.wins, 'wardens beaten'],
    [state.bloomsTotal, 'blooms opened'],
    [state.pollinations, 'pollinations'],
    [state.turnsTotal, 'turns taken'],
  ];
  return `<div class="summary">${stats.map(([v, k]) =>
    `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('')}</div>
    <div class="decklist">${deckSummary(state).map(({ def, n }) =>
      `<span>${def.glyph} ${esc(def.name)}${n > 1 ? ` ×${n}` : ''}</span>`).join('')}</div>
    ${state.relics.length ? `<div class="decklist">${state.relics.map((r) =>
      `<span>${r.glyph} ${esc(r.name)}</span>`).join('')}</div>` : ''}`;
}

export function victoryHtml(state) {
  return `<div class="centerwrap">
    <div class="titleart" style="height:210px;margin-bottom:18px">${titleArt()}</div>
    <div class="banner"><p class="kicker">The ninth house is yours</p>
      <h2>❀ Victory — the conservatory blooms ❀</h2>
      <p>All five wardens bowed. The Verdigris Abbess leaves you her keys,
        her kettle, and one instruction: water what you plant, and plant
        what you can bear to wait for.</p></div>
    ${summaryHtml(state)}
    <div class="skiprow"><button class="bigbtn" style="max-width:420px;margin:0 auto" data-action="restart">Plant another run →</button></div>
  </div>`;
}

export function defeatHtml(state) {
  const warden = WARDENS[state.wardenIndex];
  return `<div class="centerwrap">
    <div class="titleart" style="height:210px;margin-bottom:18px;filter:grayscale(.75) brightness(.72)">${titleArt()}</div>
    <div class="banner"><p class="kicker">The beds go dark</p>
      <h2>Defeat — ${esc(warden.name)} keeps the house</h2>
      <p>You reached warden ${state.wardenIndex + 1} of ${WARDENS.length} on ${esc(state.difficulty.name)}.
        The seeds you planted will come up anyway, next spring, for whoever
        holds the keys then. Plant earlier. Pollinate on purpose.</p></div>
    ${summaryHtml(state)}
    <div class="skiprow"><button class="bigbtn" style="max-width:420px;margin:0 auto" data-action="restart">Try the beds again →</button></div>
  </div>`;
}

export function helpHtml() {
  return `<div class="overlay" data-action="close-help">
    <div class="sheet" role="dialog" aria-label="How to play">
      <h2>How the ninth house works</h2>
      <p>You duel five wardens in a row with one growing deck. Your health carries
        between duels; between wardens you draft a card (or rest and heal), and
        twice you choose a relic.</p>
      <ul>
        <li><b>Sunlight ☀</b> — 3 each turn. Unspent sunlight is lost.</li>
        <li><b>Seeds ❀</b> — click a seed, then a bed. It grows at each end of turn
          and blooms when its pips fill, resolving its text then — not before.</li>
        <li><b>Pollination ♕</b> — if two or more seeds bloom in the same sweep,
          the bees deal bonus damage and you draw a card. Stagger plantings so
          slow and fast seeds land together.</li>
        <li><b>Tools ✂</b> resolve at once. <b>Rites ☀</b> stay in force all duel.</li>
        <li><b>Bark ♜</b> absorbs damage, then falls away at the start of your
          next turn. The warden's bark works the same way.</li>
        <li><b>Spores ♣</b> tick down the warden's health each turn.
          <b>Pollen ✺</b> makes every hit land half again as hard.</li>
        <li><b>Intent</b> — the warden's next move is printed under their portrait.
          Blight withers your fullest bed: sometimes the right play is to plant
          a cheap seed as a decoy, or none at all.</li>
      </ul>
      <p>Keyboard: <b>1–9</b> pick a card, <b>A S D F</b> plant in a bed,
        <b>Enter</b> ends the turn, <b>H</b> rules, <b>M</b> sound.</p>
      <button class="bigbtn" data-action="close-help">Back to the beds</button>
    </div>
  </div>`;
}
