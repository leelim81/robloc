// TEMPLATE: SORT — pack a backpack for a trip.
// Parameterized by:
//   backpack Backpack 🎒 #7c2d12 #9a3412 Pack a backpack for a trip
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'backpack';
const TITLE = 'Backpack';
const EMOJI = '🎒';
const C1 = '#7c2d12';
const C2 = '#9a3412';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BINS = [{ n: 'Food', i: '🍎', c: '#dc2626' }, { n: 'Clothes', i: '👕', c: '#2563eb' }, { n: 'Toys', i: '🧸', c: '#16a34a' }];
const ITEMS = [
  { i: '🥪', n: 'Sandwich', b: 0 }, { i: '🍎', n: 'Apple', b: 0 }, { i: '🧃', n: 'Juice', b: 0 },
  { i: '🍌', n: 'Banana', b: 0 }, { i: '🍪', n: 'Cookie', b: 0 },
  { i: '👕', n: 'Shirt', b: 1 }, { i: '🧦', n: 'Socks', b: 1 }, { i: '🧢', n: 'Hat', b: 1 },
  { i: '👖', n: 'Pants', b: 1 }, { i: '🧣', n: 'Scarf', b: 1 },
  { i: '⚽', n: 'Ball', b: 2 }, { i: '🧸', n: 'Teddy', b: 2 }, { i: '🪀', n: 'Yo-yo', b: 2 },
  { i: '🖍️', n: 'Crayons', b: 2 }, { i: '🚗', n: 'Toy car', b: 2 },
];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, item: null, sorted: 0, deck: [], nextT: 0
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    const v = Math.max(0, Math.round(n * PWR));
    S.points += v;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${v}`, x, y, { color: '#4ade80', size: 30 });
    return v;
  };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function nextItem() {
    if (!S.deck || S.deck.length === 0) S.deck = shuffle(ITEMS.map((_, i) => i));
    S.item = ITEMS[S.deck.pop()];
    S.nextT = 0;
  }
  function sort(b) {
    if (S.phase !== 'play' || !S.item) return false;
    if (S.item.b === b) {
      S.sorted++; S.hits++; addPts(15, 640, 300); audio.play('point'); say('Packed right!', '#a3e635');
    } else {
      S.points = Math.max(0, S.points - 5); say('Wrong bag! -5', '#fca5a5'); audio.play('aww');
    }
    S.item = null; S.nextT = 0.35;
    return true;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Packed: <b>${S.sorted}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; nextItem(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (!S.item) { S.nextT -= dt; if (S.nextT <= 0) nextItem(); }
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE} ${EMOJI}`, 640, 52);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Packed: ${S.sorted}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 440, 180, 400, 240, 24); ctx.fill();
    if (S.item) {
      ctx.font = '130px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.item.i, 640, 280);
      ctx.fillStyle = '#fff'; ctx.font = '900 26px Nunito';
      ctx.fillText(S.item.n, 640, 380);
    } else {
      ctx.fillStyle = '#fff'; ctx.font = '900 24px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Get ready...', 640, 300);
    }
    const BW = 300, BH = 130, BY = 520;
    for (let b = 0; b < 3; b++) {
      const x = 190 + b * 330;
      ctx.fillStyle = BINS[b].c; rrect(ctx, x, BY, BW, BH, 18); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, x, BY, BW, 40, 18); ctx.fill();
      ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(BINS[b].i, x + BW / 2, BY + 58);
      ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito';
      ctx.fillText(BINS[b].n, x + BW / 2, BY + 108);
      if (S.phase === 'play') hit(x, BY, BW, BH, () => sort(b));
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__backpack'] = { S, D, sort, nextItem };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, C1); bg.addColorStop(1, C2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#dc2626', '#2563eb', '#16a34a'][i];
    rrect(ctx, 300 + i * 260, 380, 200, 160, 18); ctx.fill();
  }
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Pack a backpack for a trip",
  desc: "Pack a backpack for a trip",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Things to pack pop up one at a time in the middle.</li><li><b>Tap the right bag</b> at the bottom: Food, Clothes or Toys. The right bag scores <b>+15</b>.</li><li>A wrong bag costs 5 points. Pack as many as you can before time runs out!</li></ul>`,
  create,
  drawThumb,
};
