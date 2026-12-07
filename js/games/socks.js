// REBUILT 2026-12-07 (w2-craft): MEMORY — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'socks';
const TITLE = 'Socks';
const EMOJI = '🧦';
const C1 = '#4a044e';
const C2 = '#701a75';
const PAIRS = ['🧦', '🧤', '🧣', '👟', '🩴', '👡'];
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
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, cards: [], first: -1, lock: 0, pairs: 0, boards: 0,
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
      match: { game: 'socks', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function newBoard() {
    const deck = shuffle(PAIRS.concat(PAIRS).map((e) => ({ e, up: false, done: false })));
    S.cards = deck;
    S.first = -1; S.lock = 0;
  }
  function flip(i) {
    if (S.phase !== 'play' || S.lock > 0) return false;
    const c = S.cards[i];
    if (!c || c.up || c.done) return false;
    c.up = true;
    audio.play('tick');
    if (S.first < 0) { S.first = i; return true; }
    const a = S.cards[S.first], b = c;
    if (a.e === b.e) {
      a.done = true; b.done = true;
      addPts(pts(20), 640, 300);
      S.pairs++;
      say('A PAIR! +20', '#a3e635');
      audio.play('point');
      fx.confetti(640, 320, 20);
      S.first = -1;
      if (S.cards.every((q) => q.done)) {
        addPts(pts(25), 640, 300);
        S.boards++;
        say('BOARD CLEAR! +25', '#fde68a');
        audio.play('badge');
        newBoard();
      }
    } else {
      S.lock = 0.8;
      S.first = -1;
      S._flipBack = [S.cards.indexOf(a), i];
    }
    return true;
  }
  function findPair() {
    for (let i = 0; i < S.cards.length; i++) {
      if (S.cards[i].done) continue;
      for (let j = i + 1; j < S.cards.length; j++) {
        if (!S.cards[j].done && S.cards[j].e === S.cards[i].e) return [i, j];
      }
    }
    return null;
  }
  newBoard();

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'socks') { S.labelKey = 'socks'; input.setLabels('FLIP!', 'FLIP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    if (S.lock > 0) {
      S.lock -= dt;
      if (S.lock <= 0 && S._flipBack) {
        for (const i of S._flipBack) if (S.cards[i]) S.cards[i].up = false;
        S._flipBack = null;
      }
    }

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
    ctx.fillText(`Pairs: ${S.pairs}   Boards: ${S.boards}`, 974, 40);
    ctx.fillText('Find the matching pairs!', 974, 66);


    for (let i = 0; i < S.cards.length; i++) {
      const c = S.cards[i];
      const col = i % 4, row = (i / 4) | 0;
      const x = 220 + col * 215, y = 150 + row * 175;
      ctx.fillStyle = c.done ? '#bbf7d0' : (c.up ? '#fff' : '#334155');
      rrect(ctx, x, y, 190, 150, 16); ctx.fill();
      if (c.done) { ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 5; rrect(ctx, x, y, 190, 150, 16); ctx.stroke(); }
      ctx.font = '72px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(c.up || c.done ? c.e : '❓', x + 95, y + 78);
      if (S.phase === 'play') hit(x, y, 190, 150, () => flip(i));
    }
    ctx.font = '800 22px Nunito'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText('Tap two cards — if they match, they stay up!', 640, 690);

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__socks'] = { S, D, flip, findPair };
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
  for (let i = 0; i < 12; i++) {
    const col = i % 4, row = (i / 4) | 0;
    const x = 220 + col * 215, y = 150 + row * 175;
    ctx.fillStyle = i < 2 ? '#bbf7d0' : (i < 4 ? '#fff' : '#334155');
    rrect(ctx, x, y, 190, 150, 16); ctx.fill();
    ctx.font = '72px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(i < 4 ? PAIRS[i % 2] : '❓', x + 95, y + 78);
  }
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Wear silly socks',
  desc: 'Wear silly socks',
  music: 'menu',
  labels: { a: 'FLIP!', b: 'FLIP!' },
  options: [],
  howto: `<ul><li><b>Tap two cards</b> to flip them over.</li><li>If they <b>match</b>, they stay face-up (+20). If not, they flip back — remember where they were!</li><li>Clear the whole board for +25, then a new board appears.</li><li>Reach the goal score before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
