// Marcus — Marketing, handled (16:9, YouTube / LinkedIn). Pure function of time: window.seek(t) paints frame t.
// Music: "Lili" (supplied), cut 173.58 s -> +48 s; the drop lands on beat 32. VO: Marcus's own "Adam" voice
// (Kokoro am_adam), placed on the grid by audio/vo_build.py (VO below mirrors audio/vo.json).
// Material, all real: the Marcus product's own footage (frontend/public -> assets/prep16.sh) and frame-by-frame
// recordings of the real Marcus marketing app in its dark theme (assets/ui, recorded with rec_ui.mjs).
// Grammar taken from the two references:
//  ref 2 — black stage; B&W footage small in the frame; ONE UI element at a time, isolated, bleeding off the edge,
//          always doing something (typing with an I-beam, a pointer gliding to a button and clicking, a table row
//          lighting up); shots of 0.25–1 s; one sentence of tiny captions split across shots; end = text alone.
//  ref 1 — bold object + one small word typing beside it with a block caret; full-frame colour flashes on hits.
import * as M from './lib/motion.js';
import UIM from './assets/ui/index.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, bump } = M;
const D = 'Display', UI = 'UI';
const VIOLET = '#A98BF5', DEEP = '#6E1FD6';
// THEME: 'black' = the black stage (refs); 'color' = every section on its own colour. Preview with ?theme=color; to render the colour cut, set THEME_DEFAULT to 'color'.
const THEME_DEFAULT = 'black';
const THEME = typeof location !== 'undefined' && /theme=color/.test(location.search) ? 'color' : THEME_DEFAULT;
const STAGES = [[0, [38, 20, 92]], [32, [110, 31, 214]], [40.7, [24, 140, 72]], [48, [222, 58, 104]], [56, [236, 98, 24]], [63, [40, 96, 232]], [70, [12, 140, 128]], [80, [110, 31, 214]], [88, [110, 31, 214]]];
let STAGE = [0, 0, 0];
function stageAt(u) { if (THEME !== 'color') return [0, 0, 0]; let c = STAGES[0][1]; for (const [a, rgb] of STAGES) if (u >= a) c = rgb; return c; }
const rgba = (a) => `rgba(${STAGE[0]},${STAGE[1]},${STAGE[2]},${a})`;
const VO = [[1, 5.42, "Every business has something worth seeing."], [10, 20.06, "But getting seen takes a brand, content, ads, and someone chasing every lead."], [21, 23.65, "That's a whole team."], [25.7, 28.4, "Most can't afford one."], [32.3, 35.53, "Marcus, for Marketing."], [38, 40.06, "Drop in your website."], [41.1, 47.89, "Marcus picks up your look, your voice, and your customers."], [48, 53.35, "Makes your UGC ads, and your launch film."], [56, 60.15, "Posts everywhere your customers are."], [63, 67.95, "Runs your ads, and keeps the winners."], [70, 79.01, "Finds you new customers. Their number, email, site, and what to pitch."], [80, 84.36, "And keeps it all running, on autopilot."], [88.4, 89.52, "Marcus."], [91.1, 93.77, "Marketing, handled."]];

