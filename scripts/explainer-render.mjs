#!/usr/bin/env node
/**
 * explainer-render.mjs — ORIGINAL silent visual explainer for the
 * federated-cartpole-showcase.
 *
 * Output: public/media/explainer.mp4       (1280x720, 24 fps, 82 s, no audio)
 *         public/media/explainer-poster.jpg
 *
 * Method: every frame is a time-driven SVG string placed into an offscreen
 * Chromium page (project playwright-core + local browser cache), screenshotted
 * to PNG and piped directly into ffmpeg stdin (libx264, yuv420p, +faststart).
 * No network access, no new dependencies, no external assets; text uses local
 * Liberation Sans / DejaVu Sans system fonts.
 *
 * All quantitative content (pole lengths, per-client fit steps, evaluation
 * series, four-cell endpoints) is read at runtime from src/data/generated/
 * *.json — the frozen, hash-checked exports. Nothing is invented; purely
 * illustrative animations carry an explicit on-screen label.
 *
 * Regenerate:   node scripts/explainer-render.mjs
 * QC still:     node scripts/explainer-render.mjs --still 53 /tmp/qc53.png
 * Poster only:  node scripts/explainer-render.mjs --poster-only
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'media');
const OUT_MP4 = path.join(OUT_DIR, 'explainer.mp4');
const OUT_POSTER = path.join(OUT_DIR, 'explainer-poster.jpg');

// ---------------------------------------------------------------- constants
const W = 1280;
const H = 720;
const FPS = 24; // 24 fps: smoother line/camera motion; still cheap to render/encode
const DUR = 82; // seconds
const FRAMES = FPS * DUR;
const CHROMIUM = chromium.executablePath();

const C = {
  bg: '#0d131d',
  ink: '#eef3f9',
  dim: '#9aa7ba',
  faint: '#64728a',
  teal: '#45d6c8',
  tealSoft: 'rgba(69,214,200,0.14)',
  amber: '#ffb454',
  amberSoft: 'rgba(255,180,84,0.18)',
  red: '#ff7a70',
  grid: 'rgba(255,255,255,0.05)',
  stroke: 'rgba(255,255,255,0.18)',
  card: 'rgba(255,255,255,0.045)',
  client: ['#45d6c8', '#6ea8fe', '#b58cff', '#ff8fab', '#ffc86b'],
};

// ---------------------------------------------------------------- data (frozen exports)
const GEN = path.join(ROOT, 'src', 'data', 'generated');
const load = (n) => JSON.parse(fs.readFileSync(path.join(GEN, n), 'utf8'));

const HET5 = load('het_N5.json');
const R = HET5.rounds; // 21 federated rounds, round 0..20
const SERIES_MEAN = R.map((r) => r.server_eval_return_mean);
const SERIES_SD = R.map((r) => r.server_eval_return_std);
const FINAL_MEAN = SERIES_MEAN[SERIES_MEAN.length - 1];
const FINAL_SD = SERIES_SD[SERIES_SD.length - 1];
const FIT1 = HET5.clients
  .filter((c) => c.round === 1 && c.phase === 'fit')
  .sort((a, b) => a.partition_id - b.partition_id);
const POLES = HET5.pole_lengths; // [0.32, 0.42, 0.52, 0.58, 0.66]
const STEPS1 = FIT1.map((c) => c.steps); // 96,91,102,126,135
const RETS1 = FIT1.map((c) => c.return_mean); // 19.2,18.2,20.4,25.2,27.0
const STEPS1_TOTAL = STEPS1.reduce((a, b) => a + b, 0); // 550
const STEPS1_MAX = Math.max(...STEPS1);
const CUM_STEPS = R[R.length - 1].cum_train_steps; // 28,943
const EVAL_EP = HET5.config.eval_episodes; // 10
const SEED = HET5.config.base_seed; // 42

const CELL_NAMES = ['homo_N2', 'homo_N5', 'het_N2', 'het_N5'];
const CELLS = CELL_NAMES.map((name) => {
  const d = load(`${name}.json`);
  const fr = d.rounds[d.rounds.length - 1];
  const cr = d.central.rounds[d.central.rounds.length - 1];
  return {
    name,
    het: !!d.heterogeneous,
    localEp: d.config.local_episodes,
    poles: d.pole_lengths,
    fedMean: fr.server_eval_return_mean,
    fedSd: fr.server_eval_return_std,
    cenMean: cr.eval_return_mean,
    cenSd: cr.eval_return_std,
  };
});

const f1 = (v) => v.toFixed(1);
const polesDesc = (c) =>
  c.poles.length > 1 ? `half-poles ${c.poles[0].toFixed(2)}\u2013${c.poles[c.poles.length - 1].toFixed(2)} m` : `half-pole ${c.poles[0].toFixed(2)} m`;
const cellLabel = (c) => `${c.het ? 'het' : 'homo'} \u00b7 ${c.localEp} local ep`;

// ---------------------------------------------------------------- easing / math
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const outC = (t) => 1 - Math.pow(1 - t, 3);
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const back = (t) => {
  const c1 = 1.70158;
  const u = t - 1;
  return 1 + (c1 + 1) * u * u * u + c1 * u * u;
};
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------------------------------------------------------------- svg atoms
const FONT = 'Liberation Sans, DejaVu Sans, sans-serif';

function txt(x, y, s, o = {}) {
  const {
    size = 28, fill = C.ink, w = 400, anchor = 'middle', opacity = 1,
    spacing = 0, italic = false,
  } = o;
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${w}" text-anchor="${anchor}" opacity="${opacity}" letter-spacing="${spacing}"${italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`;
}

function multi(x, y, lines, o = {}) {
  const { size = 24, lh = size * 1.34, anchor = 'middle', ...rest } = o;
  let out = `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}"`;
  for (const [k, v] of Object.entries(rest)) out += ` ${k}="${v}"`;
  out += '>';
  lines.forEach((ln, i) => {
    out += `<tspan x="${x}" dy="${i === 0 ? 0 : lh}">${esc(ln)}</tspan>`;
  });
  return out + '</text>';
}

function rr(x, y, w, h, r, o = {}) {
  const { fill = 'none', stroke = 'none', sw = 1.5, opacity = 1, dash = null } = o;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
}

function line(x1, y1, x2, y2, o = {}) {
  const { stroke = C.stroke, sw = 1.5, opacity = 1, dash = null, dashOff = null, cap = 'round' } = o;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}" stroke-linecap="${cap}"${dash ? ` stroke-dasharray="${dash}"` : ''}${dashOff !== null ? ` stroke-dashoffset="${dashOff}"` : ''}/>`;
}

function circ(cx, cy, r, o = {}) {
  const { fill = 'none', stroke = 'none', sw = 1.5, opacity = 1 } = o;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"/>`;
}

function poly(pts, o = {}) {
  const { fill = 'none', stroke = 'none', sw = 2, opacity = 1, dash = null } = o;
  const p = pts.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(' ');
  return `<polygon points="${p}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
}

function polyline(pts, o = {}) {
  const { stroke = C.teal, sw = 2.5, opacity = 1, dash = null } = o;
  const p = pts.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(' ');
  return `<polyline points="${p}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" opacity="${opacity}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
}

function group(inner, { dx = 0, dy = 0, sc = 1, rot = 0, px = 0, py = 0, opacity = 1 } = {}) {
  let tf = '';
  if (sc !== 1) tf += ` translate(${px} ${py}) scale(${sc}) translate(${-px} ${-py})`;
  if (rot) tf += ` rotate(${rot} ${px} ${py})`;
  if (dx || dy) tf += ` translate(${dx} ${dy})`;
  return `<g opacity="${opacity}"${tf ? ` transform="${tf.trim()}"` : ''}>${inner}</g>`;
}

// ---------------------------------------------------------------- shared drawing
/** Cart-pole rig. (cx, baseY) = track point under cart center. */
function cartPole(cx, baseY, { scale = 1, angle = 0, poleLen = 170, cartW = 96, cartH = 44, poleColor = C.teal, track = 260 } = {}) {
  const s = scale;
  const cartX = cx;
  const cartY = baseY - cartH * s;
  const pivotX = cartX;
  const pivotY = cartY;
  const g = [
    // track
    line(cartX - track * s, baseY, cartX + track * s, baseY, { stroke: C.stroke, sw: 2.5 * s }),
    line(cartX - track * s, baseY, cartX - track * s, baseY - 9 * s, { stroke: C.stroke, sw: 2 * s }),
    line(cartX + track * s, baseY, cartX + track * s, baseY - 9 * s, { stroke: C.stroke, sw: 2 * s }),
    // ground shadow
    `<ellipse cx="${cartX}" cy="${baseY + 9 * s}" rx="${66 * s}" ry="${7 * s}" fill="rgba(0,0,0,0.4)"/>`,
    // cart
    rr(cartX - (cartW / 2) * s, cartY, cartW * s, cartH * s, 9 * s, { fill: '#1d2938', stroke: 'rgba(255,255,255,0.32)', sw: 2 * s }),
    circ(cartX - 24 * s, baseY - 2 * s, 9 * s, { fill: '#2a394d', stroke: 'rgba(255,255,255,0.28)', sw: 1.6 * s }),
    circ(cartX + 24 * s, baseY - 2 * s, 9 * s, { fill: '#2a394d', stroke: 'rgba(255,255,255,0.28)', sw: 1.6 * s }),
    // pole (rotates about pivot; angle in degrees from vertical)
    group(
      line(pivotX, pivotY, pivotX, pivotY - poleLen * s, { stroke: poleColor, sw: 11 * s }) +
        circ(pivotX, pivotY - poleLen * s, 8 * s, { fill: poleColor }),
      { rot: angle, px: pivotX, py: pivotY }
    ),
    circ(pivotX, pivotY, 6.5 * s, { fill: '#eef3f9' }),
  ].join('');
  return g;
}

