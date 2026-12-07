// REBUILT 2026-12-07 (w4-nature): AIM — plays like the real activity.
//   snowball Snowball ❄️ ❄️ #3b0764 #6b21a8 10
//   Have a snowball fight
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
  const QUICK = Math.round(5 * PWR);
  const LIFE = (options.boost ? 1.6 : options.tough ? 1.0 : 1.3) * SLOW;
  const GAP = (options.boost ? 0.85 : options.tough ? 0.55 : 0.7);
  const S = {
    phase: 'intro', t: 0, hits: 0, quick: 0, bad: 0, missed: 0, points: 0, bestPoints: 0,
    goodSpawned: 0, badSpawned: 0, spawnT: 0, msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  let targets = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function spawn() {
    const wantGood = S.goodSpawned < D.items + 2;
    const good = wantGood ? (S.badSpawned >= 3 || Math.random() < 0.75) : false;
    if (good) S.goodSpawned++; else S.badSpawned++;
    targets.push({
      x: 110 + Math.random() * 1060, y: 130 + Math.random() * 480,
      good, born: S.t, life: LIFE * (0.9 + Math.random() * 0.3), got: false,
      wob: Math.random() * 6.28,
    });
  }
  function tapTarget(tg) {
    if (S.phase !== 'play' || tg.got) return;
    tg.got = true;
    if (tg.good) {
      const fast = S.t - tg.born < 0.45;
      S.hits++; S.points += PTS + (fast ? QUICK : 0);
      if (fast) S.quick++;
      say(fast ? 'QUICK! +' + (PTS + QUICK) : 'GOT IT! +' + PTS, '#a3e635'); audio.play('point');
      fx.confetti(tg.x, tg.y, 26);
    } else {
      S.bad++; S.points = Math.max(0, S.points - PTS);
      say('OUCH! ICE! -' + PTS, '#fca5a5'); audio.play('aww');
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
  }
  function hitGood() {
    let best = null;
    for (const tg of targets) {
      if (tg.good && !tg.got && (!best || (tg.born + tg.life) < (best.born + best.life))) best = tg;
    }
    if (best) tapTarget(best);
    return !!best;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.hits >= D.target;
    say(win ? 'SNOWBALL CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.hits >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.hits} HIT · GOAL ${D.target}`,
      stats: [`Hit: <b>${S.hits}</b>`, `Quick: <b>${S.quick}</b>`, `Points: <b>${S.points}</b>`, `Ouch: <b>${S.bad}</b>`, `Missed: <b>${S.missed}</b>`],
      match: { game: 'snowball', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'snowball') { S.labelKey = 'snowball'; input.setLabels('THROW!', 'THROW!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.spawnT += dt;
    if (S.spawnT > GAP && (S.goodSpawned < D.items + 2 || S.badSpawned < 3)) { S.spawnT = 0; spawn(); }
    for (const tg of targets) {
      if (!tg.got && S.t > tg.born + tg.life) { tg.got = true; tg.expired = true; if (tg.good) S.missed++; }
    }
    targets = targets.filter(tg => !tg.got);
    if (S.goodSpawned >= D.items + 2 && S.badSpawned >= 3 && targets.length === 0) endGame();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#6b21a8');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, 640, 1280, 80);
    ctx.font = '70px serif'; ctx.textAlign = 'center';
    ctx.fillText('🎄', 120, 630); ctx.fillText('🎄', 1160, 630);
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.font = '50px serif';
    ctx.fillText('❄️', 300, 130); ctx.fillText('❄️', 900, 110);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('❄️ Snowball ❄️', 640, 52);
    for (const tg of targets) {
      const age = S.t - tg.born;
      const left = 1 - age / tg.life;
      const bob = Math.sin(S.t * 3 + tg.wob) * 6;
      const r = 46;
      ctx.fillStyle = tg.good ? 'rgba(255,255,255,.92)' : 'rgba(15,23,42,.55)';
      ctx.beginPath(); ctx.arc(tg.x, tg.y + bob, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = tg.good ? '#facc15' : '#f87171'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(tg.x, tg.y + bob, r, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tg.good ? '❄️' : '🧊', tg.x, tg.y + bob + 2);
      ctx.fillStyle = 'rgba(255,255,255,.35)'; rrect(ctx, tg.x - 34, tg.y + bob + r + 6, 68, 8, 4); ctx.fill();
      ctx.fillStyle = tg.good ? '#4ade80' : '#f87171'; rrect(ctx, tg.x - 34, tg.y + bob + r + 6, 68 * clamp(left, 0, 1), 8, 4); ctx.fill();
      hit(tg.x - 52, tg.y - 52, 104, 104, () => tapTarget(tg));
    }
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Hit: ${S.hits}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Ouch: ${S.bad}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Missed: ${S.missed}`, 974, 52);
    fx.draw(ctx);
    if (S.phase === 'play' && S.hits === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the snowflakes fast — never tap the ice shards!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.hits} hit`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Snowball!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__snowball'] = { S, D, targets: () => targets, tapTarget, hitGood };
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
  ctx.fillText('❄️', 640, 360);
  ctx.font = '110px serif'; ctx.fillText('⛄', 300, 220); ctx.fillText('⛄', 980, 220);
  ctx.restore();
}

export default {
  id: 'snowball',
  title: 'Snowball',
  tagline: 'Have a snowball fight',
  desc: 'Have a snowball fight',
  music: 'menu',
  labels: { a: 'THROW!', b: 'THROW!' },
  options: [],
  howto: `<ul><li><b>Snowflakes</b> ❄️ pop up in the snow — <b>tap them fast</b> to catch them!</li><li>Each snowflake is +10, and a super-fast tap is +15!</li><li><b>Don't tap the ice shards</b> 🧊 — they are sharp! An ice shard costs you 10 points.</li><li>Tap enough snowflakes to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
