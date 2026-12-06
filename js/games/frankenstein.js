// TEMPLATE: MAKER — make something step by step, in the RIGHT order!
// The steps are shuffled on big tappable cards. Tap them in the correct
// order before the timer runs out. A right tap scores and advances; a
// wrong tap costs time. Finish all the steps to make one item, then make
// as many items as you can before the match timer ends. Reach the goal
// to win. Parameterized by:
//   frankenstein Frankenstein 🧟‍♂️ #7f1d1d #991b1b Be Frankenstein\'s monster
// Steps: Find the parts, Stitch them together, Bolt on the head, Add the brain, Wait for lightning, It's alive!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'frankenstein';
const TITLE = 'Frankenstein';
const EMOJI = '🧟‍♂️';
const C1 = '#7f1d1d';
const C2 = '#991b1b';
// STEPS: [label, icon] in the CORRECT order. DIFF.steps takes the first N.
const STEPS = [["Find the parts", "🧩"], ["Stitch them together", "🪡"], ["Bolt on the head", "🔩"], ["Add the brain", "🧠"], ["Wait for lightning", "⚡"], ["It's alive!", "🧟‍♂️"]];
const HOWTO_STEPS = '1. Find the parts, 2. Stitch them together, 3. Bolt on the head, 4. Add the brain, 5. Wait for lightning, 6. It&#x27;s alive!';

