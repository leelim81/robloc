// TEMPLATE: TAP-PART — a friendly body diagram. Each round names a body
// part ("Tap the nose!"); tap the right part on the diagram to score.
// Wrong part = miss. 8 rounds per match. Parameterized by:
//   massage Massage 💆‍♀️ #0f172a #334155 sore (sore spot)
//   250 300 350 150 400 Get a massage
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
const OWN_PART = 'sore';
const OWN_LABEL = 'sore spot';
// Body-part hit zones on the diagram (game coords). Checked in this order:
// smallest / most specific parts first, so a finger beats the hand it is on.
const ZONES = [
  { part: 'ears', shape: 'c', x: 338, y: 180, r: 26 },
  { part: 'ears', shape: 'c', x: 502, y: 180, r: 26 },
  { part: 'eyes', shape: 'c', x: 394, y: 166, r: 17 },
  { part: 'eyes', shape: 'c', x: 446, y: 166, r: 17 },
  { part: 'nose', shape: 'c', x: 420, y: 198, r: 18 },
  { part: 'tongue', shape: 'r', x: 406, y: 242, w: 28, h: 36 },
  { part: 'mouth', shape: 'r', x: 394, y: 226, w: 52, h: 18 },
  { part: 'finger', shape: 'r', x: 316, y: 476, w: 48, h: 30 },
  { part: 'finger', shape: 'r', x: 476, y: 476, w: 48, h: 30 },
  { part: 'thumb', shape: 'c', x: 368, y: 442, r: 15 },
  { part: 'thumb', shape: 'c', x: 472, y: 442, r: 15 },
  { part: 'knee', shape: 'c', x: 401, y: 546, r: 21 },
  { part: 'knee', shape: 'c', x: 439, y: 546, r: 21 },
  { part: 'thigh', shape: 'r', x: 384, y: 472, w: 34, h: 54 },
  { part: 'thigh', shape: 'r', x: 422, y: 472, w: 34, h: 54 },
  { part: 'lungs', shape: 'r', x: 386, y: 318, w: 68, h: 86 },
  { part: 'sore', shape: 'c', x: 356, y: 306, r: 26 },
  { part: 'hand', shape: 'c', x: 340, y: 452, r: 32 },
  { part: 'hand', shape: 'c', x: 500, y: 452, r: 32 },
];
const ALL_PARTS = ['ears', 'eyes', 'finger', 'hand', 'knee', 'lungs', 'mouth', 'nose', 'thigh', 'thumb', 'tongue', 'sore'];
const PART_LABELS = {
  ears: 'ears', eyes: 'eyes', finger: 'finger', hand: 'hand', knee: 'knee',
  lungs: 'lungs', mouth: 'mouth', nose: 'nose', thigh: 'thigh',
  thumb: 'thumb', tongue: 'tongue', sore: 'sore spot',
};
// Ring centre for the feedback highlight, per part.
const RING_AT = {
  ears: [338, 180, 34], eyes: [394, 166, 26], nose: [420, 198, 28],
  tongue: [420, 260, 30], mouth: [420, 235, 30], finger: [340, 491, 32],
  thumb: [368, 442, 24], knee: [401, 546, 30], thigh: [401, 499, 34],
  lungs: [420, 361, 44], sore: [356, 306, 34], hand: [340, 452, 40],
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function partAt(x, y) {
  for (const z of ZONES) {
    if (z.shape === 'c') {
      const dx = x - z.x, dy = y - z.y;
      if (dx * dx + dy * dy <= z.r * z.r) return z.part;
    } else if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z.part;
  }
  return null;
}
function zoneCenter(part) {
  const z = ZONES.find(z => z.part === part);
  if (!z) return null;
  return z.shape === 'c' ? { x: z.x, y: z.y } : { x: z.x + z.w / 2, y: z.y + z.h / 2 };
}

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = more time per round, Power = more points per answer.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PTS = options.power === 'power' ? 75 : 50;
  const S = {
    phase: 'intro', t: 0, round: 0, roundT: 0, points: 0, hits: 0, bestPoints: 0,
    order: [], target: null, chosen: null, feedbackT: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  // 8 rounds: your own part 5 times + 3 other body parts, shuffled.
  function shuffleRounds() {
    const others = ALL_PARTS.filter(p => p !== OWN_PART);
    for (let i = others.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = others[i]; others[i] = others[j]; others[j] = tmp;
    }
    const arr = [OWN_PART, OWN_PART, OWN_PART, OWN_PART, OWN_PART].concat(others.slice(0, 3));
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  function startRound() {
    S.target = S.order[S.round];
    S.roundT = 0; S.chosen = null;
    S.phase = 'ask'; S.t = 0;
  }
  function answer(part) {
    if (S.phase !== 'ask') return false;
    S.chosen = part;
    S.phase = 'feedback'; S.feedbackT = 0; S.t = 0;
    if (part === S.target) {
      const fast = S.roundT <= TIME / 2;
      const pts = PTS + (fast ? 10 : 0);
      S.points += pts; S.hits++;
      if (pts > S.bestPoints) S.bestPoints = pts;
      say(fast ? 'YES! +' + pts + ' (fast!)' : 'YES! +' + pts, '#facc15');
      audio.play('badge'); fx.confetti(420, 300, 50);
    } else if (part === null) {
      say('Too slow! Tap the ' + PART_LABELS[S.target] + '!', '#fca5a5');
      audio.play('aww');
    } else {
      say('Oops! That was the ' + PART_LABELS[part] + '!', '#fca5a5');
      audio.play('aww');
    }
    return true;
  }
  function handleTap(t) {
    answer(partAt(t.x, t.y));
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'Massage CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Correct: <b>${S.hits}</b> of ${ROUNDS}`, `Best tap: <b>${S.bestPoints}</b>`],
      match: { game: 'massage', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'massage') { S.labelKey = 'massage'; input.setLabels('TAP!', 'TAP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') {
      if (S.t > 1.5) { S.order = shuffleRounds(); S.round = 0; startRound(); }
      return;
    }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'ask') {
      S.roundT += dt;
      if (S.roundT > TIME) answer(null); // out of time: no points
    } else if (S.phase === 'feedback') {
      S.feedbackT += dt;
      if (S.feedbackT > 1.6) {
        S.round++;
        if (S.round >= ROUNDS) endGame();
        else startRound();
      }
    }
  }
  // The friendly body diagram, centred on x=420.
  function drawBody(ctx) {
    const SKIN = '#f9d7b9', SHIRT = '#38bdf8', PANTS = '#334155';
    // legs: thighs, shins, shoes
    ctx.fillStyle = PANTS;
    rrect(ctx, 384, 470, 34, 78, 10); ctx.fill();
    rrect(ctx, 422, 470, 34, 78, 10); ctx.fill();
    rrect(ctx, 386, 542, 32, 86, 10); ctx.fill();
    rrect(ctx, 422, 542, 32, 86, 10); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(402, 646, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(438, 646, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
    // knees
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(401, 546, 20, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(439, 546, 20, 0, Math.PI * 2); ctx.fill();
    // arms (behind the torso)
    ctx.strokeStyle = SKIN; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(368, 306); ctx.lineTo(342, 440); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(472, 306); ctx.lineTo(498, 440); ctx.stroke();
    // torso
    ctx.fillStyle = SHIRT;
    rrect(ctx, 360, 290, 120, 186, 26); ctx.fill();
    // lungs inside the chest
    ctx.fillStyle = '#f472b6';
    ctx.beginPath(); ctx.ellipse(402, 361, 15, 38, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(438, 361, 15, 38, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#be185d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(420, 322); ctx.lineTo(420, 348); ctx.stroke();
    // sore spot on the left shoulder (for Massage)
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 === 0 ? 26 : 14;
      const px = 356 + Math.cos(a) * r, py = 306 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(356, 306, 9, 0, Math.PI * 2); ctx.fill();
    // hands
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(340, 452, 30, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(500, 452, 30, 0, Math.PI * 2); ctx.fill();
    // fingers below each hand
    for (const hx of [340, 500]) {
      for (let i = -1; i <= 1; i++) {
        rrect(ctx, hx + i * 15 - 6, 478, 12, 24, 6); ctx.fill();
      }
    }
    // thumbs on the inner side of each hand
    ctx.beginPath(); ctx.arc(368, 442, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(472, 442, 14, 0, Math.PI * 2); ctx.fill();
    // head
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(420, 180, 80, 0, Math.PI * 2); ctx.fill();
    // hair
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath(); ctx.arc(420, 172, 80, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(340, 168, 160, 12);
    // ears
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(338, 180, 24, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(502, 180, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a06b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(338, 180, 12, -1.2, 1.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(502, 180, 12, Math.PI - 1.2, Math.PI + 1.2); ctx.stroke();
    // eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(394, 166, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(446, 166, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(396, 167, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(448, 167, 6, 0, Math.PI * 2); ctx.fill();
    // nose
    ctx.fillStyle = '#eab892';
    ctx.beginPath(); ctx.moveTo(420, 184); ctx.lineTo(410, 206); ctx.lineTo(430, 206); ctx.closePath(); ctx.fill();
    // mouth: open smile with the tongue sticking out
    ctx.fillStyle = '#7f1d1d';
    rrect(ctx, 394, 226, 52, 18, 9); ctx.fill();
    ctx.fillStyle = '#f472b6';
    rrect(ctx, 406, 240, 28, 38, 12); ctx.fill();
    ctx.strokeStyle = '#be185d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(420, 244); ctx.lineTo(420, 272); ctx.stroke();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#334155');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💆‍♀️ Massage 💆‍♀️', 640, 54);
    // the body diagram (tap it!)
    drawBody(ctx);
    if (S.phase === 'ask' || S.phase === 'feedback') {
      hit(250, 90, 340, 590, handleTap);
    }
    // feedback rings: green on the right part, red on a wrong tap
    if (S.phase === 'feedback' && S.target) {
      const g = RING_AT[S.target];
      if (g) {
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(g[0], g[1], g[2] + Math.sin(S.feedbackT * 8) * 4, 0, Math.PI * 2); ctx.stroke();
      }
      if (S.chosen && S.chosen !== S.target) {
        const r = RING_AT[S.chosen];
        if (r) {
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(r[0], r[1], r[2], 0, Math.PI * 2); ctx.stroke();
        }
      }
    }
    // right panel: the prompt + score
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 620, 92, 620, 300, 18); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = "30px 'Lilita One'";
    ctx.fillText('FIND THE PART!', 930, 132);
    if (S.phase !== 'intro' && S.target) {
      ctx.fillStyle = '#fff'; ctx.font = "52px 'Lilita One'";
      ctx.fillText('Tap the ' + PART_LABELS[S.target] + '!', 930, 208);
      ctx.font = '900 22px Nunito';
      ctx.fillText(`Round ${Math.min(S.round + 1, ROUNDS)} of ${ROUNDS}   ·   Score: ${S.points}  (goal ${D.target})`, 930, 268);
      ctx.fillText(`Correct: ${S.hits}`, 930, 300);
      const k = S.phase === 'ask' ? clamp(1 - S.roundT / TIME, 0, 1) : 0;
      ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 660, 326, 540, 12, 6); ctx.fill();
      ctx.fillStyle = k > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 660, 326, 540 * k, 12, 6); ctx.fill();
      ctx.fillStyle = '#cbd5e1'; ctx.font = '800 19px Nunito';
      ctx.fillText(S.phase === 'feedback'
        ? (S.chosen === S.target ? 'That is right!' : S.chosen ? 'That was the ' + PART_LABELS[S.chosen] + ' — green ring is the answer!' : 'Time ran out — green ring is the answer!')
        : 'Tap it on the body, on the left!', 930, 366);
    } else {
      ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'";
      ctx.fillText('Get ready…', 930, 208);
    }
    // your part, big, as a reminder
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 620, 412, 620, 130, 18); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "26px 'Lilita One'"; ctx.textAlign = 'center';
    ctx.fillText('This game is all about the', 930, 452);
    ctx.font = "44px 'Lilita One'"; ctx.fillStyle = '#fde68a';
    ctx.fillText('💆‍♀️ ' + OWN_LABEL + ' 💆‍♀️', 930, 504);
    fx.draw(ctx);
    if (S.phase === 'ask' && S.round === 0 && S.t < 5) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the named part on the body — be quick for a +10 bonus!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.6 && S.phase !== 'end') drawBanner(ctx, S.msg, 930, 600, S.msgT, { size: 44, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 72, sub: `${S.points} points · ${S.hits} of ${ROUNDS} right`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Massage!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__massage = {
    S, D, zones: ZONES, partAt,
    tapPart: part => { const c = zoneCenter(part); return c ? answer(partAt(c.x, c.y)) : false; },
  };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#334155');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('💆‍♀️', 640 + Math.sin(t * 0.8) * 40, 330);
  ctx.fillStyle = '#fff'; ctx.font = "52px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Massage', 640, 600);
  ctx.restore();
}

export default {
  id: 'massage',
  title: 'Massage',
  tagline: 'Get a massage',
  desc: 'Get a massage',
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li><b>Look at the body</b> on the left and read the part to find on the right.</li><li><b>Tap that part on the body</b> — the right tap scores +50 points (tap fast, in the first half of the time, for a +10 bonus).</li><li><b>Wrong part</b> scores nothing — the right part gets a green ring so you learn where it is.</li><li>8 rounds per match, mostly about the sore spot. Beat the goal score to win!</li></ul>`,
  create,
  drawThumb,
};
