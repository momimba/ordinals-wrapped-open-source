import { drawStamp, drawTile } from './art.js';

const formatter = new Intl.NumberFormat('en-US');
export const fmt = value => formatter.format(value);
export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const rarityNames = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'];
const rarityNotes = [
  'A sat inside a block’s subsidy.', 'The first sat mined in its block.', 'The first sat in a difficulty adjustment period.',
  'The first sat in a halving epoch.', 'The first sat in a cycle that starts with a halving and a difficulty adjustment.',
  'The first sat ever mined.'
];
export const rarityMeta = [
  { name: 'Common', note: rarityNotes[0], height: 840124, block: 'Mined in block 840,124', stamp: 'keeper', palette: 'silver', ink: '#e5e7ec', bright: '#9ca3af' },
  { name: 'Uncommon', note: rarityNotes[1], height: 801403, block: 'Mined in block 801,403', stamp: 'hunter', palette: 'bitcoin', ink: '#fff4e4', bright: '#f7931a' },
  { name: 'Rare', note: rarityNotes[2], height: 806400, block: 'Mined in block 806,400', stamp: 'hunter', palette: 'taproot', ink: '#f2f6ff', bright: '#78a8ff' },
  { name: 'Epic', note: rarityNotes[3], height: 840000, block: 'Mined in block 840,000 · Halving 4', stamp: 'flame', palette: 'mempool', ink: '#fff4ee', bright: '#ff6b47' },
  { name: 'Legendary', note: rarityNotes[4], height: 1260000, block: 'Block 1,260,000 · Cycle 1 (est. 2032)', stamp: 'crown', palette: 'emerald', ink: '#ecfdf5', bright: '#34d399' },
  { name: 'Mythic', note: rarityNotes[5], height: 0, block: 'Sat #0 · Mined in block 0', stamp: 'genesis', palette: 'bullion', ink: '#fcf7eb', bright: '#f5c542' }
];
export const grailMeta = [
  { key: 'cursed', label: 'Cursed', number: -42108, tag: 'NEGATIVE INSCRIPTION', note: 'Inscribed on a cursed satoshi before Jubilee—permanently numbered below zero.', collection: 'Cursed Ordinals', palette: 'violet', stamp: 'cursed', ink: '#faf5ff', bright: '#c084fc' },
  { key: 'sub1k', label: 'Sub-1k', number: 618, tag: 'FIRST 1,000 ERA', note: 'Etched in the opening days of Ordinals—among the first thousand inscriptions on Bitcoin.', collection: 'Ordinal Punks', palette: 'bullion', stamp: 'hash', ink: '#fcf7eb', bright: '#f5c542' },
  { key: 'sub10k', label: 'Sub-10k', number: 4820, tag: 'SUB-10K PROVENANCE', note: 'Inscribed before ten thousand artifacts existed—early-protocol Bitcoin history.', collection: 'Taproot Wizards', palette: 'emerald', stamp: 'hash', ink: '#ecfdf5', bright: '#34d399' },
  { key: 'sub100k', label: 'Sub-100k', number: 14820, tag: 'SUB-100K PROVENANCE', note: 'One of the first hundred thousand inscriptions etched permanently onto Bitcoin.', collection: 'Bitcoin Puppets', palette: 'taproot', stamp: 'hash', ink: '#f2f6ff', bright: '#78a8ff' },
  { key: 'sub1m', label: 'Sub-1M', number: 412890, tag: 'FIRST MILLION ERA', note: 'Inscribed during Ordinals’ breakout first million on Bitcoin mainnet.', collection: 'NodeMonkes', palette: 'bitcoin', stamp: 'hash', ink: '#fff4e4', bright: '#f7931a' },
  { key: 'modern', label: 'Modern', number: 74820410, tag: 'MODERN ERA', note: 'Part of the expanding wave of permanent digital artifacts stored on-chain.', collection: 'Ordinals 2026', palette: 'silver', stamp: 'hash', ink: '#eef1f6', bright: '#9ca3af' }
];
export const eraSamples = {
  2009: 0, 2010: 57043, 2011: 118402, 2012: 210000, 2013: 245012, 2014: 302840,
  2015: 361420, 2016: 420000, 2017: 481824, 2018: 530110, 2019: 584920, 2020: 630000,
  2021: 709632, 2022: 767430, 2023: 780210, 2024: 840000, 2025: 894500, 2026: 942100
};
const heatNames = ['Chill', 'Steady', 'Urgent', 'Heated', 'Degen'];
const yearBlocks = [
  [2009, 0], [2010, 32490], [2011, 100410], [2012, 160037], [2013, 214563],
  [2014, 277987], [2015, 336861], [2016, 391182], [2017, 446033], [2018, 501961],
  [2019, 556459], [2020, 610691], [2021, 663913], [2022, 716599], [2023, 769787],
  [2024, 823786], [2025, 877259], [2026, 930000]
];
const eraMarks = [2009, 2012, 2016, 2020, 2024, 2026];
const subsidies = ['50', '25', '12.5', '6.25', '3.125', '1.5625'];
const exoticPriority = new Set([
  'Nakamoto', 'First Tx', 'Block 9', 'Block 78', 'Pizza', 'Hitman',
  'Black Mythic', 'Black Legendary', 'Black Epic', 'Black Rare', 'Black Uncommon',
  'Vintage', 'Palindrome'
]);
const satributeNotes = {
  Nakamoto: 'Mined by Satoshi Nakamoto in Bitcoin’s opening chapter.',
  'First Tx': 'Traced back to the first peer-to-peer Bitcoin transaction—Satoshi to Hal Finney.',
  'Block 9': 'Mined in Block 9—the oldest circulating block of Bitcoin.',
  'Block 78': 'Mined by Hal Finney in Block 78—the first block not mined by Satoshi.',
  Pizza: 'Traced to the historic 10,000 BTC Laszlo pizza transaction of May 2010.',
  Hitman: 'Historic satoshis linked to the early Silk Road ledger.',
  'Black Mythic': 'The closing satoshi of Bitcoin’s rarest cycle boundary.',
  'Black Legendary': 'The final satoshi before a halving and difficulty conjunction.',
  'Black Epic': 'The closing satoshi of a Bitcoin halving epoch.',
  'Black Rare': 'The final satoshi of a 2,016-block difficulty period.',
  'Black Uncommon': 'The final satoshi mined at the closing edge of its block.',
  Vintage: 'Mined within Bitcoin’s first 1,000 blocks in January 2009.',
  Palindrome: 'A satoshi whose number reads identically forwards and backwards.'
};

const FOIL_PALETTE = {
  gold: 'bullion',
  emerald: 'emerald',
  violet: 'violet',
  obsidian: 'genesis',
  crimson: 'mempool',
  cobalt: 'taproot',
  orange: 'bitcoin',
  bronze: 'bullion',
  slate: 'silver',
  silver: 'silver'
};

const COLLECTION_LORE = [
  ['bitcoin puppets', 'world-peace puppet maxi'],
  ['ordinal maxi biz', 'red-eye & green-eye OMB syndicate'],
  ['ordinals maxi biz', 'red-eye & green-eye OMB syndicate'],
  ['nodemonkes', '10k pixel-art OG club'],
  ['cents', 'copper-satoshi stacker'],
  ['runestone', 'pre-Runes airdrop relic'],
  ['quantum cats', 'OP_CAT feline guardian'],
  ['bitcoin frogs', '2023 frog-army classic'],
  ['ocm genesis', 'on-chain monkey pioneer'],
  ['onchainmonkey', 'on-chain monkey pioneer'],
  ['taproot wizards', 'magic internet jpegs'],
  ['blob', 'recursive WebGL art'],
  ['pizza ninjas', 'ninjas on Bitcoin'],
  ['ordinal punks', 'sub-10k punk provenance'],
  ['bitcoin punks', 'first 10k punk history'],
  ['bitcoin weirdos', 'weirdo-gang vault'],
  ['natcats', 'DMT block-art collector'],
  ['rsic', 'Runes mining pioneer']
];

const date = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const escape = value => String(value).replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
const metric = (value, partial) => fmt(value) + (partial ? '+' : '');
export const fmtInscription = number => (number < 0 ? `#-${fmt(Math.abs(number))}` : `#${fmt(number)}`);

const EMBED_MEDIA_STYLE = 'position:absolute;inset:0;width:100%;height:100%;border:0;z-index:1;display:block;object-fit:cover;pointer-events:none;background:transparent;';

function compactSats(value) {
  const n = Number(value) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M sats`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k sats`;
  return `${fmt(n)} sats`;
}

function pickDistinctFoil(preferred, avoidPrimary, avoidSecondary) {
  if (preferred && preferred !== avoidPrimary && preferred !== avoidSecondary) return preferred;
  const order = ['cobalt', 'obsidian', 'bronze', 'violet', 'emerald', 'slate', 'orange'];
  return order.find(f => f !== avoidPrimary && f !== avoidSecondary)
    || order.find(f => f !== avoidPrimary)
    || 'obsidian';
}

function pickDistinctStamp(preferred, avoidPrimary) {
  if (preferred && preferred !== avoidPrimary) return preferred;
  const order = ['hash', 'keeper', 'vault', 'crown', 'bolt'];
  return order.find(s => s !== avoidPrimary) || 'hash';
}

function collectionMilestone(count) {
  if (count >= 1000) return '1,000+';
  if (count >= 500) return '500+';
  if (count >= 200) return '200+';
  if (count >= 100) return '100+';
  if (count >= 50) return '50+';
  if (count >= 25) return '25+';
  if (count >= 10) return '10+';
  if (count >= 3) return '3+';
  return fmt(count);
}

function collectionLoreFor(name) {
  const lower = String(name || '').toLowerCase();
  if (!lower) return null;
  for (const [marker, note] of COLLECTION_LORE) {
    if (lower === marker || lower.includes(marker)) return note;
  }
  return null;
}

function personalizeVaultCard(topCol, totalHeld, partialHoldings) {
  if (!topCol) {
    const totalStr = metric(totalHeld, partialHoldings);
    return {
      foil: 'cobalt',
      palette: 'taproot',
      tag: 'VAULT CROWN',
      kicker: 'Ordinals vault',
      detail: `${totalStr} permanent digital artifacts secured in your vault.`
    };
  }

  const [name, count] = topCol;
  const milestone = collectionMilestone(count);
  const lore = collectionLoreFor(name);
  const loreSuffix = lore ? ` · ${lore}` : '';

  let foil = 'cobalt';
  let palette = 'taproot';
  let tag = `${milestone} ${name.toUpperCase()}`.slice(0, 24);
  let kicker = 'Flagship holding';
  let detail = '';

  if (count >= 500) {
    foil = 'gold'; palette = 'bullion';
    kicker = `${milestone} ${name} maxi`;
    detail = `Certified ${name} maxi — ${fmt(count)} locked in one vault${loreSuffix}.`;
  } else if (count >= 100) {
    foil = 'emerald'; palette = 'emerald';
    kicker = `${milestone} ${name} lover`;
    detail = `Certified ${name} lover — ${fmt(count)} stacked deep in your vault${loreSuffix}.`;
  } else if (count >= 25) {
    foil = 'cobalt'; palette = 'taproot';
    kicker = `${milestone} ${name} lover`;
    detail = `Certified ${name} collector — ${fmt(count)} secured in your vault${loreSuffix}.`;
  } else if (count >= 10) {
    foil = 'violet'; palette = 'violet';
    kicker = `${milestone} ${name} collector`;
    detail = `Dedicated ${name} collector — ${fmt(count)} stacked in your vault${loreSuffix}.`;
  } else if (count >= 3) {
    foil = 'orange'; palette = 'bitcoin';
    kicker = `${milestone} ${name} stash`;
    detail = `True ${name} fan — ${fmt(count)} held in your vault${loreSuffix}.`;
  } else if (count === 2) {
    foil = 'cobalt'; palette = 'taproot';
    tag = `2× ${name.toUpperCase()}`.slice(0, 24);
    kicker = 'Double conviction';
    detail = `Double ${name} conviction — 2 pieces secured in your vault${loreSuffix}.`;
  } else {
    foil = 'cobalt'; palette = 'taproot';
    tag = 'VAULT CROWN';
    kicker = 'Flagship holding';
    detail = `Flagship ${name} holder — 1 signature piece anchoring your vault${loreSuffix}.`;
  }

  return { foil, palette, tag, kicker, detail };
}

