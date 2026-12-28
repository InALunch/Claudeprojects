// rooms.js: the house, floor by floor. b: back layer, p: props layer. Local coords: floor is y=0, up is negative.
const WALL = ['#d9a02e', '#c8402f', '#7d9a5a', '#6d3f66', '#8cc4ae', '#c98a5e'];
const LAMPS = [[760, 470, '255,196,110', 900], [760, 470, '255,150,110', 900], [990, 520, '255,214,140', 900], [1110, 470, '255,190,150', 900], [820, 520, '225,245,220', 950], [860, 500, '255,186,110', 900]];
const drawSky = (c, cam, t) => {
  c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, H); const hi = clamp(cam.h / 5200);
  g.addColorStop(0, hi > .5 ? '#1b2350' : '#1f2a55'); g.addColorStop(.6, '#33437a'); g.addColorStop(1, '#6a6a96'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const x = (hash(i) * 2400 - cam.x * .12 * (1 + hash(i + 5))) % 2100, y = ((hash(i + 99) * 2600 + cam.h * .13) % 1300) - 60; const r = 1 + hash(i + 7) * 1.7; circ(c, (x + 2100) % 2100, y, r * (1 + .3 * sin(t * 2 + i)), '#f3ecd0'); }
};
const pattern = (b, i) => {
  const w = WALL[i]; rect(b, X0, -ROOM_H, X1 - X0, ROOM_H, w);
  b.save(); b.globalAlpha = .23;
  if (i === 0) for (let x = X0 + 40; x < X1; x += 90) for (let y = 0, k = 0; y < ROOM_H; y += 80, k++) at(b, x + (k % 2) * 45, -y - 40, c => { circ(c, 0, 0, 9, '#fff2c0'); for (let a = 0; a < 6; a++) circ(c, cos(a * TAU / 6) * 15, sin(a * TAU / 6) * 15, 7, '#a55f17'); });
  if (i === 1) for (let x = X0; x < X1; x += 70) for (let y = 0; y < ROOM_H; y += 70) { b.lineWidth = 7; b.strokeStyle = '#7c1a1c'; b.strokeRect(x + 10, -y - 60, 50, 50); b.strokeRect(x + 26, -y - 44, 18, 18); }
  if (i === 2) for (let x = X0 + 20; x < X1; x += 74) { rect(b, x, -ROOM_H, 30, ROOM_H, '#e7e3b0'); for (let y = 30; y < ROOM_H; y += 74) circ(b, x + 52, -y, 8, '#3f5c34', 18); }
  if (i === 3) for (let x = X0 + 50; x < X1; x += 110) for (let y = 0, k = 0; y < ROOM_H; y += 95, k++) at(b, x + (k % 2) * 55, -y - 50, c => { for (let a = 0; a < 4; a++) line(c, [[0, 0], [cos(a * PI / 4 + .4) * 17, sin(a * PI / 4 + .4) * 17], [-cos(a * PI / 4 + .4) * 17, -sin(a * PI / 4 + .4) * 17]], 4, '#f2c6d8'); });
  if (i === 4) { for (let x = X0; x < X1; x += 64) rect(b, x, -430, 4, 430, '#fff'); for (let y = 0; y < 430; y += 64) rect(b, X0, -y, X1 - X0, 4, '#fff'); }
  if (i === 5) for (let y = 0, k = 0; y < ROOM_H; y += 76, k++) { rect(b, X0, -y, X1 - X0, 5, '#5b2f18'); rect(b, X0 + 200 + hash(k) * 1100, -y - 76, 5, 76, '#5b2f18'); }
  b.restore();
  if (i === 4) { rect(b, X0, -450, X1 - X0, 22, '#e46f63'); }
  if (i === 0 || i === 2 || i === 3) rect(b, X0, -38, X1 - X0, 38, ['#7b4a1f', '', '#3f4f2c', '#35203a'][i]);
};
const windowAt = (b, x, y, w, h, fr = '#f1e2c4') => { rr(b, x - 14, y - 14, w + 28, h + 28, 10, fr); b.save(); b.beginPath(); b.rect(x, y, w, h); b.clip(); const g = b.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#22305f'); g.addColorStop(1, '#5f689a'); b.fillStyle = g; b.fillRect(x, y, w, h); for (let i = 0; i < w * h / 5200; i++) circ(b, x + hash(i + w) * w, y + hash(i + 40 + h) * h, 1.3 + hash(i) * 1.4, '#f3ecd0'); b.restore(); };
const lamp = (i, t, p) => { const [x, h, col, r] = LAMPS[i]; const y = -i * PITCH, sw = sin((t - B0) / BEAT * PI + i) * .035; const top = -ROOM_H;
  at(p, x, y + top, c => { const l = ROOM_H - h - 40; line(c, [[0, 0], [0, l]], 5, '#241a22');
    if (i === 1) { for (const [dx, dl] of [[-330, 60], [0, 0], [330, 60]]) { line(c, [[dx, 0], [dx, l - dl]], 4, '#241a22'); circ(c, dx, l + 45 - dl, 62, '#f0523a', 50); for (const q of [-36, -14, 14, 36]) line(c, [[dx + q * .6, l + 1 - dl], [dx + q * 1.15, l + 45 - dl], [dx + q * .6, l + 90 - dl]], 3, '#ffd27a'); rect(c, dx - 24, l - 8 - dl, 48, 10, '#e8b23e'); rect(c, dx - 24, l + 90 - dl, 48, 10, '#e8b23e'); } }
    else if (i === 4) { circ(c, 0, l + 38, 42, '#fff8e0'); rect(c, -20, l - 10, 40, 16, '#c9a24a'); }
    else { poly(c, [[-28, l], [28, l], [86, l + 66], [-86, l + 66]], ['#e2533f', '', '#efe2bd', '#e8a54a', '', '#2f5f5b'][i]); circ(c, 0, l + 68, 20, '#fff3c8'); } }, sw);
  const lx = x - sin(sw) * (ROOM_H - h), ly = y - h; L.save(); L.beginPath(); L.rect(X0, y - ROOM_H, X1 - X0, ROOM_H); L.clip();
  const f = 1 + .02 * noise(t * 5 + i * 9); glow(L, lx, ly, r * 1.15 * f, col, .62); glow(L, lx, ly, r * 2.2, col, .22); glow(L, lx, ly + 30, 260, col, .22); L.restore(); glow(G, lx, ly + (i === 1 ? 0 : 26), i === 1 ? 170 : 120, col, .5); if (i === 1) for (const dx of [-330, 330]) { glow(G, lx + dx, ly - 55, 150, col, .35); glow(L, lx + dx, ly - 55, 420, col, .28); } };
const ladder = (p, y) => { for (const s of [-44, 44]) rect(p, 1560 + s - 7, y - ROOM_H - 130, 14, ROOM_H + 130, '#8a5a32'); for (let k = 0; k < 13; k++) rr(p, 1508, y - 40 - k * 68, 104, 12, 6, '#a87343'); };
const post = (b, y) => { rect(b, 1372, y - ROOM_H, 104, ROOM_H, '#f4ead2'); rect(b, 1372, y - ROOM_H, 7, ROOM_H, '#d8c8a4'); };
const SIDE = '#231c2e', SIDE2 = '#362a3d';
function shell(p) { // cut faces
  for (let i = 0; i <= 6; i++) { const y = -i * PITCH; const seg = (a, b) => { rect(p, a, y, b - a, 60, SIDE); for (let x = a + 8; x < b - 6; x += 34) line(p, [[x, y + 52], [min(b - 4, x + 26), y + 12]], 3, SIDE2); rect(p, a, y, b - a, 7, '#b98a58'); }; if (i === 0) seg(150, 1770); else { seg(150, HA); seg(HB, 1770); } }
  for (const x of [150, 1730]) { rect(p, x, -6 * PITCH, 40, 6 * PITCH + 60, SIDE); for (let y = 20; y < 6 * PITCH; y += 46) line(p, [[x + 5, -y], [x + 35, -y - 24]], 3, SIDE2); }
}
const flower = 0;
const STATIC = [
  (b, p, t) => { // kitchen
    windowAt(b, 250, -640, 330, 190); rect(b, X0, -400, 560, 170, '#f0dcb0'); b.save(); b.globalAlpha = .5; for (let x = X0; x < 750; x += 42) rect(b, x, -400, 3, 170, '#b98a58'); for (let y = 0; y < 170; y += 42) rect(b, X0, -400 + y, 560, 3, '#b98a58'); b.restore();
    rr(p, X0, -238, 560, 26, 4, '#f7ecd6'); rect(p, X0, -212, 545, 212, '#3f7f7a'); for (let i = 0; i < 4; i++) { rr(p, X0 + 14 + i * 133, -196, 118, 176, 6, '#4d9790'); circ(p, X0 + 118 + i * 133 - (i % 2) * 90, -112, 7, '#e8b23e'); }
    for (const [x, col, h] of [[230, '#e2533f', 60], [275, '#f4ead2', 46], [650, '#e8b23e', 70], [700, '#5a7fa8', 54]]) { rr(p, x - 18, -238 - h, 36, h, 6, col); rect(p, x - 12, -246 - h, 24, 9, SIDE); }
    // tap
    line(p, [[360, -238], [360, -470], [385, -500], [445, -500], [470, -475], [470, -440]], 24, '#c9b48a'); line(p, [[356, -238], [356, -468]], 6, '#f3e3bd'); rr(p, 455, -446, 30, 16, 5, '#a8925f'); const v = VALVE(t);
    at(p, 360, -520, c => { rect(c, -7, -8, 14, 34, '#a8925f'); for (let k = 0; k < 4; k++) { const a = v + k * PI / 2; line(c, [[0, -12], [cos(a) * 44, -12 + sin(a) * 10]], 13, '#e2533f'); circ(c, cos(a) * 46, -12 + sin(a) * 10, 11, '#e2533f'); } circ(c, 0, -13, 10, '#f3e3bd'); });
    // fridge
    rr(p, 1080, -560, 250, 560, 26, '#8fc0bd'); rect(p, 1080, -372, 250, 6, '#4d7f80'); rr(p, 1098, -346, 12, 90, 6, '#f3e3bd'); rr(p, 1098, -450, 12, 60, 6, '#f3e3bd');
  },
  (b, p, t) => { // the Chinese room
    b.save(); b.beginPath(); b.arc(1130, -400, 175, 0, TAU); b.fillStyle = '#f0c46a'; b.fill(); b.beginPath(); b.arc(1130, -400, 155, 0, TAU); b.clip(); windowAt(b, 970, -560, 320, 330); for (let i = 0; i < 7; i++) line(b, [[1000 + i * 40, -230], [1030 + i * 30 + sin(t + i) * 6, -330 - hash(i) * 150]], 5, '#182844'); b.restore();
    rr(b, 236, -560, 250, 560, 8, '#6d1518'); rr(b, 254, -542, 214, 536, 6, '#8f2322'); rr(b, 284, -400, 154, 34, 8, '#f0c46a'); rr(b, 292, -392, 138, 18, 4, '#120a10');
    rr(p, 620, -140, 330, 20, 8, '#4a1a1c'); for (const x of [640, 915]) rect(p, x, -122, 16, 122, '#4a1a1c'); for (const [i, h] of [[0, 30], [1, 22], [2, 38]]) rr(p, 640 + i * 6, -140 - 14 * (i + 1), 130, 13, 2, ['#5a7fa8', '#f4ead2', '#7d9a5a'][i]);
  },
  (b, p, t) => { windowAt(b, 1050, -560, 230, 260); poly(b, [[1036, -574], [1100, -574], [1050, -280], [1036, -280]], '#e2795c'); poly(b, [[1294, -574], [1230, -574], [1280, -280], [1294, -280]], '#e2795c');
    rr(b, 262, -590, 180, 130, 6, '#f1e2c4'); rr(b, 274, -578, 156, 106, 3, '#5a7fa8'); poly(b, [[274, -472], [330, -540], [366, -500], [396, -530], [430, -472]], '#2f4f4a'); },
  (b, p, t) => { /* window drawn in story (moon) */ rr(b, 1186, -360, 170, 18, 4, '#3b2440'); ['#e2533f', '#e8b23e', '#5a7fa8', '#f4ead2', '#7d9a5a', '#e2533f'].forEach((q, i) => rr(b, 1194 + i * 26, -360 - 90 - hash(i) * 30, 22, 90 + hash(i) * 30, 2, q)); },
  (b, p, t) => { windowAt(b, 1080, -640, 190, 150); rr(p, 1130, -150, 150, 40, 18, '#fff6e6'); rect(p, 1180, -112, 50, 112, '#fff6e6'); line(p, [[1205, -150], [1205, -190], [1180, -200]], 9, '#c9b48a'); rr(p, 260, -330, 130, 12, 4, '#fff6e6'); for (const [x, q, h] of [[285, '#e2533f', 50], [325, '#5a7fa8', 66], [362, '#e8b23e', 44]]) rr(p, x - 13, -330 - h, 26, h, 8, q); },
  (b, p, t) => { windowAt(b, 1090, -600, 180, 180, '#5b2f18'); rr(p, 1066, -404, 228, 20, 4, '#5b2f18'); for (const x of [420, 860, 1300]) poly(b, [[x - 20, -ROOM_H], [x + 20, -ROOM_H], [x + 90, -ROOM_H + 0], [x + 14, -ROOM_H + 90], [x - 14, -ROOM_H + 90], [x - 90, -ROOM_H]], '#5b2f18'); },
];
function drawHouse(cam, t) {
  const lo = cam.h - 700 / cam.z, hi = cam.h + 700 / cam.z;
  for (let i = 0; i < 6; i++) { if ((i + 1) * PITCH < lo || i * PITCH > hi) continue;
    at(S, 0, -i * PITCH, c => pattern(c, i)); post(S, -i * PITCH); S.save(); P.save(); S.translate(0, -i * PITCH); P.translate(0, -i * PITCH); STATIC[i](S, P, t); S.restore(); P.restore(); }
}
// neighbours: other cutaway houses, same water, same tap
const NEI = [[-2150, 5], [-4050, 6], [-6000, 5], [2250, 6], [4150, 5], [6050, 6], [-7900, 6], [8000, 5]];
function neighbours(cam, t) {
  if (cam.z > .82) return;
  NEI.forEach(([ox, n], j) => { const x0 = ox + 260, w = 1180, top = 5260 - n * 0 - j % 3 * 90, ph = 800;
    if ((x0 + w - cam.x) * cam.z < -W || (x0 - cam.x) * cam.z > W) return;
    rect(S, x0 - 40, -top, w + 80, top, SIDE);
    for (let i = 0; i < 6; i++) { const y = -top + 70 + i * (ph + 60); const q = WALL[(i * 2 + j) % 6]; rect(S, x0, y, w, ph, q); rr(S, x0 + 150 + hash(j * 7 + i) * 500, y + 130, 260, 260, 8, '#26366a'); rr(S, x0 + 120 + hash(j * 3 + i) * 700, y + ph - 210, 300, 210, 8, WALL[(i + j + 3) % 6]); rect(S, x0 + w - 150, y, 12, ph, '#8a5a32'); rect(S, x0 + w - 80, y, 12, ph, '#8a5a32'); for (let k = 0; k < 10; k++) rect(S, x0 + w - 150, y + k * 80 + 30, 80, 12, '#a87343');
      const lx = x0 + 300 + hash(j + i * 5) * 500, ly = y + 220; const col = ['255,196,110', '255,150,110', '255,214,140'][(i + j) % 3]; L.save(); L.beginPath(); L.rect(x0, y, w, ph); L.clip(); glow(L, lx, ly, 1100, col, .95); L.restore(); glow(G, lx, ly, 150, col, .5); circ(S, lx, ly, 34, '#fff3c8'); }
    rect(S, x0 + 900, -top - 170, 130, 170, '#8f3a2c'); });
}
