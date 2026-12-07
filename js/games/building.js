// TEMPLATE: STACK — build a big tower.
// Parameterized by:
//   building Building 🏗️ #7c2d12 #9a3412 Build a big tower
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'building';
const TITLE = 'Building';
const EMOJI = '🏗️';
const C1 = '#7c2d12';
const C2 = '#9a3412';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ROAD = false;
const SEG_W = 0;
const PIECE_H = 46;
const BASE = {"x": 490, "w": 300};
const STACK_Y0 = 574;
function drawSeg(ctx, x, y, w, alpha) {
  ctx.globalAlpha = alpha;
  const col = (Math.round((620 - y) / 46) % 2 === 0) ? '#f97316' : '#f59e0b';
  ctx.fillStyle = col; rrect(ctx, x, y, w, PIECE_H, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let wx = x + 18; wx + 22 < x + w; wx += 44) ctx.fillRect(wx, y + 12, 22, 22);
  ctx.globalAlpha = 1;
}

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, stack: [], piece: null, top: null, topY: 0, lives: 3, level: 0, speed: 220
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    const v = Math.max(0, Math.round(n * PWR));
    S.points += v;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${v}`, x, y, { color: '#4ade80', size: 30 });
    return v;
  };
  function newPiece() {
    S.piece = { x: 140, w: S.top.w, dir: 1 };
    S.speed = (200 + S.level * 14) * (options.tough ? 1.25 : 1) * (options.power === 'speed' ? 0.7 : 1);
  }
  function drop() {
    if (S.phase !== 'play' || !S.piece) return false;
    const p = S.piece; const t = S.top;
    const left = Math.max(p.x, t.x), right = Math.min(p.x + p.w, t.x + t.w);
    const overlap = right - left;
    const cx = p.x + p.w / 2, tcx = t.x + t.w / 2;
    if (overlap <= 0) {
      S.lives--; say('Missed! A life lost', '#fca5a5'); audio.play('aww');
      if (S.lives <= 0) { endGame(); return false; }
      newPiece(); return false;
    }
    const perfect = Math.abs(cx - tcx) <= 30;
    const placed = perfect ? { x: t.x, w: t.w } : { x: left, w: Math.max(overlap, 90) };
    S.stack.push({ ...placed, y: S.topY });
    S.hits++;
    if (perfect) { addPts(25, placed.x + placed.w / 2, S.topY - 10); say('PERFECT!', '#facc15'); audio.play('badge'); fx.confetti(placed.x + placed.w / 2, S.topY, 20); }
    else { addPts(10, placed.x + placed.w / 2, S.topY - 10); say('Good!', '#a3e635'); audio.play('point'); }
    S.level++;
    if (ROAD) { S.top = { x: placed.x + placed.w, w: SEG_W }; }
    else { S.top = { x: placed.x, w: placed.w }; S.topY -= PIECE_H; }
    newPiece();
    return true;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Stacked: <b>${S.level}</b>`, `Lives: <b>${S.lives}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; S.top = { ...BASE }; S.topY = STACK_Y0; newPiece(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (input.a.pressed) drop();
    if (S.piece) {
      S.piece.x += S.piece.dir * S.speed * dt;
      if (S.piece.x <= 130) { S.piece.x = 130; S.piece.dir = 1; }
      if (S.piece.x + S.piece.w >= 1150) { S.piece.x = 1150 - S.piece.w; S.piece.dir = -1; }
    }
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE} ${EMOJI}`, 640, 52);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Stacked: ${S.level} · Lives: ${'❤️'.repeat(Math.max(0, S.lives))}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    ctx.fillStyle = '#16a34a'; ctx.fillRect(0, 620, 1280, 100);
    ctx.fillStyle = '#fde68a'; ctx.font = '60px serif'; ctx.textAlign = 'center'; ctx.fillText('☀️', 1150, 160);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(180, 620); ctx.lineTo(180, 220); ctx.lineTo(300, 220); ctx.stroke();
    ctx.fillStyle = '#78350f'; ctx.font = '40px serif'; ctx.fillText('🏗️', 300, 240);
    // target outline
    if (S.top) {
      ctx.setLineDash([10, 8]); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4;
      rrect(ctx, S.top.x, S.topY, S.top.w, PIECE_H, 8); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const s of S.stack) drawSeg(ctx, s.x, s.y, s.w, 1);
    if (S.piece) {
      drawSeg(ctx, S.piece.x, S.topY, S.piece.w, 0.9);
      ctx.fillStyle = '#fde68a'; ctx.font = "28px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('▼', S.piece.x + S.piece.w / 2, S.topY - 22);
    }
    if (S.phase === 'play') hit(0, 0, 1280, 720, () => drop());
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__building'] = { S, D, drop, newPiece };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, C1); bg.addColorStop(1, C2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#f59e0b' : '#f97316';
    rrect(ctx, 490 - i * 12, 470 - i * 56, 300 + i * 24, 48, 8); ctx.fill();
  }
  ctx.fillStyle = '#fef3c7'; rrect(ctx, 520, 180, 240, 48, 8); ctx.fill();
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Build a big tower",
  desc: "Build a big tower",
  music: 'menu',
  labels: { a: 'DROP!', b: 'DROP!' },
  options: [],
  howto: `<ul><li>A piece slides back and forth at the top. <b>Tap anywhere</b> (or press A) to drop it!</li><li>Land it <b>right on top</b> of the last piece: dead centre is <b>PERFECT +25</b>, a little off is <b>+10</b>.</li><li>Miss completely and you lose a life — you have 3. Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
