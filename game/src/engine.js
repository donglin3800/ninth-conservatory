// The Ninth Conservatory — duel engine.
// Pure state transitions: the renderer reads `state`, the input layer calls
// the verbs below, and every verb appends human-readable lines to the log
// plus floating-number events the renderer animates. No DOM in here, so the
// whole campaign can be simulated headlessly (and is, in the shot staging).

import { CARD_BY_ID, DRAFT_POOL, RELICS, STARTER_DECK, WARDENS } from './cards.js';

// Small deterministic PRNG so a seed always deals the same campaign.
export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

let uidCounter = 1;
function instance(id) {
  return { uid: uidCounter++, id, def: CARD_BY_ID[id] };
}

export function newCampaign(difficulty, seed) {
  const rng = makeRng(seed);
  return {
    screen: 'title',
    difficulty,
    seed,
    rng,
    wardenIndex: 0,
    player: { hp: difficulty.playerHp, maxHp: difficulty.playerHp },
    deck: STARTER_DECK.slice(),
    relics: [],
    wins: 0,
    turnsTotal: 0,
    bloomsTotal: 0,
    pollinations: 0,
    draftChoices: [],
    relicChoices: [],
    duel: null,
    log: [],
    floaters: [],
    best: null,
  };
}

function log(state, line) {
  state.log.unshift(line);
  if (state.log.length > 40) state.log.length = 40;
}

function float(state, side, text, tone) {
  state.floaters.push({ side, text, tone, at: Date.now() + state.floaters.length });
}

export function hasRelic(state, id) {
  return state.relics.some((r) => r.id === id);
}

export function startDuel(state) {
  const spec = WARDENS[state.wardenIndex];
  const hp = Math.round(spec.hp * state.difficulty.hpMul);
  const beds = hasRelic(state, 'wide-beds') ? 4 : 3;
  state.duel = {
    spec,
    enemy: { hp, maxHp: hp, bark: 0, spore: 0, pollen: 0, sap: 0 },
    bark: hasRelic(state, 'copper-kettle') ? 8 : 0,
    thorns: 0,
    sun: 3,
    sunNext: 0,
    turn: 1,
    intentIndex: 0,
    drawPile: shuffle(state.rng, state.deck.map(instance)),
    hand: [],
    discard: [],
    beds: Array.from({ length: beds }, () => null),
    rites: [],
    selected: null,
    over: false,
  };
  state.screen = 'battle';
  state.log = [];
  log(state, `${spec.name} — ${spec.epithet}.`);
  log(state, `“${spec.taunt}”`);
  if (hasRelic(state, 'sun-dial')) state.duel.sun += 1;
  drawCards(state, handSize(state));
  return state.duel;
}

function handSize(state) {
  return hasRelic(state, 'deep-pockets') ? 6 : 5;
}

export function intentOf(state) {
  const d = state.duel;
  return d.spec.pattern[d.intentIndex % d.spec.pattern.length];
}

export function drawCards(state, n) {
  const d = state.duel;
  for (let i = 0; i < n; i++) {
    if (d.drawPile.length === 0) {
      if (d.discard.length === 0) return;
      d.drawPile = shuffle(state.rng, d.discard);
      d.discard = [];
      log(state, 'The discard is composted back into the deck.');
    }
    if (d.hand.length >= 10) return;
    d.hand.push(d.drawPile.pop());
  }
}

// Damage to the warden, through pollen (vulnerable) and their bark.
function hurtEnemy(state, raw, source) {
  const d = state.duel;
  let amount = raw;
  if (d.enemy.pollen > 0 && raw > 0) amount = Math.floor(raw * 1.5);
  const through = Math.max(0, amount - d.enemy.bark);
  d.enemy.bark = Math.max(0, d.enemy.bark - amount);
  d.enemy.hp -= through;
  if (amount > 0) float(state, 'enemy', `-${through || amount}`, through ? 'hurt' : 'blocked');
  if (source) log(state, `${source} deals ${through}${through < amount ? ` (${amount - through} stopped by bark)` : ''}.`);
  checkDuelEnd(state);
  return through;
}

