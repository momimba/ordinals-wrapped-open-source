import { drawHalftone, drawStamp, drawTile, paintField } from './art.js';
import { fmt, fmtInscription, isBlankImage, months } from './story.js';

const themes = {
  intro: ['#0d0b0a', '#ffffff', '#f7931a'],
  first: ['#f5f1e8', '#0a0a0a', '#c26500'],
  moves: ['#f7931a', '#0a0a0a', '#2b1600'],
  fees: ['#140b08', '#fff4ee', '#ff6b47'],
  peakfee: ['#fff1e6', '#0a0a0a', '#d93814'],
  collection: ['#0d1321', '#f2f6ff', '#78a8ff'],
  grail: ['#13091f', '#faf5ff', '#c084fc'],
  oldest: ['#efe6d5', '#120e0a', '#b85600'],
  rarity: ['#160e06', '#fff4e4', '#f7931a'],
  identity: ['#e6ecf5', '#0a0a0a', '#b85e00'],
  recap: ['#ffffff', '#0a0a0a', '#c26500']
};

const grailThemes = {
  0: ['#13091f', '#faf5ff', '#c084fc'],
  1: ['#120e06', '#fcf7eb', '#f5c542'],
  2: ['#071611', '#ecfdf5', '#34d399'],
  3: ['#0b1222', '#f2f6ff', '#78a8ff'],
  4: ['#160e06', '#fff4e4', '#f7931a'],
  5: ['#121418', '#eef1f6', '#b4bcc9']
};

const rarityThemes = {
  0: ['#121418', '#eef1f6', '#b4bcc9'],
  1: ['#160e06', '#fff4e4', '#f7931a'],
  2: ['#0b1222', '#f2f6ff', '#78a8ff'],
  3: ['#170907', '#fff4ee', '#ff6b47'],
  4: ['#071611', '#ecfdf5', '#34d399'],
  5: ['#0b0905', '#ffffff', '#ffd55a'],
  exotic: ['#120e06', '#fcf7eb', '#f5c542']
};

const foilThemes = {
  gold: ['#0e0c09', '#fcf7eb', '#f5c542'],
  emerald: ['#071611', '#ecfdf5', '#34d399'],
  violet: ['#13091f', '#faf5ff', '#c084fc'],
  obsidian: ['#100d0a', '#f5f1e8', '#f7931a'],
  crimson: ['#170907', '#fff4ee', '#ff6b47'],
  cobalt: ['#0b1222', '#f2f6ff', '#78a8ff'],
  orange: ['#f7931a', '#0a0a0a', '#2b1600'],
  bronze: ['#efe4d2', '#171109', '#a65300'],
  silver: ['#e6ecf5', '#0a0a0a', '#b85e00'],
  slate: ['#e5e7ec', '#12141a', '#4a5262']
};

const satoshiThemes = {
  intro: ['#0d0b0a', '#ffffff', '#f5c542'],
  identity: ['#0e0c09', '#fcf7eb', '#f5c542']
};

const rutherfordThemes = {
  intro: ['#0d0b0a', '#ffffff', '#f5c542']
};

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  for (const word of words) {
    const last = lines.at(-1);
    if (last && ctx.measureText(last + ' ' + word).width <= maxWidth) {
      lines[lines.length - 1] = last + ' ' + word;
    } else if (ctx.measureText(word).width <= maxWidth) {
      lines.push(word);
    } else {
      let chunk = '';
      for (const ch of word) {
        if (chunk && ctx.measureText(chunk + ch).width > maxWidth) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      if (chunk) lines.push(chunk);
    }
  }
  return lines;
}

function drawFittedText(ctx, text, x, topY, { weight, family, sizes, maxWidth, maxLines, lineHeightRatio }) {
  let chosen = null;
  for (let i = 0; i < sizes.length; i++) {
    const size = sizes[i];
    ctx.font = `${weight} ${size}px ${family}`;
    const lines = wrapLines(ctx, text, maxWidth);
    if (lines.length <= maxLines || i === sizes.length - 1) {
      chosen = {
        size,
        leading: Math.round(size * lineHeightRatio),
        lines: lines.slice(0, maxLines),
        clipped: lines.length > maxLines
      };
      break;
    }
  }
  if (!chosen || !chosen.lines.length) return topY;
  ctx.font = `${weight} ${chosen.size}px ${family}`;
  const firstBaseline = topY + Math.round(chosen.size * 0.78);
  chosen.lines.forEach((line, i) => {
    const out = chosen.clipped && i === chosen.lines.length - 1 ? `${line.replace(/[.,;:\s]+$/, '')}…` : line;
    ctx.fillText(out, x, firstBaseline + chosen.leading * i, maxWidth);
  });
  const lastBaseline = firstBaseline + (chosen.lines.length - 1) * chosen.leading;
  return lastBaseline + Math.round(chosen.size * 0.22);
}

