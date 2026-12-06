// TEMPLATE: POWER — a real strength game. Tap the big button as fast as
// you can to build power and lift the barbell / pull the rope. The power
// meter drains all the time, so you must keep tapping! 3 rounds: fill the
// meter to the top to finish a round. Parameterized by:
//   weightlifting Weightlifting 🏋️ #4a044e #701a75 lift LIFT barbell
//   Lift weights
// Based on js/games/chess.js + js/games/skateboard.js (proven framework).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, tap: 5, drain: 6, time: 12 },
  pro: { target: 300, tap: 5, drain: 8, time: 12 },
  legend: { target: 350, tap: 4.5, drain: 10, time: 12 },
  boost: { target: 200, tap: 6, drain: 4.5, time: 13 },
  tough: { target: 400, tap: 3, drain: 12, time: 12 },
};
const ROUNDS = 3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Power = every tap builds more, Speed = the meter drains slower.
  const BIG = options.power === 'power' ? 1.5 : 1;
  const DRAIN = D.drain * (options.power === 'speed' ? 0.55 : 1);
  const av = env.profile?.avatar || {};
  const SHIRT = av.shirt || '#dc2626';
  const SKIN = av.skin || '#f9d7b9';
  const S = {
    phase: 'intro', t: 0, round: 1, roundT: 0, meter: 0,
    points: 0, hits: 0, bestPoints: 0, taps: 0, roundBonus: 0,
    roundWon: false, tapPulse: 0, msg: null, msgT: 0, msgColor: '#fff',
    reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const timeLeft = () => Math.max(0, D.time - S.roundT);
  function addTap() {
    if (S.phase !== 'round') return;
    S.meter = clamp(S.meter + D.tap * BIG, 0, 100);
    S.taps++;
    S.points += 1;
    S.tapPulse = 0.15;
    audio.play('tick');
    if (S.meter >= 100) {
      // Round won! Bonus for finishing fast.
      S.roundWon = true;
      S.hits++;
      S.roundBonus = 60 + 3 * Math.ceil(timeLeft());
      S.points += S.roundBonus;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say('LIFTED! +' + S.roundBonus, '#facc15');
      audio.play('badge'); audio.cheer(1.2);
      fx.confetti(640, 300, 60);
      S.phase = 'roundEnd'; S.t = 0;
    }
  }
  function endRoundFail() {
    S.roundWon = false;
    S.roundBonus = 0;
    say('SO CLOSE! Keep tapping!', '#fca5a5');
    audio.play('aww');
    S.phase = 'roundEnd'; S.t = 0;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'Weightlifting CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Rounds won: <b>${S.hits}</b> of ${ROUNDS}`, `Taps: <b>${S.taps}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: 'weightlifting', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    if (S.tapPulse > 0) S.tapPulse -= dt;
    input.setTapMode(true);
    if (S.labelKey !== 'weightlifting') { S.labelKey = 'weightlifting'; input.setLabels('LIFT', 'LIFT'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'round'; S.t = 0; S.roundT = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'roundEnd') {
      if (S.t > 1.4) {
        if (S.round >= ROUNDS) endGame();
        else { S.round++; S.meter = 0; S.roundT = 0; S.phase = 'round'; S.t = 0; }
      }
      return;
    }
    if (S.phase !== 'round') return;
    // Every tap anywhere, or A / SPACE, builds power.
    if (input.taps.length > 0) for (let i = 0; i < input.taps.length; i++) addTap();
    if (input.a.pressed || input.b.pressed) addTap();
    if (S.phase !== 'round') return; // addTap may have ended the round
    // The meter drains all the time — keep tapping!
    S.meter = clamp(S.meter - DRAIN * dt, 0, 100);
    S.roundT += dt;
    if (timeLeft() <= 0) endRoundFail();
  }

  // --- the heavy object: a barbell that rises as the meter fills ---
  function drawLifter(ctx, cx, groundY) {
    const lift = S.meter / 100; // 0 = on the ground, 1 = held overhead
    const barY = groundY - 30 - lift * 260;
    const pulse = S.tapPulse > 0 ? 1.06 : 1;
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.scale(pulse, pulse);
    // legs
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(-20, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(22, 0); ctx.stroke();
    // body
    ctx.strokeStyle = SHIRT; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(2, -118); ctx.stroke();
    // arms reaching up to the bar (straight up when the bar is overhead)
    const armUp = 0.35 + lift * 0.65;
    ctx.strokeStyle = SKIN; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(0, -112); ctx.lineTo(-46, -118 - 70 * armUp); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -112); ctx.lineTo(48, -118 - 70 * armUp); ctx.stroke();
    // head + headband
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(2, -140, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-16, -154, 36, 8);
    // the barbell
    const by = barY - groundY;
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-150, by); ctx.lineTo(150, by); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(-150, by, 26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(150, by, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(-118, by, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(118, by, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('100kg', 0, by - 34);
    ctx.restore();
    // effort marks when the bar is high
    if (lift > 0.6) {
      ctx.font = '34px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💦', cx - 60, groundY - 190);
      ctx.fillText('💦', cx + 64, groundY - 170);
    }
  }
  // --- tug of war: a rope with a flag that slides towards you ---
  function drawRope(ctx) {
    const groundY = 560;
    const pull = S.meter / 100; // 0 = losing (flag left), 1 = winning (flag right)
    const flagX = 380 + pull * 520;
    // the rope
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(140, 480); ctx.lineTo(1140, 480); ctx.stroke();
    // the centre flag
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(flagX, 440); ctx.lineTo(flagX + 44, 456); ctx.lineTo(flagX, 472); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.font = '900 16px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('YOU →', flagX, 420);
    // the other team (left) and your team (right), leaning on the rope
    const team = (x0, shirt, flip) => {
      for (let i = 0; i < 3; i++) {
        const x = x0 + i * 64 * (flip ? -1 : 1);
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, groundY - 56); ctx.lineTo(x + (flip ? 18 : -18), groundY); ctx.stroke();
        ctx.strokeStyle = shirt; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(x, groundY - 54); ctx.lineTo(x + (flip ? -14 : 14), groundY - 104); ctx.stroke();
        ctx.strokeStyle = SKIN; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(x + (flip ? -12 : 12), groundY - 100); ctx.lineTo(x + (flip ? -34 : 34), 480 + 6); ctx.stroke();
        ctx.fillStyle = SKIN;
        ctx.beginPath(); ctx.arc(x + (flip ? -16 : 16), groundY - 122, 15, 0, Math.PI * 2); ctx.fill();
      }
    };
    team(330, '#3b82f6', true);   // the other team, pulling left
    team(950, SHIRT, false);      // your team, pulling right
    // the win line
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(900, 420); ctx.lineTo(900, 600); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#facc15'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('WIN LINE', 900, 620);
  }

  function draw(ctx, view) {
    hits = [];
    if (typeof window !== 'undefined') window.__weightlifting_view = view;
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#4a044e'); bg.addColorStop(1, '#701a75');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏋️ Weightlifting 🏋️', 640, 54);
    // power meter (top centre)
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 270, 96, 740, 92, 18); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "24px 'Lilita One'"; ctx.textAlign = 'left';
    ctx.fillText('POWER', 292, 126);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 292, 138, 696, 30, 10); ctx.fill();
    const mk = S.meter / 100;
    const mcol = mk > 0.66 ? '#4ade80' : mk > 0.33 ? '#facc15' : '#f87171';
    ctx.fillStyle = mcol; rrect(ctx, 292, 138, 696 * mk, 30, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(S.meter)}%`, 988, 126);
    // the heavy object
    if ('lift' === 'lift') drawLifter(ctx, 560, 640);
    else drawRope(ctx);
    // ground
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x0, 640, view.W, y0 + view.H - 640);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 30, 40, 220, 150, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Round ${Math.min(S.round, ROUNDS)} of ${ROUNDS}`, 52, 74);
    ctx.fillText(`Points: ${S.points}  (goal ${D.target})`, 52, 104);
    ctx.fillText(`Rounds won: ${S.hits}`, 52, 134);
    ctx.fillText(`Taps: ${S.taps}`, 52, 164);
    // timer bar
    const tk = clamp(timeLeft() / D.time, 0, 1);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 30, 210, 220, 54, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito';
    ctx.fillText(`Time: ${Math.ceil(timeLeft())}s`, 52, 232);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 52, 244, 176, 8, 4); ctx.fill();
    ctx.fillStyle = tk > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 52, 244, 176 * tk, 8, 4); ctx.fill();
    // big TAP button (tapping anywhere works too)
    const ready = S.phase === 'round';
    ctx.fillStyle = ready ? '#dc2626' : '#475569'; rrect(ctx, 990, 560, 240, 110, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 990, 560, 240, 55, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('LIFT!', 1110, 617);
    // NOTE: no hit rect here on purpose — every canvas tap already counts
    // as one addTap in update(), so a button hit would double-count.
    fx.draw(ctx);
    if (S.phase === 'round' && S.round === 1 && S.t < 5) {
      ctx.font = '800 17px Nunito';
      const text = input.touchMode ? 'Tap as FAST as you can!' : 'Tap or press SPACE as FAST as you can!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.phase === 'roundEnd') {
      drawBanner(ctx, S.roundWon ? `ROUND ${S.round} DONE! +${S.roundBonus}` : 'TIME UP!', 640, 300, S.t,
        { size: 72, sub: S.roundWon ? 'Great lifting!' : 'Tap faster next round!', color: S.roundWon ? '#fde68a' : '#cbd5e1', glow: '#f59e0b' });
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 96, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Weightlifting!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__weightlifting = { S, tap: addTap, mash: n => { for (let i = 0; i < n; i++) addTap(); } };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#4a044e'); bg.addColorStop(1, '#701a75');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // the emoji, big and bobbing, over a power bar
  const bob = Math.sin(t * 3) * 12;
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🏋️', 640, 330 + bob);
  ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 340, 560, 600, 36, 12); ctx.fill();
  ctx.fillStyle = '#4ade80'; rrect(ctx, 340, 560, 600 * (0.5 + 0.4 * Math.sin(t * 2)), 36, 12); ctx.fill();
  ctx.restore();
}

export default {
  id: 'weightlifting',
  title: 'Weightlifting',
  tagline: 'Lift weights',
  desc: 'Lift weights',
  music: 'menu',
  labels: { a: 'LIFT', b: 'LIFT' },
  options: [],
  howto: `<ul><li><b>Tap as fast as you can!</b> Tap anywhere, or press <kbd>Space</kbd>, to build power and lift the barbell.</li><li><b>Watch the meter</b>: it drains all the time, so keep tapping! Fill it to the top to finish the lift.</li><li><b>3 rounds</b>: finish each round fast for bonus points. Reach the goal to win!</li></ul>`,
  create,
  drawThumb,
};
