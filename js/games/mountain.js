// REBUILT 2026-12-07 (w4-nature): MAZE — plays like the real activity.
//   mountain Mountain ⛰️ 🚩 #831843 #9d174d 10
//   Climb the highest mountain
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 6, items: 10 },
  pro: { target: 7, items: 10 },
  legend: { target: 8, items: 10 },
  boost: { target: 5, items: 9 },
  tough: { target: 9, items: 10 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));


function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const SLOW = options.power === 'speed' ? 1.35 : 1;
  const GOAL = D.target * 10;
  const TIME = 150 * (options.power === 'speed' ? 1.5 : 1);
  const MAP = [
    '###############',
    '#S#.....#.....#',
    '#.###.###.###.#',
    '#...#.......#.#',
    '###.#.#######.#',
    '#.#.#...#...#.#',
    '#.#.#####.#K#T#',
    '#.#.#..K..#...#',
    '#.#K#.#######.#',
    '#.T...#......G#',
    '###############'
  ];
  const ROWS = MAP.length, COLS = MAP[0].length;
  const CELL = 52;
  const OX = 640 - (COLS * CELL) / 2, OY = 120;
  const S = {
    phase: 'intro', t: 0, px: 0, py: 0, sx: 0, sy: 0, gx: 0, gy: 0,
    keys: [], keysGot: 0, points: 0, bestPoints: 0, traps: 0,
    moveT: 0, msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const c = MAP[y][x];
    if (c === 'S') { S.px = x; S.py = y; S.sx = x; S.sy = y; }
    if (c === 'G') { S.gx = x; S.gy = y; }
    if (c === 'K') S.keys.push({ x, y, got: false });
  }
  function isWall(x, y) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return true;
    return MAP[y][x] === '#';
  }
  function stepTo(x, y) {
    if (S.phase !== 'play') return false;
    if (Math.abs(x - S.px) + Math.abs(y - S.py) !== 1) return false;
    if (isWall(x, y)) return false;
    S.px = x; S.py = y;
    const k = S.keys.find(kk => !kk.got && kk.x === x && kk.y === y);
    if (k) {
      k.got = true; S.keysGot++;
      S.points += Math.round(10 * PWR);
      say('FLAG! +' + Math.round(10 * PWR), '#a3e635'); audio.play('point');
      fx.confetti(OX + x * CELL + CELL / 2, OY + y * CELL + CELL / 2, 20);
      if (S.points > S.bestPoints) S.bestPoints = S.points;
    }
    if (MAP[y][x] === 'T') {
      S.traps++; S.points = Math.max(0, S.points - 10);
      say('AVALANCHE! BACK TO START! -10', '#fca5a5'); audio.play('aww');
      S.px = S.sx; S.py = S.sy;
    }
    if (x === S.gx && y === S.gy) {
      S.points += Math.round(50 * PWR);
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      endGame();
    }
    return true;
  }
  function bfsPath(tx, ty) {
    const prev = {};
    const key = (x, y) => x + ',' + y;
    const q = [[S.px, S.py]];
    const seen = new Set([key(S.px, S.py)]);
    while (q.length) {
      const [x, y] = q.shift();
      if (x === tx && y === ty) {
        const path = [];
        let cur = key(tx, ty);
        while (cur !== key(S.px, S.py)) {
          const [cx, cy] = cur.split(',').map(Number);
          path.unshift([cx, cy]);
          cur = prev[cur];
        }
        return path;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (isWall(nx, ny) || seen.has(key(nx, ny))) continue;
        seen.add(key(nx, ny));
        prev[key(nx, ny)] = key(x, y);
        q.push([nx, ny]);
      }
    }
    return null;
  }
  function solvePath() {
    // path that visits every uncollected key, then the summit
    let path = [];
    let fx0 = S.px, fy0 = S.py;
    const save = [S.px, S.py];
    for (const k of S.keys) {
      if (k.got) continue;
      const p = bfsPath(k.x, k.y);
      if (!p) return null;
      path = path.concat(p);
      S.px = k.x; S.py = k.y;
    }
    const gp = bfsPath(S.gx, S.gy);
    S.px = save[0]; S.py = save[1];
    if (!gp) return null;
    return path.concat(gp);
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'SUMMIT CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Flags: <b>${S.keysGot}</b>`, `Avalanches: <b>${S.traps}</b>`, `Time left: <b>${Math.max(0, Math.ceil(TIME - S.t))}s</b>`],
      match: { game: 'mountain', difficulty: options.difficulty, won: win, points: S.points, hits: S.keysGot, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    if (S.labelKey !== 'mountain') { S.labelKey = 'mountain'; input.setLabels('CLIMB!', 'CLIMB!'); }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    if (S.t > TIME) { endGame(); return; }
    S.moveT -= dt;
    if (S.moveT <= 0) {
      const dx = input.mx, dy = input.my;
      if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
        const nx = S.px + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0);
        const ny = S.py + (Math.abs(dy) >= Math.abs(dx) ? Math.sign(dy) : 0);
        if (stepTo(nx, ny)) S.moveT = 0.16;
      }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#831843'); bg.addColorStop(1, '#9d174d');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.font = '60px serif'; ctx.textAlign = 'center';
    ctx.fillText('❄️', 120, 110); ctx.fillText('❄️', 1160, 110);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⛰️ Mountain ⛰️', 640, 52);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const c = MAP[y][x];
      const px = OX + x * CELL, py = OY + y * CELL;
      if (c === '#') {
        ctx.fillStyle = '#3f3f46'; rrect(ctx, px + 1, py + 1, CELL - 2, CELL - 2, 8); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, px + 1, py + 1, CELL - 2, 14, 8); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,.08)'; rrect(ctx, px + 1, py + 1, CELL - 2, CELL - 2, 8); ctx.fill();
      }
      if (c === 'T') { ctx.font = '34px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('❄️', px + CELL / 2, py + CELL / 2); }
      if (c === 'G') { ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏔️', px + CELL / 2, py + CELL / 2); }
    }
    for (const k of S.keys) {
      if (k.got) continue;
      ctx.font = '36px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🚩', OX + k.x * CELL + CELL / 2, OY + k.y * CELL + CELL / 2);
    }
    // the climber
    const bob = Math.sin(S.t * 4) * 3;
    ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧗', OX + S.px * CELL + CELL / 2, OY + S.py * CELL + CELL / 2 + bob);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Flags: ${S.keysGot} / ${S.keys.length}   Time: ${Math.max(0, Math.ceil(TIME - S.t))}s`, 42, 66);
    fx.draw(ctx);
    if (S.phase === 'play' && S.keysGot === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Move with the joystick — grab the flags, then reach the summit!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Mountain!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__mountain'] = { S, D, stepTo, bfsPath, solvePath, goal: GOAL, isWall };
  audio.setCrowd(0.12);
  return { update, draw };
}


function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#831843'); bg.addColorStop(1, '#9d174d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('⛰️', 640, 360);
  ctx.font = '110px serif'; ctx.fillText('🧗', 300, 200); ctx.fillText('🚩', 980, 220);
  ctx.restore();
}

export default {
  id: 'mountain',
  title: 'Mountain',
  tagline: 'Climb the highest mountain',
  desc: 'Climb the highest mountain',
  music: 'menu',
  labels: { a: 'CLIMB!', b: 'CLIMB!' },
  options: [],
  howto: `<ul><li>You are a climber 🧗 at the bottom of the mountain — <b>move with the joystick or arrow keys</b> through the paths!</li><li><b>Grab the red flags</b> 🚩 along the way — each one is +10. The snowy summit 🏔️ is +50!</li><li><b>Watch out for avalanches</b> ❄️ — they send you back to the start and cost 10 points!</li><li>Reach the summit and score enough points to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
