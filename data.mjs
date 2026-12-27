import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function loadEnvFile() {
  const candidates = [
    join(dirname(fileURLToPath(import.meta.url)), '.env'),
    join(process.cwd(), '.env')
  ];
  for (const file of candidates) {
    try {
      const raw = readFileSync(file, 'utf8');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq < 1) continue;
        const key = trimmed.slice(0, eq).trim();
        let val = trimmed.slice(eq + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (key && val && !process.env[key]) process.env[key] = val;
      }
      return;
    } catch {
      // Try next path or rely on host environment variables
    }
  }
}
loadEnvFile();

const YEAR = 2026;
const START = Date.UTC(YEAR, 0, 1) / 1000;
const END = Date.UTC(YEAR + 1, 0, 1) / 1000;
const START_MS = START * 1000;
const END_MS = END * 1000;
const MAX_PAGES = 40;
const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'];
const SATOSHI_ADDRESS = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa';
const RUTHERFORD_ADDRESS = 'bc1pxuqhmyx0tquaqz8dvfenwmk6g8ztj2axarnetc7s5y9x3s6wj49qzpufdc';
const RUTHERFORD_FEATURED_NUMBERS = [66085509, 66087744, 66087745, 65914642];
const TAPROOT_RE = /^bc1p[023456789acdefghjklmnpqrstuvwxyz]{58}$/;
const GENESIS_TIME = 1231006505; // 2009-01-03 18:15:05 UTC

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes for complete lookups
const PARTIAL_CACHE_TTL_MS = 90 * 1000; // 90 seconds if Ordinals indexers were temporarily unavailable
const CACHE_MAX = 500;
const THUMB_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours for rendered thumbnails & curated lookups
const THUMB_MISS_TTL_MS = 10 * 60 * 1000;
const THUMB_MAX = 150;
const THUMB_MAX_BYTES = 4 * 1024 * 1024;
const INSCRIPTION_ID_RE = /^[a-f0-9]{64}i\d+$/i;

const addressCache = new Map();
const thumbAssetCache = new Map();
const keyCooldownUntil = new Map();

const BTC_EXPLORERS = [
  { name: 'mempool.space', base: 'https://mempool.space/api' },
  { name: 'blockstream.info', base: 'https://blockstream.info/api' },
  { name: 'mempool.emzy.de', base: 'https://mempool.emzy.de/api' }
];

let explorerCursor = 0;
let ordiscanCursor = 0;

const RODARMOR_TIER = {
  UNCOMMON: 1,
  RARE: 2,
  EPIC: 3,
  LEGENDARY: 4,
  MYTHIC: 5
};

const SATRIBUTE_LABELS = {
  NAKAMOTO: 'Nakamoto',
  FIRST_TX: 'First Tx',
  BLOCK_9: 'Block 9',
  NINEBALL: 'Block 9',
  BLOCK_78: 'Block 78',
  PIZZA: 'Pizza',
  HITMAN: 'Hitman',
  BLACK_MYTHIC: 'Black Mythic',
  BLACK_LEGENDARY: 'Black Legendary',
  BLACK_EPIC: 'Black Epic',
  BLACK_RARE: 'Black Rare',
  BLACK_UNCOMMON: 'Black Uncommon',
  VINTAGE: 'Vintage',
  PALINDROME: 'Palindrome',
  ALPHA: 'Alpha',
  OMEGA: 'Omega'
};

const SATRIBUTE_ORDER = [...new Set(Object.values(SATRIBUTE_LABELS))];

const KNOWN_COLLECTIONS = {
  bitcoinpunks: 'Bitcoin Punks',
  'bitcoin-punks': 'Bitcoin Punks',
  bitcoinpuppets: 'Bitcoin Puppets',
  'bitcoin-puppets': 'Bitcoin Puppets',
  bitcoinweirdos: 'Bitcoin Weirdos',
  'bitcoin-weirdos': 'Bitcoin Weirdos',
  bitcoinfrogs: 'Bitcoin Frogs',
  'bitcoin-frogs': 'Bitcoin Frogs',
  notonbtc: 'Not On BTC',
  'not-on-btc': 'Not On BTC',
  wzrds: 'WZRDS',
  nodemonkes: 'NodeMonkes',
  'node-monkes': 'NodeMonkes',
  omb: 'Ordinal Maxi Biz',
  'ordinals-maxi-biz': 'Ordinal Maxi Biz',
  'ordinal-maxi-biz': 'Ordinal Maxi Biz',
  ordinalmaxibiz: 'Ordinal Maxi Biz',
  quantumcats: 'Quantum Cats',
  'quantum-cats': 'Quantum Cats',
  taprootwizards: 'Taproot Wizards',
  'taproot-wizards': 'Taproot Wizards',
  ordinalpunks: 'Ordinal Punks',
  'ordinal-punks': 'Ordinal Punks',
  pizzaninjas: 'Pizza Ninjas',
  'pizza-ninjas': 'Pizza Ninjas',
  cursedpunks: 'Cursed Punks',
  'cursed-punks': 'Cursed Punks',
  btcmachines: 'BTC Machines',
  'btc-machines': 'BTC Machines',
  'ocm-dimensions': 'OCM Dimensions',
  'ocm-genesis': 'OCM Genesis',
  'onchainmonkey-genesis': 'OCM Genesis',
  onchainmonkey: 'OCM Genesis',
  natcats: 'Natcats',
  'dmt-natcats': 'Natcats',
  rsic: 'RSIC',
  runestone: 'Runestone',
  runestones: 'Runestone',
  blob: 'Blob',
  bop: 'BOP',
  ink: 'Ink',
  cents: 'CENTS',
  opium: 'O.P.I.U.M.',
  'o-p-i-u-m': 'O.P.I.U.M.',
  pupsogette: 'Pupsogette',
  dogepunks: 'DogePunks',
  'honey-badgers': 'Honey Badgers',
  basedangels: 'Based Angels',
  'based-angels': 'Based Angels',
  bitmap: 'Bitmap'
};

const FLAGSHIP_MARKERS = [
  'bitcoin puppets', 'ordinal maxi biz', 'ordinals maxi biz', 'nodemonkes', 'quantum cats',
  'taproot wizards', 'bitcoin punks', 'ordinal punks', 'bitcoin frogs', 'pizza ninjas',
  'runestone', 'cents', 'o.p.i.u.m', 'blob', 'bitcoin weirdos', 'btc machines',
  'ocm dimensions', 'ocm genesis', 'onchainmonkey', 'rsic', 'natcats', 'wzrds', 'cursed punks',
  'dogepunks', 'honey badgers', 'based angels', 'bitmap', 'not on btc', '0n1 force',
  'pupsogette'
];

const UPPER_WORDS = new Set(['btc', 'og', 'omb', 'ocm', 'rsic', 'dao', 'nft', 'ai', '3d', 'brc', 'brc20']);

function isKnownCollection(name) {
  const lower = String(name || '').toLowerCase();
  if (!lower) return false;
  return FLAGSHIP_MARKERS.some(marker => lower === marker || lower.includes(marker));
}

export function normalizeAddress(value) {
  const address = String(value || '').trim();
  if (address === SATOSHI_ADDRESS) return address;
  const sameCase = address === address.toLowerCase() || address === address.toUpperCase();
  if (sameCase && TAPROOT_RE.test(address.toLowerCase())) return address.toLowerCase();
  return null;
}

function lookupError(status, message) {
  return Object.assign(new Error(message), { status });
}

function sleep(ms, signal) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function parseKeyList(...sources) {
  const keys = [];
  for (const src of sources) {
    if (!src) continue;
    for (const part of String(src).split(/[,\n]+/)) {
      const cleaned = part.trim();
      if (cleaned && !keys.includes(cleaned)) keys.push(cleaned);
    }
  }
  return keys;
}

