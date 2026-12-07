// REBUILD: SLIDE — Puzzle plays like the real thing.
// Puzzle 🧩 #0c4a6e #0369a1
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


const PICT = ['🧩', '🌈', '🚀', '🌙', '⭐', '🐸', '🍇', '🎈'];
const TILE_COLS = ['#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6', '#facc15', '#22c55e', '#a855f7', '#ef4444'];
const GX = 405, GY = 168, TS = 150, TG = 10;

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const MOVE_LIMIT = Math.round((options.power === 'speed' ? 150 : 100));
  const S = {
    phase: 'intro', t: 0, board: [0, 1, 2, 3, 4, 5, 6, 7, 8], sol: [], moves: 0,
    puzzleNo: 0, solved: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const gapPos = () => S.board.indexOf(8);
  function shuffle() {
    S.board = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const made = [];
    let prev = -1;
    for (let i = 0; i < 50; i++) {
      const g = gapPos();
      const gr = (g / 3) | 0, gc = g % 3;
      const opts = [];
      if (gr > 0) opts.push(g - 3); if (gr < 2) opts.push(g + 3);
      if (gc > 0) opts.push(g - 1); if (gc < 2) opts.push(g + 1);
      const pick = opts[(Math.random() * opts.length) | 0];
      const val = S.board[pick];
      if (val === prev) { i--; continue; }
      prev = val;
      S.board[g] = val; S.board[pick] = 8;
      made.push(val);
    }
    S.sol = made.reverse();
    S.moves = 0;
  }
  function newPuzzle() {
    S.puzzleNo++;
    if (S.puzzleNo > D.rounds) { endGame(); return; }
    shuffle();
    say(`Puzzle ${S.puzzleNo} — slide the tiles!`, '#fff');
  }
  function moveTile(pos) {
    if (S.phase !== 'play') return false;
    const g = gapPos();
    const gr = (g / 3) | 0, gc = g % 3, pr = (pos / 3) | 0, pc = pos % 3;
    if (Math.abs(gr - pr) + Math.abs(gc - pc) !== 1) return false;
    const val = S.board[pos];
    S.board[g] = val; S.board[pos] = 8;
    S.moves++; S.hits++;
    if (S.sol.length && S.sol[0] === val) S.sol.shift();
    audio.play('tick');
    if (S.board.every((v, i) => v === i || (i === 8 && v === 8))) {
      S.solved++;
      const pts = Math.round(50 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`PUZZLE SOLVED! +${pts}`, '#facc15');
      audio.play('badge'); fx.confetti(640, 380, 60); fx.rain(1280, 120);
      if (S.solved >= D.target) { endGame(); return true; }
      newPuzzle();
      return true;
    }
    if (S.moves >= MOVE_LIMIT) {
      say('Out of moves — next puzzle!', '#fca5a5');
      audio.play('aww');
      newPuzzle();
    }
    return true;
  }
  function solveStep() {
    if (S.phase !== 'play' || !S.sol.length) return false;
    const val = S.sol[0];
    const pos = S.board.indexOf(val);
    return moveTile(pos);
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.solved >= D.target;
    say(win ? 'Puzzle CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.solved >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.solved} PUZZLES SOLVED · GOAL ${D.target}`,
      stats: [`Solved: <b>${S.solved}</b>`, `Points: <b>${S.points}</b>`, `Puzzles: <b>${S.puzzleNo}</b>`],
      match: { game: 'puzzle', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'puzzle') { S.labelKey = 'puzzle'; input.setLabels('MOVE', 'MOVE'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; newPuzzle(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#0c4a6e'); bg.addColorStop(1, '#0369a1');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧩 Puzzle 🧩', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Solved: ${S.solved}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Puzzle ${Math.min(S.puzzleNo, D.rounds)} of ${D.rounds} · Moves: ${S.moves}/${MOVE_LIMIT}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}`, 934, 40);
    ctx.fillText('Tap a tile next to the empty space!', 934, 66);
    // solved picture strip (the goal)
    ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 990, 110, 266, 46, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 16px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('Solve it to look like this:', 1123, 126);
    for (let i = 0; i < 8; i++) {
      ctx.font = '22px serif';
      ctx.fillText(PICT[i], 1010 + i * 32, 148);
    }
    // board
    for (let i = 0; i < 9; i++) {
      const r = (i / 3) | 0, c = i % 3;
      const x = GX + c * (TS + TG), y = GY + r * (TS + TG);
      const v = S.board[i];
      if (v === 8) {
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
        rrect(ctx, x, y, TS, TS, 16); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,255,255,.10)'; rrect(ctx, x, y, TS, TS, 16); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('EMPTY', x + TS / 2, y + TS / 2);
        continue;
      }
      const g = gapPos(); const gr = (g / 3) | 0, gc = g % 3;
      const movable = Math.abs(gr - r) + Math.abs(gc - c) === 1;
      ctx.fillStyle = TILE_COLS[v]; rrect(ctx, x, y, TS, TS, 16); ctx.fill();
      if (movable) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; rrect(ctx, x + 3, y + 3, TS - 6, TS - 6, 14); ctx.stroke(); }
      else { ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; rrect(ctx, x + 3, y + 3, TS - 6, TS - 6, 14); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, x, y, TS, 46, 16); ctx.fill();
      ctx.font = '72px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(PICT[v], x + TS / 2, y + TS / 2 + 4);
      if (S.phase === 'play') hit(x, y, TS, TS, () => moveTile(i));
    }
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('Yellow edge = this tile can slide!', 640, 668);
    fx.draw(ctx);
    if (S.phase === 'play' && S.puzzleNo === 1 && S.moves === 0) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap a tile with a yellow edge to slide it into the empty space!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#0369a1' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.solved} puzzles solved · ${S.points} points`, color: S.msgColor, glow: '#0369a1' });
    if (S.phase === 'intro') drawBanner(ctx, 'Puzzle!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#0369a1' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__puzzle'] = { S, D, PICT, moveTile, solveStep, gapPos, solution: () => S.sol.slice() };
  audio.setCrowd(0.12);
  return { update, draw };
}
// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#0c4a6e'); bg.addColorStop(1, '#0369a1');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = 405 + c * 160, y = 168 + r * 160;
    if (r === 2 && c === 2) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); rrect(ctx, x, y, 150, 150, 16); ctx.stroke(); ctx.setLineDash([]); continue; }
    const cols = ['#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6', '#facc15', '#22c55e', '#a855f7', '#ef4444'];
    ctx.fillStyle = cols[r * 3 + c]; rrect(ctx, x, y, 150, 150, 16); ctx.fill();
    ctx.font = '72px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(['🧩', '🌈', '🚀', '🌙', '⭐', '🐸', '🍇', '🎈'][r * 3 + c], x + 75, y + 78);
  }
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🧩', 1120, 620);
  ctx.restore();
}

export default {
  id: 'puzzle',
  title: 'Puzzle',
  tagline: 'Solve a big jigsaw puzzle',
  desc: 'Solve a big jigsaw puzzle',
  music: 'menu',
  labels: { a: 'MOVE', b: 'MOVE' },
  options: [],
  howto: `<ul><li><b>A real sliding puzzle!</b> The picture is all mixed up in a 3x3 grid with one empty space.</li><li><b>Tap a tile next to the empty space</b> (yellow edge) to slide it in. Put the picture back in order — top row 🧩🌈🚀, then 🌙⭐🐸, then 🍇🎈.</li><li><b>Solve puzzles to win!</b> Each solved puzzle is 50 points. You get a fresh puzzle if you run out of moves.</li><li>Solve enough puzzles to reach the goal!</li></ul>`,
  create,
  drawThumb,
};
