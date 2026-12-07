// REBUILT 2026-12-07 (w4-nature): DRESS — plays like the real activity.
//   sunglasses Sunglasses 😎 😎 #0f172a #334155 10
//   Wear cool sunglasses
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
  const BONUS = Math.round(25 * PWR);
  const GOAL = D.target * 20;
  const OCCASIONS = [{"name": "Beach Day!", "emoji": "\u2600\ufe0f", "items": [{"e": "\ud83d\ude0e", "fit": true}, {"e": "\ud83e\ude74", "fit": true}, {"e": "\ud83e\udde2", "fit": true}, {"e": "\ud83e\udde3", "fit": false}, {"e": "\ud83e\udde4", "fit": false}, {"e": "\ud83d\udc62", "fit": false}]}, {"name": "Snow Day!", "emoji": "\u2744\ufe0f", "items": [{"e": "\ud83e\udde3", "fit": true}, {"e": "\ud83e\udde4", "fit": true}, {"e": "\ud83d\udc62", "fit": true}, {"e": "\ud83d\ude0e", "fit": false}, {"e": "\ud83e\ude74", "fit": false}, {"e": "\ud83e\ude73", "fit": false}]}, {"name": "Fancy Party!", "emoji": "\ud83c\udf89", "items": [{"e": "\ud83d\udc54", "fit": true}, {"e": "\ud83d\udc57", "fit": true}, {"e": "\ud83d\udc60", "fit": true}, {"e": "\ud83e\udde2", "fit": false}, {"e": "\ud83e\ude74", "fit": false}, {"e": "\ud83c\udf02", "fit": false}]}, {"name": "Rainy Day!", "emoji": "\ud83c\udf27\ufe0f", "items": [{"e": "\u2602\ufe0f", "fit": true}, {"e": "\ud83e\udde5", "fit": true}, {"e": "\ud83d\udc62", "fit": true}, {"e": "\ud83d\ude0e", "fit": false}, {"e": "\ud83e\ude74", "fit": false}, {"e": "\ud83e\udde2", "fit": false}]}];
  const S = {
    phase: 'intro', t: 0, outfit: 0, worn: [], right: 0, wrong: 0, totalRight: 0,
    points: 0, bestPoints: 0, msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function cur() { return OCCASIONS[S.outfit % OCCASIONS.length]; }
  function wearItem(it) {
    if (S.phase !== 'play') return;
    if (S.worn.includes(it.e)) { say('ALREADY WEARING IT!', '#fca5a5'); return; }
    if (S.worn.length >= 4) { say('THAT IS ENOUGH! TAP DONE!', '#fca5a5'); audio.play('tick'); return; }
    S.worn.push(it.e);
    if (it.fit) {
      S.right++; S.totalRight++; S.points += PTS;
      say('PERFECT PICK! +' + PTS, '#a3e635'); audio.play('point');
      fx.confetti(640, 300, 20);
    } else {
      S.wrong++; S.points = Math.max(0, S.points - 5);
      say('NOPE! -5', '#fca5a5'); audio.play('aww');
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
  }
  function doneOutfit() {
    if (S.phase !== 'play') return;
    if (S.right >= 3) {
      S.points += BONUS;
      say('GREAT OUTFIT! +' + BONUS, '#facc15'); audio.play('badge');
      fx.confetti(640, 300, 40);
    } else {
      say('HMM... TRY THE NEXT ONE!', '#fca5a5');
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    S.outfit++;
    S.worn = []; S.right = 0;
    if (S.outfit >= 3) endGame();
  }
  function dressRight() {
    for (const it of cur().items) if (it.fit && !S.worn.includes(it.e)) wearItem(it);
    doneOutfit();
    return true;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'FASHION STAR!' : 'SHOW OVER!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Great picks: <b>${S.totalRight}</b>`, `Wrong picks: <b>${S.wrong}</b>`, `Outfits: <b>${Math.min(S.outfit, 3)}</b>`],
      match: { game: 'sunglasses', difficulty: options.difficulty, won: win, points: S.points, hits: S.totalRight, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'sunglasses') { S.labelKey = 'sunglasses'; input.setLabels('DRESS!', 'DRESS!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#334155');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.font = '70px serif'; ctx.textAlign = 'center';
    ctx.fillText('👗', 120, 220); ctx.fillText('👔', 1160, 220);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('😎 Sunglasses 😎', 640, 52);
    const o = cur();
    // occasion banner
    ctx.fillStyle = 'rgba(15,23,42,.9)'; rrect(ctx, 380, 92, 520, 56, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "30px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(o.emoji + ' ' + o.name + '  (outfit ' + (S.outfit + 1) + ' of 3)', 640, 120);
    // the character
    ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧒', 640, 300);
    // worn items around the character
    S.worn.forEach((e, i) => {
      ctx.font = '56px serif';
      ctx.fillText(e, 480 + i * 110, 180);
    });
    // the rack: 6 items
    o.items.forEach((it, i) => {
      const bx = 190 + i * 170, by = 470;
      const worn = S.worn.includes(it.e);
      ctx.fillStyle = worn ? 'rgba(34,197,94,.5)' : 'rgba(255,255,255,.92)';
      rrect(ctx, bx, by, 140, 140, 18); ctx.fill();
      ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.e, bx + 70, by + 70);
      hit(bx, by, 140, 140, () => wearItem(it));
    });
    // DONE button
    ctx.fillStyle = '#16a34a'; rrect(ctx, 520, 630, 240, 70, 20); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 520, 630, 240, 34, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DONE! ✅', 640, 666);
    hit(520, 630, 240, 70, () => doneOutfit());
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Great picks: ${S.right}   Wrong: ${S.wrong}`, 42, 66);
    fx.draw(ctx);
    if (S.phase === 'play' && S.outfit === 0 && S.worn.length === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Pick clothes that fit the day, then tap DONE!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 420, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 435);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 250, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 250, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Sunglasses!', 640, 250, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__sunglasses'] = { S, D, dressRight, wearItem, doneOutfit, goal: GOAL, cur };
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
  ctx.fillText('😎', 640, 360);
  ctx.font = '110px serif'; ctx.fillText('🧒', 300, 200); ctx.fillText('👗', 980, 220);
  ctx.restore();
}

export default {
  id: 'sunglasses',
  title: 'Sunglasses',
  tagline: 'Wear cool sunglasses',
  desc: 'Wear cool sunglasses',
  music: 'menu',
  labels: { a: 'DRESS!', b: 'DRESS!' },
  options: [],
  howto: `<ul><li>Look at the day at the top — <b>Beach Day, Snow Day, Fancy Party or Rainy Day!</b></li><li><b>Tap clothes from the rack</b> to dress the kid — clothes that fit the day are +15, wrong ones are -5!</li><li>Wear up to 4 things, then tap <b>DONE!</b> — 3 great picks in one outfit is a +25 bonus!</li><li>Dress 3 outfits and score enough points to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
