// REBUILT 2026-12-07 (w2-craft): STITCH — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'sewing';
const TITLE = 'Sewing';
const EMOJI = '🪡';
const C1 = '#0f172a';
const C2 = '#334155';
const PATTERNS = [
  { name: 'Dress', dots: [[640, 170], [560, 230], [720, 230], [540, 330], [740, 330], [560, 450], [720, 450], [640, 500]] },
  { name: 'Heart', dots: [[500, 240], [580, 180], [700, 180], [780, 240], [720, 340], [640, 430], [560, 340], [500, 300]] },
  { name: 'Star', dots: [[640, 160], [680, 260], [790, 270], [710, 350], [740, 460], [640, 400], [540, 460], [570, 350]] },
  { name: 'Flower', dots: [[640, 180], [740, 240], [720, 360], [640, 440], [560, 360], [540, 240], [640, 300], [700, 300]] },
];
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
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, pat: 0, lit: 0, sewn: 0, patterns: 0,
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
      match: { game: 'sewing', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function newPattern() {
    S.pat = (S.pat + 1) % PATTERNS.length;
    S.lit = 0;
  }
  function sewDot(i) {
    if (S.phase !== 'play') return false;
    if (i === S.lit) {
      const d = PATTERNS[S.pat].dots[i];
      addPts(pts(10), d[0], d[1] - 30);
      S.lit++; S.sewn++;
      audio.play('tick');
      if (S.lit >= PATTERNS[S.pat].dots.length) {
        addPts(pts(25), 640, 300);
        S.patterns++;
        say(`${PATTERNS[S.pat].name} DONE! +25`, '#fde68a');
        fx.confetti(640, 320, 40);
        audio.play('badge');
        newPattern();
      }
      return true;
    }
    losePts(5);
    say('Loose stitch! -5', '#fca5a5');
    audio.play('aww');
    return false;
  }
  function sewLit() { return sewDot(S.lit); }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'sewing') { S.labelKey = 'sewing'; input.setLabels('SEW!', 'SEW!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }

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
    ctx.fillText(`Patterns: ${S.patterns}   Stitches: ${S.sewn}`, 974, 40);
    ctx.fillText(`Sew the ${PATTERNS[S.pat].name}!`, 974, 66);


    // cloth
    ctx.fillStyle = '#fef9c3'; rrect(ctx, 380, 110, 520, 460, 24); ctx.fill();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 5; rrect(ctx, 380, 110, 520, 460, 24); ctx.stroke();
    const dots = PATTERNS[S.pat].dots;
    // thread between sewn dots
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < S.lit && i < dots.length; i++) {
      if (i === 0) ctx.moveTo(dots[i][0], dots[i][1]);
      else ctx.lineTo(dots[i][0], dots[i][1]);
    }
    ctx.stroke();
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const isLit = i === S.lit;
      const done = i < S.lit;
      const pulse = isLit ? 1 + Math.sin(S.t * 8) * 0.18 : 1;
      ctx.fillStyle = done ? '#dc2626' : (isLit ? '#facc15' : '#fff');
      ctx.beginPath(); ctx.arc(d[0], d[1], 26 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isLit ? '#b45309' : '#94a3b8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(d[0], d[1], 26 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isLit ? '🪡' : (done ? '✓' : `${i + 1}`), d[0], d[1] + 1);
      if (S.phase === 'play') hit(d[0] - 34, d[1] - 34, 68, 68, () => sewDot(i));
    }
    ctx.font = '800 22px Nunito'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText('Tap the glowing dot with the needle — in order!', 640, 620);

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__sewing'] = { S, D, sewLit, sewDot };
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
  ctx.fillStyle = '#fef9c3'; rrect(ctx, 380, 110, 520, 460, 24); ctx.fill();
  const dots = PATTERNS[1].dots;
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5; ctx.beginPath();
  for (let i = 0; i < 5; i++) { if (i === 0) ctx.moveTo(dots[i][0], dots[i][1]); else ctx.lineTo(dots[i][0], dots[i][1]); }
  ctx.stroke();
  for (let i = 0; i < dots.length; i++) {
    ctx.fillStyle = i < 5 ? '#dc2626' : (i === 5 ? '#facc15' : '#fff');
    ctx.beginPath(); ctx.arc(dots[i][0], dots[i][1], 26, 0, Math.PI * 2); ctx.fill();
    ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(i === 5 ? '🪡' : (i < 5 ? '✓' : `${i + 1}`), dots[i][0], dots[i][1] + 1);
  }
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Sew clothes',
  desc: 'Sew clothes',
  music: 'menu',
  labels: { a: 'SEW!', b: 'SEW!' },
  options: [],
  howto: `<ul><li><b>One dot glows</b> with the needle — tap it to sew a stitch (+10).</li><li>Sew the dots <b>in order</b> to finish the pattern. Tapping a dot that is not glowing is a loose stitch (-5).</li><li>Finish a whole pattern for +25, then a new pattern appears.</li><li>Reach the goal score before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