function fitSingleLineFont(ctx, text, weight, family, sizes, maxWidth) {
  for (const size of sizes) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return;
  }
}

function drawPill(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

function posterStampBright(chapter, stamp) {
  if (chapter.foil === 'emerald' || (chapter.key === 'rarity' && chapter.rarity === 4) || (chapter.key === 'grail' && chapter.grail === 2)) return '#34d399';
  if (chapter.foil === 'violet' || (chapter.key === 'grail' && chapter.grail === 0)) return '#c084fc';
  if ((chapter.key === 'rarity' && chapter.rarity === 2) || (chapter.key === 'grail' && chapter.grail === 3)) return '#78a8ff';
  if (chapter.key === 'rarity' && chapter.rarity === 3) return '#ff6b47';
  if ((chapter.key === 'rarity' && chapter.rarity === 0) || (chapter.key === 'grail' && chapter.grail === 5)) return '#9ca3af';
  if (chapter.key === 'grail' && chapter.grail === 1) return '#f5c542';
  if (chapter.key === 'rarity' && chapter.rarity === 'exotic') return '#f5c542';
  if (stamp === 'genesis' || chapter.foil === 'gold' || (chapter.key === 'rarity' && chapter.rarity === 5)) return '#f5c542';
  return '#f7931a';
}

function posterImageUrl(item) {
  if (!item?.id) return null;
  if (item.mediaType === 'video' || String(item.contentType || '').toLowerCase().startsWith('video/')) return null;
  const mime = String(item.contentType || '').toLowerCase();
  const isRaster = mime.startsWith('image/') && !mime.includes('svg');
  return `/api/thumb?id=${encodeURIComponent(item.id)}${isRaster ? '&mode=direct' : ''}`;
}

function loadImage(src, timeoutMs = 6500) {
  return new Promise(resolve => {
    if (!src) return resolve(null);
    const img = new Image();
    let settled = false;
    const done = value => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => done(null), timeoutMs);
    img.onload = () => done(img.naturalWidth > 0 ? img : null);
    img.onerror = () => done(null);
    img.src = src;
  });
}