const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },   // Trevor: easy game, lots of time, few steps
  tough: { target: 400, time: 45, steps: 6 },   // others: hard game, little time, all steps
};
const STEP_PTS = 20;
const ITEM_BONUS = 20;
const WRONG_COST = 3; // seconds lost on a wrong tap
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time, Power = each step scores 50%
  // more and wrong taps never cost time.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const STEP_SCORE = options.power === 'power' ? 30 : STEP_PTS;
  const wrongCost = options.power === 'power' ? 0 : WRONG_COST;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, wrongs: 0,
    items: 0, bestPoints: 0, itemPts: 0, stepIdx: 0, order: [], steps: [],
    msg: null, msgT: 0, msgColor: '#fff', flashIdx: -1, flashT: 0,
    cards: [], reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  function newItem() {
    S.steps = STEPS.slice(0, D.steps);
    S.order = S.steps.map((_, i) => i);
    // Shuffle the cards (Fisher-Yates).
    for (let i = S.order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [S.order[i], S.order[j]] = [S.order[j], S.order[i]];
    }
    S.stepIdx = 0;
    S.itemPts = 0;
  }
  function tapStep(i) {
    if (S.phase !== 'play') return;
    if (i === S.stepIdx) {
      // Right step! Score and move on.
      S.points += STEP_SCORE;
      S.itemPts += STEP_SCORE;
      S.hits++;
      S.stepIdx++;
      audio.play('point');
      fx.sparks(640, 420, 6);
      if (S.stepIdx >= S.steps.length) {
        // Item finished! Bonus, then a fresh shuffled item.
        S.points += ITEM_BONUS;
        S.itemPts += ITEM_BONUS;
        S.items++;
        if (S.itemPts > S.bestPoints) S.bestPoints = S.itemPts;
        say(`🎉 ${TITLE} made! +${ITEM_BONUS} bonus!`, '#fde68a');
        audio.play('badge');
        audio.cheer(0.8);
        fx.confetti(640, 300, 50);
        newItem();
      } else {
        say(`✅ ${S.steps[i][0]} — nice!`, '#a3e635');
      }
    } else {
      // Wrong step — it costs time!
      S.wrongs++;
      S.flashIdx = i;
      S.flashT = 0;
      if (wrongCost) S.timeLeft -= wrongCost;
      say(wrongCost ? `❌ Not yet! Wrong step — ${wrongCost}s lost!` : '❌ Not yet! Wrong step!', '#fca5a5');
      audio.play('fault');
    }
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Items made: <b>${S.items}</b>`, `Steps right: <b>${S.hits}</b>`, `Wrong taps: <b>${S.wrongs}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints, items: S.items, wrongs: S.wrongs },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt; S.flashT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('MAKE!', 'MAKE!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; newItem(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'play') {
      S.timeLeft -= dt;
      if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy, W = view.W, H = view.H;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE} ${EMOJI}`, 640, 52);
    // timer bar
    const k = clamp(S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 140, 82, 1000, 20, 10); ctx.fill();
    ctx.fillStyle = k > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 140, 82, 1000 * k, 20, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito';
    ctx.fillText(`⏱️ ${Math.max(0, Math.ceil(S.timeLeft))}s left`, 640, 118);
    // score line
    ctx.font = '900 18px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${D.target})   ·   Items made: ${S.items}   ·   Steps right: ${S.hits}`, 640, 146);
    if (S.phase === 'play') {
      // the workbench: big emoji + the steps done so far, in order
      ctx.font = '64px sans-serif';
      ctx.fillText(EMOJI, 640, 210 + Math.sin(S.t * 2) * 4);
      ctx.font = '900 18px Nunito'; ctx.fillStyle = '#fde68a';
      ctx.fillText(S.stepIdx === 0 ? 'Tap the FIRST step!' : `Step ${S.stepIdx + 1} of ${S.steps.length} — what comes next?`, 640, 256);
      // done-step icons, in the order you did them
      ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      S.steps.forEach((s, i) => {
        if (i >= S.stepIdx) return;
        const x = 640 - (S.stepIdx - 1) * 22 + i * 44;
        ctx.fillText(s[1], x, 286);
      });
      // step cards, shuffled: 2 cols for 4 steps, 3 cols for 5-6
      const n = S.order.length;
      const cols = n <= 4 ? 2 : 3;
      const cw = cols === 2 ? 480 : 360;
      const ch = 150, gap = 20;
      const rows = Math.ceil(n / cols);
      const gridH = rows * ch + (rows - 1) * gap;
      const yTop = 320 + (300 - gridH) / 2;
      S.cards = [];
      for (let r = 0; r < rows; r++) {
        const inRow = Math.min(cols, n - r * cols);
        const rowW = inRow * cw + (inRow - 1) * gap;
        const xStart = 640 - rowW / 2;
        for (let c = 0; c < inRow; c++) {
          const si = S.order[r * cols + c];
          const x = xStart + c * (cw + gap), y = yTop + r * (ch + gap);
          const done = si < S.stepIdx;
          const flashing = S.flashIdx === si && S.flashT < 0.6;
          ctx.fillStyle = done ? '#16a34a' : flashing ? '#dc2626' : '#1e293b';
          rrect(ctx, x, y, cw, ch, 18); ctx.fill();
          ctx.strokeStyle = done ? '#4ade80' : flashing ? '#fca5a5' : 'rgba(255,255,255,.35)';
          ctx.lineWidth = 3; rrect(ctx, x, y, cw, ch, 18); ctx.stroke();
          ctx.font = '52px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(S.steps[si][1], x + cw / 2, y + 52);
          ctx.fillStyle = '#fff'; ctx.font = "24px 'Lilita One'";
          ctx.fillText(done ? `✓ ${S.steps[si][0]}` : S.steps[si][0], x + cw / 2, y + 116);
          S.cards.push({ x, y, w: cw, h: ch, step: si });
          hits.push({ x, y, w: cw, h: ch, fn: () => tapStep(si) });
        }
      }
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 660, S.msgT, { size: 40, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 420, S.t, { size: 88, sub: `${S.points} points · ${S.items} made`, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 420, S.t, { size: 96, color: '#fde68a', glow: '#f59e0b' });
    if (S.phase === 'play' && S.t < 5 && S.items === 0 && S.stepIdx === 0) {
      ctx.font = '800 17px Nunito'; const text = 'Tap the steps in the RIGHT order!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, STEPS, tapStep, newItem };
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
  // three step cards, like the game
  ctx.fillStyle = '#1e293b';
  [340, 640, 940].forEach((x, i) => { rrect(ctx, x - 130, 250, 260, 180, 18); ctx.fill(); });
  ctx.font = '80px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(STEPS[0][1], 340, 320 + Math.sin(t * 2) * 6);
  ctx.fillText(STEPS[1][1], 640, 320 + Math.sin(t * 2 + 1) * 6);
  ctx.fillText(STEPS[2][1], 940, 320 + Math.sin(t * 2 + 2) * 6);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 520);
  ctx.restore();
}
export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Be Frankenstein\'s monster',
  desc: 'Be Frankenstein\'s monster',
  music: 'menu',
  labels: { a: 'MAKE!', b: 'MAKE!' },
  options: [],
  howto: `<ul><li><b>Make it in order!</b> The steps are shuffled on big cards — tap them in the <b>RIGHT order</b> to make one ${TITLE.toLowerCase()}. The right order is: ${HOWTO_STEPS}.</li><li>Each right step scores <b>${STEP_PTS} points</b>. Finish all the steps to make one item and earn a <b>+${ITEM_BONUS} bonus</b>!</li><li>A wrong tap costs <b>${WRONG_COST} seconds</b>. Make as many items as you can before the timer runs out — reach the goal to win!</li></ul>`,
  create,
  drawThumb,
};
