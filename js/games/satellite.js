// TEMPLATE: PLACE2 — launch a satellite.
// Parameterized by:
//   satellite Satellite 🛰️ #500724 #831843 Launch a satellite
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'satellite';
const TITLE = 'Satellite';
const EMOJI = '🛰️';
const C1 = '#500724';
const C2 = '#831843';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PARTS = [{"n": "Body", "i": "🛰️"}, {"n": "Left panel", "i": "🔲"}, {"n": "Right panel", "i": "🔲"}, {"n": "Dish", "i": "📡"}, {"n": "Antenna", "i": "📶"}, {"n": "Engine", "i": "🔥"}];
const SLOT_POS = [{"x": 580, "y": 240, "w": 120, "h": 120}, {"x": 400, "y": 260, "w": 140, "h": 80}, {"x": 740, "y": 260, "w": 140, "h": 80}, {"x": 590, "y": 130, "w": 100, "h": 70}, {"x": 720, "y": 140, "w": 80, "h": 60}, {"x": 600, "y": 390, "w": 80, "h": 70}];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, sel: -1, tray: [], slots: [], used: {}, built: 0, buildT: 0, placed: 0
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
  function newBuild() {
    const idx = shuffle(PARTS.map((_, i) => i)).slice(0, D.steps);
    const pos = shuffle(SLOT_POS.map((_, i) => i)).slice(0, D.steps);
    S.slots = idx.map((p, k) => ({ ...SLOT_POS[pos[k]], part: p, done: false }));
    S.tray = shuffle(idx.slice());
    S.used = {}; S.sel = -1; S.placed = 0; S.buildT = 0;
  }
  function tapPart(i) {
    if (S.phase !== 'play' || S.buildT > 0) return false;
    if (S.used[S.tray[i]]) return false;
    S.sel = (S.sel === i) ? -1 : i;
    audio.play('tick');
    return true;
  }
  function tapSlot(j) {
    if (S.phase !== 'play' || S.buildT > 0 || S.sel < 0) return false;
    const sl = S.slots[j];
    if (!sl || sl.done) return false;
    const part = S.tray[S.sel];
    if (sl.part === part) {
      sl.done = true; S.used[part] = true; S.sel = -1; S.placed++; S.hits++;
      addPts(20, sl.x + sl.w / 2, sl.y);
      audio.play('point'); fx.confetti(sl.x + sl.w / 2, sl.y + sl.h / 2, 16);
      say('Snapped in!', '#a3e635');
      if (S.placed >= S.slots.length) {
        S.built++; addPts(20, 640, 200); say('Satellite ready! +20', '#fde68a');
        audio.play('badge'); fx.rain(1280, 160); S.buildT = 0.9;
      }
      return true;
    }
    S.timeLeft = Math.max(0, S.timeLeft - 2);
    say('Wrong spot! -2s', '#fca5a5'); audio.play('aww');
    return false;
  }
  function solveOne() {
    if (S.phase !== 'play') return false;
    const j = S.slots.findIndex(s => !s.done);
    if (j < 0) return false;
    const part = S.slots[j].part;
    const i = S.tray.findIndex(p => p === part);
    if (i < 0) return false;
    tapPart(i); tapSlot(j);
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
      stats: [`Points: <b>${S.points}</b>`, `Built: <b>${S.built}</b>`, `Placed: <b>${S.hits}</b>`],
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
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newBuild(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.buildT > 0) { S.buildT -= dt; if (S.buildT <= 0) newBuild(); }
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
    ctx.fillText(`Built: ${S.built} · Placed: ${S.hits}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '26px serif'; ctx.textAlign = 'center';
    ctx.fillText('⭐', 150, 160); ctx.fillText('⭐', 1120, 200); ctx.fillText('⭐', 640, 110); ctx.fillText('✨', 300, 480); ctx.fillText('✨', 1000, 480);
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(640, 760, 260, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(640, 760, 260, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.fillText('Build the satellite, then BLAST OFF!', 640, 130);
    for (let j = 0; j < S.slots.length; j++) {
      const sl = S.slots[j];
      ctx.save();
      if (sl.done) {
        ctx.fillStyle = 'rgba(255,255,255,.95)'; rrect(ctx, sl.x, sl.y, sl.w, sl.h, 12); ctx.fill();
        ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(PARTS[sl.part].i, sl.x + sl.w / 2, sl.y + sl.h / 2);
      } else {
        ctx.setLineDash([10, 8]); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4;
        rrect(ctx, sl.x, sl.y, sl.w, sl.h, 12); ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.4; ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(PARTS[sl.part].i, sl.x + sl.w / 2, sl.y + sl.h / 2 - 8); ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff'; ctx.font = '900 15px Nunito';
        ctx.fillText(PARTS[sl.part].n, sl.x + sl.w / 2, sl.y + sl.h - 12);
      }
      ctx.restore();
      if (S.phase === 'play') hit(sl.x - 6, sl.y - 6, sl.w + 12, sl.h + 12, () => tapSlot(j));
    }
    // parts tray
    const TW = 150, TH = 104, TY = 566;
    const tx0 = 640 - (S.tray.length * (TW + 14)) / 2 + 7;
    for (let i = 0; i < S.tray.length; i++) {
      const p = S.tray[i]; const x = tx0 + i * (TW + 14);
      const used = !!S.used[p];
      ctx.fillStyle = used ? 'rgba(15,23,42,.35)' : (S.sel === i ? '#fde68a' : 'rgba(255,255,255,.95)');
      rrect(ctx, x, TY, TW, TH, 14); ctx.fill();
      if (S.sel === i) { ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5; rrect(ctx, x, TY, TW, TH, 14); ctx.stroke(); }
      ctx.globalAlpha = used ? 0.25 : 1;
      ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(PARTS[p].i, x + TW / 2, TY + 38);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 16px Nunito';
      ctx.fillText(PARTS[p].n, x + TW / 2, TY + 84);
      ctx.globalAlpha = 1;
      if (S.phase === 'play' && !used) hit(x, TY, TW, TH, () => tapPart(i));
    }
    if (S.phase === 'play' && S.sel < 0) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap a part below, then tap where it goes!';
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
  if (typeof window !== 'undefined') window['__satellite'] = { S, D, tapPart, tapSlot, solveOne, newBuild };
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
    ctx.setLineDash([12, 9]); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 5;
    rrect(ctx, 340 + i * 220, 480, 150, 120, 14); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Launch a satellite",
  desc: "Launch a satellite",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li><b>Tap a part</b> in the tray at the bottom — it lights up.</li><li><b>Tap the slot</b> it belongs in. The right slot snaps it in for <b>+20 points</b>!</li><li>A wrong slot costs <b>2 seconds</b>. Finish the whole build for a <b>+20 bonus</b>, then build another!</li><li>Reach the goal before the timer runs out!</li></ul>`,
  create,
  drawThumb,
};
