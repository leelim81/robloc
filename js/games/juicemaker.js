// REBUILD (2026-12-07): HOLD — squeeze real fruit in the juicer: HOLD the button to fill the juice meter, let go in the GREEN zone. Overfill and it spills!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'juicemaker';
const TITLE = 'Juice Maker';
const EMOJI = '🧃';
const C1 = '#500724';
const C2 = '#831843';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },   // Trevor: easy game, lots of time, few steps
  tough: { target: 400, time: 45, steps: 6 },   // others: hard game, little time, all steps
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const FRUITS = [
  { e: '🍎', name: 'Apple', c: '#ef4444' },
  { e: '🍊', name: 'Orange', c: '#f97316' },
  { e: '🍌', name: 'Banana', c: '#eab308' },
  { e: '🍇', name: 'Grapes', c: '#a855f7' },
  { e: '🍓', name: 'Strawberry', c: '#f43f5e' },
  { e: '🥭', name: 'Mango', c: '#fb923c' },
];
const FILL_RATE = 0.5;      // meter per second while holding
const GREEN_LO = 0.55, GREEN_HI = 0.9, PERF_LO = 0.68, PERF_HI = 0.82;

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time and a slower fill (easier to stop);
  // Power = 50% more points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const RATE = FILL_RATE * (options.power === 'speed' ? 0.8 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    fruit: 0, fill: 0, holding: false, wasDown: false, pauseT: 0,
    juices: 0, perfects: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = n => { S.points += n; S.hits++; if (S.points > S.bestPoints) S.bestPoints = S.points; };

  function nextFruit() {
    S.fruit = (Math.random() * FRUITS.length) | 0;
    S.fill = 0; S.pauseT = 0;
  }
  function judge() {
    const f = S.fill;
    if (f >= 0.97) { say('SPILL! Overfilled!', '#fca5a5'); audio.play('aww'); }
    else if (f >= PERF_LO && f <= PERF_HI) { addPts(pts(25)); S.perfects++; S.juices++; say('PERFECT JUICE! +25', '#facc15'); audio.play('badge'); fx.confetti(640, 330, 30); }
    else if (f >= GREEN_LO && f <= GREEN_HI) { addPts(pts(10)); S.juices++; say('Good juice! +10', '#a3e635'); audio.play('point'); }
    else { addPts(pts(5)); S.juices++; say('Only a little juice +5', '#fde68a'); audio.play('point'); }
    S.pauseT = 0.7;
  }
  function setHold(on) { S.holding = !!on; }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'Juice CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Juices squeezed: <b>${S.juices}</b>`, `Perfect: <b>${S.perfects}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('SQUEEZE!', 'SQUEEZE!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; nextFruit(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    if (S.pauseT > 0) { S.pauseT -= dt; if (S.pauseT <= 0) nextFruit(); S.wasDown = input.a.down || S.holding; return; }
    const down = input.a.down || S.holding;
    if (down) {
      S.fill += dt * RATE;
      if (S.fill >= 1) { S.fill = 1; judge(); }
    } else if (S.wasDown) judge();
    S.wasDown = down;
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧃 Juice Maker 🧃', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Juices: ${S.juices}   Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    const prog = clamp(S.points / D.target, 0, 1);
    ctx.fillText('Goal progress', 974, 40);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 340, 24, 600, 16, 8); ctx.fill();
    ctx.fillStyle = S.timeLeft < 10 ? '#ef4444' : '#4ade80';
    rrect(ctx, 340, 24, 600 * clamp(S.timeLeft / TIME, 0, 1), 16, 8); ctx.fill();
    const F = FRUITS[S.fruit];
    // juicer machine
    ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 380, 130, 520, 380, 24); ctx.fill();
    ctx.fillStyle = '#1e293b'; rrect(ctx, 470, 150, 340, 60, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "900 24px Nunito"; ctx.textAlign = 'center';
    ctx.fillText('JUICER', 640, 182);
    // the fruit, squashing as you hold
    const squash = 1 - clamp(S.fill, 0, 1) * 0.35;
    ctx.save(); ctx.translate(640, 300); ctx.scale(1 + (1 - squash) * 0.4, squash);
    ctx.font = '150px serif'; ctx.fillText(F.e, 0, 0); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.font = "900 26px Nunito";
    ctx.fillText(`Squeeze the ${F.name}!`, 640, 430);
    // juice glass filling with the fruit colour
    const gx = 560, gy = 470, gw = 160, gh = 110;
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, gx - 10, gy - 10, gw + 20, gh + 20, 14); ctx.fill();
    if (S.fill > 0.02) {
      ctx.fillStyle = F.c;
      const lh = gh * clamp(S.fill, 0, 1);
      rrect(ctx, gx, gy + gh - lh, gw, lh, 6); ctx.fill();
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; rrect(ctx, gx, gy, gw, gh, 8); ctx.stroke();
    ctx.font = '40px serif'; ctx.fillText('🥤', gx + gw / 2, gy + gh + 36);
    // big fill meter on the right
    const mx = 990, my = 150, mw = 130, mh = 380;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, mx - 10, my - 10, mw + 20, mh + 20, 16); ctx.fill();
    ctx.fillStyle = '#22c55e'; rrect(ctx, mx, my + mh * (1 - GREEN_HI), mw, mh * (GREEN_HI - GREEN_LO), 8); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, mx, my + mh * (1 - PERF_HI), mw, mh * (PERF_HI - PERF_LO), 8); ctx.fill();
    ctx.fillStyle = F.c;
    const fh = mh * clamp(S.fill, 0, 1);
    rrect(ctx, mx, my + mh - fh, mw, fh, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('PERFECT', mx + mw / 2, my + mh * (1 - (PERF_LO + PERF_HI) / 2) + 7);
    ctx.fillText('HOLD SQUEEZE!', mx + mw / 2, my + mh + 36);
    // big on-screen squeeze button (also works via the A button)
    ctx.fillStyle = (input.a.down || S.holding) ? '#f59e0b' : '#fbbf24';
    rrect(ctx, 140, 420, 200, 110, 24); ctx.fill();
    ctx.fillStyle = '#7c2d12'; ctx.font = "900 30px Nunito";
    ctx.fillText('SQUEEZE', 240, 478);
    if (S.phase === 'play') hit(140, 420, 200, 110, () => { S.holding = true; setTimeout(() => { S.holding = false; }, 120); });
    fx.draw(ctx);
    if (S.phase === 'play' && S.juices === 0) {
      ctx.font = '800 17px Nunito';
      const text = 'HOLD the SQUEEZE button — let go in the GREEN zone!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 640, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 655);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.juices} juices`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Juice Maker!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, FRUITS, setHold, nextFruit, GREEN_LO, GREEN_HI, PERF_LO, PERF_HI };
  audio.setCrowd(0.12);
  return { update, draw };
}

function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, C1); bg.addColorStop(1, C2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🍊', 420 + Math.sin(t * 2) * 10, 330);
  ctx.fillText('🧃', 640, 330);
  ctx.fillText('🍓', 860 - Math.sin(t * 2) * 10, 330);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 620);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Make fresh juice',
  desc: 'Make fresh juice',
  music: 'menu',
  labels: { a: 'SQUEEZE!', b: 'SQUEEZE!' },
  options: [],
  howto: `<ul><li>A fruit pops into the juicer — <b>HOLD the SQUEEZE button</b> (or the A button) to fill the juice meter.</li><li><b>Let go in the GREEN zone</b> for a good juice (+10) — right in the middle is <b>PERFECT (+25)</b>!</li><li>Hold too long and it <b>SPILLS</b> — no points! Watch the meter climb.</li><li>Squeeze as many fruits as you can before time runs out!</li></ul>`,
  create,
  drawThumb,
};