/** Mini rig used inside client cards. */
function miniPole(cx, baseY, polePx, color, angle) {
  return [
    line(cx - 46, baseY, cx + 46, baseY, { stroke: C.stroke, sw: 2 }),
    rr(cx - 28, baseY - 26, 56, 26, 6, { fill: '#1d2938', stroke: 'rgba(255,255,255,0.3)', sw: 1.6 }),
    group(line(0, 0, 0, -polePx, { stroke: color, sw: 7 }) + circ(0, -polePx, 5.5, { fill: color }), {
      rot: angle, px: cx, py: baseY - 26,
    }),
    circ(cx, baseY - 26, 4.5, { fill: '#eef3f9' }),
  ].join('');
}

/** Tiny MLP glyph. */
function mlpGlyph(cx, cy, color = C.teal, sc = 1) {
  const layers = [
    [-22, [-9, 0, 9]],
    [0, [-13, -4.5, 4.5, 13]],
    [22, [-5, 5]],
  ];
  let edges = '';
  for (let l = 0; l < layers.length - 1; l++) {
    for (const y1 of layers[l][1]) {
      for (const y2 of layers[l + 1][1]) {
        edges += line(cx + layers[l][0] * sc, cy + y1 * sc, cx + layers[l + 1][0] * sc, cy + y2 * sc, { stroke: color, sw: 0.8, opacity: 0.35 });
      }
    }
  }
  let nodes = '';
  for (const [lx, ys] of layers) {
    for (const y of ys) nodes += circ(cx + lx * sc, cy + y * sc, 3.4 * sc, { fill: color, opacity: 0.9 });
  }
  return edges + nodes;
}

/** Wavy trajectory squiggle (stays inside a chip). */
function squiggle(x, y, color, opacity = 0.8) {
  let d = `M ${x} ${y}`;
  for (let i = 0; i < 4; i++) d += ` q 5 ${i % 2 ? 7 : -7} 10 0`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" opacity="${opacity}" stroke-linecap="round"/>`;
}

