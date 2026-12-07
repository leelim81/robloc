// REBUILT 2026-12-07 (w4-nature): CATCH-TAP — plays like the real activity.
//   umbrella Umbrella ☂️ 💧 #0f172a #334155 10
//   Stay dry under an umbrella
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
  const PTS = Math.round(10 * PWR);
  const S = {
    phase: 'intro', t: 0, caught: 0, bad: 0, points: 0, bestPoints: 0,
    spawned: 0, spawnT: 0, msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  let items = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function spawn() {
    const good = Math.random() < 0.75;
    items.push({
      x: 90 + Math.random() * 1100, y: -40,
      vy: 220 / SLOW,
      drift: (Math.random() - 0.5) * 40, rot: Math.random() * 6.28,
      good, got: false, born: S.t,
    });
    S.spawned++;
  }
  function tapItem(it) {
    if (S.phase !== 'play' || it.got) return;
    it.got = true;
    if (it.good) {
      S.caught++; S.points += PTS;
      say('CAUGHT! +' + PTS, '#a3e635'); audio.play('point');
      fx.confetti(it.x, it.y, 26);
    } else {
      S.bad++; S.points = Math.max(0, S.points - PTS);
      say('OUCH! HAIL! -' + PTS, '#fca5a5'); audio.play('aww');
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
  }
  function popGood() {
    let best = null;
    for (const it of items) if (it.good && !it.got && (!best || it.y > best.y)) best = it;
    if (best) tapItem(best);
    return !!best;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.caught >= D.target;
    say(win ? 'STAYED DRY!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.caught >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.caught} CAUGHT · GOAL ${D.target}`,
      stats: [`Caught: <b>${S.caught}</b>`, `Points: <b>${S.points}</b>`, `Ouch: <b>${S.bad}</b>`, `Items: <b>${D.items}</b>`],
      match: { game: 'umbrella', difficulty: options.difficulty, won: win, points: S.points, hits: S.caught, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'umbrella') { S.labelKey = 'umbrella'; input.setLabels('PING!', 'PING!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.spawnT += dt;
    if (S.spawnT > 0.8 && S.spawned < D.items) { S.spawnT = 0; spawn(); }
    for (const it of items) {
      it.y += it.vy * dt;
      it.x += Math.sin(S.t * 1.6 + it.rot) * it.drift * dt;
      it.x = clamp(it.x, 50, 1230);
    }
    items = items.filter(it => !it.got && it.y < 740);
    if (S.spawned >= D.items && items.length === 0) endGame();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#334155');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.font = '70px serif'; ctx.textAlign = 'center';
    ctx.fillText('☁️', 300, 130); ctx.fillText('☁️', 950, 110);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, 660, 1280, 60);
    ctx.font = '50px serif'; ctx.fillText('🌧️', 120, 640); ctx.fillText('🌧️', 1160, 640);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('☂️ Umbrella ☂️', 640, 52);
    for (const it of items) {
      ctx.font = '54px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.good ? '💧' : '🧊', it.x, it.y);
      hit(it.x - 42, it.y - 42, 84, 84, () => tapItem(it));
    }
    ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧒', 640, 600);
    ctx.font = '120px serif'; ctx.fillText('☂️', 640, 520);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Caught: ${S.caught}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Ouch: ${S.bad}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Left: ${D.items - S.spawned + items.length}`, 974, 52);
    fx.draw(ctx);
    if (S.phase === 'play' && S.caught === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the drops to catch them on your umbrella!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.caught} caught`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Umbrella!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__umbrella'] = { S, D, items: () => items, tapItem, popGood };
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
  ctx.fillText('☂️', 640, 340);
  ctx.font = '110px serif'; ctx.fillText('💧', 300, 200); ctx.fillText('💧', 980, 220);
  ctx.restore();
}

export default {
  id: 'umbrella',
  title: 'Umbrella',
  tagline: 'Stay dry under an umbrella',
  desc: 'Stay dry under an umbrella',
  music: 'menu',
  labels: { a: 'PING!', b: 'PING!' },
  options: [],
  howto: `<ul><li><b>Raindrops</b> 💧 fall towards you — <b>tap them</b> to catch them on your umbrella!</li><li>Each drop you catch is +10. Keep yourself dry!</li><li><b>Don't tap the hailstones</b> 🧊 — they are hard and cold! Hail costs you 10 points.</li><li>Catch enough drops to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
