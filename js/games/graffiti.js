// REBUILT 2026-12-07 (w2-craft): AIM — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'graffiti';
const TITLE = 'Graffiti';
const EMOJI = '🖌️';
const C1 = '#831843';
const C2 = '#9d174d';
const GOOD = '🧱';
const BAD = '🪟';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const TIME = (D.time || 150) * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = (n) => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, targets: [], spawnT: 0, spawnInt: 0.75 - ((D.target - 200) / 200) * 0.3, popped: 0, hitGood: 0,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    S.points += n; S.hits++;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${n}`, x, y, { color: '#fde68a', size: 30 });
  };
  const losePts = (n) => { S.points = Math.max(0, S.points - n); };
  function endGame(won) {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = won !== undefined ? won : (S.points >= D.target);
    S.won = win;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = !!S.won;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Hits: <b>${S.hits}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: 'graffiti', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function spawnTarget() {
    const good = Math.random() < 0.7;
    S.targets.push({
      x: 120 + Math.random() * 1040, y: 150 + Math.random() * 420,
      good, age: 0, life: 1.25, r: 58,
    });
    S.popped++;
  }
  function shootTarget(i) {
    const tg = S.targets[i];
    if (!tg) return false;
    S.targets.splice(i, 1);
    if (tg.good) {
      const quick = tg.age < 0.4;
      addPts(pts(quick ? 15 : 10), tg.x, tg.y - 30);
      S.hitGood++;
      say(quick ? 'QUICK! +15' : 'HIT! +10', '#a3e635');
      audio.play('point');
      fx.confetti(tg.x, tg.y, 12);
    } else {
      losePts(10);
      say('Ouch! That one was bad! -10', '#fca5a5');
      audio.play('aww');
    }
    return true;
  }
  function shootGood() {
    for (let i = 0; i < S.targets.length; i++) if (S.targets[i].good) { shootTarget(i); return true; }
    return false;
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'graffiti') { S.labelKey = 'graffiti'; input.setLabels('TAP!', 'TAP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    S.spawnT += dt;
    if (S.spawnT >= S.spawnInt && S.targets.length < 4) { S.spawnT = 0; spawnTarget(); }
    for (let i = S.targets.length - 1; i >= 0; i--) {
      S.targets[i].age += dt;
      if (S.targets[i].age > S.targets[i].life) S.targets.splice(i, 1);
    }

  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE}`, 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);

    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Good hits: ${S.hitGood}`, 974, 40);
    ctx.fillText('Tap the good ones fast!', 974, 66);


    for (let i = 0; i < S.targets.length; i++) {
      const tg = S.targets[i];
      const left = 1 - tg.age / tg.life;
      const pop = tg.age < 0.12 ? tg.age / 0.12 : 1;
      const r = tg.r * pop;
      ctx.fillStyle = tg.good ? 'rgba(255,255,255,.95)' : 'rgba(220,38,38,.9)';
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = tg.good ? '#16a34a' : '#7f1d1d'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(250,204,21,${0.9})`; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();
      ctx.font = `${Math.round(56 * pop)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tg.good ? GOOD : BAD, tg.x, tg.y + 2);
      if (S.phase === 'play') hit(tg.x - r, tg.y - r, r * 2, r * 2, () => shootTarget(i));
    }
    if (S.phase === 'play' && S.targets.length === 0) {
      ctx.font = '800 22px Nunito'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.fillText('Get ready...', 640, 360);
    }

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__graffiti'] = { S, D, shootGood };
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
  const spots = [[420, 300], [640, 240], [860, 320], [640, 420]];
  for (let i = 0; i < spots.length; i++) {
    ctx.fillStyle = i === 3 ? 'rgba(220,38,38,.9)' : 'rgba(255,255,255,.95)';
    ctx.beginPath(); ctx.arc(spots[i][0], spots[i][1], 58, 0, Math.PI * 2); ctx.fill();
    ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(i === 3 ? BAD : GOOD, spots[i][0], spots[i][1] + 2);
  }
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Spray graffiti art',
  desc: 'Spray graffiti art',
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li><b>Targets pop up</b> — tap the good ones fast!</li><li>Tap a good one for +10 (or +15 if you are super quick). Tap a bad one and you lose 10 points!</li><li>Targets vanish after a moment, so be quick.</li><li>Reach the goal score before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
