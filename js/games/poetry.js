// TEMPLATE: QUIZ — write poems.
// Parameterized by:
//   poetry Poetry 📝 #831843 #9d174d Write poems
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'poetry';
const TITLE = 'Poetry';
const EMOJI = '📝';
const C1 = '#831843';
const C2 = '#9d174d';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const QUESTIONS = [{"q": "Which two words rhyme?", "a": ["Cat and hat", "Cat and dog", "Hat and sun", "Dog and frog"], "c": 0}, {"q": "How many lines does a haiku have?", "a": ["3", "5", "4", "7"], "c": 0}, {"q": "Which word rhymes with 'star'?", "a": ["Car", "Moon", "Tree", "Book"], "c": 0}, {"q": "A poem that tells a funny story is called a...?", "a": ["Limerick", "Haiku", "Sonnet", "Riddle"], "c": 0}, {"q": "Which of these is a rhyming pair?", "a": ["Moon and spoon", "Moon and star", "Star and tree", "Book and sun"], "c": 0}, {"q": "What do we call the beat or rhythm of a poem?", "a": ["Metre", "Rhyme", "Title", "Page"], "c": 0}, {"q": "Which word rhymes with 'day'?", "a": ["Play", "Night", "Rain", "Blue"], "c": 0}, {"q": "A haiku has 5, 7 and 5 of what?", "a": ["Syllables", "Words", "Lines", "Pages"], "c": 0}];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, q: null, picked: -1, correct: 0, streak: 0, bestStreak: 0, nextT: 0, deck: []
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
  function wrapText(ctx, text, x, y, maxW, lh, size) {
    ctx.font = `800 ${size}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const words = text.split(' '); let line = ''; let yy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; }
      else line = test;
    }
    ctx.fillText(line, x, yy);
    return yy;
  }
  function nextQ() {
    if (!S.deck || S.deck.length === 0) S.deck = shuffle(QUESTIONS.map((_, i) => i));
    S.q = QUESTIONS[S.deck.pop()]; S.picked = -1; S.nextT = 0;
  }
  function answer(i) {
    if (S.phase !== 'play' || S.picked >= 0 || !S.q) return false;
    S.picked = i;
    if (i === S.q.c) {
      S.correct++; S.hits++; S.streak++;
      if (S.streak > S.bestStreak) S.bestStreak = S.streak;
      const pts = 20 + (S.streak >= 2 ? 5 : 0);
      addPts(pts, 640, 220); say(S.streak >= 2 ? `Correct! Streak x${S.streak}!` : 'Correct!', '#a3e635');
      audio.play('badge'); fx.confetti(640, 300, 18);
    } else {
      S.streak = 0; say('Not quite!', '#fca5a5'); audio.play('aww');
    }
    S.nextT = 1.4;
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
      stats: [`Points: <b>${S.points}</b>`, `Correct: <b>${S.correct}</b>`, `Best streak: <b>${S.bestStreak}</b>`],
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
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; nextQ(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.picked >= 0) { S.nextT -= dt; if (S.nextT <= 0) nextQ(); }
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
    ctx.fillText(`Correct: ${S.correct} · Streak ${S.streak}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    if (S.q) {
      ctx.fillStyle = 'rgba(255,255,255,.14)'; rrect(ctx, 140, 110, 1000, 150, 24); ctx.fill();
      ctx.fillStyle = '#fff';
      wrapText(ctx, S.q.q, 640, 140, 940, 36, 27);
      for (let i = 0; i < 4; i++) {
        const col = i % 2, row = (i / 2) | 0;
        const x = 180 + col * 480, y = 300 + row * 110;
        let fill = 'rgba(255,255,255,.95)';
        if (S.picked >= 0) {
          if (i === S.q.c) fill = '#4ade80';
          else if (i === S.picked) fill = '#f87171';
          else fill = 'rgba(255,255,255,.55)';
        }
        ctx.fillStyle = fill; rrect(ctx, x, y, 440, 88, 16); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = '800 23px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(S.q.a[i], x + 220, y + 46);
        if (S.phase === 'play' && S.picked < 0) hit(x, y, 440, 88, () => answer(i));
      }
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__poetry'] = { S, D, answer, nextQ };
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
  ctx.fillStyle = 'rgba(255,255,255,.9)'; rrect(ctx, 340, 220, 600, 130, 18); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i === 0 ? '#4ade80' : 'rgba(255,255,255,.9)';
    rrect(ctx, 340 + (i % 2) * 310, 400 + ((i / 2) | 0) * 90, 290, 70, 14); ctx.fill();
  }
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Write poems",
  desc: "Write poems",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Read the question and <b>tap the right answer</b>!</li><li>Each right answer scores <b>+20</b> — answer 2 in a row for a <b>+5 streak bonus</b>.</li><li>Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
