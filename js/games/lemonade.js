// REBUILD (2026-12-07): MULTI — make a real glass of lemonade: SQUEEZE the lemon (hold), POUR at the right moment (timing), STIR fast (rapid taps). The glass fills up as you go.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'lemonade';
const TITLE = 'Lemonade';
const EMOJI = '🍋';
const C1 = '#7f1d1d';
const C2 = '#991b1b';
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
  // Superpowers: Speed = 50% more time, Power = 50% more points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    glasses: 0, step: 'squeeze', fill: 0, level: 0, holding: false, wasDown: false,
    marker: 0, mdir: 1, greenLo: 0.4, greenHi: 0.64, stirs: 0, stirNeed: 5,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = n => { S.points += n; S.hits++; if (S.points > S.bestPoints) S.bestPoints = S.points; };

  function newGlass() {
    S.step = 'squeeze'; S.fill = 0; S.level = 0; S.stirs = 0;
  }
  function judgeSqueeze() {
    if (S.fill >= 0.97) { say('SPILL! Too much!', '#fca5a5'); audio.play('aww'); S.level = 0.25; }
    else if (S.fill >= 0.68 && S.fill <= 0.85) { addPts(pts(15)); say('PERFECT SQUEEZE! +15', '#facc15'); audio.play('badge'); fx.confetti(430, 300, 20); S.level = 0.5; }
    else if (S.fill >= 0.55) { addPts(pts(10)); say('Good squeeze! +10', '#a3e635'); audio.play('point'); S.level = 0.45; }
    else { addPts(pts(5)); say('Only a little juice +5', '#fde68a'); audio.play('point'); S.level = 0.3; }
    S.step = 'pour'; S.marker = 0; S.mdir = 1;
    S.greenLo = 0.3 + Math.random() * 0.3; S.greenHi = S.greenLo + 0.24;
  }
  function stopPour() {
    if (S.phase !== 'play' || S.step !== 'pour') return;
    const mid = (S.greenLo + S.greenHi) / 2;
    if (Math.abs(S.marker - mid) <= 0.06) { addPts(pts(15)); say('PERFECT POUR! +15', '#facc15'); audio.play('badge'); fx.confetti(640, 300, 20); S.level += 0.35; }
    else if (S.marker >= S.greenLo && S.marker <= S.greenHi) { addPts(pts(10)); say('Nice pour! +10', '#a3e635'); audio.play('point'); S.level += 0.3; }
    else { say('Splash! Missed the glass', '#fca5a5'); audio.play('aww'); S.level += 0.08; }
    S.step = 'stir'; S.stirs = 0;
  }
  function stirTap() {
    if (S.phase !== 'play' || S.step !== 'stir') return;
    S.stirs++; addPts(pts(2)); audio.play('tick');
    fx.text('+2', 640 + (Math.random() - 0.5) * 120, 300, { color: '#fde68a', size: 28 });
    if (S.stirs >= S.stirNeed) {
      S.level = 1; addPts(pts(25)); S.glasses++;
      say(`GLASS DONE! +25  (${S.glasses} glasses)`, '#fde68a'); audio.play('badge');
      fx.confetti(640, 320, 40); fx.rain(1280, 120);
      newGlass();
    }
  }
  function setHold(on) { S.holding = !!on; }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'Lemonade CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Glasses made: <b>${S.glasses}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('HOLD!', 'STIR!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    const down = input.a.down || S.holding;
    if (S.step === 'squeeze') {
      if (down) { S.fill += dt * 0.55; if (S.fill >= 1) { S.fill = 1; judgeSqueeze(); } }
      else if (S.wasDown) judgeSqueeze();
    } else if (S.step === 'pour') {
      S.marker += S.mdir * dt * 1.35;
      if (S.marker >= 1) { S.marker = 1; S.mdir = -1; }
      if (S.marker <= 0) { S.marker = 0; S.mdir = 1; }
      if (input.a.pressed) stopPour();
    } else if (S.step === 'stir') {
      if (input.a.pressed || input.b.pressed) stirTap();
    }
    S.wasDown = down;
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍋 Lemonade 🍋', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Glasses: ${S.glasses}   Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    const prog = clamp(S.points / D.target, 0, 1);
    ctx.fillText('Goal progress', 974, 40);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    // time bar
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 340, 24, 600, 16, 8); ctx.fill();
    ctx.fillStyle = S.timeLeft < 10 ? '#ef4444' : '#4ade80';
    rrect(ctx, 340, 24, 600 * clamp(S.timeLeft / TIME, 0, 1), 16, 8); ctx.fill();
    // ---- the glass (fills up as you work) ----
    const gx = 560, gy = 200, gw = 160, gh = 300;
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, gx - 14, gy - 14, gw + 28, gh + 28, 18); ctx.fill();
    if (S.level > 0.02) {
      ctx.fillStyle = '#facc15';
      const lh = gh * clamp(S.level, 0, 1);
      rrect(ctx, gx, gy + gh - lh, gw, lh, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.fillRect(gx + 18, gy + gh - lh + 8, 22, lh - 16 > 0 ? lh - 16 : 0);
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; rrect(ctx, gx, gy, gw, gh, 10); ctx.stroke();
    ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🥤', gx + gw / 2, gy + gh + 40);
    // step lights
    const steps = [['🍋', 'SQUEEZE'], ['🥤', 'POUR'], ['🥄', 'STIR']];
    const stepNames = ['squeeze', 'pour', 'stir'];
    stepNames.forEach((nm, i) => {
      const cx = 300 + i * 340;
      const on = S.step === nm;
      ctx.fillStyle = on ? '#facc15' : 'rgba(255,255,255,.15)';
      ctx.beginPath(); ctx.arc(cx, 150, on ? 46 : 38, 0, Math.PI * 2); ctx.fill();
      ctx.font = '40px serif'; ctx.fillText(steps[i][0], cx, 150);
      ctx.fillStyle = on ? '#fff' : 'rgba(255,255,255,.55)';
      ctx.font = "900 20px Nunito"; ctx.fillText(steps[i][1], cx, 205);
    });
    if (S.step === 'squeeze') {
      // lemon + squeeze meter
      ctx.font = '120px serif'; ctx.textAlign = 'center';
      const sq = S.holding || input.a.down ? Math.sin(S.t * 30) * 4 : 0;
      ctx.fillText('🍋', 960, 320 + sq);
      ctx.fillStyle = '#fff'; ctx.font = "900 22px Nunito";
      ctx.fillText('HOLD the SQUEEZE button!', 960, 420);
      ctx.fillText('Let go in the GREEN zone!', 960, 450);
      // fill meter
      const mx = 900, my = 480, mw = 120, mh = 26;
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, mx - 6, my - 6, mw + 12, mh + 12, 10); ctx.fill();
      ctx.fillStyle = '#22c55e'; rrect(ctx, mx + mw * 0.55, my, mw * 0.35, mh, 6); ctx.fill();
      ctx.fillStyle = '#facc15'; rrect(ctx, mx + mw * 0.68, my, mw * 0.17, mh, 6); ctx.fill();
      ctx.fillStyle = '#fde68a'; rrect(ctx, mx, my, mw * clamp(S.fill, 0, 1), mh, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'left';
      ctx.fillText('JUICE', mx, my + 44);
    } else if (S.step === 'pour') {
      ctx.font = '110px serif'; ctx.textAlign = 'center';
      ctx.fillText('🥛', 960, 320);
      ctx.fillStyle = '#fff'; ctx.font = "900 22px Nunito";
      ctx.fillText('Tap STOP when the marker', 960, 420);
      ctx.fillText('is in the GREEN zone!', 960, 450);
      // pour timing bar
      const bx = 820, bw = 280, by = 500;
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, bx - 8, by - 8, bw + 16, 46, 12); ctx.fill();
      ctx.fillStyle = '#22c55e'; rrect(ctx, bx + bw * S.greenLo, by, bw * (S.greenHi - S.greenLo), 30, 6); ctx.fill();
      ctx.fillStyle = '#facc15'; rrect(ctx, bx + bw * (S.greenLo + S.greenHi) / 2 - 4, by - 4, 8, 38, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx + bw * S.marker, by + 15, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + bw * S.marker, by + 15, 14, 0, Math.PI * 2); ctx.stroke();
      if (S.phase === 'play') hit(bx - 20, by - 60, bw + 40, 140, () => stopPour());
    } else {
      ctx.font = '110px serif'; ctx.textAlign = 'center';
      ctx.fillText('🥄', 960, 300 + Math.sin(S.t * 8) * 8);
      ctx.fillStyle = '#fff'; ctx.font = "900 22px Nunito";
      ctx.fillText(`TAP the spoon ${S.stirNeed - S.stirs} more times!`, 960, 420);
      ctx.fillText('Fast, fast, fast!', 960, 450);
      // stir progress dots
      for (let i = 0; i < S.stirNeed; i++) {
        ctx.fillStyle = i < S.stirs ? '#facc15' : 'rgba(255,255,255,.25)';
        ctx.beginPath(); ctx.arc(880 + i * 34, 500, 13, 0, Math.PI * 2); ctx.fill();
      }
      if (S.phase === 'play') hit(820, 180, 280, 420, () => stirTap());
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.glasses === 0 && S.step === 'squeeze') {
      ctx.font = '800 17px Nunito';
      const text = 'Hold SQUEEZE to fill the lemon juice — let go in the green!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 560, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 575);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.glasses} glasses`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Lemonade!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, setHold, stopPour, stirTap, newGlass };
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
  ctx.fillText('🍋', 420 + Math.sin(t * 2) * 10, 330);
  ctx.fillText('🥤', 640, 330);
  ctx.fillText('🥄', 860 - Math.sin(t * 2) * 10, 330);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 620);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Make lemonade and sell it',
  desc: 'Make lemonade and sell it',
  music: 'menu',
  labels: { a: 'HOLD!', b: 'STIR!' },
  options: [],
  howto: `<ul><li><b>SQUEEZE:</b> HOLD the big SQUEEZE button (or the lemon) to fill the juice meter — let go in the <b>GREEN zone</b>!</li><li><b>POUR:</b> tap STOP when the moving marker is in the <b>GREEN zone</b> to pour without spilling.</li><li><b>STIR:</b> tap the spoon <b>5 times fast</b> to stir it all together!</li><li>Each finished glass scores a <b>+25 bonus</b>. Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
