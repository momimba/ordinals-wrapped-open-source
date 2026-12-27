import { drawStamp, paintField } from './art.js';
import {
  chapters, decorate, eraSamples, example, fmt, fmtInscription,
  grailMeta, identity, months, rarityMeta, satEra
} from './story.js';
import { makePoster } from './poster.js';

const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 700px)');
const hoverCapable = matchMedia('(hover: hover) and (pointer: fine)');
const field = $('field');
const viewer = $('viewer');
const player = $('player');
const chapter = $('chapter');
const themeColor = document.querySelector('meta[name=theme-color]');

const SATOSHI_ADDRESS = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa';
const RUTHERFORD_ADDRESS = 'bc1pxuqhmyx0tquaqz8dvfenwmk6g8ztj2axarnetc7s5y9x3s6wj49qzpufdc';
const TAPROOT_RE = /^bc1p[023456789acdefghjklmnpqrstuvwxyz]{58}$/;
const LOAD_STEPS = [
  'Scanning 2026 mempool moves…',
  'Indexing your inscriptions…',
  'Hunting Block 9 & exotic sats…',
  'Checking for cursed relics…',
  'Sealing your collector pack…'
];

const LOAD_FACTS = [
  'Block 0’s coinbase carries The Times headline from January 3, 2009 — and its 50 BTC can never be spent.',
  'Every Bitcoin splits into 100,000,000 satoshis, each tracked individually by Ordinal theory.',
  'Cursed inscriptions carry negative numbers — etched before the Jubilee upgrade standardized numbering.',
  'Block 9 sats are the oldest circulating bitcoins on earth, mined by Satoshi Nakamoto in January 2009.',
  'Sub-100k inscriptions were etched in Ordinals’ opening weeks, long before mainstream collections arrived.',
  'Recursive inscriptions pull code and artwork from other inscriptions already stored permanently on Bitcoin.'
];

const SATOSHI_STEPS = [
  'Wait… checking block height 0…',
  'Hold on. You actually pasted Satoshi’s address.',
  'Scanning 17 years of untouched sats…',
  'Zero spent. Thousands of tributes incoming…',
  'He really never moved a single sat.'
];

const SATOSHI_FACTS = [
  'Block 0’s coinbase carries The Times headline from Jan 3, 2009 — and its 50 BTC reward is mathematically unspendable.',
  'People still send tribute sats to this address every day, knowing they will never leave.'
];

const RUTHERFORD_STEPS = [
  'Opening Rutherford Chang’s artist vault…',
  'Loading 1,000 preserved CENTS…',
  'Retrieving featured copper pennies…',
  'Preparing the artist archive…'
];

const RUTHERFORD_FACTS = [
  'Rutherford Chang photographed 10,000 pre-1982 copper pennies, inscribed them on Bitcoin, and smelted the physical coins into a 31 kg copper cube.',
  'A 4 MB 3D scan of the smelted copper cube fills the entirety of Bitcoin Block #839,969.'
];

let index = 0;
let deck = [];
let report = null;
let pending = null;
let entry = $('address');
let playing = false;
let holdPaused = false;
let stepTimer;
let clock = 0;
let remaining = 0;
let gesture = null;
let shareRevision = 0;
let shareFile = null;
let shareHandle = '';
let handleDebounce = null;
let copyResetTimer = 0;
let packOpened = false;
let packIndex = 0;

let loadUI = null;
let loadPct = 0;
let loadRaf = 0;
let loadStart = 0;
let loadStepTimer = 0;
let loadFactTimer = 0;
let loadStepIdx = 0;
let loadFactIdx = 0;
const defaultLoadTitle = $('loading-title')?.textContent || 'Reading the chain.';

// Keep event hooks local in this source-only release; no analytics are sent.
function track() {}

function reportMode(data = report) {
  if (!data) return 'unknown';
  if (data.satoshi) return 'satoshi';
  if (data.rutherford) return 'rutherford';
  if (data.example) return 'example';
  return 'regular';
}

function paintExterior(palette, style) {
  paintField(field, palette, style, phone.matches ? 330 : 645, phone.matches ? 500 : 444);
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

/* ── Luminous Unwrap Button & Particle Burst Transition ── */
function enhanceUnwrapButton() {
  const form = $('address-form');
  if (!form) return null;
  form.classList.add('unwrap-form');
  const btn = form.querySelector('button[type="submit"]');
  if (!btn || btn.classList.contains('unwrap-btn')) return btn;

  const label = btn.textContent.trim() || 'Unwrap my year';
  btn.classList.add('unwrap-btn');
  btn.innerHTML = `
    <span class="unwrap-aura" aria-hidden="true"></span>
    <span class="unwrap-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
    <span class="unwrap-label">${label}</span>
  `;

  btn.addEventListener('pointermove', event => {
    if (!hoverCapable.matches || reduced.matches) return;
    const rect = btn.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    btn.style.setProperty('--bx', `${x.toFixed(1)}%`);
    btn.style.setProperty('--by', `${y.toFixed(1)}%`);
  });
  return btn;
}

function spawnUnwrapBurst(originEl, goldTheme = false) {
  if (reduced.matches || !originEl) return;
  const rect = originEl.getBoundingClientRect();
  if (!rect.width && !rect.height) return;

  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const layer = document.createElement('div');
  layer.className = 'unwrap-burst-layer';
  layer.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('span');
  ring.className = 'unwrap-burst-ring';
  ring.style.left = `${cx}px`;
  ring.style.top = `${cy}px`;
  if (goldTheme) ring.dataset.gold = 'true';
  layer.append(ring);

  const palette = goldTheme
    ? ['#fff8d6', '#f5c542', '#ffd86b', '#f7931a', '#ffffff']
    : ['#f7931a', '#ffad42', '#f5c542', '#fff3d6', '#ff7b29'];
  const count = phone.matches ? 22 : 30;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    const isDiamond = i % 4 === 0;
    p.className = isDiamond ? 'unwrap-particle diamond' : 'unwrap-particle';

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
    const spreadX = (Math.random() - 0.5) * rect.width * 0.72;
    const spreadY = (Math.random() - 0.5) * rect.height * 0.52;
    const dist = (phone.matches ? 56 : 78) + Math.random() * (phone.matches ? 90 : 140);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - (12 + Math.random() * 24);
    const size = (isDiamond ? 5 : 3) + Math.random() * 4.5;
    const duration = 500 + Math.random() * 320;
    const delay = Math.random() * 75;
    const color = palette[i % palette.length];

    p.style.left = `${cx + spreadX}px`;
    p.style.top = `${cy + spreadY}px`;
    p.style.width = `${size.toFixed(1)}px`;
    p.style.height = `${size.toFixed(1)}px`;
    p.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    p.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    p.style.setProperty('--dur', `${Math.round(duration)}ms`);
    p.style.setProperty('--del', `${Math.round(delay)}ms`);
    p.style.setProperty('--col', color);
    layer.append(p);
  }

  document.body.append(layer);
  setTimeout(() => layer.remove(), 960);
}

