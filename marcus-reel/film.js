// Marcus — Marketing, handled. Pure function of time: window.seek(t) paints frame t (lib/motion.js).
// Timing in beats (u) on beats.json (120 bpm, 0.5 s a beat). docs/shotlist.md is the plan.
// UI is drawn from the Marcus frontend's own components (strings, colours, layout quoted from
// frontend/src/pages/MarketingHomePage.jsx, ProjectMarketingPage.jsx, UgcStudioPage.jsx,
// components/social/SocialAutopost.jsx, components/marketing/AdsManagerPanel.jsx,
// MarketingAutopilot.jsx, pages/leads/MyLeadFinder.jsx). Numbers are SAMPLE data for the mock.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, text, rrect, cover, hash01, bump } = M;

// ---------------------------------------------------------------- tokens (Marcus dark theme)
const C = {
  bg: '#000000', surf: '#1A1A1A', surf2: '#242424', surf3: '#2E2E2E',
  line: 'rgba(255,255,255,0.10)', line2: 'rgba(255,255,255,0.18)',
  txt: 'rgba(255,255,255,0.94)', mute: 'rgba(255,255,255,0.50)', faint: 'rgba(255,255,255,0.28)',
  violet: '#57068C', violetLt: '#A98BF5', green: '#34D399', amber: '#F59E0B',
};
const D = 'Display', UI = 'UI';
const S = FORMAT.pick({ '9x16': 2.55, '16x9': 1.8, '1x1': 2.0 });          // web px -> canvas px
const CY = FORMAT.pick({ '9x16': H * 0.43, '16x9': H * 0.45, '1x1': H * 0.45 });
const CAP_Y = FORMAT.pick({ '9x16': 1468, '16x9': H - 92, '1x1': H - 110 });

// ---------------------------------------------------------------- scenes (beats)
const SC = [
  [0, 4, hook1], [4, 8, hook2], [8, 12, logo], [12, 20, composer], [20, 24, reading],
  [24, 28, brand], [28, 32, ugc], [32, 36, posts], [36, 40, ads], [40, 44, roas],
  [44, 48, leads], [48, 54, autopilot], [54, 57, handled], [57, 61, endcard],
];
const CAPS = [
  [8, 12, 'so we built one.'], [12, 20, 'drop your link.'], [20, 24, 'marcus reads your brand,'],
  [24, 28, 'learns your look,'], [28, 32, 'makes the content,'], [32, 36, 'posts it everywhere,'],
  [36, 40, 'runs the ads,'], [40, 44, 'keeps the winners,'], [44, 48, 'finds your customers,'],
  [48, 54, 'and keeps it all going.'],
];

