// REBUILT 2026-12-07 (w2-craft): DRESS — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'fashion';
const TITLE = 'Fashion';
const EMOJI = '👗';
const C1 = '#14532d';
const C2 = '#166534';
const OCCASIONS = ['Beach day', 'Fancy party', 'Rainy day', 'Sports day', 'Winter snow', 'School day'];
const ITEMS = [{"e": "👗", "name": "Fancy dress", "ok": [1]}, {"e": "👙", "name": "Swimsuit", "ok": [0]}, {"e": "🩳", "name": "Shorts", "ok": [0, 3]}, {"e": "👔", "name": "Suit", "ok": [1, 5]}, {"e": "👟", "name": "Trainers", "ok": [3, 5]}, {"e": "👠", "name": "Heels", "ok": [1]}, {"e": "🕶️", "name": "Sunglasses", "ok": [0]}, {"e": "🧥", "name": "Warm coat", "ok": [4, 2]}, {"e": "👒", "name": "Sun hat", "ok": [0]}, {"e": "🌂", "name": "Umbrella", "ok": [2]}, {"e": "🧣", "name": "Scarf", "ok": [4]}, {"e": "🎒", "name": "School bag", "ok": [5]}, {"e": "👢", "name": "Rain boots", "ok": [2, 4]}, {"e": "🧢", "name": "Cap", "ok": [3, 0]}];
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const TIME = (D.time || 150) * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = (n) => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, occ: 0, occOrder: [], rack: [], worn: [], outfits: 0,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    S.points += n; S.hits++;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${n}`, x, y, { color: '#fde68a', size: 30 });
  };
  const losePts = (n) => { S.points = Math.max(0, S.points - n); };
  function endGame(won) {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = won !== undefined ? won : (S.points >= D.target);
    S.won = win;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = !!S.won;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Hits: <b>${S.hits}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: 'fashion', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function newOutfit() {
    if (S.occOrder.length === 0) S.occOrder = shuffle(OCCASIONS.map((_, i) => i));
    S.occ = S.occOrder.shift();
    const right = shuffle(ITEMS.filter((it) => it.ok.includes(S.occ))).slice(0, 3);
    const wrong = shuffle(ITEMS.filter((it) => !it.ok.includes(S.occ))).slice(0, 3);
    S.rack = shuffle(right.map((it) => ({ ...it, good: true, worn: false })).concat(wrong.map((it) => ({ ...it, good: false, worn: false }))));
    S.worn = [];
  }
  function pickItem(i) {
    const it = S.rack[i];
    if (!it) return false;
    if (it.worn) {
      it.worn = false;
      S.worn = S.worn.filter((w) => w !== it);
      say('Taken off', '#cbd5e1');
      return true;
    }
    if (it.good) {
      it.worn = true;
      S.worn.push(it);
      addPts(pts(15), 640, 300);
      say(`Yes! ${it.name} fits! +15`, '#a3e635');
      audio.play('point');
    } else {
      losePts(5);
      say(`No — ${it.name} does not fit! -5`, '#fca5a5');
      audio.play('aww');
    }
    return true;
  }
  function pickRight() {
    for (let i = 0; i < S.rack.length; i++) {
      if (S.rack[i].good && !S.rack[i].worn) { pickItem(i); return true; }
    }
    return false;
  }
  function doneOutfit() {
    const good = S.worn.filter((w) => w.good).length;
    if (good >= 3) {
      addPts(pts(25), 640, 300);
      say('LOOKING GREAT! +25', '#fde68a');
      fx.confetti(640, 320, 40);
      audio.play('badge');
    } else {
      say(`Only ${good}/3 right — no bonus`, '#fca5a5');
      audio.play('aww');
    }
    S.outfits++;
    newOutfit();
    return true;
  }
  newOutfit();

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'fashion') { S.labelKey = 'fashion'; input.setLabels('DRESS!', 'DONE!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }

  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE}`, 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);

    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Outfits: ${S.outfits}`, 974, 40);
    ctx.fillText(`Wearing ${S.worn.length} right`, 974, 66);


    // occasion banner
    ctx.fillStyle = 'rgba(15,23,42,.7)'; rrect(ctx, 340, 100, 600, 56, 16); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`Today: ${OCCASIONS[S.occ]}!`, 640, 129);
    // the character
    ctx.font = '170px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(EMOJI, 640, 300);
    // worn items shown on the character
    ctx.font = '64px sans-serif';
    S.worn.forEach((w, i) => {
      const wx = 640 + (i - (S.worn.length - 1) / 2) * 90;
      ctx.fillText(w.e, wx, 430);
    });
    ctx.font = '800 22px Nunito'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText('Tap clothes that fit the day — then tap DONE!', 640, 500);
    // rack of clothes
    ctx.fillStyle = 'rgba(15,23,42,.55)'; rrect(ctx, 30, 545, 1220, 140, 18); ctx.fill();
    for (let i = 0; i < S.rack.length; i++) {
      const it = S.rack[i];
      const x = 60 + i * 175, y = 565;
      ctx.fillStyle = it.worn ? '#bbf7d0' : '#fff';
      rrect(ctx, x, y, 160, 105, 16); ctx.fill();
      if (it.worn) { ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 5; rrect(ctx, x, y, 160, 105, 16); ctx.stroke(); }
      ctx.font = '52px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.e, x + 80, y + 40);
      ctx.font = '900 15px Nunito'; ctx.fillStyle = '#334155';
      ctx.fillText(it.name, x + 80, y + 88);
      if (S.phase === 'play') hit(x, y, 160, 105, () => pickItem(i));
    }
    // DONE button
    ctx.fillStyle = '#f59e0b'; rrect(ctx, 1130, 100, 120, 70, 16); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "30px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DONE!', 1190, 136);
    if (S.phase === 'play') hit(1130, 100, 120, 70, () => doneOutfit());

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__fashion'] = { S, D, pickRight, doneOutfit };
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
  ctx.font = '170px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 320);
  ctx.font = '64px sans-serif';
  ctx.fillText(ITEMS[0].e, 520, 450); ctx.fillText(ITEMS[1].e, 640, 450); ctx.fillText(ITEMS[2].e, 760, 450);
  ctx.fillStyle = '#f59e0b'; rrect(ctx, 1130, 100, 120, 70, 16); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = "30px 'Lilita One'";
  ctx.fillText('DONE!', 1190, 136);
  ctx.font = "64px 'Lilita One'";
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Design clothes and dress up',
  desc: 'Design clothes and dress up',
  music: 'menu',
  labels: { a: 'DRESS!', b: 'DONE!' },
  options: [],
  howto: `<ul><li><b>Look at the day!</b> The banner tells you the occasion — beach day, fancy party, rainy day...</li><li><b>Tap clothes that fit</b> the occasion to dress up (+15 each). Wrong clothes cost 5 points!</li><li>Tap a worn item again to take it off. When the outfit is ready, tap <b>DONE!</b> — 3+ right items earns +25.</li><li>Reach the goal score before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