export const example = {
  example: true, through: Date.UTC(2026, 11, 6),
  first: Date.UTC(2026, 0, 3) / 1000,
  transactions: 204, fees: 1843200, spends: 61, complete: true,
  peakFee: { rate: 142, fee: 84200, time: Date.UTC(2026, 9, 14) / 1000, height: 966912 },
  months: [14, 9, 22, 31, 12, 6, 4, 8, 19, 41, 27, 11],
  holdings: {
    provider: 'example',
    total: 47,
    partialHoldings: false,
    top: ['Bitcoin Puppets', 9],
    collections: [['Bitcoin Puppets', 9], ['NodeMonkes', 4], ['Quantum Cats', 2], ['Ordinal Maxi Biz', 2]],
    formats: [['Digital Art', 29], ['Recursive / HTML', 11], ['BRC-20 / Protocol', 4], ['Text / Names', 3]],
    rarest: { name: 'Uncommon', tier: 1, height: 801403 },
    oldest: { height: 118402, sat: '592010000000000', rarity: 'Common' },
    lowest: { number: 14820, id: null, contentType: 'image/png', contentUrl: null, collectionName: 'Bitcoin Puppets' },
    lowestCursed: null,
    cursed: 0,
    recursiveCount: 11,
    brc20Count: 4,
    satsNames: ['satoshi.sats'],
    rareSatCount: 3,
    satributes: ['Block 9', 'Pizza', 'Palindrome'],
    previews: [
      { id: null, number: 14820, contentType: 'image/png', contentUrl: null, collectionName: 'Bitcoin Puppets', seed: 11 },
      { id: null, number: 18904, contentType: 'image/png', contentUrl: null, collectionName: 'NodeMonkes', seed: 24 },
      { id: null, number: 22115, contentType: 'image/png', contentUrl: null, collectionName: 'Quantum Cats', seed: 37 },
      { id: null, number: 31040, contentType: 'image/png', contentUrl: null, collectionName: 'Ordinal Maxi Biz', seed: 52 }
    ],
    previewBackups: [],
    activity2026: { received: 14, sent: 5, inscribed: 3, burnedAsFee: 0, transfers: 19 },
    rarityTiers: [1]
  }
};

function heatTier(rate) {
  if (rate >= 150) return { index: 4, label: 'Degen', note: 'Peak-impatience bidding straight into a crowded block.' };
  if (rate >= 60) return { index: 3, label: 'Heated', note: 'You paid up to force your way through a congested mempool.' };
  if (rate >= 20) return { index: 2, label: 'Urgent', note: 'You bid above the crowd to confirm without waiting.' };
  if (rate >= 5) return { index: 1, label: 'Steady', note: 'Measured bids that cleared without overpaying.' };
  return { index: 0, label: 'Chill', note: 'Patient, low-fee transactions in quiet blocks.' };
}

export function grailTier(holding) {
  if (!holding) return null;
  const item = holding.lowest || holding.lowestCursed;
  if (!item || item.number == null) return null;
  const n = item.number;
  let index = 5;
  if (n < 0) index = 0;
  else if (n < 1000) index = 1;
  else if (n < 10000) index = 2;
  else if (n < 100000) index = 3;
  else if (n < 1000000) index = 4;
  return { index, item, meta: grailMeta[index] };
}

export function satEra(height) {
  let year = 2009;
  for (const [y, start] of yearBlocks) {
    if (height >= start) year = y;
  }
  const epoch = Math.floor(height / 210000) + 1;
  const subsidy = subsidies[Math.min(epoch - 1, subsidies.length - 1)];
  const pos = Math.min(100, Math.max(0, ((year - 2009) / (2026 - 2009)) * 100));
  const age = Math.max(0, 2026 - year);
  const ageLabel = age === 0 ? 'Mined this year' : age === 1 ? '1 year old' : `${age} years old`;
  return { year, epoch, subsidy, pos: pos.toFixed(1), ageLabel };
}

function stampColors(foil) {
  if (foil === 'gold') return { ink: '#14110f', bright: '#0a0a0a' };
  if (foil === 'emerald') return { ink: '#ecfdf5', bright: '#6ee7b7' };
  if (foil === 'violet') return { ink: '#faf5ff', bright: '#d8b4fe' };
  if (foil === 'obsidian') return { ink: '#f5f1e8', bright: '#f7931a' };
  if (foil === 'crimson') return { ink: '#fff4ee', bright: '#ffd27d' };
  if (foil === 'cobalt') return { ink: '#f2f6ff', bright: '#f7931a' };
  if (foil === 'orange') return { ink: '#0a0a0a', bright: '#fff3d6' };
  if (foil === 'bronze') return { ink: '#171109', bright: '#b85600' };
  if (foil === 'slate') return { ink: '#14161c', bright: '#6b7280' };
  return { ink: '#14110f', bright: '#f7931a' };
}

export function identity(stats) {
  if (stats.satoshi) {
    return {
      driver: 'satoshi',
      stamp: 'genesis',
      foil: 'gold',
      palette: 'bullion',
      kicker: 'Secret collector card · 1 of 1',
      frontTag: 'GENESIS BLOCK · #0',
      frontCta: 'Tap to decode',
      backTitle: 'BLOCK 0 COINBASE',
      name: 'The Architect',
      detail: '“The Times 03/Jan/2009 Chancellor on brink of second bailout for banks.”',
      summary: '50 BTC minted into existence. Zero sats moved.'
    };
  }

  if (stats.rutherford) {
    return {
      driver: 'rutherford',
      stamp: 'crown',
      foil: 'gold',
      palette: 'bullion',
      kicker: 'Conceptual artist · 1979–2025',
      frontTag: 'RUTHERFORD CHANG',
      backTitle: 'CENTS CREATOR',
      name: 'Rutherford Chang',
      detail: 'Conceptual artist who turned 10,000 copper pennies, circulation, and patina into permanent Bitcoin history.'
    };
  }

  const holding = stats.holdings;
  const total = holding?.total || 0;
  const txs = stats.transactions || 0;
  const fees = stats.fees || 0;
  const peakRate = stats.peakFee?.rate || 0;
  const tier = holding?.rarest?.tier || 0;
  const tiers = holding?.rarityTiers || (tier >= 1 ? [tier] : []);
  const lowestNum = holding?.lowest?.number ?? null;
  const cursed = holding?.cursed || 0;
  const satributes = holding?.satributes || [];
  const topExotic = satributes.find(tag => exoticPriority.has(tag)) || null;
  const topCol = holding?.top || null;
  const recursive = holding?.recursiveCount || 0;

  if (tiers.length >= 5) {
    return {
      driver: 'rarity', stamp: 'crown', foil: 'gold', palette: 'bullion',
      kicker: 'Complete Rodarmor set',
      frontTag: 'ALL 5 RARE TIERS',
      backTitle: 'FULL RARITY PANTHEON',
      name: 'Rodarmor Sovereign',
      detail: 'Uncommon, Rare, Epic, Legendary, and Mythic—your wallet holds the complete rarity spectrum.'
    };
  }
  if (tier === 5) {
    return {
      driver: 'rarity', stamp: 'genesis', foil: 'gold', palette: 'bullion',
      kicker: 'Mythic collector tier',
      frontTag: 'MYTHIC SAT · TIER 5',
      backTitle: 'SAT #0 RELIC',
      name: 'Mythic Keeper',
      detail: 'You hold a Mythic sat—the single rarest tier in Ordinals theory.'
    };
  }
  if (tier === 4) {
    return {
      driver: 'rarity', stamp: 'crown', foil: 'emerald', palette: 'emerald',
      kicker: 'Legendary collector tier',
      frontTag: 'LEGENDARY SAT · TIER 4',
      backTitle: 'CONJUNCTION SAT',
      name: 'Cycle Legend',
      detail: 'Your wallet holds a Legendary sat born when a halving and difficulty adjustment aligned.'
    };
  }
  if (tier === 3) {
    return {
      driver: 'rarity', stamp: 'flame', foil: 'crimson', palette: 'mempool',
      kicker: 'Epic collector tier',
      frontTag: 'EPIC SAT · TIER 3',
      backTitle: 'HALVING EPOCH SAT',
      name: 'Halving Relic',
      detail: 'You hold an Epic sat—the very first satoshi minted inside a Bitcoin halving epoch.'
    };
  }
  if (tier === 2) {
    return {
      driver: 'rarity', stamp: 'hunter', foil: 'cobalt', palette: 'taproot',
      kicker: 'Rare collector tier',
      frontTag: 'RARE SAT · TIER 2',
      backTitle: 'ADJUSTMENT SAT',
      name: 'Difficulty Hunter',
      detail: 'Your collection holds a Rare sat minted at the opening of a 2,016-block difficulty period.'
    };
  }
  if (lowestNum != null && lowestNum < 1000) {
    return {
      driver: 'grail', stamp: 'hash', foil: 'gold', palette: 'bullion',
      kicker: 'Sub-1k provenance',
      frontTag: `INSCRIPTION #${fmt(lowestNum)}`,
      backTitle: 'FIRST 1,000 ARTIFACTS',
      name: 'Genesis Inscriber',
      detail: `Your vault holds inscription #${fmt(lowestNum)}—from the earliest thousand ever etched on Bitcoin.`
    };
  }
  if (cursed > 0) {
    return {
      driver: 'cursed', stamp: 'cursed', foil: 'violet', palette: 'violet',
      kicker: 'Pre-Jubilee anomaly',
      frontTag: `${fmt(cursed)} CURSED HELD`,
      backTitle: 'NEGATIVE NUMBER VAULT',
      name: 'Cursed Collector',
      detail: `You hold ${fmt(cursed)} cursed inscription${cursed === 1 ? '' : 's'}—negative-numbered relics from before Jubilee.`
    };
  }
  if (lowestNum != null && lowestNum < 10000) {
    return {
      driver: 'grail', stamp: 'hash', foil: 'emerald', palette: 'emerald',
      kicker: 'Sub-10k provenance',
      frontTag: `INSCRIPTION #${fmt(lowestNum)}`,
      backTitle: 'EARLY PROTOCOL VAULT',
      name: 'Sub-10k OG',
      detail: `Holding inscription #${fmt(lowestNum)} puts your wallet in Ordinals’ original ten-thousand club.`
    };
  }
  if (tier === 1) {
    return {
      driver: 'rarity', stamp: 'hunter', foil: 'silver', palette: 'bitcoin',
      kicker: 'Uncommon collector tier',
      frontTag: 'UNCOMMON SAT · TIER 1',
      backTitle: 'BLOCK OPENER',
      name: 'Rare-Sat Hunter',
      detail: 'Your collection holds an Uncommon sat—the very first satoshi mined in its block.'
    };
  }
  if (topExotic) {
    return {
      driver: 'exotic', stamp: 'crown', foil: 'emerald', palette: 'emerald',
      kicker: 'Exotic satribute found',
      frontTag: `${topExotic.toUpperCase()} SAT`,
      backTitle: 'HISTORIC SATOSHI',
      name: 'Exotic Sat Hunter',
      detail: `Your wallet carries ${topExotic} provenance—historic satoshis tracked across Bitcoin’s ledger.`
    };
  }
  if (lowestNum != null && lowestNum < 100000) {
    return {
      driver: 'grail', stamp: 'hash', foil: 'cobalt', palette: 'taproot',
      kicker: 'Sub-100k provenance',
      frontTag: `INSCRIPTION #${fmt(lowestNum)}`,
      backTitle: 'EARLY INSCRIPTION ERA',
      name: 'Sub-100k Pioneer',
      detail: `Inscription #${fmt(lowestNum)} anchors your vault inside Bitcoin’s first hundred thousand artifacts.`
    };
  }
  if (total >= 500) {
    return {
      driver: 'vault', stamp: 'crown', foil: 'cobalt', palette: 'taproot',
      kicker: '500+ inscriptions held',
      frontTag: '500+ INSCRIPTIONS',
      backTitle: 'MUSEUM-SCALE VAULT',
      name: 'Ordinals Leviathan',
      detail: `Over five hundred inscriptions locked in one address (${fmt(total)} held today).`
    };
  }
  if (txs >= 500) {
    return {
      driver: 'activity', stamp: 'bolt', foil: 'crimson', palette: 'mempool',
      kicker: '500+ confirmed moves',
      frontTag: '500+ MOVES · 2026',
      backTitle: 'NON-STOP BLOCKSPACE',
      name: 'Blockspace Apex',
      detail: `At least five hundred confirmed Bitcoin transactions in 2026 (${fmt(txs)} logged).`
    };
  }
  if (total >= 250) {
    return {
      driver: 'vault', stamp: 'vault', foil: 'cobalt', palette: 'taproot',
      kicker: '250+ inscriptions held',
      frontTag: '250+ INSCRIPTIONS',
      backTitle: 'HIGH-CONVICTION VAULT',
      name: 'Vault Sovereign',
      detail: `More than two hundred fifty inscriptions preserved in your wallet (${fmt(total)} held).`
    };
  }
  if (txs >= 250) {
    return {
      driver: 'activity', stamp: 'bolt', foil: 'obsidian', palette: 'genesis',
      kicker: '250+ confirmed moves',
      frontTag: '250+ MOVES · 2026',
      backTitle: 'HEAVY ON-CHAIN PACE',
      name: 'Mempool Titan',
      detail: `You cleared at least two hundred fifty confirmed transactions across 2026 (${fmt(txs)} moves).`
    };
  }
  if (topCol && topCol[1] >= 10) {
    return {
      driver: 'vault', stamp: 'vault', foil: 'cobalt', palette: 'taproot',
      kicker: 'High-conviction collector',
      frontTag: `${fmt(topCol[1])}× ${topCol[0].toUpperCase().slice(0, 14)}`,
      backTitle: 'COLLECTION MAXIMALIST',
      name: 'Collection Maximalist',
      detail: `${fmt(topCol[1])} ${topCol[0]} inscriptions stacked deep inside one wallet.`
    };
  }
  if (total >= 100) {
    return {
      driver: 'vault', stamp: 'vault', foil: 'obsidian', palette: 'genesis',
      kicker: '100+ inscriptions held',
      frontTag: '100+ INSCRIPTIONS',
      backTitle: 'CENTURY GALLERY',
      name: 'Grand Curator',
      detail: `A triple-digit Bitcoin art archive—${fmt(total)} inscriptions held on-chain.`
    };
  }
  if (txs >= 100) {
    return {
      driver: 'activity', stamp: 'bolt', foil: 'orange', palette: 'bitcoin',
      kicker: '100+ confirmed moves',
      frontTag: '100+ MOVES · 2026',
      backTitle: 'TRIPLE-DIGIT ACTIVITY',
      name: 'Chain Vanguard',
      detail: `You pushed over a hundred confirmed transactions through Bitcoin mainnet in 2026 (${fmt(txs)} moves).`
    };
  }
  if (recursive >= 5 && recursive * 2 >= total) {
    return {
      driver: 'vault', stamp: 'hash', foil: 'cobalt', palette: 'taproot',
      kicker: 'On-chain generative art',
      frontTag: `${fmt(recursive)} RECURSIVE HELD`,
      backTitle: 'PURE ON-CHAIN CODE',
      name: 'Recursive Connoisseur',
      detail: `${fmt(recursive)} of your inscriptions are recursive HTML or generative pieces rendered straight from Bitcoin.`
    };
  }
  if (fees >= 5000000 || peakRate >= 150) {
    return {
      driver: 'activity', stamp: 'flame', foil: 'crimson', palette: 'mempool',
      kicker: 'Priority fee bidder',
      frontTag: 'HIGH-FEE BIDDER',
      backTitle: 'NEXT-BLOCK OR BUST',
      name: 'Mempool Burner',
      detail: `You paid ${fmt(fees)} sats in network fees—never waiting for a quiet mempool.`
    };
  }
  if (total >= 50) {
    return {
      driver: 'vault', stamp: 'vault', foil: 'bronze', palette: 'bullion',
      kicker: '50+ inscriptions held',
      frontTag: '50+ INSCRIPTIONS',
      backTitle: 'CURATED COLLECTION',
      name: 'Inscription Patron',
      detail: `Fifty or more permanent Bitcoin artifacts collected in one vault (${fmt(total)} held).`
    };
  }
  if (txs >= 50) {
    return {
      driver: 'activity', stamp: 'active', foil: 'orange', palette: 'bitcoin',
      kicker: '50+ confirmed moves',
      frontTag: '50+ MOVES · 2026',
      backTitle: 'STEADY MAINNET PRESENCE',
      name: 'Blockspace Regular',
      detail: `Your address appeared in at least fifty confirmed transactions this year (${fmt(txs)} moves).`
    };
  }
  if (total >= 20) {
    return {
      driver: 'vault', stamp: 'keeper', foil: 'bronze', palette: 'bullion',
      kicker: '20+ inscriptions held',
      frontTag: '20+ INSCRIPTIONS',
      backTitle: 'PERMANENT ARCHIVE',
      name: 'Chain Archivist',
      detail: `You’ve built a lasting collection of at least twenty inscriptions (${fmt(total)} held).`
    };
  }
  if (total >= 1 && txs === 0) {
    return {
      driver: 'vault', stamp: 'keeper', foil: 'obsidian', palette: 'genesis',
      kicker: 'Diamond-hand vault',
      frontTag: 'QUIET VAULT · 2026',
      backTitle: 'ZERO MOVES, STILL HOLDING',
      name: 'Relic Keeper',
      detail: `A silent year on-chain, with ${fmt(total)} inscription${total === 1 ? '' : 's'} untouched in cold storage.`
    };
  }
  if (txs >= 1) {
    return {
      driver: 'activity', stamp: 'active', foil: 'bronze', palette: 'genesis',
      kicker: '1–49 confirmed moves',
      frontTag: `${txs} MOVE${txs === 1 ? '' : 'S'} · 2026`,
      backTitle: 'ON-CHAIN FOOTPRINT',
      name: 'Block Explorer',
      detail: 'You left your mark on Bitcoin mainnet this year, one confirmed block at a time.'
    };
  }
  return {
    driver: 'other', stamp: 'eye', foil: 'slate', palette: 'silver',
    kicker: 'Zero activity in 2026',
    frontTag: 'ZERO MOVES · 2026',
    backTitle: 'SILENT ADDRESS',
    name: 'Chain Observer',
    detail: 'No confirmed transactions or inscriptions found on this address in 2026.'
  };
}

