// MECHANIC: MAZE — Haunted House: find your way through the maze, grab the keys, reach the goal.
//   hauntedhouse Haunted House 👻 👻 🪨 #1a2e05 #3f6212 10
// Rebuilt 2026-12-07 (w5-dig): was DIG template; now a real maze adventure.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 4, digs: 10 },
  pro: { target: 5, digs: 10 },
  legend: { target: 6, digs: 10 },
  boost: { target: 3, digs: 9 },
  tough: { target: 7, digs: 10 },
};
// Win = reach the goal (+50) or finish the timer with points >= D.target.
// Keys are +10, traps send you back to the start and cost 10 points.
const TIME = { boost: 90, rookie: 75, pro: 60, legend: 50, tough: 40 };
const DATA = {"maze": ["###############", "#S..#...#...#.#", "#.#.#.#.#.#.#.#", "#.#...#...#...#", "#.#####.#####.#", "#.....#.....#.#", "#.###.#.###.#.#", "#K..#.#...#.#G#", "###############"], "player": "🧒", "goal": "🚪", "goalName": "the exit", "key": "🍬", "trap": "👻", "trapName": "Ghost", "floor": "#3f6212", "floor2": "#365314"};
const COLS = 15, ROWS = 9, CELL = 64, MX0 = 160, MY0 = 120;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const KEY_PTS = Math.round(10 * PWR);
  const GOAL_PTS = Math.round(50 * PWR);
  const diffKey = options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie');
  const totalTime = TIME[diffKey] * (options.power === 'speed' ? 1.5 : 1);
  const MOVE_CD = 0.16 * (options.power === 'speed' ? 0.65 : 1);
  // Parse the maze: # wall, . floor, S start, G goal, K key, T trap.
  const walls = new Set();
  const keys = [];
  const traps = [];
  let start = { c: 1, r: 1 }, goal = { c: 13, r: 7 };
  DATA.maze.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '#') walls.add(c + ',' + r);
      else if (ch === 'S') start = { c, r };
      else if (ch === 'G') goal = { c, r };
      else if (ch === 'K') keys.push({ c, r, taken: false });
      else if (ch === 'T') traps.push({ c, r });
    }
  });
  const S = {
    phase: 'intro', t: 0, pc: start.c, pr: start.r, start,
    keys: 0, points: 0, hits: 0, bestPoints: 0,
    timeLeft: totalTime, moveCd: 0, msg: null, msgT: 0, msgColor: '#fff', reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const cellX = c => MX0 + c * CELL + CELL / 2;
  const cellY = r => MY0 + r * CELL + CELL / 2;
  function tryStep(dc, dr) {
    const nc = S.pc + dc, nr = S.pr + dr;
    if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) return false;
    if (walls.has(nc + ',' + nr)) { audio.play('tick'); return false; }
    S.pc = nc; S.pr = nr;
    const key = keys.find(k => !k.taken && k.c === nc && k.r === nr);
    if (key) {
      key.taken = true; S.keys++; S.hits++; S.points += KEY_PTS;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`${DATA.key} Key! +${KEY_PTS}`, '#facc15');
      audio.play('point'); fx.confetti(cellX(nc), cellY(nr), 24);
    }
    const trap = traps.find(tp => tp.c === nc && tp.r === nr);
    if (trap) {
      S.points = Math.max(0, S.points - 10);
      S.pc = start.c; S.pr = start.r;
      say(`${DATA.trap} ${DATA.trapName}! Back to start! -10`, '#fca5a5');
      audio.play('aww');
      return true;
    }
    if (nc === goal.c && nr === goal.r) {
      S.points += GOAL_PTS;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      endGame(true);
    }
    return true;
  }
  // Breadth-first search for the next step towards the goal (traps avoided).
  function nextStep() {
    const prev = new Map();
    const q = [[S.pc, S.pr]];
    prev.set(S.pc + ',' + S.pr, null);
    const dirs = [[0, -1, 'up'], [0, 1, 'down'], [-1, 0, 'left'], [1, 0, 'right']];
    while (q.length) {
      const [c, r] = q.shift();
      if (c === goal.c && r === goal.r) {
        let cur = c + ',' + r, step = null;
        while (prev.get(cur)) { step = prev.get(cur); cur = step.from; }
        return step ? step.dir : null;
      }
      for (const [dc, dr, dir] of dirs) {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
        if (walls.has(nc + ',' + nr)) continue;
        if (traps.some(tp => tp.c === nc && tp.r === nr)) continue;
        const key = nc + ',' + nr;
        if (prev.has(key)) continue;
        prev.set(key, { from: c + ',' + r, dir });
        q.push([nc, nr]);
      }
    }
    return null;
  }
  function endGame(wonByGoal) {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = wonByGoal || S.points >= D.target;
    say(win ? 'Haunted House CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Keys: <b>${S.keys}</b>`, `Time left: <b>${Math.ceil(S.timeLeft)}s</b>`],
      match: { game: 'hauntedhouse', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    if (S.labelKey !== 'hauntedhouse') { S.labelKey = 'hauntedhouse'; input.setLabels('GO!', 'GO!'); }
    input.setTapMode(false);
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(false); return; }
    S.moveCd -= dt;
    if (S.moveCd > 0) return;
    const mx = input.mx, my = input.my;
    if (Math.abs(mx) < 0.45 && Math.abs(my) < 0.45) return;
    let moved = false;
    if (Math.abs(mx) >= Math.abs(my)) moved = tryStep(mx > 0 ? 1 : -1, 0);
    else moved = tryStep(0, my > 0 ? 1 : -1);
    if (moved) S.moveCd = MOVE_CD;
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('👻 Haunted House 👻', 640, 44);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 330, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Keys: ${S.keys}   Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 926, 16, 330, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Goal: ${DATA.goal} ${DATA.goalName}`, 944, 40);
    ctx.fillText(`Trap: ${DATA.trap} ${DATA.trapName}`, 944, 66);
    // maze floor + walls
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = MX0 + c * CELL, y = MY0 + r * CELL;
        if (walls.has(c + ',' + r)) {
          ctx.fillStyle = '#1e293b'; rrect(ctx, x + 1, y + 1, CELL - 2, CELL - 2, 8); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, x + 1, y + 1, CELL - 2, 12, 8); ctx.fill();
        } else {
          ctx.fillStyle = (c + r) % 2 === 0 ? DATA.floor : DATA.floor2;
          ctx.fillRect(x, y, CELL, CELL);
        }
      }
    }
    // goal
    const gx = cellX(goal.c), gy = cellY(goal.r);
    ctx.fillStyle = 'rgba(250,204,21,.35)';
    ctx.beginPath(); ctx.arc(gx, gy, 30 + Math.sin(S.t * 4) * 4, 0, Math.PI * 2); ctx.fill();
    ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(DATA.goal, gx, gy);
    // keys
    for (const k of keys) {
      if (k.taken) continue;
      ctx.font = '40px serif';
      ctx.fillText(DATA.key, cellX(k.c), cellY(k.r) + Math.sin(S.t * 4 + k.c) * 3);
    }
    // traps
    for (const tp of traps) {
      ctx.font = '40px serif';
      ctx.fillText(DATA.trap, cellX(tp.c), cellY(tp.r));
    }
    // player
    const px = cellX(S.pc), py = cellY(S.pr);
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath(); ctx.ellipse(px, py + 22, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(DATA.player, px, py);
    fx.draw(ctx);
    if (S.phase === 'play' && S.t < 5 && S.keys === 0) {
      ctx.font = '800 17px Nunito'; const text = 'Use the joystick or arrow keys — reach the ' + DATA.goalName + '!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 105);
    }
    if (S.msg && S.msgT < 1.6 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'FIND THE WAY!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__hauntedhouse'] = {
    S, D, goal,
    player: () => ({ c: S.pc, r: S.pr }),
    nextStep: () => nextStep(),
    step: (dir) => {
      if (S.phase !== 'play') return false;
      if (dir === 'up') return tryStep(0, -1);
      if (dir === 'down') return tryStep(0, 1);
      if (dir === 'left') return tryStep(-1, 0);
      if (dir === 'right') return tryStep(1, 0);
      return false;
    },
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
  bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // mini maze walls
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(300, 160, 680, 40); ctx.fillRect(300, 520, 680, 40);
  ctx.fillRect(300, 160, 40, 400); ctx.fillRect(940, 160, 40, 400);
  ctx.fillRect(520, 160, 40, 220); ctx.fillRect(720, 340, 40, 220);
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('👻', 420, 420);
  ctx.font = '90px serif';
  ctx.fillText('🗝️', 850, 260);
  ctx.restore();
}

export default {
  id: 'hauntedhouse',
  title: 'Haunted House',
  tagline: 'Explore a haunted house',
  desc: 'Explore a haunted house',
  music: 'menu',
  labels: { a: 'GO!', b: 'GO!' },
  options: [],
  howto: `<ul><li><b>Move with the joystick or arrow keys</b> through the maze.</li><li>Collect keys (+10) and reach the glowing goal (+50) to win!</li><li>Watch out for <b>traps</b> — they send you back to the start and cost 10 points!</li><li>Beat the clock!</li></ul>`,
  create,
  drawThumb,
};
