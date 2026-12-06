// TEMPLATE: CHOICE — prompt-and-options. Each round shows a question at the
// top and 4 big tappable answer options. Tap the right one to score.
// 8 rounds per match. Parameterized by:
//   firstaid First Aid ⛑️ #1a2e05 #3f6212
//   250 300 350 150 400 Learn first aid
// Based on js/games/chess.js + js/games/skateboard.js (proven framework).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, time: 12 },
  pro: { target: 300, time: 10 },
  legend: { target: 350, time: 8 },
  boost: { target: 200, time: 15 },
  tough: { target: 400, time: 6 },
};
const ROUNDS = 8;
const QUESTIONS = [{"a": 0, "options": ["Pinch the soft part and lean forward", "Tilt the head right back", "Put ice on their feet", "Blow the nose hard"], "q": "Someone has a nosebleed — what do you do?"}, {"a": 1, "options": ["Pour juice on it", "Press it with a clean cloth", "Blow on it", "Cover it with mud"], "q": "A small cut is bleeding — what do you do first?"}, {"a": 2, "options": ["Ice straight on it", "Butter", "Cool running water", "Toothpaste"], "q": "What do you put on a burn?"}, {"a": 2, "options": ["Shake them hard", "Give them food", "Lay them down and call for help", "Pour water on them"], "q": "Someone faints — what do you do?"}, {"a": 2, "options": ["Toys", "Snacks", "Bandages and plasters", "Crayons"], "q": "What is in a first aid kit?"}, {"a": 2, "options": ["Give them water", "Pat their head", "Tell an adult right away", "Make them laugh"], "q": "Someone is choking — what do you do?"}, {"a": 1, "options": ["111", "995", "222", "333"], "q": "What number do you call for an ambulance in Singapore?"}, {"a": 1, "options": ["Squeeze it hard", "Scrape the sting out and wash it", "Put mud on it", "Ignore it"], "q": "A bee stings you — what do you do first?"}];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Split text into lines that fit maxW at the current ctx font.
function wrapText(ctx, text, maxW) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
// Option button rects (2x2 grid), shared by update/draw/tests.
const OPT_RECTS = [
  { x: 60, y: 250, w: 560, h: 170 },
  { x: 660, y: 250, w: 560, h: 170 },
  { x: 60, y: 440, w: 560, h: 170 },
  { x: 660, y: 440, w: 560, h: 170 },
];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = more time per round, Power = more points per answer.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PTS = options.power === 'power' ? 75 : 50;
  const S = {
    phase: 'intro', t: 0, round: 0, roundT: 0, points: 0, hits: 0, bestPoints: 0,
    order: [], q: null, chosen: -1, feedbackT: 0, msg: null, msgT: 0, msgColor: '#fff',
    reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  // Shuffle a copy of the questions so every match plays them in a new order.
  function shuffleQs() {
    const arr = QUESTIONS.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr.slice(0, ROUNDS);
  }
  function startRound() {
    S.q = S.order[S.round];
    S.roundT = 0; S.chosen = -1;
    S.phase = 'ask'; S.t = 0;
  }
  function answer(i) {
    if (S.phase !== 'ask') return false;
    S.chosen = i;
    S.phase = 'feedback'; S.feedbackT = 0; S.t = 0;
    if (i === S.q.a) {
      const fast = S.roundT <= TIME / 2;
      const pts = PTS + (fast ? 10 : 0);
      S.points += pts; S.hits++;
      if (pts > S.bestPoints) S.bestPoints = pts;
      say(fast ? 'CORRECT! +' + pts + ' (fast!)' : 'CORRECT! +' + pts, '#facc15');
      audio.play('badge'); fx.confetti(640, 300, 50);
    } else if (i === -1) {
      say('Too slow! The green one was right!', '#fca5a5');
      audio.play('aww');
    } else {
      say('Oops! The green one was right!', '#fca5a5');
      audio.play('aww');
    }
    return true;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'First Aid CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Correct: <b>${S.hits}</b> of ${ROUNDS}`, `Best answer: <b>${S.bestPoints}</b>`],
      match: { game: 'firstaid', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'firstaid') { S.labelKey = 'firstaid'; input.setLabels('TAP!', 'TAP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') {
      if (S.t > 1.5) { S.order = shuffleQs(); S.round = 0; startRound(); }
      return;
    }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'ask') {
      S.roundT += dt;
      if (S.roundT > TIME) answer(-1); // out of time: no points, show the answer
    } else if (S.phase === 'feedback') {
      S.feedbackT += dt;
      if (S.feedbackT > 1.6) {
        S.round++;
        if (S.round >= ROUNDS) endGame();
        else startRound();
      }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⛑️ First Aid ⛑️', 640, 54);
    if (S.phase !== 'intro' && S.q) {
      // question panel
      ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 60, 92, 1160, 124, 18); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 27px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lines = wrapText(ctx, S.q.q, 1080);
      const lh = 32;
      const startY = 154 - ((lines.length - 1) * lh) / 2;
      lines.forEach((ln, i) => ctx.fillText(ln, 640, startY + i * lh));
      // timer bar
      const k = S.phase === 'ask' ? clamp(1 - S.roundT / TIME, 0, 1) : 0;
      ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 60, 226, 1160, 12, 6); ctx.fill();
      ctx.fillStyle = k > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 60, 226, 1160 * k, 12, 6); ctx.fill();
      // 4 option buttons
      for (let i = 0; i < 4; i++) {
        const r = OPT_RECTS[i];
        let fill = '#f8fafc';
        if (S.phase === 'feedback') {
          if (i === S.q.a) fill = '#22c55e';
          else if (i === S.chosen) fill = '#ef4444';
          else fill = '#94a3b8';
        }
        ctx.fillStyle = fill; rrect(ctx, r.x, r.y, r.w, r.h, 20); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; rrect(ctx, r.x, r.y, r.w, 34, 20); ctx.fill();
        ctx.fillStyle = S.phase === 'feedback' ? '#fff' : '#1e293b';
        ctx.font = '900 26px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const olines = wrapText(ctx, S.q.options[i], r.w - 48);
        const olh = 30;
        const oStartY = r.y + r.h / 2 - ((olines.length - 1) * olh) / 2;
        olines.forEach((ln, j) => ctx.fillText(ln, r.x + r.w / 2, oStartY + j * olh));
        if (S.phase === 'feedback' && i === S.q.a) {
          ctx.font = '40px serif'; ctx.fillText('✓', r.x + r.w - 34, r.y + 34);
        }
        if (S.phase === 'ask') hit(r.x, r.y, r.w, r.h, () => answer(i));
      }
      // bottom HUD
      ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 60, 636, 1160, 56, 14); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`Round ${Math.min(S.round + 1, ROUNDS)} of ${ROUNDS}   ·   Score: ${S.points}  (goal ${D.target})   ·   Correct: ${S.hits}`, 640, 665);
    }
    fx.draw(ctx);
    if (S.phase === 'ask' && S.round === 0 && S.t < 5) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the right answer before time runs out!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.6 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 44, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 72, sub: `${S.points} points · ${S.hits} of ${ROUNDS} right`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'First Aid!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__firstaid = { S, D, choose: answer, rects: OPT_RECTS, questions: QUESTIONS };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('⛑️', 640 + Math.sin(t * 0.8) * 40, 330);
  ctx.fillStyle = '#fff'; ctx.font = "52px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('First Aid', 640, 600);
  ctx.restore();
}

export default {
  id: 'firstaid',
  title: 'First Aid',
  tagline: 'Learn first aid',
  desc: 'Learn first aid',
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li><b>Read the question</b> at the top of the screen.</li><li><b>Tap one of the 4 big answers</b> — the right one scores +50 points (answer fast, in the first half of the time, for a +10 bonus).</li><li><b>Wrong answer</b> scores nothing — the right answer lights up green so you learn it.</li><li>8 rounds per match. Beat the goal score to win!</li></ul>`,
  create,
  drawThumb,
};