function resetTransitions() {
  $('home')?.classList.remove('exiting');
  $('loading')?.classList.remove('entering');
  $('address-form')?.classList.remove('launching');
}

// The public source release ships without the production soundtrack.
/* ── Loading Screen ── */
function ensureLoadingUI() {
  if (loadUI) return loadUI;
  const host = $('loading')?.querySelector('div') || $('loading');
  const cancelBtn = $('cancel');
  if (!host) return null;

  const origP = host.querySelector(':scope > p');
  if (origP) origP.hidden = true;

  const wrap = document.createElement('div');
  wrap.className = 'load-progress-wrap';
  wrap.innerHTML = `
    <div class="load-meta">
      <span class="load-status" id="load-status" role="status">${LOAD_STEPS[0]}</span>
      <span class="load-pct" id="load-pct">0%</span>
    </div>
    <div class="load-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Reading Bitcoin chain">
      <span class="load-fill" id="load-fill"></span>
      <span class="load-coin" id="load-coin" aria-hidden="true"><span>₿</span></span>
    </div>
  `;

  const trivia = document.createElement('aside');
  trivia.className = 'load-trivia';
  trivia.innerHTML = `
    <small id="load-trivia-kicker">Meanwhile on Bitcoin</small>
    <p id="load-fact">${LOAD_FACTS[0]}</p>
  `;

  if (cancelBtn && cancelBtn.parentElement === host) {
    host.insertBefore(wrap, cancelBtn);
    host.insertBefore(trivia, cancelBtn);
  } else {
    host.append(wrap, trivia);
  }

  loadUI = {
    status: wrap.querySelector('#load-status'),
    pct: wrap.querySelector('#load-pct'),
    bar: wrap.querySelector('.load-bar'),
    fill: wrap.querySelector('#load-fill'),
    coin: wrap.querySelector('#load-coin'),
    kicker: trivia.querySelector('#load-trivia-kicker'),
    fact: trivia.querySelector('#load-fact')
  };
  return loadUI;
}

function setLoadProgress(value) {
  const ui = ensureLoadingUI();
  if (!ui) return;
  loadPct = Math.max(0, Math.min(100, value));
  const rounded = Math.round(loadPct);
  ui.pct.textContent = `${rounded}%`;
  ui.bar.setAttribute('aria-valuenow', String(rounded));
  ui.bar.style.setProperty('--pct', `${loadPct.toFixed(2)}%`);
  ui.coin.style.setProperty('--roll', `${(loadPct * 7.2).toFixed(1)}deg`);
}

function stopLoading() {
  cancelAnimationFrame(loadRaf);
  clearInterval(loadStepTimer);
  clearInterval(loadFactTimer);
  loadRaf = 0;
  loadStepTimer = 0;
  loadFactTimer = 0;
}

function startLoading(mode = 'default') {
  const ui = ensureLoadingUI();
  stopLoading();
  if (!ui) return;
  const isSatoshi = mode === 'satoshi' || mode === true;
  const isRutherford = mode === 'rutherford';
  const steps = isSatoshi ? SATOSHI_STEPS : isRutherford ? RUTHERFORD_STEPS : LOAD_STEPS;
  const facts = isSatoshi ? SATOSHI_FACTS : isRutherford ? RUTHERFORD_FACTS : LOAD_FACTS;
  const titleEl = $('loading-title');
  if (titleEl) {
    titleEl.textContent = isSatoshi
      ? 'Wait a second…'
      : isRutherford
        ? 'In loving memory.'
        : defaultLoadTitle;
  }
  ui.kicker.textContent = isSatoshi
    ? 'Genesis block · #0'
    : isRutherford
      ? 'Rutherford Chang · 1979–2025'
      : 'Meanwhile on Bitcoin';

  loadPct = 0;
  loadStart = performance.now();
  loadStepIdx = 0;
  loadFactIdx = isSatoshi || isRutherford ? 0 : Math.floor(Math.random() * facts.length);
  ui.status.textContent = steps[0];
  ui.fact.textContent = facts[loadFactIdx];
  ui.fact.classList.remove('swap');
  setLoadProgress(2);

  if (!reduced.matches) {
    const tickLoad = now => {
      const elapsed = Math.max(0, now - loadStart);
      const target = isSatoshi
        ? Math.min(92, 2 + (elapsed / 5200) * 90)
        : 88 * (1 - Math.exp(-elapsed / 4200));
      setLoadProgress(Math.max(loadPct, target));
      loadRaf = requestAnimationFrame(tickLoad);
    };
    loadRaf = requestAnimationFrame(tickLoad);
  } else {
    setLoadProgress(50);
  }

  loadStepTimer = setInterval(() => {
    loadStepIdx = Math.min(steps.length - 1, loadStepIdx + 1);
    ui.status.textContent = steps[loadStepIdx];
  }, isSatoshi ? 1050 : 1850);

  loadFactTimer = setInterval(() => {
    loadFactIdx = (loadFactIdx + 1) % facts.length;
    ui.fact.classList.add('swap');
    setTimeout(() => {
      if (!loadFactTimer) return;
      ui.fact.textContent = facts[loadFactIdx];
      ui.fact.classList.remove('swap');
    }, 180);
  }, isSatoshi ? 2750 : 3600);
}

