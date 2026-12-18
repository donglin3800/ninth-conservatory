// The Ninth Conservatory — card catalogue, wardens and relics.
// Four families, three kinds of card: Seeds are planted in a bed and bloom
// after a number of turns, Tools resolve at once, Rites stay in force for
// the whole duel. Every number the engine needs lives on the definition,
// so a card's printed text and its behaviour can never drift apart.

export const FAMILIES = {
  bloom:  { label: 'Bloom',  ink: '#7c1d3f', paper: '#ffe9ef', deep: '#c2436f', glow: '#ff9db8' },
  fern:   { label: 'Fern',   ink: '#14432a', paper: '#e6f5e3', deep: '#2e7d4f', glow: '#8fd6a4' },
  fungus: { label: 'Fungus', ink: '#3a2158', paper: '#efe7fb', deep: '#6d4aa8', glow: '#c0a3ec' },
  citrus: { label: 'Citrus', ink: '#6b3d05', paper: '#fff3d9', deep: '#c07f14', glow: '#ffd27a' },
};

// effect keys: dmg, block, heal, draw, sun (sunlight now), sunNext,
// spore (poison stacks), pollen (vulnerable turns), sap (enemy hits softer),
// grow (advance every planted seed), harvest (bloom a bed at once is a tool
// choice, handled by kind), thorns, maxHp.
export const CARDS = [
  // ---- starter deck -------------------------------------------------------
  { id: 'sunpetal', name: 'Sunpetal', family: 'bloom', kind: 'seed', cost: 1, need: 1, rarity: 'starter',
    glyph: '✿', text: 'Bloom: deal 7.', fx: { dmg: 7 } },
  { id: 'fern-guard', name: 'Fern Guard', family: 'fern', kind: 'seed', cost: 1, need: 1, rarity: 'starter',
    glyph: '❦', text: 'Bloom: gain 8 Bark.', fx: { block: 8 } },
  { id: 'shears', name: 'Pruning Shears', family: 'fern', kind: 'tool', cost: 1, rarity: 'starter',
    glyph: '✂', text: 'Deal 6. If a bed is empty, deal 3 more.', fx: { dmg: 6, emptyBedBonus: 3 } },
  { id: 'rain-barrel', name: 'Rain Barrel', family: 'citrus', kind: 'tool', cost: 1, rarity: 'starter',
    glyph: '☂', text: 'Gain 6 Bark. Draw 1.', fx: { block: 6, draw: 1 } },
  { id: 'sporecap', name: 'Sporecap', family: 'fungus', kind: 'seed', cost: 1, need: 2, rarity: 'starter',
    glyph: '♣', text: 'Bloom: apply 4 Spores.', fx: { spore: 4 } },

  // ---- draft pool: common -------------------------------------------------
  { id: 'marigold-militia', name: 'Marigold Militia', family: 'bloom', kind: 'seed', cost: 1, need: 1, rarity: 'common',
    glyph: '❀', text: 'Bloom: deal 5, gain 4 Bark.', fx: { dmg: 5, block: 4 } },
  { id: 'lemon-lantern', name: 'Lemon Lantern', family: 'citrus', kind: 'seed', cost: 0, need: 2, rarity: 'common',
    glyph: '◐', text: 'Bloom: gain 2 Sunlight, draw 1.', fx: { sun: 2, draw: 1 } },
  { id: 'moss-mantle', name: 'Moss Mantle', family: 'fern', kind: 'tool', cost: 1, rarity: 'common',
    glyph: '♧', text: 'Gain 9 Bark.', fx: { block: 9 } },
  { id: 'pollen-duster', name: 'Pollen Duster', family: 'bloom', kind: 'tool', cost: 1, rarity: 'common',
    glyph: '✺', text: 'Apply 2 Pollen. Deal 3.', fx: { pollen: 2, dmg: 3 } },
  { id: 'inkcap', name: 'Inkcap Confessor', family: 'fungus', kind: 'seed', cost: 1, need: 1, rarity: 'common',
    glyph: '♠', text: 'Bloom: deal 4, apply 2 Spores.', fx: { dmg: 4, spore: 2 } },
  { id: 'watering-can', name: 'Brass Watering Can', family: 'citrus', kind: 'tool', cost: 1, rarity: 'common',
    glyph: '♨', text: 'Every planted seed grows 1. Draw 1.', fx: { grow: 1, draw: 1 } },
  { id: 'seed-vault', name: 'Seed Vault', family: 'fern', kind: 'tool', cost: 0, rarity: 'common',
    glyph: '⚱', text: 'Draw 2. Discard nothing; the vault is generous.', fx: { draw: 2 } },
  { id: 'tangerine-spark', name: 'Tangerine Spark', family: 'citrus', kind: 'tool', cost: 0, rarity: 'common',
    glyph: '✦', text: 'Deal 4.', fx: { dmg: 4 } },

  // ---- draft pool: uncommon ----------------------------------------------
  { id: 'night-orchid', name: 'Night Orchid', family: 'bloom', kind: 'seed', cost: 2, need: 2, rarity: 'uncommon',
    glyph: '✾', text: 'Bloom: deal 14.', fx: { dmg: 14 } },
  { id: 'elder-fern', name: 'Elder Fern', family: 'fern', kind: 'seed', cost: 2, need: 3, rarity: 'uncommon',
    glyph: '❧', text: 'Bloom: gain 16 Bark, heal 4.', fx: { block: 16, heal: 4 } },
  { id: 'gilded-fig', name: 'Gilded Fig', family: 'citrus', kind: 'seed', cost: 2, need: 2, rarity: 'uncommon',
    glyph: '⬣', text: 'Bloom: heal 7, gain 1 Sunlight next turn.', fx: { heal: 7, sunNext: 1 } },
  { id: 'widowcap', name: 'Widowcap', family: 'fungus', kind: 'seed', cost: 2, need: 2, rarity: 'uncommon',
    glyph: '☠', text: 'Bloom: apply 7 Spores.', fx: { spore: 7 } },
  { id: 'glasshouse-rite', name: 'Rite of Long Light', family: 'citrus', kind: 'rite', cost: 2, rarity: 'uncommon',
    glyph: '☀', text: 'Rite: blooms deal +3 for this duel.', fx: { riteBloom: 3 } },
  { id: 'bee-charter', name: 'The Bee Charter', family: 'bloom', kind: 'rite', cost: 1, rarity: 'uncommon',
    glyph: '♕', text: 'Rite: Pollination also heals 3.', fx: { riteBee: 1 } },
  { id: 'compost-engine', name: 'Compost Engine', family: 'fungus', kind: 'rite', cost: 1, rarity: 'uncommon',
    glyph: '♻', text: 'Rite: whenever a seed blooms, draw 1.', fx: { riteCompost: 1 } },
  { id: 'thorn-hedge', name: 'Thorn Hedge', family: 'fern', kind: 'seed', cost: 1, need: 2, rarity: 'uncommon',
    glyph: '♜', text: 'Bloom: gain 6 Bark and 4 Thorns.', fx: { block: 6, thorns: 4 } },
  { id: 'harvest-bell', name: 'Harvest Bell', family: 'citrus', kind: 'tool', cost: 1, rarity: 'uncommon',
    glyph: '♩', text: 'Every seed grows 2. Gain 1 Sunlight.', fx: { grow: 2, sun: 1 } },
  { id: 'sap-tap', name: 'Sap Tap', family: 'fern', kind: 'tool', cost: 1, rarity: 'uncommon',
    glyph: '♆', text: 'The warden’s next blow is 5 softer. Deal 3.', fx: { sap: 5, dmg: 3 } },

  // ---- draft pool: rare ---------------------------------------------------
  { id: 'corpse-flower', name: 'Corpse Flower', family: 'fungus', kind: 'seed', cost: 3, need: 3, rarity: 'rare',
    glyph: '✜', text: 'Bloom: deal 22, apply 6 Spores.', fx: { dmg: 22, spore: 6 } },
  { id: 'dawn-lotus', name: 'Dawn Lotus', family: 'bloom', kind: 'seed', cost: 2, need: 3, rarity: 'rare',
    glyph: '⚘', text: 'Bloom: deal 12, heal 8, draw 2.', fx: { dmg: 12, heal: 8, draw: 2 } },
  { id: 'worldtree-sapling', name: 'Worldtree Sapling', family: 'fern', kind: 'seed', cost: 3, need: 4, rarity: 'rare',
    glyph: '♣', text: 'Bloom: gain 24 Bark, heal 10, +4 max HP.', fx: { block: 24, heal: 10, maxHp: 4 } },
  { id: 'solar-prism', name: 'Solar Prism', family: 'citrus', kind: 'rite', cost: 2, rarity: 'rare',
    glyph: '◆', text: 'Rite: +1 Sunlight every turn.', fx: { riteSun: 1 } },
  { id: 'queen-of-rain', name: 'Queen of Rain', family: 'bloom', kind: 'tool', cost: 2, rarity: 'rare',
    glyph: '♛', text: 'Every seed blooms now, whatever its growth.', fx: { bloomAll: 1 } },
  { id: 'mycelium-web', name: 'Mycelium Web', family: 'fungus', kind: 'rite', cost: 2, rarity: 'rare',
    glyph: '✳', text: 'Rite: Spores tick twice as hard.', fx: { riteSpore: 1 } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export const STARTER_DECK = [
  'sunpetal', 'sunpetal', 'sunpetal', 'sunpetal',
  'fern-guard', 'fern-guard', 'fern-guard',
  'shears', 'shears', 'rain-barrel', 'rain-barrel', 'sporecap',
];

export const DRAFT_POOL = CARDS.filter((c) => c.rarity !== 'starter').map((c) => c.id);

// The five wardens of the conservatory, in ladder order. `pattern` is the
// intent cycle the player can read and plan around; `blight` withers the
// fullest bed, `sap` steals next turn's sunlight, `ward` raises bark of
// their own, `strike2` is two separate blows (thorns and bark care).
export const WARDENS = [
  { name: 'Bramble Porter', epithet: 'Keeper of the First Door', hp: 36, hue: 130, motif: 'porter',
    taunt: 'Mind the thorns, little gardener. They mind you.',
    pattern: [
      { kind: 'strike', n: 6, label: 'Thorn swipe' },
      { kind: 'ward', n: 7, label: 'Bark coat' },
      { kind: 'strike', n: 8, label: 'Hedge hook' },
    ] },
  { name: 'The Silt Nun', epithet: 'She waters what drowned', hp: 48, hue: 200, motif: 'nun',
    taunt: 'Everything here was loved once. Then the river came.',
    pattern: [
      { kind: 'strike', n: 7, label: 'Cold ladle' },
      { kind: 'blight', n: 1, label: 'Silt over the beds' },
      { kind: 'strike', n: 9, label: 'Drowned bell' },
      { kind: 'ward', n: 9, label: 'Reed veil' },
    ] },
  { name: 'Glasshouse Twins', epithet: 'One prunes, one grafts', hp: 60, hue: 330, motif: 'twins',
    taunt: 'We finish each other’s—  —sentences, and gardeners.',
    pattern: [
      { kind: 'strike2', n: 5, label: 'Shears, twice' },
      { kind: 'sap', n: 1, label: 'Shade cloth' },
      { kind: 'strike', n: 11, label: 'Falling pane' },
      { kind: 'blight', n: 1, label: 'Vinegar mist' },
    ] },
  { name: 'Undertow Gardener', epithet: 'His beds are below the waterline', hp: 74, hue: 265, motif: 'undertow',
    taunt: 'Plant deep. The current takes the shallow ones first.',
    pattern: [
      { kind: 'blight', n: 1, label: 'Undertow' },
      { kind: 'strike', n: 12, label: 'Anchor root' },
      { kind: 'ward', n: 12, label: 'Kelp armour' },
      { kind: 'strike2', n: 6, label: 'Two tides' },
      { kind: 'sap', n: 1, label: 'Eclipse net' },
    ] },
  { name: 'Verdigris Abbess', epithet: 'Mother of the Ninth Conservatory', hp: 92, hue: 165, motif: 'abbess',
    taunt: 'Nine houses I have buried. Yours will make a lovely tenth.',
    pattern: [
      { kind: 'strike', n: 13, label: 'Copper crozier' },
      { kind: 'blight', n: 1, label: 'Verdigris rain' },
      { kind: 'strike2', n: 7, label: 'Twin processions' },
      { kind: 'ward', n: 14, label: 'Patina mantle' },
      { kind: 'sap', n: 1, label: 'Closed shutters' },
      { kind: 'strike', n: 16, label: 'The Ninth Bell' },
    ] },
];

export const RELICS = [
  { id: 'copper-kettle', name: 'Copper Kettle', glyph: '♨', text: 'Start each duel with 8 Bark.' },
  { id: 'bee-smoker', name: 'Bee Smoker', glyph: '♕', text: 'Pollination deals +4 instead of +3.' },
  { id: 'deep-pockets', name: 'Deep Apron Pockets', glyph: '⚱', text: 'Draw 6 cards each turn instead of 5.' },
  { id: 'sun-dial', name: 'Pocket Sundial', glyph: '☀', text: '+1 Sunlight on the first turn of each duel.' },
  { id: 'iron-trowel', name: 'Iron Trowel', glyph: '✂', text: 'Tools deal +2 damage.' },
  { id: 'seed-locket', name: 'Seed Locket', glyph: '❀', text: 'Heal 4 after every duel you win.' },
  { id: 'wide-beds', name: 'A Fourth Bed', glyph: '♜', text: 'Your conservatory gains a fourth planting bed.' },
  { id: 'rain-chain', name: 'Rain Chain', glyph: '☂', text: 'Seeds need 1 less turn to bloom (minimum 1).' },
];

export const DIFFICULTIES = [
  { id: 'seedling', name: 'Seedling', note: 'Wardens at 80% health. Learn the beds.', hpMul: 0.8, playerHp: 36 },
  { id: 'gardener', name: 'Gardener', note: 'The conservatory as intended.', hpMul: 1.0, playerHp: 32 },
  { id: 'thorn', name: 'Thorn', note: 'Wardens at 125% health, blows +1.', hpMul: 1.25, playerHp: 32, atkBonus: 1 },
];
