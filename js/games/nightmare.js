// TEMPLATE: AIM — aim at a moving target and tap the action button.
// Score by closeness. N tries per match. Parameterized by:
//   nightmare Nightmare 😱 THROW! 😱 #0f172a #334155 5
//   250 300 350 150 400 Face your nightmares <ul><li><b>Aim</b>: move the target with arrows / joystick, or tap where you want to throw.</li><li><b>THROW!</b>: tap it to throw. The closer to the 😱, the more points!</li><li>5 tries per match. Score enough to reach the goal and win.</li></ul>
// Based on js/games/darts.js (proven).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, tries: 5, aimTime: 15 },
  pro: { target: 300, tries: 5, aimTime: 11 },
  legend: { target: 350, tries: 5, aimTime: 9 },
  boost: { target: 200, tries: 5, aimTime: 18 },
  tough: { target: 400, tries: 5, aimTime: 8 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const SWAY = options.power === 'speed' ? 0.55 : 1;
  const BIG = options.power === 'power' ? 1.5 : 1;
  const S = { phase: 'intro', t: 0, swayT: 0, n: 0, points: 0, hits: 0, bestPoints: 0, aimX: 640, aimY: 300, flyT: 0, msg: null, msgT: 0, reported: false };
  let hits = [];
  const targetX = () => 640 + Math.sin(S.swayT * 0.8 * SWAY) * 220;
  const targetY = () => 300;
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function act() {
    if (S.phase !== 'aim') return;
    S.phase = 'shoot'; S.t = 0; S.flyT = 0; audio.play('whoosh');
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'Nightmare CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Hits: <b>${S.hits}</b>`, `Tries: <b>${D.tries}</b>`],
      match: { game: 'nightmare', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt; S.swayT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'nightmare') { S.labelKey = 'nightmare'; input.setLabels('THROW!', 'THROW!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'aim'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'aim') {
      if (input.mx) S.aimX = clamp(S.aimX + input.mx * 300 * dt, 200, 1080);
      if (input.my) S.aimY = clamp(S.aimY + input.my * 300 * dt, 120, 620);
      if (input.a.pressed || input.b.pressed || S.t > D.aimTime) act();
    } else if (S.phase === 'shoot') {
      S.flyT += dt / 0.5;
      if (S.flyT >= 1) {
        const dx = S.aimX - targetX(), dy = S.aimY - targetY();
        const dist = Math.sqrt(dx * dx + dy * dy);
        let pts = 0;
        if (dist < 30 * BIG) { pts = 100; S.hits++; say('PERFECT! +100', '#facc15'); audio.play('badge'); audio.cheer(1.2); fx.confetti(targetX(), targetY(), 60); }
        else if (dist < 80 * BIG) { pts = 60; S.hits++; say('GREAT! +60', '#a3e635'); audio.play('point'); }
        else if (dist < 140 * BIG) { pts = 30; say('GOOD! +30', '#a3e635'); audio.play('point'); }
        else { say('MISS!', '#fca5a5'); audio.play('aww'); }
        S.points += pts;
        if (pts > S.bestPoints) S.bestPoints = pts;
        S.phase = 'reset'; S.t = 0;
      }
    } else if (S.phase === 'reset') {
      if (S.t > 1.0) {
        S.n++;
        if (S.n >= D.tries) endGame();
        else { S.aimX = 640; S.aimY = 300; S.phase = 'aim'; S.t = 0; }
      }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#334155');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('😱 Nightmare 😱', 640, 70);
    // the moving target
    const tx = targetX(), ty = targetY();
    ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('😱', tx, ty);
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(tx, ty, 70 * BIG, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(tx, ty, 30 * BIG, 0, Math.PI * 2); ctx.stroke();
    if (S.phase === 'aim') {
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(S.aimX, S.aimY, 18, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(S.aimX - 26, S.aimY); ctx.lineTo(S.aimX - 10, S.aimY); ctx.moveTo(S.aimX + 10, S.aimY); ctx.lineTo(S.aimX + 26, S.aimY); ctx.moveTo(S.aimX, S.aimY - 26); ctx.lineTo(S.aimX, S.aimY - 10); ctx.moveTo(S.aimX, S.aimY + 10); ctx.lineTo(S.aimX, S.aimY + 26); ctx.stroke();
      hit(140, 100, 1000, 560, t => { S.aimX = clamp(t.x, 200, 1080); S.aimY = clamp(t.y, 120, 620); audio.play('tick'); });
    }
    const ready = S.phase === 'aim';
    ctx.fillStyle = ready ? '#16a34a' : '#475569'; rrect(ctx, 990, 260, 240, 120, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 990, 260, 240, 60, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('THROW!', 1110, 322);
    hit(990, 260, 240, 120, () => act());
    if (ready) {
      const k = clamp(1 - S.t / D.aimTime, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 990, 392, 240, 10, 5); ctx.fill();
      ctx.fillStyle = k > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 990, 392, 240 * k, 10, 5); ctx.fill();
    }
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 40, 60, 260, 150, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito';
    ctx.fillText(`Try ${Math.min(S.n + 1, D.tries)} of ${D.tries}`, 62, 92);
    ctx.fillText(`Points: ${S.points}  (goal ${D.target})`, 62, 122);
    ctx.fillText(`Hits: ${S.hits}`, 62, 152);
    fx.draw(ctx);
    if (S.phase === 'aim' && S.n === 0 && S.t < 5) {
      ctx.font = '800 17px Nunito'; const text = input.touchMode ? 'Tap to aim · tap THROW!!' : 'Use arrows to aim · SPACE to THROW!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 100, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Nightmare!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__nightmare = { S, act };
  audio.setCrowd(0.12);
  return { update, draw };
}
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#334155');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('😱', 640 + Math.sin(t * 0.8) * 200, 360);
  ctx.restore();
}
export default {
  id: 'nightmare',
  title: 'Nightmare',
  tagline: 'Face your nightmares',
  desc: 'Face your nightmares',
  music: 'menu',
  labels: { a: 'THROW!', b: 'THROW!' },
  options: [],
  // Trevor (2026-12-07): "the nightmare is inpossible" — Nightmare is
  // always Impossible difficulty. The pregame locks the picker to it.
  fixedDifficulty: 'tough',
  howto: `<ul><li><b>Aim</b>: move the target with arrows / joystick, or tap where you want to throw.</li><li><b>THROW!</b>: tap it to throw. The closer to the 😱, the more points!</li><li>5 tries per match. Score enough to reach the goal and win.</li></ul>`,
  create,
  drawThumb,
};
