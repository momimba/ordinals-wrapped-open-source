const ramps = {
  genesis: [[12, 10, 10], [34, 22, 16], [96, 44, 12], [178, 84, 14], [247, 147, 26], [255, 192, 74], [252, 231, 172], [255, 252, 244]],
  bitcoin: [[18, 12, 6], [56, 30, 8], [126, 64, 10], [204, 108, 16], [247, 147, 26], [255, 189, 71], [255, 226, 150], [255, 250, 234]],
  mempool: [[18, 10, 10], [58, 18, 16], [136, 34, 22], [218, 62, 34], [255, 87, 51], [255, 148, 77], [255, 206, 148], [255, 246, 236]],
  taproot: [[10, 14, 24], [20, 32, 62], [38, 64, 126], [64, 108, 198], [91, 141, 239], [160, 206, 255], [247, 218, 154], [248, 251, 255]],
  emerald: [[6, 18, 14], [12, 46, 36], [18, 92, 70], [26, 152, 112], [52, 211, 153], [116, 238, 190], [202, 250, 224], [244, 255, 249]],
  violet: [[14, 8, 22], [36, 16, 58], [76, 32, 124], [124, 58, 198], [167, 107, 255], [206, 168, 255], [238, 222, 255], [252, 248, 255]],
  bullion: [[14, 13, 10], [42, 34, 14], [98, 74, 20], [168, 126, 28], [245, 197, 66], [255, 222, 112], [252, 240, 192], [255, 253, 244]],
  silver: [[14, 15, 19], [36, 40, 52], [72, 82, 104], [122, 138, 168], [168, 186, 214], [242, 190, 126], [234, 240, 248], [255, 255, 255]]
};

const GENESIS_B = [
  '...*..*...',
  '...*..*...',
  '########..',
  '.##....##.',
  '.##....##.',
  '.##....##.',
  '.########.',
  '.##.....##',
  '.##.....##',
  '.##.....##',
  '#########.',
  '...*..*...',
  '...*..*...'
];

const BITMAPS = {
  crown: [
    '.....*.....',
    '....***....',
    '.*...#...*.',
    '.##..#..##.',
    '.###.#.###.',
    '.#########.',
    '.##*###*##.',
    '.#########.',
    '..#######..',
    '..*******..',
    '...........'
  ],
  vault: [
    '.#########.',
    '###########',
    '##.......##',
    '##..***..##',
    '##.*###*.##',
    '##.*#*#*.##',
    '##.*###*.##',
    '##..***..##',
    '##.......##',
    '###########',
    '.#########.'
  ],
  bolt: [
    '.....####..',
    '....####...',
    '...####....',
    '..####.....',
    '.########*.',
    '.*******##.',
    '.....####..',
    '....####...',
    '...####....',
    '..####.....',
    '..**.......'
  ],
  flame: [
    '.....#.....',
    '....###....',
    '....###....',
    '...#####...',
    '..###*###..',
    '.###***###.',
    '.###***###.',
    '.##*****##.',
    '..##***##..',
    '...#####...',
    '....###....'
  ],
  eye: [
    '...........',
    '...#####...',
    '.##.....##.',
    '#...***...#',
    '#..*###*..#',
    '#..*#*#*..#',
    '#..*###*..#',
    '#...***...#',
    '.##.....##.',
    '...#####...',
    '...........'
  ],
  hash: [
    '...##.##...',
    '...##.##...',
    '.#########.',
    '.#########.',
    '...##.##...',
    '...##*##...',
    '...##.##...',
    '.#########.',
    '.#########.',
    '...##.##...',
    '...##.##...'
  ],
  cursed: [
    '..#######..',
    '.#########.',
    '###**#**###',
    '###**#**###',
    '###########',
    '.###***###.',
    '..#######..',
    '..#.#.#.#..',
    '..#.#.#.#..',
    '...*...*...',
    '...........'
  ]
};

const TILE_PALETTES = [
  ['#1b1208', '#f7931a', '#ffd166', '#fff5e4'],
  ['#0c1629', '#5b8def', '#93c5fd', '#eef6ff'],
  ['#1a0907', '#ff5733', '#ff9b71', '#fff1e6'],
  ['#140a21', '#a76bff', '#d8b4fe', '#faf5ff']
];

const clamp = x => Math.max(0, Math.min(1, x));
function smooth(min, max, x) {
  const t = clamp((x - min) / (max - min));
  return t * t * (3 - 2 * t);
}

/* ── Live 60fps WebGL Shader Engine ── */
const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uWeights;
uniform vec3 uRamp[8];
uniform float uIsCard;