function recapBadges(stats) {
  const badges = [];
  const holding = stats.holdings;
  const total = holding?.total || 0;
  const txs = stats.transactions || 0;
  const tier = holding?.rarest?.tier || 0;
  const tiers = holding?.rarityTiers || [];
  const lowestNum = holding?.lowest?.number ?? null;
  const satributes = holding?.satributes || [];

  if (holding?.cursed > 0) badges.push('CURSED VAULT');
  if (lowestNum != null && lowestNum < 1000) badges.push('SUB-1K OG');
  else if (lowestNum != null && lowestNum < 10000) badges.push('SUB-10K OG');
  else if (lowestNum != null && lowestNum < 100000) badges.push('SUB-100K OG');

  if (tiers.length >= 5) badges.push('FULL RARITY SET');
  else if (tier >= 1) badges.push(`${rarityNames[tier].toUpperCase()} SAT`);
  else if (satributes.length) badges.push(`${satributes[0].toUpperCase()} SAT`);

  if (satributes.length && !badges.some(b => b.includes(satributes[0].toUpperCase()))) {
    badges.push(satributes[0].toUpperCase());
  }
  if (holding?.oldest && holding.oldest.height < 210000) badges.push('EPOCH 1 SAT');
  if (total >= 500) badges.push('500+ INSCRIPTIONS');
  else if (total >= 250) badges.push('250+ INSCRIPTIONS');
  else if (total >= 100) badges.push('100+ INSCRIPTIONS');
  else if (total >= 50) badges.push('50+ INSCRIPTIONS');
  if (txs >= 500) badges.push('500+ MOVES');
  else if (txs >= 250) badges.push('250+ MOVES');
  else if (txs >= 100) badges.push('100+ MOVES');
  if ((stats.peakFee?.rate || 0) >= 100) badges.push(`${Math.round(stats.peakFee.rate)} SAT/VB PEAK`);
  if (total > 0 && txs === 0) badges.push('DIAMOND VAULT');
  return [...new Set(badges)].slice(0, 3);
}

