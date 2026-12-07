// REBUILD: JIGSAW — Scrapbook plays like the real thing.
// Scrapbook 📓 #500724 #831843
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

const PICS = [["🏖️", "🌊", "☀️", "🐚", "🌴", "⛱️"], ["🎂", "🎈", "🎉", "🎁", "🍰", "🥳"], ["🧺", "🍿", "🥔", "🍓", "🍈", "🥤"], ["🦁", "🐘", "🦒", "🌳", "🌴", "🦩"], ["🚀", "🌙", "⭐", "🌍", "👽", "🛰️"], ["🌻", "🌹", "🍀", "🐝", "🧺", "☀️"], ["☃️", "❄️", "🏂", "🎿", "🔥", "☕"], ["🚜", "🐄", "🐔", "🌽", "🥔", "☀️"]];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const MAX_WRONG = options.power === 'speed' ? 5 : 3;
  const GOAL = D.target * 20;
  const S = {
    phase: 'intro', t: 0, picNo: 0, pics: [], pic: null, pieces: [], slots: [],
    selected: -1, placed: 0, wrongs: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newPic() {
    S.picNo++;
    if (S.picNo > D.rounds) { endGame(); return; }
    const pic = S.pics[S.picNo - 1];
    S.pic = pic;
    S.slots = pic.map(e => ({ e, filled: false }));
    const order = [0, 1, 2, 3, 4, 5];
    for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
    S.pieces = order.map(i => ({ e: pic[i], slot: i, placed: false }));
    S.selected = -1; S.placed = 0; S.wrongs = 0;
    say(`Scrapbook page ${S.picNo} — finish the picture!`, '#fff');
  }
  function correctSlot(p) {
    const pc = S.pieces[p];
    if (!pc) return -1;
    return pc.slot;
  }
  function placePiece(p, s) {
    if (S.phase !== 'play') return false;
    const pc = S.pieces[p], slot = S.slots[s];
    if (!pc || !slot || pc.placed || slot.filled) return false;
    if (pc.slot === s) {
      pc.placed = true; slot.filled = true;
      S.placed++; S.hits++;
      const pts = Math.round(20 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      S.selected = -1;
      say(`SNAP! +${pts}`, '#a3e635');
      audio.play('badge'); fx.confetti(640, 300, 24);
      if (S.points >= GOAL) { endGame(); return true; }
      if (S.placed >= 6) newPic();
      return true;
    }
    S.wrongs++;
    say('That piece goes somewhere else!', '#fca5a5');
    audio.play('aww');
    if (S.wrongs >= MAX_WRONG) {
      say('Page messed up — new page!', '#fca5a5');
      newPic();
    }
    return false;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'Scrapbook CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Pieces placed: <b>${S.hits}</b>`, `Pages: <b>${S.picNo}</b>`],
      match: { game: 'scrapbook', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'scrapbook') { S.labelKey = 'scrapbook'; input.setLabels('PLACE', 'PLACE'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') {
      if (S.t > 1.2) {
        S.phase = 'play'; S.t = 0;
        S.pics = PICS.slice();
        for (let i = S.pics.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [S.pics[i], S.pics[j]] = [S.pics[j], S.pics[i]]; }
        S.picNo = 0;
        newPic();
      }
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
    ctx.fillText('📓 Scrapbook 📓', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Page ${Math.min(S.picNo, D.rounds)} of ${D.rounds} · Wrong: ${S.wrongs}/${MAX_WRONG}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Pieces: ${S.placed} / 6`, 934, 40);
    ctx.fillText('Tap a piece, then its spot!', 934, 66);
    // outline board
    ctx.fillStyle = 'rgba(255,255,255,.10)'; rrect(ctx, 320, 110, 640, 330, 24); ctx.fill();
    for (let s = 0; s < 6; s++) {
      const r = (s / 3) | 0, c = s % 3;
      const x = 350 + c * 205, y = 130 + r * 155;
      const slot = S.slots[s];
      if (slot && slot.filled) {
        ctx.fillStyle = '#fff'; rrect(ctx, x, y, 185, 135, 14); ctx.fill();
        ctx.font = '72px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(slot.e, x + 92, y + 70);
      } else if (slot) {
        ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        rrect(ctx, x, y, 185, 135, 14); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.font = '72px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(slot.e, x + 92, y + 70);
      }
      if (S.phase === 'play' && S.selected >= 0) hit(x, y, 185, 135, () => placePiece(S.selected, s));
    }
    // pieces tray
    ctx.fillStyle = 'rgba(15,23,42,.5)'; rrect(ctx, 90, 470, 1100, 180, 24); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('YOUR PIECES — tap one to pick it up', 640, 500);
    for (let p = 0; p < 6; p++) {
      const pc = S.pieces[p];
      const x = 130 + p * 180, y = 520;
      if (!pc) continue;
      if (pc.placed) {
        ctx.fillStyle = 'rgba(34,197,94,.4)'; rrect(ctx, x, y, 150, 110, 14); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center'; ctx.fillText('✓ DONE', x + 75, y + 58);
        continue;
      }
      if (S.selected === p) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6; rrect(ctx, x - 4, y - 4, 158, 118, 16); ctx.stroke(); }
      ctx.fillStyle = '#fff'; rrect(ctx, x, y, 150, 110, 14); ctx.fill();
      ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(pc.e, x + 75, y + 58);
      if (S.phase === 'play') hit(x, y, 150, 110, () => { S.selected = p; audio.play('tick'); say(`Picked up ${pc.e} — find its spot!`, '#fff'); });
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#831843' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.hits} pieces placed`, color: S.msgColor, glow: '#831843' });
    if (S.phase === 'intro') drawBanner(ctx, 'Scrapbook!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#831843' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__scrapbook'] = { S, D, GOAL, PICS, placePiece, correctSlot, pieces: () => S.pieces, slots: () => S.slots };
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
  for (let s = 0; s < 6; s++) {
    const r = (s / 3) | 0, c = s % 3;
    const x = 350 + c * 205, y = 130 + r * 155;
    ctx.fillStyle = s < 4 ? '#fff' : 'rgba(255,255,255,.18)'; rrect(ctx, x, y, 185, 135, 14); ctx.fill();
    ctx.font = '72px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(['🏖️', '🌊', '☀️', '🐚', '🌴', '⛱️'][s], x + 92, y + 70);
  }
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('📓', 1120, 620);
  ctx.restore();
}

export default {
  id: 'scrapbook',
  title: 'Scrapbook',
  tagline: 'Make a scrapbook',
  desc: 'Make a scrapbook',
  music: 'menu',
  labels: { a: 'PLACE', b: 'PLACE' },
  options: [],
  howto: `<ul><li><b>Make a real scrapbook page!</b> The picture outline is in the middle — you can see faint pictures where each piece goes.</li><li><b>Tap a piece in the tray</b> to pick it up, then <b>tap the outline spot it belongs in</b>. Right spot snaps in for 20 points!</li><li>Wrong spot 3 times and the page is gone — a new page starts. Finish enough pieces to reach the goal!</li></ul>`,
  create,
  drawThumb,
};