function finishLoading(mode = 'default') {
  const ui = ensureLoadingUI();
  stopLoading();
  const isSatoshi = mode === 'satoshi' || mode === true;
  const isRutherford = mode === 'rutherford';
  if (!ui || reduced.matches) {
    setLoadProgress(100);
    return Promise.resolve();
  }
  ui.status.textContent = isSatoshi
    ? 'Block 0 decoded — ready to unwrap.'
    : isRutherford
      ? 'Artist vault ready.'
      : 'Pack sealed — ready to unwrap.';
  const from = loadPct;
  const start = performance.now();
  const duration = 340;
  return new Promise(resolve => {
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setLoadProgress(from + (100 - from) * eased);
      if (t < 1) {
        loadRaf = requestAnimationFrame(step);
      } else {
        setTimeout(resolve, 210);
      }
    }
    loadRaf = requestAnimationFrame(step);
  });
}

/* ── Share Modal Helpers ── */
function setCopyButtonState(copied) {
  const btn = $('copy-image');
  if (!btn) return;
  clearTimeout(copyResetTimer);
  if (copied) {
    btn.dataset.copied = 'true';
    btn.innerHTML = `<svg class="btn-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 13 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Copied</span>`;
    copyResetTimer = setTimeout(() => setCopyButtonState(false), 2000);
  } else {
    delete btn.dataset.copied;
    btn.textContent = 'Copy image';
  }
}

function ensureShareHandleInput() {
  let input = $('share-handle');
  if (input) return input;
  const actions = $('share-dialog')?.querySelector('.share-actions');
  if (!actions) return null;
  const wrap = document.createElement('label');
  wrap.className = 'share-handle';
  wrap.innerHTML = `
    <span class="sr-only">Optional name or handle for your card</span>
    <input id="share-handle" type="text" maxlength="24" autocomplete="off" spellcheck="false" placeholder="Add name or handle (optional)">
  `;
  const firstBtn = actions.querySelector('#download') || actions.querySelector('.button');
  if (firstBtn) actions.insertBefore(wrap, firstBtn);
  else actions.append(wrap);
  input = wrap.querySelector('input');
  input.value = shareHandle;
  input.addEventListener('input', () => {
    shareHandle = input.value;
    setCopyButtonState(false);
    clearTimeout(handleDebounce);
    handleDebounce = setTimeout(() => {
      if ($('share-dialog').open) renderSharePoster();
    }, 180);
  });
  return input;
}

function countUp() {
  const item = chapter.querySelector('.count');
  if (!item || reduced.matches) return;
  const from = item.dataset.from != null ? Number(item.dataset.from) : 0;
  const target = Number(item.dataset.value);
  const suffix = item.dataset.partial === 'true' ? '+' : '';
  const decimals = Number(item.dataset.decimals || 0);
  const plain = item.dataset.plain === 'true';
  const formatNum = value => (
    decimals ? value.toFixed(decimals) : plain ? String(Math.round(value)) : fmt(Math.round(value))
  );
  const start = performance.now() + 155;
  item.textContent = formatNum(from) + suffix;
  function frame(now) {
    if (!item.isConnected || item.dataset.locked === 'true') return;
    const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 1300));
    const eased = 1 - (1 - progress) ** 3.5;
    const current = from + (target - from) * eased;
    item.textContent = formatNum(current) + suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ── Multi-Card Booster Pack & Stack Navigation ── */
function selectPackCard(nextIdx, updateBackdrop = true) {
  const part = deck[index];
  const cards = part?.cards;
  if (!cards?.length) return;
  const clamped = Math.max(0, Math.min(cards.length - 1, nextIdx));
  packIndex = clamped;
  const card = cards[clamped];

  const scene = chapter.querySelector('[data-pack-state]');
  if (scene) {
    const kickerEl = scene.querySelector('[data-pack-kicker]');
    const titleEl = scene.querySelector('[data-pack-title]');
    const subhintEl = scene.querySelector('[data-pack-subhint]');
    if (kickerEl) kickerEl.textContent = `#${card.rank} · ${card.kicker}`;
    if (titleEl) titleEl.textContent = card.heading;
    if (subhintEl) {
      subhintEl.textContent = card.subhint || (
        card.grand
          ? 'Grand pull · Tap to flip · Share below'
          : 'Tap to flip · Swipe for next'
      );
    }

    const stage = scene.querySelector('.pack-stage');
    if (stage) {
      stage.dataset.foil = card.foil;
      if (card.grand) stage.dataset.grand = 'true';
      else delete stage.dataset.grand;
    }

    scene.querySelectorAll('[data-deck-card]').forEach((el, i) => {
      const diff = i - clamped;
      let pos = 'active';
      if (diff < 0) pos = 'discarded';
      else if (diff === 1) pos = 'next-1';
      else if (diff === 2) pos = 'next-2';
      else if (diff >= 3) pos = 'next-3';
      el.dataset.pos = pos;
      el.setAttribute('aria-hidden', diff !== 0 ? 'true' : 'false');
      const foilBtn = el.querySelector('.foil');
      if (foilBtn) {
        foilBtn.tabIndex = diff === 0 ? 0 : -1;
        if (diff !== 0 && foilBtn.getAttribute('aria-expanded') === 'true') {
          foilBtn.setAttribute('aria-expanded', 'false');
          foilBtn.querySelector('.back')?.setAttribute('aria-hidden', 'true');
        }
      }
    });

    scene.querySelectorAll('[data-pack-dot]').forEach((dot, i) => {
      dot.setAttribute('aria-current', i === clamped ? 'true' : 'false');
    });
    const prevBtn = scene.querySelector('[data-pack-prev]');
    const nextBtn = scene.querySelector('[data-pack-next]');
    if (prevBtn) prevBtn.disabled = clamped === 0;
    if (nextBtn) nextBtn.disabled = clamped === cards.length - 1;
  }

  if (updateBackdrop && packOpened) {
    viewer.dataset.foil = card.foil;
    themeColor.content = getComputedStyle(viewer).getPropertyValue('--paper').trim();
    if (!phone.matches) paintExterior(card.palette, 'ripple');
  }
}