/* ── Multi-Card Trading Pack Builder (#5 -> #1) ── */
export function buildPackCards(stats) {
  const type = identity(stats);

  if (stats.satoshi) {
    const tributeStr = stats.tributes ? fmt(stats.tributes) : 'Thousands';
    return [{
      index: 0, rank: 3, total: 3,
      slotLabel: '#3 · Genesis Block',
      heading: 'Block #0',
      kicker: '#3 · Genesis origin',
      tag: 'GENESIS · 2009',
      foil: 'obsidian', palette: 'genesis', stamp: 'hash',
      frontTitle: 'Block #0',
      frontSub: 'Jan 3, 2009 · 18:15 UTC',
      backTitle: 'FIRST BLOCK MINED',
      stats: [
        ['Block height', '#0'],
        ['Date', 'Jan 3, 2009'],
        ['Reward', '50 BTC'],
        ['Spent', '0 sats']
      ],
      detail: 'The opening block of Bitcoin mainnet. Its 50 BTC subsidy can never be moved.',
      poster: {
        title: 'Block #0', unit: 'January 3, 2009',
        line: 'The opening block of Bitcoin mainnet. 50 BTC minted, zero spent.',
        stamp: 'hash',
        metrics: [['Block height', '#0'], ['Reward', '50 BTC'], ['Sats spent', '0 sats'], ['Tributes', tributeStr]]
      }
    }, {
      index: 1, rank: 2, total: 3,
      slotLabel: '#2 · Mythic Sat',
      heading: 'Sat #0',
      kicker: '#2 · One of one',
      tag: 'MYTHIC · TIER 5',
      foil: 'bronze', palette: 'bullion', stamp: 'crown',
      frontTitle: 'Mythic Sat',
      frontSub: 'Sat #0 · Block 0',
      backTitle: 'THE ONLY MYTHIC',
      stats: [
        ['Rarity', 'Mythic'],
        ['Sat number', '#0'],
        ['Satributes', 'Nakamoto'],
        ['Tributes', tributeStr]
      ],
      detail: 'The very first satoshi ever mined—the single rarest tier in Ordinal theory.',
      poster: {
        title: 'Mythic', unit: 'Sat #0 · Block 0',
        line: rarityNotes[5],
        stamp: 'crown',
        badges: ['NAKAMOTO', 'VINTAGE']
      }
    }, {
      index: 2, rank: 1, total: 3, grand: true,
      slotLabel: '#1 · Grand Pull',
      heading: type.name,
      kicker: '#1 · Secret grand pull',
      tag: type.frontTag,
      foil: type.foil, palette: type.palette, stamp: type.stamp,
      frontTitle: type.name,
      frontSub: '1 of 1 · Genesis Card',
      backTitle: type.backTitle,
      stats: [
        ['Origin', 'Block 0'],
        ['Sats spent', '0 sats'],
        ['Rarest sat', 'Mythic (#0)'],
        ['Tributes', tributeStr]
      ],
      detail: type.detail,
      poster: {
        title: type.name, unit: 'Genesis Block · #0',
        line: type.detail,
        stamp: 'genesis',
        badges: ['BLOCK 0', 'MYTHIC SAT #0']
      }
    }];
  }

  if (stats.rutherford) {
    return [{
      index: 0, rank: 4, total: 4,
      slotLabel: 'Artist Vault',
      heading: '1,000 CENTS',
      kicker: '10% of the collection',
      tag: '1,000 CENTS',
      foil: 'bronze', palette: 'bullion', stamp: 'vault',
      art: stats.holdings?.previews?.[0] || null,
      frontTitle: '1,000 CENTS',
      frontSub: '10% of total supply',
      backTitle: 'ARTIST VAULT',
      stats: [
        ['CENTS held', '1,000'],
        ['Total supply', '10,000'],
        ['Inscriptions', '1,001'],
        ['Wallet share', '10.00%']
      ],
      detail: 'One thousand of the 10,000 photographed copper pennies remain preserved in Rutherford Chang’s artist wallet.',
      subhint: 'Tap to flip · Swipe for next',
      poster: {
        title: '1,000 CENTS',
        unit: '10% of supply · Artist vault',
        line: 'One thousand photographed pre-1982 copper pennies preserved in Rutherford Chang’s wallet.',
        stamp: 'vault',
        art: stats.holdings?.previews?.[0] || null,
        metrics: [['CENTS held', '1,000'], ['Total supply', '10,000'], ['Inscriptions', '1,001'], ['Wallet share', '10.00%']]
      }
    }, {
      index: 1, rank: 3, total: 4,
      slotLabel: 'Copper Cube',
      heading: 'Block #839,969',
      kicker: 'The smelted monument',
      tag: '31 KG COPPER',
      foil: 'obsidian', palette: 'genesis', stamp: 'hash',
      frontTitle: 'Block #839,969',
      frontSub: 'Apr 19, 2024 · 31 kg Cube',
      backTitle: 'CENTS BLOCK 839969',
      stats: [
        ['Block', '#839,969'],
        ['Date', 'Apr 19, 2024'],
        ['Weight', '31 kg cube'],
        ['Scan', '4 MB 3D']
      ],
      detail: 'All 10,000 physical pennies were melted into a 31-kilogram copper cube and 3D-scanned into Bitcoin Block #839,969.',
      subhint: 'Tap to flip · Swipe for next',
      poster: {
        title: 'Block #839,969',
        unit: 'CENTS Block Copper · 31 kg',
        line: '10,000 photographed pennies melted into a solid copper cube and inscribed on Bitcoin.',
        stamp: 'hash',
        badges: ['BLOCK 839,969', '31 KG COPPER', '4 MB 3D']
      }
    }, {
      index: 2, rank: 2, total: 4,
      slotLabel: 'The Archive',
      heading: '1959 – 1982',
      kicker: '95% copper pennies',
      tag: 'PRE-1982 COPPER',
      foil: 'cobalt', palette: 'taproot', stamp: 'keeper',
      frontTitle: '1959 – 1982',
      frontSub: '95% Copper Lincoln Cents',
      backTitle: 'THE COPPER ARCHIVE',
      stats: [
        ['Mint era', '1959 – 1982'],
        ['Alloy', '95% Copper'],
        ['Cataloged', '10,000 coins'],
        ['Medium', 'Bitcoin']
      ],
      detail: 'Before 1982, U.S. pennies were 95% copper. Chang archived 10,000 circulated coins—each marked by decades of human touch.',
      subhint: 'Tap to flip · Swipe for next',
      poster: {
        title: '1959 – 1982',
        unit: 'Pre-1982 Copper Archive',
        line: 'Before 1982, U.S. pennies were 95% copper. Chang archived 10,000 circulated coins permanently on Bitcoin.',
        stamp: 'keeper',
        metrics: [
          ['Mint era', '1959 – 1982'],
          ['Alloy', '95% Copper'],
          ['Cataloged', '10,000 coins'],
          ['Medium', 'Bitcoin']
        ]
      }
    }, {
      index: 3, rank: 1, total: 4, grand: true,
      slotLabel: 'Artist Tribute',
      heading: 'Rutherford Chang',
      kicker: 'Conceptual artist · 1979–2025',
      tag: '1979 – 2025',
      foil: 'gold', palette: 'bullion', stamp: 'crown',
      frontTitle: 'Rutherford Chang',
      frontSub: 'CENTS · Bitcoin Mainnet',
      backTitle: 'CENTS CREATOR',
      stats: [
        ['Born', 'Dec 27, 1979'],
        ['Passed', 'Jan 24, 2025'],
        ['CENTS held', '1,000'],
        ['Monument', 'Block #839,969']
      ],
      detail: type.detail,
      subhint: 'Artist tribute · Tap to flip · Share below',
      poster: {
        title: 'Rutherford Chang',
        unit: 'Conceptual artist · 1979–2025',
        line: type.detail,
        stamp: 'crown',
        badges: ['1979 – 2025', '1,000 CENTS', 'BLOCK 839,969']
      }
    }];
  }

  const partial = !stats.complete;
  const holding = stats.holdings;
  const txs = stats.transactions || 0;
  const peak = txs ? stats.months.indexOf(Math.max(...stats.months)) : -1;
  const firstLabel = stats.first ? shortDate.format(new Date(stats.first * 1000)) : '—';
  const pf = stats.peakFee;
  const heat = pf ? heatTier(pf.rate) : null;
  const rateLabel = pf ? (pf.rate < 10 && !Number.isInteger(pf.rate) ? pf.rate.toFixed(1) : fmt(Math.round(pf.rate))) : null;
  const peakDate = pf ? shortDate.format(new Date(pf.time * 1000)) : '—';

  const cards = [];

  // Card #5 (or #3 for BTC-only): On-Chain Pace
  const paceFoil = txs >= 250 ? 'obsidian' : txs >= 50 ? 'orange' : txs >= 1 ? 'bronze' : 'slate';
  const pacePalette = txs >= 250 ? 'genesis' : txs >= 50 ? 'bitcoin' : txs >= 1 ? 'bullion' : 'silver';
  const paceTitle = `${metric(txs, partial)} Move${txs === 1 && !partial ? '' : 's'}`;
  const paceLine = peak >= 0
    ? `${months[peak]} was your busiest month on Bitcoin mainnet.`
    : 'Quiet year on Bitcoin mainnet with zero confirmed moves.';
  cards.push({
    slotLabel: 'On-Chain Pace',
    heading: paceTitle,
    kicker: 'On-chain pace',
    tag: '2026 ACTIVITY',
    foil: paceFoil, palette: pacePalette, stamp: txs >= 100 ? 'bolt' : 'active',
    frontTitle: paceTitle,
    frontSub: peak >= 0 ? `Peak: ${months[peak]}` : 'Zero moves in 2026',
    backTitle: '2026 ACTIVITY LOG',
    stats: [
      ['2026 moves', metric(txs, partial)],
      ['Peak month', peak >= 0 ? months[peak].slice(0, 3) : '—'],
      ['First move', firstLabel],
      ['Spends', fmt(stats.spends || 0)]
    ],
    detail: paceLine,
    poster: {
      title: metric(txs, partial),
      unit: 'Confirmed moves',
      line: paceLine,
      stamp: txs >= 100 ? 'bolt' : 'active',
      metrics: [
        ['2026 moves', metric(txs, partial)],
        ['Peak month', peak >= 0 ? months[peak] : '—'],
        ['First move', firstLabel],
        ['Outgoing', fmt(stats.spends || 0)]
      ]
    }
  });

  // Card #4 (or #2 for BTC-only): Mempool Heat
  const feeFoil = pf && pf.rate >= 60 ? 'crimson' : pf && pf.rate >= 20 ? 'orange' : 'bronze';
  const feePalette = pf && pf.rate >= 60 ? 'mempool' : pf && pf.rate >= 20 ? 'bitcoin' : 'bullion';
  const feeTitle = pf ? `${rateLabel} sat/vB` : compactSats(stats.fees);
  const feeSub = heat ? `${heat.label} bidder` : 'Network fees paid';
  cards.push({
    slotLabel: 'Mempool Heat',
    heading: heat ? `${heat.label} Bidder` : 'Fee Profile',
    kicker: 'Mempool & blockspace',
    tag: heat ? `${heat.label.toUpperCase()} HEAT` : 'NETWORK FEES',
    foil: feeFoil, palette: feePalette, stamp: 'flame',
    frontTitle: feeTitle,
    frontSub: feeSub,
    backTitle: 'BLOCKSPACE BIDDING',
    stats: [
      ['Total fees', compactSats(stats.fees)],
      ['Peak rate', pf ? `${rateLabel} sat/vB` : '—'],
      ['Heat tier', heat ? heat.label : 'Chill'],
      ['Peak day', peakDate]
    ],
    detail: heat ? heat.note : 'Total network fees paid on transactions spending from this address.',
    poster: {
      title: feeTitle,
      unit: pf ? `${heat.label} peak fee rate` : 'Sats in network fees',
      line: heat ? `${heat.note} (${compactSats(stats.fees)} total)` : 'Total fees paid on Bitcoin mainnet in 2026.',
      stamp: 'flame',
      metrics: [
        ['Total fees', compactSats(stats.fees)],
        ['Peak rate', pf ? `${rateLabel} sat/vB` : '—'],
        ['Heat tier', heat ? heat.label : 'Chill'],
        ['Peak day', peakDate]
      ]
    }
  });

  if (holding) {
    // Card #3: Vault Crown (personalized to top collection + milestone count)
    const topCol = holding.top;
    const topColKey = topCol?.[0]?.toLowerCase() || null;
    const crownArt = topColKey
      ? (holding.previews?.find(p => p.collectionName?.toLowerCase() === topColKey)
        || holding.previewBackups?.find(p => p.collectionName?.toLowerCase() === topColKey)
        || null)
      : (holding.previews?.[0] || null);
    const vaultTitle = topCol ? topCol[0] : `${metric(holding.total, holding.partialHoldings)} Inscriptions`;
    const vaultSub = topCol
      ? `${fmt(topCol[1])} held${crownArt?.number != null ? ` · ${fmtInscription(crownArt.number)}` : ''}`
      : 'Permanent Bitcoin artifacts';
    const act = holding.activity2026;
    const ord2026 = act ? fmt((act.inscribed || 0) + (act.received || 0) + (act.sent || 0)) : '—';
    const col2 = holding.collections?.[1];
    const vaultPersona = personalizeVaultCard(topCol, holding.total, holding.partialHoldings);

    cards.push({
      slotLabel: 'Vault Crown',
      heading: topCol ? topCol[0] : 'Your Vault',
      kicker: vaultPersona.kicker,
      tag: vaultPersona.tag,
      foil: vaultPersona.foil, palette: vaultPersona.palette, stamp: 'vault',
      art: crownArt,
      frontTitle: vaultTitle,
      frontSub: vaultSub,
      backTitle: topCol ? `${topCol[0].toUpperCase()} VAULT` : 'ORDINALS VAULT',
      stats: [
        ['Total held', metric(holding.total, holding.partialHoldings)],
        [topCol ? `#1 · ${fmt(topCol[1])} held` : '#1 Collection', topCol ? topCol[0] : '—'],
        [col2 ? `#2 · ${fmt(col2[1])} held` : '#2 Collection', col2 ? col2[0] : '—'],
        ['2026 activity', ord2026]
      ],
      detail: vaultPersona.detail,
      poster: {
        title: vaultTitle,
        unit: topCol ? `${collectionMilestone(topCol[1])} held in your vault` : 'Ordinals vault',
        line: vaultPersona.detail,
        stamp: 'vault',
        art: crownArt,
        metrics: holding.collections.slice(0, 4)
      }
    });

    // Card #2: Complementary Provenance / Era Relic (never duplicates Card #1's theme, foil, or stamp)
    const grail = grailTier(holding);
    const sat = holding.rarest;
    const topExotic = (holding.satributes || []).find(tag => exoticPriority.has(tag)) || null;
    const rarestLabel = sat?.tier >= 1 ? sat.name : (topExotic || sat?.name || 'Common');
    const oldest = holding.oldest || null;
    const era = oldest ? satEra(oldest.height) : null;
    const oldestYear = era ? String(era.year) : '—';

    let provSlot = 'Provenance';
    let provKicker = 'Inscription provenance';
    let provFoil = 'bronze';
    let provStamp = 'hash';
    let provTag = 'PROVENANCE';
    let provTitle = grail ? fmtInscription(grail.item.number) : `${oldestYear} Sat`;
    let provSub = grail ? (grail.item.collectionName || grail.meta.label) : 'Sat archaeology';
    let provBackTitle = 'PROVENANCE & SATS';
    let provStats = [
      ['Lowest #', grail ? fmtInscription(grail.item.number) : '—'],
      ['Oldest sat', oldestYear],
      ['Rarest sat', rarestLabel],
      ['Cursed', fmt(holding.cursed || 0)]
    ];
    let provDetail = grail ? grail.meta.note : 'Historic provenance etched onto Bitcoin.';

    const canUseCursed = holding.cursed > 0 && type.driver !== 'cursed';
    const canUseRarity = Boolean(sat && sat.tier >= 1 && type.driver !== 'rarity');
    const canUseEarlyGrail = Boolean(grail && grail.index <= 4 && type.driver !== 'grail' && (grail.item.number >= 0 || type.driver !== 'cursed'));
    const canUseExotic = Boolean(topExotic && type.driver !== 'exotic');
    const canUseEra = Boolean(oldest && era);

    if (canUseCursed) {
      provSlot = 'Cursed Relic';
      provKicker = 'Pre-Jubilee anomaly';
      provFoil = 'violet';
      provStamp = 'cursed';
      provTag = 'PRE-JUBILEE RELIC';
      provTitle = `${fmt(holding.cursed)} Cursed`;
      provSub = holding.lowestCursed ? fmtInscription(holding.lowestCursed.number) : 'Negative-numbered';
      provBackTitle = 'CURSED PROVENANCE';
      provDetail = `You hold ${fmt(holding.cursed)} cursed inscription${holding.cursed === 1 ? '' : 's'} etched before Jubilee.`;
    } else if (canUseRarity) {
      const rm = rarityMeta[sat.tier] || rarityMeta[1];
      provSlot = 'Rare Sat';
      provKicker = 'Rodarmor rarity';
      provFoil = sat.tier === 5 ? 'gold' : sat.tier === 4 ? 'emerald' : sat.tier === 3 ? 'crimson' : sat.tier === 2 ? 'cobalt' : 'orange';
      provStamp = rm.stamp;
      provTag = `TIER ${sat.tier} RARE SAT`;
      provTitle = `${sat.name} Sat`;
      provSub = sat.height != null ? `Block ${fmt(sat.height)}` : 'Rodarmor rarity';
      provBackTitle = 'RARE SAT RELIC';
      provDetail = rarityNotes[sat.tier];
    } else if (canUseEarlyGrail) {
      provSlot = 'OG Provenance';
      provKicker = 'Inscription provenance';
      provFoil = grail.index === 1 ? 'gold' : grail.index === 2 ? 'emerald' : grail.index === 3 ? 'cobalt' : grail.index === 4 ? 'orange' : 'bronze';
      provStamp = grail.meta.stamp;
      provTag = grail.meta.tag;
      provTitle = fmtInscription(grail.item.number);
      provSub = grail.item.collectionName || grail.meta.label;
      provBackTitle = 'EARLY PROVENANCE';
      const colSuffix = grail.item.collectionName ? ` (${grail.item.collectionName})` : '';
      if (grail.item.number < 1000) {
        provDetail = `Sub-1k OG — ${fmtInscription(grail.item.number)}${colSuffix} was etched among the first 1,000 artifacts on Bitcoin.`;
      } else if (grail.item.number < 10000) {
        provDetail = `Sub-10k club — ${fmtInscription(grail.item.number)}${colSuffix} puts your vault in Ordinals’ original 10,000.`;
      } else if (grail.item.number < 100000) {
        provDetail = `Sub-100k pioneer — ${fmtInscription(grail.item.number)}${colSuffix} is part of Bitcoin’s first 100,000 inscriptions.`;
      } else {
        provDetail = grail.meta.note;
      }
      provStats = [
        ['Lowest #', fmtInscription(grail.item.number)],
        ['Era', grail.meta.label],
        ['Oldest sat', oldestYear],
        ['Cursed', fmt(holding.cursed || 0)]
      ];
    } else if (canUseExotic) {
      provSlot = 'Historic Sat';
      provKicker = 'Exotic satribute';
      provFoil = 'bronze';
      provStamp = 'crown';
      provTag = 'EXOTIC SATRIBUTE';
      provTitle = `${topExotic} Sat`;
      provSub = oldestYear !== '—' ? `Mined ${oldestYear}` : 'Historic ledger sat';
      provBackTitle = 'EXOTIC SATRIBUTE';
      provDetail = satributeNotes[topExotic] || 'Historic satoshis tracked across Bitcoin’s ledger.';
    } else if (canUseEra) {
      provSlot = 'Sat Era';
      provKicker = 'Sat archaeology';
      provFoil = 'bronze';
      provStamp = 'keeper';
      provTag = `EPOCH ${era.epoch} · ${era.subsidy} BTC`;
      provTitle = `${era.year} Sat`;
      provSub = `Block ${fmt(oldest.height)} · ${era.ageLabel}`;
      provBackTitle = 'SAT ARCHAEOLOGY';
      provStats = [
        ['Mined year', String(era.year)],
        ['Block', fmt(oldest.height)],
        ['Subsidy', `${era.subsidy} BTC`],
        ['Lowest #', grail ? fmtInscription(grail.item.number) : '—']
      ];
      provDetail = `Your oldest inscribed sat was mined in block ${fmt(oldest.height)} during Epoch ${era.epoch} (${era.subsidy} BTC block reward).`;
    } else if (grail) {
      provSlot = 'Provenance';
      provKicker = 'Inscription provenance';
      provFoil = 'obsidian';
      provStamp = 'hash';
      provTag = grail.meta.tag;
      provTitle = fmtInscription(grail.item.number);
      provSub = grail.item.collectionName || grail.meta.label;
      provBackTitle = 'ON-CHAIN PROVENANCE';
      provDetail = grail.meta.note;
    }

    // Guarantee visual contrast against Card #1 (Grand Pull) and Card #3 (Vault Crown)
    provFoil = pickDistinctFoil(provFoil, type.foil, vaultPersona.foil);
    const provPalette = FOIL_PALETTE[provFoil] || 'genesis';
    provStamp = pickDistinctStamp(provStamp, type.stamp);

    cards.push({
      slotLabel: provSlot,
      heading: provTitle,
      kicker: provKicker,
      tag: provTag,
      foil: provFoil, palette: provPalette, stamp: provStamp,
      frontTitle: provTitle,
      frontSub: provSub,
      backTitle: provBackTitle,
      stats: provStats,
      detail: provDetail,
      poster: {
        title: provTitle,
        unit: provTag,
        line: provDetail,
        stamp: provStamp,
        metrics: provStats
      }
    });
  }

  // Card #1: THE GRAND PULL (Main Collector Archetype)
  const badges = recapBadges(stats);
  const topExotic = (holding?.satributes || []).find(tag => exoticPriority.has(tag)) || null;
  const rarestFinal = holding?.rarest?.tier >= 1 ? holding.rarest.name : (topExotic || holding?.rarest?.name || '—');
  cards.push({
    grand: true,
    slotLabel: 'Grand Pull',
    heading: type.name,
    kicker: type.kicker || 'Your collector type',
    tag: type.frontTag || 'GRAND PULL',
    foil: type.foil, palette: type.palette || 'silver', stamp: type.stamp,
    frontTitle: type.name,
    frontSub: type.kicker || '2026 Collector Card',
    backTitle: type.backTitle || type.name,
    stats: [
      ['Vault', holding ? metric(holding.total, holding.partialHoldings) : '—'],
      ['2026 moves', metric(txs, partial)],
      ['Rarest sat', rarestFinal],
      ['Top badge', badges[0] || 'MAINNET']
    ],
    detail: type.detail,
    poster: {
      title: type.name,
      unit: type.frontTag,
      line: type.detail,
      stamp: type.stamp,
      badges
    }
  });

  // Number cards counting down from #5 (or #3) -> #1
  const totalCards = cards.length;
  return cards.map((card, i) => ({
    ...card,
    index: i,
    rank: totalCards - i,
    total: totalCards
  }));
}

