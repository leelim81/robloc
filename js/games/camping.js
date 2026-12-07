// TEMPLATE: HIDDEN — camp under the stars.
// Parameterized by:
//   camping Camping ⛺ #1a2e05 #3f6212 Camp under the stars
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'camping';
const TITLE = 'Camping';
const EMOJI = '⛺';
const C1 = '#1a2e05';
const C2 = '#3f6212';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SCENE = [{"name": "Tent", "i": "⛺", "x": 200, "y": 300, "s": 64}, {"name": "Pine tree", "i": "🌲", "x": 120, "y": 220, "s": 64}, {"name": "Campfire", "i": "🔥", "x": 640, "y": 480, "s": 60}, {"name": "Marshmallow", "i": "🍡", "x": 700, "y": 430, "s": 48}, {"name": "Lantern", "i": "🏮", "x": 950, "y": 300, "s": 56}, {"name": "Backpack", "i": "🎒", "x": 350, "y": 480, "s": 56}, {"name": "Boots", "i": "🥾", "x": 500, "y": 520, "s": 52}, {"name": "Fish", "i": "🐟", "x": 1080, "y": 420, "s": 52}, {"name": "Star", "i": "⭐", "x": 950, "y": 150, "s": 44}, {"name": "Moon", "i": "🌙", "x": 150, "y": 130, "s": 56}, {"name": "Owl", "i": "🦉", "x": 1150, "y": 250, "s": 56}, {"name": "Mushroom", "i": "🍄", "x": 300, "y": 560, "s": 48}, {"name": "Compass", "i": "🧭", "x": 820, "y": 540, "s": 52}, {"name": "Binoculars", "i": "🔭", "x": 1050, "y": 520, "s": 52}];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, targets: [], found: 0, listT: 0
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
  function newChecklist() {
    const idx = shuffle(SCENE.map((_, i) => i)).slice(0, 3);
    S.targets = idx.map(i => ({ ...SCENE[i], idx: i, found: false }));
    S.listT = 0;
  }
  function tapScene(i) {
    if (S.phase !== 'play' || S.listT > 0) return false;
    const tg = S.targets.find(t => t.idx === i && !t.found);
    if (tg) {
      tg.found = true; S.found++; S.hits++;
      addPts(20, tg.x, tg.y - 36); audio.play('point'); fx.confetti(tg.x, tg.y, 16);
      say(`Found the ${tg.name}!`, '#a3e635');
      if (S.targets.every(x => x.found)) {
        addPts(10, 640, 200); say('All found! New list!', '#fde68a');
        audio.play('badge'); S.listT = 0.8;
      }
      return true;
    }
    S.timeLeft = Math.max(0, S.timeLeft - 2);
    say('Not on the list! -2s', '#fca5a5'); audio.play('aww');
    return false;
  }
  function find(i) {
    if (S.phase !== 'play' || !S.targets[i] || S.targets[i].found) return false;
    return tapScene(S.targets[i].idx);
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
      stats: [`Points: <b>${S.points}</b>`, `Found: <b>${S.found}</b>`],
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
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newChecklist(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.listT > 0) { S.listT -= dt; if (S.listT <= 0) newChecklist(); }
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
    ctx.fillText(`Found: ${S.found}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    // night campsite
    ctx.fillStyle = '#fde68a'; ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⭐', 120, 130); ctx.fillText('⭐', 1140, 120); ctx.fillText('⭐', 640, 110);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 540, 1280, 180);
    // checklist bar
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 340, 92, 600, 64, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('FIND:', 358, 124);
    for (let i = 0; i < S.targets.length; i++) {
      const tg = S.targets[i]; const x = 440 + i * 160;
      ctx.font = '34px serif'; ctx.textAlign = 'center';
      ctx.globalAlpha = tg.found ? 0.35 : 1;
      ctx.fillText(tg.i, x, 124);
      ctx.fillStyle = '#fff'; ctx.font = '900 15px Nunito';
      ctx.fillText(tg.name, x + 26, 124);
      if (tg.found) { ctx.fillStyle = '#4ade80'; ctx.font = '900 22px Nunito'; ctx.fillText('✓', x - 30, 124); }
      ctx.globalAlpha = 1;
    }
    // scene items
    for (let i = 0; i < SCENE.length; i++) {
      const it = SCENE[i];
      const tg = S.targets.find(t => t.idx === i);
      ctx.font = `${it.s || 56}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.i, it.x, it.y);
      if (tg && tg.found) {
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(it.x, it.y, 46, 0, Math.PI * 2); ctx.stroke();
      }
      if (S.phase === 'play') hit(it.x - 48, it.y - 48, 96, 96, () => tapScene(i));
    }
    // trees in front for hiding
    ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌲', 60, 500); ctx.fillText('🌲', 1220, 500);
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__camping'] = { S, D, tapScene, find, newChecklist };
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
  ctx.font = '80px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('⛺', 380, 420); ctx.fillText('🌲', 900, 400); ctx.fillText('🔥', 640, 480);
  ctx.fillText('⭐', 300, 200); ctx.fillText('🌙', 980, 200);
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Camp under the stars",
  desc: "Camp under the stars",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Look at the <b>checklist</b> at the top — 3 things to find in the busy scene!</li><li><b>Tap</b> each one to find it for <b>+20 points</b>. A wrong tap costs <b>2 seconds</b>.</li><li>Find all 3 and a new checklist appears! Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
