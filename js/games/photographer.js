// REBUILT 2026-12-07 (w4-nature): TIMING — plays like the real activity.
//   photographer Photographer 📸 🦋 #422006 #713f12 10
//   Take photos and make a picture book
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 6, items: 10 },
  pro: { target: 7, items: 10 },
  legend: { target: 8, items: 10 },
  boost: { target: 5, items: 9 },
  tough: { target: 9, items: 10 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));


function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const SLOW = options.power === 'speed' ? 1.35 : 1;
  const PERFECT = Math.round(10 * PWR);
  const GOOD = Math.round(5 * PWR);
  const GOAL = D.target * 10;
  const SPEED = (options.boost ? 1.15 : options.tough ? 2.3 : options.legend ? 1.9 : 1.5) / SLOW;
  const HW = options.boost ? 0.15 : options.tough ? 0.09 : 0.12;
  const S = {
    phase: 'intro', t: 0, round: 1, p: 0, dir: 1, center: 0.5,
    points: 0, bestPoints: 0, perfects: 0, goods: 0, misses: 0,
    judged: false, pauseT: 0, msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newRound() {
    S.center = 0.25 + Math.random() * 0.5;
    S.p = Math.random(); S.dir = Math.random() < 0.5 ? 1 : -1;
    S.judged = false; S.pauseT = 0;
  }
  function judge() {
    if (S.phase !== 'play' || S.judged) return;
    S.judged = true; S.pauseT = 0;
    const d = Math.abs(S.p - S.center);
    if (d <= 0.05) {
      S.points += PERFECT; S.perfects++;
      say('PERFECT! +' + PERFECT, '#facc15'); audio.play('badge');
      fx.confetti(640, 380, 30);
    } else if (d <= HW) {
      S.points += GOOD; S.goods++;
      say('GOOD! +' + GOOD, '#a3e635'); audio.play('point');
    } else {
      S.misses++;
      say('BLURRY PHOTO!', '#fca5a5'); audio.play('aww');
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
  }
  function hitPerfect() { S.p = S.center; judge(); }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'PHOTO STAR!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Perfect: <b>${S.perfects}</b>`, `Good: <b>${S.goods}</b>`, `Missed: <b>${S.misses}</b>`, `Rounds: <b>${D.items}</b>`],
      match: { game: 'photographer', difficulty: options.difficulty, won: win, points: S.points, hits: S.perfects + S.goods, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'photographer') { S.labelKey = 'photographer'; input.setLabels('SNAP PHOTO!', 'SNAP PHOTO!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    if (input.a.pressed || input.b.pressed) judge();
    if (S.judged) {
      S.pauseT += dt;
      if (S.pauseT > 0.7) {
        S.round++;
        if (S.round > D.items) endGame(); else newRound();
      }
      return;
    }
    S.p += S.dir * SPEED * dt;
    if (S.p > 1) { S.p = 1; S.dir = -1; }
    if (S.p < 0) { S.p = 0; S.dir = 1; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#422006'); bg.addColorStop(1, '#713f12');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 640, 1280, 80);
    ctx.font = '70px serif'; ctx.textAlign = 'center';
    ctx.fillText('🌸', 120, 630); ctx.fillText('🌼', 1160, 630);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.font = '60px serif';
    ctx.fillText('☀️', 1100, 130);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('📸 Photographer 📸', 640, 52);
    // the timing bar
    const bx = 190, bw = 900, by = 400, bh = 64;
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, bx - 14, by - 14, bw + 28, bh + 28, 20); ctx.fill();
    ctx.fillStyle = '#334155'; rrect(ctx, bx, by, bw, bh, 14); ctx.fill();
    const gx = bx + (S.center - HW) * bw, gw = HW * 2 * bw;
    ctx.fillStyle = '#22c55e'; rrect(ctx, gx, by, gw, bh, 14); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, bx + (S.center - 0.05) * bw, by, 0.1 * bw, bh, 8); ctx.fill();
    const mx = bx + S.p * bw;
    ctx.fillStyle = '#fff'; rrect(ctx, mx - 8, by - 26, 16, bh + 52, 8); ctx.fill();
    ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('📸', mx, by - 62);
    ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🦋', bx + S.center * bw, by - 62);
    ctx.font = '80px serif'; ctx.fillText('📸', 120, by + 32);
    hit(bx - 14, by - 90, bw + 28, bh + 180, () => judge());
    // big action button
    ctx.fillStyle = '#16a34a'; rrect(ctx, 490, 520, 300, 100, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 490, 520, 300, 50, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SNAP PHOTO!', 640, 572);
    hit(490, 520, 300, 100, () => judge());
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Round: ${Math.min(S.round, D.items)} / ${D.items}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Perfect ${S.perfects} · Good ${S.goods} · Miss ${S.misses}`, 974, 52);
    fx.draw(ctx);
    if (S.phase === 'play' && S.round === 1 && !S.judged && S.t < 5) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap SNAP PHOTO! when the marker is in the green zone!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 280, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 280, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Photographer!', 640, 280, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__photographer'] = { S, D, judge, hitPerfect, goal: GOAL };
  audio.setCrowd(0.12);
  return { update, draw };
}


function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#422006'); bg.addColorStop(1, '#713f12');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('📸', 640, 340);
  ctx.font = '110px serif'; ctx.fillText('🦋', 300, 200); ctx.fillText('🌸', 980, 220);
  ctx.restore();
}

export default {
  id: 'photographer',
  title: 'Photographer',
  tagline: 'Take photos and make a picture book',
  desc: 'Take photos and make a picture book',
  music: 'menu',
  labels: { a: 'SNAP PHOTO!', b: 'SNAP PHOTO!' },
  options: [],
  howto: `<ul><li>A butterfly 🦋 sits in front of your camera — watch the <b>focus marker</b> slide along the bar.</li><li><b>Tap SNAP PHOTO!</b> (or press A) when the marker is in the <b>green zone</b> — the photo is in focus!</li><li><b>Yellow middle = PERFECT</b> (+10), green = GOOD (+5), anywhere else = a blurry photo!</li><li>Score enough points in 10 photos to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
