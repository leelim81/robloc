// REBUILT 2026-12-07 (w2-craft): HOLD — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'candle';
const TITLE = 'Candle';
const EMOJI = '🕯️';
const C1 = '#134e4a';
const C2 = '#0f766e';
const SHAPE = 'candle';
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
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, fill: 0, holding: false, prevHold: false, btnHold: false, debugHold: false, roundActive: true, cool: 0, green: [0.55, 0.82], perfect: [0.64, 0.74], fillSpeed: 0.45 + ((D.target - 200) / 200) * 0.25,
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
      match: { game: 'candle', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function judgeRelease() {
    if (!S.roundActive || S.fill <= 0.03) return;
    S.roundActive = false; S.cool = 0.7;
    if (S.fill >= S.perfect[0] && S.fill <= S.perfect[1]) {
      addPts(pts(25), 640, 220);
      say('PERFECT!', '#fde68a');
      fx.confetti(640, 300, 30);
      audio.play('badge');
    } else if (S.fill >= S.green[0] && S.fill <= S.green[1]) {
      addPts(pts(10), 640, 220);
      say('GOOD!', '#a3e635');
      audio.play('point');
    } else if (S.fill < S.green[0]) {
      say('Too little! Hold longer', '#fca5a5');
      audio.play('aww');
    } else {
      say('Too much!', '#fca5a5');
      audio.play('aww');
    }
  }
  function press() { S.debugHold = true; }
  function release() { S.debugHold = false; if (S.prevHold) judgeRelease(); S.prevHold = false; }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'candle') { S.labelKey = 'candle'; input.setLabels('HOLD!', 'HOLD!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    const holding = input.a.down || S.btnHold || S.debugHold;
    if (holding && !S.prevHold && !S.roundActive && S.cool <= 0) { S.roundActive = true; S.fill = 0; }
    if (holding && S.roundActive) {
      S.fill += S.fillSpeed * dt;
      if (S.fill >= 1) {
        S.fill = 1; S.roundActive = false; S.cool = 0.7;
        say('SPILL! It overflowed!', '#fca5a5');
        audio.play('aww');
      }
    }
    if (!holding && S.prevHold) judgeRelease();
    S.prevHold = holding;
    if (!S.roundActive) {
      S.cool -= dt;
      if (S.cool <= 0) { S.roundActive = true; S.fill = 0; }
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
    ctx.fillText(S.roundActive ? (S.fill > 0 ? 'Filling...' : 'Hold to fill!') : 'Next one...', 974, 40);
    ctx.fillText('Green = just right!', 974, 66);


    // the thing you are making (grows with the fill)
    const grow = 0.35 + S.fill * 0.65;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (SHAPE === 'pot') {
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.ellipse(640, 470, 150 * grow, 110 * grow, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(640, 470 - 110 * grow + 20, 95 * grow, 34 * grow, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.ellipse(640, 470 - 110 * grow + 20, 70 * grow, 22 * grow, 0, 0, Math.PI * 2); ctx.fill();
      ctx.font = '90px sans-serif'; ctx.fillText('🌀', 640, 300);
      ctx.font = '800 22px Nunito'; ctx.fillStyle = '#fff';
      ctx.fillText('The clay spins on the wheel — hold to shape it!', 640, 580);
    } else {
      ctx.fillStyle = '#fef3c7';
      rrect(ctx, 590, 470 - 260 * grow, 100, 260 * grow, 20); ctx.fill();
      const fl = 26 + S.fill * 40 + Math.sin(S.t * 9) * 5;
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.ellipse(640, 470 - 260 * grow - fl / 2 - 8, 20, fl / 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.ellipse(640, 470 - 260 * grow - fl / 2 - 4, 10, fl / 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.font = '800 22px Nunito'; ctx.fillStyle = '#fff';
      ctx.fillText('Hold the match to melt the wax — let go in the green!', 640, 580);
    }
    // fill meter (right side) with green + perfect zones
    const mx = 1060, my = 160, mh = 380, mw = 70;
    ctx.fillStyle = 'rgba(15,23,42,.6)'; rrect(ctx, mx - 8, my - 8, mw + 16, mh + 16, 14); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, mx, my, mw, mh, 10); ctx.fill();
    const gy = my + mh * (1 - S.green[1]), gh = mh * (S.green[1] - S.green[0]);
    ctx.fillStyle = '#4ade80'; rrect(ctx, mx, gy, mw, gh, 8); ctx.fill();
    const py = my + mh * (1 - S.perfect[1]), ph = mh * (S.perfect[1] - S.perfect[0]);
    ctx.fillStyle = '#facc15'; rrect(ctx, mx, py, mw, ph, 8); ctx.fill();
    const fy = my + mh * (1 - clamp(S.fill, 0, 1));
    ctx.fillStyle = '#38bdf8'; rrect(ctx, mx, fy, mw, mh - (fy - my), 8); ctx.fill();
    ctx.font = '900 18px Nunito'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText('FILL', mx + mw / 2, my - 24);
    // big HOLD button (tap to start, tap again to let go)
    const hb = S.btnHold || S.debugHold || input.a.down;
    ctx.fillStyle = hb ? '#16a34a' : '#22c55e'; rrect(ctx, 490, 610, 300, 80, 20); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, 490, 610, 300, 36, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(hb ? 'FILLING...' : 'HOLD!', 640, 652);
    if (S.phase === 'play') hit(490, 610, 300, 80, () => { S.btnHold = !S.btnHold; if (!S.btnHold) judgeRelease(); });

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__candle'] = { S, D, press, release };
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
  ctx.fillStyle = '#4ade80'; rrect(ctx, 1060, 260, 70, 200, 10); ctx.fill();
  ctx.fillStyle = '#facc15'; rrect(ctx, 1060, 300, 70, 60, 8); ctx.fill();
  ctx.fillStyle = '#38bdf8'; rrect(ctx, 1060, 330, 70, 130, 8); ctx.fill();
  ctx.fillStyle = '#22c55e'; rrect(ctx, 490, 610, 300, 80, 20); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('HOLD!', 640, 652);
  ctx.font = '200px sans-serif'; ctx.fillText(EMOJI, 640, 360);
  ctx.font = "64px 'Lilita One'"; ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Light a candle',
  desc: 'Light a candle',
  music: 'menu',
  labels: { a: 'HOLD!', b: 'HOLD!' },
  options: [],
  howto: `<ul><li><b>Hold the big green HOLD button</b> (or hold A / Space) to fill the meter.</li><li><b>Let go inside the green zone</b> — gold middle is PERFECT (+25), green is GOOD (+10).</li><li>Fill it all the way and it SPILLS — no points!</li><li>Reach the goal score before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