const HITS = [
  [0, 'Every', 'thud', { pitch: 70, to: 45 }], [0.5, 'company', 'tick'], [1.5, 'needs', 'tick'], [2, 'marketing.', 'thud', { pitch: 80, to: 50 }],
  [4, 'Most', 'click'], [4.5, "can't", 'tick'], [5, 'afford', 'tick'], [6, 'a whole', 'tick'], [6.5, 'team.', 'thud', { pitch: 70, to: 40 }],
  [7.5, 'swell into drop', 'swell'], [8, 'logo lands (drop)', 'impact'],
  [12, 'composer', 'click'], [12.6, 'typing prompt', 'type', { len: 1.1, n: 16 }],
  [15.4, 'click website pill', 'tick'], [15.7, 'typing url', 'type', { len: 0.7, n: 10 }],
  [18, 'send', 'click'], [18.05, 'send pop', 'pop', { pitch: 'E6' }],
  [20, 'reading', 'whoosh', { len: 0.4, from: 900, to: 3000 }], [21.33, 'line 2', 'tick'], [22.66, 'line 3', 'tick'],
  [24, 'brand kit', 'click'], [24.5, 'swatch 1', 'blip', { pitch: 'C6' }], [24.75, 'swatch 2', 'blip', { pitch: 'D6' }], [25, 'swatch 3', 'blip', { pitch: 'F6' }],
  [25.25, 'swatch 4', 'blip', { pitch: 'G6' }], [25.5, 'swatch 5', 'blip', { pitch: 'C7' }],
  [28, 'ugc', 'click'], [28.75, 'generate click', 'click'], [30, 'cards fan', 'whoosh', { len: 0.35, from: 2400, to: 700 }], [30.1, 'cards land', 'thud'],
  [32, 'post it everywhere', 'click'], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [32.5 + i * 0.25, `chip ${i}`, 'blip', { pitch: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7', 'E7'][i] }]),
  [35, 'post click', 'click'], [35.1, 'posted', 'bell', { pitch: 'G6' }],
  [36, 'ads manager', 'click'], [37, 'cursor row', 'tick'], [37.75, 'row', 'tick'], [38.5, 'row', 'tick'], [39.25, 'row', 'tick'],
  [40, 'roas', 'click'], [40.5, 'roas roll', 'riser', { len: 0.9 }], [42, 'roas lands', 'coins'], [42.75, 'pause losers', 'click'],
  [44, 'lead finder', 'click'], [44.4, 'type business', 'type', { len: 0.5, n: 6 }], [45, 'type city', 'type', { len: 0.5, n: 6 }], [45.75, 'find leads', 'click'],
  ...[0, 1, 2, 3].map((i) => [46.25 + i * 0.3, `lead ${i}`, 'pop', { pitch: ['A5', 'C6', 'E6', 'A6'][i] }]),
  [48, 'autopilot', 'click'], [49.5, 'swell', 'swell'], [50, 'SWITCH ON', 'impact'],
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => [50.75 + i * 0.2, `day ${i}`, 'tick']), [52.5, 'summary', 'bell', { pitch: 'C7' }],
  [54, 'Marketing,', 'thud', { pitch: 70, to: 45 }], [55, 'handled.', 'thud', { pitch: 90, to: 50 }],
  [56.5, 'swell', 'swell'], [57, 'end card', 'impact'], [57.6, 'logo', 'bell', { pitch: 'F6' }],
];

// ---------------------------------------------------------------- helpers
const T = (ctx, s, x, y, size, w, color, align = 'left', track = 0) => text(ctx, s, x, y, font(size, w, UI), color, align, track);
const tw = (ctx, s, size, w, track = 0) => layout(ctx, s, font(size, w, UI), track).width;
const typed = (s, u, a, b) => s.slice(0, Math.round(s.length * clamp((u - a) / (b - a))));
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

function stage(ctx, u, a, b, fn, { push = 0.06, cy = CY, from = 1.035, focus = null } = {}) {
  // camera: lands slightly big on the cut and settles (spring), then a slow log-space push
  const land = lerp(from, 1, springU(u, a, SPRING.gentle));
  const z = land * Math.pow(1 + push, prog(u, a, b));
  const [fx, fy, fz] = focus ? M.springKeys(u, focus.map(([k, x, y, zz]) => [k, [x, y, zz]]), SPRING.gentle) : [0, 0, 1];
  ctx.save(); ctx.translate(W / 2, cy); ctx.scale(S * z * fz, S * z * fz); ctx.translate(-fx, -fy); fn(); ctx.restore();
}
function spot(ctx, cy = CY, r = 0.75, a = 0.10, tint = 0.08) {
  const g = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, Math.max(W, H) * r);
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.35, `rgba(120,60,200,${tint})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function card(ctx, x, y, w, h, r = 16, fillc = C.surf) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = fillc; ctx.fill(); ctx.restore();
  rrect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r); ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.stroke();
}
function pill(ctx, x, y, w, h, fillc, stroke) {
  rrect(ctx, x, y, w, h, h / 2); if (fillc) { ctx.fillStyle = fillc; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
function arrowCursor(ctx, x, y, press = 0, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (1 - 0.12 * press), sc * (1 - 0.12 * press));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.lineTo(4.2, 13); ctx.lineTo(7.2, 19.5); ctx.lineTo(9.6, 18.4);
  ctx.lineTo(6.7, 12.1); ctx.lineTo(12, 12); ctx.closePath();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#000'; ctx.lineWidth = 1.1; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
function ibeam(ctx, x, y, h) {
  ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  const d = () => { ctx.beginPath(); ctx.moveTo(x - 3, y - h / 2); ctx.quadraticCurveTo(x, y - h / 2 + 1, x + 3, y - h / 2);
    ctx.moveTo(x, y - h / 2 + 1); ctx.lineTo(x, y + h / 2 - 1); ctx.moveTo(x - 3, y + h / 2); ctx.quadraticCurveTo(x, y + h / 2 - 1, x + 3, y + h / 2); ctx.stroke(); };
  d(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; d(); ctx.restore();
}
function caret(ctx, x, y, h, u) { if ((u * 2) % 1 < 0.6) { ctx.fillStyle = C.violetLt; ctx.fillRect(x, y - h, 1.4, h * 1.25); } }
function ripple(ctx, x, y, u, u0) {
  const p = prog(u, u0, u0 + 0.6); if (p <= 0 || p >= 1) return;
  ctx.beginPath(); ctx.arc(x, y, 4 + 26 * E.outCubic(p), 0, M.TAU);
  ctx.strokeStyle = `rgba(169,139,245,${0.7 * (1 - p)})`; ctx.lineWidth = 2; ctx.stroke();
}
// cursor path: keys [[u, x, y]], eased between keys
function cur(u, keys) { const v = M.kf(u, keys.map(([k, x, y]) => [k, [x, y]]), E.inOutCubic); return v; }
function sparkle(ctx, x, y, r, color = C.violetLt) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath();
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r); }
  ctx.fillStyle = color; ctx.fill(); ctx.restore();
}
function sw(ctx, x, y, on, k = on ? 1 : 0, big = 1) { // iOS-style switch, violet when on
  const w = 44 * big, h = 26 * big;
  pill(ctx, x, y, w, h, M.mix('#3A3A3A', '#7C3AED', k));
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.arc(x + h / 2 + (w - h) * k, y + h / 2, h / 2 - 3 * big, 0, M.TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
}
function platformIcon(ctx, name, x, y, s) {
  const map = { Instagram: '#E1306C', TikTok: '#25F4EE', LinkedIn: '#0A66C2', X: '#FFFFFF', Facebook: '#1877F2', Threads: '#FFFFFF', YouTube: '#FF0033', Reddit: '#FF4500' };
  rrect(ctx, x, y, s, s, s * 0.28); ctx.fillStyle = '#0E0E0E'; ctx.fill(); ctx.strokeStyle = C.line2; ctx.lineWidth = 1; ctx.stroke();
  const L = { Instagram: '◎', TikTok: '♪', LinkedIn: 'in', X: '𝕏', Facebook: 'f', Threads: '@', YouTube: '▶', Reddit: 'r' }[name];
  const ch = name === 'X' ? 'X' : name === 'Instagram' ? 'IG' : name === 'TikTok' ? 'TT' : name === 'YouTube' ? 'YT' : name === 'Threads' ? '@' : L;
  T(ctx, ch, x + s / 2, y + s * 0.66, s * 0.42, 800, map[name], 'center');
}

// ---------------------------------------------------------------- S hook (big type on black)
function bigWords(ctx, u, lines, accentFrom = 99) {
  const s = FORMAT.safe;
  const maxW = s.w - FORMAT.pick({ '9x16': 36, '16x9': 240, '1x1': 36 });
  const widest = Math.max(...lines.map((l) => layout(ctx, l.map((w) => w[0]).join(' '), font(100, 700, D), -4.5).width));
  const size = Math.min(FORMAT.pick({ '9x16': 170, '16x9': 150, '1x1': 130 }), Math.floor(100 * maxW / widest));
  const lh = size * 1.02, f = font(size, 700, D), track = -0.045 * size;
  const top = FORMAT.pick({ '9x16': H * 0.47, '16x9': H * 0.52, '1x1': H * 0.5 }) - ((lines.length - 1) * lh) / 2 + size * 0.35;
  let wi = 0;
  lines.forEach((line, li) => {
    let x = s.x + FORMAT.pick({ '9x16': 18, '16x9': 120, '1x1': 18 });
    const base = top + li * lh;
    line.forEach(([word, u0]) => {
      const L = layout(ctx, word, f, track);
      const k = springU(u, u0 - 0.22, SPRING.snappy);
      if (k > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(x - 20, base - size * 1.0, L.width + 60, size * 1.28); ctx.clip();
        text(ctx, word, x, base + (1 - k) * size * 1.1, f, wi >= accentFrom ? C.violetLt : '#fff', 'left', track);
        ctx.restore();
      }
      x += L.width + size * 0.26; wi++;
    });
  });
}
function hook1(ctx, u) {
  spot(ctx, H * 0.42, 0.7, 0.05, 0.05);
  ctx.save(); M.zoomAbout(ctx, Math.pow(1.05, prog(u, 0, 4)), W * 0.3, H * 0.42);
  bigWords(ctx, u, [[['Every', 0], ['company', 0.5]], [['needs', 1.5]], [['marketing.', 2]]]);
  ctx.restore();
}
function hook2(ctx, u) {
  spot(ctx, H * 0.42, 0.7, 0.05, 0.05);
  ctx.save(); M.zoomAbout(ctx, Math.pow(1.05, prog(u, 4, 8)), W * 0.3, H * 0.42);
  bigWords(ctx, u, [[['Most', 4]], [["can't", 4.5], ['afford', 5]], [['a', 6], ['whole', 6]], [['team.', 6.5]]], 3);
  ctx.restore();
}

// ---------------------------------------------------------------- S logo (the drop)
function logo(ctx, u, IMG) {
  spot(ctx, CY, 0.8, 0.12, 0.12);
  const k = springU(u, 7.8, SPRING.bouncy);
  const mw = FORMAT.pick({ '9x16': W * 0.5, '16x9': W * 0.24, '1x1': W * 0.4 });
  const mh = mw * (IMG.mark.height / IMG.mark.width);
  const z = lerp(1.25, 1, k) * Math.pow(1.04, prog(u, 8, 12));
  ctx.save(); ctx.translate(W / 2, CY - mh * 0.15); ctx.scale(z, z);
  // diagonal wipe along the mark's slant
  const p = E.outExpo(prog(u, 7.8, 8.5));
  ctx.beginPath(); ctx.moveTo(-mw, mh); ctx.lineTo(-mw + p * mw * 2.6, mh); ctx.lineTo(-mw + p * mw * 2.6 - mh * 0.9, -mh); ctx.lineTo(-mw * 2, -mh); ctx.closePath(); ctx.clip();
  ctx.drawImage(IMG.mark, -mw / 2, -mh / 2, mw, mh);
  ctx.restore();
  const tp = springU(u, 9, SPRING.snappy);
  if (tp > 0) {
    const size = FORMAT.pick({ '9x16': 92, '16x9': 70, '1x1': 80 });
    ctx.save(); ctx.globalAlpha = clamp(tp);
    text(ctx, 'Marcus', W / 2, CY + mh * 0.62 + (1 - tp) * 30, font(size, 700, D), '#fff', 'center', -0.03 * size);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S composer (drop your link)
const PROMPT = 'Grow my coffee brand. I want more online sales.';
const SITE = 'northsideroasters.com';
function composer(ctx, u) {
  spot(ctx);
  stage(ctx, u, 12, 20, () => {
    const w = 380, h = 150, x = -w / 2, y = -h / 2 + 10;
    // page header from MarketingHomePage
    T(ctx, 'Marketing', x + 2, y - 46, 26, 700, C.txt, 'left', -0.6);
    T(ctx, 'Tell Marcus what you want to market.', x + 2, y - 20, 12.5, 400, C.mute);
    card(ctx, x, y, w, h, 18);
    // textarea
    const tx = x + 18, ty = y + 32;
    const typedP = typed(PROMPT, u, 12.6, 14.9);
    if (!typedP) T(ctx, 'What do you want to market? e.g. Handmade matcha sets…', tx, ty, 13.5, 400, C.faint);
    else {
      // wrap at ~2 lines
      const words = typedP.split(' '); let line = '', yy = ty;
      for (const wd of words) { const t2 = line ? line + ' ' + wd : wd; if (tw(ctx, t2, 15, 450) > w - 40) { T(ctx, line, tx, yy, 15, 450, C.txt); line = wd; yy += 21; } else line = t2; }
      T(ctx, line, tx, yy, 15, 450, C.txt);
      if (u < 15.3) caret(ctx, tx + tw(ctx, line, 15, 450) + 1.5, yy, 14, u);
    }
    // toolbar
    const by = y + h - 46;
    pill(ctx, x + 14, by, 32, 32, null, C.line2); T(ctx, '+', x + 30, by + 22, 18, 400, C.mute, 'center');
    // mic
    ctx.save(); ctx.strokeStyle = C.mute; ctx.lineWidth = 1.5; rrect(ctx, x + 61, by + 8, 8, 12, 4); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 65, by + 16, 7, 0, Math.PI); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 65, by + 23); ctx.lineTo(x + 65, by + 26); ctx.stroke(); ctx.restore();
    // website pill
    const px = x + 86, pw = 220, focus = clamp((u - 15.4) * 6);
    pill(ctx, px, by, pw, 32, M.mix('#1A1A1A', '#221A2E', focus), focus > 0.5 ? 'rgba(169,139,245,0.7)' : C.line2);
    // globe
    ctx.save(); ctx.strokeStyle = focus > 0.5 ? C.violetLt : C.mute; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(px + 17, by + 16, 6.5, 0, M.TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(px + 17, by + 16, 3, 6.5, 0, 0, M.TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px + 10.5, by + 16); ctx.lineTo(px + 23.5, by + 16); ctx.stroke(); ctx.restore();
    const tu = typed(SITE, u, 15.7, 16.9);
    if (!tu) T(ctx, 'Your website, for a full overview', px + 30, by + 20.5, 12, 400, C.faint);
    else { T(ctx, tu, px + 30, by + 20.5, 12.5, 500, C.txt); if (u < 17.6) caret(ctx, px + 30 + tw(ctx, tu, 12.5, 500) + 1, by + 21, 11, u); }
    // send
    const sx = x + w - 30, sy = by + 16, press = bump(u, 18.05, 0.25);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(1 - 0.15 * press, 1 - 0.15 * press);
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, M.TAU); ctx.fillStyle = tu.length === SITE.length ? C.violet : '#3A3A3A'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -6); ctx.moveTo(-5, -1); ctx.lineTo(0, -6); ctx.lineTo(5, -1); ctx.stroke(); ctx.restore();
    ripple(ctx, sx, sy, u, 18);
    // reply starting
    const rp = springU(u, 18.4, SPRING.snappy);
    if (rp > 0) {
      ctx.save(); ctx.globalAlpha = clamp(rp); const ry = y + h + 34 + (1 - rp) * 12;
      sparkle(ctx, x + 12, ry - 5, 8); T(ctx, 'Marcus', x + 28, ry, 13, 650, C.txt);
      shimmerText(ctx, 'Reading your website…', x + 28, ry + 22, 13, u); ctx.restore();
    }
    // pointer
    const [cx, cy] = cur(u, [[12, 40, 90], [12.5, tx + 6, ty - 4], [15.0, tx + 6, ty - 4], [15.35, px + 90, by + 16], [17.2, px + 90, by + 16], [17.9, sx + 2, sy + 2]]);
    if (u < 15.3) ibeam(ctx, cx + 230, cy + 26, 18); else arrowCursor(ctx, cx, cy, bump(u, 18.05, 0.25) + bump(u, 15.45, 0.2));
  }, { push: 0.04, focus: [[12, 0, 0, 1], [15.2, 20, 50, 1.3], [17.4, 0, 30, 1.1]] });
}
function shimmerText(ctx, s, x, y, size, u) {
  ctx.save(); ctx.font = font(size, 500, UI);
  const w = ctx.measureText(s).width, ph = ((u * 0.9) % 1) * (w + 160) - 80;
  const g = ctx.createLinearGradient(x + ph - 80, 0, x + ph + 80, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.45)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0.45)');
  ctx.fillStyle = g; ctx.textAlign = 'left'; ctx.fillText(s, x, y); ctx.restore();
}

// ---------------------------------------------------------------- S reading (close-up of status)
const STEPS = ['Reading your website…', 'Looking at what people say about you online…', 'Working out your strategy and your plan…'];
function reading(ctx, u) {
  spot(ctx, CY, 0.7, 0.08, 0.1);
  stage(ctx, u, 20, 24, () => {
    const x = -170;
    sparkle(ctx, x + 10, -58, 11); T(ctx, 'Marcus', x + 30, -52, 17, 650, C.txt);
    T(ctx, SITE, x + 30 + tw(ctx, 'Marcus', 17, 650) + 10, -52, 13, 400, C.mute);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 10, -40, 420, 120); ctx.clip();
    STEPS.forEach((s, i) => {
      const a = (i ? 20 : 19.75) + i * 1.333;
      const k = springU(u, a, SPRING.snappy), out = springU(u, a + 1.333, SPRING.snappy);
      if (k <= 0 || (i < 2 && out >= 0.999)) return;
      const yy = 10 + (1 - k) * 44 - out * 44;
      ctx.save(); ctx.globalAlpha = clamp(k) * (1 - clamp(out) * 0.85);
      // wrap long lines to two
      const words = s.split(' '); let line = '', ly = yy;
      for (const wd of words) { const t2 = line ? line + ' ' + wd : wd; if (tw(ctx, t2, 22, 600, -0.4) > 340) { shimmerText2(ctx, line, x, ly, u); line = wd; ly += 28; } else line = t2; }
      shimmerText2(ctx, line, x, ly, u); ctx.restore();
    });
    ctx.restore();
    // progress hairline
    const p = prog(u, 20, 24);
    rrect(ctx, x, 92, 340, 3, 2); ctx.fillStyle = C.surf3; ctx.fill();
    rrect(ctx, x, 92, 340 * E.outCubic(p), 3, 2); ctx.fillStyle = C.violetLt; ctx.fill();
  }, { push: 0.06 });
}
function shimmerText2(ctx, s, x, y, u) {
  ctx.save(); ctx.font = font(22, 600, UI); ctx.letterSpacing = '-0.4px';
  const w = ctx.measureText(s).width, ph = ((u * 0.7) % 1) * (w + 200) - 100;
  const g = ctx.createLinearGradient(x + ph - 100, 0, x + ph + 100, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0.55)');
  ctx.fillStyle = g; ctx.textAlign = 'left'; ctx.fillText(s, x, y); ctx.letterSpacing = '0px'; ctx.restore();
}

// ---------------------------------------------------------------- S brand kit
const SWATCH = ['#2B1D14', '#6F4E37', '#C8A27A', '#F3E9DC', '#E4572E'];
function brand(ctx, u) {
  spot(ctx);
  stage(ctx, u, 24, 28, () => {
    const w = 380, h = 250, x = -w / 2, y = -h / 2;
    card(ctx, x, y, w, h, 18);
    T(ctx, 'Brand kit', x + 20, y + 34, 18, 700, C.txt, 'left', -0.3);
    T(ctx, 'Northside Roasters · read from 6 pages', x + 20, y + 54, 11.5, 400, C.mute);
    const n = 5, gap = 10, sw = (w - 40 - gap * (n - 1)) / n, sh = 92;
    SWATCH.forEach((c, i) => {
      const k = springU(u, 24.5 + i * 0.25, SPRING.bouncy);
      if (k <= 0) return;
      const sx = x + 20 + i * (sw + gap), sy = y + 74;
      ctx.save(); ctx.translate(sx + sw / 2, sy + sh); ctx.scale(1, k); ctx.translate(-(sx + sw / 2), -(sy + sh));
      rrect(ctx, sx, sy, sw, sh, 10); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = C.line; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(k); T(ctx, c.toUpperCase(), sx + sw / 2, sy + sh + 18, 10.5, 600, C.mute, 'center', 0.4); ctx.restore();
    });
    const tag = '“Slow mornings. Bold coffee.”';
    const tt = typed(tag, u, 26.1, 27.2);
    T(ctx, tt, x + 20, y + h - 26, 19, 600, C.txt, 'left', -0.3);
    // fonts row
    if (u > 25.8) { ctx.save(); ctx.globalAlpha = clamp((u - 25.8) * 4); T(ctx, 'Aa', x + w - 64, y + 36, 22, 700, C.violetLt); T(ctx, 'Fraunces · Inter', x + w - 112, y + 54, 10.5, 400, C.mute); ctx.restore(); }
  }, { push: 0.07 });
}

// ---------------------------------------------------------------- S UGC
function ugc(ctx, u, IMG) {
  spot(ctx);
  const fan = springU(u, 30, SPRING.bouncy);
  stage(ctx, u, 28, 32, () => {
    if (u < 30.05) {
      // UGC Studio prompt + CTA
      const w = 380, x = -w / 2, y = -110;
      card(ctx, x, y, w, 220, 18);
      T(ctx, 'UGC ads', x + 20, y + 34, 18, 700, C.txt, 'left', -0.3);
      T(ctx, 'What are you promoting?', x + 20, y + 62, 12, 600, C.mute);
      rrect(ctx, x + 20, y + 72, w - 40, 54, 10); ctx.fillStyle = C.surf2; ctx.fill();
      T(ctx, 'Creator-style ads for Northside Roasters', x + 32, y + 95, 12.5, 450, C.txt);
      T(ctx, 'cold brew. Morning people, 25–40.', x + 32, y + 113, 12.5, 450, C.txt);
      ['9:16', '3:4', '1:1', '16:9'].forEach((r, i) => { const on = i === 0; pill(ctx, x + 20 + i * 52, y + 138, 46, 22, on ? '#fff' : null, on ? null : C.line2); T(ctx, r, x + 43 + i * 52, y + 153, 10.5, 600, on ? '#000' : C.mute, 'center'); });
      const bx = x + 20, by = y + 172, bw = w - 40, press = bump(u, 28.8, 0.25);
      ctx.save(); ctx.translate(bx + bw / 2, by + 18); ctx.scale(1 - 0.04 * press, 1 - 0.04 * press); ctx.translate(-(bx + bw / 2), -(by + 18));
      pill(ctx, bx, by, bw, 36, C.violet); T(ctx, 'Generate my UGC ads →', bx + bw / 2, by + 23, 13.5, 650, '#fff', 'center'); ctx.restore();
      ripple(ctx, bx + bw / 2 + 40, by + 18, u, 28.75);
      // progress
      const p = prog(u, 28.9, 29.9);
      if (p > 0) {
        T(ctx, 'Generating visuals and animating videos…', x + 20, y + 244, 12, 500, C.mute);
        rrect(ctx, x + 20, y + 254, w - 40, 4, 2); ctx.fillStyle = C.surf3; ctx.fill();
        rrect(ctx, x + 20, y + 254, (w - 40) * E.inOutCubic(p), 4, 2); ctx.fillStyle = C.violetLt; ctx.fill();
      }
      const [cx, cy] = cur(u, [[28, 150, 140], [28.6, bx + bw / 2 + 40, by + 20]]);
      arrowCursor(ctx, cx, cy, bump(u, 28.8, 0.25));
    } else {
      // three 9:16 ads fan out
      const imgs = [IMG.ugcA, IMG.ugcB, IMG.ugcC];
      const cw = 122, ch = cw * 16 / 9;
      [0, 2, 1].forEach((i) => {
        const d = i - 1, k = fan;
        const xx = d * 124 * k, rot = d * 0.07 * k, yy = Math.abs(d) * 14 * k;
        const sc = i === 1 ? 1.06 : 0.96;
        ctx.save(); ctx.translate(xx, yy + 10); ctx.rotate(rot); ctx.scale(sc, sc);
        ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
        rrect(ctx, -cw / 2, -ch / 2, cw, ch, 14); ctx.fillStyle = '#111'; ctx.fill(); ctx.shadowColor = 'transparent';
        if (imgs[i]) cover(ctx, imgs[i], -cw / 2, -ch / 2, cw, ch, { radius: 14, zoom: 1 + 0.06 * prog(u, 30, 32) });
        rrect(ctx, -cw / 2 + 0.5, -ch / 2 + 0.5, cw - 1, ch - 1, 14); ctx.strokeStyle = C.line2; ctx.stroke();
        pill(ctx, -cw / 2 + 8, -ch / 2 + 8, 34, 17, 'rgba(0,0,0,0.6)'); T(ctx, '9:16', -cw / 2 + 25, -ch / 2 + 20, 9, 700, '#fff', 'center');
        // caption strip like UGC
        const lines = ['POV: your 7am', 'just got better', 'this cold brew?', 'unreal.', 'slow mornings', 'hit different'];
        T(ctx, lines[i * 2], 0, ch / 2 - 46, 11, 800, '#fff', 'center'); T(ctx, lines[i * 2 + 1], 0, ch / 2 - 31, 11, 800, '#fff', 'center');
        ctx.restore();
      });
      if (u > 30.4) { ctx.save(); ctx.globalAlpha = clamp((u - 30.4) * 3); T(ctx, 'Your UGC ads (3 of 3)', 0, -ch / 2 - 24, 13, 650, C.txt, 'center'); ctx.restore(); }
    }
  }, { push: 0.07 });
}

// ---------------------------------------------------------------- S post it everywhere
const PLAT = ['Instagram', 'TikTok', 'LinkedIn', 'X', 'Facebook', 'Threads', 'YouTube', 'Reddit'];
function posts(ctx, u) {
  spot(ctx);
  stage(ctx, u, 32, 36, () => {
    const w = 380, h = 300, x = -w / 2, y = -h / 2;
    card(ctx, x, y, w, h, 18);
    T(ctx, 'Post it everywhere', x + 20, y + 36, 20, 700, C.txt, 'left', -0.4);
    T(ctx, 'Marcus wrote a post for each platform, riding', x + 20, y + 58, 11.5, 400, C.mute);
    T(ctx, "what's going viral right now.", x + 20, y + 73, 11.5, 400, C.mute);
    const cw = (w - 40 - 10) / 2, chh = 38;
    PLAT.forEach((p, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const cx = x + 20 + col * (cw + 10), cy = y + 92 + row * (chh + 8);
      const on = springU(u, 32.5 + i * 0.25, SPRING.bouncy);
      rrect(ctx, cx, cy, cw, chh, 10); ctx.fillStyle = M.mix('#202020', '#1D2A24', clamp(on)); ctx.fill();
      ctx.strokeStyle = on > 0.5 ? 'rgba(52,211,153,0.45)' : C.line; ctx.lineWidth = 1; ctx.stroke();
      platformIcon(ctx, p, cx + 8, cy + 7, 24);
      T(ctx, p, cx + 40, cy + 24, 13, 600, C.txt);
      if (on > 0) { ctx.beginPath(); ctx.arc(cx + cw - 16, cy + chh / 2, 4 * Math.max(0, on), 0, M.TAU); ctx.fillStyle = C.green; ctx.fill(); }
    });
    const bx = x + 20, by = y + h - 52, bw = w - 40, done = u >= 35.1, press = bump(u, 35.05, 0.25);
    ctx.save(); ctx.translate(bx + bw / 2, by + 18); ctx.scale(1 - 0.04 * press, 1 - 0.04 * press); ctx.translate(-(bx + bw / 2), -(by + 18));
    pill(ctx, bx, by, bw, 36, done ? '#14532D' : '#fff');
    T(ctx, done ? '✓ Posted to 8 channels' : 'Post to Instagram, LinkedIn, X +5', bx + bw / 2, by + 23, 13.5, 650, done ? C.green : '#000', 'center'); ctx.restore();
    ripple(ctx, bx + bw / 2 + 30, by + 18, u, 35);
    const [cx, cy] = cur(u, [[32, 180, 180], [34.6, bx + bw / 2 + 30, by + 20]]);
    arrowCursor(ctx, cx, cy, press);
  }, { push: 0.07 });
}

// ---------------------------------------------------------------- S ads manager table
const ADS = [
  ['01', 'UGC · 7am ritual', true, 142, 611, 'ugcA'], ['02', 'Launch film', true, 118, 401, 'film'],
  ['03', 'UGC · Cold brew', true, 96, 259, 'ugcB'], ['04', 'Poster · Mornings', false, 54, 38, 'ugcC'], ['05', 'UGC · Unboxing', false, 47, 29, 'ugcD'],
];
function ads(ctx, u, IMG) {
  spot(ctx);
  stage(ctx, u, 36, 40, () => {
    const w = 400, h = 318, x = -w / 2, y = -h / 2;
    card(ctx, x, y, w, h, 18);
    T(ctx, 'Ads Manager', x + 20, y + 36, 20, 700, C.txt, 'left', -0.4);
    // segmented
    const segs = ['7 days', '30 days', 'All time']; let sx = x + w - 20 - 168;
    rrect(ctx, sx, y + 18, 168, 26, 8); ctx.fillStyle = C.surf2; ctx.fill();
    segs.forEach((s, i) => { if (i === 1) { rrect(ctx, sx + 2 + i * 56, y + 20, 52, 22, 6); ctx.fillStyle = C.surf3; ctx.fill(); } T(ctx, s, sx + 28 + i * 56, y + 35.5, 10.5, 600, i === 1 ? C.txt : C.mute, 'center'); });
    const cols = [['Ad', x + 20], ['Status', x + 186], ['Spend', x + 248], ['Revenue', x + 298], ['ROAS', x + w - 20]];
    cols.forEach(([c, cx], i) => T(ctx, c, cx, y + 72, 10.5, 600, C.mute, i === 4 ? 'right' : 'left'));
    ctx.fillStyle = C.line; ctx.fillRect(x + 16, y + 82, w - 32, 1);
    const hoverRow = Math.floor(clamp((u - 37) / 0.75, 0, 3.99));
    ADS.forEach(([rk, name, live, spend, rev, img], i) => {
      const k = springU(u, 36.1 + i * 0.15, SPRING.snappy); if (k <= 0) return;
      const ry = y + 90 + i * 44 + (1 - k) * 20;
      ctx.save(); ctx.globalAlpha = clamp(k);
      if (u > 36.9 && i === hoverRow) { rrect(ctx, x + 10, ry, w - 20, 40, 8); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill(); }
      T(ctx, rk, x + 20, ry + 25, 10.5, 600, C.faint);
      if (IMG[img]) cover(ctx, IMG[img], x + 40, ry + 6, 28, 28, { radius: 6 });
      T(ctx, name, x + 76, ry + 20, 12, 600, C.txt); if (i === 0) { pill(ctx, x + 76, ry + 25, 28, 12, 'rgba(169,139,245,0.18)'); T(ctx, 'Top', x + 90, ry + 34, 8, 700, C.violetLt, 'center'); }
      pill(ctx, x + 186, ry + 12, 48, 18, live ? 'rgba(52,211,153,0.14)' : 'rgba(255,255,255,0.06)'); T(ctx, live ? '● Live' : 'Paused', x + 210, ry + 25, 9.5, 700, live ? C.green : C.mute, 'center');
      T(ctx, money(spend), x + 248, ry + 25, 12, 500, C.txt); T(ctx, money(rev), x + 298, ry + 25, 12, 500, C.txt);
      const ro = rev / spend; T(ctx, ro.toFixed(1) + 'x', x + w - 20, ry + 25, 13, 800, ro >= 1 ? C.green : C.amber, 'right');
      ctx.restore();
    });
    const [cx, cy] = cur(u, [[36, 160, 170], [36.9, x + 150, y + 112], [37.75, x + 150, y + 156], [38.5, x + 150, y + 200], [39.25, x + 150, y + 244]]);
    arrowCursor(ctx, cx, cy);
  }, { push: 0.08 });
}

// ---------------------------------------------------------------- S keep the winners (ROAS + chart)
function roas(ctx, u) {
  spot(ctx);
  stage(ctx, u, 40, 44, () => {
    const w = 380, x = -w / 2, y = -215;
    card(ctx, x, y, w, 150, 18);
    T(ctx, 'Keep the winners', x + 20, y + 32, 15, 700, C.txt); T(ctx, 'Judged by ROAS', x + w - 20, y + 32, 11, 500, C.mute, 'right');
    T(ctx, '3 keep running', x + w - 20, y + 127, 11, 600, C.green, 'right');
    const p = E.outCubic(prog(u, 40.5, 42));
    const v = lerp(1.4, 3.2, p);
    const big = 46;
    T(ctx, '1.4x', x + 20, y + 88, big, 750, C.faint, 'left', -1.5);
    const ax = x + 20 + tw(ctx, '1.4x', big, 750, -1.5) + 14;
    T(ctx, '→', ax, y + 84, 28, 500, C.mute);
    const pop = 1 + 0.12 * Math.max(0, wobble(u - 42, 2.5, 5)) * (u > 42 ? 1 : 0);
    ctx.save(); ctx.translate(ax + 40, y + 88); ctx.scale(pop, pop); T(ctx, v.toFixed(1) + 'x', 0, 0, big, 800, C.green, 'left', -1.5); ctx.restore();
    // pause button
    const done = u > 42.8, press = bump(u, 42.78, 0.25);
    pill(ctx, x + 20, y + 108, 108, 28, done ? '#14532D' : '#fff');
    T(ctx, done ? '✓ 2 paused' : 'Pause 2 ads', x + 74, y + 127, 12, 700, done ? C.green : '#000', 'center');
    // chart card
    const cy0 = y + 166, ch = 200;
    card(ctx, x, cy0, w, ch, 18);
    T(ctx, 'Revenue from ads', x + 20, cy0 + 30, 14, 700, C.txt);
    T(ctx, '● Revenue', x + w - 110, cy0 + 30, 10.5, 600, C.violetLt); T(ctx, '- - Spend', x + w - 50, cy0 + 30, 10.5, 600, C.mute);
    const gx = x + 20, gy = cy0 + 52, gw = w - 40, gh = ch - 72;
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(gx, gy + (gh * i) / 3, gw, 1); }
    const N = 30, rev = [], spd = [];
    for (let i = 0; i < N; i++) { const t = i / (N - 1); rev.push(0.12 + 0.7 * t ** 1.6 + 0.08 * Math.sin(i * 1.7) * t + 0.05 * hash01(i, 4)); spd.push(0.22 + 0.06 * Math.sin(i * 0.9) + 0.02 * t); }
    const dp = E.inOutCubic(prog(u, 40.2, 43.4));
    const pt = (arr, i) => [gx + (gw * i) / (N - 1), gy + gh - arr[i] * gh];
    const upto = dp * (N - 1);
    const path = (arr) => { ctx.beginPath(); for (let i = 0; i <= Math.floor(upto); i++) { const [px, py] = pt(arr, i); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      const f = upto % 1, i0 = Math.floor(upto); if (i0 < N - 1) { const [a1, b1] = pt(arr, i0), [a2, b2] = pt(arr, i0 + 1); ctx.lineTo(lerp(a1, a2, f), lerp(b1, b2, f)); } };
    ctx.save(); ctx.setLineDash([4, 4]); path(spd); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
    path(rev); const ex = gx + (gw * upto) / (N - 1);
    ctx.save(); ctx.lineTo(ex, gy + gh); ctx.lineTo(gx, gy + gh); ctx.closePath();
    const g = ctx.createLinearGradient(0, gy, 0, gy + gh); g.addColorStop(0, 'rgba(169,139,245,0.45)'); g.addColorStop(1, 'rgba(169,139,245,0)');
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
    path(rev); ctx.strokeStyle = C.violetLt; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
    if (dp > 0 && dp < 1) { const i0 = Math.min(N - 2, Math.floor(upto)); const [a1, b1] = pt(rev, i0), [a2, b2] = pt(rev, i0 + 1); const hx = lerp(a1, a2, upto - i0), hy = lerp(b1, b2, upto - i0);
      ctx.beginPath(); ctx.arc(hx, hy, 4, 0, M.TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
    const [cx, cy] = cur(u, [[40, 100, 40], [42.4, x + 80, y + 124]]);
    arrowCursor(ctx, cx, cy, press);
  }, { push: 0.04, cy: CY + 10 * S, focus: [[40, 0, -150, 1.1], [41.9, 0, -25, 1]] });
}

// ---------------------------------------------------------------- S lead finder
const LEADS = [
  ['Eastside Espresso Bar', 'Café · Austin · ★ 4.8 (312)', 'Pitch: wholesale cold brew for their summer menu'],
  ['Lamar St. Café', 'Café · Austin · ★ 4.6 (189)', 'Pitch: single-origin beans with branded bags'],
  ['Barton Creek Bakery', 'Bakery · Austin · ★ 4.7 (240)', 'Pitch: a house blend for their breakfast crowd'],
  ['Riverside Brew House', 'Café · Austin · ★ 4.5 (98)', 'Pitch: weekly delivery, no minimum order'],
];
function leads(ctx, u) {
  spot(ctx);
  stage(ctx, u, 44, 48, () => {
    const w = 390, h = 372, x = -w / 2, y = -h / 2;
    card(ctx, x, y, w, h, 18);
    T(ctx, 'Lead Finder', x + 20, y + 36, 20, 700, C.txt, 'left', -0.4);
    pill(ctx, x + w - 98, y + 18, 78, 24, C.surf2, C.line); T(ctx, '240 credits', x + w - 59, y + 34, 10.5, 600, C.txt, 'center');
    const fy = y + 54, fw = (w - 50) / 2;
    [['What kind of business', 'cafés', 44.4, 44.9, 'e.g. dentist, hair salon'], ['Where', 'Austin, TX', 45.0, 45.5, 'e.g. Austin, TX']].forEach(([lab, val, a, b, ph], i) => {
      const fx = x + 20 + i * (fw + 10);
      T(ctx, lab, fx, fy + 10, 10.5, 600, C.mute);
      rrect(ctx, fx, fy + 18, fw, 30, 8); ctx.fillStyle = C.surf2; ctx.fill(); ctx.strokeStyle = u > a && u < b + 0.3 ? 'rgba(169,139,245,0.6)' : C.line; ctx.stroke();
      const tv = typed(val, u, a, b); T(ctx, tv || ph, fx + 10, fy + 38, 12, tv ? 550 : 400, tv ? C.txt : C.faint);
      if (u > a && u < b + 0.3) caret(ctx, fx + 10 + tw(ctx, tv, 12, 550) + 1, fy + 39, 11, u);
    });
    const bx = x + 20, by = fy + 58, press = bump(u, 45.8, 0.25);
    ctx.save(); ctx.translate(bx + 50, by + 15); ctx.scale(1 - 0.06 * press, 1 - 0.06 * press); ctx.translate(-(bx + 50), -(by + 15));
    pill(ctx, bx, by, 100, 30, '#fff'); T(ctx, 'Find leads', bx + 50, by + 19.5, 12, 700, '#000', 'center'); ctx.restore();
    ripple(ctx, bx + 50, by + 15, u, 45.75);
    if (u > 46) { T(ctx, `${Math.min(48, Math.round(lerp(12, 48, prog(u, 46, 47.4))))} businesses`, x + w - 20, by + 20, 11, 600, C.mute, 'right'); }
    LEADS.forEach(([n, meta, pitch], i) => {
      const k = springU(u, 46.25 + i * 0.3, SPRING.snappy); if (k <= 0) return;
      const ry = by + 44 + i * 50 + (1 - k) * 18;
      ctx.save(); ctx.globalAlpha = clamp(k);
      ctx.fillStyle = C.line; ctx.fillRect(x + 16, ry - 4, w - 32, 1);
      T(ctx, n, x + 20, ry + 14, 12.5, 650, C.txt); T(ctx, meta, x + 20, ry + 29, 10, 450, C.mute);
      T(ctx, pitch, x + 20, ry + 42, 10, 500, C.violetLt);
      pill(ctx, x + w - 108, ry + 4, 88, 20, null, C.line2); T(ctx, 'Not contacted', x + w - 64, ry + 17.5, 9, 600, C.mute, 'center');
      ctx.restore();
    });
    const [cx, cy] = cur(u, [[44, 120, 80], [45.5, bx + 60, by + 18]]);
    arrowCursor(ctx, cx, cy, press);
  }, { push: 0.07 });
}

// ---------------------------------------------------------------- S autopilot (the hero hit)
function autopilot(ctx, u) {
  const on = u >= 50;
  spot(ctx, CY, 0.8, on ? 0.14 : 0.08, on ? 0.2 : 0.06);
  // flash ring at the switch moment
  const fl = bump(u, 50.05, 0.35);
  stage(ctx, u, 48, 54, () => {
    const w = 390, x = -w / 2, y = -170;
    card(ctx, x, y, w, 96, 18);
    ctx.beginPath(); ctx.arc(x + 26, y + 34, 5, 0, M.TAU); ctx.fillStyle = on ? C.green : '#555'; ctx.fill();
    T(ctx, on ? 'Autopilot is on' : 'Autopilot is off', x + 40, y + 40, 20, 700, C.txt, 'left', -0.4);
    T(ctx, on ? 'Next run Mon, Jan 5, 9:00 AM' : 'Pick when it runs and what it makes, then switch it on.', x + 22, y + 70, 11.5, 400, C.mute);
    const k = springU(u, 50, SPRING.bouncy);
    const sx = x + w - 92, sy = y + 22;
    ctx.save(); ctx.translate(sx + 33, sy + 19); ctx.scale(1 + 0.08 * fl, 1 + 0.08 * fl); ctx.translate(-(sx + 33), -(sy + 19));
    if (fl > 0) { ctx.save(); ctx.shadowColor = 'rgba(124,58,237,0.9)'; ctx.shadowBlur = 40 * fl; pill(ctx, sx, sy, 66, 39, 'rgba(124,58,237,0.6)'); ctx.restore(); }
    sw(ctx, sx, sy, on, clamp(k, 0, 1.1), 1.5); ctx.restore();
    ripple(ctx, sx + 50, sy + 19, u, 50);
    // when it runs
    const y2 = y + 112;
    card(ctx, x, y2, w, 128, 18);
    T(ctx, 'When it runs', x + 20, y2 + 30, 14, 700, C.txt);
    ['Every day', 'Weekdays', 'Mon · Wed · Fri'].forEach((s, i) => { const sel = i === 0 && u > 50.6; const ww = tw(ctx, s, 11, 600) + 22, xs = x + 20 + [0, 74, 148][i];
      pill(ctx, xs, y2 + 42, ww, 24, sel ? '#fff' : null, sel ? null : C.line2); T(ctx, s, xs + ww / 2, y2 + 58, 11, 600, sel ? '#000' : C.mute, 'center'); });
    'MTWTFSS'.split('').forEach((d, i) => {
      const kk = springU(u, 50.75 + i * 0.2, SPRING.bouncy); const dx = x + 20 + i * 40, dy = y2 + 80;
      ctx.save(); ctx.translate(dx + 15, dy + 15); const s2 = 1 + 0.15 * Math.max(0, wobble(u - 50.75 - i * 0.2, 3, 6)) * (kk > 0 ? 1 : 0); ctx.scale(s2, s2);
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, M.TAU); ctx.fillStyle = kk > 0.5 ? '#fff' : C.surf2; ctx.fill(); if (kk <= 0.5) { ctx.strokeStyle = C.line2; ctx.stroke(); }
      T(ctx, d, 0, 4.5, 12, 700, kk > 0.5 ? '#000' : C.mute, 'center'); ctx.restore();
    });
    T(ctx, '9:00 AM', x + w - 20, y2 + 100, 12, 600, C.txt, 'right');
    // summary
    const sp = springU(u, 52.5, SPRING.snappy);
    if (sp > 0) {
      ctx.save(); ctx.globalAlpha = clamp(sp); const yy = y2 + 160 + (1 - sp) * 14;
      T(ctx, 'Every day at 9:00 AM', 0, yy, 13, 500, C.mute, 'center');
      T(ctx, '35 posts a week · 21 ad hooks', 0, yy + 30, 22, 750, C.txt, 'center', -0.5);
      T(ctx, 'Nothing is posted, sent or spent without your click.', 0, yy + 54, 10.5, 400, C.faint, 'center');
      ctx.restore();
    }
    const [cx, cy] = cur(u, [[48, 160, 40], [49.6, sx + 52, sy + 22]]);
    arrowCursor(ctx, cx, cy, bump(u, 50, 0.25));
  }, { push: 0.04, focus: [[48, 0, 0, 1], [48.6, 55, -130, 1.3], [50.9, 0, -40, 1.05]] });
}

// ---------------------------------------------------------------- S end
function handled(ctx, u) {
  spot(ctx, H * 0.42, 0.7, 0.06, 0.08);
  ctx.save(); M.zoomAbout(ctx, Math.pow(1.05, prog(u, 54, 57)), W * 0.3, H * 0.42);
  bigWords(ctx, u, [[['Marketing,', 54]], [['handled.', 55]]], 1);
  ctx.restore();
}
function endcard(ctx, u, IMG) {
  spot(ctx, CY, 0.8, 0.1, 0.1);
  const k = springU(u, 57, SPRING.gentle);
  const mw = FORMAT.pick({ '9x16': W * 0.26, '16x9': W * 0.12, '1x1': W * 0.22 });
  const mh = mw * (IMG.mark.height / IMG.mark.width);
  const z = lerp(1.15, 1, k);
  ctx.save(); ctx.translate(W / 2, CY - mh * 0.4); ctx.scale(z, z);
  ctx.drawImage(IMG.mark, -mw / 2, -mh / 2, mw, mh); ctx.restore();
  const size = FORMAT.pick({ '9x16': 104, '16x9': 80, '1x1': 90 });
  const tp = springU(u, 57.25, SPRING.snappy);
  ctx.save(); ctx.globalAlpha = clamp(tp);
  text(ctx, 'Marcus', W / 2, CY + mh * 0.55 + (1 - tp) * 24, font(size, 700, D), '#fff', 'center', -0.03 * size); ctx.restore();
  const up = springU(u, 57.75, SPRING.snappy);
  ctx.save(); ctx.globalAlpha = clamp(up);
  const s2 = FORMAT.pick({ '9x16': 40, '16x9': 30, '1x1': 34 });
  text(ctx, 'Your whole marketing team, in one chat.', W / 2, CY + mh * 0.55 + size * 0.85 + (1 - up) * 16, font(s2, 450, UI), 'rgba(255,255,255,0.7)', 'center');
  text(ctx, 'marcus-ai.co', W / 2, CY + mh * 0.55 + size * 0.85 + s2 * 1.9 + (1 - up) * 16, font(s2, 650, UI), C.violetLt, 'center');
  ctx.restore();
}

// ---------------------------------------------------------------- caption (small, lowercase, as in the reference)
function caption(ctx, u) {
  const c = CAPS.find(([a, b]) => u >= a && u < b); if (!c) return;
  // the stage falls to black under the caption, so UI never sits behind the words
  const g = ctx.createLinearGradient(0, CAP_Y - 260, 0, CAP_Y - 50);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.94)');
  ctx.fillStyle = g; ctx.fillRect(0, CAP_Y - 260, W, 210); ctx.fillStyle = 'rgba(0,0,0,0.94)'; ctx.fillRect(0, CAP_Y - 50, W, H);
  const [a, , s] = c, size = FORMAT.pick({ '9x16': 52, '16x9': 38, '1x1': 42 });
  const f = font(size, 500, UI), words = s.split(' ');
  ctx.font = f; const total = ctx.measureText(s).width; let x = W / 2 - total / 2;
  words.forEach((wd, i) => {
    const k = springU(u, a + 0.15 + i * 0.12, SPRING.snappy), ww = ctx.measureText(wd + ' ').width;
    if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k) * 0.92; text(ctx, wd, x, CAP_Y + (1 - k) * 14, f, '#fff'); ctx.restore(); }
    x += ww;
  });
}

// ---------------------------------------------------------------- grain + vignette (post, after motion blur)
let GRAIN = [];
M.film({
  fonts: [font(100, 700, D), font(40, 500, UI), font(40, 400, UI), font(40, 800, UI)],
  images: {
    mark: 'assets/img/mark-white.png', ugcA: 'assets/img/ugc_2.0.jpg', ugcB: 'assets/img/posts_2.0.jpg',
    ugcC: 'assets/img/brand_2.0.jpg', ugcD: 'assets/img/ads_2.0.jpg', film: 'assets/img/film_2.0.jpg',
  },
  hits: HITS,
  samples: 12,
  init() {
    for (let n = 0; n < 4; n++) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
      const id = c.createImageData(256, 256); const r = M.mulberry32(77 + n);
      for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
      c.putImageData(id, 0, 0); GRAIN.push(cv);
    }
  },
  draw(ctx, u, t, IMG) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    const sc = SC.find(([a, b]) => u >= a && u < b) || SC[SC.length - 1];
    sc[2](ctx, u, IMG);
    caption(ctx, u);
  },
  post(ctx, u, t) {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
    const pat = ctx.createPattern(GRAIN[Math.floor(t * 24) % 4], 'repeat'); ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); ctx.restore();
  },
});
