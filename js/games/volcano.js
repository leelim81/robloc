// MECHANIC: AIM — Volcano: tap the good things flying out of the volcano, dodge the bad ones.
//   volcano Volcano 🌋 🌋 🪨 #134e4a #0f766e 10
// Rebuilt 2026-12-07 (w5-dig): was DIG template; now a real eruption-tapping game.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 4, digs: 10 },
  pro: { target: 5, digs: 10 },
  legend: { target: 6, digs: 10 },
  boost: { target: 3, digs: 9 },
  tough: { target: 7, digs: 10 },
};
// Win = score D.target x 10 points before the eruption ends. Each good tap
// is worth 10 points (15 if tapped fast), so D.target counts good taps.
// Bad taps cost 10 points.
const TIME = { boost: 45, rookie: 40, pro: 35, legend: 30, tough: 25 };
const LIFE = { boost: 1.5, rookie: 1.3, pro: 1.15, legend: 1.0, tough: 0.85 };
const SPAWN = { boost: 0.9, rookie: 0.8, pro: 0.75, legend: 0.7, tough: 0.65 };
const DATA = {"good": [{"e": "🔥", "name": "Fireball"}, {"e": "🌋", "name": "Lava Blob"}, {"e": "💥", "name": "Eruption"}], "bad": [{"e": "🪨", "name": "Rock"}, {"e": "💨", "name": "Smoke"}, {"e": "🥾", "name": "Boot"}]};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const GOOD_PTS = Math.round(10 * PWR);
  const QUICK_PTS = Math.round(15 * PWR);
  const GOAL = D.target * 10;
  const diffKey = options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie');
  const totalTime = TIME[diffKey] * (options.power === 'speed' ? 1.5 : 1);
  const life = LIFE[diffKey] * (options.power === 'speed' ? 1.5 : 1);
  const S = {
    phase: 'intro', t: 0, targets: [], spawnT: 0, timeLeft: totalTime,
    points: 0, hits: 0, bestPoints: 0, good: 0, bad: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function spawn() {
    const good = Math.random() < 0.7;
    const pool = good ? DATA.good : DATA.bad;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    S.targets.push({
      x: 120 + Math.random() * 1040, y: 170 + Math.random() * 450,
      e: pick.e, name: pick.name, kind: good ? 'good' : 'bad',
      born: S.t, life: life * (0.9 + Math.random() * 0.2),
    });
  }
  function tapTarget(tg) {
    if (S.phase !== 'play') return;
    const i = S.targets.indexOf(tg);
    if (i < 0) return;
    S.targets.splice(i, 1);
    if (tg.kind === 'good') {
      const quick = S.t - tg.born < 0.4;
      const pts = quick ? QUICK_PTS : GOOD_PTS;
      S.points += pts; S.good++; S.hits++;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(quick ? `QUICK! +${pts}` : `+${pts}`, '#facc15');
      audio.play('badge'); fx.confetti(tg.x, tg.y, 26);
      fx.text(`+${pts}`, tg.x, tg.y - 50, { color: '#facc15', size: 30 });
    } else {
      S.points = Math.max(0, S.points - 10); S.bad++;
      say(`Ouch! ${tg.name} -10`, '#fca5a5');
      audio.play('aww');
    }
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'Volcano CHAMP!' : 'ERUPTION OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Good taps: <b>${S.good}</b>`, `Bad taps: <b>${S.bad}</b>`],
      match: { game: 'volcano', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'volcano') { S.labelKey = 'volcano'; input.setLabels('TAP!', 'TAP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    S.spawnT += dt;
    if (S.spawnT >= SPAWN[diffKey]) { S.spawnT = 0; spawn(); if (Math.random() < 0.3) spawn(); }
    for (let i = S.targets.length - 1; i >= 0; i--) {
      if (S.t - S.targets[i].born > S.targets[i].life) S.targets.splice(i, 1);
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // volcano at the bottom
    ctx.font = '300px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌋', 640, 640);
    // lava glow pulsing
    const glow = 0.25 + Math.sin(S.t * 3) * 0.1;
    ctx.fillStyle = `rgba(239,68,68,${glow})`;
    ctx.beginPath(); ctx.ellipse(640, 690, 420, 40, 0, 0, Math.PI * 2); ctx.fill();
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌋 Volcano 🌋', 640, 44);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 330, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Good: ${S.good}   Bad: ${S.bad}   Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    // targets
    for (const tg of S.targets) {
      const age = S.t - tg.born;
      const frac = clamp(1 - age / tg.life, 0, 1);
      const pop = age < 0.15 ? 0.6 + age / 0.15 * 0.4 : 1;
      const r = 42 * pop;
      ctx.fillStyle = tg.kind === 'good' ? 'rgba(255,255,255,.95)' : 'rgba(100,116,139,.95)';
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = tg.kind === 'good' ? '#f59e0b' : '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2); ctx.stroke();
      // shrinking life ring
      ctx.strokeStyle = 'rgba(239,68,68,.8)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
      ctx.font = `${Math.round(48 * pop)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tg.e, tg.x, tg.y + 2);
      if (S.phase === 'play') hit(tg.x - r, tg.y - r, r * 2, r * 2, () => tapTarget(tg));
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.good + S.bad === 0 && S.t < 5) {
      ctx.font = '800 17px Nunito'; const text = 'Tap the fireballs fast — never tap rocks or smoke!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 92, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 109);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'ERUPT!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__volcano'] = {
    S, D, goal: GOAL,
    targets: () => S.targets,
    tapGood: () => { const g = S.targets.find(t => t.kind === 'good'); if (g) tapTarget(g); },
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
  bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '260px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🌋', 640, 480);
  ctx.font = '110px serif';
  ctx.fillText('🔥', 380 + Math.sin(t * 2) * 20, 220);
  ctx.fillText('🔥', 900 - Math.sin(t * 2) * 20, 260);
  ctx.restore();
}

export default {
  id: 'volcano',
  title: 'Volcano',
  tagline: 'Be a volcano and erupt',
  desc: 'Be a volcano and erupt',
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Lava blobs pop up around the volcano — <b>tap them fast!</b></li><li>Tap a fireball fast for +15, a little slower for +10.</li><li>Do <b>NOT</b> tap rocks or smoke — they cost you 10 points!</li><li>Score enough before the volcano stops erupting!</li></ul>`,
  create,
  drawThumb,
};