function ripPack(scene) {
  if (!scene || scene.dataset.packState !== 'sealed') return;
  packOpened = true;
  packIndex = 0;
  track('pack_ripped', { type: reportMode() });
  selectPackCard(0, true);
  if (reduced.matches) {
    scene.dataset.packState = 'open';
    return;
  }
  scene.dataset.packState = 'ripping';
  setTimeout(() => {
    if (scene.isConnected) scene.dataset.packState = 'open';
  }, 540);
}

function setupPack() {
  const scene = chapter.querySelector('[data-pack-state]');
  const pack = chapter.querySelector('[data-pack]');
  const deckEl = chapter.querySelector('[data-pack-deck]');
  if (!scene || !pack) return;

  selectPackCard(packOpened ? packIndex : 0, packOpened);
  if (packOpened) {
    scene.dataset.packState = 'open';
  }

  let drag = null;
  let taps = 0;

  pack.addEventListener('pointerdown', event => {
    if (scene.dataset.packState !== 'sealed') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.stopPropagation();
    const rect = pack.getBoundingClientRect();
    drag = {
      id: event.pointerId,
      startX: event.clientX,
      width: Math.max(120, rect.width),
      progress: 0,
      moved: false
    };
    pack.classList.add('tearing');
    pack.setPointerCapture?.(event.pointerId);
  });

  pack.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id || scene.dataset.packState !== 'sealed') return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 6) drag.moved = true;
    const progress = Math.min(1, Math.max(0, Math.abs(dx) / (drag.width * 0.68)));
    drag.progress = progress;
    pack.style.setProperty('--tear', progress.toFixed(3));
    pack.style.setProperty('--tear-dir', dx < 0 ? '-1' : '1');
    if (progress >= 0.62) {
      drag = null;
      pack.classList.remove('tearing');
      pack.style.setProperty('--tear', '1');
      ripPack(scene);
    }
  });

  const endDrag = event => {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved, progress } = drag;
    drag = null;
    pack.classList.remove('tearing');
    if (scene.dataset.packState !== 'sealed') return;

    if (progress >= 0.34) {
      pack.style.setProperty('--tear', '1');
      ripPack(scene);
      return;
    }

    pack.style.setProperty('--tear', '0');
    if (!moved) {
      taps++;
      if (taps >= 2) {
        ripPack(scene);
      } else {
        pack.classList.remove('nudge');
        void pack.offsetWidth;
        pack.classList.add('nudge');
        const hint = scene.querySelector('[data-pack-hint]');
        if (hint) hint.textContent = 'Swipe across the top — or tap once more to rip!';
      }
    }
  };

  pack.addEventListener('pointerup', endDrag);
  pack.addEventListener('pointercancel', endDrag);
  pack.addEventListener('keydown', event => {
    if (scene.dataset.packState !== 'sealed') return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      ripPack(scene);
    }
  });

  if (deckEl) {
    let swipe = null;
    deckEl.addEventListener('pointerdown', event => {
      if (scene.dataset.packState !== 'open') return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      swipe = { id: event.pointerId, startX: event.clientX, startY: event.clientY };
    });
    deckEl.addEventListener('pointerup', event => {
      if (!swipe || event.pointerId !== swipe.id) return;
      const dx = event.clientX - swipe.startX;
      const dy = event.clientY - swipe.startY;
      swipe = null;
      if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        const part = deck[index];
        const totalCards = part?.cards?.length || 1;
        const target = dx < 0 ? packIndex + 1 : packIndex - 1;
        if (target >= 0 && target < totalCards) {
          selectPackCard(target, true);
        } else {
          deckEl.classList.remove('edge-bounce');
          void deckEl.offsetWidth;
          deckEl.classList.add('edge-bounce');
        }
      }
    });
    deckEl.addEventListener('pointercancel', () => { swipe = null; });
  }
}

function renderProgress() {
  $('progress').innerHTML = deck.map((part, i) => `<button type="button" aria-label="${part.label}" data-slide="${i}"></button>`).join('');
}

function show(i) {
  const part = deck[i];
  if (!part) return;
  holdPaused = false;
  delete player.dataset.paused;
  chapter.dataset.back = i < index;
  index = i;
  viewer.dataset.scene = part.key;
  const activeFoil = part.pack && packOpened && part.cards?.[packIndex]
    ? part.cards[packIndex].foil
    : part.foil;
  const activePalette = part.pack && packOpened && part.cards?.[packIndex]
    ? part.cards[packIndex].palette
    : part.palette;

  if (activeFoil) viewer.dataset.foil = activeFoil;
  else delete viewer.dataset.foil;
  if (part.rarity != null) viewer.dataset.rarity = String(part.rarity);
  else delete viewer.dataset.rarity;
  if (part.grail != null) viewer.dataset.grail = String(part.grail);
  else delete viewer.dataset.grail;

  chapter.innerHTML = part.markup;
  chapter.scrollTop = 0;
  decorate(chapter);
  setupPack();
  $('player-field-layer').hidden = !part.textured;
  if (part.textured) paintField($('player-field'), activePalette, part.field, 350, 510);
  themeColor.content = getComputedStyle(viewer).getPropertyValue('--paper').trim();
  countUp();
  if (!phone.matches) paintExterior(activePalette, part.field);
  remaining = part.duration || 0;
  clock = 0;
  cancelAnimationFrame(stepTimer);
  const sealedPack = Boolean(part.pack && !packOpened);
  const canPlay = playing && !document.hidden && Boolean(remaining) && !sealedPack;
  playing = canPlay;
  Array.from($('progress').children).forEach((button, n) => {
    if (n === index) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
    button.style.setProperty('--progress', n < index || (n === index && !canPlay && !sealedPack) ? 1 : 0);
  });
  $('story-label').textContent = `${part.label} · ${i + 1} of ${deck.length}`;
  $('mobile-prev').disabled = $('desk-prev').disabled = i === 0;
  $('desk-next').disabled = i === deck.length - 1;
  $('advance').textContent = i === deck.length - 1 ? 'Replay' : 'Next';
  $('share').textContent = i === deck.length - 1 ? 'Share recap' : 'Share card';
  if (canPlay) stepTimer = requestAnimationFrame(tick);
}