function hurtPlayer(state, raw, source) {
  const d = state.duel;
  const through = Math.max(0, raw - d.bark);
  d.bark = Math.max(0, d.bark - raw);
  state.player.hp -= through;
  float(state, 'player', `-${through || raw}`, through ? 'hurt' : 'blocked');
  log(state, `${source} hits you for ${through}${through < raw ? ` (${raw - through} stopped by bark)` : ''}.`);
  if (d.thorns > 0 && raw > 0) hurtEnemy(state, d.thorns, 'Thorns');
  checkDuelEnd(state);
  return through;
}

function checkDuelEnd(state) {
  const d = state.duel;
  if (!d || d.over) return;
  if (d.enemy.hp <= 0) {
    d.over = true;
    state.wins += 1;
    log(state, `${d.spec.name} bows, and the door behind them opens.`);
    if (hasRelic(state, 'seed-locket')) heal(state, 4, 'Seed Locket');
    if (state.wardenIndex >= WARDENS.length - 1) {
      state.screen = 'victory';
    } else {
      offerDraft(state);
      state.screen = 'draft';
    }
  } else if (state.player.hp <= 0) {
    d.over = true;
    state.player.hp = 0;
    state.screen = 'defeat';
    log(state, 'The beds go dark, one by one.');
  }
}

function heal(state, n, source) {
  const before = state.player.hp;
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + n);
  const got = state.player.hp - before;
  if (got > 0) {
    float(state, 'player', `+${got}`, 'heal');
    log(state, `${source} restores ${got} health.`);
  }
}

// Resolve one card's effect block. `fromBloom` adds rite bonuses.
function resolveFx(state, card, fromBloom) {
  const d = state.duel;
  const fx = card.def.fx || {};
  let dmg = fx.dmg || 0;
  if (fx.emptyBedBonus && d.beds.some((b) => !b)) dmg += fx.emptyBedBonus;
  if (fromBloom && dmg > 0) dmg += riteSum(state, 'riteBloom');
  if (!fromBloom && card.def.kind === 'tool' && dmg > 0 && hasRelic(state, 'iron-trowel')) dmg += 2;
  if (dmg > 0) hurtEnemy(state, dmg, card.def.name);
  if (fx.block) { d.bark += fx.block; float(state, 'player', `+${fx.block} bark`, 'bark'); }
  if (fx.heal) heal(state, fx.heal, card.def.name);
  if (fx.maxHp) { state.player.maxHp += fx.maxHp; heal(state, fx.maxHp, card.def.name); }
  if (fx.draw) drawCards(state, fx.draw);
  if (fx.sun) d.sun += fx.sun;
  if (fx.sunNext) d.sunNext += fx.sunNext;
  if (fx.spore) { d.enemy.spore += fx.spore; float(state, 'enemy', `${fx.spore} spores`, 'spore'); }
  if (fx.pollen) { d.enemy.pollen += fx.pollen; float(state, 'enemy', 'pollen!', 'pollen'); }
  if (fx.sap) d.enemy.sap += fx.sap;
  if (fx.thorns) d.thorns += fx.thorns;
  if (fx.grow) growBeds(state, fx.grow, card.def.name);
  if (fx.bloomAll) bloomReady(state, true);
}

function riteSum(state, key) {
  return state.duel.rites.reduce((sum, r) => sum + (r.def.fx[key] || 0), 0);
}

function growBeds(state, steps, source) {
  const d = state.duel;
  let grew = 0;
  for (const bed of d.beds) {
    if (bed) { bed.growth += steps; grew += 1; }
  }
  if (grew) log(state, `${source}: ${grew} planted seed${grew > 1 ? 's grow' : ' grows'}.`);
}

// Bloom every bed whose growth met its need (or all, for Queen of Rain).
// Two or more blooms in one sweep is a Pollination: bonus damage, a draw,
// and whatever the Bee Charter adds. Returns how many bloomed.
export function bloomReady(state, forceAll = false) {
  const d = state.duel;
  const ready = [];
  d.beds.forEach((bed, i) => {
    if (bed && (forceAll || bed.growth >= bed.need)) ready.push(i);
  });
  if (!ready.length) return 0;
  for (const i of ready) {
    const bed = d.beds[i];
    d.beds[i] = null;
    state.bloomsTotal += 1;
    log(state, `${bed.card.def.name} blooms!`);
    float(state, 'bed', bed.card.def.glyph, 'bloom');
    resolveFx(state, bed.card, true);
    d.discard.push(bed.card);
    if (riteSum(state, 'riteCompost')) drawCards(state, 1);
    if (d.over) return ready.length;
  }
  if (ready.length >= 2) {
    state.pollinations += 1;
    const bonus = (hasRelic(state, 'bee-smoker') ? 4 : 3) * (ready.length - 1);
    log(state, `Pollination! ${ready.length} blooms at once — the bees do ${bonus} more.`);
    float(state, 'enemy', 'pollination!', 'pollen');
    hurtEnemy(state, bonus, 'Pollination');
    drawCards(state, 1);
    if (riteSum(state, 'riteBee')) heal(state, 3, 'The Bee Charter');
  }
  return ready.length;
}

