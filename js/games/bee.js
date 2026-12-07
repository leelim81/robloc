// REBUILT 2026-12-07 (w4-nature): CATCH — plays like the real activity.
//   bee Bee 🐝 🌼 #4a044e #701a75 10
//   Be a bee and make honey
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
    cx: 640, cy: 360, spawned: 0, spawnT: 0, msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  let items = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function spawn() {
    const good = Math.random() < 0.75;
    items.push({
      x: 90 + Math.random() * 1100, y: -40,
      vy: (150 * (0.85 + Math.random() * 0.4)) / SLOW,
      drift: (Math.random() - 0.5) * 60, rot: Math.random() * 6.28,
      good, got: false,
    });
    S.spawned++;
  }
  function moveTo(x, y) { S.cx = clamp(x, 70, 1210); S.cy = clamp(y, 120, 680); }
  function updateItems(dt) {
    for (const it of items) {
      it.y += it.vy * dt;
      it.x += Math.sin(S.t * 1.6 + it.rot) * it.drift * dt;
      it.x = clamp(it.x, 50, 1230);
      const dx = Math.abs(S.cx - it.x), dy = Math.abs(S.cy - it.y);
      const near = Math.hypot(dx, dy) < 85;
      if (!it.got && near) {
        it.got = true;
        if (it.good) {
          S.caught++; S.points += PTS;
          say('POLLEN! +' + PTS, '#a3e635'); audio.play('point');
          fx.confetti(it.x, it.y, 26);
        } else {
          S.bad++; S.points = Math.max(0, S.points - PTS);
          say('OUCH! SPIDER! -' + PTS, '#fca5a5'); audio.play('aww');
        }
        if (S.points > S.bestPoints) S.bestPoints = S.points;
      }
    }
    items = items.filter(it => !it.got && it.y < 740);
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.caught >= D.target;
    say(win ? 'HONEY CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.caught >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.caught} CAUGHT · GOAL ${D.target}`,
      stats: [`Caught: <b>${S.caught}</b>`, `Points: <b>${S.points}</b>`, `Ouch: <b>${S.bad}</b>`, `Items: <b>${D.items}</b>`],
      match: { game: 'bee', difficulty: options.difficulty, won: win, points: S.points, hits: S.caught, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    if (S.labelKey !== 'bee') { S.labelKey = 'bee'; input.setLabels('BUZZ!', 'BUZZ!'); }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.cx = clamp(S.cx + input.mx * 560 * dt, 70, 1210);
    S.cy = clamp(S.cy + input.my * 560 * dt, 120, 680);
    S.spawnT += dt;
    if (S.spawnT > 0.9 && S.spawned < D.items) { S.spawnT = 0; spawn(); }
    updateItems(dt);
    if (S.spawned >= D.items && items.length === 0) endGame();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#4a044e'); bg.addColorStop(1, '#701a75');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.font = '90px serif'; ctx.textAlign = 'center';
    ctx.fillText('🌻', 120, 660); ctx.fillText('🌷', 1160, 660);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.font = '60px serif';
    ctx.fillText('☁️', 300, 130); ctx.fillText('☁️', 950, 110);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🐝 Bee 🐝', 640, 52);
    for (const it of items) {
      ctx.font = '54px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.good ? '🌼' : '🕷️', it.x, it.y);
    }
    ctx.font = '92px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🐝', S.cx, S.cy);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Caught: ${S.caught}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Ouch: ${S.bad}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Left to fall: ${D.items - S.spawned + items.length}`, 974, 52);
    fx.draw(ctx);
    if (S.phase === 'play' && S.caught === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Fly your bee into the flowers to collect pollen!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.caught} caught`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Bee!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__bee'] = { S, D, items: () => items, moveTo,
    catchNext() {
      let best = null, bestY = -1;
      for (const it of items) if (it.good && !it.got && it.y > bestY) { bestY = it.y; best = it; }
      if (best) moveTo(best.x, best.y);
      return !!best;
    } };
  audio.setCrowd(0.12);
  return { update, draw };
}


function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#4a044e'); bg.addColorStop(1, '#701a75');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🐝', 640 + Math.sin(t * 2) * 60, 340);
  ctx.font = '110px serif'; ctx.fillText('🌼', 300, 200); ctx.fillText('🌸', 980, 220);
  ctx.restore();
}

export default {
  id: 'bee',
  title: 'Bee',
  tagline: 'Be a bee and make honey',
  desc: 'Be a bee and make honey',
  music: 'menu',
  labels: { a: 'BUZZ!', b: 'BUZZ!' },
  options: [],
  howto: `<ul><li><b>Fly your bee</b> with the joystick or arrow keys — up, down, left, right!</li><li><b>Collect flowers</b> 🌼 for pollen — each one is +10 honey points!</li><li><b>Don't touch spiders</b> 🕷️ — they bite! A spider costs you 10 points.</li><li>Collect enough flowers to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