/** Pill chip with centered text. */
function chip(xRight, cy, label, { size = 20, fill = 'rgba(255,255,255,0.06)', stroke = 'rgba(255,255,255,0.22)', color = C.dim, pad = 13 } = {}) {
  const w = size * 0.52 * label.length + pad * 2;
  return {
    svg:
      rr(xRight - w, cy - 14, w, 28, 14, { fill, stroke, sw: 1.2 }) +
      txt(xRight - w / 2, cy + size * 0.36, label, { size, fill: color }),
    w,
  };
}

/** Sequential big-caption swap (crossfade), one message at a time. */
function captionSwap(p, items, { y = 648, size = 48, fill = C.ink } = {}) {
  let out = '';
  for (const it of items) {
    const o = outC(seg(p, it.a, it.a + 0.02)) * (1 - inOut(seg(p, it.b, it.b + 0.02)));
    if (o > 0.015) out += txt(W / 2, y, it.text, { size, fill, w: 700, opacity: o });
  }
  return out;
}

/** Fine print line. */
function fine(p, a, x, y, s, { anchor = 'middle', size = 21, fill = C.dim } = {}) {
  const o = outC(seg(p, a, a + 0.04));
  return o > 0.01 ? txt(x, y, s, { size, fill, opacity: o, anchor }) : '';
}

// ---------------------------------------------------------------- background
let BG = '';
{
  const defs = `<defs>
<radialGradient id="vgrad" cx="50%" cy="40%" r="80%">
  <stop offset="0%" stop-color="#172234"/>
  <stop offset="100%" stop-color="#0b111b"/>
</radialGradient>
</defs>`;
  let dots = '';
  for (let x = 28; x < W; x += 48) {
    for (let y = 28; y < H; y += 48) {
      dots += `<circle cx="${x}" cy="${y}" r="1.1" fill="rgba(255,255,255,0.05)"/>`;
    }
  }
  BG = defs + `<rect width="${W}" height="${H}" fill="url(#vgrad)"/>` + dots;
}

// ---------------------------------------------------------------- scene 1: the challenge (8 s)
function s1(p) {
  const s = p * 8;
  const theta = 26 * Math.exp(-0.62 * s) * Math.cos(3.4 * s) + 1.5 * Math.sin(1.6 * s + 1);
  const xo = clamp(-70 * Math.sin((theta * Math.PI) / 180) * Math.exp(-0.5 * s), -70, 70);

  const msg1 = txt(W / 2, 190, 'Balancing is a control problem', {
    size: 50, w: 700, opacity: outC(seg(p, 0.05, 0.14)) * (1 - inOut(seg(p, 0.28, 0.32))),
  });
  const msg2 = txt(W / 2, 190, 'Many learners. One shared controller.', {
    size: 50, w: 700, opacity: outC(seg(p, 0.34, 0.44)),
  });
  const tag = txt(64, 694, 'Illustrative animation \u2014 not policy performance', {
    size: 21, fill: C.dim, anchor: 'start', opacity: outC(seg(p, 0.02, 0.10)),
  });
  return msg1 + msg2 + cartPole(640 + xo, 470, { angle: theta, poleLen: 175 }) + tag;
}

// ---------------------------------------------------------------- scene 2: local fits (10 s)
function s2(p, t) {
  const HUBY = 92, CARDY = 300, CARDW = 205, CARDH = 170, GAP = 22;
  const x0 = (W - (5 * CARDW + 4 * GAP)) / 2;
  const centers = [...Array(5)].map((_, i) => x0 + CARDW / 2 + (CARDW + GAP) * i);

  let out = '';
  // hub
  const hubO = outC(seg(p, 0, 0.08));
  out += group(
    rr(480, HUBY, 320, 74, 14, { fill: C.card, stroke: C.teal, sw: 2 }) +
      txt(640, 128, 'one shared policy', { size: 28, w: 700 }) +
      txt(640, 152, 'a small MLP (hidden 128 \u00b7 128)', { size: 18, fill: C.dim }),
    { dy: (1 - hubO) * -16, opacity: hubO }
  );
  // edges + cards
  for (let i = 0; i < 5; i++) {
    const col = C.client[i];
    const eo = seg(p, 0.08 + i * 0.02, 0.18 + i * 0.02);
    const len = Math.hypot(centers[i] - 640, CARDY - (HUBY + 74));
    if (eo > 0) {
      out += line(640, HUBY + 76, centers[i], CARDY - 4, {
        stroke: col, sw: 2, opacity: 0.4 * eo,
        dash: `${len * eo} ${len}`,
      });
    }
    const co = outC(seg(p, 0.12 + i * 0.03, 0.26 + i * 0.03));
    if (co > 0) {
      const sway = 6 * Math.sin(t * 2.1 + i * 1.7);
      const polePx = 26 + (POLES[i] / 0.66) * 58;
      const cx = centers[i];
      out += group(
        rr(cx - CARDW / 2, CARDY, CARDW, CARDH, 12, { fill: C.card, stroke: 'rgba(255,255,255,0.2)', sw: 1.5 }) +
          circ(cx - CARDW / 2 + 16, CARDY + 20, 5, { fill: col }) +
          txt(cx - CARDW / 2 + 30, CARDY + 27, `Client ${i + 1}`, { size: 24, w: 700, anchor: 'start' }) +
          miniPole(cx, CARDY + 132, polePx, col, sway) +
          txt(cx, CARDY + 160, `half-pole ${POLES[i].toFixed(2)} m`, { size: 19, fill: C.amber }),
        { dy: (1 - co) * 22, opacity: co }
      );
    }
  }
  // one-update-per-fit tokens
  for (let i = 0; i < 5; i++) {
    const k = seg(p, 0.52 + i * 0.045, 0.68 + i * 0.045);
    if (k > 0) {
      const yy = lerp(CARDY - 26, CARDY - 58, outC(k));
      out += circ(centers[i], yy, 17, { fill: C.client[i], opacity: k < 1 ? 0.5 + 0.5 * k : 1 });
      out += txt(centers[i], yy + 5.5, '\u0394w', { size: 16, w: 700, fill: '#0d131d' });
    }
  }
  out += captionSwap(p, [
    { a: 0.3, b: 0.56, text: 'Each client fits locally' },
    { a: 0.6, b: 1.05, text: 'One update per client fit' },
  ]);
  out += fine(p, 0.62, 64, 694, 'pole lengths: partitions of run het_N5', { anchor: 'start', size: 20, fill: C.faint });
  return out;
}