// Play a hand card. Seeds need a bed index; returns an error string or null.
export function playCard(state, uid, bedIndex = null) {
  const d = state.duel;
  if (!d || d.over) return 'The duel is over.';
  const at = d.hand.findIndex((c) => c.uid === uid);
  if (at < 0) return 'That card is not in your hand.';
  const card = d.hand[at];
  if (card.def.cost > d.sun) return 'Not enough sunlight.';
  if (card.def.kind === 'seed') {
    if (bedIndex === null) return 'choose-bed';
    if (d.beds[bedIndex]) return 'That bed is already planted.';
  }
  d.sun -= card.def.cost;
  d.hand.splice(at, 1);
  d.selected = null;
  if (card.def.kind === 'seed') {
    const need = Math.max(1, card.def.need - (hasRelic(state, 'rain-chain') ? 1 : 0));
    d.beds[bedIndex] = { card, growth: 0, need };
    log(state, `You plant ${card.def.name} (blooms in ${need} turn${need > 1 ? 's' : ''}).`);
    float(state, 'bed', 'planted', 'bark');
  } else if (card.def.kind === 'rite') {
    d.rites.push(card);
    log(state, `${card.def.name} takes hold for this duel.`);
    float(state, 'player', card.def.glyph, 'pollen');
  } else {
    log(state, `You use ${card.def.name}.`);
    resolveFx(state, card, false);
    d.discard.push(card);
  }
  checkDuelEnd(state);
  return null;
}

// End the player's turn: beds grow and bloom, spores tick, the warden acts
// on the intent the player has been reading, then a fresh hand is dealt.
export function endTurn(state) {
  const d = state.duel;
  if (!d || d.over) return;
  state.turnsTotal += 1;
  d.selected = null;
  for (const bed of d.beds) if (bed) bed.growth += 1;
  bloomReady(state);
  if (d.over) return;
  if (d.enemy.spore > 0) {
    const tick = d.enemy.spore * (riteSum(state, 'riteSpore') ? 2 : 1);
    log(state, `Spores bloom inside ${d.spec.name}: ${tick}.`);
    d.enemy.hp -= tick;
    float(state, 'enemy', `-${tick}`, 'spore');
    d.enemy.spore = Math.max(0, d.enemy.spore - 1);
    checkDuelEnd(state);
    if (d.over) return;
  }
  wardenActs(state);
  if (d.over) return;
  if (d.enemy.pollen > 0) d.enemy.pollen -= 1;
  d.discard.push(...d.hand);
  d.hand = [];
  d.turn += 1;
  d.intentIndex += 1;
  d.bark = 0;
  d.sun = 3 + riteSum(state, 'riteSun') + d.sunNext;
  d.sunNext = 0;
  drawCards(state, handSize(state));
  log(state, `— Turn ${d.turn}. ${intentLine(state)} —`);
}

function wardenActs(state) {
  const d = state.duel;
  const intent = intentOf(state);
  const bonus = state.difficulty.atkBonus || 0;
  if (intent.kind === 'strike' || intent.kind === 'strike2') {
    const hits = intent.kind === 'strike2' ? 2 : 1;
    for (let i = 0; i < hits && !d.over; i++) {
      const raw = Math.max(0, intent.n + bonus - d.enemy.sap);
      hurtPlayer(state, raw, `${d.spec.name} (${intent.label})`);
    }
    d.enemy.sap = 0;
  } else if (intent.kind === 'ward') {
    d.enemy.bark += intent.n;
    float(state, 'enemy', `+${intent.n} bark`, 'bark');
    log(state, `${d.spec.name} raises ${intent.n} bark (${intent.label}).`);
  } else if (intent.kind === 'blight') {
    const planted = d.beds.map((b, i) => [b, i]).filter(([b]) => b);
    if (planted.length) {
      planted.sort((a, b) => b[0].growth - a[0].growth);
      const [bed, i] = planted[0];
      d.beds[i] = null;
      d.discard.push(bed.card);
      float(state, 'bed', 'withered', 'hurt');
      log(state, `${intent.label}: your ${bed.card.def.name} withers before blooming.`);
    } else {
      log(state, `${intent.label}: no planted seed to wither.`);
    }
  } else if (intent.kind === 'sap') {
    d.sunNext -= intent.n;
    float(state, 'player', '-1 sun', 'hurt');
    log(state, `${intent.label}: shade steals ${intent.n} sunlight next turn.`);
  }
}

