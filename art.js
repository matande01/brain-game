// Drawing code for "הגן על המוח": the brains (same rig + palettes as src/components/BrainMascot.tsx), creatures, floors and props.
// Everything draws into the shared `ctx`, which withCtx() can point at another canvas (portraits, icons, floors).
const TAU = Math.PI * 2, INK = '#1A1014';
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let ctx = null;
function withCtx(c, fn) { const k = ctx; ctx = c; try { fn(); } finally { ctx = k; } }
function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function fs(f, s, lw) { if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = lw; ctx.stroke(); } }
function line(p, col, lw) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
function svg(d, col, lw) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(typeof d === 'string' ? new Path2D(d) : d); }

// ---------- brains ----------
const CAST = {
  main: { body: '#F27A6B', shade: '#D9584A', light: '#FF9E91' },
  skeptic: { body: '#93A8BF', shade: '#6E849C', light: '#BFD0E0' },
  girl: { body: '#B99BE8', shade: '#9273C9', light: '#DCCBFA' },
};
const LOBES = [[118, 175, 58], [160, 118, 60], [228, 110, 62], [288, 158, 58], [292, 222, 52], [238, 262, 62], [160, 262, 62], [108, 225, 52], [200, 190, 92]];
const FOLDS = ['M196 62 C186 92 214 112 200 140', 'M126 128 C146 112 162 132 178 120', 'M232 92 C252 80 266 102 288 96', 'M298 150 C318 158 314 182 332 190', 'M78 200 C96 194 98 216 112 222', 'M146 302 C166 290 184 312 204 300', 'M240 300 C258 288 274 306 292 294'].map(d => new Path2D(d));
const BROWS = {
  panicked: ['M124 140 Q150 110 184 112', 'M220 112 Q254 110 280 140'],
  suspicious: ['M126 140 Q156 126 186 134', 'M220 152 Q252 140 282 140'],
  relieved: ['M128 140 Q156 122 186 134', 'M218 134 Q248 122 276 140'],
  annoyed: ['M122 118 Q158 126 194 150', 'M212 150 Q248 126 284 118'],
};
for (const k in BROWS) BROWS[k] = BROWS[k].map(d => new Path2D(d));
const blob = g => { const p = new Path2D(); LOBES.forEach(([x, y, r]) => { p.moveTo(x + r + g, y); p.arc(x, y, r + g, 0, TAU); }); return p; };
const BODY = blob(0), BODY_O = blob(6);
function limb(P, x1, y1, x2, y2, bend, hand = true) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2 - dy / l * bend, (y1 + y2) / 2 + dx / l * bend, x2, y2);
  ctx.lineCap = 'round'; fs(null, INK, 26); fs(null, P.body, 14);
  if (hand) { ell(x2, y2, 16, 16); fs(P.body, INK, 5); }
}
/** o: { who, x, y, size, mood, look:{x,y}, shake, talk, cheer, walk, slipper, t, face (no limbs) } */
function drawBrain(o) {
  const P = CAST[o.who || 'main'], t = o.t, mood = o.mood || 'suspicious', k = o.size / 400, look = o.look || { x: 0, y: 0 };
  let bob = Math.sin(t * TAU * 0.6) * 4, sq = 1 + Math.sin(t * TAU * 0.6) * 0.014;
  if (o.cheer) bob = -Math.abs(Math.sin(t * 13)) * 24;
  if (o.walk) bob = -Math.abs(Math.sin(t * 16)) * 16;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(k * (o.flip ? -1 : 1), k); ctx.translate(-200 + (o.shake ? rnd(-5, 5) : 0), -200 + (o.shake ? rnd(-4, 4) : 0));
  if (!o.face) { ell(200, 380, 118 + bob * 0.6, 16); fs('rgba(0,0,0,.38)'); }
  ctx.translate(200, 380 + bob); ctx.scale(1 / sq, sq); ctx.translate(-200, -380);
  if (!o.face) {
    const st = o.walk ? Math.sin(t * 16) * 22 : mood === 'panicked' ? Math.sin(t * 22) * 10 : 0;
    for (const [hx, fx, s, f] of [[172, 160, st, -8], [230, 242, -st, 8]]) { limb(P, hx, 300, fx + (o.walk ? s : 0), 362 - Math.max(0, s) * 0.8, 0, false); ell(fx + (o.walk ? s : 0) + f, 366 - Math.max(0, s) * 0.8, 24, 13); fs(P.body, INK, 5); }
  }
  ctx.fillStyle = INK; ctx.fill(BODY_O); ctx.fillStyle = P.body; ctx.fill(BODY);
  ctx.save(); ctx.clip(BODY);
  ell(236, 312, 200, 72); fs(P.shade); ctx.globalAlpha = 0.6; ell(330, 200, 40, 120); ctx.fill(); ctx.globalAlpha = 1;
  ell(138, 98, 48, 22, -0.44); fs(P.light); ell(226, 74, 24, 10); ctx.fill();
  FOLDS.forEach(p => svg(p, P.shade, 6));
  ctx.globalAlpha = 0.4; ell(150, 92, 22, 7, -0.5); fs('#fff'); ctx.globalAlpha = 1;
  if (mood === 'annoyed') { ell(200, 150, 170, 120); fs('rgba(239,68,68,.2)'); }
  ctx.restore();
  if (o.who === 'girl') { // bow
    ctx.save(); ctx.translate(262, 58); ctx.rotate(0.31); ctx.lineJoin = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(40 * s, -28); ctx.quadraticCurveTo(50 * s, 0, 40 * s, 28); ctx.closePath(); fs('#EC4899', INK, 7); }
    ell(0, 0, 14, 14); fs('#BE185D', INK, 7); ctx.restore();
  }
  if (!o.face) {
    if (o.slipper) { const a = o.slipper; limb(P, 84, 228, 58, 306, -18); limb(P, 316, 228, 352, 150 - a * 60, 24); ctx.save(); ctx.translate(356, 140 - a * 60); ctx.rotate(0.5 - a); ctx.scale(1.5, 1.5); slipper(); ctx.restore(); }
    else if (o.cheer) { limb(P, 84, 228, 40, 110 + Math.sin(t * 16) * 10, -20); limb(P, 316, 228, 360, 110 - Math.sin(t * 16) * 10, 20); }
    else if (o.calm) { limb(P, 84, 228, 40, 262 + Math.sin(t * 5) * 14, -14); limb(P, 316, 228, 360, 262 + Math.sin(t * 5) * 14, 14); }
    else if (mood === 'panicked') { const w = Math.sin(t * 18) * 12; limb(P, 84, 228, 78 + w, 96, -30); limb(P, 316, 228, 322 - w, 96, 30); }
    else { const w = Math.sin(t * 2.2) * 5; limb(P, 84, 228, 58, 312 + w, -18); limb(P, 316, 228, 342, 312 - w, 18); }
  }
  const pan = mood === 'panicked', ery = pan ? 45 : 40, pr = { panicked: 8, suspicious: 12, relieved: 13, annoyed: 11 }[mood];
  const lids = !pan && (t % 3.1) < 0.12 ? [1, 1] : { suspicious: [0.05, 0.4], relieved: [0.4, 0.4], annoyed: [0.3, 0.3], panicked: [0, 0] }[mood];
  [160, 244].forEach((ex, i) => {
    const ey = 192, j = pan ? rnd(-1.5, 1.5) : 0, cut = ey - ery + lids[i] * ery * 2;
    ell(ex, ey, 34, ery); fs('#fff'); ctx.save(); ctx.clip();
    ell(ex + look.x + j, ey + look.y, pr, pr); fs(INK); ell(ex + look.x + pr * 0.35, ey + look.y - pr * 0.4, pr * 0.32, pr * 0.32); fs('#fff');
    if (lids[i] > 0) { ctx.fillStyle = P.body; ctx.fillRect(ex - 40, ey - ery - 3, 80, lids[i] * ery * 2 + 3); line([ex - 40, cut, ex + 40, cut], INK, 5); }
    ctx.restore(); ell(ex, ey, 34, ery); fs(null, INK, 5);
    if (o.who === 'girl') [200, 222, 244].forEach(a => { const g = (i ? 180 - a : a) * Math.PI / 180, x = ex + 34 * Math.cos(g), y = ey + ery * Math.sin(g); line([x, y, x + 15 * Math.cos(g), y + 15 * Math.sin(g)], INK, 6); });
  });
  BROWS[mood].forEach(p => svg(p, INK, 10));
  if (o.who === 'skeptic') { for (const ex of [160, 244]) { ell(ex, 192, 50, 50); fs('rgba(255,255,255,.08)', INK, 9); } svg('M210 186 Q202 172 194 186', INK, 8); svg('M110 188 L82 178', INK, 8); svg('M294 188 L322 178', INK, 8); }
  if (o.talk) { const op = 4 + 14 * Math.abs(Math.sin(t * 17)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 5.3))); ell(203, 270, 25, op); fs(INK); if (op > 9) { ell(203, 270 + op * 0.45, 12, op * 0.35); fs('#f472b6'); } }
  else if (pan) { const y = Math.sin(t * 120) * 1.5; rr(164, 250 + y, 78, 38, 15); fs(INK); rr(171, 256 + y, 64, 26, 8); fs('#fff'); for (const x of [187, 203, 219]) line([x, 256 + y, x, 282 + y], INK, 3); line([171, 269 + y, 235, 269 + y], INK, 3); }
  else if (mood === 'relieved') { ell(126, 238, 18, 10); fs(P.light); ell(280, 238, 18, 10); ctx.fill(); svg('M170 258 Q203 296 236 258', INK, 8); }
  else if (mood === 'annoyed') svg('M160 276 Q168 262 176 262 L230 262 Q238 262 246 276', INK, 6);
  else svg('M178 272 Q190 264 202 271 T228 266', INK, 7);
  if (pan) [[304, 104, 0], [96, 150, 0.5]].forEach(([x, y, ph]) => { const p = (t * 1.1 + ph) % 1; ctx.save(); ctx.globalAlpha = 1 - p; ctx.translate(x, y + p * 60); const d = new Path2D('M0 -18 C8 -4 12 4 12 10 A12 12 0 0 1 -12 10 C-12 4 -8 -4 0 -18Z'); ctx.fillStyle = '#7DD3FC'; ctx.fill(d); svg(d, INK, 4); ctx.restore(); });
  ctx.restore();
}
function slipper() { rr(-16, -38, 32, 76, 16); fs('#38bdf8', INK, 4); rr(-10, -31, 20, 62, 10); fs('#7dd3fc'); ctx.beginPath(); ctx.moveTo(-17, -4); ctx.quadraticCurveTo(0, -30, 17, -4); ctx.lineTo(17, 12); ctx.quadraticCurveTo(0, -12, -17, 12); ctx.closePath(); fs('#f472b6', INK, 3); }