function tick(now) {
  if (!playing) return;
  if (clock) remaining -= now - clock;
  clock = now;
  if (remaining <= 0) {
    show(index + 1);
    return;
  }
  const part = deck[index];
  if (playing && part.duration) {
    $('progress').children[index].style.setProperty('--progress', Math.max(0, 1 - remaining / part.duration));
    stepTimer = requestAnimationFrame(tick);
  }
}

function setPlaying(next, freeze = false) {
  cancelAnimationFrame(stepTimer);
  holdPaused = false;
  delete player.dataset.paused;
  playing = next && !document.hidden && Boolean(deck[index]?.duration);
  clock = 0;
  if (playing) stepTimer = requestAnimationFrame(tick);
  else if (!freeze) $('progress').children[index]?.style.setProperty('--progress', 1);
}

function holdPause() {
  if (!playing) return;
  holdPaused = true;
  cancelAnimationFrame(stepTimer);
  playing = false;
  clock = 0;
  player.dataset.paused = 'true';
}

function holdResume() {
  if (!holdPaused) return;
  holdPaused = false;
  delete player.dataset.paused;
  if (!document.hidden && deck[index]?.duration && !$('share-dialog').open) {
    playing = true;
    clock = 0;
    stepTimer = requestAnimationFrame(tick);
  }
}

function setExampleEra(year) {
  if (!report?.example || !report.holdings) return;
  const y = Math.min(2026, Math.max(2009, Number(year)));
  const height = eraSamples[y] ?? 0;
  const era = satEra(height);
  setPlaying(false, true);
  report.holdings.oldest = { ...report.holdings.oldest, height };
  deck = chapters(report);
  const oldestIndex = deck.findIndex(part => part.key === 'oldest');
  if (oldestIndex >= 0) index = oldestIndex;
  const timeline = chapter.querySelector('.era-timeline');
  if (timeline) {
    timeline.classList.add('scrubbed');
    timeline.style.setProperty('--pos', `${era.pos}%`);
  }
  const slider = chapter.querySelector('[data-era-slider]');
  if (slider && Number(slider.value) !== y) slider.value = String(y);
  const yearOut = chapter.querySelector('[data-era-year-out]');
  if (yearOut) {
    yearOut.dataset.locked = 'true';
    yearOut.textContent = String(era.year);
  }
  const sr = chapter.querySelector('[data-era-sr]');
  if (sr) sr.textContent = String(era.year);
  const ticket = chapter.querySelector('[data-era-ticket]');
  if (ticket) ticket.textContent = `EPOCH ${era.epoch} · ${era.subsidy} BTC SUBSIDY`;
  const detail = chapter.querySelector('[data-era-detail]');
  if (detail) detail.textContent = `Mined in block ${fmt(height)} — ${era.ageLabel.toLowerCase()}.`;
  chapter.querySelectorAll('[data-era-year]').forEach(btn => {
    if (Number(btn.dataset.eraYear) === era.year) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  });
}

function setExampleGrail(gIndex) {
  if (!report?.example || !report.holdings) return;
  const meta = grailMeta[gIndex];
  if (!meta) return;
  setPlaying(false, true);
  packOpened = false;
  packIndex = 0;
  if (meta.number < 0) {
    report.holdings.cursed = 3;
    report.holdings.lowest = null;
    report.holdings.lowestCursed = {
      number: meta.number,
      id: null,
      contentType: 'image/png',
      contentUrl: null,
      collectionName: meta.collection
    };
  } else {
    report.holdings.cursed = 0;
    report.holdings.lowestCursed = null;
    report.holdings.lowest = {
      number: meta.number,
      id: null,
      contentType: 'image/png',
      contentUrl: null,
      collectionName: meta.collection
    };
  }
  deck = chapters(report);
  const grailIndex = deck.findIndex(part => part.key === 'grail');
  if (grailIndex >= 0) index = grailIndex;
  viewer.dataset.grail = String(gIndex);
  const stampCanvas = chapter.querySelector('.grail-scene canvas[data-stamp]');
  if (stampCanvas) {
    stampCanvas.dataset.stamp = meta.stamp;
    stampCanvas.dataset.ink = meta.ink;
    stampCanvas.dataset.bright = meta.bright;
    drawStamp(stampCanvas, meta.stamp, meta.ink, meta.bright);
  }
  const gNum = fmtInscription(meta.number);
  const tagEl = chapter.querySelector('[data-grail-tag]');
  const numEl = chapter.querySelector('[data-grail-num]');
  const noteEl = chapter.querySelector('[data-grail-note]');
  const metaEl = chapter.querySelector('[data-grail-meta]');
  if (tagEl) tagEl.textContent = meta.tag;
  if (numEl) {
    numEl.textContent = gNum;
    numEl.dataset.length = gNum.length > 9 ? 'long' : 'short';
  }
  if (noteEl) noteEl.textContent = meta.note;
  if (metaEl) metaEl.textContent = meta.collection;
  chapter.querySelectorAll('[data-grail]').forEach(btn => {
    const active = Number(btn.dataset.grail) === gIndex;
    btn.setAttribute('aria-pressed', String(active));
    if (active) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  });
  themeColor.content = getComputedStyle(viewer).getPropertyValue('--paper').trim();
  if (!phone.matches) paintExterior(meta.palette, 'ripple');
}