float hash(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 sampleRamp(float x) {
  float t = clamp(x, 0.0, 1.0) * 7.0;
  vec3 c = uRamp[0];
  c = mix(c, uRamp[1], clamp(t - 0.0, 0.0, 1.0));
  c = mix(c, uRamp[2], clamp(t - 1.0, 0.0, 1.0));
  c = mix(c, uRamp[3], clamp(t - 2.0, 0.0, 1.0));
  c = mix(c, uRamp[4], clamp(t - 3.0, 0.0, 1.0));
  c = mix(c, uRamp[5], clamp(t - 4.0, 0.0, 1.0));
  c = mix(c, uRamp[6], clamp(t - 5.0, 0.0, 1.0));
  c = mix(c, uRamp[7], clamp(t - 6.0, 0.0, 1.0));
  return c;
}

float foldField(vec2 p, float t, float xScale) {
  vec2 q = p;
  q.x += 0.28 * sin(p.y * 1.65 + t * 0.42) + 0.14 * cos(p.x * 1.30 - p.y * 1.10 - t * 0.31);
  q.y += 0.24 * cos(p.x * 1.55 - t * 0.37) + 0.12 * sin(p.x * 1.20 + p.y * 1.40 + t * 0.29);

  float u = 0.72 * q.x + 0.62 * q.y;
  float v = -0.62 * q.x + 0.72 * q.y;
  float warp = u + 0.36 * sin(v * 1.85 + t * 0.52) + 0.18 * cos(v * 3.10 - u * 1.40 - t * 0.36);
  float wave = 0.5 + 0.5 * cos(5.2 * warp - t * 0.95 + 1.15 * sin(v * 1.25 - t * 0.28));
  float ribbon = pow(wave, 2.75);

  float cx = 0.66 * xScale;
  vec2 c1 = vec2(-cx + 0.20 * sin(t * 0.33), -0.60 + 0.18 * cos(t * 0.29));
  vec2 c2 = vec2( cx + 0.20 * cos(t * 0.31),  0.62 + 0.18 * sin(t * 0.27));
  float d1 = length((p - c1) * vec2(0.86, 1.04));
  float d2 = length((p - c2) * vec2(0.86, 1.04));
  float blob1 = pow(0.5 + 0.5 * cos(d1 * 7.2 - t * 1.05), 2.95) * (1.0 - smoothstep(0.58, 1.28, d1));
  float blob2 = pow(0.5 + 0.5 * cos(d2 * 6.8 - t * 0.92 + 1.4), 2.95) * (1.0 - smoothstep(0.58, 1.32, d2));

  float centerMask = 0.20 + 0.80 * smoothstep(0.28, 0.96, length(p * vec2(0.82, 0.96)));
  float outerSoft = 1.0 - 0.18 * smoothstep(1.28, 2.02, length(p));
  return max(ribbon * centerMask * 0.90, max(blob1, blob2) * 1.05) * outerSoft;
}

float rippleField(vec2 p, float t, float isCard) {
  vec2 q = p * vec2(isCard > 0.5 ? 0.92 : 0.78, 1.02);
  float ang = atan(q.y, q.x);
  float r = length(q);

  float wobble = 0.11 * sin(ang * 3.0 + t * 0.55)
               + 0.07 * cos(ang * 2.0 - r * 2.4 - t * 0.42)
               + 0.05 * sin(q.x * 2.6 - q.y * 2.2 + t * 0.48);

  float phase = (r + wobble) * 11.2 - t * 1.55;
  float wave = pow(0.5 + 0.5 * sin(phase), 2.8);

  float innerHole = smoothstep(isCard > 0.5 ? 0.24 : 0.28, isCard > 0.5 ? 0.74 : 0.84, r);
  float outerFade = 1.0 - smoothstep(1.22, 1.92, r);
  float shimmer = 0.84 + 0.16 * sin(ang * 2.0 - t * 0.65 + r * 2.0);
  return wave * innerHole * outerFade * shimmer * 1.08;
}

float pulseField(vec2 p, float t, float isCard) {
  vec2 b = p - vec2(0.0, 1.12);
  float rFan = length(b * vec2(0.82, 0.92));
  float aFan = atan(b.y, b.x);
  float sway = 0.24 * sin(t * 0.62 + rFan * 1.6);
  float petals = 0.5 + 0.5 * sin(aFan * 7.0 + sway * 3.5 + sin(rFan * 4.0 - t * 1.1) * 0.9);
  float crest = pow(petals, 2.55) * smoothstep(0.18, 0.58, rFan) * (1.0 - smoothstep(0.88, 1.52, rFan));

  vec2 src = vec2(isCard > 0.5 ? 0.54 : 0.82, 0.35);
  float r2 = length((p - src) * vec2(0.85, 0.92));
  float heat = pow(0.5 + 0.5 * sin(r2 * 9.5 - t * 1.45 + 0.65 * sin(p.y * 3.0 + t * 0.5)), 2.95)
             * smoothstep(0.16, 0.52, r2) * (1.0 - smoothstep(0.95, 1.55, r2));

  return clamp(max(crest * 1.06, heat * 0.94), 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
  uv.y = 1.0 - uv.y;
  float xScale = clamp(uRes.x / max(uRes.y, 1.0), 0.68, 1.55);
  vec2 p = (uv - 0.5) * 2.1;
  p.x *= xScale;

  float f = 0.0;
  if (uWeights.x > 0.002) f += uWeights.x * foldField(p, uTime, xScale);
  if (uWeights.y > 0.002) f += uWeights.y * rippleField(p, uTime, uIsCard);
  if (uWeights.z > 0.002) f += uWeights.z * pulseField(p, uTime, uIsCard);

  vec3 col = sampleRamp(0.015 + f * 1.12);
  float vignette = 1.0 - 0.22 * smoothstep(0.75, 1.95, length(p));
  float grain = (hash(gl_FragCoord.xy + fract(uTime * 0.37) * 19.0) - 0.5) * (0.018 + f * 0.022);
  gl_FragColor = vec4(clamp(col * vignette + grain, 0.0, 1.0), 1.0);
}
`;

const liveFields = new WeakMap();
const reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

function styleToWeights(style) {
  if (style === 'ripple') return [0, 1, 0];
  if (style === 'pulse') return [0, 0, 1];
  return [1, 0, 0];
}

function flattenRamp(palette) {
  const ramp = ramps[palette] || ramps.genesis;
  const out = new Float32Array(24);
  for (let i = 0; i < 8; i++) {
    out[i * 3] = ramp[i][0] / 255;
    out[i * 3 + 1] = ramp[i][1] / 255;
    out[i * 3 + 2] = ramp[i][2] / 255;
  }
  return out;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createWebGLField(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false
  });
  if (!gl) return null;

  const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vert || !frag) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const locPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(locPos);
  gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'uRes');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uWeights = gl.getUniformLocation(program, 'uWeights');
  const uRamp = gl.getUniformLocation(program, 'uRamp');
  const uIsCard = gl.getUniformLocation(program, 'uIsCard');

  const isCard = canvas.id === 'player-field' ? 1.0 : 0.0;
  let curRamp = flattenRamp('genesis');
  let targetRamp = flattenRamp('genesis');
  let curWeights = new Float32Array([1, 0, 0]);
  let targetWeights = new Float32Array([1, 0, 0]);
  let initialized = false;
  let fallbackW = 640;
  let fallbackH = 440;
  let simTime = isCard ? 3.2 : 0.6;
  let lastNow = 0;
  let rafId = 0;

  canvas.addEventListener('webglcontextlost', e => e.preventDefault(), false);

  function syncSize() {
    const rectW = canvas.clientWidth;
    const rectH = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = rectW > 0 ? Math.round(rectW * dpr) : fallbackW;
    let h = rectH > 0 ? Math.round(rectH * dpr) : fallbackH;
    const maxDim = isCard ? 720 : 960;
    const longest = Math.max(w, h);
    if (longest > maxDim) {
      const s = maxDim / longest;
      w = Math.max(64, Math.round(w * s));
      h = Math.max(64, Math.round(h * s));
    }
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function isDormant() {
    if (document.hidden || !canvas.isConnected) return true;
    if (canvas.closest('[hidden]')) return true;
    if (!isCard && document.body.classList.contains('watching') && window.innerWidth <= 700) return true;
    return false;
  }

  function draw() {
    syncSize();
    gl.useProgram(program);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, simTime);
    gl.uniform3fv(uWeights, curWeights);
    gl.uniform3fv(uRamp, curRamp);
    gl.uniform1f(uIsCard, isCard);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (isDormant()) {
      lastNow = 0;
      return;
    }
    const dt = lastNow ? Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000)) : 0.016;
    lastNow = now;
    simTime += dt;

    const blend = 1 - Math.exp(-dt * 4.5);
    for (let i = 0; i < 24; i++) {
      curRamp[i] += (targetRamp[i] - curRamp[i]) * blend;
    }
    for (let i = 0; i < 3; i++) {
      curWeights[i] += (targetWeights[i] - curWeights[i]) * blend;
    }
    draw();
  }

  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => {
      if (reducedMotion.matches && !isDormant()) draw();
    });
    ro.observe(canvas);
  }

  return {
    setTarget(palette, style, width, height) {
      if (width) fallbackW = width;
      if (height) fallbackH = height;
      const nextRamp = flattenRamp(palette);
      const nextWeights = styleToWeights(style);
      if (!initialized || reducedMotion.matches) {
        curRamp.set(nextRamp);
        targetRamp.set(nextRamp);
        curWeights.set(nextWeights);
        targetWeights.set(nextWeights);
        initialized = true;
      } else {
        targetRamp.set(nextRamp);
        targetWeights.set(nextWeights);
      }

      if (reducedMotion.matches) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        draw();
      } else if (!rafId) {
        lastNow = 0;
        draw();
        rafId = requestAnimationFrame(frame);
      }
    }
  };
}

/* ── Static 2D Fallback & Offscreen Poster Renderer ── */
function fieldValueStatic(x, y, style, xScale) {
  if (style === 'ripple') {
    const qx = x * 0.78;
    const qy = y * 1.02;
    const ang = Math.atan2(qy, qx);
    const r = Math.hypot(qx, qy);
    const wobble = 0.11 * Math.sin(ang * 3 + 0.5) + 0.07 * Math.cos(ang * 2 - r * 2.4) + 0.05 * Math.sin(qx * 2.6 - qy * 2.2);
    const wave = (0.5 + 0.5 * Math.sin((r + wobble) * 11.2 - 1.2)) ** 2.8;
    return wave * smooth(0.28, 0.84, r) * (1 - smooth(1.22, 1.92, r)) * (0.84 + 0.16 * Math.sin(ang * 2 + r * 2)) * 1.08;
  }
  if (style === 'pulse') {
    const bx = x;
    const by = y - 1.12;
    const rFan = Math.hypot(bx * 0.82, by * 0.92);
    const aFan = Math.atan2(by, bx);
    const petals = 0.5 + 0.5 * Math.sin(aFan * 7 + Math.sin(rFan * 4) * 0.9);
    const crest = (petals ** 2.55) * smooth(0.18, 0.58, rFan) * (1 - smooth(0.88, 1.52, rFan));
    const r2 = Math.hypot((x - 0.82) * 0.85, (y - 0.35) * 0.92);
    const heat = ((0.5 + 0.5 * Math.sin(r2 * 9.5 + 0.65 * Math.sin(y * 3))) ** 2.95) * smooth(0.16, 0.52, r2) * (1 - smooth(0.95, 1.55, r2));
    return clamp(Math.max(crest * 1.06, heat * 0.94));
  }

  const qx = x + 0.28 * Math.sin(y * 1.65 + 0.4) + 0.14 * Math.cos(x * 1.3 - y * 1.1);
  const qy = y + 0.24 * Math.cos(x * 1.55 - 0.3) + 0.12 * Math.sin(x * 1.2 + y * 1.4);
  const u = 0.72 * qx + 0.62 * qy;
  const v = -0.62 * qx + 0.72 * qy;
  const warp = u + 0.36 * Math.sin(v * 1.85 + 0.5) + 0.18 * Math.cos(v * 3.1 - u * 1.4);
  const ribbon = (0.5 + 0.5 * Math.cos(5.2 * warp + 1.15 * Math.sin(v * 1.25))) ** 2.75;
  const cx = 0.66 * xScale;
  const d1 = Math.hypot((x + cx) * 0.86, (y + 0.6) * 1.04);
  const d2 = Math.hypot((x - cx) * 0.86, (y - 0.62) * 1.04);
  const blob1 = ((0.5 + 0.5 * Math.cos(d1 * 7.2 - 0.9)) ** 2.95) * (1 - smooth(0.58, 1.28, d1));
  const blob2 = ((0.5 + 0.5 * Math.cos(d2 * 6.8 + 0.5)) ** 2.95) * (1 - smooth(0.58, 1.32, d2));
  const centerMask = 0.2 + 0.8 * smooth(0.28, 0.96, Math.hypot(x * 0.82, y * 0.96));
  const outerSoft = 1 - 0.18 * smooth(1.28, 2.02, Math.hypot(x, y));
  return Math.max(ribbon * centerMask * 0.9, Math.max(blob1, blob2) * 1.05) * outerSoft;
}

function paintField2D(canvas, palette = 'genesis', style = 'fold', width = 450, height = 330) {
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return;
  const image = context.createImageData(width, height);
  const ramp = ramps[palette] || ramps.genesis;
  let seed = 27431;
  const xScale = Math.min(1.55, Math.max(0.68, width / Math.max(height, 1)));
  for (let row = 0; row < height; row++) {
    const y = (row / height - 0.5) * 2.1;
    for (let column = 0; column < width; column++) {
      const x = (column / width - 0.5) * 2.1 * xScale;
      const field = fieldValueStatic(x, y, style, xScale);
      const t = clamp(0.015 + field * 1.12) * (ramp.length - 1);
      const i = Math.min(ramp.length - 2, Math.floor(t));
      const mix = t - i;
      const from = ramp[i];
      const to = ramp[i + 1];
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      const grain = ((seed >>> 24) / 255 - 0.5) * (5 + field * 7);
      const vignette = 1 - 0.22 * smooth(0.75, 1.95, Math.hypot(x, y));
      const offset = (row * width + column) * 4;
      for (let channel = 0; channel < 3; channel++) {
        image.data[offset + channel] = (from[channel] + (to[channel] - from[channel]) * mix) * vignette + grain;
      }
      image.data[offset + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
}

export function paintField(canvas, palette = 'genesis', style = 'fold', width = 450, height = 330) {
  if (!canvas) return;
  if (canvas.isConnected) {
    let controller = liveFields.get(canvas);
    if (controller === undefined) {
      controller = createWebGLField(canvas);
      liveFields.set(canvas, controller);
    }
    if (controller) {
      controller.setTarget(palette, style, width, height);
      return;
    }
  }
  paintField2D(canvas, palette, style, width, height);
}

export function drawStamp(canvas, variant = 'hunter', ink = '#14110f', bright = '#f7931a') {
  const ctx = canvas.getContext('2d');
  const size = Math.floor(canvas.width / 17);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const map = variant === 'genesis' ? GENESIS_B : BITMAPS[variant];
  const rowOffset = variant === 'genesis' ? 6 : 5;
  const colOffset = 5;

  for (let y = -8; y <= 8; y++) {
    for (let x = -8; x <= 8; x++) {
      const dx = Math.abs(x);
      const dy = Math.abs(y);
      const spark = (dx === 7 && dy === 4) || (dx === 5 && dy === 7) || (dx === 8 && y === 0);
      if (map) {
        const row = y + rowOffset;
        const col = x + colOffset;
        const ch = row >= 0 && row < map.length && col >= 0 && col < map[row].length ? map[row][col] : '.';
        if (!spark && ch === '.') continue;
        ctx.fillStyle = spark || ch === '*' ? bright : ink;
        ctx.fillRect((x + 8) * size, (y + 8) * size, size, size);
        continue;
      }
      const outer = dx + dy >= 5 && dx + dy <= 7;
      const core = variant === 'hunter' ? dx + dy <= 3 : variant === 'keeper' ? dx <= 2 && dy <= 2 : dx === dy && dx <= 4;
      if (!spark && !outer && !core) continue;
      ctx.fillStyle = spark || (x > 0 && y > 1) ? bright : ink;
      ctx.fillRect((x + 8) * size, (y + 8) * size, size, size);
    }
  }
}

export function drawTile(canvas, seedValue = 1) {
  const ctx = canvas.getContext('2d');
  const grid = 8;
  const cell = Math.floor(canvas.width / grid);
  let seed = (Number(seedValue) * 2654435761) | 0;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 24) / 255;
  };
  const pal = TILE_PALETTES[Math.abs(Number(seedValue) || 0) % TILE_PALETTES.length];
  ctx.fillStyle = pal[0];
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 1; y < grid - 1; y++) {
    for (let x = 1; x < grid / 2; x++) {
      const r = next();
      if (r < 0.34) continue;
      ctx.fillStyle = r > 0.84 ? pal[3] : r > 0.62 ? pal[2] : pal[1];
      ctx.fillRect(x * cell, y * cell, cell, cell);
      ctx.fillRect((grid - 1 - x) * cell, y * cell, cell, cell);
    }
  }
}

export function drawHalftone(ctx, width, height, color, origin = 'right') {
  ctx.fillStyle = color;
  const gap = Math.max(6, Math.round(width / 64));
  for (let y = gap; y < height; y += gap) {
    for (let x = gap; x < width; x += gap) {
      const horizontal = origin === 'right' ? x : width - x;
      const density = smooth(.48, 1, (horizontal / width + y / height) / 2);
      if (density < .04) continue;
      ctx.beginPath();
      ctx.arc(x, y, density * gap * .57, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}