// ---------------------------------------------------------------- image sequences (lazy, LRU)
const SEQ = {
  k_beans: 66, k_serum: 66, k_flat: 36, k_set: 48, k_creator: 36, k_chart: 36, k_shake: 66, k_team: 66, k_alone: 108, k_typing: 36, k_phone: 36,
  c_brand: 48, c_cpg: 49, c_u1: 66, c_u2: 66, c_u3: 66, c_film: 66, c_posts: 66, c_run: 48, c_ads: 54, c_ads2: 54,
  c_leads: 90, c_car: 66, c_auto: 66,
  p_own1: 1, p_own2: 1, p_own3: 1, p_own4: 1, p_own5: 1, p_own6: 1, p_own7: 1, p_own8: 1, p_own9: 1, p_roast: 1, p_roast2: 1, p_pour: 1, p_call: 1, p_barista: 1,   // stills (Pinterest)
  w_own1: 1, w_cafe2: 1, w_own2: 1, w_bar: 1, w_roast: 1, w_roast3: 1, w_own8: 1, w_own9: 1, w_roast2: 1, w_barista: 1, w_bean: 1, w_shop: 1, w_counter: 1, w_pour2: 1, w_own10: 1, w_cafe: 1, w_kitchen: 1, w_write: 1, w_creator: 1, w_alone: 1, w_ugc: 1, w_phone: 1, w_call: 1, w_window: 1, w_lamp: 1, w_desk: 1, w_face: 1,   // full-frame stills (Pinterest)
  w_fz_duo: 1, w_fz_grab: 1, w_fz_green: 1, w_fz_ice: 1, w_fz_orange: 1, w_fz_stack: 1, w_fz_yellow: 1, w_fzp_yellow: 1, w_fzp_ice: 1,   // FIZZIQ soda (Pinterest)
  v_fz_grab: 151, v_fz_ice: 151, v_fz_duo: 151, v_fz_orange: 151,   // FIZZIQ motion clips (image-to-video from the stills, 30 fps)
  v_pour: 90, v_subway: 90, v_cafe: 90, v_espresso: 120, v_phone: 60, v_smile: 60,   // video clips (Pinterest)
  m_0: 11, m_1: 11, m_2: 10, m_3: 10, m_4: 10, m_5: 11, m_6: 11, m_7: 11,
};
for (const [k, m] of Object.entries(UIM)) SEQ[`u_${k}`] = m.frames;
const CACHE = new Map(); let COLLECT = null;
function F(name, i) {
  const n = SEQ[name]; i = Math.max(0, Math.min(n - 1, Math.floor(i)));
  const k = `${name}/${i}`;
  if (COLLECT) { COLLECT.add(k); return null; }
  const im = CACHE.get(k); if (im) { CACHE.delete(k); CACHE.set(k, im); }
  return im || null;
}
const src = (k) => {
  const [n, i] = k.split('/');
  if (n.startsWith('p_') || n.startsWith('w_')) return `assets/pin/${n}.jpg`;
  return n.startsWith('u_') ? `assets/ui/${n.slice(2)}/${String(i).padStart(3, '0')}.jpg` : `assets/seq/${n}/${String(Number(i) + 1).padStart(3, '0')}.jpg`;
};
async function load(keys) {
  await Promise.all([...keys].filter((k) => !CACHE.has(k)).map(async (k) => {
    const im = new Image(); im.src = src(k); await im.decode().catch(() => {}); CACHE.set(k, im);
  }));
  while (CACHE.size > 220) CACHE.delete(CACHE.keys().next().value);
}
const fr = (u, u0, off = 0) => off + (u - u0) * M.GRID.period * 30;      // beats since cut -> 30 fps frame
const between = (u, a, b, i0, i1) => lerp(i0, i1, prog(u, a, b));      // frame index ramp