function open(result, addHistory = true, startKey = null) {
  stopLoading();
  resetTransitions();
  report = result.example ? structuredClone(result) : result;
  packOpened = false;
  packIndex = 0;
  deck = chapters(report);
  const startIndex = startKey ? Math.max(0, deck.findIndex(part => part.key === startKey)) : 0;
  index = startIndex;
  if (report.satoshi) viewer.dataset.satoshi = 'true';
  else delete viewer.dataset.satoshi;
  if (report.rutherford) viewer.dataset.rutherford = 'true';
  else delete viewer.dataset.rutherford;
  const badge = $('example-label');
  badge.hidden = !report.example && !report.satoshi && !report.rutherford;
  badge.textContent = report.satoshi
    ? 'Genesis · Block 0'
    : report.rutherford
      ? 'In Memory · 1979–2025'
      : 'Example';
  renderProgress();
  $('loading').hidden = true;
  $('home').hidden = true;
  viewer.hidden = false;
  document.body.classList.add('watching');
  playing = !reduced.matches;
  show(startIndex);
  chapter.focus({ preventScroll: true });
  if (addHistory) history.pushState({ wrapped: true }, '', '#wrapped');
}

function close(changeHistory = true) {
  setPlaying(false);
  resetTransitions();
  packOpened = false;
  packIndex = 0;
  delete viewer.dataset.satoshi;
  delete viewer.dataset.rutherford;
  delete viewer.dataset.foil;
  delete viewer.dataset.rarity;
  delete viewer.dataset.grail;
  if ($('share-dialog').open) $('share-dialog').close();
  viewer.hidden = true;
  document.body.classList.remove('watching');
  themeColor.content = '#0d0b0a';
  $('home').hidden = false;
  paintExterior('genesis', 'fold');
  entry.focus({ preventScroll: true });
  if (changeHistory && history.state?.wrapped) history.back();
}

function errorMessage(message, invalid = false) {
  const error = $('form-error');
  error.hidden = false;
  error.textContent = message;
  if (invalid) $('address').setAttribute('aria-invalid', 'true');
  $('address').focus();
}

function clearError() {
  $('form-error').hidden = true;
  $('form-error').textContent = '';
  $('address').removeAttribute('aria-invalid');
}

async function submit(event) {
  event.preventDefault();
  clearError();
  const address = $('address').value.trim();
  if (!address) return errorMessage('Paste a Taproot Ordinals address (bc1p…) to continue.', true);

  const isSatoshi = address === SATOSHI_ADDRESS;
  const isRutherford = address.toLowerCase() === RUTHERFORD_ADDRESS;
  const sameCase = address === address.toLowerCase() || address === address.toUpperCase();
  const isTaproot = sameCase && TAPROOT_RE.test(address.toLowerCase());
  if (!isSatoshi && !isTaproot) {
    if (/^(bc1q|[13])/i.test(address)) {
      return errorMessage('Only Taproot Ordinals addresses starting with bc1p… are supported (not bc1q, 1, or 3).', true);
    }
    return errorMessage('Enter a valid Taproot Ordinals address starting with bc1p…', true);
  }
  if (pending) return;

  const loadMode = isSatoshi ? 'satoshi' : isRutherford ? 'rutherford' : 'default';
  const walletType = isSatoshi ? 'satoshi' : isRutherford ? 'rutherford' : 'regular';
  track('unwrap_click', { type: walletType });

  const startedAt = performance.now();
  const minWait = isSatoshi && !reduced.matches ? 5200 : 0;
  const submitBtn = $('address-form')?.querySelector('button[type="submit"]');

  entry = $('address');
  const controller = new AbortController();
  pending = controller;

  const fetchTask = fetch('/api/wrap?' + new URLSearchParams({ address }), {
    signal: controller.signal,
    cache: 'no-store'
  }).then(async response => ({ ok: response.ok, status: response.status, data: await response.json() }));

  let loadingShown = false;
  let fetchDone = false;
  fetchTask.then(() => { fetchDone = true; }, () => { fetchDone = true; });

  if (!reduced.matches) {
    $('address-form')?.classList.add('launching');
    spawnUnwrapBurst(submitBtn || $('address-form'), isSatoshi || isRutherford);
    $('home').classList.add('exiting');
  }

  try {
    if (!reduced.matches) {
      await sleep(340, controller.signal);
    }
    if (pending !== controller) return;

    if (!fetchDone || minWait > 0) {
      loadingShown = true;
      $('home').hidden = true;
      $('home').classList.remove('exiting');
      $('address-form')?.classList.remove('launching');
      $('loading').hidden = false;
      $('loading').classList.add('entering');
      startLoading(loadMode);
      $('loading-title').focus();
    }

    const { ok, status, data } = await fetchTask;
    if (pending !== controller) return;
    if (!ok) {
      stopLoading();
      resetTransitions();
      $('loading').hidden = true;
      $('home').hidden = false;
      errorMessage(data.error, status === 400);
      return;
    }

    const elapsed = performance.now() - startedAt;
    if (minWait > elapsed) await sleep(minWait - elapsed, controller.signal);
    if (pending !== controller) return;
    if (loadingShown) {
      await finishLoading(loadMode);
      if (pending !== controller) return;
    }
    track('unwrap_success', {
      type: reportMode(data),
      has_ordinals: Boolean(data?.holdings?.total > 0)
    });
    open(data);
  } catch {
    if (pending !== controller) return;
    stopLoading();
    resetTransitions();
    $('loading').hidden = true;
    $('home').hidden = false;
    errorMessage('Couldn’t read the chain. Check your connection and try again.');
  } finally {
    if (pending === controller) pending = null;
  }
}

function cancelLookup() {
  const controller = pending;
  pending = null;
  controller?.abort();
  stopLoading();
  resetTransitions();
  $('loading').hidden = true;
  $('home').hidden = false;
  entry.focus();
}

