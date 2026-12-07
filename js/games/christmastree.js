// ROBLOC Christmas Tree: decorate the Christmas tree!
// Tap a glowing spot to place the current ornament. Stars go on top.
// Fill the tree before the timer runs out and reach the goal!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, time: 65 },
  pro: { target: 300, time: 60 },
  legend: { target: 350, time: 50 },
  boost: { target: 200, time: 75 },   // easiest: generous timer, low goal
  tough: { target: 400, time: 45 },   // hardest: tight timer, high goal
};
const BAUBLE_COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#a855f7', '#ec4899', '#e5e7eb'];
const ORN_VALUE = { bauble: 25, light: 20, candy: 30, star: 50 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// 15 spots: the star spot on top, then 14 bauble spots in 4 rows.
const SPOT_DEFS = [
  { x: 640, y: 82, star: true },
  { x: 595, y: 215 }, { x: 685, y: 215 },
  { x: 570, y: 305 }, { x: 640, y: 305 }, { x: 710, y: 305 },
  { x: 520, y: 395 }, { x: 600, y: 395 }, { x: 680, y: 395 }, { x: 760, y: 395 },
  { x: 500, y: 485 }, { x: 570, y: 485 }, { x: 640, y: 485 }, { x: 710, y: 485 }, { x: 780, y: 485 },
];
const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 97 + 31) % 1280, y0: (i * 53 + 17) % 720,
  speed: 12 + (i % 3) * 8, size: 2 + (i % 3),
}));

function starPath(ctx, x, y, rO, rI, n = 5) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? rO : rI;
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawOrnament(ctx, type, x, y, r, color) {
  if (type === 'star') {
    ctx.save();
    ctx.shadowColor = '#facc15'; ctx.shadowBlur = 18;
    ctx.fillStyle = color || '#facc15';
    starPath(ctx, x, y, r, r * 0.45); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.18, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'candy') {
    // Wrapped sweet: red oval with white ends.
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(x - r - 12, y); ctx.lineTo(x - r + 2, y - r * 0.55); ctx.lineTo(x - r + 2, y + r * 0.55); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + r + 12, y); ctx.lineTo(x + r - 2, y - r * 0.55); ctx.lineTo(x + r - 2, y + r * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color || '#ef4444';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.4); ctx.lineTo(x + r * 0.3, y + r * 0.4); ctx.stroke();
  } else if (type === 'light') {
    ctx.save();
    ctx.shadowColor = color || '#fde047'; ctx.shadowBlur = 16;
    ctx.fillStyle = color || '#fde047';
    ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#78350f'; ctx.fillRect(x - 4, y - r - 4, 8, 7);
  } else {
    // Bauble: string, cap, shiny ball.
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - r - 12); ctx.lineTo(x, y - r + 2); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(x - 5, y - r - 2, 10, 7);
    ctx.fillStyle = color || '#ef4444';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
  }
}

function paintBackground(ctx, view) {
  const x0 = -view.ox, y0 = -view.oy;
  const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
  bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
  // Snowy ground.
  const snow = ctx.createLinearGradient(0, 600, 0, 720);
  snow.addColorStop(0, '#e2e8f0'); snow.addColorStop(1, '#f8fafc');
  ctx.fillStyle = snow; ctx.fillRect(x0, 600, view.W, 120);
  ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🎄 CHRISTMAS TREE 🎄', 640, 52);
}

function paintTree(ctx) {
  // Three layered tiers + trunk + gifts under the tree.
  const tiers = [
    { apex: [640, 90], baseY: 300, halfW: 130, color: '#15803d' },
    { apex: [640, 200], baseY: 460, halfW: 210, color: '#166534' },
    { apex: [640, 330], baseY: 600, halfW: 280, color: '#14532d' },
  ];
  for (const t of tiers) {
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.moveTo(t.apex[0], t.apex[1]);
    ctx.lineTo(t.apex[0] - t.halfW, t.baseY);
    ctx.lineTo(t.apex[0] + t.halfW, t.baseY);
    ctx.closePath(); ctx.fill();
  }
  // Garland swags.
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
  for (const [y, w] of [[280, 120], [420, 190], [540, 250]]) {
    ctx.beginPath();
    ctx.moveTo(640 - w, y);
    ctx.quadraticCurveTo(640, y + 34, 640 + w, y);
    ctx.stroke();
  }
  // Trunk + gifts.
  ctx.fillStyle = '#78350f'; ctx.fillRect(618, 600, 44, 42);
  const gifts = [
    { x: 400, y: 640, s: 34, c: '#dc2626' }, { x: 452, y: 652, s: 26, c: '#2563eb' },
    { x: 830, y: 644, s: 30, c: '#16a34a' }, { x: 880, y: 654, s: 24, c: '#a855f7' },
  ];
  for (const g of gifts) {
    ctx.fillStyle = g.c; ctx.fillRect(g.x - g.s / 2, g.y - g.s / 2, g.s, g.s);
    ctx.fillStyle = '#facc15'; ctx.fillRect(g.x - 3, g.y - g.s / 2, 6, g.s);
    ctx.fillRect(g.x - g.s / 2, g.y - 3, g.s, 6);
  }
}