// ---------------------------------------------------------------- timeline [u0, u1, kind, args]
const FACES = [['w_own1', 0.22], ['w_own2', 0.25], ['w_face', 0.3], ['w_own9', 0.2], ['w_own10', 0.28], ['w_fz_grab', 0.4], ['w_own8', 0.25], ['w_fz_orange', 0.5]];
const SHOTS = [
  // ── act 1 (B&W, the breakdown): "Every business has something worth seeing."
  [0, 2, 'full', { seq: 'v_fz_ice' }],
  [2, 3.5, 'full', { seq: 'v_fz_duo' }],
  [3.5, 5, 'full', { seq: 'v_subway' }],
  [5, 7, 'full', { seq: 'k_phone' }],
  [7, 8.5, 'full', { seq: 'w_write' }],
  [8.5, 10, 'black', {}],
  // "But getting seen takes a brand, content, ads, and someone chasing every lead."
  [10, 12.2, 'full', { seq: 'k_set' }],
  [12.2, 13.5, 'full', { seq: 'w_fz_stack' }],
  [13.5, 14.6, 'full', { seq: 'w_creator' }],
  [14.6, 15.6, 'full', { seq: 'k_chart' }],
  [15.6, 17.5, 'full', { seq: 'k_shake' }],
  ...FACES.map(([s, fy], i) => [17.5 + i * 0.5, 18 + i * 0.5, 'full', { seq: s, fy }]),   // ref 2's 0.25 s portrait run
  [21.5, 25.6, 'full', { seq: 'k_team' }],          // "That's a whole team."
  [25.6, 28.5, 'full', { seq: 'w_alone', bw: true, push: 1.18 }],                  // "Most can't afford one."
  [28.5, 32, 'until', {}],
  // ── the drop: colour, and the real product
  [32, 36, 'logo', {}],                                       // "Marcus, for Marketing."
  [36, 40.7, 'ui', {                                         // "Drop in your website."
    ui: 'composer', fit: 1.6,
    f: (u) => (u < 36.15 ? 1 : u < 37.6 ? between(u, 36.15, 37.55, 2, 46) : u < 37.8 ? 47 : between(u, 37.8, 39.3, 48, 62)),
    focus: (u) => [M.kf(u, [[36, 330], [37.6, 400], [39.3, 400], [40.1, 700]], E.inOutCubic), 79],
    beam: (u) => (u < 37.6 ? [26 + 7.1 * clamp((u - 36.15) / 1.4) * 45 + 14, 31] : u < 39.4 ? [196 + 7.2 * clamp((u - 37.8) / 1.5) * 15 + 12, 123] : null),
    cursor: { from: [800, 190], to: 'send', t: [39.5, 40.3], click: 40.4 },
  }],
  [40.7, 42.5, 'ui', { ui: 'thinking', fit: 1.25, f: (u) => between(u, 40.7, 42.4, 1, 11), focus: () => [520, 430] }],
  [42.5, 43.5, 'ui', { ui: 'palette', fit: 1.45, push: 0.1, focus: () => [560, 58] }],          // "Marcus picks up your look, your voice, and your customers."
  [43.5, 46.2, 'full', { seq: 'v_fz_duo', off: 60, word: 'brand.' }],
  [46.2, 48, 'ui', { ui: 'boards', fit: 1.4, push: 0.12, focus: (u) => [M.kf(u, [[46.2, 640], [48, 800]]), 165] }],
  [48, 49, 'ui', { ui: 'ugc', fit: 1.5, push: 0.1, focus: () => [520, 210] }],   // "Makes your UGC ads,"
  [49, 51.25, 'full', { seq: 'w_ugc', word: 'ugc ads.' }],
  [51.25, 52.5, 'ui', { ui: 'film', fit: 1.3, push: 0.1, focus: () => [560, 165] }], // "and your launch film."
  [52.5, 56, 'full', { seq: 'v_fz_grab', off: 30, word: 'launch film.' }],
  [56, 57.7, 'ui', { ui: 'posts', fit: 1.5, f: (u) => (u < 57.3 ? (u < 56.9 ? 0 : 1) : 2), focus: (u) => [M.kf(u, [[56, 440], [57.2, 790]]), 150],   // "Posts everywhere..."
    cursor: { from: [700, 260], to: 'post', t: [56.4, 57.1], click: 57.35 } }],
  [57.7, 59, 'full', { seq: 'c_posts', word: 'posts.', icons: true }],
  [59, 60.5, 'ui', { ui: 'posted', fit: 1.45, push: 0.1, focus: () => [400, 70] }],
  [60.5, 63, 'full', { seq: 'w_phone', word: 'posts.', w0: 57.7, icons: true, crisp: true }],
  [63, 64.6, 'ui', { ui: 'table', fit: 1.5, f: (u) => between(u, 63, 64.6, 1, 7.99), focus: () => [470, 200] }],   // "Runs your ads,"
  [64.6, 65.6, 'ui', { ui: 'kpi', fit: 1.6, focus: (u) => [M.kf(u, [[64.6, 620], [65.6, 740]]), 60], cursor: { from: [520, 120], to: 'revenue', t: [64.7, 65.3] } }],
  [65.6, 67, 'full', { seq: 'v_fz_ice', off: 70, word: 'ads.' }],
  [67, 68.5, 'ui', { ui: 'table', fit: 1.9, f: () => 1, focus: (u) => [M.kf(u, [[67, 860], [68.5, 920]]), 140] }],   // "...keeps the winners."
  [68.5, 70, 'full', { seq: 'w_fz_yellow', word: 'ads.', w0: 65.6, sub: 'keeps the winners.' }],
  // ── Lead Finder: "Finds you new customers. Their number, email, site, and what to pitch."
  [70, 72.4, 'ui', {
    ui: 'leads', fit: 1.6,
    f: (u) => (u < 70.15 ? 1 : u < 70.9 ? between(u, 70.15, 70.85, 2, 6) : u < 71.05 ? 7 : between(u, 71.05, 71.8, 8, 17)),
    focus: (u) => [M.kf(u, [[70, 300], [71, 560], [71.85, 380]]), 110],
    beam: (u) => (u < 70.95 ? [40 + 7.5 * clamp((u - 70.15) / 0.7) * 5 + 12, 65] : u < 71.85 ? [418 + 7.5 * clamp((u - 71.05) / 0.75) * 10 + 12, 65] : null),
    cursor: { from: [300, 260], to: 'find', t: [71.85, 72.2], click: 72.3 },
  }],
  [72.4, 73.4, 'ui', { ui: 'leadlist', fit: 1.5, f: (u) => (u < 72.85 ? between(u, 72.4, 72.85, 2, 8) : between(u, 72.85, 73.4, 9, 15)), focus: () => [470, 250] }],
  [73.4, 76, 'ui', { ui: 'leadscroll', fit: 1.05, f: (u) => between(u, 73.4, 75.9, 0, 24), focus: () => [455, 205], push: 0.04 }],   // number · website · pitch
  [76, 77.6, 'ui', { ui: 'leadstatus', fit: 1.3,                // mark one Interested, jot the call note
    f: (u) => (u < 76.35 ? 0 : u < 76.65 ? 1 : u < 76.75 ? 2 : between(u, 76.75, 77.5, 3, 26)),
    focus: (u) => [M.kf(u, [[76, 420], [76.5, 560], [77.5, 640]], E.inOutCubic), 67],
    cursor: { from: [560, 120], to: 'status', t: [76, 76.3], click: 76.35 },
    beam: (u) => (u > 76.75 && u < 77.55 ? [660 + 280 * clamp((u - 76.75) / 0.75), 87] : null) }],
  [77.6, 80, 'full', { seq: 'w_call', word: 'leads.', sub: 'number · website · what to pitch' }],
  // ── Autopilot: "And keeps it all running, on autopilot."
  [80, 81.6, 'full', { seq: 'v_fz_orange', word: 'autopilot.' }],
  [81.6, 82.6, 'ui', { ui: 'when', fit: 1.5, push: 0.1, focus: () => [300, 120] }],
  [82.6, 83.5, 'full', { seq: 'v_fz_grab', off: 110 }],
  [83.5, 86.5, 'ui', { ui: 'auto', fit: 2.4, f: (u) => (u < 84.5 ? 0 : between(u, 84.5, 85, 1, 6)), focus: (u) => [M.kf(u, [[83.5, 940], [84.7, 1010]]), 35],
    cursor: { from: [900, 140], to: 'switch', t: [83.7, 84.4], click: 84.5 } }],
  ...[0, 1, 2].map((i) => [86.5 + i * 0.5, 87 + i * 0.5, 'flash', { seq: ['w_fz_yellow', 'm_2', 'w_fz_stack'][i] }]),
  [88, 100, 'end', {}],
];
const POPS = [48, 63, 70, 80];      // ref 1: a full-frame colour hit for two frames at the top of a section
const HITS = [
  ...[2, 3.5, 5, 7, 10, 12.2, 13.5, 14.6, 15.6, 21.5, 25.6].map((u) => [u, 'bw cut', 'click']),
  ...FACES.map((_, i) => [17.5 + i * 0.5, 'face', 'click']),
  [30.5, 'swell', 'swell'], [32, 'drop', 'impact'],
  [36.15, 'type prompt', 'type', { len: 0.7, n: 14 }], [37.8, 'type url', 'type', { len: 0.75, n: 12 }], [40.4, 'send', 'click'],
  [57.35, 'post', 'click'], [70.15, 'type biz', 'type', { len: 0.35, n: 5 }], [71.05, 'type city', 'type', { len: 0.4, n: 8 }], [72.3, 'find', 'click'], [76.35, 'status', 'click'], [76.75, 'type note', 'type', { len: 0.75, n: 12 }], [84.5, 'switch', 'click'],
  ...[[43.5, 'brand'], [49, 'ugc'], [52.5, 'film'], [57.7, 'posts'], [65.6, 'ads'], [77.6, 'leads'], [80, 'autopilot']]
    .flatMap(([u, l]) => [[u, l, 'thud'], [u + 0.1, l + ' word', 'type', { len: 0.4, n: 6 }]]),
  ...[40.7, 42.5, 46.2, 48, 51.25, 56, 59, 63, 64.6, 67, 70, 72.4, 73.4, 76, 81.6, 83.5].map((u) => [u, 'ui', 'whoosh', { len: 0.25, from: 2600, to: 900 }]),
  ...[0, 1, 2].map((i) => [86.5 + i * 0.5, 'flash', 'click']),
  [88, 'end', 'thud'], [88.3, 'logo', 'bell', { pitch: 'F6' }],
];

