// REBUILT 2026-12-07 (w4-nature): STACK — plays like the real activity.
//   snowman Snowman ⛄ ❄️ #134e4a #0f766e 10
//   Build a snowman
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
  const BASE_Y = 660;
  const PH = 56;
  const S = {
    phase: 'intro', t: 0, drop: 1, px: 640, pdir: 1, pw: 280,
    stack: [], lives: 3, points: 0, bestPoints: 0, perfects: 0, goods: 0, misses: 0,
    msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function speed() { return (options.boost ? 300 : options.tough ? 560 : 420) / SLOW + S.stack.length * 18; }
  function topX() { return S.stack.length ? S.stack[S.stack.length - 1].x : 640; }
  function topW() { return S.stack.length ? S.stack[S.stack.length - 1].w : 280; }
  function dropPiece() {
    if (S.phase !== 'play') return;
    const cx = topX(), cw = topW();
    const off = Math.abs(S.px - cx);
    const y = BASE_Y - (S.stack.length + 1) * PH;
    if (off < 14) {
      S.stack.push({ x: cx, w: cw, y });
      S.points += PERFECT; S.perfects++;
      say('PERFECT! +' + PERFECT, '#facc15'); audio.play('badge');
      fx.confetti(S.px, y, 24);
    } else if (off < cw) {
      const nw = cw - off;
      const finalX = (S.px + cx) / 2;
      S.stack.push({ x: finalX, w: nw, y });
      S.points += GOOD; S.goods++;
      say('GOOD! +' + GOOD, '#a3e635'); audio.play('point');
    } else {
      S.lives--; S.misses++;
      say('MISSED! ' + S.lives + ' lives left', '#fca5a5'); audio.play('aww');
      if (S.lives <= 0) { endGame(); return; }
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    S.drop++;
    S.pw = S.stack.length ? S.stack[S.stack.length - 1].w : 280;
    if (S.drop > D.items) endGame();
  }
  function dropPerfect() { S.px = topX(); dropPiece(); }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'SNOWMAN CHAMP!' : 'TOWER FELL!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Perfect: <b>${S.perfects}</b>`, `Good: <b>${S.goods}</b>`, `Missed: <b>${S.misses}</b>`, `Height: <b>${S.stack.length}</b>`],
      match: { game: 'snowman', difficulty: options.difficulty, won: win, points: S.points, hits: S.perfects + S.goods, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'snowman') { S.labelKey = 'snowman'; input.setLabels('DROP!', 'DROP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    if (input.a.pressed || input.b.pressed) dropPiece();
    S.px += S.pdir * speed() * dt;
    const half = S.pw / 2;
    if (S.px > 1210 - half) { S.px = 1210 - half; S.pdir = -1; }
    if (S.px < 70 + half) { S.px = 70 + half; S.pdir = 1; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, 640, 1280, 80);
    ctx.font = '70px serif'; ctx.textAlign = 'center';
    ctx.fillText('🎄', 110, 630); ctx.fillText('🎄', 1170, 630);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⛄ Snowman ⛄', 640, 52);
    // ground
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, BASE_Y + 4, 1280, 60);
    // the stack
    for (const p of S.stack) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(p.x, p.y + PH / 2, p.w / 2, PH / 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + PH / 2, p.w / 2, PH / 2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // the sliding piece
    if (S.phase === 'play') {
      const y = BASE_Y - (S.stack.length + 1) * PH;
      const y2 = BASE_Y - (S.stack.length + 1) * PH;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(S.px, y2 + PH / 2, S.pw / 2, PH / 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(S.px, y2 + PH / 2, S.pw / 2, PH / 2, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('👀', S.px, y2 + PH / 2);
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.fillRect(topX() - 2, y + PH + 4, 4, BASE_Y - y - PH);
      hit(0, 0, 1280, 720, () => dropPiece());
    }
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Drop: ${Math.min(S.drop, D.items)} / ${D.items}   Lives: ${'❤️'.repeat(Math.max(0, S.lives))}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Perfect ${S.perfects} · Good ${S.goods} · Miss ${S.misses}`, 974, 52);
    fx.draw(ctx);
    if (S.phase === 'play' && S.drop === 1 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap to drop the snowball right on top of the last one!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.stack.length} high`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Snowman!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__snowman'] = { S, D, dropPiece, dropPerfect, goal: GOAL, topX, topW };
  audio.setCrowd(0.12);
  return { update, draw };
}


function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('⛄', 640, 360);
  ctx.font = '110px serif'; ctx.fillText('❄️', 300, 200); ctx.fillText('❄️', 980, 220);
  ctx.restore();
}

export default {
  id: 'snowman',
  title: 'Snowman',
  tagline: 'Build a snowman',
  desc: 'Build a snowman',
  music: 'menu',
  labels: { a: 'DROP!', b: 'DROP!' },
  options: [],
  howto: `<ul><li>A snowball slides back and forth above your snowman — <b>tap anywhere</b> (or press A) to drop it!</li><li><b>Drop it right on top</b> of the last ball: dead centre is PERFECT (+10) and keeps the ball big!</li><li>A wonky drop <b>shrinks the ball</b> — drop it right off the tower and you lose a life!</li><li>Stack enough snowballs in 10 drops to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