function drawRoundedMedia(ctx, source, x, y, size, radius, borderColor, caption = null) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  drawPill(ctx, x, y, size, size, radius);
  ctx.fillStyle = '#0a0e1a';
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawPill(ctx, x, y, size, size, radius);
  ctx.clip();

  const sw = source.naturalWidth || source.width || size;
  const sh = source.naturalHeight || source.height || size;
  const scale = Math.max(size / sw, size / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  const isPixelArt = sw <= 128 && sh <= 128;
  ctx.imageSmoothingEnabled = !isPixelArt;
  ctx.drawImage(source, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
  ctx.imageSmoothingEnabled = true;

  if (caption) {
    const scrimH = Math.round(size * 0.42);
    const scrim = ctx.createLinearGradient(0, y + size - scrimH, 0, y + size);
    scrim.addColorStop(0, 'rgba(6, 10, 20, 0)');
    scrim.addColorStop(0.5, 'rgba(6, 10, 20, 0.78)');
    scrim.addColorStop(1, 'rgba(6, 10, 20, 0.94)');
    ctx.fillStyle = scrim;
    ctx.fillRect(x, y + size - scrimH, size, scrimH);

    ctx.textAlign = 'center';
    const cx = x + size / 2;
    const maxCapW = size - 22;
    ctx.fillStyle = '#f4f7ff';
    ctx.font = '700 19px "Space Grotesk", sans-serif';
    ctx.fillText(caption.title, cx, y + size - 34, maxCapW);
    if (caption.sub) {
      ctx.fillStyle = '#9bb8ea';
      ctx.font = '600 16px "Space Grotesk", sans-serif';
      ctx.fillText(caption.sub, cx, y + size - 13, maxCapW);
    }
    ctx.textAlign = 'left';
  }
  ctx.restore();

  if (borderColor) {
    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    drawPill(ctx, x, y, size, size, radius);
    ctx.stroke();
    ctx.restore();
  }
}

export async function makePoster(chapter, isExample, isSatoshi = false, handle = '', isRutherford = false) {
  const canvas = document.createElement('canvas');
  const width = canvas.width = 1080;
  const height = canvas.height = 1920;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `${chapter.label} card, ${chapter.poster.title}`);
  const ctx = canvas.getContext('2d');
  const { title, unit, line, metrics, stamp, bars, badges, art, previews, previewBackups } = chapter.poster;
  const cleanHandle = String(handle || '').trim().replace(/^@+/, '').slice(0, 24);
  const [paper, ink, accent] =
    (isSatoshi && satoshiThemes[chapter.key]) ||
    (isRutherford && rutherfordThemes[chapter.key]) ||
    (chapter.key === 'grail' && chapter.grail != null && grailThemes[chapter.grail]) ||
    (chapter.key === 'rarity' && chapter.rarity != null && rarityThemes[chapter.rarity]) ||
    (chapter.key === 'identity' && chapter.foil && foilThemes[chapter.foil]) ||
    themes[chapter.key] ||
    themes.intro;

  const previewList = Array.isArray(previews) ? previews.slice(0, 4).map(item => ({ ...item })) : [];
  let [heroImg, loadedPreviews] = await Promise.all([
    art ? loadImage(posterImageUrl(art)) : Promise.resolve(null),
    previewList.length ? Promise.all(previewList.map(item => loadImage(posterImageUrl(item)))) : Promise.resolve([])
  ]);
  if (heroImg && isBlankImage(heroImg)) heroImg = null;
  if (previewList.length) {
    const usedIds = new Set(previewList.map(item => item?.id).filter(Boolean));
    const backupQueue = (Array.isArray(previewBackups) ? previewBackups : []).filter(
      b => b?.id && !usedIds.has(b.id) && posterImageUrl(b)
    );
    for (let i = 0; i < previewList.length; i++) {
      if (loadedPreviews[i] && !isBlankImage(loadedPreviews[i])) continue;
      loadedPreviews[i] = null;
      while (backupQueue.length) {
        const candidate = backupQueue.shift();
        const img = await loadImage(posterImageUrl(candidate));
        if (img && !isBlankImage(img)) {
          previewList[i] = candidate;
          loadedPreviews[i] = img;
          break;
        }
      }
    }
  }

  // Hero field ends at y = 742; fade reaches 100% solid paper by y = 725 and extends to y = 756 so no seam can appear
  const background = document.createElement('canvas');
  paintField(background, chapter.palette, chapter.field, 470, 430);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(background, 42, 42, 996, 700);

  const fade = ctx.createLinearGradient(0, 430, 0, 725);
  fade.addColorStop(0, paper + '00');
  fade.addColorStop(0.75, paper + 'dc');
  fade.addColorStop(1, paper);
  ctx.fillStyle = fade;
  ctx.fillRect(40, 430, 1000, 326);

  ctx.fillStyle = '#0d0b0acc';
  ctx.fillRect(73, 74, 935, 72);
  ctx.fillStyle = '#fff7ec';
  ctx.font = '700 32px "Space Grotesk", sans-serif';
  ctx.fillText('ORDINALS WRAPPED 2026', 96, 121);
  const tag = isSatoshi ? 'BLOCK 0' : isRutherford ? 'IN MEMORY' : isExample ? 'EXAMPLE' : '';
  if (tag) {
    ctx.textAlign = 'right';
    ctx.fillText(tag, 985, 121);
    ctx.textAlign = 'left';
  }

  // Hero artwork: 1) Single featured Ordinal, 2) 1-4 Vault Ordinal tiles, or 3) Pixel stamp
  if (heroImg) {
    drawRoundedMedia(ctx, heroImg, 352, 180, 376, 36, accent + 'cc');
  } else if (previewList.length) {
    const count = previewList.length;
    const tileSize = count === 1 ? 324 : count === 2 ? 284 : count === 3 ? 248 : 216;
    const gap = count === 1 ? 0 : count === 2 ? 26 : count === 3 ? 22 : 18;
    const totalW = count * tileSize + (count - 1) * gap;
    const startX = Math.round((width - totalW) / 2);
    const tileY = Math.round(366 - tileSize / 2);
    const radius = count >= 4 ? 24 : 28;

    previewList.forEach((item, i) => {
      let source = loadedPreviews[i];
      if (!source) {
        const fallback = document.createElement('canvas');
        fallback.width = fallback.height = 64;
        const seed = item.seed ?? (Math.abs(item.number || 0) + i * 17 + 7);
        drawTile(fallback, seed);
        source = fallback;
      }
      const capTitle = item.collectionName || '1/1 Art';
      const capSub = item.number != null ? fmtInscription(item.number) : '';
      drawRoundedMedia(
        ctx,
        source,
        startX + i * (tileSize + gap),
        tileY,
        tileSize,
        radius,
        accent + '88',
        { title: capTitle, sub: capSub }
      );
    });
  } else if (stamp) {
    const emblem = document.createElement('canvas');
    emblem.width = emblem.height = 170;
    drawStamp(emblem, stamp, '#ffffff', posterStampBright(chapter, stamp));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(emblem, 360, 176, 360, 360);
    ctx.imageSmoothingEnabled = true;
  }

  drawHalftone(ctx, width, height, accent + '60');

  ctx.fillStyle = accent;
  ctx.font = '700 34px "Space Grotesk", sans-serif';
  ctx.fillText(chapter.label.toUpperCase(), 86, 762);

  ctx.fillStyle = ink;
  let y = drawFittedText(ctx, title, 82, 796, {
    weight: 900,
    family: 'Archivo, sans-serif',
    sizes: [124, 110, 96, 82],
    maxWidth: 922,
    maxLines: 2,
    lineHeightRatio: 1.0
  });

  if (unit) {
    ctx.fillStyle = accent;
    y = drawFittedText(ctx, unit, 86, y + 22, {
      weight: 850,
      family: 'Archivo, sans-serif',
      sizes: [48, 42, 36],
      maxWidth: 910,
      maxLines: 2,
      lineHeightRatio: 1.18
    });
  }

  ctx.fillStyle = ink;
  y = drawFittedText(ctx, line, 86, y + 26, {
    weight: 500,
    family: '"Space Grotesk", sans-serif',
    sizes: [38, 35, 32, 29],
    maxWidth: 908,
    maxLines: 4,
    lineHeightRatio: 1.34
  });

  let metricsBottom = y;
  if (metrics?.length) {
    const rowStep = badges?.length ? 122 : 136;
    const base = Math.max(y + 42, 1345);
    metrics.forEach(([label, value], i) => {
      const x = 85 + (i % 2) * 467;
      const row = base + Math.floor(i / 2) * rowStep;
      ctx.strokeStyle = ink + '67';
      ctx.beginPath();
      ctx.moveTo(x, row);
      ctx.lineTo(x + 421, row);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.font = '650 28px "Space Grotesk", sans-serif';
      ctx.fillText(String(label), x, row + 38, 414);
      ctx.fillStyle = ink;
      const valStr = typeof value === 'number' ? fmt(value) : String(value);
      fitSingleLineFont(ctx, valStr, 900, 'Archivo, sans-serif', [46, 38, 32], 414);
      ctx.fillText(valStr, x, row + 90, 414);
      metricsBottom = Math.max(metricsBottom, row + 98);
    });
  }

  if (badges?.length) {
    let bx = 85;
    let by = metrics?.length ? Math.max(metricsBottom + 42, 1635) : Math.max(y + 54, 1310);
    ctx.font = '700 24px "Space Grotesk", sans-serif';
    for (const label of badges) {
      const w = ctx.measureText(label).width + 44;
      if (bx + w > 995) {
        bx = 85;
        by += 58;
      }
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      drawPill(ctx, bx, by, w, 46, 23);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillText(label, bx + 22, by + 31);
      bx += w + 14;
    }
    ctx.lineWidth = 1;
  }

  if (bars) {
    const max = Math.max(1, ...bars);
    bars.forEach((value, i) => {
      const x = 85 + i * 77;
      const h = value / max * 265;
      ctx.fillStyle = value === max ? ink : accent + 'b0';
      ctx.fillRect(x, 1660 - h, 54, h);
      ctx.font = '650 25px "Space Grotesk", sans-serif';
      ctx.fillText(months[i].slice(0, 3), x, 1701, 54);
    });
  }

  ctx.strokeStyle = accent + '70';
  ctx.strokeRect(43, 43, 994, 1834);
  ctx.fillStyle = ink;
  ctx.font = '700 34px "Space Grotesk", sans-serif';
  ctx.fillText('ORDINALSWRAPPED.COM', 86, 1825);
  if (cleanHandle) {
    ctx.fillStyle = accent;
    ctx.textAlign = 'right';
    ctx.fillText(cleanHandle, 994, 1825, 420);
    ctx.textAlign = 'left';
  }
  return canvas;
}