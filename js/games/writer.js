// TEMPLATE: SPELL — write a story and make a book.
// Parameterized by:
//   writer Writer ✍️ #4a044e #701a75 Write a story and make a book
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'writer';
const TITLE = 'Writer';
const EMOJI = '✍️';
const C1 = '#4a044e';
const C2 = '#701a75';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const WORDS = [{"w": "BOOK", "i": "📚", "h": "You read it"}, {"w": "HERO", "i": "🦸", "h": "Saves the day"}, {"w": "MAGIC", "i": "✨", "h": "Abracadabra!"}, {"w": "STORY", "i": "📖", "h": "Once upon a time..."}, {"w": "POEM", "i": "📝", "h": "Rhymes and rhythm"}, {"w": "DRAGON", "i": "🐉", "h": "Breathes fire"}, {"w": "CASTLE", "i": "🏰", "h": "A king lives here"}, {"w": "QUEEN", "i": "👑", "h": "Wears a crown"}];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, word: null, tiles: [], nextIdx: 0, words: 0, wordT: 0, deck: []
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
  function nextWord() {
    if (!S.deck || S.deck.length === 0) S.deck = shuffle(WORDS.map((_, i) => i));
    const wd = WORDS[S.deck.pop()];
    S.word = wd; S.nextIdx = 0; S.wordT = 0;
    const letters = wd.w.split('');
    const decoys = 'AEIOURST'.split('').filter(ch => !letters.includes(ch));
    const extra = shuffle(decoys).slice(0, 2);
    S.tiles = shuffle(letters.concat(extra).map((ch, k) => ({ ch, used: false, key: k })));
  }
  function tapLetter(i) {
    if (S.phase !== 'play' || !S.word || S.wordT > 0) return false;
    const tl = S.tiles[i]; if (!tl || tl.used) return false;
    const need = S.word.w[S.nextIdx];
    if (tl.ch === need) {
      tl.used = true; S.nextIdx++; S.hits++;
      addPts(5, 640, 300); audio.play('point');
      if (S.nextIdx >= S.word.w.length) {
        S.words++; addPts(20, 640, 200); say(`You spelled ${S.word.w}!`, '#fde68a');
        audio.play('badge'); fx.rain(1280, 160); S.wordT = 0.9;
      }
      return true;
    }
    S.timeLeft = Math.max(0, S.timeLeft - 2);
    say('Not that letter! -2s', '#fca5a5'); audio.play('aww');
    return false;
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
      stats: [`Points: <b>${S.points}</b>`, `Words: <b>${S.words}</b>`, `Letters: <b>${S.hits}</b>`],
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
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; nextWord(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.wordT > 0) { S.wordT -= dt; if (S.wordT <= 0) nextWord(); }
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
    ctx.fillText(`Words: ${S.words}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    if (S.word) {
      // picture + hint
      ctx.fillStyle = 'rgba(255,255,255,.14)'; rrect(ctx, 390, 110, 500, 170, 24); ctx.fill();
      ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.word.i, 640, 190);
      ctx.fillStyle = '#fff'; ctx.font = '800 22px Nunito';
      ctx.fillText(S.word.h, 640, 258);
      // blanks
      const BW = 72, n = S.word.w.length;
      const bx0 = 640 - (n * (BW + 10)) / 2 + 5;
      for (let i = 0; i < n; i++) {
        const x = bx0 + i * (BW + 10);
        ctx.fillStyle = i < S.nextIdx ? '#4ade80' : 'rgba(255,255,255,.92)';
        rrect(ctx, x, 320, BW, 84, 12); ctx.fill();
        if (i < S.nextIdx) {
          ctx.fillStyle = '#0f172a'; ctx.font = "44px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(S.word.w[i], x + BW / 2, 364);
        }
      }
      // letter tiles
      const TW = 96, TH = 96, TY = 500;
      const tx0 = 640 - (S.tiles.length * (TW + 12)) / 2 + 6;
      for (let i = 0; i < S.tiles.length; i++) {
        const tl = S.tiles[i]; const x = tx0 + i * (TW + 12);
        ctx.fillStyle = tl.used ? 'rgba(15,23,42,.35)' : '#fde68a';
        rrect(ctx, x, TY, TW, TH, 14); ctx.fill();
        ctx.globalAlpha = tl.used ? 0.25 : 1;
        ctx.fillStyle = '#0f172a'; ctx.font = "52px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tl.ch, x + TW / 2, TY + 52);
        ctx.globalAlpha = 1;
        if (S.phase === 'play' && !tl.used) hit(x, TY, TW, TH, () => tapLetter(i));
      }
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__writer'] = { S, D, tapLetter, nextWord };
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
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#fde68a'; rrect(ctx, 380 + i * 130, 440, 104, 104, 14); ctx.fill();
  }
  ctx.fillStyle = '#0f172a'; ctx.font = "52px 'Lilita One'"; ctx.textAlign = 'center';
  ctx.fillText('B', 432, 494); ctx.fillText('O', 562, 494); ctx.fillText('O', 692, 494); ctx.fillText('K', 822, 494);
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Write a story and make a book",
  desc: "Write a story and make a book",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Look at the picture and its hint — what word is it?</li><li><b>Tap the letter tiles</b> in order to spell the word. Each right letter scores <b>+5</b>.</li><li>Finish the word for a <b>+20 bonus</b>! A wrong letter costs 2 seconds.</li><li>Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