// ---------- creatures (heading = +x, ~70 units long; c = { t, ph, hp, max }) ----------
function legs(c, n, x0, dx, reach, col, lw, sp = 24) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const lx = x0 + i * dx, sw = Math.sin(c.t * sp + i * 2.1 + (s > 0 ? Math.PI : 0)) * reach * 0.2, f = (i - (n - 1) / 2) * reach * 0.32;
    line([lx, s * 4, lx + sw * 0.5 + f * 0.6, s * reach * 0.66, lx + sw + f * 1.4, s * reach], col, lw);
  }
}
function shine(x, y, a, b, al = 0.4) { ell(x, y, a, b, -0.1); fs(`rgba(255,255,255,${al})`); }
function lg(h, ...cs) { const g = ctx.createLinearGradient(0, -h, 0, h); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; }
function roachBody(c, a, b, d) {
  legs(c, 3, -12, 12, 34, '#2a140a', 3);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(32, s * 4); ctx.quadraticCurveTo(56, s * (8 + Math.sin(c.t * 9 + s) * 7), 80, s * (22 + Math.sin(c.t * 7 + s * 2) * 12)); fs(null, '#3a1c0c', 1.8); }
  ell(-4, 0, 31, 17); fs(lg(18, a, b, d), INK, 2.5); line([-34, 0, 10, 0], 'rgba(0,0,0,.55)', 1.5);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-26 + i * 9, 0, 14, -0.9, 0.9); fs(null, 'rgba(0,0,0,.25)', 1); }
  ell(19, 0, 12, 15); fs('#3a1a08', INK, 2.5); ell(19, 0, 6, 9); fs('rgba(232,186,120,.4)'); ell(31, 0, 6, 7); fs('#1e0d06');
  shine(-6, -8, 15, 3.5); shine(17, -7, 4, 2);
}
const ART = {
  roach(c) { roachBody(c, '#a85c2a', '#6b3213', '#331707'); },
  bossRoach(c) {
    roachBody(c, '#8a3f1c', '#4d200b', '#200d04');
    const w = Math.sin(c.t * 6) * 1.5; ctx.save(); ctx.translate(-42, 0); ell(0, 0, 14 + w, 11); fs('#d8a35c', INK, 2.5); for (let i = -2; i <= 2; i++) line([i * 5, -9, i * 5, 9], 'rgba(90,45,10,.6)', 1.6); ctx.restore(); // egg case
    for (const s of [-1, 1]) { ell(33, s * 4, 2.6, 2.6); fs('#ef4444'); }
  },
  beetle(c) {
    legs(c, 3, -8, 9, 22, '#3a130a', 2.4); line([20, -3, 32, -10], '#3a130a', 2.4); line([20, 3, 32, 10], '#3a130a', 2.4);
    ell(-3, 0, 22, 16); fs(lg(16, '#d9622f', '#a83a17', '#5e1c0a'), INK, 2.5); line([-25, 0, 10, 0], 'rgba(0,0,0,.5)', 1.6);
    for (let i = 0; i < 9; i++) { ell(-18 + (i % 5) * 7, (i % 2 ? 1 : -1) * (4 + (i % 3) * 3), 1.2, 1.2); fs('rgba(60,15,5,.6)'); }
    ell(16, 0, 9, 11); fs('#7a2810', INK, 2.2); shine(-6, -8, 10, 3);
  },
  ant(c) {
    legs(c, 3, -2, 6, 17, '#1a0f0b', 2, 34); line([17, -2, 26, -8, 32, -6], '#1a0f0b', 1.8); line([17, 2, 26, 8, 32, 6], '#1a0f0b', 1.8);
    ell(-14, 0, 12, 8.5); fs('#4a2015', INK, 2); ell(2, 0, 7, 5); fs('#5c2a1b', INK, 2); ell(14, 0, 7, 6.5); fs('#4a2015', INK, 2); shine(-16, -4, 5, 1.8, 0.5);
    if (c.crumb) { ell(26, 0, 6, 5); fs('#f3d9a0', INK, 1.6); }
  },
  worm(c) {
    const p = []; for (let i = 0; i < 17; i++) p.push(24 - i * 5.5, Math.sin(c.t * 7 - i * 0.55) * (3 + i * 0.5));
    ctx.lineCap = ctx.lineJoin = 'round'; line(p, INK, 16); line(p, '#f3e6d0', 11); line(p, 'rgba(205,150,120,.55)', 3.5);
    for (let i = 2; i < 32; i += 4) line([p[i], p[i + 1] - 5, p[i] + 0.5, p[i + 1] + 5], 'rgba(130,90,60,.5)', 1.3);
    ctx.save(); ctx.translate(0, -3); line(p, 'rgba(255,255,255,.65)', 1.8); ctx.restore();
    ell(p[0] + 1, p[1], 7, 6.5); fs('#f0b8a6', INK, 2); ell(p[0] + 4, p[1], 2.4, 2.4); fs('#5b1f1a');
  },
  mite(c) {
    legs(c, 4, -7, 4.5, 16, '#7c6540', 1.8, 30); ell(0, 0, 12, 9); fs('rgba(238,222,184,.96)', INK, 1.8); ell(-2, 0, 5.5, 3.6); fs('rgba(139,94,52,.85)'); ell(11, 0, 3.4, 3.4); fs('#9b7a4c', INK, 1);
    for (let i = 0; i < 4; i++) line([-10, -4 + i * 2.6, -16, -7 + i * 4.4], '#7c6540', 0.9); shine(-3, -4.5, 5, 1.6, 0.8);
  },
  bossMite(c) {
    legs(c, 2, 6, 9, 24, '#6b5432', 4, 14); legs(c, 2, 12, 7, 20, '#6b5432', 4, 14);
    ctx.beginPath(); ctx.moveTo(22, -15); ctx.quadraticCurveTo(-10, -20, -62, -5 + Math.sin(c.t * 5) * 4); ctx.quadraticCurveTo(-68, 0, -62, 5 + Math.sin(c.t * 5) * 4); ctx.quadraticCurveTo(-10, 20, 22, 15); ctx.closePath(); fs(lg(18, '#f6e7bf', '#d9bd84', '#9c7b45'), INK, 2.6);
    for (let i = 0; i < 9; i++) line([-52 + i * 7, -12 + i * -0.5, -50 + i * 7, 12 + i * 0.5], 'rgba(120,85,40,.4)', 1.3);
    ell(22, 0, 14, 14); fs('#e3c88f', INK, 2.6); for (const s of [-1, 1]) { ell(27, s * 5, 4.2, 4.2); fs('#fff', INK, 1.6); ell(28.5, s * 5, 1.9, 1.9); fs('#b91c1c'); } line([33, -3, 41, -1], INK, 2.4); line([33, 3, 41, 1], INK, 2.4); shine(-10, -9, 20, 3);
  },
  louse(c) {
    legs(c, 3, 2, 6, 20, '#6d4a2c', 3, 20); for (const s of [-1, 1]) line([15, s * 3, 23, s * 7], '#6d4a2c', 2);
    ell(-13, 0, 19, 12.5); fs(lg(13, '#e0bd8c', '#b98a55', '#7b532c'), INK, 2.3); for (let i = 0; i < 5; i++) line([-26 + i * 6, -9, -26 + i * 6, 9], 'rgba(80,45,15,.45)', 1.4); ell(-13, 0, 9, 5); fs('rgba(140,20,20,.55)');
    ell(6, 0, 7.5, 8); fs('#b98a55', INK, 2); ell(15, 0, 6, 5.5); fs('#c99c66', INK, 2); shine(-15, -7, 9, 2.2);
  },
  spider(c) {
    legs({ t: c.still ? 0 : c.t }, 4, -2, 4, 40, '#1b1210', 3.6, 26); ell(-18, 0, 19, 15); fs(lg(16, '#6b4a2e', '#3a2617', '#1d120a'), INK, 2.5);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; line([-18 + Math.cos(a) * 17, Math.sin(a) * 13, -18 + Math.cos(a) * 23, Math.sin(a) * 18], '#1b1210', 1.1); }
    ell(7, 0, 12, 10); fs('#7a5232', INK, 2.5); ctx.beginPath(); ctx.moveTo(1, 0); ctx.quadraticCurveTo(6, -5, 12, -1); ctx.quadraticCurveTo(6, 5, 1, 0); fs('#2b1a10');
    for (const [x, y] of [[16, -3.4], [16, 3.4], [13, 0]]) { ell(x, y, 1.8, 1.8); fs('#ef4444'); } shine(-22, -7, 9, 2.6);
  },
  scorpion(c) {
    legs(c, 4, -14, 7, 24, '#8a5a1c', 2.8, 20); const w = Math.sin(c.t * 5) * 5, p = [-26, 0, -42, w * 0.4, -54, w, -58, w - 12, -50, w - 22];
    ctx.lineCap = ctx.lineJoin = 'round'; line(p, INK, 12); line(p, '#d99a3a', 7.5); ctx.beginPath(); ctx.moveTo(-54, w - 24); ctx.quadraticCurveTo(-46, w - 38, -36, w - 28); ctx.quadraticCurveTo(-42, w - 26, -46, w - 18); ctx.closePath(); fs('#7f1d1d', INK, 2);
    for (const s of [-1, 1]) { const o = Math.sin(c.t * 7) * 2; line([16, s * 6, 28, s * 18, 38, s * 14], INK, 7); line([16, s * 6, 28, s * 18, 38, s * 14], '#c98a2e', 4); ell(44, s * (14 + o), 9, 5, s * 0.3); fs('#e0a84a', INK, 2); ell(46, s * (8 - o * 0.5), 7, 3, -s * 0.2); fs('#c98a2e', INK, 1.8); }
    ell(-4, 0, 24, 12); fs(lg(12, '#f0be62', '#c98a2e', '#7a4e12'), INK, 2.5); for (let i = 0; i < 5; i++) line([-20 + i * 7, -10, -20 + i * 7, 10], 'rgba(90,50,5,.5)', 1.6); shine(-4, -6, 14, 2.4);
  },
  tick(c) {
    const f = c.full || 0; legs(c, 4, 2, 5, 20, '#2b1410', 3, 12); ell(-8, 0, 21 + f * 9, 17 + f * 8); fs(f > 0.1 ? lg(20, '#c9788a', '#8b3a4a', '#4f1a26') : lg(17, '#8a4a34', '#5b2a1e', '#2d120c'), INK, 2.6);
    ctx.beginPath(); ctx.arc(-2, 0, 12, -1.2, 1.2); fs(null, 'rgba(0,0,0,.4)', 2); ell(11, 0, 8, 8); fs('#2d120c', INK, 2); line([18, 0, 27, 0], INK, 4); shine(-12, -9, 10, 3);
  },
  fly(c) {
    legs(c, 3, -6, 7, 17, '#151515', 2, 10); ell(-6, 0, 18, 10); fs(lg(11, '#5b6a63', '#2e3633', '#121514'), INK, 2.2); ell(12, 0, 9, 9.5); fs('#22282a', INK, 2);
    for (const s of [-1, 1]) { ell(15, s * 6, 5.5, 5); fs('#b91c1c', INK, 1.6); shine(16, s * 6 - 1.5, 1.8, 1.2, 0.7); ctx.save(); ctx.translate(2, s * 5); ctx.rotate(s * (2.55 + Math.sin(c.t * 70) * 0.28)); ell(17, 0, 19, 8); fs('rgba(210,235,245,.6)', 'rgba(26,16,20,.8)', 1.6); line([2, 0, 32, 0], 'rgba(26,16,20,.4)', 1); ctx.restore(); }
  },
  germ(c) {
    const n = 11; ctx.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, r = (i % 2 ? 19 : 25) + Math.sin(c.t * 6 + i) * 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.lineJoin = 'round'; fs(lg(24, '#bef264', '#65a30d', '#365314'), INK, 3);
    for (const [x, y, r] of [[-9, -8, 4], [-11, 7, 5], [2, 13, 3], [3, -14, 3]]) { ell(x, y, r, r); fs('rgba(54,83,20,.6)'); }
    for (const s of [-1, 1]) { ell(9, s * 6.5, 5.5, 5.5); fs('#fff', INK, 1.8); ell(11, s * 6.5, 2.3, 2.3); fs(INK); } shine(-6, -13, 7, 2.5, 0.6);
  },
  mouse(c) { rodent(c, '#b79a80', '#8f7259', '#5e4836', 0.74); },
  rat(c) { rodent(c, '#8a8a94', '#5a5a63', '#3a3a42', 1); },
  bossRat(c) { rodent(c, '#77706e', '#4a4442', '#262120', 1); for (const [x, y, r] of [[-20, 10, 6], [6, -14, 5], [-30, -8, 5]]) { ell(x, y, r, r * 0.7); fs('rgba(101,163,13,.75)'); } for (const s of [-1, 1]) line([56, s * 2, 62, s * 3], '#fff7d6', 3.4); },
};
function rodent(c, a, b, d, k) {
  ctx.save(); ctx.scale(k, k); ctx.lineCap = 'round'; const sw = Math.sin(c.t * 5);
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-80, sw * 28, -125, Math.sin(c.t * 5 + 1.4) * 22); fs(null, INK, 9); fs(null, '#e3a3a3', 5);
  const st = Math.sin(c.t * 16) * 6; for (const [x, s, m] of [[22, -1, st], [22, 1, -st], [-24, -1, -st], [-24, 1, st]]) { ell(x + m, s * 24, 8, 5); fs('#e8a6a6', INK, 2); }
  ell(-6, 0, 42, 25); fs(lg(26, a, b, d), INK, 3); for (let i = 0; i < 9; i++) line([-40 + i * 8, -17 + (i % 3) * 5, -33 + i * 8, -12 + (i % 3) * 5], 'rgba(20,20,24,.4)', 1.4);
  ell(34, 0, 21, 16); fs(b, INK, 3); for (const s of [-1, 1]) { ell(26, s * 15, 11, 11); fs(b, INK, 2.6); ell(26, s * 15, 6.5, 6.5); fs('#e8a6a6'); }
  ell(52, 0, 10, 8); fs(a, INK, 2.5); ell(61, 0, 4, 4); fs('#f472b6', INK, 1.4);
  for (const s of [-1, 1]) { ell(42, s * 8, 3.8, 3.8); fs('#7f1d1d', INK, 1); ell(43, s * 8 - 1, 1.2, 1.2); fs('#fff'); for (let i = 0; i < 3; i++) line([56, s * 4, 76 + i * 2, s * (6 + i * 7) + Math.sin(c.t * 10 + i) * 2], 'rgba(245,245,245,.8)', 1); }
  shine(-10, -13, 22, 4, 0.28); ctx.restore();
}

