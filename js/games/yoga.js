// TEMPLATE: BALANCE — stretch and breathe.
// Parameterized by:
//   yoga Yoga 🧘 #0f172a #334155 Stretch and breathe
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'yoga';
const TITLE = 'Yoga';
const EMOJI = '🧘';
const C1 = '#0f172a';
const C2 = '#334155';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));


function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, p: 0, v: 0, green: 0, testHold: false
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    const v = Math.max(0, Math.round(n * PWR));
    S.points += v;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${v}`, x, y, { color: '#4ade80', size: 30 });
    return v;
  };
  function push() { if (S.phase === 'play') S.v += 1.6; }
  function hold(on) { S.testHold = !!on; }
  function endGame() {
    S.phase = 'end'; S.t = 0; S.points = Math.floor(S.points);
    const win = S.points >= D.target;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Green seconds: <b>${Math.floor(S.green)}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0;  } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (input.a.pressed) push();
    const holding = input.a.down || S.testHold;
    const grav = options.power === 'speed' ? 0.55 : 0.85;
    const wob = Math.sin(S.t * 2.1) * 0.9;
    S.v += ((holding ? 2.4 : 0) - grav + wob * 0.4) * dt;
    S.v *= Math.exp(-1.4 * dt);
    S.p += S.v * dt;
    if (S.p > 1) { S.p = 1; S.v = 0; }
    if (S.p < -1) { S.p = -1; S.v = 0; }
    if (Math.abs(S.p) < 0.35) {
      S.green += dt;
      S.points += 5 * PWR * dt;
      if (S.points > S.bestPoints) S.bestPoints = Math.floor(S.points);
    } else {
      S.points = Math.max(0, S.points - 5 * dt);
    }
    S.hits = Math.floor(S.green);
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE} ${EMOJI}`, 640, 52);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`In green: ${Math.floor(S.green)}s`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    // balance beam
    const cx = 640, cy = 430;
    const ang = S.p * 0.45;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.fillStyle = '#92400e'; rrect(ctx, -380, -14, 760, 28, 14); ctx.fill();
    ctx.fillStyle = '#f59e0b'; rrect(ctx, -380, -14, 760, 10, 10); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.moveTo(cx - 60, cy + 14); ctx.lineTo(cx + 60, cy + 14); ctx.lineTo(cx, cy + 150); ctx.closePath(); ctx.fill();
    // yogi on the beam
    const yx = cx + S.p * 300, yy = cy - 70 - Math.abs(S.p) * 10;
    ctx.font = '120px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧘', yx, yy);
    // green zone gauge
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 340, 150, 600, 44, 12); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 340 + 600 * 0.325, 150, 600 * 0.35, 44, 12); ctx.fill();
    const nx = 340 + ((S.p + 1) / 2) * 600;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(nx, 172, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(nx, 172, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(Math.abs(S.p) < 0.35 ? 'IN THE GREEN! +5 a second' : 'Wobbling... get back to green!', 640, 230);
    // PUSH button
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(1080, 590, 78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "28px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('PUSH', 1080, 580);
    ctx.font = '40px serif'; ctx.fillText('⬆️', 1080, 616);
    if (S.phase === 'play') hit(1002, 512, 156, 156, () => push());
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__yoga'] = { S, D, push, hold };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, C1); bg.addColorStop(1, C2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#92400e'; rrect(ctx, 260, 420, 760, 28, 14); ctx.fill();
  ctx.fillStyle = '#4ade80'; rrect(ctx, 490, 200, 300, 40, 12); ctx.fill();
  ctx.font = '120px serif'; ctx.textAlign = 'center'; ctx.fillText('🧘', 640, 380);
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Stretch and breathe",
  desc: "Stretch and breathe",
  music: 'menu',
  labels: { a: 'HOLD!', b: 'PUSH!' },
  options: [],
  howto: `<ul><li>Keep the yogi balanced in the <b>green zone</b>!</li><li><b>Hold A</b> (or tap the PUSH button) to push up, let go to drift down. Every second in green scores <b>+5</b>.</li><li>Out of the green you lose 5 points a second. Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