function getXverseKeys(key) {
  return parseKeyList(
    key,
    process.env.XVERSE_API_KEY,
    process.env.XVERSE_API_KEY_2,
    process.env.XVERSE_API_KEY_3,
    process.env.XVERSE_API_KEY_4,
    process.env.XVERSE_API_KEYS,
    process.env.SECRETKEYLABS_API_KEY
  );
}

function isKeyCoolingDown(apiKey) {
  const until = keyCooldownUntil.get(apiKey);
  if (!until) return false;
  if (Date.now() >= until) {
    keyCooldownUntil.delete(apiKey);
    return false;
  }
  return true;
}

function noteKeyFailure(apiKey, label, error) {
  const code = error?.httpStatus || error?.status || 0;
  if (code === 401 || code === 402 || code === 403) {
    keyCooldownUntil.set(apiKey, Date.now() + 30 * 60 * 1000);
    console.warn(`[Ordinals Wrapped] ${label} hit HTTP ${code} (quota/auth) — switching to backup for 30m`);
  } else if (code === 429) {
    const waitSec = Math.max(120, Math.min(900, Number(error?.retryAfter) || 120));
    keyCooldownUntil.set(apiKey, Date.now() + waitSec * 1000);
    console.warn(`[Ordinals Wrapped] ${label} hit HTTP 429 (rate/quota) — switching to backup for ${waitSec}s`);
  }
}

function orderActiveFirst(entries) {
  const active = [];
  const cooling = [];
  for (const entry of entries) {
    if (isKeyCoolingDown(entry.apiKey)) cooling.push(entry);
    else active.push(entry);
  }
  return [...active, ...cooling];
}

function getCached(address) {
  const hit = addressCache.get(address);
  if (!hit) return null;
  if (Date.now() > hit.expires) {
    addressCache.delete(address);
    return null;
  }
  return hit.data;
}

function setCached(address, data, ttlMs) {
  if (addressCache.size >= CACHE_MAX) {
    const oldestKey = addressCache.keys().next().value;
    if (oldestKey) addressCache.delete(oldestKey);
  }
  addressCache.set(address, { data, expires: Date.now() + ttlMs });
}

function getCachedThumbAsset(id) {
  const hit = thumbAssetCache.get(id);
  if (!hit) return undefined;
  if (Date.now() > hit.expires) {
    thumbAssetCache.delete(id);
    return undefined;
  }
  return hit.asset;
}

function setCachedThumbAsset(id, asset) {
  if (thumbAssetCache.size >= THUMB_MAX) {
    const oldestKey = thumbAssetCache.keys().next().value;
    if (oldestKey) thumbAssetCache.delete(oldestKey);
  }
  thumbAssetCache.set(id, {
    asset,
    expires: Date.now() + (asset ? THUMB_TTL_MS : THUMB_MISS_TTL_MS)
  });
}

async function getJson(url, signal, headers, timeoutMs = 15000) {
  const signals = [AbortSignal.timeout(timeoutMs)];
  if (signal) signals.push(signal);
  const response = await fetch(url, {
    signal: AbortSignal.any(signals),
    headers
  });
  if (response.status === 400) throw lookupError(400, 'That address wasn’t recognized. Check it and try again.');
  if (response.status === 429) {
    const err = lookupError(429, 'The Bitcoin index is busy. Try again in a minute.');
    err.httpStatus = 429;
    err.retryAfter = Number(response.headers.get('retry-after')) || 0;
    throw err;
  }
  if (!response.ok) {
    const err = new Error(`Upstream HTTP ${response.status}`);
    err.httpStatus = response.status;
    throw err;
  }
  return response.json();
}

async function downloadImageBytes(url, signal, { allowSvg = false, timeoutMs = 6500 } = {}) {
  const signals = [AbortSignal.timeout(timeoutMs)];
  if (signal) signals.push(signal);
  const res = await fetch(url, {
    signal: AbortSignal.any(signals),
    headers: { Accept: 'image/*,*/*;q=0.8' }
  });
  if (!res.ok) return null;
  const contentType = String(res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!contentType.startsWith('image/')) return null;
  if (!allowSvg && contentType.includes('svg')) return null;
  const body = Buffer.from(await res.arrayBuffer());
  if (!body.length || body.length > THUMB_MAX_BYTES) return null;
  return { body, contentType };
}

async function fetchDirectImageAsset(id, signal) {
  const urls = [
    `https://ordinals.com/content/${encodeURIComponent(id)}`,
    `https://ordiscan.com/content/${encodeURIComponent(id)}`
  ];
  for (const url of urls) {
    try {
      const asset = await downloadImageBytes(url, signal, { allowSvg: false, timeoutMs: 5500 });
      if (asset) return asset;
    } catch (error) {
      if (signal?.aborted) throw error;
    }
  }
  return null;
}

async function fetchXverseThumbAsset(id, { signal, key } = {}) {
  const xverseKeys = getXverseKeys(key);
  if (!xverseKeys.length) return null;
  const entries = orderActiveFirst(
    xverseKeys.map((apiKey, i, arr) => ({
      label: arr.length > 1 ? `xverse #${i + 1}` : 'xverse',
      apiKey
    }))
  );
  let thumbUrl = null;
  for (const entry of entries) {
    try {
      const data = await getJson(
        `https://api.secretkeylabs.io/v1/inscriptions/${encodeURIComponent(id)}/thumbnail`,
        signal,
        { 'x-api-key': entry.apiKey, Accept: '*/*' },
        7000
      );
      if (typeof data?.url === 'string' && /^https?:\/\//i.test(data.url.trim())) {
        thumbUrl = data.url.trim();
      }
      break;
    } catch (error) {
      if (signal?.aborted) throw error;
      if (error.httpStatus === 404) return null;
      noteKeyFailure(entry.apiKey, entry.label, error);
    }
  }
  if (!thumbUrl) return null;
  try {
    return await downloadImageBytes(thumbUrl, signal, { allowSvg: true, timeoutMs: 7500 });
  } catch (error) {
    if (signal?.aborted) throw error;
    return null;
  }
}

export async function fetchThumbnailAsset(inscriptionId, { signal, key, preferDirect = false } = {}) {
  const id = String(inscriptionId || '').trim();
  if (!INSCRIPTION_ID_RE.test(id)) return null;

  const cacheKey = `${preferDirect ? 'd:' : 't:'}${id}`;
  const cached = getCachedThumbAsset(cacheKey);
  if (cached !== undefined) return cached;

  let asset = null;
  if (preferDirect) {
    asset = await fetchDirectImageAsset(id, signal);
    if (!asset) asset = await fetchXverseThumbAsset(id, { signal, key });
  } else {
    asset = await fetchXverseThumbAsset(id, { signal, key });
    if (!asset) asset = await fetchDirectImageAsset(id, signal);
  }

  setCachedThumbAsset(cacheKey, asset || null);
  return asset || null;
}

async function fetchExplorerJson(path, signal, preferredIndex = 0, timeoutMs = 14000) {
  let lastError = null;
  for (let offset = 0; offset < BTC_EXPLORERS.length; offset++) {
    const idx = (preferredIndex + offset) % BTC_EXPLORERS.length;
    const explorer = BTC_EXPLORERS[idx];
    try {
      const data = await getJson(`${explorer.base}${path}`, signal, undefined, timeoutMs);
      return { data, explorerIndex: idx };
    } catch (error) {
      if (signal?.aborted || error.status === 400) throw error;
      lastError = error;
      console.warn(`[Ordinals Wrapped] ${explorer.name} failed (${error.message}), trying fallback…`);
    }
  }
  throw lastError || new Error('All Bitcoin explorers failed');
}