function count(value, partial, decimals = 0) {
  const formatted = decimals > 0 ? Number(value).toFixed(decimals) : metric(Math.round(value), partial);
  const size = formatted.length;
  const length = size > 11 ? 'wide' : size > 6 ? 'long' : 'short';
  return `<h2 class="beat" style="--beat:1" data-length="${length}"><span class="sr-only">${partial ? 'At least ' : ''}${formatted}</span>
    <span class="count" aria-hidden="true" data-value="${value}" data-partial="${partial}" data-decimals="${decimals}">${formatted}</span></h2>`;
}

function chart(stats, peak, emptyNote = null) {
  const high = Math.max(1, ...stats.months);
  const emptyText = emptyNote || 'Select a month to see its count.';
  return `<div class="chart" role="group" aria-label="Transactions by month">${stats.months.map((value, i) => `
    <button type="button" data-month="${i}" aria-label="${months[i]}, ${fmt(value)}" aria-pressed="${i === peak}">
      <span class="track"><i style="--height:${value / high * 100}%;--index:${i}"></i></span>
      <span aria-hidden="true">${months[i][0]}</span>
    </button>`).join('')}</div>
    <p id="chart-reading" class="chart-reading" role="status">${peak < 0 ? emptyText : `${months[peak]} · ${fmt(high)} transactions`}</p>`;
}

function resolveMediaType(item) {
  if (!item?.contentUrl) return null;
  if (item.mediaType === 'video') return 'video';
  if (item.mediaType === 'image') return 'image';
  const mime = String(item.contentType || '').toLowerCase();
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('image/')) return 'image';
  return null;
}

function renderMediaMarkup(item, altText, lazy = true) {
  const kind = resolveMediaType(item);
  if (!kind || !item.contentUrl) return '';
  if (kind === 'video') {
    const fbAttr = item.fallbackUrl ? ` data-fallback="${escape(item.fallbackUrl)}"` : '';
    return `<video src="${escape(item.contentUrl)}"${fbAttr} autoplay loop muted playsinline preload="metadata" aria-label="${escape(altText)}" style="${EMBED_MEDIA_STYLE}"></video>`;
  }
  const fbAttr = item.fallbackUrl ? ` data-fallback="${escape(item.fallbackUrl)}"` : '';
  const checkAttr = item.checkBlank ? ' data-check-blank="true"' : '';
  const loadingAttr = lazy ? ' loading="lazy"' : '';
  return `<img src="${escape(item.contentUrl)}"${fbAttr}${checkAttr} alt="${escape(altText)}"${loadingAttr} decoding="async">`;
}

