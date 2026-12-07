// REBUILD (2026-12-07): TIMING — Snap the chocolate at the right moment: a marker sweeps the bar — tap STOP when it is in the GREEN zone. Perfect timing, perfect chocolate!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'chocolate';
const TITLE = 'Chocolate';
const EMOJI = '🍫';
const C1 = '#831843';
const C2 = '#9d174d';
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
  // Superpowers: Speed = 50% more time and a slower marker; Power = 50% more points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const SPEED = (options.boost ? 1.0 : options.tough ? 1.7 : (options.difficulty === 'pro' ? 1.35 : options.difficulty === 'legend' ? 1.5 : 1.2)) * (options.power === 'speed' ? 0.75 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    marker: 0, mdir: 1, greenLo: 0.38, greenHi: 0.62, round: 0,
    perfects: 0, goods: 0, misses: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = n => { S.points += n; S.hits++; if (S.points > S.bestPoints) S.bestPoints = S.points; };

  function newRound() {
    S.round++;
    S.greenLo = 0.25 + Math.random() * 0.35; S.greenHi = S.greenLo + 0.24;
    S.marker = 0; S.mdir = 1;
  }
  function stop() {
    if (S.phase !== 'play') return;
    const mid = (S.greenLo + S.greenHi) / 2;
    if (Math.abs(S.marker - mid) <= 0.05) {
      addPts(pts(25)); S.perfects++;
      say('PERFECT! +25', '#facc15'); audio.play('badge'); fx.confetti(640, 330, 30);
    } else if (S.marker >= S.greenLo && S.marker <= S.greenHi) {
      addPts(pts(10)); S.goods++;
      say('GOOD! +10', '#a3e635'); audio.play('point');
    } else {
      S.misses++;
      say('MISS! Too hot or too cold!', '#fca5a5'); audio.play('aww');
    }
    newRound();
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Perfect: <b>${S.perfects}</b>`, `Good: <b>${S.goods}</b>`, `Missed: <b>${S.misses}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('STOP!', 'STOP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    S.marker += S.mdir * dt * SPEED;
    if (S.marker >= 1) { S.marker = 1; S.mdir = -1; }
    if (S.marker <= 0) { S.marker = 0; S.mdir = 1; }
    if (input.a.pressed || input.b.pressed) stop();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE} ${EMOJI}`, 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Round: ${S.round}   Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    const prog = clamp(S.points / D.target, 0, 1);
    ctx.fillText(`Perfect ${S.perfects} · Good ${S.goods} · Miss ${S.misses}`, 974, 40);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 340, 24, 600, 16, 8); ctx.fill();
    ctx.fillStyle = S.timeLeft < 10 ? '#ef4444' : '#4ade80';
    rrect(ctx, 340, 24, 600 * clamp(S.timeLeft / TIME, 0, 1), 16, 8); ctx.fill();
    drawProp(ctx);
    // ---- the timing bar ----
    const bx = 240, bw = 800, by = 470;
    ctx.fillStyle = 'rgba(0,0,0,.4)'; rrect(ctx, bx - 16, by - 16, bw + 32, 78, 18); ctx.fill();
    // heat gradient: cold blue -> hot red
    const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, '#38bdf8'); grad.addColorStop(0.5, '#facc15'); grad.addColorStop(1, '#ef4444');
    ctx.fillStyle = grad; rrect(ctx, bx, by, bw, 46, 10); ctx.fill();
    // green zone
    ctx.fillStyle = '#22c55e'; rrect(ctx, bx + bw * S.greenLo, by - 8, bw * (S.greenHi - S.greenLo), 62, 8); ctx.fill();
    ctx.fillStyle = '#facc15';
    const mid = (S.greenLo + S.greenHi) / 2;
    rrect(ctx, bx + bw * mid - 5, by - 12, 10, 70, 5); ctx.fill();
    // marker
    const mx = bx + bw * S.marker;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx, by + 23, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(mx, by + 23, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌡️', mx, by + 24);
    ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito';
    ctx.fillText('COLD', bx + 30, by + 80);
    ctx.fillText('PERFECT ZONE', bx + bw * mid, by + 80);
    ctx.fillText('HOT', bx + bw - 30, by + 80);
    if (S.phase === 'play') hit(bx - 30, by - 40, bw + 60, 160, () => stop());
    // big STOP button
    ctx.fillStyle = '#ef4444'; rrect(ctx, 520, 590, 240, 80, 24); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "44px 'Lilita One'"; ctx.textAlign = 'center';
    ctx.fillText('STOP!', 640, 632);
    if (S.phase === 'play') hit(520, 590, 240, 80, () => stop());
    fx.draw(ctx);
    if (S.phase === 'play' && S.round <= 1) {
      ctx.font = '800 17px Nunito';
      const text = 'Snap the chocolate at the right moment — tap STOP in the GREEN zone!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 100, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 115);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.perfects} perfect`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  function drawProp(ctx) {
    if ('pot' === 'oven') {
      // oven with a cake inside, heating up with the marker
      ctx.fillStyle = '#334155'; rrect(ctx, 440, 140, 400, 240, 20); ctx.fill();
      ctx.fillStyle = '#0f172a'; rrect(ctx, 470, 170, 340, 170, 12); ctx.fill();
      const heat = 0.3 + S.marker * 0.7;
      ctx.fillStyle = `rgba(239,68,68,${heat})`;
      ctx.beginPath(); ctx.arc(640, 250, 60 + Math.sin(S.t * 6) * 4, 0, Math.PI * 2); ctx.fill();
      ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🧁', 640, 255);
      ctx.fillStyle = '#fff'; ctx.font = "900 24px Nunito";
      ctx.fillText('THE OVEN IS HEATING UP...', 640, 410);
    } else {
      // chocolate pot, melting with the marker
      ctx.fillStyle = '#78350f'; rrect(ctx, 480, 180, 320, 180, 20); ctx.fill();
      ctx.fillStyle = '#3f1d0b'; rrect(ctx, 500, 200, 280, 140, 12); ctx.fill();
      const melt = 0.4 + S.marker * 0.6;
      ctx.fillStyle = `rgba(120,53,15,${melt})`;
      ctx.beginPath(); ctx.arc(640, 270, 70, 0, Math.PI * 2); ctx.fill();
      ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🍫', 640, 270);
      ctx.fillStyle = '#fff'; ctx.font = "900 24px Nunito";
      ctx.fillText('THE CHOCOLATE IS MELTING...', 640, 410);
    }
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, stop, newRound };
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
  ctx.fillText('🍫', 420 + Math.sin(t * 2) * 10, 330);
  ctx.fillText('🌡️', 640, 330);
  ctx.fillText('🍫', 860 - Math.sin(t * 2) * 10, 330);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 620);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Make chocolate bars',
  desc: 'Make chocolate bars',
  music: 'menu',
  labels: { a: 'STOP!', b: 'STOP!' },
  options: [],
  howto: `<ul><li>The marker sweeps back and forth — <b>Snap the chocolate at the right moment</b>.</li><li><b>Tap STOP</b> (or the bar, or the A button) when the marker is in the <b>GREEN zone</b>.</li><li>Right in the middle is <b>PERFECT (+25)</b>, anywhere green is <b>GOOD (+10)</b>, outside is a miss.</li><li>Each round the green zone moves! Reach the goal before time runs out.</li></ul>`,
  create,
  drawThumb,
};