// ---------- floors ----------
const PROPS = {
  cup() { ell(0, 0, 40, 40); fs('#f8fafc', INK, 4); ell(0, 0, 26, 26); fs('#fff', INK, 4); rr(22, -7, 20, 14, 7); fs('#fff', INK, 4); ell(0, 0, 20, 20); fs('#4a2511'); ell(-6, -6, 8, 4, -0.6); fs('rgba(255,255,255,.35)'); },
  beans() { for (const [x, y, r] of [[-22, 0, 0.4], [0, -14, 1.4], [16, 6, 2.2], [-4, 16, 0.1], [30, -16, 0.9]]) { ell(x, y, 10, 7, r); fs('#5b2f16', INK, 3); ctx.save(); ctx.translate(x, y); ctx.rotate(r); line([-7, 0, 7, 0], '#2a1206', 2); ctx.restore(); } },
  jar() { ctx.fillStyle = '#c2410c'; ctx.beginPath(); ctx.moveTo(20, -14); ctx.quadraticCurveTo(80, -30, 74, 8); ctx.quadraticCurveTo(56, 34, 18, 16); ctx.fill(); for (let i = 0; i < 16; i++) { ell(60 + Math.cos(i * 2.4) * (14 + i * 1.6), Math.sin(i * 2.4) * (12 + i), 2.2, 2.2); ctx.fill(); } rr(-42, -24, 62, 48, 10); fs('rgba(226,240,245,.9)', INK, 4); rr(-34, -17, 48, 34, 6); fs('#c2410c'); rr(-56, -26, 16, 52, 5); fs('#dc2626', INK, 4); },
  spoon() { rr(-56, -5, 70, 10, 5); fs('#cbd5e1', INK, 3.5); ell(28, 0, 22, 15); fs('#e2e8f0', INK, 3.5); ell(28, 1, 14, 9); fs('#94a3b8'); },
  pan() { rr(38, -10, 70, 20, 10); fs('#1f2937', INK, 4); ell(0, 0, 50, 50); fs('#374151', INK, 4); ell(0, 0, 41, 41); fs('#c2361b'); for (const [x, y] of [[-15, -8], [14, 14], [12, -18]]) { ell(x, y, 13, 11); fs('#fff8eb'); ell(x, y, 5.5, 5.5); fs('#f59e0b'); } },
  crumbs() { for (let i = 0; i < 12; i++) { const a = i * 2.3; ell(Math.cos(a) * (6 + i * 3), Math.sin(a) * (5 + i * 2.4), 3 + (i % 3), 2.6 + (i % 2)); fs('#eebf78', INK, 1.6); } },
  sushi() { rr(-54, -30, 108, 60, 10); fs('#3f2a1c', INK, 4); for (const x of [-32, 0, 32]) { rr(x - 12, -20, 24, 40, 10); fs('#fff', INK, 3); rr(x - 11, -17, 22, 34, 8); fs('#fb7c50', INK, 2.5); for (const y of [-9, 1, 11]) line([x - 9, y - 3, x + 9, y + 3], '#ffd2bd', 2.4); } },
  sticks() { for (const y of [-7, 7]) { ctx.save(); ctx.rotate(y * 0.008); rr(-60, y - 3.5, 120, 7, 3.5); fs('#b91c1c', INK, 3); ctx.restore(); } },
  box() { rr(-52, -44, 104, 88, 4); fs('#c89055', INK, 4); rr(-52, -9, 104, 18, 0); fs('#e7c592', INK, 2.5); line([-52, 0, 52, 0], '#8a5a2c', 2); rr(12, 16, 32, 20, 2); fs('#fff', INK, 2); for (let i = 0; i < 6; i++) line([17 + i * 4, 20, 17 + i * 4, 32], INK, 1 + (i % 2)); },
  sock() { ctx.beginPath(); ctx.moveTo(-14, -46); ctx.lineTo(14, -46); ctx.lineTo(14, 4); ctx.quadraticCurveTo(46, 10, 42, 30); ctx.quadraticCurveTo(38, 44, 6, 40); ctx.quadraticCurveTo(-16, 36, -14, 6); ctx.closePath(); fs('#fde68a', INK, 4); rr(-16, -50, 32, 14, 5); fs('#fb7185', INK, 3.5); },
  slipper() { ctx.scale(1.25, 1.25); slipper(); },
  comb() { rr(-50, -20, 100, 16, 6); fs('#e2e8f0', INK, 3.5); for (let i = 0; i < 20; i++) line([-45 + i * 4.7, -5, -45 + i * 4.7, 24], i % 4 ? '#94a3b8' : INK, 2); },
  sneaker() { ctx.beginPath(); ctx.moveTo(-20, 52); ctx.quadraticCurveTo(-28, 0, -26, -26); ctx.quadraticCurveTo(-16, -60, 8, -56); ctx.quadraticCurveTo(32, -46, 26, -8); ctx.lineTo(18, 52); ctx.quadraticCurveTo(0, 66, -20, 52); fs('#ef4444', INK, 4); ell(-1, 26, 14, 24); fs('#2a1420', INK, 3); for (let i = 0; i < 3; i++) line([-14, -8 - i * 11, 14, -12 - i * 11], '#fff', 4); },
  tweezers() { line([-46, 0, 44, -14], INK, 11); line([-46, 0, 44, 14], INK, 11); line([-46, 0, 44, -14], '#cbd5e1', 6); line([-46, 0, 44, 14], '#cbd5e1', 6); },
  leaf() { ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(0, -36, 42, 0); ctx.quadraticCurveTo(0, 36, -40, 0); fs('#65a30d', INK, 4); line([-52, 0, 34, 0], '#365314', 3.5); },
  mirror() { ell(0, 0, 42, 42); fs('#f9a8d4', INK, 4); ell(0, 0, 32, 32); fs('#dbeafe', INK, 3); line([-14, 10, 10, -14], 'rgba(255,255,255,.9)', 6); rr(38, -8, 50, 16, 8); fs('#f9a8d4', INK, 4); },
  drain() { ell(0, 0, 38, 38); fs('#cbd5e1', INK, 4); ell(0, 0, 28, 28); fs('#475569', INK, 2); for (let i = 0; i < 9; i++) { const a = i / 8 * TAU, r = i === 8 ? 0 : 17; ell(Math.cos(a) * r, Math.sin(a) * r, 4.5, 4.5); fs('#0b0f14'); } ell(14, 22, 12, 5, 0.5); fs('rgba(77,124,15,.7)'); },
  duck() { ell(0, 0, 36, 26); fs('#fde047', INK, 4); ell(-26, 0, 12, 10); fs('#facc15', INK, 3); ell(18, 0, 19, 18); fs('#fde047', INK, 4); rr(32, -7, 15, 14, 6); fs('#f97316', INK, 3); for (const s of [-1, 1]) { ell(23, s * 9, 3, 3); fs(INK); } },
  brush() { rr(-62, -7, 92, 14, 7); fs('#22d3ee', INK, 3.5); rr(28, -11, 36, 22, 6); fs('#fff', INK, 3.5); for (let i = 0; i < 6; i++) line([33 + i * 5, -8, 33 + i * 5, 8], '#38bdf8', 2.6); },
  paste() { ctx.beginPath(); ctx.moveTo(-50, -22); ctx.lineTo(28, -14); ctx.lineTo(28, 14); ctx.lineTo(-50, 22); ctx.closePath(); fs('#f8fafc', INK, 4); rr(28, -9, 16, 18, 4); fs('#ef4444', INK, 3.5); line([-42, 0, 18, 0], '#ef4444', 9); },
  swab() { for (const r of [-0.35, 0.3]) { ctx.save(); ctx.rotate(r); rr(-42, -3, 84, 6, 3); fs('#bfdbfe', INK, 2.6); for (const x of [-46, 46]) { ell(x, 0, 12, 7); fs('#fff', INK, 3); } ctx.restore(); } },
  trap() { rr(-50, -28, 100, 56, 5); fs('#d6a765', INK, 4); rr(-40, -20, 46, 40, 3); fs(null, '#64748b', 5); rr(10, -9, 22, 18, 4); fs('#c2853a', INK, 3); ell(21, 0, 6, 4); fs('#7c4a16'); },
  paper() { rr(20, -20, 58, 40, 3); fs('#fff', INK, 3.5); line([48, -18, 48, 18], '#cbd5e1', 2); ell(0, 0, 32, 32); fs('#fff', INK, 4); ell(0, 0, 21, 21); fs(null, '#e2e8f0', 3); ell(0, 0, 11, 11); fs('#b08968', INK, 3); },
};
const WORLDS = [
  { name: 'המטבח', c: ['#4f8f88', '#468179'], grout: '#2f5f5a', tile: 74, hue: '#4f8f88' },
  { name: 'חדר השינה', c: ['#6d5fa8', '#63569b'], grout: '#51468a', tile: 0, hue: '#6d5fa8' },
  { name: 'השירותים', c: ['#8fbccd', '#82b0c2'], grout: '#5f8fa3', tile: 48, hue: '#6aa3b8' },
];
/** draws a whole floor (tiles/carpet, props, the thing the brain stands on, light) once into its own canvas */
function makeFloor(W, H, dpr, u, bx, by, R, world, props) {
  const cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr; const w = WORLDS[world];
  withCtx(cv.getContext('2d'), () => {
    ctx.scale(dpr, dpr); let seed = 7; const rs = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    if (w.tile) {
      const s = w.tile * u, x0 = bx % s - s, y0 = by % s - s; ctx.fillStyle = w.grout; ctx.fillRect(0, 0, W, H);
      for (let j = 0, y = y0; y < H + s; y += s, j++) for (let i = 0, x = x0; x < W + s; x += s, i++) {
        rr(x + 1.5, y + 1.5, s - 3, s - 3, 5); fs(w.c[(i + j) % 2]); ctx.fillStyle = `rgba(255,255,255,${rs() * 0.07})`; ctx.fill(); line([x + 7, y + 4, x + s - 8, y + 4], 'rgba(255,255,255,.22)', 2); line([x + 6, y + s - 4, x + s - 6, y + s - 4], 'rgba(0,0,0,.14)', 2);
      }
    } else {
      ctx.fillStyle = w.c[0]; ctx.fillRect(0, 0, W, H); for (let i = 0; i < W * H / 160; i++) { ctx.fillStyle = rs() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; ctx.fillRect(rs() * W, rs() * H, 2, 5); }
      for (let i = 5; i > 0; i--) { ell(bx, by, R * (0.95 + i * 0.36), R * (0.95 + i * 0.36)); fs(i % 2 ? '#f4a7b9' : '#fbe3c8', i === 5 ? INK : null, 4); }
      for (let i = 0; i < 56; i++) { const a = i / 56 * TAU, r = R * 2.75; line([bx + Math.cos(a) * r, by + Math.sin(a) * r, bx + Math.cos(a) * (r + 9), by + Math.sin(a) * (r + 9)], '#fbe3c8', 3); }
    }
    ctx.lineCap = 'round';
    const at = [[0.13, 0.235, -0.4], [0.87, 0.27, 0.5], [0.86, 0.87, -0.5], [0.13, 0.89, 0.35]];
    props.forEach((p, i) => { const [x, y, r] = at[i % 4]; ctx.save(); ctx.translate(x * W, y * H); ctx.rotate(r); ctx.scale(u, u); ctx.save(); ctx.translate(5, 9); ell(0, 0, 46, 40); fs('rgba(0,0,0,.16)'); ctx.restore(); PROPS[p](); ctx.restore(); });
    const fy = by + R * 1.22; // the brain's feet
    if (world === 0) { ell(bx, fy + 8, R * 1.5, R * 0.52); fs('rgba(0,0,0,.25)'); ell(bx, fy, R * 1.48, R * 0.5); fs('#f8fafc', INK, 4); ell(bx, fy, R * 1.08, R * 0.33); fs('#e2e8f0', '#94a3b8', 2); }
    if (world === 1) { ell(bx, fy + 8, R * 1.5, R * 0.5); fs('rgba(0,0,0,.22)'); rr(bx - R * 1.4, fy - R * 0.42, R * 2.8, R * 0.86, R * 0.36); fs('#fff', INK, 4); rr(bx - R * 1.18, fy - R * 0.28, R * 2.36, R * 0.56, R * 0.24); fs('#eef2ff'); }
    if (world === 2) { ell(bx, fy + 8, R * 1.5, R * 0.52); fs('rgba(0,0,0,.22)'); ell(bx, fy, R * 1.48, R * 0.5); fs('#facc15', INK, 4); ell(bx, fy, R * 1.2, R * 0.36); fs(null, '#fef3c7', 5); }
    let g = ctx.createRadialGradient(bx, by - R, R, bx, by, Math.max(W, H) * 0.62); g.addColorStop(0, 'rgba(255,240,200,.16)'); g.addColorStop(0.45, 'rgba(20,10,30,.12)'); g.addColorStop(1, 'rgba(8,5,18,.66)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createLinearGradient(0, 0, 0, H * 0.2); g.addColorStop(0, 'rgba(6,8,12,.82)'); g.addColorStop(1, 'rgba(6,8,12,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.2);
  });
  return cv;
}