// ---------------------------------------------------------------- drawing helpers
const BW = 'grayscale(1) contrast(1.2) brightness(0.9)';
function cover(ctx, img, x, y, w, h, { zoom = 1, bw = false, fy = 0.5 } = {}) {
  if (!img) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (bw) ctx.filter = BW;
  const s = Math.max(w / img.width, h / img.height) * zoom, dw = img.width * s, dh = img.height * s;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) * fy, dw, dh);
  ctx.restore();
}
function feather(ctx, x, y, w, h, f) {
  const g1 = ctx.createLinearGradient(0, y, 0, y + f), g2 = ctx.createLinearGradient(0, y + h, 0, y + h - f);
  const g3 = ctx.createLinearGradient(x, 0, x + f, 0), g4 = ctx.createLinearGradient(x + w, 0, x + w - f, 0);
  for (const [g, r] of [[g1, [x, y, w, f]], [g2, [x, y + h - f, w, f]], [g3, [x, y, f, h]], [g4, [x + w - f, y, f, h]]]) {
    g.addColorStop(0, rgba(1)); g.addColorStop(1, rgba(0)); ctx.fillStyle = g; ctx.fillRect(...r);
  }
}
// ref 1: one word types on beside the object, block caret
const WORD = 92;
function bigWord(ctx, u, word, u0, x, y, { size = WORD, color = '#fff' } = {}) {
  if (u < u0) return;
  const n = Math.round(word.length * clamp((u - u0 - 0.08) / 0.4));
  const s = word.slice(0, n), f = font(size, 700, D), track = -0.035 * size;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; text(ctx, s, x, y, f, color, 'left', track); ctx.restore();
  const cw = layout(ctx, s || ' ', f, track).width;
  if (((u - u0) * 2) % 1 < 0.62 || n < word.length) { ctx.fillStyle = color; ctx.fillRect(x + (s ? cw : 0) + size * 0.1, y - size * 0.74, size * 0.085, size * 0.86); }
}
function subLine(ctx, u, s, u0, x, y) {
  const k = springU(u, u0 + 0.5, SPRING.snappy); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k) * 0.7; text(ctx, s, x + 4, y + (1 - k) * 10, font(28, 500, UI), '#fff', 'left', 0.4); ctx.restore();
}
function pointer(ctx, x, y, s = 1) {          // macOS arrow
  ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.7, s * 1.7);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(6, 17); ctx.lineTo(10, 26); ctx.lineTo(14, 24); ctx.lineTo(10, 15.5); ctx.lineTo(17, 15.5); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.3; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0; ctx.stroke(); ctx.restore();
}
function ibeam(ctx, x, y, s) {               // the text cursor ref 2 parks beside the field
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#000'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
  const d = () => { ctx.beginPath(); ctx.moveTo(-6 * s, -14 * s); ctx.quadraticCurveTo(0, -14 * s, 0, -10 * s); ctx.quadraticCurveTo(0, -14 * s, 6 * s, -14 * s); ctx.moveTo(0, -10 * s); ctx.lineTo(0, 10 * s); ctx.moveTo(-6 * s, 14 * s); ctx.quadraticCurveTo(0, 14 * s, 0, 10 * s); ctx.quadraticCurveTo(0, 14 * s, 6 * s, 14 * s); ctx.stroke(); };
  d(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6 * s; d(); ctx.restore();
}

// ---------------------------------------------------------------- shots
const ICONS = ['instagram', 'tiktok', 'linkedin', 'youtube', 'facebook', 'x', 'threads', 'pinterest', 'reddit', 'snapchat'];
function shotFull(ctx, u, [u0, u1], a, IMG = {}) {
  cover(ctx, F(a.seq, fr(u, u0, a.off)), 0, 0, W, H, { zoom: Math.pow(a.push ?? 1.07, prog(u, u0, u1)) * lerp(1.05, 1, springU(u, u0, SPRING.gentle)), bw: a.bw, fy: a.fy ?? 0.5 });
  if (a.word) {
    const g = ctx.createLinearGradient(0, 0, W * 0.6, 0); g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bigWord(ctx, u, a.word, a.w0 ?? u0, 150, H * 0.53);
    if (a.sub) subLine(ctx, u, a.sub, a.w0 ?? u0, 150, H * 0.53 + 62);
    if (a.icons) {                                       // the platforms it posts to, one tile per beat-quarter
      const s = 84, gap = 16, y = H * 0.53 + 56, t0 = (a.w0 ?? u0) + 0.45;
      ICONS.forEach((n, i) => {
        const im = IMG['ic_' + n]; if (!im) return;
        const k = springU(u, t0 + i * 0.12, SPRING.bouncy); if (k <= 0) return;
        const x = 150 + i * (s + gap), sc = lerp(0.4, 1, Math.min(k, 1.2));
        ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(x + s / 2, y + s / 2); ctx.scale(sc, sc);
        ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
        ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore();
      });
    }
  }
}
function shotBox(ctx, u, [u0, u1], a) {
  const k = springU(u, u0, SPRING.snappy), w = W * (a.w || 0.74) * lerp(1.04, 1, k), h = w * 9 / 16;
  cover(ctx, F(a.seq, fr(u, u0, a.off)), (W - w) / 2, H * 0.46 - h / 2, w, h, { zoom: Math.pow(1.08, prog(u, u0, u1)), bw: a.bw });
}
function shotObj(ctx, u, [u0, u1], a) {
  const k = springU(u, u0, SPRING.snappy);
  const h = H * (a.h || 0.9) * lerp(1.05, 1, k), w = h * 9 / 16;
  const cx = a.word ? W * 0.36 : W / 2, y = H * 0.46 - h / 2;
  cover(ctx, F(a.seq, fr(u, u0, a.off)), cx - w / 2, y, w, h, { zoom: Math.pow(1.06, prog(u, u0, u1)), bw: a.bw });
  if (!a.crisp) feather(ctx, cx - w / 2 - 1, y - 1, w + 2, h + 2, w * 0.16);
  if (a.word) { bigWord(ctx, u, a.word, a.w0 ?? u0, cx + w / 2 + 70, H * 0.49); if (a.sub) subLine(ctx, u, a.sub, u0 - 0.4, cx + w / 2 + 70, H * 0.49 + 62); }
}
function shotTri(ctx, u, [u0, u1], a) {
  const h = H * 0.8, w = h * 9 / 16, gap = 24, x0 = W * 0.06;
  a.seqs.forEach((s, i) => {
    const t0 = u0 + i * 0.5; if (u < t0) return;
    const k = springU(u, t0, SPRING.snappy);
    const ww = w * lerp(0.9, 1, k), hh = ww * 16 / 9, x = x0 + i * (w + gap) + (w - ww) / 2, y = H * 0.46 - hh / 2 + (1 - k) * 30;
    ctx.save(); ctx.globalAlpha = clamp(k * 2); cover(ctx, F(s, fr(u, t0)), x, y, ww, hh, { zoom: Math.pow(1.05, prog(u, t0, u1)) }); ctx.restore();
  });
  bigWord(ctx, u, a.word, u0 + 1, x0 + 3 * w + 2 * gap + 70, H * 0.49);
}
function shotAlone(ctx, u, [u0, u1], a) {
  const h = H * lerp(0.86, 0.66, E.outCubic(prog(u, u0, u1))), w = h * 9 / 16;
  cover(ctx, F(a.seq, fr(u, u0)), (W - w) / 2, H * 0.46 - h / 2, w, h, { bw: true });
  feather(ctx, (W - w) / 2 - 1, H * 0.46 - h / 2 - 1, w + 2, h + 2, w * 0.24);
}
function shotUntil(ctx, u, [u0]) {
  const k = springU(u, 29.5, SPRING.gentle); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k) * (1 - prog(u, 31.5, 31.9)); text(ctx, 'until now.', W / 2, H * 0.5 + 10, font(30, 500, UI), '#fff', 'center', 0.4); ctx.restore();
}
function shotLogo(ctx, u, [u0, u1], a, IMG) {        // "Marcus for Marketing."
  const k = springU(u, u0 - 0.08, SPRING.bouncy);
  const mw = W * 0.17, mh = mw * IMG.mark.height / IMG.mark.width;
  const lift = springU(u, 32.45, SPRING.snappy) * 60;
  const z = lerp(1.4, 1, k) * Math.pow(1.04, prog(u, u0, u1));
  ctx.save(); ctx.translate(W / 2, H * 0.46 - lift); ctx.scale(z, z); ctx.globalAlpha = clamp(k * 1.5); ctx.drawImage(IMG.mark, -mw / 2, -mh / 2, mw, mh); ctx.restore();
  const t = springU(u, 32.45, SPRING.snappy);
  if (t > 0) {
    const f = font(84, 700, D), y = H * 0.46 + mh / 2 + 70 - lift + (1 - t) * 20;
    const w1 = layout(ctx, 'Marcus ', f, -2.5).width, w3 = layout(ctx, 'for ', f, -2.5).width, w2 = layout(ctx, 'Marketing', f, -2.5).width, x = W / 2 - (w1 + w3 + w2) / 2;
    ctx.save(); ctx.globalAlpha = clamp(t); text(ctx, 'Marcus', x, y, f, '#fff', 'left', -2.5);
    ctx.globalAlpha = clamp(t) * 0.7; text(ctx, 'for', x + w1, y, f, '#fff', 'left', -2.5);
    ctx.globalAlpha = clamp(t); text(ctx, 'Marketing', x + w1 + w3, y, f, THEME === 'color' ? '#fff' : VIOLET, 'left', -2.5); ctx.restore();
  }
  const f = bump(u, u0, 0.3); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${0.9 * f})`; ctx.fillRect(0, 0, W, H); }
}
// one real UI element, isolated on the black stage (ref 2)
function shotUI(ctx, u, [u0, u1], a) {
  const m = UIM[a.ui], [, , cw, ch] = m.clip;
  const img = F(`u_${a.ui}`, typeof a.f === 'function' ? a.f(u) : (a.f || 0)); if (!img) return;
  const [fx, fy] = a.focus ? a.focus(u) : [cw / 2, ch / 2];
  const z = (W * a.fit / Math.min(cw, 1152)) * lerp(1.05, 1, springU(u, u0, SPRING.gentle)) * Math.pow(1 + (a.push ?? 0.05), prog(u, u0, u1));
  const ox = W / 2 - fx * z, oy = H * 0.46 - fy * z;                  // screen position of the clip's top-left
  const S = (p) => [ox + p[0] * z, oy + p[1] * z];
  ctx.drawImage(img, ox, oy, cw * z, ch * z);
  feather(ctx, ox - 1, oy - 1, cw * z + 2, ch * z + 2, Math.min(90, ch * z * 0.22));
  if (a.beam) { const b = a.beam(u); if (b) { const [x, y] = S(b); ibeam(ctx, x, y, z / 1.6); } }
  if (a.cursor && u >= a.cursor.t[0] - 0.3) {
    const c = a.cursor, to = typeof c.to === 'string' ? m.targets[c.to] : c.to;
    const p = E.inOutCubic(prog(u, c.t[0], c.t[1]));
    const [x0, y0] = S(c.from), [x1, y1] = S(to);
    const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
    if (c.click && u > c.click) { const r = prog(u, c.click, c.click + 0.9); ctx.save(); ctx.globalAlpha = 0.6 * (1 - r); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x1, y1, 22 + 60 * r, 0, M.TAU); ctx.stroke(); ctx.restore(); }
    pointer(ctx, x - 4, y - 2, c.click ? 1 - 0.14 * bump(u, c.click, 0.2) : 1);
  }
}
function shotFlash(ctx, u, [u0, u1], a) {
  cover(ctx, F(a.seq, fr(u, u0)), 0, 0, W, H, { zoom: lerp(1.14, 1.02, E.outCubic(prog(u, u0, u1))) });
}
// end (ref 2): each line alone, small, centred — the name, the promise, the address, the mark
function shotEnd(ctx, u, [u0], a, IMG) {
  const out = 1 - prog(u, 96.7, 97.45);
  const card = (t0, t1, draw) => { if (u < t0 || u >= t1) return; const k = springU(u, t0, SPRING.gentle); ctx.save(); ctx.globalAlpha = clamp(k * 1.3) * out; draw(k); ctx.restore(); };
  card(88, 91, (k) => { const mw = W * 0.13, mh = mw * IMG.mark.height / IMG.mark.width, s = lerp(1.12, 1, k);
    ctx.translate(W / 2, H * 0.42); ctx.scale(s, s); ctx.drawImage(IMG.mark, -mw / 2, -mh / 2, mw, mh);
    const t = springU(u, 88.35, SPRING.snappy); ctx.globalAlpha *= clamp(t); text(ctx, 'Marcus', 0, mh / 2 + 100 + (1 - t) * 14, font(92, 700, D), '#fff', 'center', -2); });
  card(91, 93.9, () => {
    const line = 'Marketing, handled.', n = Math.round(line.length * clamp((u - 91.15) / 1.3)), f = font(104, 700, D);
    const full = layout(ctx, line, f, -3).width, x = W / 2 - full / 2, y = H * 0.47;
    text(ctx, line.slice(0, Math.min(n, 11)), x, y, f, '#fff', 'left', -3);
    if (n > 11) text(ctx, line.slice(11, n), x + layout(ctx, 'Marketing, ', f, -3).width, y, f, THEME === 'color' ? '#D9C9FF' : VIOLET, 'left', -3);
  });
  card(93.9, 95.7, () => text(ctx, 'getmarcus.ai', W / 2, H * 0.47, font(80, 650, D), '#fff', 'center', -2));
  card(95.7, 100, (k) => { const mw = W * 0.075, mh = mw * IMG.mark.height / IMG.mark.width; ctx.drawImage(IMG.mark, W / 2 - mw / 2, H * 0.46 - mh / 2, mw, mh); });
}
function shotBlack() {}

// ---------------------------------------------------------------- captions: the VO, tiny, split into phrases across shots (ref 2)
const CHUNKS = VO.flatMap(([a, b, s]) => {
  const parts = s.match(/[^,.]+[,.]?/g).map((p) => p.trim()).filter(Boolean);
  const total = parts.reduce((n, p) => n + p.length, 0); let t = a;
  return parts.map((p) => { const d = (b - a) * p.length / total, c = [t, t + d, p]; t += d; return c; });
});
function caption(ctx, u) {
  if (u >= 88) return;
  const c = CHUNKS.find(([a, b]) => u >= a - 0.05 && u < b + 0.35); if (!c) return;
  const k = springU(u, c[0] - 0.05, SPRING.snappy), out = 1 - prog(u, c[1] + 0.2, c[1] + 0.35);
  ctx.save(); ctx.globalAlpha = clamp(k) * out * 0.9; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 12;
  text(ctx, c[2].toLowerCase(), W / 2, H - 82 + (1 - k) * 6, font(28, 500, UI), '#fff', 'center', 0.3); ctx.restore();
}

// ---------------------------------------------------------------- film
const KINDS = { full: shotFull, box: shotBox, obj: shotObj, tri: shotTri, alone: shotAlone, until: shotUntil, logo: shotLogo, ui: shotUI, flash: shotFlash, end: shotEnd, black: shotBlack };
const GRAIN = [];
function paint(ctx, u, IMG) {
  STAGE = stageAt(u); ctx.fillStyle = rgba(1); ctx.fillRect(0, 0, W, H);
  const s = SHOTS.find(([a, b]) => u >= a && u < b) || SHOTS[SHOTS.length - 1];
  KINDS[s[2]](ctx, u, [s[0], s[1]], s[3], IMG);
  const pop = POPS.find((p) => u >= p - 0.02 && u < p + 0.14); if (pop) { ctx.fillStyle = THEME === 'color' ? '#fff' : DEEP; ctx.fillRect(0, 0, W, H); }
  caption(ctx, u);
}
let PCV = null;
M.film({
  fonts: [font(100, 700, D), font(100, 650, D), font(40, 500, UI), font(34, 600, UI)],
  images: { mark: 'assets/img/mark-white.png', ...Object.fromEntries(ICONS.map((n) => ['ic_' + n, `assets/img/icons/${n}.svg`])) },
  hits: HITS,
  samples: 8,
  async prepare(t0, t1) {
    COLLECT = new Set();
    PCV = PCV || Object.assign(document.createElement('canvas'), { width: 4, height: 4 });
    const c = PCV.getContext('2d');
    for (const t of [t0, (t0 + t1) / 2, t1]) paint(c, M.U(t), { mark: PCV });
    const keys = COLLECT; COLLECT = null; await load(keys);
  },
  init() {
    for (let n = 0; n < 4; n++) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
      const id = c.createImageData(256, 256); const r = M.mulberry32(91 + n);
      for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
      c.putImageData(id, 0, 0); GRAIN.push(cv);
    }
  },
  draw(ctx, u, t, IMG) { paint(ctx, u, IMG); },
  post(ctx, u, t) {
    const g = ctx.createRadialGradient(W / 2, H * 0.47, H * 0.45, W / 2, H * 0.47, W * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${THEME === 'color' ? 0.22 : 0.4})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = ctx.createPattern(GRAIN[Math.floor(t * 24) % 4], 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  },
});
