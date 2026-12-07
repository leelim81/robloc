// REBUILD: MEMORY — Book Shop plays like the real thing.
// Book Shop 📖 #7c2d12 #9a3412
// Keep id/title/desc/colours/DIFF exactly as before; only the play is new.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 5, rounds: 8 },
  pro: { target: 6, rounds: 8 },
  legend: { target: 7, rounds: 8 },
  boost: { target: 4, rounds: 7 },
  tough: { target: 7, rounds: 8 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const CARD_SET = ["📖", "📚", "📕", "📗", "📘", "📙", "📓", "📔"];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const FLIP_BACK = options.power === 'speed' ? 0.5 : 0.9;
  const PAIRS = D.rounds;
  const S = {
    phase: 'intro', t: 0, cards: [], first: -1, lock: false, flipBackT: 0, flipBackPair: null,
    pairs: 0, flips: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function buildDeck() {
    const set = CARD_SET.slice(0, PAIRS);
    const deck = [];
    set.forEach(e => { deck.push({ e, flipped: false, done: false }); deck.push({ e, flipped: false, done: false }); });
    for (let i = deck.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; }
    S.cards = deck;
  }
  function flip(i) {
    if (S.phase !== 'play' || S.lock) return false;
    const c = S.cards[i];
    if (!c || c.flipped || c.done) return false;
    c.flipped = true; S.flips++;
    audio.play('tick');
    if (S.first === -1) { S.first = i; return true; }
    const a = S.cards[S.first], b = c;
    if (a.e === b.e) {
      a.done = true; b.done = true;
      S.pairs++; S.hits++;
      const pts = Math.round(20 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`PAIR! +${pts} ${a.e}`, '#a3e635');
      audio.play('badge'); fx.confetti(640, 380, 30);
      S.first = -1;
      if (S.pairs >= PAIRS) endGame();
    } else {
      S.lock = true;
      S.flipBackPair = [S.first, i];
      S.flipBackT = FLIP_BACK;
      S.first = -1;
      say('Not a pair — remember where they are!', '#fca5a5');
    }
    return true;
  }
  function findPair() {
    const open = {};
    for (let i = 0; i < S.cards.length; i++) {
      const c = S.cards[i];
      if (c.done) continue;
      if (open[c.e] === undefined) open[c.e] = i;
      else return [open[c.e], i];
    }
    return null;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.pairs >= D.target;
    say(win ? 'Memory CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.pairs >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.pairs} PAIRS FOUND · GOAL ${D.target}`,
      stats: [`Pairs: <b>${S.pairs}</b>`, `Points: <b>${S.points}</b>`, `Flips: <b>${S.flips}</b>`],
      match: { game: 'bookshop', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'bookshop') { S.labelKey = 'bookshop'; input.setLabels('FLIP', 'FLIP'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; buildDeck(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.lock) {
      S.flipBackT -= dt;
      if (S.flipBackT <= 0) {
        S.lock = false;
        S.flipBackPair.forEach(i => { S.cards[i].flipped = false; });
        S.flipBackPair = null;
      }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#7c2d12'); bg.addColorStop(1, '#9a3412');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('📖 Book Shop 📖', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Pairs: ${S.pairs}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Flips: ${S.flips}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}`, 934, 40);
    ctx.fillText('Find all the matching pairs!', 934, 66);
    const n = S.cards.length;
    const cols = 4, cw = 150, ch = 118, gap = 16;
    const rows = Math.ceil(n / cols);
    const gw = cols * cw + (cols - 1) * gap, gh = rows * ch + (rows - 1) * gap;
    const ox = 640 - gw / 2, oy = 120 + (560 - gh) / 2;
    for (let i = 0; i < n; i++) {
      const r = (i / cols) | 0, c = i % cols;
      const x = ox + c * (cw + gap), y = oy + r * (ch + gap);
      const card = S.cards[i];
      if (card.done) {
        ctx.fillStyle = 'rgba(34,197,94,.35)'; rrect(ctx, x, y, cw, ch, 14); ctx.fill();
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4; rrect(ctx, x + 2, y + 2, cw - 4, ch - 4, 12); ctx.stroke();
        ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(card.e, x + cw / 2, y + ch / 2 - 6);
        ctx.fillStyle = '#4ade80'; ctx.font = '900 18px Nunito'; ctx.fillText('✓ PAIR!', x + cw / 2, y + ch - 16);
      } else if (card.flipped) {
        ctx.fillStyle = '#fff'; rrect(ctx, x, y, cw, ch, 14); ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; rrect(ctx, x + 2, y + 2, cw - 4, ch - 4, 12); ctx.stroke();
        ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(card.e, x + cw / 2, y + ch / 2);
      } else {
        ctx.fillStyle = '#9a3412'; rrect(ctx, x, y, cw, ch, 14); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; rrect(ctx, x + 3, y + 3, cw - 6, ch - 6, 12); ctx.stroke();
        ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('📖', x + cw / 2, y + ch / 2);
      }
      if (S.phase === 'play') hit(x, y, cw, ch, () => flip(i));
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.flips === 0) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap two cards to flip them — find the matching pair!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#9a3412' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.pairs} pairs found · ${S.points} points`, color: S.msgColor, glow: '#9a3412' });
    if (S.phase === 'intro') drawBanner(ctx, 'Book Shop!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#9a3412' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__bookshop'] = { S, D, flip, findPair, cards: () => S.cards };
  audio.setCrowd(0.12);
  return { update, draw };
}
// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#7c2d12'); bg.addColorStop(1, '#9a3412');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 8; i++) {
    const r = (i / 4) | 0, c = i % 4;
    const x = 316 + c * 166, y = 150 + r * 134;
    ctx.fillStyle = i % 3 === 0 ? '#fff' : '#9a3412'; rrect(ctx, x, y, 150, 118, 14); ctx.fill();
    ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(i % 3 === 0 ? '📖' : '📖', x + 75, y + 59);
  }
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('📖', 1120, 620);
  ctx.restore();
}

export default {
  id: 'bookshop',
  title: 'Book Shop',
  tagline: 'Sell books and read stories',
  desc: 'Sell books and read stories',
  music: 'menu',
  labels: { a: 'FLIP', b: 'FLIP' },
  options: [],
  howto: `<ul><li><b>Real memory match!</b> All the cards start face-down. Tap two cards to flip them over.</li><li><b>Same picture = a pair!</b> Pairs stay face-up and score 20 points. Different pictures flip back down — so remember where you saw them!</li><li>Find enough pairs to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
