// cast.js: the resident, the cat (Gato), and the thing in the water.
const CREAM = '#f3e6cc', STRIPE = '#8fb0c4', SKIN = '#c98f68', SKIN2 = '#a8714f', HAIR = '#2b1d25';
const ik = (a, b, l1, l2, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = min(hypot(dx, dy), l1 + l2 - .5) || 1; const k = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1); const an = atan2(dy, dx) + bend * Math.acos(k); const j = [a[0] + cos(an) * l1, a[1] + sin(an) * l1]; const h = hypot(dx, dy) || 1; return [j, [a[0] + dx / h * d, a[1] + dy / h * d]]; };
// p: pose. Origin at the feet, y up is negative. hl/hr: hands relative to shoulder; fl/fr: feet relative to origin.
const POSE0 = { x: 700, h: 0, rot: 0, f: 1, lean: 0, drop: 0, hl: [-30, 92], hr: [30, 92], fl: [-20, 0], fr: [22, 0], look: [0, 0], brow: 0, mouth: 0, wide: 0, tilt: 0, red: 0, pencil: 0, bend: 1 };
function person(c, p) {
  c.save(); c.translate(p.x, -p.h); 
  c.translate(0, -140); c.rotate(p.rot); c.translate(0, 140);
  c.scale(p.f, 1);
  const hip = [0, -132 + p.drop], sh = [sin(p.lean) * 104, hip[1] - cos(p.lean) * 104], hd = [sh[0] + sin(p.lean + p.tilt) * 58, sh[1] - cos(p.lean + p.tilt) * 58];
  const leg = (f, s, col) => { const a = [hip[0] + s * 13, hip[1] + 6]; const [k, e] = ik(a, [f[0], f[1] - 12], 66, 64, -.999 * p.bend); line(c, [a, k, e], 37, col); line(c, [e, [e[0], e[1] + 3]], 22, SKIN2); 
    c.save(); c.beginPath(); c.ellipse(e[0] + 9, e[1] + 9, 20, 9, 0, 0, TAU); c.fillStyle = SKIN; c.fill(); c.restore();
    for (const q of [.3, .62, .92]) { const m = q < .5 ? [mix(a[0], k[0], q * 2), mix(a[1], k[1], q * 2)] : [mix(k[0], e[0], q * 2 - 1), mix(k[1], e[1], q * 2 - 1)]; const d = q < .5 ? [k[0] - a[0], k[1] - a[1]] : [e[0] - k[0], e[1] - k[1]]; const h = hypot(...d) || 1; line(c, [[m[0] - d[1] / h * 17, m[1] + d[0] / h * 17], [m[0] + d[1] / h * 17, m[1] - d[0] / h * 17]], 4.5, STRIPE, 'butt'); } };
  const arm = (h, s, col, pen) => { const a = [sh[0] + s * 26, sh[1] + 14]; const [k, e] = ik(a, [sh[0] + h[0], sh[1] + h[1]], 52, 50, s > 0 ? .99 : -.99 * -1); line(c, [a, k, e], 28, col); 
    line(c, [[mix(k[0], e[0], .72), mix(k[1], e[1], .72)], [mix(k[0], e[0], .78), mix(k[1], e[1], .78)]], 29, STRIPE, 'butt');
    if (pen) { const an = atan2(e[1] - k[1], e[0] - k[0]); at(c, e[0], e[1], c => { rect(c, -14, -4, 44, 8, '#f2b632'); poly(c, [[30, -4], [42, 0], [30, 4]], '#f0d9b5'); poly(c, [[38, -1.6], [42, 0], [38, 1.6]], '#222'); rect(c, -20, -4, 6, 8, '#e8837a'); }, an * .5); }
    circ(c, e[0], e[1], 13, SKIN); };
  arm(p.hl, -1, '#dccdb2'); leg(p.fl, -1, '#dccdb2'); leg(p.fr, 1, CREAM);
  // body
  c.save(); const n = c; n.beginPath(); n.moveTo(sh[0] - 30, sh[1] + 2); n.quadraticCurveTo(sh[0], sh[1] - 14, sh[0] + 30, sh[1] + 2); n.lineTo(hip[0] + 40, hip[1] + 26); n.quadraticCurveTo(hip[0], hip[1] + 38, hip[0] - 40, hip[1] + 26); n.closePath(); n.fillStyle = CREAM; n.fill(); n.clip();
  for (let i = -3; i <= 3; i++) line(c, [[sh[0] + i * 11, sh[1] - 20], [hip[0] + i * 14, hip[1] + 40]], 4.5, STRIPE, 'butt'); c.restore();
  line(c, [[sh[0], sh[1] + 4], [mix(sh[0], hd[0], .5), mix(sh[1], hd[1], .5)]], 24, SKIN2);
  // head
  at(c, hd[0], hd[1], c => {
    circ(c, -3, -6, 52, HAIR); rr(c, -52, -10, 34, 48, 16, HAIR); rr(c, 20, -8, 24, 36, 12, HAIR);
    rr(c, -36, -38, 76, 78, 36, SKIN);
    const lx = p.look[0] * 9 + 8, ly = p.look[1] * 8;
    c.beginPath(); c.moveTo(-46, -4); c.quadraticCurveTo(-46, -54, 4, -54); c.quadraticCurveTo(48, -52, 44, -10); c.quadraticCurveTo(30, -30, 16, -22); c.quadraticCurveTo(-8, -10, -24, -24); c.quadraticCurveTo(-34, -14, -32, 6); c.closePath(); c.fillStyle = HAIR; c.fill();
    const er = 4.6 + p.wide * 3.6;
    for (const s of [-1, 1]) { const ex = lx + s * 15, ey = 2 + ly; if (p.wide > .1) circ(c, ex, ey, er + 5 * p.wide, '#fff6e6'); if (p.red) circ(c, ex, ey, 10, '#ff2a18'); circ(c, ex + p.look[0] * 3 * p.wide, ey + p.look[1] * 3 * p.wide, p.shut ? 5 : er * (p.wide > .1 ? .75 : 1), p.red ? '#3a0000' : '#1c1218', p.shut ? 1.4 : undefined); line(c, [[ex - 7, ey - 15 - p.wide * 4 - s * p.brow * 4], [ex + 7, ey - 15 - p.wide * 4 + s * p.brow * 4]], 3.4, HAIR); }
    circ(c, lx - 24, 14 + ly, 7, 'rgba(225,95,80,.4)', 5); circ(c, lx + 25, 14 + ly, 7, 'rgba(225,95,80,.4)', 5);
    line(c, [[lx + 1, 8 + ly], [lx + 4, 12 + ly], [lx, 13 + ly]], 2.4, SKIN2);
    if (p.mouth > .08) { circ(c, lx, 25 + ly, 6 + p.mouth * 3, '#5a1a22', 2 + p.mouth * 9); } else { c.beginPath(); c.arc(lx, 24 + ly + (p.sad ? 7 : -5), 8, p.sad ? PI + .5 : .5, p.sad ? TAU - .5 : PI - .5); c.lineWidth = 2.8; c.strokeStyle = '#5a1a22'; c.stroke(); }
    if (!p.pencil && !p.nopen) at(c, -30, -12, c => { rect(c, -30, -4, 50, 8, '#f2b632'); rect(c, -37, -4, 7, 8, '#e8837a'); }, .3);
  }, p.lean * .5 + p.tilt);
  arm(p.hr, 1, CREAM, p.pencil);
  c.restore();
}

