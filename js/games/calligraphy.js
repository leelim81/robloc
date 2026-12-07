// REBUILT 2026-12-07 (w2-craft): JIGSAW — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'calligraphy';
const TITLE = 'Calligraphy';
const EMOJI = '✒️';
const C1 = '#1e1b4b';
const C2 = '#312e81';
const PIECES = ['🖋️', '✒️', '📝', '✍️', '🌀', '☀️'];
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const TIME = (D.time || 150) * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = (n) => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, sel: -1, pieces: [], done: 0, pics: 0,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    S.points += n; S.hits++;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${n}`, x, y, { color: '#fde68a', size: 30 });
  };
  const losePts = (n) => { S.points = Math.max(0, S.points - n); };
  function endGame(won) {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = won !== undefined ? won : (S.points >= D.target);
    S.won = win;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = !!S.won;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Hits: <b>${S.hits}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: 'calligraphy', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  const SLOT_X = (c) => 365 + c * 175;
  const SLOT_Y = (r) => 150 + r * 175;
  const TRAY_X = (i) => 45 + i * 200;
  function newPic() {
    const order = shuffle([0, 1, 2, 3, 4, 5]);
    S.pieces = order.map((slot, i) => ({ icon: PIECES[slot], slot, placed: false, tray: i }));
    S.done = 0; S.sel = -1;
  }
  function placePiece(pi, slot) {
    const p = S.pieces[pi];
    if (!p || p.placed) return false;
    if (p.slot === slot) {
      p.placed = true; S.done++;
      addPts(pts(20), SLOT_X(slot % 3) + 75, SLOT_Y((slot / 3) | 0) + 75);
      audio.play('point');
      if (S.done >= 6) {
        addPts(pts(30), 640, 300);
        S.pics++;
        say('PICTURE DONE! +30', '#fde68a');
        fx.confetti(640, 320, 40);
        audio.play('badge');
        newPic();
      } else {
        say('SNAP! It fits!', '#a3e635');
      }
      return true;
    }
    S.timeLeft = Math.max(0, S.timeLeft - 2);
    say('Not there! -2s', '#fca5a5');
    audio.play('aww');
    return false;
  }
  function placeNext() {
    for (let i = 0; i < S.pieces.length; i++) {
      if (!S.pieces[i].placed) { placePiece(i, S.pieces[i].slot); return true; }
    }
    return false;
  }
  newPic();

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'calligraphy') { S.labelKey = 'calligraphy'; input.setLabels('PLACE!', 'PLACE!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }

  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE}`, 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);

    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Pictures: ${S.pics}   Pieces: ${S.done}/6`, 974, 40);
    ctx.fillText('Tap a piece, then its spot!', 974, 66);


    // picture outline slots (3x2)
    for (let s = 0; s < 6; s++) {
      const x = SLOT_X(s % 3), y = SLOT_Y((s / 3) | 0);
      const p = S.pieces.find((q) => q.slot === s);
      ctx.fillStyle = p && p.placed ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.16)';
      rrect(ctx, x, y, 150, 150, 16); ctx.fill();
      ctx.strokeStyle = p && p.placed ? '#4ade80' : 'rgba(255,255,255,.55)';
      ctx.lineWidth = 4; ctx.setLineDash([10, 8]); rrect(ctx, x, y, 150, 150, 16); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '64px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (p && p.placed) { ctx.fillText(p.icon, x + 75, y + 78); }
      else { ctx.globalAlpha = 0.35; ctx.fillText(PIECES[s], x + 75, y + 78); ctx.globalAlpha = 1; }
      if (S.phase === 'play') hit(x, y, 150, 150, () => { if (S.sel >= 0) { placePiece(S.sel, s); S.sel = -1; } });
    }
    // tray of pieces at the bottom
    ctx.fillStyle = 'rgba(15,23,42,.55)'; rrect(ctx, 30, 545, 1220, 140, 18); ctx.fill();
    for (let i = 0; i < S.pieces.length; i++) {
      const p = S.pieces[i];
      if (p.placed) continue;
      const x = TRAY_X(i), y = 565;
      const sel = S.sel === i;
      ctx.fillStyle = sel ? '#fde68a' : '#fff';
      rrect(ctx, x, y, 190, 105, 16); ctx.fill();
      if (sel) { ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; rrect(ctx, x, y, 190, 105, 16); ctx.stroke(); }
      ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.icon, x + 95, y + 55);
      if (S.phase === 'play') hit(x, y, 190, 105, () => { S.sel = sel ? -1 : i; audio.play('tick'); });
    }
    if (S.sel >= 0) {
      ctx.font = '800 20px Nunito'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center';
      ctx.fillText('Now tap where it goes in the picture!', 640, 530);
    }

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__calligraphy'] = { S, D, placeNext, slotX: SLOT_X, slotY: SLOT_Y };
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
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = 365 + c * 175, y = 150 + r * 175;
    ctx.fillStyle = (r * 3 + c) < 4 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.16)';
    rrect(ctx, x, y, 150, 150, 16); ctx.fill();
    ctx.font = '64px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(PIECES[r * 3 + c], x + 75, y + 78);
  }
  ctx.fillStyle = '#fde68a'; rrect(ctx, 1010, 565, 190, 105, 16); ctx.fill();
  ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(PIECES[5], 1105, 620);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Write calligraphy',
  desc: 'Write calligraphy',
  music: 'menu',
  labels: { a: 'PLACE!', b: 'PLACE!' },
  options: [],
  howto: `<ul><li><b>Tap a piece</b> in the tray at the bottom — it lifts up.</li><li><b>Tap its spot</b> in the picture outline. Right spot snaps in (+20), wrong spot costs 2 seconds.</li><li>Finish all 6 pieces to complete the picture (+30) and start a new one.</li><li>Reach the goal score before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
