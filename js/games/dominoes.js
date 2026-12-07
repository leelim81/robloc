// REBUILD: PLACE — Dominoes plays like the real thing.
// Dominoes 🎲 #1a2e05 #3f6212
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


const SLOT_NEEDS = [1, 2, 3, 4, 5];
function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const MAX_WRONG = options.power === 'speed' ? 5 : 3;
  const GOAL = D.target * 20;
  const S = {
    phase: 'intro', t: 0, board: 0, items: [], slots: [], selected: -1,
    placed: 0, wrongs: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newBoard() {
    S.board++;
    if (S.board > D.rounds) { endGame(); return; }
    const needs = SLOT_NEEDS.slice();
    for (let i = needs.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [needs[i], needs[j]] = [needs[j], needs[i]]; }
    S.slots = needs.map(n => ({ need: n, filled: null }));
    const as = [1, 2, 3, 4, 5];
    for (let i = as.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [as[i], as[j]] = [as[j], as[i]]; }
    S.items = as.map(a => ({ a, b: ((Math.random() * 6) | 0) + 1, placed: false }));
    S.selected = -1; S.placed = 0; S.wrongs = 0;
    say(`Domino line ${S.board} — match the numbers!`, '#fff');
  }
  function correctSlot(i) {
    const it = S.items[i];
    if (!it) return -1;
    return S.slots.findIndex(s => s.need === it.a && !s.filled);
  }
  function place(i, j) {
    if (S.phase !== 'play') return false;
    const it = S.items[i], slot = S.slots[j];
    if (!it || !slot || it.placed || slot.filled) return false;
    if (it.a === slot.need) {
      it.placed = true; slot.filled = it;
      S.placed++; S.hits++;
      const pts = Math.round(20 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      S.selected = -1;
      say(`SNAP! ${it.a} matches! +${pts}`, '#a3e635');
      audio.play('badge'); fx.confetti(640, 300, 24);
      if (S.points >= GOAL) { endGame(); return true; }
      if (S.placed >= 5) newBoard();
      return true;
    }
    S.wrongs++;
    say(`Nope! That domino needs a ${it.a} spot.`, '#fca5a5');
    audio.play('aww');
    if (S.wrongs >= MAX_WRONG) {
      say('Line messed up — new line!', '#fca5a5');
      newBoard();
    }
    return false;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'Dominoes CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Dominoes placed: <b>${S.hits}</b>`, `Lines: <b>${S.board}</b>`],
      match: { game: 'dominoes', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'dominoes') { S.labelKey = 'dominoes'; input.setLabels('PLACE', 'PLACE'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; newBoard(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function drawDomino(ctx, x, y, w, h, a, b, ghost) {
    ctx.fillStyle = ghost ? 'rgba(255,255,255,.12)' : '#fff';
    rrect(ctx, x, y, w, h, 14); ctx.fill();
    if (ghost) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); rrect(ctx, x + 2, y + 2, w - 4, h - 4, 12); ctx.stroke(); ctx.setLineDash([]); }
    else { ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3; rrect(ctx, x + 2, y + 2, w - 4, h - 4, 12); ctx.stroke(); }
    ctx.strokeStyle = ghost ? 'rgba(255,255,255,.5)' : '#1f2937'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h - 8); ctx.stroke();
    const pip = (cx, cy, n) => {
      const pts = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n] || [];
      ctx.fillStyle = ghost ? 'rgba(255,255,255,.55)' : '#1f2937';
      for (const [dx, dy] of pts) { ctx.beginPath(); ctx.arc(cx + dx * 16, cy + dy * 13, 6, 0, Math.PI * 2); ctx.fill(); }
    };
    pip(x + w / 4, y + h / 2, a);
    pip(x + (3 * w) / 4, y + h / 2, b);
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎲 Dominoes 🎲', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Line ${Math.min(S.board, D.rounds)} of ${D.rounds} · Wrong: ${S.wrongs}/${MAX_WRONG}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Placed: ${S.placed} / 5`, 934, 40);
    ctx.fillText('Match the domino number to the spot!', 934, 66);
    // table
    ctx.fillStyle = 'rgba(120,53,15,.55)'; rrect(ctx, 90, 180, 1100, 220, 24); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('THE LINE — tap a domino below, then tap its matching spot', 640, 210);
    for (let j = 0; j < 5; j++) {
      const x = 130 + j * 210, y = 250;
      const slot = S.slots[j];
      if (slot && slot.filled) drawDomino(ctx, x, y, 180, 90, slot.filled.a, slot.filled.b, false);
      else if (slot) {
        drawDomino(ctx, x, y, 180, 90, slot.need, 0, true);
        ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
        ctx.fillText(`needs ${slot.need}`, x + 90, y + 118);
      }
      if (S.phase === 'play' && S.selected >= 0) hit(x, y, 180, 90, () => place(S.selected, j));
    }
    // domino tray
    ctx.fillStyle = 'rgba(15,23,42,.5)'; rrect(ctx, 90, 440, 1100, 190, 24); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('YOUR DOMINOES — tap one to pick it up', 640, 470);
    for (let i = 0; i < 5; i++) {
      const it = S.items[i];
      const x = 130 + i * 210, y = 500;
      if (!it) continue;
      if (it.placed) {
        ctx.fillStyle = 'rgba(34,197,94,.4)'; rrect(ctx, x, y, 180, 90, 14); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center'; ctx.fillText('✓ PLACED', x + 90, y + 48);
        continue;
      }
      if (S.selected === i) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6; rrect(ctx, x - 4, y - 4, 188, 98, 16); ctx.stroke(); }
      drawDomino(ctx, x, y, 180, 90, it.a, it.b, false);
      if (S.phase === 'play') hit(x, y, 180, 90, () => { S.selected = i; audio.play('tick'); say(`Picked up ${it.a}|${it.b} — now tap its spot!`, '#fff'); });
    }
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('Tip: a domino with 3 dots on the left goes on the spot that needs 3!', 640, 668);
    fx.draw(ctx);
    if (S.phase === 'play' && S.placed === 0 && S.wrongs === 0 && S.board === 1) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap a domino, then tap the spot with the same number!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#3f6212' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.hits} dominoes placed`, color: S.msgColor, glow: '#3f6212' });
    if (S.phase === 'intro') drawBanner(ctx, 'Dominoes!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#3f6212' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__dominoes'] = { S, D, GOAL, place, correctSlot, items: () => S.items, slots: () => S.slots };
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
  for (let j = 0; j < 5; j++) {
    const x = 130 + j * 210, y = 250;
    ctx.fillStyle = '#fff'; rrect(ctx, x, y, 180, 90, 14); ctx.fill();
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3; rrect(ctx, x + 2, y + 2, 176, 86, 12); ctx.stroke();
    ctx.fillStyle = '#1f2937'; ctx.font = '900 34px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${j + 1} | ${5 - j}`, x + 90, y + 46);
  }
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🎲', 1120, 620);
  ctx.restore();
}

export default {
  id: 'dominoes',
  title: 'Dominoes',
  tagline: 'Line up the dominoes and knock them down',
  desc: 'Line up the dominoes and knock them down',
  music: 'menu',
  labels: { a: 'PLACE', b: 'PLACE' },
  options: [],
  howto: `<ul><li><b>Real dominoes!</b> Your dominoes sit in the tray. Each one has dots on both ends.</li><li><b>Tap a domino to pick it up</b>, then <b>tap the spot on the line that needs its left-hand number</b> — a 3 goes on the spot that needs 3!</li><li>Right spot snaps in for 20 points. Wrong spot 3 times and the line is gone — a new line starts.</li><li>Reach the goal points to win!</li></ul>`,
  create,
  drawThumb,
};
