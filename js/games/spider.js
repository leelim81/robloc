// TEMPLATE: AIM — be a spider and spin a web.
// Parameterized by:
//   spider Spider 🕷️ #3b0764 #6b21a8 Be a spider and spin a web
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'spider';
const TITLE = 'Spider';
const EMOJI = '🕷️';
const C1 = '#3b0764';
const C2 = '#6b21a8';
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
    msg: null, msgT: 0, msgColor: '#fff', reported: false, targets: [], spawnT: 0, caught: 0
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
  function spawn() {
    const good = Math.random() < 0.7;
    S.targets.push({ x: 150 + Math.random() * 980, y: 170 + Math.random() * 380, good, born: S.t, life: options.tough ? 1.0 : (options.boost ? 1.5 : 1.2), r: 52 });
  }
  function tapTarget(i) {
    if (S.phase !== 'play') return false;
    const tg = S.targets[i]; if (!tg) return false;
    const age = S.t - tg.born;
    S.targets.splice(i, 1);
    if (tg.good) {
      S.caught++; S.hits++;
      const pts = age < 0.5 ? 15 : 10;
      addPts(pts, tg.x, tg.y - 44); audio.play('point'); fx.confetti(tg.x, tg.y, 10);
      if (age < 0.5) say('QUICK! +15', '#facc15');
    } else {
      S.points = Math.max(0, S.points - 10);
      say('Ouch! That was a bee! -10', '#fca5a5'); audio.play('aww');
    }
    return true;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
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
      stats: [`Points: <b>${S.points}</b>`, `Caught: <b>${S.caught}</b>`],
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
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; S.spawnT = 0.3; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    S.spawnT -= dt;
    if (S.spawnT <= 0) { spawn(); S.spawnT = options.tough ? 0.6 : 0.85; }
    for (let i = S.targets.length - 1; i >= 0; i--) {
      if (S.t - S.targets[i].born > S.targets[i].life) S.targets.splice(i, 1);
    }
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
    ctx.fillText(`Caught: ${S.caught}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    // spider web
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(640, 400);
      ctx.lineTo(640 + Math.cos(ang) * 560, 400 + Math.sin(ang) * 300); ctx.stroke();
    }
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath(); ctx.ellipse(640, 400, r * 150, r * 90, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🕷️', 640, 400);
    for (let i = 0; i < S.targets.length; i++) {
      const tg = S.targets[i];
      const age = S.t - tg.born;
      const fade = clamp(1 - age / tg.life, 0.25, 1);
      ctx.globalAlpha = fade;
      ctx.fillStyle = tg.good ? 'rgba(74,222,128,.85)' : 'rgba(248,113,113,.85)';
      ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2); ctx.fill();
      ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tg.good ? '🪰' : '🐝', tg.x, tg.y + 2);
      ctx.globalAlpha = 1;
      if (S.phase === 'play') hit(tg.x - tg.r, tg.y - tg.r, tg.r * 2, tg.r * 2, () => tapTarget(i));
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__spider'] = { S, D, tapTarget, spawn };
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
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4;
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(640, 380);
    ctx.lineTo(640 + Math.cos(ang) * 380, 380 + Math.sin(ang) * 220); ctx.stroke();
  }
  ctx.font = '80px serif'; ctx.textAlign = 'center'; ctx.fillText('🪰', 420, 300); ctx.fillText('🐝', 860, 300);
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Be a spider and spin a web",
  desc: "Be a spider and spin a web",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Flies 🪰 pop up — <b>tap them fast</b>! A quick tap scores <b>+15</b>, a slower one <b>+10</b>.</li><li>Do NOT tap the bees 🐝 — they sting for <b>-10 points</b>!</li><li>Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
