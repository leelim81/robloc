// MECHANIC: STACK — Sandcastle: drop the sliding blocks to build the tallest tower.
//   sandcastle Sandcastle 🏖️ 🏖️ 🪨 #831843 #9d174d 10
// Rebuilt 2026-12-07 (w5-dig): was DIG template; now a real stacking game.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 4, digs: 10 },
  pro: { target: 5, digs: 10 },
  legend: { target: 6, digs: 10 },
  boost: { target: 3, digs: 9 },
  tough: { target: 7, digs: 10 },
};
// Win = stack D.target blocks. PERFECT (dead centre) is +25 and keeps the
// block full size; off-centre is +10 and shrinks to the overlap. 3 lives.
const SPEED = { boost: 170, rookie: 210, pro: 250, legend: 290, tough: 330 };
const DATA = {"piece": "🪣", "top": "🚩", "sand": "#e8c87a"};
const GROUND_Y = 640;
const BLOCK_H = 34;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const PERFECT_PTS = Math.round(25 * PWR);
  const GOOD_PTS = Math.round(10 * PWR);
  const diffKey = options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie');
  const slideSpeed = SPEED[diffKey] * (options.power === 'speed' ? 0.7 : 1);
  const S = {
    phase: 'intro', t: 0, tower: [{ x: 490, w: 300 }], piece: { x: 200, w: 260, dir: 1 },
    lives: 3, stacked: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function towerTopY() { return GROUND_Y - S.tower.length * BLOCK_H; }
  function newPiece() {
    const lastW = S.tower[S.tower.length - 1].w;
    S.piece = { x: 140 + Math.random() * 160, w: Math.min(lastW, 260), dir: 1 };
  }
  function drop() {
    if (S.phase !== 'play') return;
    const top = S.tower[S.tower.length - 1];
    const p = S.piece;
    const left = Math.max(p.x, top.x);
    const right = Math.min(p.x + p.w, top.x + top.w);
    const ov = right - left;
    if (ov <= 0) {
      S.lives--;
      say('Missed! The block falls in the sand!', '#fca5a5');
      audio.play('aww');
      if (S.lives <= 0) { endGame(); return; }
      newPiece();
      return;
    }
    const centred = Math.abs((p.x + p.w / 2) - (top.x + top.w / 2)) <= 10;
    if (centred) {
      S.points += PERFECT_PTS;
      say(`PERFECT! +${PERFECT_PTS}`, '#facc15');
      audio.play('badge'); fx.confetti(p.x + p.w / 2, towerTopY() - 20, 30);
      S.tower.push({ x: p.x, w: p.w });
    } else {
      S.points += GOOD_PTS;
      say(`Good! +${GOOD_PTS}`, '#a3e635');
      audio.play('point');
      S.tower.push({ x: left, w: ov });
    }
    S.stacked++; S.hits++;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (S.stacked >= D.target) { endGame(); return; }
    newPiece();
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.stacked >= D.target;
    say(win ? 'Sandcastle CHAMP!' : 'TOWER FELL!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.stacked >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.stacked} STACKED · GOAL ${D.target}`,
      stats: [`Stacked: <b>${S.stacked}</b>`, `Points: <b>${S.points}</b>`, `Lives left: <b>${S.lives}</b>`],
      match: { game: 'sandcastle', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'sandcastle') { S.labelKey = 'sandcastle'; input.setLabels('DROP!', 'DROP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    const p = S.piece;
    p.x += p.dir * slideSpeed * dt;
    if (p.x <= 120) { p.x = 120; p.dir = 1; }
    if (p.x + p.w >= 1160) { p.x = 1160 - p.w; p.dir = -1; }
    if (input.a.pressed || input.b.pressed) drop();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#831843'); bg.addColorStop(1, '#9d174d');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // sun + clouds
    ctx.fillStyle = 'rgba(253,230,138,.9)';
    ctx.beginPath(); ctx.arc(1120, 110, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.ellipse(220, 120, 70, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(700, 90, 80, 24, 0, 0, Math.PI * 2); ctx.fill();
    // beach
    ctx.fillStyle = DATA.sand; ctx.fillRect(x0, GROUND_Y, view.W, view.H - GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(x0, GROUND_Y, view.W, 8);
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏖️ Sandcastle 🏖️', 640, 44);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 330, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Stacked: ${S.stacked}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Lives: ${'❤️'.repeat(Math.max(0, S.lives))}`, 42, 66);
    // tower blocks
    S.tower.forEach((b, i) => {
      const y = GROUND_Y - (i + 1) * BLOCK_H;
      ctx.fillStyle = i % 2 === 0 ? '#e7c46a' : '#d9a441';
      rrect(ctx, b.x, y, b.w, BLOCK_H - 2, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, b.x, y, b.w, 10, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(120,72,20,.5)'; ctx.lineWidth = 2;
      rrect(ctx, b.x, y, b.w, BLOCK_H - 2, 8); ctx.stroke();
    });
    // flag on top when the tower is done
    if (S.stacked >= D.target || S.tower.length > 1) {
      const top = S.tower[S.tower.length - 1];
      ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(DATA.top, top.x + top.w / 2, GROUND_Y - S.tower.length * BLOCK_H - 22);
    }
    // sliding piece
    if (S.phase === 'play') {
      const p = S.piece;
      const y = towerTopY() - BLOCK_H - 8;
      ctx.fillStyle = '#f0d089';
      rrect(ctx, p.x, y, p.w, BLOCK_H - 2, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; rrect(ctx, p.x, y, p.w, 10, 8); ctx.fill();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3;
      rrect(ctx, p.x, y, p.w, BLOCK_H - 2, 8); ctx.stroke();
      ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(DATA.piece, p.x + p.w / 2, y + BLOCK_H / 2);
      // guide line: where the piece would land
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(p.x + p.w / 2, y + BLOCK_H); ctx.lineTo(p.x + p.w / 2, towerTopY()); ctx.stroke();
      ctx.setLineDash([]);
    }
    // tap anywhere to drop
    if (S.phase === 'play') hit(0, 0, 1280, 720, () => drop());
    fx.draw(ctx);
    if (S.phase === 'play' && S.stacked === 0 && S.t < 5) {
      ctx.font = '800 17px Nunito'; const text = 'Tap anywhere to drop the block right in the middle!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 92, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 109);
    }
    if (S.msg && S.msgT < 1.6 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 300, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 88, sub: `${S.stacked} blocks stacked`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'BUILD IT!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__sandcastle'] = {
    S, D, drop,
    perfectDrop: () => {
      const top = S.tower[S.tower.length - 1];
      S.piece.x = top.x + top.w / 2 - S.piece.w / 2;
      drop();
    },
  };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#831843'); bg.addColorStop(1, '#9d174d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#e7c46a';
  ctx.fillRect(490, 560, 300, 80); ctx.fillRect(520, 480, 240, 80); ctx.fillRect(550, 400, 180, 80);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🏖️', 640, 260);
  ctx.restore();
}

export default {
  id: 'sandcastle',
  title: 'Sandcastle',
  tagline: 'Build a sandcastle at the beach',
  desc: 'Build a sandcastle at the beach',
  music: 'menu',
  labels: { a: 'DROP!', b: 'DROP!' },
  options: [],
  howto: `<ul><li>A sand block slides back and forth. <b>Tap anywhere</b> (or press A) to drop it!</li><li>Drop it right in the middle for a <b>PERFECT</b> (+25) — it stays full size.</li><li>Drop it off-centre and it shrinks to the overlap (+10).</li><li>Miss the tower and you lose a life. Stack enough blocks to win!</li></ul>`,
  create,
  drawThumb,
};
