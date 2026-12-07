// REBUILD (2026-12-07): AIM — popcorn is popping! Tap the fresh 🍿 fast for bonus points — but never tap a burnt 🔥 kernel!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'popcorn';
const TITLE = 'Popcorn';
const EMOJI = '🍿';
const C1 = '#0c4a6e';
const C2 = '#0369a1';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },   // Trevor: easy game, lots of time, few steps
  tough: { target: 400, time: 45, steps: 6 },   // others: hard game, little time, all steps
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time, kernels stay up longer; Power = 50% more points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const LIFE = (options.power === 'speed' ? 1.5 : 1.15);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    targets: [], spawnT: 0, popped: 0, quicks: 0, burnt: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = n => { S.points = Math.max(0, S.points + n); S.hits++; if (S.points > S.bestPoints) S.bestPoints = S.points; };

  function spawn() {
    const bad = Math.random() < 0.25;
    S.targets.push({
      x: 180 + Math.random() * 920, y: 170 + Math.random() * 380,
      bad, age: 0, life: LIFE, born: S.t,
    });
  }
  function tapTarget(tg) {
    if (S.phase !== 'play') return;
    const i = S.targets.indexOf(tg);
    if (i < 0) return;
    S.targets.splice(i, 1);
    if (tg.bad) {
      S.burnt++; addPts(-10);
      say('BURNT! -10', '#fca5a5'); audio.play('aww');
    } else if (tg.age < 0.45) {
      S.popped++; S.quicks++; addPts(pts(15));
      say('QUICK POP! +15', '#facc15'); audio.play('badge'); fx.confetti(tg.x, tg.y, 20);
    } else {
      S.popped++; addPts(pts(10));
      say('POP! +10', '#a3e635'); audio.play('point'); fx.confetti(tg.x, tg.y, 12);
    }
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'Popcorn CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Popped: <b>${S.popped}</b>`, `Quick pops: <b>${S.quicks}</b>`, `Burnt tapped: <b>${S.burnt}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('POP!', 'POP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    S.spawnT -= dt;
    if (S.spawnT <= 0) { spawn(); S.spawnT = 0.72; }
    for (let i = S.targets.length - 1; i >= 0; i--) {
      const tg = S.targets[i];
      tg.age += dt;
      if (tg.age > tg.life) S.targets.splice(i, 1);
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍿 Popcorn 🍿', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Popped: ${S.popped}   Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    const prog = clamp(S.points / D.target, 0, 1);
    ctx.fillText(`Quick ${S.quicks} · Burnt ${S.burnt}`, 974, 40);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 340, 24, 600, 16, 8); ctx.fill();
    ctx.fillStyle = S.timeLeft < 10 ? '#ef4444' : '#4ade80';
    rrect(ctx, 340, 24, 600 * clamp(S.timeLeft / TIME, 0, 1), 16, 8); ctx.fill();
    // popcorn machine at the bottom
    ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 480, 600, 320, 90, 16); ctx.fill();
    ctx.font = '60px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍿', 640, 645);
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito';
    ctx.fillText('POPCORN MACHINE', 640, 690);
    // targets
    S.targets.forEach((tg, i) => {
      const grow = clamp(tg.age / 0.15, 0, 1);
      const fade = tg.age > tg.life - 0.25 ? (tg.life - tg.age) / 0.25 : 1;
      ctx.save(); ctx.globalAlpha = clamp(fade, 0, 1);
      ctx.font = `${Math.round(64 * grow)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tg.bad ? '🔥' : '🍿', tg.x, tg.y);
      ctx.restore();
      if (tg.age < 0.45 && !tg.bad) {
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(tg.x, tg.y, 52 + Math.sin(S.t * 10) * 4, 0, Math.PI * 2); ctx.stroke();
      }
      if (S.phase === 'play') hit(tg.x - 55, tg.y - 55, 110, 110, () => tapTarget(tg));
    });
    fx.draw(ctx);
    if (S.phase === 'play' && S.popped === 0) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the fresh 🍿 fast for +15 — never tap the burnt 🔥!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 100, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 115);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.popped} popped`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Popcorn!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, spawn, tapTarget };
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
  ctx.fillText('🍿', 420 + Math.sin(t * 2) * 10, 330);
  ctx.fillText('🍿', 640, 300);
  ctx.fillText('🔥', 860 - Math.sin(t * 2) * 10, 330);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 620);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Pop popcorn for movie night',
  desc: 'Pop popcorn for movie night',
  music: 'menu',
  labels: { a: 'POP!', b: 'POP!' },
  options: [],
  howto: `<ul><li>Kernels pop up all over the screen — <b>tap the fresh 🍿</b> to pop it!</li><li>Tap it <b>FAST</b> (while it has a gold ring) for <b>+15</b>, slower is +10.</li><li><b>Never tap a burnt 🔥 kernel</b> — that costs 10 points!</li><li>Pop as many as you can before time runs out!</li></ul>`,
  create,
  drawThumb,
};