async function renderSharePoster() {
  const part = deck[index];
  if (!part || !report) return;
  const activeCard = part.pack && part.cards?.[packIndex] ? part.cards[packIndex] : null;
  const posterChapter = activeCard
    ? {
        ...part,
        label: activeCard.slotLabel,
        foil: activeCard.foil,
        palette: activeCard.palette,
        poster: activeCard.poster
      }
    : part;

  const revision = ++shareRevision;
  shareFile = null;
  $('download').disabled = true;
  $('copy-image').disabled = true;
  $('share-status').textContent = '';
  try {
    await document.fonts.ready;
    if (revision !== shareRevision) return;
    const preview = await makePoster(posterChapter, report.example, Boolean(report.satoshi), shareHandle, Boolean(report.rutherford));
    if (revision !== shareRevision) return;
    $('poster-preview').replaceChildren(preview);
    const blob = await new Promise(resolve => preview.toBlob(resolve, 'image/png'));
    if (revision !== shareRevision) return;
    if (!blob) throw new Error('Could not export image.');
    const suffix = activeCard ? `${part.key}-${activeCard.rank}` : part.key;
    shareFile = new File([blob], `ordinals-wrapped-2026-${suffix}.png`, { type: 'image/png' });
    $('download').disabled = false;
    $('copy-image').disabled = false;
    $('share-status').textContent = '';
  } catch {
    if (revision === shareRevision) $('share-status').textContent = 'Couldn’t prepare the image. Close and try again.';
  }
}

async function share() {
  setPlaying(false, true);
  setCopyButtonState(false);
  ensureShareHandleInput();
  $('poster-preview').replaceChildren();
  $('share-status').textContent = '';
  $('share-dialog').showModal();
  track('share_open', { slide: deck[index]?.key || 'unknown', type: reportMode() });
  const name = identity(report).name;
  const text = report.satoshi
    ? 'I unwrapped Satoshi Nakamoto’s Genesis address on Ordinals Wrapped 2026. Block 0. Still unspent.'
    : report.rutherford
      ? 'Remembering Rutherford Chang (1979–2025) on Ordinals Wrapped 2026. 1,000 CENTS preserved forever on Bitcoin.'
      : report.example
        ? 'Explore Ordinals Wrapped 2026.'
        : `My 2026 on Bitcoin. Collector type: ${name}.`;
  $('post').href = 'https://x.com/intent/post?' + new URLSearchParams({ text, url: 'https://ordinalswrapped.com/' });
  await renderSharePoster();
}

document.querySelectorAll('.promo[data-preview]').forEach(card => {
  card.addEventListener('pointermove', event => {
    if (!hoverCapable.matches || reduced.matches) return;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--rx', `${((0.5 - py) * 18).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${((px - 0.5) * 22).toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--rx');
    card.style.removeProperty('--ry');
    card.style.removeProperty('--mx');
    card.style.removeProperty('--my');
  });
  card.addEventListener('click', () => {
    if (card.classList.contains('launching')) return;
    entry = card;
    const startKey = card.dataset.preview;
    track('example_open', { source: 'promo', slide: startKey });
    if (reduced.matches) return open(example, true, startKey);
    card.classList.add('launching');
    setTimeout(() => {
      card.classList.remove('launching');
      open(example, true, startKey);
    }, 220);
  });
});

const addressInput = $('address');
if (addressInput) addressInput.placeholder = 'Paste a Taproot address (bc1p…)';
const privacyNote = document.querySelector('.privacy');
if (privacyNote) privacyNote.textContent = 'No wallet connection. Paste any Taproot (bc1p…) Ordinals address.';
enhanceUnwrapButton();

$('address-form').addEventListener('submit', submit);
$('address').addEventListener('input', clearError);
$('cancel').addEventListener('click', cancelLookup);
$('about').addEventListener('click', () => $('info-dialog').showModal());
$('example').addEventListener('click', () => {
  entry = $('example');
  track('example_open', { source: 'button' });
  open(example, true, null);
});
$('exit').addEventListener('click', () => close());
$('desk-prev').addEventListener('click', () => show(index - 1));
$('mobile-prev').addEventListener('click', () => show(index - 1));
$('desk-next').addEventListener('click', () => show(index + 1));
$('advance').addEventListener('click', () => {
  const replay = index === deck.length - 1;
  if (replay) {
    packOpened = false;
    packIndex = 0;
    if (!reduced.matches) playing = true;
  }
  show(replay ? 0 : index + 1);
});
$('share').addEventListener('click', share);
$('share-dialog').addEventListener('close', () => {
  clearTimeout(handleDebounce);
  setCopyButtonState(false);
  $('share-status').textContent = '';
  shareRevision++;
  shareFile = null;
  if (!viewer.hidden) $('share').focus();
});
$('download').addEventListener('click', event => {
  if (!shareFile) return;
  if (event.detail) $('download').blur();
  track('share_download', { slide: deck[index]?.key || 'unknown', type: reportMode() });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(shareFile);
  link.download = shareFile.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 15000);
});
$('copy-image').addEventListener('click', async event => {
  if (!shareFile) return;
  if (event.detail) $('copy-image').blur();
  const revision = shareRevision;
  $('share-status').textContent = '';
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': shareFile })]);
    if (revision === shareRevision) {
      setCopyButtonState(true);
      track('share_copy', { slide: deck[index]?.key || 'unknown', type: reportMode() });
    }
  } catch {
    if (revision === shareRevision) $('share-status').textContent = 'Couldn’t copy the image. You can download it instead.';
  }
});
$('post')?.addEventListener('click', () => {
  track('share_x', { slide: deck[index]?.key || 'unknown', type: reportMode() });
});

player.addEventListener('input', event => {
  const slider = event.target.closest('[data-era-slider]');
  if (slider) setExampleEra(slider.value);
});

