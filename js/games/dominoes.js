// TEMPLATE: MATCH — find the matching emoji. A target emoji is shown,
// 4 big emoji buttons appear (one matches). Tap the match. N rounds.
// Parameterized: dominoes Dominoes 🎲 #1a2e05 #3f6212 8
// 5 6 7 4 7 Line up the dominoes and knock them down <ul><li>Find the 🎲! Tap the matching emoji from the 4 big buttons.</li><li>8 rounds. Get enough right to reach the goal and win.</li></ul>
// Based on js/games/actor.js (proven).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 5, rounds: 8 },
  pro: { target: 6, rounds: 8 },
  legend: { target: 7, rounds: 8 },
  boost: { target: 4, rounds: 7 },
  tough: { target: 7, rounds: 8 },
};
// The 4 choices per round: the game's emoji + 3 distractors.
const CHOICES = ['🎲', '🌈', '🚀', '🌙'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const S = { phase: 'intro', t: 0, swayT: 0, round: 0, correct: 0, streak: 0, bestStreak: 0, points: 0, target: 0, picked: -1, msg: null, msgT: 0, reported: false };
  let hits = [];
  let order = [0, 1, 2, 3];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function nextRound() {
    S.target = Math.floor(Math.random() * 4);
    order = [0, 1, 2, 3];
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    // Ensure the target emoji is among the 4 shown (it always is — CHOICES[0] is the target).
    S.picked = -1; S.phase = 'aim'; S.t = 0;
  }
  function pick(i) {
    if (S.phase !== 'aim') return;
    S.picked = i; S.phase = 'shoot'; S.t = 0;
    if (order[i] === 0) {
      S.correct++; S.streak++; S.points += 10;
      if (S.streak > S.bestStreak) S.bestStreak = S.streak;
      say(S.streak >= 3 ? `CORRECT! ${S.streak} IN A ROW! +10` : 'CORRECT! +10', '#a3e635');
      audio.play('point'); audio.play('badge'); fx.confetti(640, 380, 40);
    } else {
      S.streak = 0;
      say(`WRONG! It was ${CHOICES[0]}!`, '#fca5a5');
      audio.play('aww');
    }
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.correct >= D.target;
    say(win ? 'Dominoes CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.correct >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.correct} CORRECT · GOAL ${D.target}`,
      stats: [`Correct: <b>${S.correct}</b>`, `Best streak: <b>${S.bestStreak}</b>`, `Rounds: <b>${D.rounds}</b>`],
      match: { game: 'dominoes', difficulty: options.difficulty, won: win, correct: S.correct, bestStreak: S.bestStreak, points: S.points },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt; S.swayT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'dominoes') { S.labelKey = 'dominoes'; input.setLabels('PICK', 'PICK'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { nextRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'shoot') {
      if (S.t > 1.0) {
        S.round++;
        if (S.round >= D.rounds) endGame();
        else nextRound();
      }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎲 Dominoes 🎲', 640, 70);
    // The target to find.
    ctx.font = '120px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Find the ' + CHOICES[0] + '!', 640, 200);
    // 4 big choice buttons.
    for (let i = 0; i < 4; i++) {
      const x = 140 + i * 260, y = 330, w = 220, h = 200;
      const isTarget = order[i] === 0;
      const picked = S.picked === i;
      ctx.fillStyle = picked ? (isTarget ? '#16a34a' : '#dc2626') : 'rgba(255,255,255,.92)';
      rrect(ctx, x, y, w, h, 24); ctx.fill();
      ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(CHOICES[order[i]], x + w / 2, y + h / 2 + 10);
      if (S.phase === 'aim') hit(x, y, w, h, () => pick(i));
    }
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 40, 60, 260, 150, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito';
    ctx.fillText(`Round ${Math.min(S.round + 1, D.rounds)} of ${D.rounds}`, 62, 92);
    ctx.fillText(`Correct: ${S.correct}  (goal ${D.target})`, 62, 122);
    ctx.fillText(`Best streak: ${S.bestStreak}`, 62, 152);
    fx.draw(ctx);
    if (S.phase === 'aim' && S.round === 0 && S.t < 5) {
      ctx.font = '800 17px Nunito'; const text = 'Tap the ' + CHOICES[0] + '!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 100, sub: `${S.correct} correct`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'FIND IT!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__dominoes = { S, pick, correctIndex: () => order.indexOf(0) };
  audio.setCrowd(0.12);
  return { update, draw };
}
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🎲', 640, 360);
  ctx.restore();
}
export default {
  id: 'dominoes',
  title: 'Dominoes',
  tagline: 'Line up the dominoes and knock them down',
  desc: 'Line up the dominoes and knock them down',
  music: 'menu',
  labels: { a: 'PICK', b: 'PICK' },
  options: [],
  howto: `<ul><li>Find the 🎲! Tap the matching emoji from the 4 big buttons.</li><li>8 rounds. Get enough right to reach the goal and win.</li></ul>`,
  create,
  drawThumb,
};