// Gato. s: pose 'sit' | 'walk' | 'hang' (k: how long the cat is)
function cat(c, x, h, o = {}) {
  const { f = 1, s = 'sit', k = 0, look = 0, t = NOW, rot = 0, shut = 0, sc = 1 } = o, O = '#e58a35', O2 = '#c76a22', Wt = '#fbe9cf';
  c.save(); c.translate(x, -h); c.rotate(rot); c.scale(f * sc, sc);
  const tail = (bx, by, len, up) => { const p = []; const sw = sin((t - B0) / BEAT * PI) * 16; for (let i = 0; i <= 8; i++) { const q = i / 8; p.push([bx - q * len * .7 + sin(q * 3 + t * 2) * 4, by - up * q * q * len + sw * q * q]); } line(c, p, 15, O2); line(c, p.slice(-2), 15, Wt); };
  const head = (hx, hy) => at(c, hx, hy, c => {
    poly(c, [[-34, -12], [-30, -52], [-6, -30]], O); poly(c, [[34, -12], [30, -52], [6, -30]], O); poly(c, [[-28, -22], [-26, -42], [-14, -30]], '#f2a9a0'); poly(c, [[28, -22], [26, -42], [14, -30]], '#f2a9a0');
    circ(c, 0, 0, 39, O, 33); circ(c, look * 5, 13, 19, Wt, 14); for (const i of [-1, 0, 1]) line(c, [[i * 9, -32], [i * 8, -20]], 5, O2);
    for (const q of [-1, 1]) { if (shut) line(c, [[look * 6 + q * 16 - 6, -2], [look * 6 + q * 16, 1], [look * 6 + q * 16 + 6, -2]], 3, '#22151a'); else { circ(c, look * 6 + q * 16, -3, 8, '#d9e86a'); circ(c, look * 8 + q * 16, -3, 3, '#1b1216', 7); } line(c, [[q * 22, 10], [q * 46, 5 + sin(t * 3) * 1.5]], 1.6, Wt); line(c, [[q * 22, 14], [q * 45, 16]], 1.6, Wt); }
    poly(c, [[look * 5 - 5, 6], [look * 5 + 5, 6], [look * 5, 11]], '#b4534e');
  });
  if (s === 'sit') { tail(-28, -14, 74, .5); blob(c, [[-46, 0], [46, 0], [44, -40], [26, -92], [-14, -92], [-44, -50]], O); for (const i of [0, 1, 2]) line(c, [[-38 + i * 5, -36 - i * 16], [-18 + i * 4, -34 - i * 16]], 6, O2); blob(c, [[8, -80], [36, -70], [34, -20], [14, -18]], Wt); line(c, [[14, -30], [14, -6]], 16, O); line(c, [[32, -30], [32, -6]], 16, O); circ(c, 16, -5, 11, Wt, 6); circ(c, 35, -5, 11, Wt, 6); head(14, -112); }
  if (s === 'walk') { const g = sin(t * 11) * 16; tail(-62, -62, 80, 1); for (const [lx, q] of [[-46, 1], [-30, -1], [38, -1], [52, 1]]) line(c, [[lx, -40], [lx + g * q, -6]], 15, q > 0 ? O : O2); rr(c, -68, -78, 136, 46, 23, O); for (const i of [0, 1, 2, 3]) line(c, [[-40 + i * 20, -76], [-40 + i * 20, -58]], 6, O2); head(76, -92); }
  if (s === 'hang') { // hangs down from (0,0) by k px; origin is the grip of its back paws
    const L0 = 90 + k; tail(10, 12, 74, 1.1); line(c, [[-14, 0], [-14, 40]], 17, O2); line(c, [[14, 0], [14, 40]], 17, O); rr(c, -29, 18, 58, L0 - 10, 27, O); for (let y = 50; y < L0; y += 30) line(c, [[-26, y], [-6, y]], 7, O2); rr(c, 4, 40, 20, L0 - 50, 10, Wt); head(0, L0 + 14); const e = L0 + 78; line(c, [[-22, L0 - 6], [-30, L0 + 34], [-15, e]], 16, O); line(c, [[22, L0 - 6], [32, L0 + 34], [15, e]], 16, O); circ(c, -15, e, 10, Wt); circ(c, 15, e, 10, Wt); }
  c.restore();
}