// ---------------------------------------------------------------- scene 3: step-weighted FedAvg (11 s)
function s3(p, t) {
  const TOPY = 190, TH = 64, STEP = 82, TX = 120, TW = 350;
  const nodeX = 760, nodeY = (TOPY + (TOPY + 4 * STEP + TH)) / 2, nodeR = 60;

  let out =
    txt(64, 100, 'Step-weighted averaging (FedAvg)', { size: 48, w: 700, anchor: 'start', opacity: outC(seg(p, 0, 0.05)) }) +
    txt(64, 130, `real round-1 fit steps \u00b7 run het_N5`, { size: 21, fill: C.dim, anchor: 'start', opacity: outC(seg(p, 0.03, 0.08)) }) +
    txt(331, 172, 'fit steps (round 1)', { size: 19, fill: C.faint, opacity: outC(seg(p, 0.08, 0.14)) });

  // client tiles with honest, linear weight bars
  for (let i = 0; i < 5; i++) {
    const cy = TOPY + i * STEP + TH / 2;
    const to = outC(seg(p, 0.04 + i * 0.03, 0.18 + i * 0.03));
    if (to <= 0) continue;
    const bo = seg(p, 0.16 + i * 0.03, 0.34 + i * 0.03);
    const barW = 122 * (STEPS1[i] / STEPS1_MAX) * bo;
    const pct = ((STEPS1[i] / STEPS1_TOTAL) * 100).toFixed(1) + '%';
    out += group(
      rr(TX, cy - TH / 2, TW, TH, 10, { fill: C.card, stroke: 'rgba(255,255,255,0.2)', sw: 1.4 }) +
        circ(TX + 20, cy, 5.5, { fill: C.client[i] }) +
        txt(TX + 38, cy - 2, `Client ${i + 1}`, { size: 22, w: 700, anchor: 'start' }) +
        txt(TX + 38, cy + 24, `return ${f1(RETS1[i])}`, { size: 18, fill: C.dim, anchor: 'start' }) +
        rr(270, cy - 5, 122, 10, 5, { fill: 'rgba(255,255,255,0.08)' }) +
        rr(270, cy - 5, Math.max(2, barW), 10, 5, { fill: C.client[i] }) +
        txt(404, cy + 2, `${STEPS1[i]}`, { size: 24, w: 700, anchor: 'start' }) +
        txt(404, cy + 26, pct, { size: 18, fill: C.dim, anchor: 'start' }),
      { dx: (1 - to) * -30, opacity: to }
    );
    // arrow tile -> merge node (draw-in, then continuous flow dashes)
    const ao = seg(p, 0.34 + i * 0.02, 0.46 + i * 0.02);
    if (ao > 0) {
      const dx = nodeX - nodeR - 14 - (TX + TW);
      const dy = nodeY - cy;
      const L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L;
      const ex = TX + TW + ux * (L * ao), ey = cy + uy * (L * ao);
      out += line(TX + TW, cy, ex, ey, { stroke: C.client[i], sw: 2, opacity: 0.55 });
      if (ao >= 1) {
        out += line(TX + TW + ux * 12, cy + uy * 12, ex, ey, {
          stroke: C.client[i], sw: 3.5, opacity: 0.8, dash: '3 13', dashOff: -t * 46,
        });
      }
    }
  }
  // merge node
  const no = back(outC(seg(p, 0.3, 0.44)));
  if (no > 0) {
    const pulse = 1 + 0.03 * Math.sin(t * 3.1);
    out += group(
      circ(nodeX, nodeY, nodeR, { fill: 'rgba(69,214,200,0.1)', stroke: C.teal, sw: 2.5 }) +
        txt(nodeX, nodeY + 16, '\u03a3', { size: 48, w: 700, fill: C.teal }) +
        txt(nodeX, nodeY + nodeR + 26, 'weighted average', { size: 19, fill: C.dim }),
      { sc: no * pulse, px: nodeX, py: nodeY, opacity: clamp(no * 1.4, 0, 1) }
    );
  }
  // arrow node -> output tile (with an explicit arrowhead)
  const oo = seg(p, 0.5, 0.6);
  if (oo > 0) {
    out += line(nodeX + nodeR + 6, nodeY, nodeX + nodeR + 6 + 92 * oo, nodeY, { stroke: C.teal, sw: 2.5, opacity: 0.9 });
    if (oo >= 1) out += poly([[920, nodeY], [910, nodeY - 7], [910, nodeY + 7]], { fill: C.teal, stroke: C.teal, sw: 1, opacity: 0.95 });
  }
  // output tile
  const oTile = back(outC(seg(p, 0.54, 0.68)));
  if (oTile > 0) {
    out += group(
      rr(930, nodeY - 33, 280, 66, 12, { fill: 'rgba(69,214,200,0.12)', stroke: C.teal, sw: 2.2 }) +
        txt(1070, nodeY - 4, 'updated shared', { size: 23, w: 700 }) +
        txt(1070, nodeY + 24, 'policy', { size: 23, w: 700 }),
      { sc: clamp(oTile, 0, 1.08), px: 1070, py: nodeY, opacity: clamp(oTile * 1.3, 0, 1) }
    );
  }
  // formula
  {
    const fo = outC(seg(p, 0.48, 0.58));
    if (fo > 0) {
      out += txt(1070, 150, 'weight = client fit steps', { size: 24, w: 700, fill: C.ink, opacity: fo });
      out += txt(1070, 180, '/ total fit steps', { size: 24, w: 700, fill: C.dim, opacity: fo });
    }
  }
  out += captionSwap(p, [{ a: 0.6, b: 1.05, text: 'Parameters average; weights = fit steps' }], { y: 648 });
  out += fine(p, 0.78, 640, 700, `client returns ${f1(Math.min(...RETS1))}\u2013${f1(Math.max(...RETS1))} are reported alongside \u2014 not averaged`, { size: 20, fill: C.faint });
  return out;
}

