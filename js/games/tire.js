// TEMPLATE: CARE — change the tires.
// Parameterized by:
//   tire Tire 🛞 #0c4a6e #0369a1 Change the tires
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'tire';
const TITLE = 'Tire';
const EMOJI = '🛞';
const C1 = '#0c4a6e';
const C2 = '#0369a1';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TOOLS = [{ n: 'Pump', i: '💨' }, { n: 'Sponge', i: '🧽' }, { n: 'Wrench', i: '🔧' }, { n: 'New tire', i: '🛞' }];
const NEEDS = [
  { i: '💨', label: 'Flat!' },
  { i: '🟤', label: 'Dirty!' },
  { i: '🔩', label: 'Loose nuts!' },
  { i: '🕳️', label: 'Worn out!' },
];
const SPOT_X = [250, 500, 750, 1000];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, tool: -1, spots: [], fixed: 0, round: 0, roundT: 0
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
  function newRound() {
    const needs = shuffle([0, 1, 2, 3]);
    S.spots = needs.map((need, k) => ({ x: SPOT_X[k], y: 300, need, done: false }));
    S.tool = -1; S.fixed = 0; S.round++; S.roundT = 0;
  }
  function tapTool(i) {
    if (S.phase !== 'play') return false;
    S.tool = (S.tool === i) ? -1 : i;
    audio.play('tick');
    return true;
  }
  function tapSpot(k) {
    if (S.phase !== 'play' || S.tool < 0) return false;
    const sp = S.spots[k];
    if (!sp || sp.done) return false;
    if (sp.need === S.tool) {
      sp.done = true; S.fixed++; S.hits++;
      addPts(15, sp.x, sp.y - 70); audio.play('point'); fx.confetti(sp.x, sp.y, 14);
      say('Fixed!', '#a3e635');
      if (S.fixed >= S.spots.length) {
        addPts(20, 640, 200); say('Car fixed! +20', '#fde68a');
        audio.play('badge'); fx.rain(1280, 160); S.roundT = 0.9;
      }
      return true;
    }
    S.timeLeft = Math.max(0, S.timeLeft - 2);
    say('Wrong tool! -2s', '#fca5a5'); audio.play('aww');
    return false;
  }
  function fix(t, k) { tapTool(t); return tapSpot(k); }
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
      stats: [`Points: <b>${S.points}</b>`, `Fixed: <b>${S.hits}</b>`, `Cars: <b>${S.round}</b>`],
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
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.roundT > 0) { S.roundT -= dt; if (S.roundT <= 0) newRound(); }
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
    ctx.fillText(`Fixed: ${S.hits} · Car ${S.round}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    // garage
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 520, 1280, 200);
    ctx.fillStyle = '#f8fafc'; ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🚗  Fix the tires!  🚗', 640, 140);
    for (let k = 0; k < S.spots.length; k++) {
      const sp = S.spots[k];
      // tire
      ctx.fillStyle = sp.done ? '#16a34a' : '#1f2937';
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 78, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sp.done ? '#bbf7d0' : '#6b7280';
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 18, 0, Math.PI * 2); ctx.fill();
      // problem icon
      ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (sp.done) ctx.fillText('✅', sp.x, sp.y - 108);
      else {
        ctx.fillText(NEEDS[sp.need].i, sp.x, sp.y - 108);
        ctx.fillStyle = '#fff'; ctx.font = '900 17px Nunito';
        ctx.fillText(NEEDS[sp.need].label, sp.x, sp.y + 108);
      }
      if (S.phase === 'play' && !sp.done) hit(sp.x - 84, sp.y - 84, 168, 168, () => tapSpot(k));
    }
    // tools tray
    const TW = 170, TH = 104, TY = 566;
    const tx0 = 640 - (TOOLS.length * (TW + 14)) / 2 + 7;
    for (let i = 0; i < TOOLS.length; i++) {
      const x = tx0 + i * (TW + 14);
      ctx.fillStyle = S.tool === i ? '#fde68a' : 'rgba(255,255,255,.95)';
      rrect(ctx, x, TY, TW, TH, 14); ctx.fill();
      if (S.tool === i) { ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5; rrect(ctx, x, TY, TW, TH, 14); ctx.stroke(); }
      ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(TOOLS[i].i, x + TW / 2, TY + 38);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 16px Nunito';
      ctx.fillText(TOOLS[i].n, x + TW / 2, TY + 84);
      if (S.phase === 'play') hit(x, TY, TW, TH, () => tapTool(i));
    }
    if (S.phase === 'play' && S.tool < 0) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap a tool below, then tap the tire that needs it!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 96, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 111);
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__tire'] = { S, D, tapTool, tapSpot, fix, newRound };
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
    ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(280 + i * 240, 380, 80, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b7280'; ctx.beginPath(); ctx.arc(280 + i * 240, 380, 44, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Change the tires",
  desc: "Change the tires",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Each tire has a problem — look at the icon above it!</li><li><b>Tap a tool</b> at the bottom, then <b>tap the tire</b> that needs it. The right tool scores <b>+15</b>.</li><li>A wrong tool costs <b>2 seconds</b>. Fix all 4 tires for a <b>+20 bonus</b>, then fix the next car!</li><li>Reach the goal before the timer runs out!</li></ul>`,
  create,
  drawThumb,
};
