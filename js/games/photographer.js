// TEMPLATE: COLLECT — move and collect falling items. Items drift down;
// move the catcher with joystick/arrows/tap, or tap COLLECT to grab the
// nearest one. N items per match. Parameterized:
//   photographer Photographer 📸 🦋 #422006 #713f12 10
//   6 7 8 5 9 Take photos and make a picture book <ul><li>Move with arrows / joystick, or tap to move.</li><li>Walk into the 🦋 to snap it, or tap COLLECT! when you are close.</li><li>10 items per match. Collect enough to reach the goal and win.</li></ul>
// Based on js/games/ant.js (proven).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 6, items: 10 },
  pro: { target: 7, items: 10 },
  legend: { target: 8, items: 10 },
  boost: { target: 5, items: 10 },
  tough: { target: 9, items: 10 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const SPEED = options.power === 'speed' ? 1.6 : 1;
  const S = { phase: 'intro', t: 0, swayT: 0, collected: 0, points: 0, cx: 640, cy: 560, spawned: 0, spawnT: 0, msg: null, msgT: 0, reported: false };
  let hits = [];
  let items = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function spawn() {
    items.push({ x: 160 + Math.random() * 960, y: 110, vy: 90 + Math.random() * 60, drift: (Math.random() - 0.5) * 60, got: false });
    S.spawned++;
  }
  function collect() {
    if (S.phase !== 'aim') return;
    let best = null, bestD = 1e9;
    for (const it of items) {
      if (it.got) continue;
      const d = Math.hypot(S.cx - it.x, S.cy - it.y);
      if (d < bestD) { bestD = d; best = it; }
    }
    if (best && bestD < 110) {
      best.got = true;
      S.collected++; S.points += 10;
      say('GOT IT! +10', '#a3e635'); audio.play('point'); fx.confetti(best.x, best.y, 30);
    } else {
      say('Too far! Move closer!', '#fca5a5'); audio.play('tick');
    }
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.collected >= D.target;
    say(win ? 'Photographer CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.collected >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.collected} COLLECTED · GOAL ${D.target}`,
      stats: [`Collected: <b>${S.collected}</b>`, `Points: <b>${S.points}</b>`, `Items: <b>${D.items}</b>`],
      match: { game: 'photographer', difficulty: options.difficulty, won: win, collected: S.collected, points: S.points },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt; S.swayT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'photographer') { S.labelKey = 'photographer'; input.setLabels('COLLECT!', 'COLLECT!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'aim'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'aim') {
      if (input.mx) S.cx = clamp(S.cx + input.mx * 420 * SPEED * dt, 120, 1160);
      if (input.my) S.cy = clamp(S.cy + input.my * 300 * SPEED * dt, 150, 650);
      if (input.a.pressed || input.b.pressed) collect();
      S.spawnT += dt;
      if (S.spawnT > 0.9 && S.spawned < D.items) { S.spawnT = 0; spawn(); }
      for (const it of items) {
        it.y += it.vy * dt;
        it.x += Math.sin(S.swayT * 1.2 + it.y * 0.01) * it.drift * dt;
        if (!it.got && Math.hypot(S.cx - it.x, S.cy - it.y) < 46) {
          it.got = true;
          S.collected++; S.points += 10;
          say('GOT IT! +10', '#a3e635'); audio.play('point'); fx.confetti(it.x, it.y, 30);
        }
      }
      items = items.filter(it => !it.got && it.y < 720);
      if (S.spawned >= D.items && items.length === 0) endGame();
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#422006'); bg.addColorStop(1, '#713f12');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('📸 Photographer 📸', 640, 70);
    for (const it of items) {
      ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🦋', it.x, it.y);
    }
    ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('📸', S.cx, S.cy);
    const ready = S.phase === 'aim';
    ctx.fillStyle = ready ? '#16a34a' : '#475569'; rrect(ctx, 990, 260, 240, 120, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 990, 260, 240, 60, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('COLLECT!', 1110, 322);
    hit(990, 260, 240, 120, () => collect());
    hit(140, 100, 1000, 560, t => { S.cx = clamp(t.x, 120, 1160); S.cy = clamp(t.y, 150, 650); });
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 40, 60, 260, 150, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito';
    ctx.fillText(`Collected: ${S.collected}  (goal ${D.target})`, 62, 92);
    ctx.fillText(`Points: ${S.points}`, 62, 122);
    ctx.fillText(`Left: ${D.items - S.spawned + items.length}`, 62, 152);
    fx.draw(ctx);
    if (S.phase === 'aim' && S.collected === 0 && S.t < 5) {
      ctx.font = '800 17px Nunito'; const text = input.touchMode ? 'Tap to move · tap COLLECT!' : 'Use arrows to move · SPACE to collect';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 100, sub: `${S.collected} collected`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'COLLECT!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__photographer = { S, collect };
  audio.setCrowd(0.12);
  return { update, draw };
}
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#422006'); bg.addColorStop(1, '#713f12');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('📸', 640, 360);
  ctx.font = '120px serif';
  ctx.fillText('🦋', 640 + Math.sin(t) * 150, 200);
  ctx.restore();
}
export default {
  id: 'photographer',
  title: 'Photographer',
  tagline: 'Take photos and make a picture book',
  desc: 'Take photos and make a picture book',
  music: 'menu',
  labels: { a: 'COLLECT!', b: 'COLLECT!' },
  options: [],
  howto: `<ul><li>Move with arrows / joystick, or tap to move.</li><li>Walk into the 🦋 to snap it, or tap COLLECT! when you are close.</li><li>10 items per match. Collect enough to reach the goal and win.</li></ul>`,
  create,
  drawThumb,
};