// ---------------------------------------------------------------- scene 4: what moves (10 s)
function s4(p, t) {
  let out = '';
  const clX = 90, clY = 110, clW = 380, clH = 450;
  const svX = 880, svY = 200, svW = 310, svH = 270;
  const cardO = outC(seg(p, 0, 0.1));

  // clients card
  out += group(
    rr(clX, clY, clW, clH, 16, { fill: C.card, stroke: 'rgba(255,255,255,0.24)', sw: 1.8 }) +
      txt(clX + clW / 2, clY + 40, '5 client processes', { size: 28, w: 700 }) +
      txt(clX + clW / 2, clY + 66, 'deployment mode \u00b7 one host', { size: 19, fill: C.dim })
    , { dy: (1 - cardO) * -14, opacity: cardO });
  for (let i = 0; i < 5; i++) {
    const co = outC(seg(p, 0.06 + i * 0.025, 0.16 + i * 0.025));
    if (co <= 0) continue;
    const chy = clY + 96 + i * 66;
    out += group(
      rr(clX + 24, chy, clW - 48, 52, 9, { fill: 'rgba(255,255,255,0.05)', stroke: 'rgba(255,255,255,0.16)', sw: 1.2 }) +
        circ(clX + 44, chy + 26, 5, { fill: C.client[i] }) +
        txt(clX + 60, chy + 33, `Client ${i + 1}`, { size: 21, anchor: 'start', fill: C.ink }) +
        squiggle(clX + clW - 96, chy + 30, C.client[i]),
      { dx: (1 - co) * -16, opacity: co }
    );
  }
  // server card
  out += group(
    rr(svX, svY, svW, svH, 16, { fill: C.card, stroke: 'rgba(255,255,255,0.24)', sw: 1.8 }) +
      txt(svX + svW / 2, svY + 40, 'server', { size: 28, w: 700 }) +
      txt(svX + svW / 2, svY + 66, 'aggregates updates', { size: 19, fill: C.dim }) +
      rr(svX + 40, svY + 100, svW - 80, 60, 11, { fill: 'rgba(69,214,200,0.12)', stroke: C.teal, sw: 1.8 }) +
      txt(svX + svW / 2, svY + 137, 'shared policy', { size: 22, w: 700, fill: C.teal })
    , { dy: (1 - cardO) * 14, opacity: cardO });

  // uplink lane: parameters tile + scalar metric dots travel right
  const upA = 0.14, upB = 0.4;
  if (p > upA && p < upB + 0.06) {
    const k = seg(p, upA, upB);
    const ph = (k * 2) % 1; // two passes
    const x = lerp(565, 785, inOut(ph));
    const o = Math.sin(Math.PI * ph);
    out += rr(x - 95, 277, 190, 46, 9, { fill: 'rgba(110,168,254,0.16)', stroke: '#6ea8fe', sw: 1.8, opacity: o }) +
      txt(x, 306, '\u0394w parameters', { size: 20, w: 700, opacity: o });
    for (let i = 0; i < 5; i++) {
      out += circ(x - 108 - i * 17, 300, 4.5, { fill: C.client[i], opacity: o * (1 - i * 0.14) });
    }
    if (k < 0.5) out += txt(x - 150, 272, 'metrics', { size: 17, fill: C.dim, opacity: o * 0.9 });
  }
  // downlink lane: averaged policy travels left
  const dnA = 0.44, dnB = 0.68;
  if (p > dnA && p < dnB + 0.04) {
    const k = seg(p, dnA, dnB);
    const x = lerp(785, 565, inOut(k));
    const o = Math.sin(Math.PI * clamp(k, 0, 1));
    out += rr(x - 95, 407, 190, 46, 9, { fill: 'rgba(69,214,200,0.14)', stroke: C.teal, sw: 1.8, opacity: o }) +
      txt(x, 436, 'new policy w', { size: 20, w: 700, opacity: o });
  }
  // lane guides
  out += line(470, 300, 880, 300, { stroke: C.grid, sw: 1.4, opacity: 0.8 }) +
    line(470, 430, 880, 430, { stroke: C.grid, sw: 1.4, opacity: 0.8 });

  // blocked trajectories arrow + locality marker
  {
    const bo = seg(p, 0.66, 0.76);
    if (bo > 0) {
      out += line(480, 366, 870, 366, { stroke: C.red, sw: 2, opacity: 0.5 * bo, dash: '7 8' });
      const xxs = 12 * bo;
      out += line(666 - xxs, 356 - xxs, 666 + xxs, 376 + xxs, { stroke: C.red, sw: 3.5, opacity: bo }) +
        line(666 + xxs, 356 - xxs, 666 - xxs, 376 + xxs, { stroke: C.red, sw: 3.5, opacity: bo }) +
        circ(666, 366, 17, { stroke: C.red, sw: 2.5, opacity: bo }) +
        txt(666, 340, 'stays local', { size: 20, fill: C.amber, opacity: outC(bo) });
    }
  }
  out += captionSwap(p, [
    { a: 0.12, b: 0.4, text: 'Updates and metrics go to the server' },
    { a: 0.43, b: 0.64, text: 'The updated policy returns to all' },
    { a: 0.66, b: 1.05, text: 'Trajectories stay local' },
  ], { y: 648 });
  out += fine(p, 0.74, 640, 700, 'no privacy guarantee is claimed \u00b7 one server + five client processes on one host', { size: 20 });
  return out;
}

// ---------------------------------------------------------------- scene 5: real trajectory chart (15 s)
const CH = { x0: 170, x1: 1130, yTop: 195, yBase: 560, vMax: 180 };
const chX = (rr_) => CH.x0 + (rr_ / 20) * (CH.x1 - CH.x0);
const chY = (v) => CH.yBase - (v / CH.vMax) * (CH.yBase - CH.yTop);

