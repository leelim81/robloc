// REBUILT 2026-12-07 (w2-craft): TIMING — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'lantern';
const TITLE = 'Lantern';
const EMOJI = '🏮';
const C1 = '#831843';
const C2 = '#9d174d';
const MARK = '🔥';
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
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, pos: 0, dir: 1, speed: 0.85 + ((D.target - 200) / 200) * 0.5, center: 0.5, canStop: true, cool: 0, perfects: 0, goods: 0, rounds: 0,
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
      match: { game: 'lantern', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function newRound() {
    S.center = 0.25 + Math.random() * 0.5;
    S.pos = 0; S.dir = 1;
    S.canStop = true;
  }
  function stop() {
    if (S.phase !== 'play' || !S.canStop) return false;
    S.canStop = false; S.cool = 0.7; S.rounds++;
    const d = Math.abs(S.pos - S.center);
    if (d <= 0.035) {
      addPts(pts(25), 640, 300);
      S.perfects++;
      say('PERFECT! +25', '#fde68a');
      fx.confetti(640, 320, 30);
      audio.play('badge');
    } else if (d <= 0.09) {
      addPts(pts(10), 640, 300);
      S.goods++;
      say('GOOD! +10', '#a3e635');
      audio.play('point');
    } else {
      say('MISS!', '#fca5a5');
      audio.play('aww');
    }
    return true;
  }
  newRound();

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'lantern') { S.labelKey = 'lantern'; input.setLabels('STOP!', 'STOP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    if (S.canStop) {
      S.pos += S.dir * S.speed * dt;
      if (S.pos >= 1) { S.pos = 1; S.dir = -1; }
      if (S.pos <= 0) { S.pos = 0; S.dir = 1; }
    } else {
      S.cool -= dt;
      if (S.cool <= 0) newRound();
    }
    if (input.a.pressed || input.b.pressed) stop();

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
    ctx.fillText(`Perfect: ${S.perfects} · Good: ${S.goods}`, 974, 40);
    ctx.fillText(`Rounds: ${S.rounds}`, 974, 66);


    // the sweeping bar
    const bx = 190, bw = 900, by = 380, bh = 70;
    ctx.fillStyle = 'rgba(15,23,42,.6)'; rrect(ctx, bx - 10, by - 10, bw + 20, bh + 20, 18); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, bx, by, bw, bh, 12); ctx.fill();
    const gz = 0.09 * bw, pz = 0.035 * bw;
    const cx = bx + S.center * bw;
    ctx.fillStyle = '#4ade80'; rrect(ctx, cx - gz, by, gz * 2, bh, 10); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, cx - pz, by, pz * 2, bh, 10); ctx.fill();
    const mx = bx + S.pos * bw;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(mx, by + bh / 2, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(mx, by + bh / 2, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '44px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(MARK, mx, by + bh / 2 + 2);
    if (S.phase === 'play') hit(bx, by - 30, bw, bh + 60, () => stop());
    ctx.font = '800 24px Nunito'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText('Tap the bar (or press A) to stop the marker in the green!', 640, 500);
    ctx.font = '800 22px Nunito';
    ctx.fillText('Gold middle = PERFECT (+25) · Green = GOOD (+10)', 640, 540);
    // theme visual: growing scarf / glowing lantern
    ctx.font = '120px sans-serif';
    if (MARK === '🧶') {
      ctx.fillText('🧶', 640, 250);
      ctx.font = '800 22px Nunito'; ctx.fillStyle = '#fff';
      ctx.fillText(`Your scarf grows with every perfect stitch!`, 640, 300);
    } else {
      const glow = S.perfects > 0 ? 0.5 + Math.sin(S.t * 4) * 0.3 : 0.25;
      ctx.fillStyle = `rgba(251,191,36,${glow})`;
      ctx.beginPath(); ctx.arc(640, 250, 110, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('🏮', 640, 250);
      ctx.font = '800 22px Nunito'; ctx.fillStyle = '#fff';
      ctx.fillText('Light the lantern at just the right moment!', 640, 300);
    }

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__lantern'] = { S, D, stop, green: [S.center - 0.09, S.center + 0.09], perfect: [S.center - 0.035, S.center + 0.035] };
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
  const bx = 190, bw = 900, by = 380, bh = 70;
  ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, bx, by, bw, bh, 12); ctx.fill();
  ctx.fillStyle = '#4ade80'; rrect(ctx, 560, by, 160, bh, 10); ctx.fill();
  ctx.fillStyle = '#facc15'; rrect(ctx, 605, by, 70, bh, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(640, by + bh / 2, 40, 0, Math.PI * 2); ctx.fill();
  ctx.font = '44px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(MARK, 640, by + bh / 2 + 2);
  ctx.font = '120px sans-serif'; ctx.fillText(MARK, 640, 250);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Light a lantern',
  desc: 'Light a lantern',
  music: 'menu',
  labels: { a: 'STOP!', b: 'STOP!' },
  options: [],
  howto: `<ul><li><b>The marker sweeps</b> back and forth along the bar.</li><li><b>Tap the bar (or press A)</b> to stop it. Land in the gold middle for PERFECT (+25), in the green for GOOD (+10).</li><li>Miss the green and you score 0 — then a new round starts.</li><li>Reach the goal score before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
