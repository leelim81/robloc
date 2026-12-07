// REBUILT 2026-12-07 (w7-drive): HIDDEN — find the 3 things on the list to escape the room!
// A busy scene full of things. The checklist at the top shows 3 things to
// find: tap them. A wrong tap costs 2 seconds. Find all 3 and a new
// checklist appears. Beat the clock!
// Parameterized: escaperoom Escape Room 🔐 #3b0764 #6b21a8
// Based on js/games/drums.js (proven file shape).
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
// [emoji, name] — 12 things hidden in the scene.
const POOL = [['🔑', 'Key'], ['📝', 'Note'], ['🔍', 'Magnifier'], ['🕯️', 'Candle'], ['🗺️', 'Map'], ['📚', 'Books'], ['🖼️', 'Picture'], ['⏰', 'Clock'], ['🪑', 'Chair'], ['💡', 'Lamp'], ['🧩', 'Puzzle'], ['🎩', 'Hat']];
const TIME = 60;
const SLOTS = [
  [150, 210], [330, 190], [520, 220], [700, 190], [880, 210], [1080, 200],
  [180, 360], [380, 380], [580, 350], [780, 380], [980, 360], [1130, 370],
  [250, 540], [470, 570], [700, 540], [920, 570], [1100, 540], [620, 460],
];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 1.5x time on the clock; Power = every point 1.5x.
  const TIME_MULT = options.power === 'speed' ? 1.5 : 1;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  // Scatter the 12 things over random slots; 3 of them sit half-hidden
  // behind furniture.
  const slots = [...SLOTS];
  for (let i = slots.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [slots[i], slots[j]] = [slots[j], slots[i]]; }
  const items = POOL.map(([emoji, name], i) => ({
    emoji, name, x: slots[i][0], y: slots[i][1],
    size: 40 + ((Math.random() * 24) | 0),
    behind: i < 3, found: false,
  }));
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME * TIME_MULT,
    items, check: [], found: 0, points: 0, bestPoints: 0, wrong: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  function newChecklist() {
    const left = S.items.filter(it => !it.found);
    for (let i = left.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [left[i], left[j]] = [left[j], left[i]]; }
    S.check = left.slice(0, 3);
  }
  newChecklist();

  function tapAt(x, y) {
    if (S.phase !== 'play') return;
    // A checklist item?
    for (const it of S.check) {
      if (!it.found && Math.hypot(it.x - x, it.y - y) < 52) {
        it.found = true;
        S.found++;
        const p = pts(20);
        S.points += p;
        say(`FOUND ${it.emoji} +${p}`, '#4ade80');
        audio.play('badge'); fx.confetti(it.x, it.y, 30);
        fx.text(`+${p}`, it.x, it.y - 30, { color: '#4ade80', size: 30 });
        if (S.points > S.bestPoints) S.bestPoints = S.points;
        if (S.check.every(c => c.found)) {
          say('ALL FOUND! NEW LIST!', '#fde68a');
          audio.play('point');
          newChecklist();
        }
        return;
      }
    }
    // Wrong tap: costs 2 seconds.
    S.wrong++;
    S.timeLeft = Math.max(0, S.timeLeft - 2);
    say('NOT THAT ONE! -2s', '#fca5a5'); audio.play('aww');
    fx.text('-2s', x, y - 20, { color: '#fca5a5', size: 26 });
  }

  // Tap the first thing still on the checklist — the debug auto-player.
  function auto() {
    const next = S.check.find(c => !c.found);
    if (next) tapAt(next.x, next.y);
  }

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.found >= D.target;
    S.bestPoints = S.points;
    say(win ? 'Escape Room CHAMP!' : 'TIME UP', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }

  function report() {
    const win = S.found >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.found} FOUND · GOAL ${D.target}`,
      stats: [`Found: <b>${S.found}</b>`, `Points: <b>${S.points}</b>`, `Wrong taps: <b>${S.wrong}</b>`, `Time left: <b>${Math.max(0, Math.ceil(S.timeLeft))}s</b>`],
      match: { game: 'escaperoom', difficulty: options.difficulty, won: win, points: S.points, hits: S.found, bestPoints: S.bestPoints },
    });
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'escaperoom') { S.labelKey = 'escaperoom'; input.setLabels('FOUND!', 'FOUND!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
  }

  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
        const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#6b21a8');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    ctx.fillStyle = '#78350f'; ctx.fillRect(x0, 600, W, 120);
    ctx.fillStyle = '#92400e'; rrect(ctx, 60, 180, 200, 420, 10); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    for (let i = 0; i < 3; i++) ctx.fillRect(76, 210 + i * 120, 168, 60);
    ctx.fillStyle = '#78350f'; rrect(ctx, 1020, 420, 200, 180, 10); ctx.fill();
    ctx.fillStyle = '#fde68a'; rrect(ctx, 540, 170, 200, 120, 8); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.font = '48px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌄', 640, 230);
    ctx.fillStyle = '#7c2d12'; rrect(ctx, 480, 620, 320, 50, 20); ctx.fill();
    ctx.font = '56px serif'; ctx.fillText('🛋️', 880, 560);
    // Title.
    ctx.fillStyle = '#fff'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🔐 Escape Room 🔐', 640, 40);
    // Checklist bar.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 300, 64, 680, 64, 16); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('FIND:', 320, 96);
    S.check.forEach((c, i) => {
      const cx = 400 + i * 210;
      ctx.fillStyle = c.found ? 'rgba(74,222,128,.25)' : 'rgba(255,255,255,.12)';
      rrect(ctx, cx, 72, 190, 48, 12); ctx.fill();
      ctx.font = '30px serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(c.emoji, cx + 10, 97);
      ctx.fillStyle = c.found ? '#4ade80' : '#fff'; ctx.font = '900 18px Nunito';
      ctx.fillText(c.found ? '✓ ' + c.name : c.name, cx + 48, 97);
    });
    // HUD: found + time.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 64, 250, 64, 16); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`Found: ${S.found} / ${D.target}`, 44, 86);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(S.timeLeft))}s`, 44, 112);
    const tk = clamp(S.timeLeft / (TIME * TIME_MULT), 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 1010, 84, 240, 12, 6); ctx.fill();
    ctx.fillStyle = tk > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 1010, 84, 240 * tk, 12, 6); ctx.fill();
    // The hidden things. Behind-furniture ones are drawn first, then a
    // furniture corner covers part of them.
    for (const it of S.items) {
      if (!it.behind) continue;
      ctx.font = `${it.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.emoji, it.x, it.y);
      ctx.fillStyle = '#5b21b6';
      rrect(ctx, it.x + 6, it.y + 4, 54, 46, 8); ctx.fill();
      if (it.found) {
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(it.x, it.y, it.size * 0.7, 0, Math.PI * 2); ctx.stroke();
      }
    }
    for (const it of S.items) {
      if (it.behind) continue;
      ctx.font = `${it.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.emoji, it.x, it.y);
      if (it.found) {
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(it.x, it.y, it.size * 0.7, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // Whole scene is tappable.
    if (S.phase === 'play') hit(x0, 130, W, H - 130, t => tapAt(t.x, t.y));
    fx.draw(ctx);
    if (S.phase === 'play' && S.t < 4) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the 3 things on the checklist — wrong taps cost 2 seconds!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 140, w, 32, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 156);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 300, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 88, sub: `${S.points} points · ${S.found} found`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Escape Room!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__escaperoom'] = { S, D, auto, tapAt, checklist: () => S.check.filter(c => !c.found) };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#6b21a8');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // A few of the hidden things, scattered like in the game.
  const spots = [[300, 300], [640, 220], [980, 320], [420, 480], [860, 500]];
  const emojis = ['🔑', '📝', '🔍', '🕯️', '🗺️'];
  ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  spots.forEach(([x, y], i) => ctx.fillText(emojis[i % emojis.length], x, y + Math.sin(t * 1.5 + i) * 8));
  ctx.font = '150px serif';
  ctx.fillText('🔍', 640, 620);
  ctx.restore();
}

export default {
  id: 'escaperoom',
  title: 'Escape Room',
  tagline: 'Escape the room',
  desc: 'Escape the room',
  music: 'menu',
  labels: { a: 'FOUND!', b: 'FOUND!' },
  options: [],
  howto: `<ul><li>You're locked in! The <b>checklist</b> at the top shows 3 things to find.</li><li><b>Tap them</b> in the room — a key, a note, a magnifier… some are half-hidden behind furniture!</li><li>Each find is 20 points. A <b>wrong tap costs 2 seconds</b>!</li><li>Find all 3 and a new list appears. Find enough before the clock runs out!</li></ul>`,
  create,
  drawThumb,
};
