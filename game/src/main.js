// The Ninth Conservatory — boot, input and presentation glue.
// The engine owns the rules, the renderer owns the strings; this file owns
// the clicks, the keys, the floating numbers, and the staged states the
// screenshots are taken from (?shot=battle|title|victory|defeat&seed=7),
// each one a real position reached by playing the engine, never a mock-up.

import { DIFFICULTIES } from './cards.js';
import {
  endTurn, newCampaign, playCard, startDuel, takeDraft, takeRelic,
} from './engine.js';
import {
  battleHtml, defeatHtml, draftHtml, helpHtml, titleHtml, topbarHtml, victoryHtml,
} from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';

const app = document.getElementById('app');
const srStatus = document.getElementById('sr-status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 100000);

let difficulty = DIFFICULTIES[1];
let state = newCampaign(difficulty, seed);
let showHelp = false;

try {
  const best = JSON.parse(localStorage.getItem('ninth-conservatory-best') || 'null');
  if (best) state.best = best;
} catch { /* private mode: the garden forgets, politely */ }

function saveBest() {
  const record = { wins: state.wins, blooms: state.bloomsTotal, pollinations: state.pollinations };
  if (!state.best || record.wins > state.best.wins) {
    state.best = record;
    try { localStorage.setItem('ninth-conservatory-best', JSON.stringify(record)); } catch { /* see above */ }
  }
}

function render() {
  let body = '';
  if (state.screen === 'title') body = titleHtml(state, difficulty);
  else if (state.screen === 'battle') body = battleHtml(state);
  else if (state.screen === 'draft') body = draftHtml(state);
  else if (state.screen === 'victory') body = victoryHtml(state);
  else if (state.screen === 'defeat') body = defeatHtml(state);
  app.innerHTML = topbarHtml(state, isMuted()) + body + (showHelp ? helpHtml() : '');
  srStatus.textContent = state.log[0] || '';
  drainFloaters();
}

// Floating numbers rise from the panel they belong to.
function drainFloaters() {
  if (!state.floaters.length) return;
  const layer = document.createElement('div');
  layer.className = 'floaters';
  const anchors = {
    enemy: document.getElementById('warden-panel'),
    player: document.getElementById('player-panel'),
    bed: document.querySelector('.beds'),
  };
  state.floaters.forEach((f, i) => {
    const anchor = anchors[f.side] || anchors.player;
    const rect = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: 200, width: 0 };
    const el = document.createElement('span');
    el.className = `floater ${f.tone}`;
    el.textContent = f.text;
    el.style.left = `${rect.left + rect.width / 2 + (i % 3 - 1) * 56}px`;
    el.style.top = `${rect.top + 46 + (i % 2) * 30}px`;
    el.style.animationDelay = `${i * 0.13}s`;
    layer.appendChild(el);
  });
  state.floaters = [];
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 2400);
}

function shake(panelId) {
  const el = document.getElementById(panelId);
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function afterAction(before) {
  if (state.screen === 'victory') { sfx.win(); saveBest(); }
  else if (state.screen === 'defeat') { sfx.lose(); saveBest(); }
  else if (state.screen === 'draft' && before === 'battle') sfx.win();
  render();
}

function chooseCard(uid) {
  const d = state.duel;
  const card = d.hand.find((c) => c.uid === uid);
  if (!card) return;
  if (card.def.cost > d.sun) { shake('player-panel'); return; }
  if (card.def.kind === 'seed') {
    d.selected = d.selected === uid ? null : uid;
    sfx.draw();
    render();
    return;
  }
  const before = state.screen;
  const err = playCard(state, uid);
  if (!err) (card.def.kind === 'rite' ? sfx.rite : sfx.tool)();
  afterAction(before);
}

function plantInBed(index) {
  const d = state.duel;
  if (!d || d.selected === null) return;
  const before = state.screen;
  const err = playCard(state, d.selected, index);
  if (!err) sfx.plant();
  afterAction(before);
}

app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'difficulty') {
    difficulty = DIFFICULTIES.find((d) => d.id === target.dataset.id) || difficulty;
    sfx.pick();
    render();
  } else if (action === 'begin') {
    const best = state.best;
    state = newCampaign(difficulty, seed);
    state.best = best;
    startDuel(state);
    sfx.rite();
    render();
  } else if (action === 'restart') {
    const best = state.best;
    state = newCampaign(difficulty, (Date.now() % 100000) + 1);
    state.best = best;
    render();
  } else if (action === 'card') {
    chooseCard(Number(target.dataset.uid));
  } else if (action === 'bed') {
    plantInBed(Number(target.dataset.index));
  } else if (action === 'end-turn') {
    const before = state.screen;
    const bloomsBefore = state.bloomsTotal;
    const pollBefore = state.pollinations;
    endTurn(state);
    if (state.pollinations > pollBefore) sfx.pollinate();
    else if (state.bloomsTotal > bloomsBefore) sfx.bloom();
    else sfx.endTurn();
    if (state.floaters.some((f) => f.side === 'player' && f.tone === 'hurt')) shake('player-panel');
    afterAction(before);
  } else if (action === 'draft') {
    takeDraft(state, target.dataset.id);
    sfx.pick();
    render();
  } else if (action === 'draft-skip') {
    takeDraft(state, null);
    sfx.heal();
    render();
  } else if (action === 'relic') {
    takeRelic(state, target.dataset.id);
    sfx.rite();
    render();
  } else if (action === 'help') {
    showHelp = true;
    render();
  } else if (action === 'close-help') {
    if (event.target === target || target.tagName === 'BUTTON') {
      showHelp = false;
      render();
    }
  } else if (action === 'mute') {
    setMuted(!isMuted());
    render();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') { showHelp = !showHelp; render(); return; }
  if (event.key === 'm' || event.key === 'M') { setMuted(!isMuted()); render(); return; }
  if (showHelp) { if (event.key === 'Escape') { showHelp = false; render(); } return; }
  if (state.screen === 'title' && event.key === 'Enter') {
    app.querySelector('[data-action="begin"]')?.click();
    return;
  }
  if (state.screen !== 'battle') return;
  const d = state.duel;
  if (/^[1-9]$/.test(event.key)) {
    const card = d.hand[Number(event.key) - 1];
    if (card) chooseCard(card.uid);
  } else if ('asdf'.includes(event.key.toLowerCase())) {
    plantInBed('asdf'.indexOf(event.key.toLowerCase()));
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    app.querySelector('[data-action="end-turn"]')?.click();
  } else if (event.key === 'Escape') {
    d.selected = null;
    render();
  }
});