// The thing in the water. A soft body with lanterns for eyes. e: [[dx,dy,r],...] eyes; look: world point it watches.
const EYES1 = [[-46, 0, 27], [46, 0, 27]];
const EYESN = Array.from({ length: 26 }, (_, i) => { const a = i * 2.399, r = 30 + 44 * sqrt(i); return [cos(a) * r * 1.0, sin(a) * r * .72, 13 + hash(i) * 17]; });
function creature(c, o) {
  const { x, h, r = 150, eyes = EYES1, col = '#0f5a5c', a = 1, lx = 0, lh = 0, lid = 0, mouth = 0, heart = 0, iris = '255,226,120', t = NOW, arms = 7, crown = 0, smile = 1, sq = 1, ring = 0, open = 1 } = o;
  if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, -h);
  for (let i = 0; i < arms; i++) { const u = (i + .5) / arms * 2 - 1; for (let j = 0; j < 34; j++) { const q = j / 33; circ(c, u * r * (.8 + q * .7) + sin(q * 4 + t * 1.6 + i * 1.9) * 34 * q, r * (.2 + q * 1.5) * sq, r * .17 * (1 - q * .85), col); } }
  blob(c, Array.from({ length: 14 }, (_, i) => { const an = i / 14 * TAU; const k = 1 + .035 * sin(t * 2.2 + i * 2.1); return [cos(an) * r * 1.12 * k, sin(an) * r * k * sq]; }), col);
  c.restore();
  const X = x, Y = -h - r * .12;
  eyes.forEach(([dx, dy, er], i) => {
    const ex = X + dx, ey = Y + dy; const op = open === 1 ? 1 : clamp(open * eyes.length - i); if (op <= 0) return; er *= op;
    const bl = (hash(floor(t / 2.7 + i * .37) + i * 9) > .8 && (t / 2.7 + i * .37) % 1 < .05) ? .1 : 1; const op2 = bl * (1 - lid);
    c.save(); c.globalAlpha = a; c.beginPath(); c.ellipse(ex, ey, er, er * op2, 0, 0, TAU);
    c.fillStyle = `rgb(${iris})`; if (heart) { c.beginPath(); const q = er * 1.25; c.moveTo(ex, ey + q); c.bezierCurveTo(ex - q * 1.9, ey - q * .2, ex - q * .9, ey - q * 1.4, ex, ey - q * .4); c.bezierCurveTo(ex + q * .9, ey - q * 1.4, ex + q * 1.9, ey - q * .2, ex, ey + q); c.fillStyle = '#ff6d7d'; } c.fill();
    if (!heart && op2 > .3) { c.clip(); const an = atan2(-lh - ey, lx - ex); circ(c, ex + cos(an) * er * .38, ey + sin(an) * er * .38, er * .48, '#0a2226'); circ(c, ex + cos(an) * er * .38 - er * .16, ey + sin(an) * er * .38 - er * .18, er * .13, '#fff');
      for (let k = 1; k <= ring; k++) { c.beginPath(); c.arc(ex + cos(an) * er * .38, ey + sin(an) * er * .38, er * .48 * k / (ring + 1), 0, TAU); c.lineWidth = er * .045; c.strokeStyle = `rgb(${iris})`; c.stroke(); } }
    c.restore();
    glow(G, ex, ey, er * 3.6, heart ? '255,90,120' : iris, .42 * a * op2); glow(L, ex, ey, er * 9, heart ? '255,110,130' : iris, .42 * a);
    glow(L, ex, ey, er * 1.6, '255,255,255', .55 * a);
  });
  if (mouth > .02) { c.save(); c.globalAlpha = a; c.translate(X, -h + r * .42); c.beginPath(); c.ellipse(0, 0, r * .62, r * .42 * mouth, 0, 0, TAU); c.fillStyle = '#04161c'; c.fill(); c.clip(); for (let i = -4; i <= 4; i++) { poly(c, [[i * r * .15 - r * .07, -r * .43 * mouth], [i * r * .15 + r * .07, -r * .43 * mouth], [i * r * .15, -r * .43 * mouth + r * .16]], '#f7efdc'); poly(c, [[i * r * .15 - r * .07, r * .43 * mouth], [i * r * .15 + r * .07, r * .43 * mouth], [i * r * .15, r * .43 * mouth - r * .14]], '#f7efdc'); } circ(c, 0, r * .4 * mouth, r * .3, '#c8525c', r * .16 * mouth); c.restore(); }
  else if (smile) { c.beginPath(); c.arc(X, -h + r * .1, r * .16, .35, PI - .35); c.lineWidth = r * .035; c.lineCap = 'round'; c.strokeStyle = `rgba(4,28,32,${.8 * a})`; c.stroke(); }
  if (crown) at(c, X, -h - r * sq * .98, c => { poly(c, [[-44, 0], [-50, -48], [-24, -24], [0, -60], [24, -24], [50, -48], [44, 0]], '#f4bd3a'); for (const i of [-1, 0, 1]) circ(c, i * 24, -10, 6, '#e2533f'); }, sin(t * 3) * .06, crown);
}