function vaultStrip(previews, backups = []) {
  if (!previews?.length) return '';
  const backupsAttr = backups?.length ? ` data-backups="${escape(JSON.stringify(backups))}"` : '';
  return `<div class="vault-strip beat" style="--beat:3" aria-label="Featured inscriptions"${backupsAttr}>${previews.slice(0, 4).map((item, i) => {
    const seed = item.seed ?? (Math.abs(item.number || 0) + i * 17 + 7);
    const label = item.number != null ? fmtInscription(item.number) : `#${i + 1}`;
    const colLabel = item.collectionName ? item.collectionName : '1/1 Art';
    const mediaMarkup = renderMediaMarkup(item, `${colLabel} ${label}`, true);
    return `<figure class="vault-tile">
      <canvas width="64" height="64" data-tile="${seed}" aria-hidden="true"></canvas>
      ${mediaMarkup}
      <figcaption><span>${escape(colLabel)}</span><em>${escape(label)}</em></figcaption>
    </figure>`;
  }).join('')}</div>`;
}

function ordActivityLine(act) {
  if (!act) return '';
  const parts = [];
  if (act.inscribed > 0) parts.push(`${fmt(act.inscribed)} inscribed`);
  if (act.received > 0) parts.push(`${fmt(act.received)} received`);
  if (act.sent > 0) parts.push(`${fmt(act.sent)} sent`);
  if (act.burnedAsFee > 0) parts.push(`${fmt(act.burnedAsFee)} spent as fee`);
  if (!parts.length) return 'No inscription transfers in 2026 — diamond-handed vault.';
  return `In 2026: ${parts.join(' · ')}.`;
}

function renderPackCard(card, idx) {
  const colors = stampColors(card.foil);
  const art = card.art;
  const hasRealArt = Boolean(resolveMediaType(art));
  const artSeed = art ? (art.seed ?? (Math.abs(art.number || 0) + 19)) : 19;

  const visualMarkup = hasRealArt
    ? `<span class="pack-art">
        <canvas width="64" height="64" data-tile="${artSeed}" aria-hidden="true"></canvas>
        ${renderMediaMarkup(art, card.frontTitle, false)}
      </span>`
    : `<canvas class="foil-stamp" width="170" height="170" data-stamp="${card.stamp}" data-ink="${colors.ink}" data-bright="${colors.bright}"></canvas>`;

  const statsGrid = (card.stats || []).slice(0, 4).map(([label, val]) => `
    <span><em>${escape(label)}</em><b>${escape(val)}</b></span>
  `).join('');

  return `<div class="deck-card${card.grand ? ' is-grand' : ''}" data-deck-card="${idx}" data-foil="${card.foil}" data-pos="${idx === 0 ? 'active' : `stack-${idx}`}">
    <div class="grand-sparkles" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <button class="foil" data-foil="${card.foil}" type="button" aria-expanded="false" aria-label="Flip card #${card.rank}: ${escape(card.frontTitle)}">
      <span class="foil-core">
        <span class="foil-face front" aria-hidden="true">
          <span class="foil-rail">2026 · WRAPPED</span>
          <span class="foil-top">
            <small class="foil-rank">#${card.rank}</small>
            <small class="foil-tag">${escape(card.tag)}</small>
          </span>
          <span class="foil-mid">${visualMarkup}</span>
          <span class="foil-bot">
            <strong>${escape(card.frontTitle)}</strong>
            <small>${escape(card.frontSub)}</small>
          </span>
        </span>
        <span class="foil-face back" aria-hidden="true">
          <span class="foil-back-head">
            <small>#${card.rank} · ${escape(card.slotLabel.toUpperCase())}</small>
            <strong>${escape(card.backTitle)}</strong>
          </span>
          <span class="foil-stats">${statsGrid}</span>
          <small class="foil-back-note">${escape(card.detail)}</small>
        </span>
      </span>
    </button>
  </div>`;
}

function collectorPackScene(cards, mode = 'default') {
  const first = cards[0];
  const finalCard = cards[cards.length - 1];
  const isSatoshi = mode === 'satoshi' || mode === true;
  const isRutherford = mode === 'rutherford';

  const sealedKicker = isSatoshi
    ? 'Genesis pack · 1 of 1'
    : isRutherford
      ? 'CENTS artist archive'
      : '2026 Collector Pack';
  const sealedTitle = isSatoshi
    ? 'Unseal Block 0'
    : isRutherford
      ? 'Rutherford Chang'
      : 'Your Pull Awaits';
  const editionTag = isSatoshi
    ? 'GENESIS · 1 OF 1'
    : isRutherford
      ? 'CENTS · ARCHIVE'
      : 'EDITION 2026';
  const countLabel = isSatoshi
    ? `${cards.length} GENESIS CARDS`
    : isRutherford
      ? `${cards.length} TRIBUTE CARDS`
      : `${cards.length} FOIL CARDS INSIDE`;

  const dotsMarkup = cards.map((c, i) => `
    <button type="button" class="pack-dot${c.grand ? ' grand' : ''}" data-pack-dot="${i}" aria-label="Card #${c.rank}: ${escape(c.slotLabel)}" aria-current="${i === 0 ? 'true' : 'false'}"></button>
  `).join('');

  return `<article class="scene identity-scene" data-pack-state="sealed">
    <div class="identity-heads">
      <div class="pack-sealed-head">
        <p class="kicker beat">${sealedKicker}</p>
        <h2 class="beat" style="--beat:1">${sealedTitle}</h2>
      </div>
      <div class="pack-open-head">
        <p class="kicker" data-pack-kicker>#${first.rank} · ${escape(first.kicker)}</p>
        <h2 data-pack-title>${escape(first.heading)}</h2>
      </div>
    </div>
    <div class="pack-stage beat" style="--beat:2" data-foil="${finalCard.foil}">
      <div class="pack-flash" aria-hidden="true"></div>
      <div class="pack-deck" data-pack-deck aria-label="Collector trading card stack">
        ${cards.map((c, i) => renderPackCard(c, i)).join('')}
      </div>
      <div class="booster-pack" data-pack role="button" tabindex="0" aria-label="Swipe across the top or tap twice to rip open your ${cards.length}-card collector pack">
        <div class="pack-top" data-pack-tear>
          <span class="pack-tear-label">TEAR HERE</span>
          <span class="pack-tear-arrows" aria-hidden="true"><i>›</i><i>›</i><i>›</i></span>
        </div>
        <div class="pack-body">
          <span class="pack-edition">${editionTag}</span>
          <span class="pack-emblem" aria-hidden="true"><i></i><i></i><i></i></span>
          <strong class="pack-brand">ORDINALS<br>WRAPPED</strong>
          <span class="pack-sub">${countLabel}</span>
        </div>
      </div>
    </div>
    <div class="identity-foot">
      <p class="pack-hint beat" style="--beat:3" data-pack-hint>Swipe across the top to rip — or tap twice</p>
      <div class="pack-open-foot">
        <div class="pack-nav" role="group" aria-label="Browse pack cards">
          <button type="button" class="pack-arrow" data-pack-prev aria-label="Previous card" disabled>‹</button>
          <div class="pack-dots">${dotsMarkup}</div>
          <button type="button" class="pack-arrow" data-pack-next aria-label="Next card">›</button>
        </div>
        <p class="pack-subhint" data-pack-subhint>Tap to flip · Swipe for next</p>
      </div>
    </div>
  </article>`;
}

export function chapters(stats) {
  const type = identity(stats);
  const cards = buildPackCards(stats);

  if (stats.satoshi) {
    const tributeLine = stats.tributes
      ? `${fmt(stats.tributes)} tribute transactions received since 2009. The original 50 BTC remains unspendable.`
      : 'Thousands of tributes received since 2009. The original 50 BTC remains unspendable.';
    const satoshiMetrics = [
      ['Origin', 'Block 0'],
      ['Sats spent', '0 sats'],
      ['Rarest sat', 'Mythic (#0)'],
      ['Tributes', stats.tributes ? fmt(stats.tributes) : 'Still incoming']
    ];
    const satoshiBadges = ['BLOCK 0', 'MYTHIC SAT #0', 'UNSPENT 50 BTC'];
    return [{
      key: 'intro', label: 'Genesis', palette: 'bullion', field: 'ripple', textured: true, duration: 6800,
      markup: `<article class="scene anchored welcome">
        <div class="stamp beat"><canvas width="170" height="170" data-stamp="genesis" data-light data-bright="#f5c542" aria-hidden="true"></canvas></div>
        <p class="kicker beat">Genesis address · Block 0</p>
        <h2><span class="line beat" style="--beat:1">Satoshi’s vault.</span><span class="line beat" style="--beat:2">Still unspent.</span></h2>
        <p class="detail beat" style="--beat:3">You found the address that started it all.</p>
      </article>`,
      poster: { title: 'Satoshi’s vault.', unit: 'Still unspent.', line: 'Genesis address · Block 0 · January 3, 2009.', stamp: 'genesis' }
    }, {
      key: 'first', label: 'Genesis block', palette: 'genesis', field: 'fold', duration: 6400,
      markup: `<article class="scene anchored date-scene">
        <p class="kicker beat">The first block</p>
        <h2 class="beat" style="--beat:1">03<span class="month-name">January</span></h2>
        <p class="ticket-line beat" style="--beat:2">BITCOIN MAINNET · 2009</p>
        <p class="detail beat" style="--beat:3">18:15:05 UTC. Block 0 mined. No wallet before it.</p>
      </article>`,
      poster: { title: 'January 3, 2009', line: 'Block 0 mined at 18:15:05 UTC.' }
    }, {
      key: 'fees', label: 'Unspent', palette: 'mempool', field: 'pulse', textured: true, duration: 7400,
      markup: `<article class="scene number-scene fee-scene">
        <p class="kicker beat">17 years of silence</p>
        ${count(0, false)}
        <span class="unit beat" style="--beat:2">Sats ever spent</span>
        <p class="detail beat" style="--beat:3">${tributeLine}</p>
      </article>`,
      poster: { title: '0', unit: 'Sats ever spent', line: tributeLine }
    }, {
      key: 'rarity', label: 'Mythic sat', palette: 'bullion', field: 'ripple', rarity: 5, duration: 7600,
      markup: `<article class="scene anchored">
        <div class="stamp beat" style="width:120px;margin:0 auto 22px"><canvas width="170" height="170" data-stamp="genesis" data-light data-bright="#f5c542" aria-hidden="true"></canvas></div>
        <p class="kicker beat">The one and only</p>
        <h2 class="beat" style="--beat:1">Mythic</h2>
        <p class="detail beat" style="--beat:2">${rarityNotes[5]}</p>
        <p class="hint">Sat #0 · Mined in block 0</p>
        <div class="satribute-pills beat" style="--beat:3"><span>Nakamoto</span><span>Vintage</span></div>
        <div class="rarity-scale beat" style="--beat:4" aria-label="Ordinal rarity tiers">${rarityNames.map((name, index) => `<span ${index === 5 ? 'aria-current="true"' : ''}>${name}</span>`).join('')}</div>
      </article>`,
      poster: { title: 'Mythic', unit: 'Sat #0 · Block 0', line: rarityNotes[5], stamp: 'genesis', badges: ['NAKAMOTO', 'VINTAGE'] }
    }, {
      key: 'identity', label: 'Genesis pack', palette: 'bullion', field: 'ripple', foil: 'gold', pack: true, cards, duration: 10500,
      markup: collectorPackScene(cards, 'satoshi'),
      poster: { title: type.name, line: type.detail, stamp: 'genesis' }
    }, {
      key: 'recap', label: 'Genesis recap', palette: 'bullion', field: 'fold',
      markup: `<article class="scene recap-scene">
        <p class="kicker beat">Genesis Easter egg</p>
        <h2 class="beat" style="--beat:1">Satoshi Nakamoto</h2>
        <p class="detail beat" style="--beat:2">Block 0 · January 3, 2009 (UTC).</p>
        <dl class="recap-grid beat" style="--beat:3">${satoshiMetrics.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
        <div class="recap-badges beat" style="--beat:4">${satoshiBadges.map(b => `<span>${b}</span>`).join('')}</div>
      </article>`,
      poster: { title: 'Satoshi Nakamoto', line: 'Block 0 · January 3, 2009 (UTC).', metrics: satoshiMetrics, stamp: 'genesis', badges: satoshiBadges }
    }];
  }

  if (stats.rutherford) {
    const holding = stats.holdings;
    const rows = holding.collections.slice(0, 4).map(([label, total]) => `<li><span>${escape(label)}</span><strong>${fmt(total)}</strong></li>`).join('');
    const memorialMetrics = [
      ['CENTS held', '1,000'],
      ['Inscriptions', fmt(holding.total)],
      ['Monument block', '#839,969'],
      ['Copper cube', '31 kg']
    ];
    const memorialBadges = ['1979 – 2025', '1,000 CENTS', 'BLOCK 839,969'];

    return [{
      key: 'intro', label: 'Artist tribute', palette: 'bullion', field: 'ripple', textured: true, duration: 7200,
      markup: `<article class="scene anchored welcome">
        <div class="stamp beat"><canvas width="170" height="170" data-stamp="vault" data-light data-bright="#f5c542" aria-hidden="true"></canvas></div>
        <p class="kicker beat">In loving memory · 1979–2025</p>
        <h2><span class="line beat" style="--beat:1">Rutherford Chang</span><span class="line beat" style="--beat:2">10,000 Cents. Forever.</span></h2>
        <p class="detail beat" style="--beat:3">Conceptual artist · CENTS artist vault preserved on Bitcoin.</p>
      </article>`,
      poster: {
        title: 'Rutherford Chang',
        unit: '1979 – 2025 · CENTS',
        line: 'In loving memory. 10,000 copper pennies photographed, inscribed, and preserved on Bitcoin.',
        stamp: 'vault'
      }
    }, {
      key: 'collection', label: 'Artist vault', palette: 'taproot', field: 'fold', duration: 9200,
      markup: `<article class="scene number-scene vault-scene">
        <p class="kicker beat">Ordinals vault</p>
        ${count(holding.total, false)}
        <span class="unit beat" style="--beat:2">Inscriptions held</span>
        ${vaultStrip(holding.previews, [])}
        <p class="detail beat" style="--beat:4">1,000 CENTS (10% of supply) preserved untouched in Rutherford Chang’s artist wallet.</p>
        ${rows ? `<ol class="rank-list beat" style="--beat:5" aria-label="Top collections">${rows}</ol>` : ''}
      </article>`,
      poster: {
        title: fmt(holding.total),
        unit: 'Inscriptions held',
        line: '1,000 CENTS (10% of supply) preserved in Rutherford Chang’s artist wallet.',
        previews: holding.previews?.slice(0, 4),
        metrics: [
          ['CENTS', '1,000'],
          ['Inscriptions', fmt(holding.total)],
          ['Supply share', '10.00%'],
          ['Monument', 'Block #839,969']
        ]
      }
    }, {
      key: 'first', label: 'Block 839,969', palette: 'bullion', field: 'fold', duration: 7200,
      markup: `<article class="scene anchored date-scene">
        <p class="kicker beat">The copper monument</p>
        <h2 class="beat" style="--beat:1">19<span class="month-name">April</span></h2>
        <p class="ticket-line beat" style="--beat:2">BITCOIN BLOCK #839,969 · 2024</p>
        <p class="detail beat" style="--beat:3">10,000 pre-1982 copper pennies photographed, inscribed on Bitcoin, and smelted into a 31 kg copper cube.</p>
      </article>`,
      poster: {
        title: 'April 19, 2024',
        unit: 'Bitcoin Block #839,969',
        line: '10,000 pre-1982 copper pennies photographed, inscribed, and smelted into a 31 kg copper cube.'
      }
    }, {
      key: 'grail', label: 'CENTS legacy', palette: 'bullion', field: 'ripple', grail: 1, duration: 8200,
      markup: `<article class="scene anchored grail-scene">
        <div class="stamp beat" style="width:110px;margin:0 auto 18px"><canvas width="170" height="170" data-stamp="crown" data-ink="#fcf7eb" data-bright="#f5c542" aria-hidden="true"></canvas></div>
        <p class="kicker beat">CENTS BLOCK 839969</p>
        <h2 class="beat" style="--beat:1" data-length="short">31 kg</h2>
        <p class="detail beat" style="--beat:2">From “We Buy White Albums” to “CENTS,” Rutherford Chang revealed the human history carried by everyday objects—and etched 10,000 pennies permanently onto Bitcoin.</p>
        <p class="hint">4 MB 3D copper cube scan · Auctioned at Christie’s</p>
        <div class="satribute-pills beat" style="--beat:3"><span>10,000 Pennies</span><span>1,000 Held</span><span>Block #839,969</span></div>
      </article>`,
      poster: {
        title: '31 kg Copper',
        unit: 'CENTS Block 839969',
        line: '10,000 copper pennies smelted into a cube and preserved forever as a 4 MB Bitcoin block.',
        stamp: 'crown',
        badges: ['10,000 PENNIES', '1,000 HELD', 'BLOCK 839,969']
      }
    }, {
      key: 'identity', label: 'Tribute pack', palette: 'bullion', field: 'ripple', foil: 'gold', pack: true, cards, duration: 10500,
      markup: collectorPackScene(cards, 'rutherford'),
      poster: { title: 'Rutherford Chang', unit: 'Conceptual artist · 1979–2025', line: type.detail, stamp: 'crown', badges: memorialBadges }
    }, {
      key: 'recap', label: 'Archive recap', palette: 'bullion', field: 'fold',
      markup: `<article class="scene recap-scene">
        <p class="kicker beat">CENTS artist archive</p>
        <h2 class="beat" style="--beat:1">Rutherford Chang</h2>
        <p class="detail beat" style="--beat:2">December 27, 1979 – January 24, 2025. His work circulates forever on Bitcoin.</p>
        <dl class="recap-grid beat" style="--beat:3">${memorialMetrics.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
        <div class="recap-badges beat" style="--beat:4">${memorialBadges.map(b => `<span>${b}</span>`).join('')}</div>
      </article>`,
      poster: {
        title: 'Rutherford Chang',
        unit: '1979 – 2025',
        line: 'December 27, 1979 – January 24, 2025. 1,000 CENTS preserved permanently on Bitcoin.',
        metrics: memorialMetrics,
        stamp: 'crown',
        badges: memorialBadges
      }
    }];
  }

  const partial = !stats.complete;
  const peak = stats.transactions ? stats.months.indexOf(Math.max(...stats.months)) : -1;
  const asOf = `Through ${date.format(stats.through)}, 2026 (UTC)`;
  const badges = recapBadges(stats);
  const holding = stats.holdings;
  const grail = grailTier(holding);
  const topExotic = (holding?.satributes || []).find(tag => exoticPriority.has(tag)) || null;
  const rarestLabel = holding?.rarest?.tier >= 1
    ? holding.rarest.name
    : topExotic || holding?.rarest?.name || null;

  const metrics = holding ? [
    ['Inscriptions held', metric(holding.total, holding.partialHoldings)],
    grail ? ['Lowest inscription', fmtInscription(grail.item.number)] : ['Top collection', holding.top ? holding.top[0] : '—'],
    rarestLabel ? ['Rarest sat', rarestLabel] : ['Busiest month', peak < 0 ? '—' : months[peak]],
    ['2026 moves', metric(stats.transactions, partial)]
  ] : [
    ['Confirmed moves', metric(stats.transactions, partial)],
    ['Network fees', `${metric(stats.fees, partial)} sats`],
    [partial ? 'Peak month found' : 'Busiest month', peak < 0 ? '—' : months[peak]],
    ['Inscriptions held', 'Unavailable']
  ];

  const result = [{
    key: 'intro', label: 'Start', palette: 'genesis', field: 'ripple', textured: true, duration: 6400,
    markup: `<article class="scene anchored welcome">
        <div class="stamp beat"><canvas width="170" height="170" data-stamp="hunter" data-light aria-hidden="true"></canvas></div>
        <p class="kicker beat">Ordinals Wrapped · 2026</p>
        <h2><span class="line beat" style="--beat:1">One address.</span><span class="line beat" style="--beat:2">One year.</span></h2>
        <p class="detail beat" style="--beat:3">${asOf}</p>
      </article>`,
    poster: { title: 'One address. One year.', line: asOf }
  }];

  if (stats.first) {
    const first = new Date(stats.first * 1000);
    const label = partial ? 'First move found' : 'Your first move';
    result.push({
      key: 'first', label: 'First move', palette: 'silver', field: 'fold', duration: 5700,
      markup: `<article class="scene anchored date-scene">
        <p class="kicker beat">${label}</p>
        <h2 class="beat" style="--beat:1">${String(first.getUTCDate()).padStart(2, '0')}<span class="month-name">${months[first.getUTCMonth()]}</span></h2>
        <p class="ticket-line beat" style="--beat:2">BITCOIN MAINNET · 2026</p>
        <p class="detail beat" style="--beat:3">${partial ? 'The earliest transaction in the history we could retrieve.' : 'The day you first showed up on-chain this year.'}</p>
      </article>`,
      poster: { title: date.format(first), line: label }
    });
  }

  result.push({
    key: 'moves', label: 'Transactions', palette: 'bitcoin', field: 'fold', duration: 9500,
    markup: `<article class="scene number-scene">
      <p class="kicker beat">On-chain activity</p>
      ${count(stats.transactions, partial)}
      <span class="unit beat" style="--beat:2">Confirmed move${stats.transactions === 1 && !partial ? '' : 's'}</span>
      ${chart(stats, peak)}
      ${partial ? '<p class="hint">Results cover the most recent 1,000 confirmed transactions.</p>' : ''}
    </article>`,
    poster: {
      title: metric(stats.transactions, partial), unit: 'Confirmed moves',
      line: peak < 0 ? asOf : `${months[peak]} was ${partial ? 'the busiest month found' : 'your busiest month'}.`,
      bars: stats.months
    }
  });

  const pf = stats.peakFee;
  const heat = pf ? heatTier(pf.rate) : null;
  const rateLabel = pf ? (pf.rate < 10 && !Number.isInteger(pf.rate) ? pf.rate.toFixed(1) : fmt(Math.round(pf.rate))) : null;
  const peakDate = pf ? date.format(new Date(pf.time * 1000)) : null;
  result.push({
    key: 'fees', label: 'Mempool & fees', palette: 'mempool', field: 'pulse', textured: true, duration: 7600,
    markup: `<article class="scene number-scene fee-scene">
      <p class="kicker beat">Mempool & blockspace</p>
      ${count(stats.fees, partial)}
      <span class="unit beat" style="--beat:2">Sats in network fees</span>
      <p class="detail beat" style="--beat:3">${heat ? heat.note : 'Total fees on transactions that spent from this address.'}</p>
      ${pf ? `
        <div class="heat-scale beat" style="--beat:4" aria-label="Peak fee rate heat tier">${heatNames.map((name, i) => `<span data-lit="${i <= heat.index}" ${i === heat.index ? 'aria-current="true"' : ''}>${name}</span>`).join('')}</div>
        <dl class="mini-grid beat" style="--beat:5">
          <div><dt>Peak fee rate</dt><dd>${rateLabel} sat/vB</dd></div>
          <div><dt>Peak day</dt><dd>${peakDate}</dd></div>
        </dl>
      ` : ''}
    </article>`,
    poster: {
      title: metric(stats.fees, partial),
      unit: 'Sats in network fees',
      line: heat ? `Peak ${rateLabel} sat/vB (${heat.label}) on ${peakDate}.` : 'On transactions that spent from this address.',
      metrics: pf ? [
        ['Peak fee rate', `${rateLabel} sat/vB`],
        ['Heat tier', heat.label],
        ['Peak day', peakDate],
        ['Highest tx fee', `${fmt(pf.fee)} sats`]
      ] : undefined
    }
  });

  if (holding) {
    const hasCollections = holding.collections?.length > 0;
    const listItems = (hasCollections ? holding.collections : holding.formats).slice(0, 4);
    const listTitle = hasCollections ? 'Top collections' : 'Inscription formats';
    const actLine = ordActivityLine(holding.activity2026);
    const subline = actLine || (holding.top ? `${holding.top[0]} leads your vault with ${fmt(holding.top[1])}.` : 'Permanent digital artifacts held on this address.');
    const rows = listItems.map(([label, total]) => `<li><span>${escape(label)}</span><strong>${fmt(total)}</strong></li>`).join('');

    result.push({
      key: 'collection', label: 'Your vault', palette: 'taproot', field: 'fold', duration: 8800,
      markup: `<article class="scene number-scene vault-scene">
        <p class="kicker beat">Ordinals vault</p>
        ${count(holding.total, holding.partialHoldings)}
        <span class="unit beat" style="--beat:2">Inscription${holding.total === 1 && !holding.partialHoldings ? '' : 's'} held</span>
        ${vaultStrip(holding.previews, holding.previewBackups)}
        <p class="detail beat" style="--beat:4">${escape(subline)}</p>
        ${rows ? `<ol class="rank-list beat" style="--beat:5" aria-label="${listTitle}">${rows}</ol>` : ''}
      </article>`,
      poster: {
        title: metric(holding.total, holding.partialHoldings),
        unit: 'Inscriptions held',
        line: subline,
        previews: holding.previews?.slice(0, 4),
        previewBackups: holding.previewBackups || [],
        metrics: listItems.slice(0, 4)
      }
    });

    if (grail) {
      const g = grail;
      const gNum = fmtInscription(g.item.number);
      const scaleMarkup = stats.example
        ? grailMeta.map((m, i) => `<button type="button" data-grail="${i}" aria-pressed="${g.index === i}" ${g.index === i ? 'aria-current="true"' : ''}>${m.label}</button>`).join('')
        : grailMeta.map((m, i) => `<span ${g.index === i ? 'aria-current="true"' : ''}>${m.label}</span>`).join('');
      const metaLine = g.item.collectionName
        ? `${g.item.collectionName}${holding.cursed > 0 && g.item.number >= 0 ? ` · +${fmt(holding.cursed)} cursed` : ''}`
        : holding.cursed > 0 && g.item.number >= 0
          ? `Plus ${fmt(holding.cursed)} cursed inscription${holding.cursed === 1 ? '' : 's'} held`
          : g.meta.tag;
      const numSize = gNum.length > 9 ? 'long' : 'short';

      result.push({
        key: 'grail', label: 'OG provenance', palette: g.meta.palette, field: 'ripple', grail: g.index, duration: 8000,
        markup: `<article class="scene anchored grail-scene">
          <div class="stamp beat" style="width:110px;margin:0 auto 18px"><canvas width="170" height="170" data-stamp="${g.meta.stamp}" data-ink="${g.meta.ink}" data-bright="${g.meta.bright}" aria-hidden="true"></canvas></div>
          <p class="kicker beat" data-grail-tag>${g.meta.tag}</p>
          <h2 class="beat" style="--beat:1" data-length="${numSize}" data-grail-num>${gNum}</h2>
          <p class="detail beat" style="--beat:2" data-grail-note>${g.meta.note}</p>
          <p class="hint" data-grail-meta>${escape(metaLine)}</p>
          <div class="rarity-scale beat" style="--beat:3" role="group" aria-label="Inscription provenance eras">${scaleMarkup}</div>
          ${stats.example ? '<p class="rarity-tip beat" style="--beat:4">Tap any era to preview — Cursed & Sub-10k unlock special cards.</p>' : ''}
        </article>`,
        poster: {
          title: gNum,
          unit: g.meta.tag,
          line: g.meta.note,
          stamp: g.meta.stamp,
          badges: [g.meta.label.toUpperCase(), ...(g.item.collectionName ? [g.item.collectionName.toUpperCase()] : [])]
        }
      });
    }

    if (holding.oldest) {
      const oldest = holding.oldest;
      const era = satEra(oldest.height);
      const oldestMetrics = [
        ['Mined in block', fmt(oldest.height)],
        ['Sat age', era.ageLabel],
        ['Subsidy epoch', `Epoch ${era.epoch} · ${era.subsidy} BTC`],
        ['Sat rarity', oldest.rarity || 'Common']
      ];
      const marksMarkup = stats.example
        ? eraMarks.map(y => `<button type="button" data-era-year="${y}" ${era.year === y ? 'aria-current="true"' : ''}>${y}</button>`).join('')
        : eraMarks.map(y => `<span>${y}</span>`).join('');
      result.push({
        key: 'oldest', label: 'Oldest sat', palette: 'bullion', field: 'fold', duration: 7600,
        markup: `<article class="scene anchored era-scene">
          <p class="kicker beat">Sat archaeology</p>
          <h2 class="beat" style="--beat:1"><span class="sr-only" data-era-sr>${era.year}</span><span class="count" aria-hidden="true" data-era-year-out data-from="2026" data-value="${era.year}" data-plain="true">${era.year}</span></h2>
          <span class="unit beat" style="--beat:2">Oldest inscribed sat</span>
          <p class="ticket-line beat" style="--beat:3" data-era-ticket>EPOCH ${era.epoch} · ${era.subsidy} BTC SUBSIDY</p>
          <div class="era-timeline beat${stats.example ? ' interactive' : ''}" style="--beat:4;--pos:${era.pos}%" aria-label="Bitcoin mining timeline from 2009 to 2026">
            <div class="era-track">
              <span class="era-fill"></span>
              <span class="era-pin"></span>
              ${stats.example ? `<input type="range" class="era-slider" data-era-slider min="2009" max="2026" step="1" value="${era.year}" aria-label="Explore sat mining year">` : ''}
            </div>
            <div class="era-marks">${marksMarkup}</div>
          </div>
          <p class="detail beat" style="--beat:5" data-era-detail>Mined in block ${fmt(oldest.height)} — ${era.ageLabel.toLowerCase()}.</p>
          ${stats.example ? '<p class="era-tip beat" style="--beat:6">Drag the bar or click a year to explore Bitcoin eras.</p>' : ''}
        </article>`,
        poster: {
          title: String(era.year),
          unit: 'Oldest inscribed sat',
          line: `Mined in block ${fmt(oldest.height)} during Epoch ${era.epoch} (${era.subsidy} BTC subsidy).`,
          metrics: oldestMetrics
        }
      });
    }

    if (holding.rarest) {
      const sat = holding.rarest;
      const satributes = (holding.satributes || []).slice(0, 4);
      const promotedExotic = !stats.example && sat.tier === 0 && Boolean(topExotic);
      const meta = promotedExotic
        ? { name: topExotic, note: satributeNotes[topExotic] || 'Historic satoshis tracked across Bitcoin’s ledger.', stamp: 'crown', palette: 'bullion', ink: '#fcf7eb', bright: '#f5c542' }
        : (rarityMeta[sat.tier] || rarityMeta[1]);
      const scaleMarkup = stats.example
        ? rarityNames.map((name, i) => `<button type="button" data-rarity="${i}" aria-pressed="${sat.tier === i}" ${sat.tier === i ? 'aria-current="true"' : ''}>${name}</button>`).join('')
        : rarityNames.map((name, i) => `<span ${sat.tier === i ? 'aria-current="true"' : ''}>${name}</span>`).join('');
      const blockText = stats.example
        ? meta.block
        : promotedExotic
          ? `Historic satribute · Common Rodarmor tier`
          : (sat.height != null ? `Mined in block ${fmt(sat.height)}` : 'Detected in wallet sat balance');
      const kickerText = promotedExotic ? 'Exotic satribute found' : 'Rarest sat & satributes';
      const titleText = promotedExotic ? topExotic : sat.name;
      const noteText = promotedExotic ? meta.note : rarityNotes[sat.tier];

      result.push({
        key: 'rarity',
        label: 'Rarest sat',
        palette: meta.palette,
        field: 'ripple',
        rarity: promotedExotic ? 'exotic' : sat.tier,
        duration: 7600,
        markup: `<article class="scene anchored rarity-scene">
          <div class="stamp beat" style="width:112px;margin:0 auto 18px"><canvas width="170" height="170" data-stamp="${meta.stamp}" data-ink="${meta.ink}" data-bright="${meta.bright}" aria-hidden="true"></canvas></div>
          <p class="kicker beat">${kickerText}</p>
          <h2 class="beat" style="--beat:1" data-rarity-title>${titleText}</h2>
          <p class="detail beat" style="--beat:2" data-rarity-note>${noteText}</p>
          <p class="hint" data-rarity-block>${blockText}</p>
          ${satributes.length ? `<div class="satribute-pills beat" style="--beat:3" aria-label="Exotic satributes">${satributes.map(tag => `<span>${escape(tag)}</span>`).join('')}</div>` : ''}
          <div class="rarity-scale beat" style="--beat:4" role="group" aria-label="Ordinal rarity tiers">${scaleMarkup}</div>
          ${stats.example ? '<p class="rarity-tip beat" style="--beat:5">Tap any tier to preview — Next shows its collector pack.</p>' : ''}
        </article>`,
        poster: {
          title: titleText,
          unit: promotedExotic ? 'Exotic satribute found' : 'Rarest sat found',
          line: noteText,
          stamp: meta.stamp,
          badges: satributes.map(s => s.toUpperCase())
        }
      });
    }
  }

  result.push({
    key: 'identity', label: 'Collector pack', palette: type.palette || 'silver', field: 'ripple', foil: type.foil, pack: true, cards, duration: 10500,
    markup: collectorPackScene(cards, 'default'),
    poster: { title: type.name, line: type.detail, stamp: type.stamp }
  }, {
    key: 'recap', label: 'Recap', palette: 'genesis', field: 'fold',
    markup: `<article class="scene recap-scene">
      <p class="kicker beat">Your 2026 recap</p>
      <h2 class="beat" style="--beat:1">${type.name}</h2>
      <p class="detail beat" style="--beat:2">${asOf}.</p>
      <dl class="recap-grid beat" style="--beat:3">${metrics.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      ${badges.length ? `<div class="recap-badges beat" style="--beat:4">${badges.map(b => `<span>${b}</span>`).join('')}</div>` : ''}
      ${!holding ? '<p class="hint">Inscription data is unavailable for this recap.</p>' : ''}
    </article>`,
    poster: { title: type.name, line: asOf, metrics, stamp: type.stamp, badges }
  });
  return result;
}

export function isBlankImage(img) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return true;
  try {
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    const cOff = (size + 1) * 4;
    const r0 = data[cOff], g0 = data[cOff + 1], b0 = data[cOff + 2];
    let visible = 0;
    let nonDark = 0;
    let sameAsCorner = 0;
    let colorful = 0;
    let borderDiff = 0;
    let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
    for (let y = 0; y < size; y++) {
      const inBorder = y < 10 || y >= size - 10;
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        if (data[i + 3] < 16) continue;
        visible++;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 18 || g > 18 || b > 18) nonDark++;
        const dist = Math.abs(r - r0) + Math.abs(g - g0) + Math.abs(b - b0);
        if (dist <= 28) sameAsCorner++;
        else if (inBorder && dist > 24) borderDiff++;
        if (Math.max(r, g, b) - Math.min(r, g, b) > 36) colorful++;
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (g < minG) minG = g;
        if (g > maxG) maxG = g;
        if (b < minB) minB = b;
        if (b > maxB) maxB = b;
      }
    }
    if (visible < 24 || nonDark < 12) return true;
    if ((maxR - minR) + (maxG - minG) + (maxB - minB) < 24) return true;
    if (borderDiff <= 8 && sameAsCorner / (size * size) >= 0.8 && colorful < 24) return true;
    return false;
  } catch {
    return false;
  }
}

export function decorate(root) {
  root.querySelectorAll('canvas[data-stamp]').forEach(canvas => {
    const light = canvas.hasAttribute('data-light');
    const ink = canvas.dataset.ink || (light ? '#f5f1e8' : '#14110f');
    const bright = canvas.dataset.bright || '#f7931a';
    drawStamp(canvas, canvas.dataset.stamp, ink, bright);
  });
  root.querySelectorAll('canvas[data-tile]').forEach(canvas => {
    drawTile(canvas, Number(canvas.dataset.tile));
  });

  const stripQueues = new WeakMap();
  const pullBackup = container => {
    const strip = container?.closest('.vault-strip');
    if (!strip) return null;
    if (!stripQueues.has(strip)) {
      let parsed = [];
      try {
        parsed = strip.dataset.backups ? JSON.parse(strip.dataset.backups) : [];
      } catch {
        parsed = [];
      }
      stripQueues.set(strip, Array.isArray(parsed) ? [...parsed] : []);
    }
    const queue = stripQueues.get(strip);
    return queue.length ? queue.shift() : null;
  };

  const bindVideo = video => {
    const handleVideoError = () => {
      const fallback = video.dataset.fallback;
      if (fallback && video.src !== fallback) {
        video.dataset.fallback = '';
        video.src = fallback;
        return;
      }
      const tile = video.closest('.vault-tile');
      const backup = tile ? pullBackup(tile) : null;
      if (backup) {
        applyBackupToTile(tile, backup);
        return;
      }
      video.hidden = true;
    };
    video.addEventListener('error', handleVideoError);
  };

  const bindImage = img => {
    let handled = false;
    const triggerFallback = () => {
      if (handled) return;
      const fallback = img.dataset.fallback;
      if (fallback && img.src !== fallback) {
        img.dataset.fallback = '';
        img.dataset.checkBlank = '';
        img.src = fallback;
        return;
      }
      handled = true;
      const tile = img.closest('.vault-tile');
      const backup = tile ? pullBackup(tile) : null;
      if (backup) {
        applyBackupToTile(tile, backup);
        return;
      }
      img.hidden = true;
    };

    const verifyLoaded = () => {
      if (handled) return;
      if (img.dataset.checkBlank === 'true' && isBlankImage(img)) {
        triggerFallback();
      }
    };

    img.addEventListener('error', triggerFallback);
    img.addEventListener('load', verifyLoaded);
    if (img.complete) {
      if (img.naturalWidth > 0) verifyLoaded();
      else triggerFallback();
    }
  };

  function applyBackupToTile(tile, backup) {
    if (!tile || !backup) return;
    tile.querySelectorAll('img, video').forEach(el => el.remove());
    const label = backup.number != null ? fmtInscription(backup.number) : '';
    const colLabel = backup.collectionName ? backup.collectionName : '1/1 Art';
    const caption = tile.querySelector('figcaption');
    if (caption) {
      caption.innerHTML = `<span>${escape(colLabel)}</span><em>${escape(label)}</em>`;
    }
    const canvas = tile.querySelector('canvas[data-tile]');
    if (canvas && backup.number != null) {
      drawTile(canvas, Math.abs(backup.number) + 19);
    }
    const kind = resolveMediaType(backup);
    if (kind === 'video') {
      const video = document.createElement('video');
      video.src = backup.contentUrl;
      if (backup.fallbackUrl) video.dataset.fallback = backup.fallbackUrl;
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', `${colLabel} ${label}`);
      video.style.cssText = EMBED_MEDIA_STYLE;
      tile.append(video);
      bindVideo(video);
    } else if (kind === 'image') {
      const nextImg = document.createElement('img');
      nextImg.src = backup.contentUrl;
      if (backup.fallbackUrl) nextImg.dataset.fallback = backup.fallbackUrl;
      nextImg.alt = `${colLabel} ${label}`;
      nextImg.decoding = 'async';
      tile.append(nextImg);
      bindImage(nextImg);
    }
  }

  root.querySelectorAll('.vault-tile img, .pack-art img').forEach(bindImage);
  root.querySelectorAll('.vault-tile video, .pack-art video').forEach(bindVideo);
}