player.addEventListener('click', event => {
  const step = event.target.closest('[data-slide]');
  if (step) show(Number(step.dataset.slide));
  const month = event.target.closest('[data-month]');
  if (month) {
    setPlaying(false, true);
    chapter.querySelector('[data-month][aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    month.setAttribute('aria-pressed', 'true');
    const i = Number(month.dataset.month);
    const n = report.months[i];
    $('chart-reading').textContent = `${months[i]} · ${fmt(n)} transaction${n === 1 ? '' : 's'}`;
  }
  const eraBtn = event.target.closest('[data-era-year]');
  if (eraBtn) {
    if (event.detail) eraBtn.blur();
    setExampleEra(eraBtn.dataset.eraYear);
  }
  const grailBtn = event.target.closest('[data-grail]');
  if (grailBtn) {
    if (event.detail) grailBtn.blur();
    setExampleGrail(Number(grailBtn.dataset.grail));
  }
  const rarityBtn = event.target.closest('[data-rarity]');
  if (rarityBtn && report?.example && report.holdings) {
    if (event.detail) rarityBtn.blur();
    const tier = Number(rarityBtn.dataset.rarity);
    const meta = rarityMeta[tier];
    if (!meta) return;
    setPlaying(false, true);
    packOpened = false;
    packIndex = 0;
    report.holdings.rarest = { name: meta.name, tier, height: meta.height };
    report.holdings.rarityTiers = tier >= 1 ? [tier] : [];
    deck = chapters(report);
    const rarityIndex = deck.findIndex(part => part.key === 'rarity');
    if (rarityIndex >= 0) index = rarityIndex;
    viewer.dataset.rarity = String(tier);
    const stampCanvas = chapter.querySelector('.rarity-scene canvas[data-stamp]');
    if (stampCanvas) {
      stampCanvas.dataset.stamp = meta.stamp;
      stampCanvas.dataset.ink = meta.ink;
      stampCanvas.dataset.bright = meta.bright;
      drawStamp(stampCanvas, meta.stamp, meta.ink, meta.bright);
    }
    const titleEl = chapter.querySelector('[data-rarity-title]');
    const noteEl = chapter.querySelector('[data-rarity-note]');
    const blockEl = chapter.querySelector('[data-rarity-block]');
    if (titleEl) titleEl.textContent = meta.name;
    if (noteEl) noteEl.textContent = meta.note;
    if (blockEl) blockEl.textContent = meta.block;
    chapter.querySelectorAll('[data-rarity]').forEach(btn => {
      const active = Number(btn.dataset.rarity) === tier;
      btn.setAttribute('aria-pressed', String(active));
      if (active) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
    themeColor.content = getComputedStyle(viewer).getPropertyValue('--paper').trim();
    if (!phone.matches) paintExterior(meta.palette, 'ripple');
  }

  // Pack navigation controls
  const dotBtn = event.target.closest('[data-pack-dot]');
  if (dotBtn && packOpened) {
    if (event.detail) dotBtn.blur();
    selectPackCard(Number(dotBtn.dataset.packDot), true);
  }
  const packPrev = event.target.closest('[data-pack-prev]');
  if (packPrev && packOpened) {
    if (event.detail) packPrev.blur();
    selectPackCard(packIndex - 1, true);
  }
  const packNext = event.target.closest('[data-pack-next]');
  if (packNext && packOpened) {
    if (event.detail) packNext.blur();
    selectPackCard(packIndex + 1, true);
  }

  const foil = event.target.closest('.foil');
  if (foil) {
    const scene = foil.closest('[data-pack-state]');
    if (scene && scene.dataset.packState !== 'open') return;
    const deckCard = foil.closest('[data-deck-card]');
    if (deckCard && deckCard.dataset.pos !== 'active') return;
    const flipped = foil.getAttribute('aria-expanded') === 'false';
    foil.setAttribute('aria-expanded', flipped);
    foil.querySelector('.back')?.setAttribute('aria-hidden', !flipped);
    setPlaying(!flipped && !reduced.matches, true);
  }
});

chapter.addEventListener('pointerdown', event => {
  if ((event.pointerType === 'mouse' && event.button !== 0) || event.target.closest('button, a, input, [data-pack], [data-pack-deck]')) return;
  gesture = { x: event.clientX, y: event.clientY, pointer: event.pointerId, touch: event.pointerType === 'touch' };
  holdPause();
});
window.addEventListener('pointerup', event => {
  if (!gesture || gesture.pointer !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  const isTouch = gesture.touch;
  gesture = null;
  if (isTouch && Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    const resume = playing || holdPaused;
    holdPaused = false;
    delete player.dataset.paused;
    playing = resume;
    show(index + (dx < 0 ? 1 : -1));
  } else {
    holdResume();
  }
});
window.addEventListener('pointercancel', event => {
  if (!gesture || gesture.pointer !== event.pointerId) return;
  gesture = null;
  holdResume();
});

document.addEventListener('keydown', event => {
  if ($('info-dialog').open || $('share-dialog').open) return;
  if (event.key === 'Escape' && pending) cancelLookup();
  if (viewer.hidden || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === 'Escape') close();
  if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && !event.target.closest('input')) {
    event.preventDefault();
    const part = deck[index];
    if (part?.pack && packOpened && part.cards?.length) {
      const target = event.key === 'ArrowRight' ? packIndex + 1 : packIndex - 1;
      if (target >= 0 && target < part.cards.length) {
        selectPackCard(target, true);
        return;
      }
    }
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  }
  if (event.key === ' ' && !event.target.closest('button, a, input, [data-pack], [data-pack-deck]')) {
    event.preventDefault();
    setPlaying(!playing, true);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPlaying(false, true);
});
phone.addEventListener('change', () => {
  const part = !viewer.hidden && deck[index];
  const activePalette = part?.pack && packOpened && part.cards?.[packIndex]
    ? part.cards[packIndex].palette
    : part?.palette;
  paintExterior(activePalette || 'genesis', part ? part.field : 'fold');
});
addEventListener('popstate', () => {
  if (history.state?.wrapped && report && viewer.hidden) open(report, false);
  else if (!history.state?.wrapped && !viewer.hidden) close(false);
});

paintExterior('genesis', 'fold');
drawStamp($('promo-stamp'));
if (new URLSearchParams(location.search).has('example')) {
  entry = $('example');
  open(example);
}