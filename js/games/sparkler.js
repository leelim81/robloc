// REBUILT 2026-12-07 (w4-nature): HOLD — plays like the real activity.
//   sparkler Sparkler 🎇 ✨ #3b0764 #6b21a8 10
//   Wave a sparkler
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
  const FILL_T = 1.7 * SLOW;
  const S = {
    phase: 'intro', t: 0, round: 1, fill: 0, holding: false,
    center: 0.68, points: 0, bestPoints: 0, perfects: 0, goods: 0, spills: 0,
    judged: false, pauseT: 0, msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newRound() {
    S.center = 0.6 + Math.random() * 0.16;
    S.fill = 0; S.holding = false; S.judged = false; S.pauseT = 0;
  }
  function release() {
    if (S.phase !== 'play' || S.judged) return;
    S.judged = true; S.pauseT = 0; S.holding = false;
    const d = Math.abs(S.fill - S.center);
    if (S.fill > 0.95) {
      S.spills++;
      say('TOO MUCH! IT FIZZLED!', '#fca5a5'); audio.play('aww');
    } else if (d <= 0.06) {
      S.points += PERFECT; S.perfects++;
      say('PERFECT! +' + PERFECT, '#facc15'); audio.play('badge');
      fx.confetti(640, 300, 30);
    } else if (d <= 0.13) {
      S.points += GOOD; S.goods++;
      say('GOOD! +' + GOOD, '#a3e635'); audio.play('point');
    } else {
      S.spills++;
      say('TOO LITTLE! IT WENT OUT!', '#fca5a5'); audio.play('aww');
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
  }
  function releaseAt(v) { S.fill = v; release(); }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'SPARKLER STAR!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Perfect: <b>${S.perfects}</b>`, `Good: <b>${S.goods}</b>`, `Spills: <b>${S.spills}</b>`, `Rounds: <b>${D.items}</b>`],
      match: { game: 'sparkler', difficulty: options.difficulty, won: win, points: S.points, hits: S.perfects + S.goods, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'sparkler') { S.labelKey = 'sparkler'; input.setLabels('HOLD!', 'HOLD!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    if (S.judged) {
      S.pauseT += dt;
      if (S.pauseT > 0.7) {
        S.round++;
        if (S.round > D.items) endGame(); else newRound();
      }
      return;
    }
    // hold A (or tap the big button to start, tap again to let go) to fill
    if (input.a.down || S.holding) {
      S.fill += dt / FILL_T;
      if (S.fill >= 1) { S.fill = 1; release(); }
    }
    if (input.a.released && S.fill > 0.02) release();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#6b21a8');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '30px serif'; ctx.textAlign = 'center';
    ctx.fillText('✦', 200, 130); ctx.fillText('✦', 1050, 150); ctx.fillText('✦', 640, 100);
    ctx.fillText('✦', 900, 600); ctx.fillText('✦', 350, 620);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎇 Sparkler 🎇', 640, 52);
    // the fill meter (vertical)
    const mx0 = 560, mw = 160, my0 = 150, mh = 340;
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, mx0 - 16, my0 - 16, mw + 32, mh + 32, 22); ctx.fill();
    ctx.fillStyle = '#334155'; rrect(ctx, mx0, my0, mw, mh, 16); ctx.fill();
    const gy = my0 + (1 - (S.center + 0.13)) * mh, gh = 0.26 * mh;
    ctx.fillStyle = '#22c55e'; rrect(ctx, mx0, gy, mw, gh, 12); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, mx0, my0 + (1 - (S.center + 0.06)) * mh, mw, 0.12 * mh, 8); ctx.fill();
    const fh = S.fill * mh;
    ctx.fillStyle = S.fill > 0.95 ? '#ef4444' : '#f97316'; rrect(ctx, mx0, my0 + mh - fh, mw, fh, 12); ctx.fill();
    ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎇', mx0 + mw / 2, my0 - 52);
    ctx.font = '70px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const sparks = Math.round(S.fill * 12);
    for (let i = 0; i < sparks; i++) {
      const a = (i / 12) * Math.PI * 2 + S.t * 2;
      ctx.fillText('✨', mx0 + mw / 2 + Math.cos(a) * 110, my0 - 52 + Math.sin(a) * 30);
    }
    // big hold button
    ctx.fillStyle = S.holding ? '#dc2626' : '#16a34a'; rrect(ctx, 440, 530, 400, 110, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 440, 530, 400, 55, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('HOLD!', 640, 587);
    hit(440, 530, 400, 110, () => { if (S.holding) release(); else S.holding = true; });
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Round: ${Math.min(S.round, D.items)} / ${D.items}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Perfect ${S.perfects} · Good ${S.goods} · Spill ${S.spills}`, 974, 52);
    fx.draw(ctx);
    if (S.phase === 'play' && S.round === 1 && !S.judged && S.t < 5) {
      ctx.font = '800 17px Nunito';
      const text = 'Hold to light it — let go inside the green zone!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 280, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 280, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Sparkler!', 640, 280, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__sparkler'] = { S, D, release, releaseAt, goal: GOAL };
  audio.setCrowd(0.12);
  return { update, draw };
}


function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#6b21a8');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🎇', 640, 340);
  ctx.font = '110px serif'; ctx.fillText('✨', 300, 200); ctx.fillText('✨', 980, 220);
  ctx.restore();
}

export default {
  id: 'sparkler',
  title: 'Sparkler',
  tagline: 'Wave a sparkler',
  desc: 'Wave a sparkler',
  music: 'menu',
  labels: { a: 'HOLD!', b: 'HOLD!' },
  options: [],
  howto: `<ul><li><b>Hold A</b> (or tap HOLD to start) to light your sparkler — watch the spark meter fill up!</li><li><b>Let go</b> (tap HOLD again) when the sparks are in the <b>green zone</b> — a perfect sparkle!</li><li><b>Yellow middle = PERFECT</b> (+10), green = GOOD (+5). Fill it too far and it fizzles out!</li><li>Light enough sparklers in 10 tries to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