function s5(p, t) {
  const ticks = [0, 30, 60, 90, 120, 150, 180];
  let out =
    txt(64, 100, 'One run, round by round', { size: 48, w: 700, anchor: 'start', opacity: outC(seg(p, 0, 0.04)) }) +
    txt(64, 130, 'run het_N5 \u00b7 5 client processes \u00b7 heterogeneous half-poles \u00b7 server evaluation', { size: 20, fill: C.dim, anchor: 'start', opacity: outC(seg(p, 0.02, 0.07)) });

  // chips, right aligned
  const chips = ['one seed', `${EVAL_EP} evaluation episodes`, 'unsmoothed'];
  chips.forEach((c, i) => {
    const o = outC(seg(p, 0.05 + i * 0.03, 0.12 + i * 0.03));
    if (o > 0) out += group(chip(1216, 72 + i * 34, c, { size: 19, color: C.dim }).svg, { opacity: o });
  });
  // legend
  {
    const o = outC(seg(p, 0.06, 0.13));
    out += rr(170, 148, 28, 14, 3, { fill: C.tealSoft, stroke: C.teal, sw: 1.4, opacity: o }) +
      txt(208, 161, 'server-eval return, mean \u00b11 SD across evaluation episodes', { size: 20, fill: C.dim, anchor: 'start', opacity: o }) +
      circ(810, 155, 5.5, { fill: C.teal, opacity: o }) +
      txt(824, 161, 'mean per round', { size: 20, fill: C.dim, anchor: 'start', opacity: o });
  }
  // grid + axes
  {
    const o = outC(seg(p, 0.02, 0.09));
    for (const v of ticks) {
      if (v > 0) out += line(CH.x0, chY(v), CH.x1, chY(v), { stroke: C.grid, sw: 1, opacity: o });
      out += txt(CH.x0 - 12, chY(v) + 6, `${v}`, { size: 19, fill: C.faint, anchor: 'end', opacity: o });
    }
    out += line(CH.x0, CH.yTop - 6, CH.x0, CH.yBase, { stroke: C.stroke, sw: 1.6, opacity: o }) +
      line(CH.x0, CH.yBase, CH.x1, CH.yBase, { stroke: C.stroke, sw: 1.6, opacity: o });
    for (const rnum of [0, 5, 10, 15, 20]) {
      out += txt(chX(rnum), 588, `${rnum}`, { size: 19, fill: C.faint, opacity: o });
    }
    out += txt(650, 620, 'federated round', { size: 21, fill: C.dim, opacity: o });
  }
  // progressive reveal: band, line, points
  const k = seg(p, 0.1, 0.7) * (SERIES_MEAN.length - 1);
  const ki = Math.floor(k);
  const kf = k - ki;
  const idx = [];
  for (let j = 0; j <= ki; j++) idx.push(j);
  if (ki < 20 && kf > 0.01) idx.push(ki + kf);
  const sample = (series, j) => {
    const lo = Math.floor(j);
    const hi = Math.min(series.length - 1, Math.ceil(j));
    return lerp(series[lo], series[hi], j - lo);
  };

  if (k > 0) {
    const top = idx.map((j) => [chX(j), chY(sample(SERIES_MEAN, j) + sample(SERIES_SD, j))]);
    const bot = idx.slice().reverse().map((j) => [chX(j), chY(sample(SERIES_MEAN, j) - sample(SERIES_SD, j))]);
    out += poly([...top, ...bot], { fill: C.tealSoft, stroke: 'none' });
    out += polyline(idx.map((j) => [chX(j), chY(sample(SERIES_MEAN, j))]), { stroke: C.teal, sw: 3 });
    for (let j = 0; j <= ki; j++) {
      const age = clamp(k - j, 0, 1);
      out += circ(chX(j), chY(SERIES_MEAN[j]), 5.5 * (0.4 + 0.6 * back(age)), { fill: '#0d131d', stroke: C.teal, sw: 2.4 });
    }
  }
  // final callout
  {
    const fo = back(outC(seg(p, 0.74, 0.82)));
    if (fo > 0) {
      const fx = chX(20), fy = chY(FINAL_MEAN);
      out += group(
        rr(190, 205, 330, 62, 12, { fill: 'rgba(13,19,29,0.88)', stroke: 'rgba(69,214,200,0.5)', sw: 1.6 }) +
          txt(494, 249, `${f1(FINAL_MEAN)} \u00b1 ${f1(FINAL_SD)}`, { size: 42, w: 700, fill: C.teal, anchor: 'end' }),
        { sc: clamp(fo, 0, 1.06), px: 355, py: 236, opacity: clamp(fo * 1.4, 0, 1) }
      );
      // repeating soft pulse on the final point
      const ph = ((p - 0.74) * 15 * 0.9) % 1;
      out += circ(fx, fy, 8 + 16 * ph, { stroke: C.teal, sw: 2, opacity: (1 - ph) * 0.55 * (p > 0.74 ? 1 : 0) });
    }
  }
  out += captionSwap(p, [{ a: 0.8, b: 1.05, text: 'The noisy path is the real run' }], { y: 668 });
  out += fine(p, 0.5, 650, 702, `return = steps per episode; 500 = cap (truncation), not success`, { size: 20, fill: C.faint });
  return out;
}