async function readActivityFromXverse(address, apiKey, signal) {
  const headers = { 'x-api-key': apiKey, Accept: '*/*' };
  const months = Array(12).fill(0);
  let transactions = 0;
  let fees = 0;
  let spends = 0;
  let first = null;
  let complete = false;
  const target = address.toLowerCase();

  for (let page = 0; page < 20; page++) {
    const offset = page * 50;
    const url = `https://api.secretkeylabs.io/v1/global/ordinals/multi-address/activity?addresses=${encodeURIComponent(address)}&offset=${offset}&limit=50`;
    const result = await getJson(url, signal, headers, 15000);
    const batch = Array.isArray(result?.transactions) ? result.transactions : null;
    if (!batch) throw new Error('Unexpected Xverse activity response');

    let oldestTime = null;
    for (const tx of batch) {
      const rawTime = Number(tx.blockTime);
      const time = Number.isFinite(rawTime) && rawTime > 0 ? (rawTime > 1e12 ? Math.floor(rawTime / 1000) : rawTime) : null;
      if (!time) continue;
      oldestTime = oldestTime == null ? time : Math.min(oldestTime, time);
      if (time < START || time >= END) continue;

      months[new Date(time * 1000).getUTCMonth()]++;
      transactions++;
      first = first == null ? time : Math.min(first, time);

      const own = Array.isArray(tx.ownActivity)
        ? tx.ownActivity.find(entry => String(entry?.address || '').toLowerCase() === target)
        : null;
      const listMatch = Array.isArray(tx.addressList?.items)
        ? tx.addressList.items.some(entry => String(entry?.address || '').toLowerCase() === target && entry.isInput)
        : false;
      const spent = Boolean(listMatch || (own && (Number(own.sent || 0) > 0 || Number(own.outgoing || 0) > 0)));

      if (spent) {
        spends++;
        const totalIn = Number(tx.totalIn || 0);
        const totalOut = Number(tx.totalOut || 0);
        if (totalIn > totalOut) fees += totalIn - totalOut;
      }
    }

    if (batch.length < 50 || (oldestTime != null && oldestTime < START)) {
      complete = true;
      break;
    }
  }

  console.log(`[Ordinals Wrapped] Loaded ${transactions} BTC moves via xverse activity fallback`);
  return { transactions, fees, spends, first, peakFee: null, months, complete };
}

async function readActivity(address, key, signal) {
  const months = Array(12).fill(0);
  let transactions = 0;
  let fees = 0;
  let spends = 0;
  let first = null;
  let peakFee = null;
  let cursor = '';
  let complete = false;
  let explorerIndex = explorerCursor % BTC_EXPLORERS.length;
  explorerCursor = (explorerCursor + 1) % BTC_EXPLORERS.length;

  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      if (page > 0) await sleep(120, signal);
      const res = await fetchExplorerJson(`/address/${address}/txs/chain${cursor}`, signal, explorerIndex, 14000);
      explorerIndex = res.explorerIndex;
      const batch = res.data;
      if (!Array.isArray(batch)) throw new Error('Unexpected Bitcoin explorer response');

      for (const transaction of batch) {
        const time = transaction.status?.block_time;
        if (!time || time < START || time >= END) continue;
        months[new Date(time * 1000).getUTCMonth()]++;
        transactions++;
        first = first == null ? time : Math.min(first, time);
        if (transaction.vin.some(input => input.prevout?.scriptpubkey_address === address)) {
          spends++;
          fees += transaction.fee;
          if (transaction.weight > 0 && transaction.fee > 0) {
            const rate = Number(((transaction.fee * 4) / transaction.weight).toFixed(1));
            if (!peakFee || rate > peakFee.rate || (rate === peakFee.rate && transaction.fee > peakFee.fee)) {
              peakFee = {
                rate,
                fee: transaction.fee,
                time,
                height: transaction.status.block_height || null
              };
            }
          }
        }
      }
      if (batch.length < 25 || !batch.at(-1)?.status?.block_time || batch.at(-1).status.block_time < START) {
        complete = true;
        break;
      }
      cursor = '/' + batch.at(-1).txid;
    }
    return { transactions, fees, spends, first, peakFee, months, complete };
  } catch (error) {
    if (signal?.aborted || error.status === 400) throw error;
    const xverseEntries = orderActiveFirst(
      getXverseKeys(key).map((apiKey, i, arr) => ({
        label: arr.length > 1 ? `xverse #${i + 1}` : 'xverse',
        apiKey
      }))
    );
    if (xverseEntries.length) {
      console.warn(`[Ordinals Wrapped] Public BTC explorers busy (${error.message}), falling back to xverse activity…`);
      let lastXverseError = error;
      for (const entry of xverseEntries) {
        try {
          return await readActivityFromXverse(address, entry.apiKey, signal);
        } catch (xErr) {
          if (signal?.aborted || xErr.status === 400) throw xErr;
          noteKeyFailure(entry.apiKey, entry.label, xErr);
          lastXverseError = xErr;
        }
      }
      throw lastXverseError;
    }
    throw error;
  }
}

function parseSatString(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return String(Math.trunc(value));
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return value.trim();
  return null;
}