export function intentLine(state) {
  const intent = intentOf(state);
  const bonus = state.difficulty.atkBonus || 0;
  switch (intent.kind) {
    case 'strike': return `${intent.label}: ${intent.n + bonus} damage`;
    case 'strike2': return `${intent.label}: ${intent.n + bonus} × 2 damage`;
    case 'ward': return `${intent.label}: gains ${intent.n} bark`;
    case 'blight': return `${intent.label}: withers your fullest bed`;
    case 'sap': return `${intent.label}: −1 sunlight next turn`;
    default: return intent.label;
  }
}

// What will happen if the player ends the turn right now — the forecast
// strip under the beds, so planning a pollination is a readable decision.
export function forecast(state) {
  const d = state.duel;
  const blooming = d.beds.filter((b) => b && b.growth + 1 >= b.need);
  const parts = [];
  if (blooming.length) {
    parts.push(`${blooming.map((b) => b.card.def.name).join(' + ')} bloom${blooming.length > 1 ? '' : 's'}`);
    if (blooming.length >= 2) parts.push('POLLINATION');
  } else {
    parts.push('nothing blooms yet');
  }
  if (d.enemy.spore > 0) parts.push(`spores tick ${d.enemy.spore * (riteSum(state, 'riteSpore') ? 2 : 1)}`);
  parts.push(`then: ${intentLine(state).toLowerCase()}`);
  return parts.join(' · ');
}

// Between duels: draft one of three cards (rarity-weighted), and after the
// second and fourth wardens also choose a relic. Skipping heals instead.
export function offerDraft(state) {
  const weights = { common: 6, uncommon: 3, rare: 1 };
  const picks = new Set();
  while (picks.size < 3) {
    const pool = DRAFT_POOL.filter((id) => !picks.has(id));
    const total = pool.reduce((s, id) => s + weights[CARD_BY_ID[id].rarity], 0);
    let roll = state.rng() * total;
    for (const id of pool) {
      roll -= weights[CARD_BY_ID[id].rarity];
      if (roll <= 0) { picks.add(id); break; }
    }
  }
  state.draftChoices = [...picks].map((id) => CARD_BY_ID[id]);
  const relicRound = state.wardenIndex === 1 || state.wardenIndex === 3;
  if (relicRound) {
    const owned = new Set(state.relics.map((r) => r.id));
    state.relicChoices = shuffle(state.rng, RELICS.filter((r) => !owned.has(r.id))).slice(0, 3);
  } else {
    state.relicChoices = [];
  }
}

export function takeDraft(state, cardId) {
  if (cardId) {
    state.deck.push(cardId);
    log(state, `${CARD_BY_ID[cardId].name} joins your deck.`);
  } else {
    heal(state, 6, 'Resting among the beds');
  }
  state.draftChoices = [];
  maybeAdvance(state);
}

export function takeRelic(state, relicId) {
  const relic = RELICS.find((r) => r.id === relicId);
  if (relic) {
    state.relics.push(relic);
    log(state, `Relic kept: ${relic.name}.`);
  }
  state.relicChoices = [];
  maybeAdvance(state);
}

function maybeAdvance(state) {
  if (state.draftChoices.length || state.relicChoices.length) return;
  state.wardenIndex += 1;
  startDuel(state);
}

export function deckSummary(state) {
  const counts = new Map();
  for (const id of state.deck) counts.set(id, (counts.get(id) || 0) + 1);
  return [...counts.entries()]
    .map(([id, n]) => ({ def: CARD_BY_ID[id], n }))
    .sort((a, b) => a.def.name.localeCompare(b.def.name));
}