// ---------------------------------------------------------------- scene 6: four cells, final round (12 s)
function s6(p) {
  const X0 = 150, X1 = 1130, yBase = 560, vMax = 300, plotTop = 210;
  const yv = (v) => yBase - (v / vMax) * (yBase - plotTop);
  let out =
    txt(64, 100, 'Four cells, final round', { size: 48, w: 700, anchor: 'start', opacity: outC(seg(p, 0, 0.04)) }) +
    txt(64, 130, 'federated vs centralized \u00b7 step-matched within each cell \u00b7 one seed', { size: 21, fill: C.dim, anchor: 'start', opacity: outC(seg(p, 0.02, 0.07)) });
  // legend
  {
    const o = outC(seg(p, 0.05, 0.11));
    out += rr(150, 168, 26, 16, 3, { fill: C.teal, opacity: o }) +
      txt(186, 182, 'federated (final round)', { size: 21, fill: C.dim, anchor: 'start', opacity: o }) +
      rr(452, 168, 26, 16, 3, { fill: C.amberSoft, stroke: C.amber, sw: 2, opacity: o }) +
      txt(488, 182, 'centralized (final round)', { size: 21, fill: C.dim, anchor: 'start', opacity: o }) +
      txt(782, 182, `\u00b11 SD across ${EVAL_EP} evaluation episodes`, { size: 21, fill: C.faint, anchor: 'start', opacity: o });
  }
  // grid
  for (const v of [0, 100, 200, 300]) {
    if (v > 0) out += line(X0, yv(v), X1, yv(v), { stroke: C.grid, sw: 1 });
    out += txt(X0 - 12, yv(v) + 6, `${v}`, { size: 19, fill: C.faint, anchor: 'end' });
  }
  out += line(X0, plotTop - 4, X0, yBase, { stroke: C.stroke, sw: 1.6 }) +
    line(X0, yBase, X1, yBase, { stroke: C.stroke, sw: 1.6 });

  const gw = (X1 - X0) / 4;
  CELLS.forEach((c, i) => {
    const gc = X0 + gw * (i + 0.5);
    const go = outC(seg(p, 0.1 + i * 0.04, 0.2 + i * 0.04));
    if (go <= 0) return;
    // federated bar
    const fh = ((c.fedMean / vMax) * (yBase - plotTop)) * go;
    out += rr(gc - 36 - 29, yBase - fh, 58, fh, 4, { fill: C.teal });
    // centralized bar
    const chh = ((c.cenMean / vMax) * (yBase - plotTop)) * go;
    out += rr(gc + 36 - 29, yBase - chh, 58, chh, 4, { fill: C.amberSoft, stroke: C.amber, sw: 2.2 });
    // whiskers (+-1 SD)
    const wo = seg(p, 0.34 + i * 0.04, 0.44 + i * 0.04);
    if (wo > 0) {
      for (const [v, sd, cx] of [[c.fedMean, c.fedSd, gc - 36], [c.cenMean, c.cenSd, gc + 36]]) {
        const yA = lerp(yBase, yv(v + sd), wo), yB = lerp(yBase, yv(v - sd), wo);
        out += line(cx, yA, cx, yB, { stroke: '#c9d4e3', sw: 2.2, opacity: 0.9 }) +
          line(cx - 9, yA, cx + 9, yA, { stroke: '#c9d4e3', sw: 2.2, opacity: 0.9 }) +
          line(cx - 9, yB, cx + 9, yB, { stroke: '#c9d4e3', sw: 2.2, opacity: 0.9 });
      }
    }
    // values above whiskers
    {
      const vo = outC(seg(p, 0.42 + i * 0.04, 0.52 + i * 0.04));
      if (vo > 0) {
        out += txt(gc - 36, yv(c.fedMean + c.fedSd) - 10, f1(c.fedMean), { size: 25, w: 700, fill: C.teal, opacity: vo }) +
          txt(gc + 36, yv(c.cenMean + c.cenSd) - 10, f1(c.cenMean), { size: 25, w: 700, fill: C.amber, opacity: vo });
      }
    }
    // group labels
    out += txt(gc, 592, cellLabel(c), { size: 24, w: 700, opacity: go }) +
      txt(gc, 616, polesDesc(c), { size: 19, fill: C.faint, opacity: go });
  });
  out += captionSwap(p, [{ a: 0.62, b: 1.05, text: 'Compare within a cell, not across' }], { y: 662 });
  out += fine(p, 0.78, 640, 700, 'het cells: federated trains across perturbed half-poles (0.32\u20130.66 m); centralized on the standard 0.5 m half-pole \u00b7 no causal claim', { size: 20, fill: C.faint });
  return out;
}

// ---------------------------------------------------------------- scene 7: how to read (8 s)
function s7(p) {
  let out = txt(640, 118, 'How to read this', { size: 48, w: 700, opacity: outC(seg(p, 0, 0.05)) });
  const cards = [
    { t: 'One seed per cell', s: 'a single training run per cell \u2014 no across-seed error bars', a: 0.08 },
    { t: '\u00b11 SD = evaluation episodes', s: `spread across the ${EVAL_EP} evaluation episodes, not across seeds`, a: 0.32 },
    { t: 'Observations, not causes', s: 'step-matched within cells \u2014 nothing here is \u201csolved\u201d', a: 0.56 },
  ];
  cards.forEach((cd, i) => {
    const o = back(outC(seg(p, cd.a, cd.a + 0.12)));
    if (o <= 0) return;
    const cy = 200 + i * 128;
    out += group(
      rr(140, cy - 52, 1000, 104, 14, { fill: C.card, stroke: 'rgba(255,255,255,0.2)', sw: 1.5 }) +
        circ(196, cy, 8, { fill: C.teal }) +
        txt(232, cy - 6, cd.t, { size: 36, w: 700, anchor: 'start' }) +
        txt(232, cy + 30, cd.s, { size: 21, fill: C.dim, anchor: 'start' }),
      { dx: (1 - clamp(o, 0, 1)) * 36, opacity: clamp(o, 0, 1.05) }
    );
  });
  out += fine(p, 0.72, 640, 702, 'return = steps per episode; a 500-step episode hits the cap \u2014 truncation, not success', { size: 20, fill: C.faint });
  return out;
}