// ---------- game ----------
function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = more time, Power = +10 points per ornament.
  const TIME = options.power === 'speed' ? Math.round(D.time * 1.25) : D.time;
  const BONUS = options.power === 'power' ? 10 : 0;
  const S = {
    phase: 'intro', t: 0, snowT: 0, timeLeft: TIME, points: 0, placed: 0,
    spots: SPOT_DEFS.map(d => ({ ...d, filled: null })),
    current: null, floaters: [], msg: null, msgT: 0, reported: false,
  };
  let hits = [];

  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function nextOrnament() {
    const topEmpty = !S.spots[0].filled;
    const othersEmpty = S.spots.slice(1).some(s => !s.filled);
    if (topEmpty && !othersEmpty) return { type: 'star', color: '#facc15' };
    let r = Math.random();
    if (topEmpty && r < 0.10) return { type: 'star', color: '#facc15' };
    r = Math.random();
    if (r < 0.25) return { type: 'candy', color: '#ef4444' };
    if (r < 0.5) return { type: 'light', color: '#fde047' };
    return { type: 'bauble', color: BAUBLE_COLORS[Math.floor(Math.random() * BAUBLE_COLORS.length)] };
  }
  function placeAt(spot) {
    if (S.phase !== 'play' || !spot || spot.filled) return false;
    const cur = S.current;
    if (cur.type === 'star' && !spot.star) { say('Stars go on top! ⭐', '#facc15'); audio.play('tick'); return false; }
    if (cur.type !== 'star' && spot.star) { say('That spot is for the star! ⭐', '#facc15'); audio.play('tick'); return false; }
    spot.filled = { type: cur.type, color: cur.color };
    const val = ORN_VALUE[cur.type] + BONUS;
    S.points += val; S.placed++;
    S.floaters.push({ x: spot.x, y: spot.y - 34, txt: `+${val}`, t: 0 });
    audio.play('point');
    if (cur.type === 'star') { say('STAR ON TOP! ⭐', '#facc15'); fx.confetti(spot.x, spot.y, 50); audio.cheer(1.0); }
    else fx.confetti(spot.x, spot.y, 14);
    S.current = nextOrnament();
    if (S.spots.every(s => s.filled)) endGame();
    return true;
  }
  function placeRandom() {
    if (S.phase !== 'play') return;
    const cur = S.current;
    const cands = S.spots.filter(s => !s.filled && (cur.type === 'star' ? s.star : !s.star));
    if (!cands.length) return;
    placeAt(cands[Math.floor(Math.random() * cands.length)]);
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'TREE-TASTIC!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Ornaments: <b>${S.placed}</b>`, `Time left: <b>${Math.max(0, Math.ceil(S.timeLeft))}s</b>`],
      match: { game: 'christmastree', difficulty: options.difficulty, won: win, points: S.points, hits: S.placed, bestPoints: S.points },
    });
  }

  S.current = nextOrnament();

  function update(dt) {
    S.t += dt; S.snowT += dt; S.msgT += dt;
    for (const f of S.floaters) f.t += dt;
    S.floaters = S.floaters.filter(f => f.t < 1);
    input.setTapMode(true);
    if (S.labelKey !== 'tree') { S.labelKey = 'tree'; input.setLabels('PLACE', 'PLACE'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'play') {
      S.timeLeft -= dt;
      if (input.a.pressed || input.b.pressed) placeRandom();
      if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
    }
  }

  function draw(ctx, view) {
    hits = [];
    paintBackground(ctx, view);
    // Snowflakes.
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (const f of FLAKES) {
      const y = (f.y0 + S.snowT * f.speed) % 720;
      ctx.beginPath(); ctx.arc(f.x, y, f.size, 0, Math.PI * 2); ctx.fill();
    }
    paintTree(ctx);
    // Spots: glowing empty ones, ornaments on filled ones.
    const pulse = 0.5 + 0.5 * Math.sin(S.snowT * 4);
    for (const spot of S.spots) {
      if (spot.filled) {
        const r = spot.star ? 26 : 20;
        drawOrnament(ctx, spot.filled.type, spot.x, spot.y, r, spot.filled.color);
      } else {
        const r = 20 + pulse * 6;
        ctx.save();
        ctx.globalAlpha = 0.35 + pulse * 0.4;
        ctx.fillStyle = spot.star ? '#facc15' : '#a7f3d0';
        ctx.beginPath(); ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = spot.star ? '#facc15' : '#ecfdf5'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(spot.x, spot.y, 22, 0, Math.PI * 2); ctx.stroke();
        if (spot.star) {
          ctx.fillStyle = '#facc15';
          starPath(ctx, spot.x, spot.y, 12, 5); ctx.fill();
        }
        hit(spot.x - 32, spot.y - 32, 64, 64, () => placeAt(spot));
      }
    }
    // PLACE! button (places on a random free spot) + hint.
    const ready = S.phase === 'play';
    ctx.fillStyle = ready ? '#16a34a' : '#475569'; rrect(ctx, 990, 260, 240, 120, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 990, 260, 240, 60, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PLACE!', 1110, 322);
    hit(990, 260, 240, 120, () => placeRandom());
    ctx.fillStyle = '#cbd5e1'; ctx.font = '800 16px Nunito';
    ctx.fillText('or tap a glowing spot', 1110, 400);
    // Current ornament tray.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 470, 640, 340, 64, 18); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'left';
    ctx.fillText('NEXT:', 490, 672);
    if (S.current) {
      drawOrnament(ctx, S.current.type, 610, 672, 18, S.current.color);
      ctx.fillStyle = '#fde68a'; ctx.font = '900 20px Nunito';
      ctx.fillText(`+${ORN_VALUE[S.current.type] + BONUS} pts`, 660, 672);
      if (S.current.type === 'star') { ctx.fillStyle = '#facc15'; ctx.font = '800 15px Nunito'; ctx.fillText('top spot only!', 660, 694); }
    }
    // Score panel.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 40, 60, 280, 170, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito';
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(S.timeLeft))}s`, 62, 92);
    ctx.fillText(`Points: ${S.points}  (goal ${D.target})`, 62, 122);
    ctx.fillText(`Placed: ${S.placed} / ${S.spots.length}`, 62, 152);
    const k = clamp(S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 62, 168, 236, 10, 5); ctx.fill();
    ctx.fillStyle = k > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 62, 168, 236 * k, 10, 5); ctx.fill();
    // Floating +points.
    ctx.textAlign = 'center'; ctx.font = '900 26px Nunito';
    for (const f of S.floaters) {
      ctx.globalAlpha = 1 - f.t;
      ctx.fillStyle = '#fde68a';
      ctx.fillText(f.txt, f.x, f.y - f.t * 40);
    }
    ctx.globalAlpha = 1;
    fx.draw(ctx);
    if (S.phase === 'play' && S.placed === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito'; const text = 'Tap a glowing spot to place the ornament!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 96, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'DECORATE THE TREE!', 640, 480, S.t, { size: 88, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });

  if (typeof window !== 'undefined') window.__christmastree = { S, D, placeAt, placeRandom };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const v = view || { ox: 0, oy: 0, W: 1280, H: 720 };
  paintBackground(ctx, v);
  paintTree(ctx);
  // A few ornaments already on the tree, star twinkling on top.
  const tw = 0.6 + 0.4 * Math.sin(t * 4);
  const demo = [
    { type: 'bauble', x: 595, y: 215, r: 20, color: '#ef4444' },
    { type: 'bauble', x: 685, y: 215, r: 20, color: '#3b82f6' },
    { type: 'candy', x: 640, y: 305, r: 18, color: '#ef4444' },
    { type: 'bauble', x: 570, y: 305, r: 20, color: '#f59e0b' },
    { type: 'light', x: 710, y: 305, r: 18, color: '#fde047' },
    { type: 'bauble', x: 600, y: 395, r: 20, color: '#a855f7' },
    { type: 'bauble', x: 680, y: 395, r: 20, color: '#ec4899' },
    { type: 'candy', x: 640, y: 485, r: 18, color: '#ef4444' },
  ];
  for (const o of demo) drawOrnament(ctx, o.type, o.x, o.y, o.r, o.color);
  ctx.save();
  ctx.globalAlpha = tw;
  ctx.shadowColor = '#facc15'; ctx.shadowBlur = 22;
  ctx.fillStyle = '#facc15';
  starPath(ctx, 640, 82, 26, 11); ctx.fill();
  ctx.restore();
  ctx.restore();
}

export default {
  id: 'christmastree',
  title: 'Christmas Tree',
  tagline: 'Decorate the Christmas tree!',
  desc: 'Decorate the Christmas tree — tap a glowing spot to place the ornament! Stars go on top. Fill the tree before the timer runs out and reach the goal!',
  music: 'menu',
  labels: { a: 'PLACE!', b: 'PLACE!' },
  options: [],
  howto: `<ul>
    <li><b>Tap a glowing spot</b> on the tree to place the ornament shown at the bottom.</li>
    <li><b>PLACE!</b> (tap it or press <kbd>Space</kbd>): puts the ornament on a random free spot.</li>
    <li>Baubles are 25 points, lights 20, sweets 30 — the star is 50, but it only goes on top!</li>
    <li>Fill the tree before the timer runs out. Score enough points to reach the goal and win.</li>
  </ul>`,
  create,
  drawThumb,
};
