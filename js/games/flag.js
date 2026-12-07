// REBUILD: QUIZ — Flag plays like the real thing.
// Flag 🚩 #500724 #831843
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

const QS = [{"q": "Which country's flag has a red circle on white?", "a": ["Japan", "China", "India", "Egypt"], "c": 0}, {"q": "Which country's flag has stars and stripes?", "a": ["United States", "Canada", "France", "Italy"], "c": 0}, {"q": "Which country's flag has a red maple leaf?", "a": ["Canada", "Mexico", "Brazil", "Spain"], "c": 0}, {"q": "Which country's flag is called the Union Jack?", "a": ["United Kingdom", "Australia", "Germany", "Greece"], "c": 0}, {"q": "Which country's flag is green with a red circle?", "a": ["Bangladesh", "Pakistan", "Turkey", "Morocco"], "c": 0}, {"q": "Which country's flag has one big yellow star on red?", "a": ["Vietnam", "China", "Japan", "Thailand"], "c": 0}, {"q": "Which country's flag has a red dragon on it?", "a": ["Wales", "Scotland", "Ireland", "Norway"], "c": 0}, {"q": "Which country's flag has the Southern Cross stars?", "a": ["Australia", "Canada", "India", "Egypt"], "c": 0}];

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}
function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const REVEAL = options.power === 'speed' ? 0.3 : 0.9;
  const NQ = Math.min(8, D.rounds || D.items || 8);
  const S = {
    phase: 'intro', t: 0, qs: [], qi: 0, q: null, order: [], picked: -1,
    correct: 0, streak: 0, bestStreak: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function nextQ() {
    if (S.qi >= S.qs.length) { endGame(); return; }
    S.q = S.qs[S.qi];
    S.order = [0, 1, 2, 3];
    for (let i = S.order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [S.order[i], S.order[j]] = [S.order[j], S.order[i]]; }
    S.picked = -1; S.phase = 'play'; S.t = 0;
  }
  function correctIdx() {
    if (!S.q) return -1;
    return S.order.indexOf(S.q.c);
  }
  function answer(i) {
    if (S.phase !== 'play' || S.picked !== -1) return false;
    S.picked = i;
    const ok = S.order[i] === S.q.c;
    if (ok) {
      S.correct++; S.streak++; S.hits++;
      if (S.streak > S.bestStreak) S.bestStreak = S.streak;
      let pts = Math.round(20 * PWR);
      if (S.streak >= 3) pts += Math.round(5 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(S.streak >= 3 ? `CORRECT! ${S.streak} IN A ROW! +${pts}` : `CORRECT! +${pts}`, '#a3e635');
      audio.play('point'); audio.play('badge'); fx.confetti(640, 380, 40);
    } else {
      S.streak = 0;
      say(`WRONG! It was ${S.q.a[S.q.c]}!`, '#fca5a5');
      audio.play('aww');
    }
    S.phase = 'reveal'; S.t = 0;
    return ok;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.correct >= D.target;
    say(win ? 'Flag CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.correct >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.correct} CORRECT · GOAL ${D.target}`,
      stats: [`Correct: <b>${S.correct}</b>`, `Points: <b>${S.points}</b>`, `Best streak: <b>${S.bestStreak}</b>`, `Questions: <b>${NQ}</b>`],
      match: { game: 'flag', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'flag') { S.labelKey = 'flag'; input.setLabels('ANSWER', 'ANSWER'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') {
      if (S.t > 1.2) {
        S.phase = 'play'; S.t = 0;
        S.qs = QS.slice();
        for (let i = S.qs.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [S.qs[i], S.qs[j]] = [S.qs[j], S.qs[i]]; }
        S.qs = S.qs.slice(0, NQ);
        S.qi = 0;
        nextQ();
      }
      return;
    }
    if (S.phase === 'reveal') {
      if (S.t > REVEAL) { S.qi++; nextQ(); }
      return;
    }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#500724'); bg.addColorStop(1, '#831843');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🚩 Flag 🚩', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Correct: ${S.correct}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Question ${Math.min(S.qi + 1, NQ)} of ${NQ} · Streak: ${S.streak}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}`, 934, 40);
    ctx.fillText('Tap the right answer!', 934, 66);
    if (S.q) {
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 140, 110, 1000, 150, 20); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 30px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lines = wrapText(ctx, S.q.q, 940);
      lines.forEach((ln, i) => ctx.fillText(ln, 640, 150 + i * 38 + (lines.length === 1 ? 20 : 0)));
      const bw = 480, bh = 96, bx = [140, 660], by = [290, 410];
      for (let i = 0; i < 4; i++) {
        const x = bx[i % 2], y = by[(i / 2) | 0];
        const isRight = S.order[i] === S.q.c;
        let fill = '#fff';
        if (S.picked !== -1) {
          if (i === S.picked && isRight) fill = '#4ade80';
          else if (i === S.picked) fill = '#f87171';
          else if (isRight) fill = '#bbf7d0';
          else fill = '#e2e8f0';
        }
        ctx.fillStyle = fill; rrect(ctx, x, y, bw, bh, 18); ctx.fill();
        ctx.strokeStyle = S.picked === i ? '#facc15' : 'rgba(0,0,0,.15)'; ctx.lineWidth = S.picked === i ? 5 : 2;
        rrect(ctx, x + 2, y + 2, bw - 4, bh - 4, 16); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.font = '900 26px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const ans = S.q.a[S.order[i]];
        const alines = wrapText(ctx, ans, bw - 40);
        alines.forEach((ln, li) => ctx.fillText(ln, x + bw / 2, y + bh / 2 + (li - (alines.length - 1) / 2) * 30));
        if (S.phase === 'play') hit(x, y, bw, bh, () => answer(i));
      }
      ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
      ctx.fillText('3 in a row = +5 bonus points!', 640, 560);
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#831843' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.correct} correct · ${S.points} points`, color: S.msgColor, glow: '#831843' });
    if (S.phase === 'intro') drawBanner(ctx, 'Flag!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#831843' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__flag'] = { S, D, QS, answer, correctIdx, q: () => S.q };
  audio.setCrowd(0.12);
  return { update, draw };
}
// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#500724'); bg.addColorStop(1, '#831843');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 140, 130, 1000, 130, 20); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 34px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Which one is right?', 640, 195);
  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? 140 : 660, y = i < 2 ? 300 : 420;
    ctx.fillStyle = i === 0 ? '#4ade80' : '#fff'; rrect(ctx, x, y, 480, 96, 18); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.font = '900 28px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(['Answer A', 'Answer B', 'Answer C', 'Answer D'][i], x + 240, y + 50);
  }
  ctx.font = '120px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🚩', 1120, 620);
  ctx.restore();
}

export default {
  id: 'flag',
  title: 'Flag',
  tagline: 'Capture the flag',
  desc: 'Capture the flag',
  music: 'menu',
  labels: { a: 'ANSWER', b: 'ANSWER' },
  options: [],
  howto: `<ul><li><b>Flag quiz!</b> Read the flag question and tap the country with that flag.</li><li>Right answer = 20 points. Get 3 in a row and you earn a +5 streak bonus!</li><li>Get enough right to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