// ---------------------------------------------------------------- scene 8: close (8 s)
function s8(p, t) {
  let out =
    txt(640, 190, 'Many clients, one policy.', { size: 52, w: 700, opacity: outC(seg(p, 0.06, 0.16)) }) +
    txt(640, 254, 'One round at a time.', { size: 52, w: 700, fill: C.teal, opacity: outC(seg(p, 0.28, 0.4)) });
  const theta = 1.8 * Math.sin(t * 1.9);
  out += cartPole(640, 470, { angle: theta, poleLen: 150, scale: 0.95 });
  // pulse ring at the pivot = the shared policy in action
  {
    const ph = (t * 0.55) % 1;
    out += circ(640, 427, 12 + 34 * ph, { stroke: C.teal, sw: 2, opacity: (1 - ph) * 0.4 });
  }
  out += fine(p, 0.05, 64, 648, 'Illustrative animation \u2014 not policy performance', { anchor: 'start', size: 21, fill: C.dim });
  out += fine(p, 0.52, 1216, 648, 'cells: homo/het \u00d7 2/5 local episodes \u00b7 5 client processes \u00b7 one seed', { anchor: 'end', size: 21 });
  out += fine(p, 0.66, 1216, 678, 'frozen, hash-checked exports \u00b7 illustrative animations are labeled', { anchor: 'end', size: 20, fill: C.faint });
  return out;
}

// ---------------------------------------------------------------- timeline
const SCENES = [
  { dur: 8, draw: s1 },
  { dur: 10, draw: s2 },
  { dur: 11, draw: s3 },
  { dur: 10, draw: s4 },
  { dur: 15, draw: s5 },
  { dur: 12, draw: s6 },
  { dur: 8, draw: s7 },
  { dur: 8, draw: s8 },
].map((s, i, arr) => {
  const t0 = arr.slice(0, i).reduce((a, b) => a + b.dur, 0);
  return { ...s, t0, t1: t0 + s.dur };
});

function frameSVG(t) {
  const scene = SCENES.find((s) => t < s.t1) ?? SCENES[SCENES.length - 1];
  const p = clamp((t - scene.t0) / scene.dur, 0, 1);
  const inner = scene.draw(p, t);
  // scene entry/exit envelope: 0.5 s in, 0.45 s out
  const ein = Math.max(0.05, 0.5 / scene.dur);
  const eout = Math.max(0.05, 0.45 / scene.dur);
  const o = outC(seg(p, 0, ein)) * (1 - inOut(seg(p, 1 - eout, 1)));
  const dy = (1 - outC(seg(p, 0, ein))) * 12 - inOut(seg(p, 1 - eout, 1)) * 10;
  const intro = outC(seg(t, 0, 0.35));
  const prog = (t / DUR) * W;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}">
${BG}
<g opacity="${(o * intro).toFixed(4)}" transform="translate(0 ${dy.toFixed(2)})">${inner}</g>
<rect x="0" y="${H - 4}" width="${W}" height="4" fill="rgba(255,255,255,0.08)"/>
<rect x="0" y="${H - 4}" width="${prog.toFixed(1)}" height="4" fill="rgba(69,214,200,0.55)"/>
</svg>`;
}

// ---------------------------------------------------------------- render
async function withPage(fn) {
  const { chromium: _c } = { chromium };
  const browser = await _c.launch({ executablePath: CHROMIUM, args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1'] });
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await page.setContent(
      `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0}html,body{width:${W}px;height:${H}px;background:${C.bg};overflow:hidden}#stage{width:${W}px;height:${H}px;line-height:0}</style></head><body><div id="stage"></div></body></html>`,
      { waitUntil: 'load' }
    );
    return await fn(page);
  } finally {
    await browser.close();
  }
}

async function renderStill(page, t, outPath, jpeg = false) {
  await page.evaluate((html) => {
    document.getElementById('stage').innerHTML = html;
  }, frameSVG(t));
  await page.screenshot({ path: outPath, type: jpeg ? 'jpeg' : 'png', ...(jpeg ? { quality: 60 } : {}) });
}

async function main() {
  const args = process.argv.slice(2);
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // --still T PATH : render one frame and exit
  const stillIdx = args.indexOf('--still');
  if (stillIdx !== -1) {
    const t = parseFloat(args[stillIdx + 1]);
    const outPath = args[stillIdx + 2];
    await withPage((page) => renderStill(page, t, outPath));
    console.log(`still t=${t}s -> ${outPath}`);
    return;
  }

  const posterOnly = args.includes('--poster-only');
  if (!posterOnly) {
    console.log(`rendering ${FRAMES} frames (${DUR}s @ ${FPS}fps) -> ${OUT_MP4}`);
    const ff = spawn(
      'ffmpeg',
      [
        '-y', '-hide_banner', '-loglevel', 'error',
        '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '19',
        '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.0',
        '-movflags', '+faststart', '-an',
        OUT_MP4,
      ],
      { stdio: ['pipe', 'ignore', 'pipe'] }
    );
    let ffErr = '';
    ff.stderr.on('data', (d) => { ffErr += d; if (ffErr.length > 8000) ffErr = ffErr.slice(-4000); });
    const ffDone = new Promise((res, rej) => {
      ff.on('exit', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exit ${code}\n${ffErr}`))));
      ff.on('error', rej);
    });

    const tStart = Date.now();
    await withPage(async (page) => {
      // warm-up so first real frame is not blank
      await renderStill(page, 0, '/tmp/explainer-warmup.png');
      for (let i = 0; i < FRAMES; i++) {
        const t = i / FPS;
        const png = await page.screenshot({
          type: 'png',
          // eslint-disable-next-line no-await-in-loop
        });
        await page.evaluate((html) => {
          document.getElementById('stage').innerHTML = html;
        }, frameSVG(Math.min(DUR, t + 1 / FPS)));
        if (!ff.stdin.write(png)) await new Promise((res) => ff.stdin.once('drain', res));
        if (i % 150 === 0) {
          console.log(`  frame ${i}/${FRAMES}  (${((Date.now() - tStart) / 1000).toFixed(0)}s elapsed)`);
        }
      }
    });
    ff.stdin.end();
    await ffDone;
    console.log(`encode done in ${((Date.now() - tStart) / 1000).toFixed(0)}s -> ${OUT_MP4}`);
  }

  // poster: fully-drawn trajectory chart with final callout
  await withPage((page) => renderStill(page, 53.0, OUT_POSTER, true));
  console.log(`poster -> ${OUT_POSTER}`);
}

main().catch((e) => {
  console.error('RENDER FAILED:', e.message ?? e);
  process.exit(1);
});