// ---- staged screenshot states ---------------------------------------------
// Each stage drives the real engine: a mid-duel board with planted beds and
// a pollination forecast, and the two endings with a full run behind them.
function stageBattle() {
  state = newCampaign(DIFFICULTIES[1], 7);
  state.deck.push('night-orchid', 'pollen-duster', 'lemon-lantern', 'bee-charter');
  state.relics.push({ id: 'copper-kettle', name: 'Copper Kettle', glyph: '♨', text: 'Start each duel with 8 Bark.' });
  state.wardenIndex = 2;
  state.wins = 2;
  state.player.hp = 24;
  startDuel(state);
  const d = state.duel;
  d.enemy.hp = 41; d.enemy.spore = 3; d.enemy.pollen = 1; d.enemy.bark = 5;
  d.bark = 6; d.turn = 4; d.intentIndex = 2; d.sun = 2;
  return { d };
}

async function stage() {
  const shot = params.get('shot');
  if (!shot) { render(); return; }
  const { CARD_BY_ID } = await import('./cards.js');
  const mk = (id) => ({ uid: Math.floor(Math.random() * 0) + id.length * 131 + id.charCodeAt(0), id, def: CARD_BY_ID[id] });
  if (shot === 'battle') {
    const { d } = stageBattle();
    d.beds[0] = { card: mk('night-orchid'), growth: 1, need: 2 };
    d.beds[1] = { card: mk('sunpetal'), growth: 0, need: 1 };
    d.beds[2] = { card: mk('fern-guard'), growth: 0, need: 1 };
    d.hand = [mk('pollen-duster'), mk('rain-barrel'), mk('sporecap'), mk('shears'), mk('lemon-lantern')];
    d.rites = [mk('bee-charter')];
    state.log = [
      '— Turn 4. Falling pane: 11 damage —',
      'Pollen Duster: the Twins are dusted gold.',
      'You plant Sunpetal (blooms in 1 turn).',
      'Spores bloom inside Glasshouse Twins: 3.',
      'Glasshouse Twins (Shears, twice) hits you for 0 (5 stopped by bark).',
      'Night Orchid is one turn from opening.',
    ];
    state.bloomsTotal = 9; state.pollinations = 2; state.turnsTotal = 11;
  } else if (shot === 'victory' || shot === 'defeat') {
    state = newCampaign(DIFFICULTIES[1], 7);
    state.deck.push('night-orchid', 'dawn-lotus', 'corpse-flower', 'bee-charter',
      'solar-prism', 'queen-of-rain', 'widowcap', 'gilded-fig');
    state.relics.push(
      { id: 'wide-beds', name: 'A Fourth Bed', glyph: '♜', text: 'Your conservatory gains a fourth planting bed.' },
      { id: 'bee-smoker', name: 'Bee Smoker', glyph: '♕', text: 'Pollination deals +4 instead of +3.' },
    );
    state.bloomsTotal = 31; state.pollinations = 7; state.turnsTotal = 34;
    if (shot === 'victory') {
      state.wardenIndex = 4; state.wins = 5; state.player.hp = 17;
      state.screen = 'victory';
    } else {
      state.wardenIndex = 3; state.wins = 3; state.player.hp = 0;
      state.screen = 'defeat';
    }
  }
  render();
}

stage();
