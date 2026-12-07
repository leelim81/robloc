// REBUILT 2026-12-07 (w4-nature): CATCH — plays like the real activity.
//   octopus Octopus 🐙 🐚 #14532d #166534 10
//   Be an octopus with eight arms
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
      vy: (170 * (0.85 + Math.random() * 0.4)) / SLOW,
      drift: (Math.random() - 0.5) * 70, rot: Math.random() * 6.28,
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
      const near = Math.hypot(dx, dy) < 90;
      if (!it.got && near) {
        it.got = true;
        if (it.good) {
          S.caught++; S.points += PTS;
          say('SHELL! + +' + PTS, '#a3e635'); audio.play('point');
          fx.confetti(it.x, it.y, 26);
        } else {
          S.bad++; S.points = Math.max(0, S.points - PTS);
          say('OUCH! JELLYFISH! -' + PTS, '#fca5a5'); audio.play('aww');
        }
        if (S.points > S.bestPoints) S.bestPoints = S.points;
      }
    }
    items = items.filter(it => !it.got && it.y < 740);
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.caught >= D.target;
    say(win ? 'OCTOPUS CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.caught >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.caught} CAUGHT · GOAL ${D.target}`,
      stats: [`Caught: <b>${S.caught}</b>`, `Points: <b>${S.points}</b>`, `Ouch: <b>${S.bad}</b>`, `Items: <b>${D.items}</b>`],
      match: { game: 'octopus', difficulty: options.difficulty, won: win, points: S.points, hits: S.caught, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    if (S.labelKey !== 'octopus') { S.labelKey = 'octopus'; input.setLabels('GRAB!', 'GRAB!'); }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.cx = clamp(S.cx + input.mx * 540 * dt, 70, 1210);
    S.cy = clamp(S.cy + input.my * 540 * dt, 120, 680);
    S.spawnT += dt;
    if (S.spawnT > 0.9 && S.spawned < D.items) { S.spawnT = 0; spawn(); }
    updateItems(dt);
    if (S.spawned >= D.items && items.length === 0) endGame();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#14532d'); bg.addColorStop(1, '#166534');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, 660, 1280, 60);
    ctx.font = '70px serif'; ctx.textAlign = 'center';
    ctx.fillText('🪸', 100, 660); ctx.fillText('🪨', 1180, 660);
    ctx.font = '44px serif'; ctx.fillText('🫧', 300, 140); ctx.fillText('🫧', 900, 100); ctx.fillText('🫧', 640, 90);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🐙 Octopus 🐙', 640, 52);
    for (const it of items) {
      ctx.font = '54px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.good ? '🐚' : '🪼', it.x, it.y);
    }
    ctx.font = '96px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🐙', S.cx, S.cy);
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
      const text = 'Swim your octopus into the shells to grab them!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.caught} caught`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Octopus!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__octopus'] = { S, D, items: () => items, moveTo,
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
  bg.addColorStop(0, '#14532d'); bg.addColorStop(1, '#166534');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🐙', 640, 380);
  ctx.font = '110px serif'; ctx.fillText('🐚', 300, 220); ctx.fillText('🐚', 980, 220);
  ctx.restore();
}

export default {
  id: 'octopus',
  title: 'Octopus',
  tagline: 'Be an octopus with eight arms',
  desc: 'Be an octopus with eight arms',
  music: 'menu',
  labels: { a: 'GRAB!', b: 'GRAB!' },
  options: [],
  howto: `<ul><li><b>Swim your octopus</b> with the joystick or arrow keys — anywhere in the sea!</li><li><b>Grab shells</b> 🐚 with your eight arms — each one is +10!</li><li><b>Don't touch jellyfish</b> 🪼 — they sting! A jellyfish costs you 10 points.</li><li>Grab enough shells to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
