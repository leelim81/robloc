// REBUILD (2026-12-07): SORT — Pack the picnic!: one thing appears at a time — tap the RIGHT bin to sort it!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'picnic';
const TITLE = 'Picnic';
const EMOJI = '🧺';
const C1 = '#422006';
const C2 = '#713f12';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },   // Trevor: easy game, lots of time, few steps
  tough: { target: 400, time: 45, steps: 6 },   // others: hard game, little time, all steps
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const BINS = [['🧺', 'Picnic basket'], ['🗑️', 'Trash'], ['🎒', 'Toy bag']];
const ITEMS = [['🥪', 'Sandwich', 0], ['🍎', 'Apple', 0], ['🍇', 'Grapes', 0], ['🧃', 'Juice', 0], ['🧻', 'Napkin', 1], ['🥤', 'Cup', 1], ['🍌', 'Peel', 1], ['🍂', 'Leaf', 1], ['🧸', 'Ball', 2], ['🪁', 'Kite', 2], ['📖', 'Book', 2], ['⚽', 'Football', 2]];   // [emoji, name, correctBin]
const SORT_PTS = 15, WRONG_PTS = 5;

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (timed) / items stay 50% longer; Power = 50% more points.
  const TIME = D.time ? D.time * (options.power === 'speed' ? 1.5 : 1) : 0;
  const ITEM_LIFE = (options.power === 'speed' ? 7.5 : 5);
  const TOTAL = D.items || 0;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    current: null, itemT: 0, shown: 0, correct: 0, wrong: 0, missed: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = n => { S.points = Math.max(0, S.points + n); S.hits++; if (S.points > S.bestPoints) S.bestPoints = S.points; };

  function nextItem() {
    const it = ITEMS[(Math.random() * ITEMS.length) | 0];
    S.current = { e: it[0], name: it[1], bin: it[2] };
    S.itemT = 0; S.shown++;
  }
  function tapBin(i) {
    if (S.phase !== 'play' || !S.current) return;
    if (i === S.current.bin) {
      S.correct++;
      addPts(pts(SORT_PTS));
      say(`Right! ${S.current.name} +${pts(SORT_PTS)}`, '#a3e635');
      audio.play('badge'); fx.confetti(640, 300, 20);
    } else {
      S.wrong++;
      addPts(-WRONG_PTS);
      say(`No! ${S.current.name} goes in ${BINS[S.current.bin][1]}! -${WRONG_PTS}`, '#fca5a5'); audio.play('aww');
    }
    S.current = null;
    if (true) { S.itemT = 0; }
    else if (S.shown >= TOTAL) { endGame(); return; }
    else nextItem();
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'SORTING CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: true ? `${S.points} POINTS · GOAL ${D.target}` : `${S.correct} SORTED · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Sorted right: <b>${S.correct}</b>`, `Wrong: <b>${S.wrong}</b>`, `Missed: <b>${S.missed}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('SORT!', 'SORT!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; nextItem(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    if (true) {
      S.timeLeft -= dt;
      if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
      if (S.current) {
        S.itemT += dt;
        if (S.itemT > 4) { S.missed++; say('Too slow!', '#fca5a5'); S.current = null; nextItem(); }
      } else nextItem();
    } else if (S.current) {
      S.itemT += dt;
      if (S.itemT > ITEM_LIFE) { S.missed++; say('Too slow!', '#fca5a5'); S.current = null; if (S.shown >= TOTAL) endGame(); else nextItem(); }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE} ${EMOJI}`, 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(true ? `Score: ${S.points}  (goal ${D.target})` : `Sorted: ${S.correct}  (goal ${D.target})`, 42, 40);
    ctx.fillText(true ? `Right: ${S.correct}   Time: ${Math.ceil(S.timeLeft)}s` : `Right: ${S.correct}   Items: ${S.shown}/${TOTAL}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    const prog = clamp(true ? S.points / D.target : S.correct / D.target, 0, 1);
    ctx.fillText(`Wrong ${S.wrong} · Missed ${S.missed}`, 974, 40);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    if (true) {
      ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 340, 24, 600, 16, 8); ctx.fill();
      ctx.fillStyle = S.timeLeft < 10 ? '#ef4444' : '#4ade80';
      rrect(ctx, 340, 24, 600 * clamp(S.timeLeft / TIME, 0, 1), 16, 8); ctx.fill();
    }
    // the item on the table
    ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 440, 130, 400, 260, 24); ctx.fill();
    if (S.current) {
      const bob = Math.sin(S.t * 4) * 6;
      ctx.font = '130px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.current.e, 640, 260 + bob);
      ctx.fillStyle = '#fff'; ctx.font = "900 28px Nunito";
      ctx.fillText(S.current.name, 640, 360);
      const lifeLeft = true ? clamp(1 - S.itemT / 4, 0, 1) : clamp(1 - S.itemT / ITEM_LIFE, 0, 1);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, 540, 130 + 0, 200, 10, 5); ctx.fill();
      ctx.fillStyle = '#facc15'; rrect(ctx, 540, 130, 200 * lifeLeft, 10, 5); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '900 26px Nunito'; ctx.textAlign = 'center';
      ctx.fillText('...', 640, 260);
    }
    // bins
    BINS.forEach(([e, name], i) => {
      const x = 300 + i * 340, y = 470;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, x - 140, y - 10, 280, 170, 22); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(e, x, y + 55);
      ctx.fillStyle = '#fff'; ctx.font = "900 24px Nunito";
      ctx.fillText(name, x, y + 128);
      if (S.phase === 'play') hit(x - 140, y - 10, 280, 170, () => tapBin(i));
    });
    fx.draw(ctx);
    if (S.phase === 'play' && S.correct === 0 && S.current) {
      ctx.font = '800 17px Nunito';
      const text = 'Where does it go? Tap the right bin!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 100, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 115);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: true ? `${S.points} points · ${S.correct} right` : `${S.correct} sorted right`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, BINS, ITEMS, tapBin, nextItem };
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
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🧺', 420 + Math.sin(t * 2) * 10, 330);
  ctx.fillText('🥪', 640, 330);
  ctx.fillText('🎒', 860 - Math.sin(t * 2) * 10, 330);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 620);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Have a picnic in the park',
  desc: 'Have a picnic in the park',
  music: 'menu',
  labels: { a: 'SORT!', b: 'SORT!' },
  options: [],
  howto: `<ul><li>One thing appears on the table — look at it!</li><li><b>Tap the bin it belongs in</b>: 🧺 = Picnic basket, 🗑️ = Trash, 🎒 = Toy bag.</li><li>Right bin scores <b>+15</b>, wrong bin costs <b>5 points</b>. Too slow and it is gone!</li><li>Sort as many as you can before time runs out!</li></ul>`,
  create,
  drawThumb,
};