function parseSatsAmount(value) {
  if (value == null || value === '') return 0;
  const n = Number(String(value).replace(/,/g, '').trim());
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function satInfo(value) {
  const raw = parseSatString(value);
  if (raw == null) return null;
  const sat = BigInt(raw);
  let offset = sat, reward = 5000000000n, height = 0n;
  while (reward && offset >= reward * 210000n) {
    offset -= reward * 210000n;
    reward >>= 1n;
    height += 210000n;
  }
  if (!reward) return null;

  const satributes = [];
  if (!sat) return { tier: 5, height: 0, satributes: ['Vintage'] };

  height += offset / reward;
  const inBlock = offset % reward;
  const h = Number(height);
  const halving = height % 210000n === 0n;
  const adjustment = height % 2016n === 0n;
  const tier = inBlock ? 0 : halving && adjustment ? 4 : halving ? 3 : adjustment ? 2 : 1;

  if (h === 9) satributes.push('Block 9');
  if (h === 78) satributes.push('Block 78');
  if (h < 1000) satributes.push('Vintage');
  if (inBlock === reward - 1n) satributes.push('Black Uncommon');
  if (sat % 100000000n === 0n) satributes.push('Alpha');
  if ((sat + 1n) % 100000000n === 0n) satributes.push('Omega');
  const digits = sat.toString();
  if (digits.length >= 3 && digits === [...digits].reverse().join('')) satributes.push('Palindrome');

  return { tier, height: h, satributes };
}

function cleanCollectionName(raw) {
  if (!raw) return null;
  const value = typeof raw === 'string' ? raw : raw.name || raw.symbol || raw.slug || raw.id || '';
  const trimmed = value.trim();
  if (!trimmed) return null;
  const key = trimmed.toLowerCase();
  if (KNOWN_COLLECTIONS[key]) return KNOWN_COLLECTIONS[key];
  if (/^[a-z0-9_-]+$/.test(trimmed)) {
    return trimmed
      .split(/[-_]+/)
      .filter(Boolean)
      .map(w => (UPPER_WORDS.has(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
      .join(' ');
  }
  return trimmed;
}

function formatCategory(mime, isRecursive = false, isBrc20 = false) {
  if (isBrc20) return 'BRC-20 / Protocol';
  if (isRecursive) return 'Recursive / HTML';
  const m = String(mime || '').toLowerCase();
  if (m.includes('html') || m.includes('svg') || m.includes('javascript')) return 'Recursive / HTML';
  if (m.includes('json')) return 'BRC-20 / Protocol';
  if (m.startsWith('image/')) return 'Digital Art';
  if (m.startsWith('text/')) return 'Text / Names';
  if (m.startsWith('audio/')) return 'Audio';
  if (m.startsWith('video/')) return 'Video';
  return 'Other';
}

function parseNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) return Number(value.trim());
  return null;
}

function in2026(value) {
  if (value == null || value === '') return false;
  if (typeof value === 'number' && Number.isFinite(value)) {
    const ms = value < 1e12 ? value * 1000 : value;
    return ms >= START_MS && ms < END_MS;
  }
  const ms = Date.parse(value);
  return Number.isFinite(ms) && ms >= START_MS && ms < END_MS;
}

async function fetchFromOrdiscan(address, apiKey, signal) {
  const headers = { Authorization: `Bearer ${apiKey}` };
  const base = `https://api.ordiscan.com/v1/address/${address}`;

  const [inscriptionsRes, rareSatsRes, transfersRes] = await Promise.allSettled([
    getJson(`${base}/inscriptions`, signal, headers, 18000),
    getJson(`${base}/rare-sats`, signal, headers, 14000),
    getJson(`${base}/activity?type=transfer&sort=newest`, signal, headers, 14000)
  ]);

  if (signal?.aborted) throw new Error('Aborted');
  if (inscriptionsRes.status !== 'fulfilled') throw inscriptionsRes.reason;
  if (!Array.isArray(inscriptionsRes.value?.data)) throw new Error('Unexpected Ordiscan response');

  const raw = inscriptionsRes.value.data;
  let inscribed = 0;

  const items = raw.map(item => {
    const id = item.inscription_id || item.id || null;
    if (item.genesis_address === address && in2026(item.timestamp)) inscribed++;
    return {
      id,
      number: parseNumber(item.inscription_number ?? item.number),
      contentType: String(item.content_type || ''),
      contentUrl: item.content_url || (id ? `https://ordiscan.com/content/${id}` : null),
      collectionName: cleanCollectionName(item.collection_slug || item.collection_name),
      floorSats: 0,
      sat: parseSatString(item.sat),
      satributes: Array.isArray(item.satributes) ? item.satributes : [],
      recursive: Array.isArray(item.submodules) && item.submodules.length > 0,
      satsName: item.sats_name || null,
      brc20: Boolean(item.brc20_action),
      timestamp: item.timestamp || null
    };
  });

  const rareSatGroups = rareSatsRes.status === 'fulfilled' && Array.isArray(rareSatsRes.value?.data)
    ? rareSatsRes.value.data
    : [];

  let activity2026 = null;
  if (transfersRes.status === 'fulfilled' && Array.isArray(transfersRes.value?.data)) {
    let received = 0;
    let sent = 0;
    let burnedAsFee = 0;
    for (const ev of transfersRes.value.data) {
      if (ev.confirmed === false || !in2026(ev.timestamp)) continue;
      if (ev.type === 'RECEIVE') received++;
      else if (ev.type === 'SEND') sent++;
      if (ev.spent_as_fee) burnedAsFee++;
    }
    activity2026 = {
      received,
      sent,
      inscribed,
      burnedAsFee,
      transfers: received + sent
    };
  } else if (inscribed > 0) {
    activity2026 = { received: 0, sent: 0, inscribed, burnedAsFee: 0, transfers: 0 };
  }

  return {
    provider: 'ordiscan',
    pages: 1,
    total: items.length,
    partialHoldings: raw.length >= 100,
    items,
    rareSatGroups,
    activity2026
  };
}

async function fetchFromXverse(address, apiKey, signal) {
  const headers = { 'x-api-key': apiKey, Accept: '*/*' };
  const base = `https://api.secretkeylabs.io/v1/ordinals/address/${address}`;
  const PAGE_SIZE = 60;
  const MAX_XVERSE_PAGES = 5; // Up to 300 inscriptions per wallet

  const [page1Res, colPage1Res] = await Promise.allSettled([
    getJson(`${base}/inscriptions?offset=0&limit=${PAGE_SIZE}`, signal, headers, 16000),
    getJson(`${base}/collections?offset=0&limit=${PAGE_SIZE}`, signal, headers, 14000)
  ]);

  if (signal?.aborted) throw new Error('Aborted');
  if (page1Res.status !== 'fulfilled') throw page1Res.reason;

  const firstPage = page1Res.value;
  const firstBatch = Array.isArray(firstPage?.items)
    ? firstPage.items
    : Array.isArray(firstPage?.results)
      ? firstPage.results
      : null;
  if (!firstBatch) throw new Error('Unexpected Xverse response');

  const colData1 = colPage1Res.status === 'fulfilled' ? colPage1Res.value : null;
  let allCols = Array.isArray(colData1?.items) ? [...colData1.items] : [];
  const totalCollections = parseNumber(colData1?.totalCollections) ?? allCols.length;
  const totalFromCollections = parseNumber(colData1?.totalInscriptions) ?? 0;

  if (allCols.length > 0 && allCols.length < totalCollections) {
    try {
      await sleep(100, signal);
      const colData2 = await getJson(
        `${base}/collections?offset=${allCols.length}&limit=${PAGE_SIZE}`,
        signal,
        headers,
        14000
      );
      if (Array.isArray(colData2?.items) && colData2.items.length) {
        allCols = allCols.concat(colData2.items);
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      console.warn(`[Ordinals Wrapped] xverse /collections page 2 skipped: ${error.message}`);
    }
  }

  let raw = [...firstBatch];
  const seen = new Set(raw.map(item => item.id || item.inscriptionId).filter(Boolean));
  let pages = 1;
  let lastBatchLen = firstBatch.length;
  let lastLimit = parseNumber(firstPage.limit) || PAGE_SIZE;

  let maybeMore = lastBatchLen > 0 && lastBatchLen <= PAGE_SIZE && (
    lastBatchLen >= Math.min(lastLimit, PAGE_SIZE) || raw.length < totalFromCollections
  );

  while (maybeMore && pages < MAX_XVERSE_PAGES && raw.length < MAX_XVERSE_PAGES * PAGE_SIZE) {
    try {
      await sleep(120, signal);
      const next = await getJson(
        `${base}/inscriptions?offset=${raw.length}&limit=${PAGE_SIZE}`,
        signal,
        headers,
        15000
      );
      const batch = Array.isArray(next?.items) ? next.items : [];
      const fresh = batch.filter(item => {
        const id = item.id || item.inscriptionId;
        if (!id) return true;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      if (!fresh.length) {
        maybeMore = false;
        break;
      }
      raw = raw.concat(fresh);
      pages++;
      lastBatchLen = batch.length;
      lastLimit = parseNumber(next?.limit) || PAGE_SIZE;
      maybeMore = lastBatchLen > 0 && lastBatchLen <= PAGE_SIZE && (
        lastBatchLen >= Math.min(lastLimit, PAGE_SIZE) || raw.length < totalFromCollections
      );
    } catch (error) {
      if (signal?.aborted) throw error;
      console.warn(`[Ordinals Wrapped] xverse /inscriptions page ${pages + 1} stopped: ${error.message}`);
      break;
    }
  }

  const collectionByInscription = new Map();
  const collectionMeta = new Map();
  const subsetPreviews = [];

  const upsertCollectionMeta = (name, patch) => {
    const prev = collectionMeta.get(name) || { count: 0, floorSats: 0, volumeSats: 0, marketCapSats: 0, holderCount: 0 };
    collectionMeta.set(name, {
      count: Math.max(prev.count, patch.count || 0),
      floorSats: Math.max(prev.floorSats, patch.floorSats || 0),
      volumeSats: Math.max(prev.volumeSats, patch.volumeSats || 0),
      marketCapSats: Math.max(prev.marketCapSats, patch.marketCapSats || 0),
      holderCount: Math.max(prev.holderCount, patch.holderCount || 0)
    });
  };

  for (const col of allCols) {
    const name = cleanCollectionName(col.name || col.symbol || col.id);
    if (!name) continue;
    const floorSats = parseSatsAmount(col.floorPrice?.valueInSats);
    const volumeSats = parseSatsAmount(col.volume24h?.valueInSats);
    const marketCapSats = parseSatsAmount(col.marketCap?.valueInSats);
    const holderCount = parseSatsAmount(col.holderCount);

    const subset = Array.isArray(col.inscriptionSubset)
      ? col.inscriptionSubset
      : Array.isArray(col.inscriptions)
        ? col.inscriptions
        : [];
    const count = parseNumber(col.total ?? col.totalInscriptions ?? col.count) ?? subset.length;
    if (count > 0) {
      upsertCollectionMeta(name, { count, floorSats, volumeSats, marketCapSats, holderCount });
    }

    for (const entry of subset) {
      const id = typeof entry === 'string' ? entry : entry?.id || entry?.inscriptionId;
      if (!id) continue;
      collectionByInscription.set(id, name);
      if (typeof entry === 'object') {
        subsetPreviews.push({
          id,
          number: parseNumber(entry.number ?? entry.inscriptionNumber),
          contentType: String(entry.effectiveContentType || entry.contentType || ''),
          contentUrl: entry.contentUrl || entry.renderUrl || `https://ordinals.com/content/${id}`,
          collectionName: name,
          floorSats
        });
      }
    }
  }

  let receivedIn2026 = 0;
  const items = raw.map(item => {
    const id = item.id || item.inscriptionId || null;
    const charms = Array.isArray(item.charms) ? item.charms : [];
    const satributes = Array.isArray(item.satributes) ? item.satributes : [];
    const collectionName = cleanCollectionName(
      item.collectionName ||
      item.collectionSymbol ||
      item.collectionId ||
      item.collection ||
      (id ? collectionByInscription.get(id) : null)
    );
    const itemFloor = parseSatsAmount(item.collectionFloorPrice?.valueInSats);
    if (collectionName && itemFloor > 0) {
      upsertCollectionMeta(collectionName, { floorSats: itemFloor });
    }
    const floorSats = Math.max(itemFloor, collectionName ? (collectionMeta.get(collectionName)?.floorSats || 0) : 0);
    const contentType = String(item.effectiveContentType || item.contentType || '');
    const rawName = typeof item.name === 'string' ? item.name.trim() : '';
    if (in2026(item.lastTransferTimestamp)) receivedIn2026++;

    return {
      id,
      number: parseNumber(item.number ?? item.inscriptionNumber),
      contentType,
      contentUrl: item.contentUrl || item.renderUrl || (id ? `https://ordinals.com/content/${id}` : null),
      collectionName,
      floorSats,
      sat: parseSatString(item.sat),
      satributes: [...satributes, ...charms],
      cursedCharm: charms.some(c => String(c).toLowerCase() === 'cursed'),
      recursive: Boolean(item.delegateId),
      satsName: rawName.toLowerCase().endsWith('.sats') ? rawName : null,
      brc20: false,
      timestamp: item.lastTransferTimestamp || null
    };
  });

  const total = Math.max(items.length, parseNumber(firstPage.total) ?? 0, totalFromCollections);
  const partialHoldings = maybeMore || total > items.length;
  const activity2026 = receivedIn2026 > 0
    ? { received: receivedIn2026, sent: 0, inscribed: 0, burnedAsFee: 0, transfers: receivedIn2026 }
    : null;

  return {
    provider: 'xverse',
    pages,
    total,
    partialHoldings,
    items,
    subsetPreviews,
    collectionMeta,
    rareSatGroups: [],
    activity2026
  };
}

async function fetchFromUnisat(address, apiKey, signal) {
  const headers = { Authorization: `Bearer ${apiKey}` };
  const result = await getJson(
    `https://open-api.unisat.io/v1/indexer/address/${address}/inscription-data?cursor=0&size=50`,
    signal,
    headers,
    15000
  );
  if (result?.code != null && result.code !== 0) {
    throw new Error(result.msg || `UniSat error code ${result.code}`);
  }
  const data = result?.data;
  let raw = null;
  if (Array.isArray(data?.inscription)) raw = data.inscription;
  else if (Array.isArray(data?.list)) raw = data.list;
  else if (Array.isArray(data?.utxo)) raw = data.utxo.flatMap(u => (Array.isArray(u.inscriptions) ? u.inscriptions : []));
  if (!raw) throw new Error('Unexpected UniSat response');

  const items = raw.map(item => {
    const id = item.inscriptionId || item.id || null;
    return {
      id,
      number: parseNumber(item.inscriptionNumber ?? item.number),
      contentType: String(item.contentType || ''),
      contentUrl: id ? `https://ordinals.com/content/${id}` : null,
      collectionName: cleanCollectionName(item.collectionName || item.collection),
      floorSats: 0,
      sat: parseSatString(item.sat ?? item.ordinal),
      satributes: [],
      recursive: false,
      satsName: null,
      brc20: Boolean(item.brc20),
      timestamp: null
    };
  });
  const total = typeof data?.total === 'number' ? Math.max(data.total, items.length) : items.length;
  return { provider: 'unisat', pages: 1, total, partialHoldings: total > items.length, items, rareSatGroups: [], activity2026: null };
}

function visualPriority(item) {
  const m = String(item.contentType || '').toLowerCase();
  if (m.startsWith('image/') && !m.includes('svg')) return 0; // PNG, WebP, JPG, animated GIF
  if (m.startsWith('video/')) return 1; // MP4, WebM
  if (m.includes('svg')) return 2;
  if (m.includes('html') || m.startsWith('model/')) return 3; // Recursive 2D/3D HTML & 3D models
  return 4;
}

function needsRenderedThumb(item) {
  const m = String(item.contentType || '').toLowerCase();
  if (m.startsWith('video/')) return false;
  return !m.startsWith('image/') || m.includes('svg');
}

function formatPreviewEntry(item, useThumbProxy = false) {
  const mime = String(item.contentType || '').toLowerCase();
  const isNativeImage = mime.startsWith('image/');
  const isVideo = mime.startsWith('video/');
  const directContentUrl = item.contentUrl || (item.id ? `https://ordinals.com/content/${item.id}` : null);
  const altContentUrl = item.id
    ? (directContentUrl && directContentUrl.includes('ordinals.com')
      ? `https://ordiscan.com/content/${item.id}`
      : `https://ordinals.com/content/${item.id}`)
    : null;

  if (isVideo) {
    return {
      id: item.id,
      number: item.number,
      mediaType: 'video',
      contentType: item.contentType,
      contentUrl: directContentUrl,
      fallbackUrl: altContentUrl,
      checkBlank: false,
      collectionName: item.collectionName
    };
  }

  if (useThumbProxy && item.id && INSCRIPTION_ID_RE.test(item.id)) {
    return {
      id: item.id,
      number: item.number,
      mediaType: 'image',
      contentType: 'image/png',
      contentUrl: `/api/thumb?id=${encodeURIComponent(item.id)}`,
      fallbackUrl: isNativeImage ? directContentUrl : null,
      checkBlank: true,
      collectionName: item.collectionName
    };
  }

  return {
    id: item.id,
    number: item.number,
    mediaType: 'image',
    contentType: item.contentType,
    contentUrl: directContentUrl,
    fallbackUrl: altContentUrl,
    checkBlank: false,
    collectionName: item.collectionName
  };
}

function buildPreviewTiles(allCandidates, rankedCollections, hasThumbProxy) {
  const picked = [];
  const pickedIds = new Set();
  const pickedCols = new Set();

  const tryPick = (item, requireUniqueCol = false) => {
    if (picked.length >= 4 || !item?.id || pickedIds.has(item.id)) return false;
    const colKey = item.collectionName?.toLowerCase();
    if (requireUniqueCol && colKey && pickedCols.has(colKey)) return false;
    picked.push(item);
    pickedIds.add(item.id);
    if (colKey) pickedCols.add(colKey);
    return true;
  };

  // 1) Pick 1 best piece from each of the top 4 ranked collections
  const maxTopPriority = hasThumbProxy ? 3 : 2;
  for (const [name] of rankedCollections.slice(0, 4)) {
    if (picked.length >= 4) break;
    const key = name.toLowerCase();
    const match = allCandidates.find(item => item.collectionName?.toLowerCase() === key && visualPriority(item) <= maxTopPriority);
    if (match) tryPick(match, true);
  }

  // 2) Fill remaining slots from next distinct visual collections, then uncategorized images/videos
  for (const item of allCandidates) {
    if (picked.length >= 4) break;
    if (visualPriority(item) <= 2 && item.collectionName) tryPick(item, true);
  }
  for (const item of allCandidates) {
    if (picked.length >= 4) break;
    if (visualPriority(item) <= 2 && !item.collectionName) tryPick(item, false);
  }
  if (hasThumbProxy) {
    for (const item of allCandidates) {
      if (picked.length >= 4) break;
      if (visualPriority(item) <= 3 && item.collectionName) tryPick(item, true);
    }
  }
  for (const item of allCandidates) {
    if (picked.length >= 4) break;
    tryPick(item, false);
  }

  const previews = picked.map(item =>
    formatPreviewEntry(item, Boolean(hasThumbProxy && needsRenderedThumb(item)))
  );

  // Build up to 8 native raster/video backups:
  // 1) same-collection raster pieces for any checkBlank pick,
  // 2) next highest-ranked named collections (1 per collection),
  // 3) untagged 1/1 pieces, 4) remaining rasters
  const backups = [];
  const backupIds = new Set(pickedIds);
  const backupCols = new Set();
  const addBackup = item => {
    if (backups.length >= 8 || !item?.id || backupIds.has(item.id)) return;
    backups.push(formatPreviewEntry(item, false));
    backupIds.add(item.id);
    if (item.collectionName) backupCols.add(item.collectionName.toLowerCase());
  };

  const blankColKeys = new Set(
    previews.filter(p => p.checkBlank && p.collectionName).map(p => p.collectionName.toLowerCase())
  );
  for (const colKey of blankColKeys) {
    const match = allCandidates.find(
      item => !backupIds.has(item.id) && visualPriority(item) <= 1 && item.collectionName?.toLowerCase() === colKey
    );
    if (match) addBackup(match);
  }
  for (const [name] of rankedCollections) {
    if (backups.length >= 8) break;
    const key = name.toLowerCase();
    if (pickedCols.has(key) || backupCols.has(key)) continue;
    const match = allCandidates.find(
      item => !backupIds.has(item.id) && visualPriority(item) <= 1 && item.collectionName?.toLowerCase() === key
    );
    if (match) addBackup(match);
  }
  for (const item of allCandidates) {
    if (backups.length >= 8) break;
    if (visualPriority(item) <= 1 && item.collectionName && !pickedCols.has(item.collectionName.toLowerCase()) && !backupCols.has(item.collectionName.toLowerCase())) {
      addBackup(item);
    }
  }
  for (const item of allCandidates) {
    if (backups.length >= 8) break;
    if (visualPriority(item) <= 1 && !item.collectionName) addBackup(item);
  }
  for (const item of allCandidates) {
    if (backups.length >= 8) break;
    if (visualPriority(item) <= 1) addBackup(item);
  }

  return { previews, previewBackups: backups };
}

function summarizeHoldings({
  provider,
  total,
  partialHoldings,
  items,
  subsetPreviews = [],
  collectionMeta = new Map(),
  rareSatGroups = [],
  activity2026 = null
}, hasThumbProxy = false) {
  const formats = new Map();
  const collections = new Map();
  const raritySet = new Set();
  const satributeSet = new Set();
  const satsNames = [];
  let rarest = null;
  let oldest = null;
  let lowest = null;
  let lowestCursed = null;
  let cursed = 0;
  let recursiveCount = 0;
  let brc20Count = 0;
  let rareSatCount = 0;

  const absorbApiSatributes = (list, sampleSat = null) => {
    const info = sampleSat != null ? satInfo(sampleSat) : null;
    for (const rawTag of list) {
      const key = String(rawTag || '').toUpperCase().replace(/\s+/g, '_');
      if (RODARMOR_TIER[key]) {
        const tier = RODARMOR_TIER[key];
        raritySet.add(tier);
        const height = info ? info.height : 0;
        if (!rarest || tier > rarest.tier) rarest = { tier, height, name: RARITIES[tier] };
      }
      if (SATRIBUTE_LABELS[key]) satributeSet.add(SATRIBUTE_LABELS[key]);
    }
    if (info) {
      if (info.tier >= 1) raritySet.add(info.tier);
      for (const tag of info.satributes) satributeSet.add(tag);
      if (!rarest || info.tier > rarest.tier) rarest = { tier: info.tier, height: info.height, name: RARITIES[info.tier] };
      if (!oldest || info.height < oldest.height) oldest = { height: info.height, sat: String(sampleSat), rarity: RARITIES[info.tier] };
    }
  };

  for (const item of items) {
    const category = formatCategory(item.contentType, item.recursive, item.brc20);
    formats.set(category, 1 + (formats.get(category) || 0));
    if (category === 'Recursive / HTML') recursiveCount++;
    if (item.brc20 || category === 'BRC-20 / Protocol') brc20Count++;
    if (item.satsName && satsNames.length < 3) satsNames.push(item.satsName);
    if (item.collectionName) collections.set(item.collectionName, 1 + (collections.get(item.collectionName) || 0));

    if (item.number != null) {
      if (item.number < 0 || item.cursedCharm) {
        cursed++;
        if (!lowestCursed || item.number < lowestCursed.number) {
          lowestCursed = {
            number: item.number,
            id: item.id,
            contentType: item.contentType,
            contentUrl: item.contentUrl,
            collectionName: item.collectionName
          };
        }
      } else if (!lowest || item.number < lowest.number) {
        lowest = {
          number: item.number,
          id: item.id,
          contentType: item.contentType,
          contentUrl: item.contentUrl,
          collectionName: item.collectionName
        };
      }
    } else if (item.cursedCharm) {
      cursed++;
    }

    absorbApiSatributes(item.satributes || [], item.sat);
  }

  for (const [name, meta] of collectionMeta) {
    if (meta.count > 0) {
      collections.set(name, Math.max(collections.get(name) || 0, meta.count));
    }
  }

  for (const sub of subsetPreviews) {
    if (sub.number != null && sub.number >= 0 && (!lowest || sub.number < lowest.number)) {
      lowest = {
        number: sub.number,
        id: sub.id,
        contentType: sub.contentType,
        contentUrl: sub.contentUrl,
        collectionName: sub.collectionName
      };
    }
  }

  for (const group of rareSatGroups) {
    const ranges = Array.isArray(group.ranges) ? group.ranges : [];
    let firstSat = null;
    for (const pair of ranges) {
      if (!Array.isArray(pair) || pair.length < 2) continue;
      if (firstSat == null) firstSat = pair[0];
      rareSatCount += Math.max(0, Number(pair[1]) - Number(pair[0]));
    }
    absorbApiSatributes(group.satributes || [], firstSat);
  }

  const colScore = ([name, count]) => {
    const meta = collectionMeta.get(name);
    const floor = meta?.floorSats || 0;
    const volume = meta?.volumeSats || 0;
    const mcap = meta?.marketCapSats || 0;
    const holders = meta?.holderCount || 0;
    const known = isKnownCollection(name);

    let effectiveFloor = 0;
    if (floor > 0) {
      if (volume > 0 || known) {
        effectiveFloor = floor;
      } else if (holders >= 400 && mcap >= 50_000_000) {
        effectiveFloor = Math.round(floor * 0.45);
      } else {
        effectiveFloor = Math.round(Math.min(floor, 80_000) * 0.08);
      }
    }

    return {
      heldValue: count * effectiveFloor,
      volume,
      known: Number(known),
      holders,
      mcap,
      count
    };
  };

  const rankedCollections = [...collections].sort((a, b) => {
    const sa = colScore(a);
    const sb = colScore(b);
    if (sb.heldValue !== sa.heldValue) return sb.heldValue - sa.heldValue;
    if (sb.volume !== sa.volume) return sb.volume - sa.volume;
    if (sb.known !== sa.known) return sb.known - sa.known;
    if (sb.count !== sa.count) return sb.count - sa.count;
    if (sb.holders !== sa.holders) return sb.holders - sa.holders;
    if (sb.mcap !== sa.mcap) return sb.mcap - sa.mcap;
    return a[0].localeCompare(b[0]);
  });

  const rankedFormats = [...formats].sort((a, b) => b[1] - a[1]);
  const satributes = SATRIBUTE_ORDER.filter(tag => satributeSet.has(tag));

  const candidateMap = new Map();
  for (const item of items) {
    if (item.id && !candidateMap.has(item.id)) candidateMap.set(item.id, item);
  }
  for (const sub of subsetPreviews) {
    if (sub.id && !candidateMap.has(sub.id)) candidateMap.set(sub.id, sub);
  }

  const colRankIndex = new Map(rankedCollections.map(([name], i) => [name.toLowerCase(), i]));
  const allCandidates = [...candidateMap.values()].sort((a, b) => {
    const ra = a.collectionName ? (colRankIndex.get(a.collectionName.toLowerCase()) ?? 9999) : 9999;
    const rb = b.collectionName ? (colRankIndex.get(b.collectionName.toLowerCase()) ?? 9999) : 9999;
    if (ra !== rb) return ra - rb;
    const vp = visualPriority(a) - visualPriority(b);
    if (vp !== 0) return vp;
    if ((b.floorSats || 0) !== (a.floorSats || 0)) return (b.floorSats || 0) - (a.floorSats || 0);
    return (a.number ?? 1e12) - (b.number ?? 1e12);
  });

  const { previews, previewBackups } = buildPreviewTiles(allCandidates, rankedCollections, hasThumbProxy);

  return {
    provider,
    total,
    partialHoldings: Boolean(partialHoldings),
    formats: rankedFormats,
    collections: rankedCollections.slice(0, 5),
    top: rankedCollections[0] || null,
    rarest,
    oldest,
    lowest,
    lowestCursed,
    cursed,
    recursiveCount,
    brc20Count,
    satsNames,
    rareSatCount,
    satributes,
    previews,
    previewBackups,
    activity2026,
    rarityTiers: [...raritySet].sort((a, b) => a - b)
  };
}

async function readHoldings(address, key, signal) {
  const ordiscanKeys = parseKeyList(process.env.ORDISCAN_API_KEYS, process.env.ORDISCAN_API_KEY);
  const xverseKeys = getXverseKeys(key);
  const unisatKeys = parseKeyList(process.env.UNISAT_API_KEYS, process.env.UNISAT_API_KEY);

  const ordiscanAttempts = [];
  if (ordiscanKeys.length) {
    const start = ordiscanCursor % ordiscanKeys.length;
    ordiscanCursor = (ordiscanCursor + 1) % ordiscanKeys.length;
    for (let i = 0; i < ordiscanKeys.length; i++) {
      const idx = (start + i) % ordiscanKeys.length;
      ordiscanAttempts.push({
        label: ordiscanKeys.length > 1 ? `ordiscan #${idx + 1}` : 'ordiscan',
        apiKey: ordiscanKeys[idx],
        fn: fetchFromOrdiscan
      });
    }
  }

  const xverseAttempts = orderActiveFirst(
    xverseKeys.map((apiKey, i) => ({
      label: xverseKeys.length > 1 ? `xverse #${i + 1}` : 'xverse',
      apiKey,
      fn: fetchFromXverse
    }))
  );

  const unisatAttempts = orderActiveFirst(
    unisatKeys.map((apiKey, i) => ({
      label: unisatKeys.length > 1 ? `unisat #${i + 1}` : 'unisat',
      apiKey,
      fn: fetchFromUnisat
    }))
  );

  const preferXverse = String(process.env.ORDINALS_PRIMARY || '').trim().toLowerCase() === 'xverse';
  const attempts = preferXverse
    ? [...xverseAttempts, ...orderActiveFirst(ordiscanAttempts), ...unisatAttempts]
    : [...orderActiveFirst(ordiscanAttempts), ...xverseAttempts, ...unisatAttempts];

  if (!attempts.length) {
    console.warn('[Ordinals Wrapped] No Ordinals API keys found. Make sure .env sits next to data.mjs.');
    return null;
  }

  const hasThumbProxy = xverseKeys.length > 0;
  for (const attempt of attempts) {
    try {
      const fetched = await attempt.fn(address, attempt.apiKey, signal);
      if (fetched) {
        const summary = summarizeHoldings(fetched, hasThumbProxy);
        const topList = summary.collections.slice(0, 4).map(([name, c]) => `${name} (${c})`).join(', ') || 'none';
        console.log(
          `[Ordinals Wrapped] Loaded ${summary.total} inscriptions (${fetched.items.length} scanned across ${fetched.pages || 1}p) via ${attempt.label}` +
          ` · top: ${topList} · rarest: ${summary.rarest?.name || 'none'}`
        );
        return summary;
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      noteKeyFailure(attempt.apiKey, attempt.label, error);
      console.warn(`[Ordinals Wrapped] ${attempt.label} failed: ${error.message}`);
    }
  }
  return null;
}

async function resolveInscriptionByNumber(num, { key, signal } = {}) {
  // 1) Ordiscan single-inscription endpoint (accepts inscription number directly)
  const ordiscanKeys = orderActiveFirst(
    parseKeyList(process.env.ORDISCAN_API_KEYS, process.env.ORDISCAN_API_KEY).map((apiKey, i) => ({
      label: `ordiscan #${i + 1}`,
      apiKey
    }))
  );
  for (const entry of ordiscanKeys) {
    try {
      const res = await getJson(
        `https://api.ordiscan.com/v1/inscription/${num}`,
        signal,
        { Authorization: `Bearer ${entry.apiKey}` },
        7000
      );
      const d = res?.data;
      const id = d?.inscription_id || d?.id;
      if (id && INSCRIPTION_ID_RE.test(id)) {
        return {
          id,
          number: parseNumber(d.inscription_number ?? d.number) ?? num,
          sat: parseSatString(d.sat),
          contentType: String(d.content_type || 'image/webp'),
          contentUrl: d.content_url || `https://ordiscan.com/content/${id}`
        };
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      noteKeyFailure(entry.apiKey, entry.label, error);
    }
  }

  // 2) Xverse single-inscription endpoint
  const xverseEntries = orderActiveFirst(
    getXverseKeys(key).map((apiKey, i) => ({ label: `xverse #${i + 1}`, apiKey }))
  );
  for (const entry of xverseEntries) {
    try {
      const d = await getJson(
        `https://api.secretkeylabs.io/v1/inscriptions/${num}`,
        signal,
        { 'x-api-key': entry.apiKey, Accept: '*/*' },
        7000
      );
      const id = d?.id || d?.inscriptionId;
      if (id && INSCRIPTION_ID_RE.test(id)) {
        return {
          id,
          number: parseNumber(d.number ?? d.inscriptionNumber) ?? num,
          sat: parseSatString(d.sat),
          contentType: String(d.effectiveContentType || d.contentType || 'image/webp'),
          contentUrl: d.contentUrl || d.renderUrl || `https://ordinals.com/content/${id}`
        };
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      noteKeyFailure(entry.apiKey, entry.label, error);
    }
  }

  // 3) UniSat single-inscription endpoint
  const unisatKeys = orderActiveFirst(
    parseKeyList(process.env.UNISAT_API_KEYS, process.env.UNISAT_API_KEY).map((apiKey, i) => ({
      label: `unisat #${i + 1}`,
      apiKey
    }))
  );
  for (const entry of unisatKeys) {
    try {
      const res = await getJson(
        `https://open-api.unisat.io/v1/indexer/inscription/info/${num}`,
        signal,
        { Authorization: `Bearer ${entry.apiKey}` },
        7000
      );
      const d = res?.data;
      const id = d?.inscriptionId;
      if (id && INSCRIPTION_ID_RE.test(id)) {
        return {
          id,
          number: parseNumber(d.inscriptionNumber) ?? num,
          sat: parseSatString(d.sat),
          contentType: String(d.contentType || 'image/webp'),
          contentUrl: `https://ordinals.com/content/${id}`
        };
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      noteKeyFailure(entry.apiKey, entry.label, error);
    }
  }

  // 4) Hiro & ordinals.com public fallbacks
  try {
    const hiro = await getJson(`https://api.hiro.so/ordinals/v1/inscriptions/${num}`, signal, undefined, 7000);
    if (hiro?.id && INSCRIPTION_ID_RE.test(hiro.id)) {
      return {
        id: hiro.id,
        number: parseNumber(hiro.number) ?? num,
        sat: parseSatString(hiro.sat_ordinal),
        contentType: String(hiro.content_type || 'image/webp'),
        contentUrl: `https://ordinals.com/content/${hiro.id}`
      };
    }
  } catch (error) {
    if (signal?.aborted) throw error;
  }

  try {
    const meta = await getJson(`https://ordinals.com/r/inscription/${num}`, signal, undefined, 7000);
    if (meta?.id && INSCRIPTION_ID_RE.test(meta.id)) {
      return {
        id: meta.id,
        number: parseNumber(meta.number) ?? num,
        sat: parseSatString(meta.sat),
        contentType: String(meta.content_type || 'image/webp'),
        contentUrl: `https://ordinals.com/content/${meta.id}`
      };
    }
  } catch (error) {
    if (signal?.aborted) throw error;
  }

  return { id: null, number: num, sat: null, contentType: 'image/webp', contentUrl: null };
}

async function readRutherford(key, signal) {
  const resolvedCents = await Promise.all(
    RUTHERFORD_FEATURED_NUMBERS.map(async num => {
      const info = await resolveInscriptionByNumber(num, { key, signal });
      return {
        ...info,
        collectionName: 'CENTS',
        contentUrl: info.contentUrl || (info.id ? `https://ordinals.com/content/${info.id}` : null)
      };
    })
  );

  let rarest = null;
  let oldest = null;
  let lowest = null;
  const raritySet = new Set();
  const satributeSet = new Set();

  for (const item of resolvedCents) {
    if (item.number != null && (!lowest || item.number < lowest.number)) {
      lowest = {
        number: item.number,
        id: item.id,
        contentType: item.contentType,
        contentUrl: item.contentUrl,
        collectionName: 'CENTS'
      };
    }
    const info = item.sat != null ? satInfo(item.sat) : null;
    if (info) {
      if (info.tier >= 1) raritySet.add(info.tier);
      for (const tag of info.satributes) satributeSet.add(tag);
      if (!rarest || info.tier > rarest.tier) {
        rarest = { tier: info.tier, height: info.height, name: RARITIES[info.tier] };
      }
      if (!oldest || info.height < oldest.height) {
        oldest = { height: info.height, sat: String(item.sat), rarity: RARITIES[info.tier] };
      }
    }
  }

  const previews = resolvedCents.map(item => formatPreviewEntry(item, false));
  const okCount = previews.filter(p => p.id).length;
  console.log(`[Ordinals Wrapped] Loaded Rutherford Chang CENTS wallet (${okCount}/4 featured Cents resolved)`);

  return {
    rutherford: true,
    through: Math.min(Date.now(), END * 1000 - 1),
    transactions: 0,
    fees: 0,
    spends: 0,
    first: null,
    peakFee: null,
    months: Array(12).fill(0),
    complete: true,
    holdings: {
      provider: 'ordinals',
      total: 1001,
      partialHoldings: false,
      formats: [['Digital Art', 1001]],
      collections: [['CENTS', 1000]],
      top: ['CENTS', 1000],
      rarest: rarest || { tier: 0, height: 834000, name: 'Common' },
      oldest,
      lowest,
      lowestCursed: null,
      cursed: 0,
      recursiveCount: 0,
      brc20Count: 0,
      satsNames: [],
      rareSatCount: raritySet.size,
      satributes: SATRIBUTE_ORDER.filter(tag => satributeSet.has(tag)),
      previews,
      previewBackups: [],
      activity2026: null,
      rarityTiers: [...raritySet].sort((a, b) => a - b)
    }
  };
}

async function readSatoshi(signal) {
  let tributes = null;
  try {
    const { data: info } = await fetchExplorerJson(`/address/${SATOSHI_ADDRESS}`, signal, 0, 6000);
    if (typeof info?.chain_stats?.tx_count === 'number') {
      tributes = Math.max(0, info.chain_stats.tx_count - 1);
    }
  } catch (error) {
    if (signal?.aborted) throw error;
  }
  return {
    satoshi: true,
    through: Math.min(Date.now(), END * 1000 - 1),
    tributes,
    transactions: 0,
    fees: 0,
    spends: 0,
    first: GENESIS_TIME,
    peakFee: null,
    months: Array(12).fill(0),
    complete: true,
    holdings: {
      provider: 'genesis',
      total: 0,
      partialHoldings: false,
      formats: [],
      collections: [],
      top: null,
      rarest: { name: 'Mythic', tier: 5, height: 0 },
      oldest: { height: 0, sat: '0', rarity: 'Mythic' },
      lowest: null,
      lowestCursed: null,
      cursed: 0,
      recursiveCount: 0,
      brc20Count: 0,
      satsNames: [],
      rareSatCount: 1,
      satributes: ['Nakamoto', 'Vintage'],
      previews: [],
      previewBackups: [],
      activity2026: null,
      rarityTiers: [5]
    }
  };
}

export async function wrapAddress(address, { signal, key } = {}) {
  const cached = getCached(address);
  if (cached) {
    console.log(`[Ordinals Wrapped] Cache hit for ${address.slice(0, 10)}…`);
    return cached;
  }

  if (address === SATOSHI_ADDRESS) {
    const satoshiData = await readSatoshi(signal);
    setCached(address, satoshiData, CACHE_TTL_MS);
    return satoshiData;
  }

  if (address === RUTHERFORD_ADDRESS) {
    const rutherfordData = await readRutherford(key, signal);
    const hasAllImages = rutherfordData.holdings.previews.every(p => Boolean(p.id));
    setCached(address, rutherfordData, hasAllImages ? THUMB_TTL_MS : PARTIAL_CACHE_TTL_MS);
    return rutherfordData;
  }

  const [activity, holdings] = await Promise.all([readActivity(address, key, signal), readHoldings(address, key, signal)]);
  const payload = {
    through: Math.min(Date.now(), END * 1000 - 1),
    holdings,
    ...activity
  };
  setCached(address, payload, holdings ? CACHE_TTL_MS : PARTIAL_CACHE_TTL_MS);
  return payload;
}