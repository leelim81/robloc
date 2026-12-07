// REBUILT 2026-12-07 (w4-nature): TEND — plays like the real activity.
//   gardening Gardening 🌱 🌻 #082f49 #075985 10
//   Plant seeds and grow a garden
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
  const PTS = Math.round(15 * PWR);
  const HARVEST = Math.round(25 * PWR);
  const NEEDS = ['dry', 'weedy', 'ripe'];
  const NEED_E = { dry: '💧', weedy: '🌿', ripe: '🍅' };
  const ACT_E = { water: '💧', weed: '🌿', harvest: '🧺' };
  const ACT_NAME = { water: 'Water', weed: 'Weed', harvest: 'Harvest' };
  const RIGHT = { dry: 'water', weedy: 'weed', ripe: 'harvest' };
  const ROUNDS = 3;
  const S = {
    phase: 'intro', t: 0, round: 1, done: 0, wrong: 0, points: 0, bestPoints: 0,
    action: null, plants: [], msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newRound() {
    S.plants = [0, 1, 2].map(i => ({
      x: 340 + i * 300, y: 360, need: NEEDS[(Math.random() * 3) | 0], done: false,
      grow: 0.4 + Math.random() * 0.6,
    }));
    S.action = null;
  }
  function tendPlant(p) {
    if (S.phase !== 'play' || p.done) return;
    if (!S.action) { say('Pick a tool first!', '#fca5a5'); audio.play('tick'); return; }
    if (RIGHT[p.need] === S.action) {
      p.done = true;
      const ripe = p.need === 'ripe';
      S.done++; S.points += ripe ? HARVEST : PTS;
      say(ripe ? 'HARVESTED! +' + HARVEST : 'NICE! +' + PTS, '#a3e635'); audio.play('point');
      fx.confetti(p.x, p.y - 60, 24);
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      if (S.plants.every(x => x.done)) {
        if (S.round >= ROUNDS) endGame();
        else { S.round++; newRound(); say('NEW PLANTS!', '#fde68a'); }
      }
    } else {
      S.wrong++; S.points = Math.max(0, S.points - 5);
      say('WRONG TOOL! -5', '#fca5a5'); audio.play('aww');
    }
  }
  function doRight() {
    const p = S.plants.find(x => !x.done);
    if (!p) return false;
    S.action = RIGHT[p.need];
    tendPlant(p);
    return true;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.done >= D.target;
    say(win ? 'GARDEN HERO!' : 'GARDEN DONE', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.done >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.done} CARED FOR · GOAL ${D.target}`,
      stats: [`Cared for: <b>${S.done}</b>`, `Points: <b>${S.points}</b>`, `Wrong tool: <b>${S.wrong}</b>`],
      match: { game: 'gardening', difficulty: options.difficulty, won: win, points: S.points, hits: S.done, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'gardening') { S.labelKey = 'gardening'; input.setLabels('TEND!', 'TEND!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#082f49'); bg.addColorStop(1, '#075985');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.font = '70px serif'; ctx.textAlign = 'center';
    ctx.fillText('☀️', 1100, 130);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.font = '50px serif';
    ctx.fillText('☁️', 250, 130);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌱 Gardening 🌱', 640, 52);
    // soil bed
    ctx.fillStyle = '#5d4037'; rrect(ctx, 180, 470, 920, 60, 20); ctx.fill();
    ctx.fillStyle = '#4e342e'; rrect(ctx, 180, 500, 920, 30, 16); ctx.fill();
    for (const p of S.plants) {
      // plant
      ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const plantE = p.done ? '🌻' : (p.need === 'ripe' ? '🍅' : (p.need === 'dry' ? '🥀' : '🌱'));
      ctx.fillText(plantE, p.x, p.y);
      if (!p.done) {
        ctx.fillStyle = 'rgba(255,255,255,.95)';
        ctx.beginPath(); ctx.arc(p.x + 52, p.y - 62, 34, 0, Math.PI * 2); ctx.fill();
        ctx.font = '40px serif'; ctx.fillText(NEED_E[p.need], p.x + 52, p.y - 60);
      } else {
        ctx.font = '44px serif'; ctx.fillText('✅', p.x + 52, p.y - 62);
      }
      hit(p.x - 90, p.y - 90, 180, 200, () => tendPlant(p));
    }
    // action buttons
    ['water', 'weed', 'harvest'].forEach((a, i) => {
      const bx = 340 + i * 300;
      const sel = S.action === a;
      ctx.fillStyle = sel ? '#f59e0b' : '#16a34a'; rrect(ctx, bx - 130, 570, 260, 90, 22); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, bx - 130, 570, 260, 44, 22); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ACT_E[a] + ' ' + ACT_NAME[a], bx, 617);
      hit(bx - 130, 570, 260, 90, () => { S.action = a; audio.play('tick'); });
    });
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Cared for: ${S.done}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Round: ${S.round} / ${ROUNDS}`, 42, 66);
    fx.draw(ctx);
    if (S.phase === 'play' && S.done === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap a tool, then tap the plant that needs it!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 250, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 250, S.t, { size: 88, sub: `${S.done} cared for`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Gardening!', 640, 250, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__gardening'] = { S, D, doRight, tendPlant };
  audio.setCrowd(0.12);
  return { update, draw };
}


function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#082f49'); bg.addColorStop(1, '#075985');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🌱', 640, 360);
  ctx.font = '110px serif'; ctx.fillText('🌻', 300, 200); ctx.fillText('🍅', 980, 220);
  ctx.restore();
}

export default {
  id: 'gardening',
  title: 'Gardening',
  tagline: 'Plant seeds and grow a garden',
  desc: 'Plant seeds and grow a garden',
  music: 'menu',
  labels: { a: 'TEND!', b: 'TEND!' },
  options: [],
  howto: `<ul><li>Your plants need help! A <b>droopy plant</b> 🥀 needs water 💧, a <b>weedy plant</b> 🌱 needs weeding 🌿, a <b>ripe tomato</b> 🍅 needs harvesting 🧺.</li><li><b>Tap the tool first, then tap the plant</b> that needs it — the right tool is +15, a ripe harvest is +25!</li><li>The wrong tool is -5. Care for all 3 plants and new ones grow!</li><li>Care for enough plants to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
