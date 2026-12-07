// MECHANIC: HIDDEN — Magnifying Glass: spot the hidden objects in a busy scene.
//   magnifyingglass Magnifying Glass 🔍 🐞 🪨 #7c2d12 #9a3412 10
// Rebuilt 2026-12-07 (w5-dig): was DIG template; now a real hidden-object scene.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 4, digs: 10 },
  pro: { target: 5, digs: 10 },
  legend: { target: 6, digs: 10 },
  boost: { target: 3, digs: 9 },
  tough: { target: 7, digs: 10 },
};
// Win = find D.target hidden objects before the time runs out. D.target is a
// count here, so the timer is set per difficulty (boost is the friendliest).
const TIME = { boost: 120, rookie: 90, pro: 75, legend: 60, tough: 45 };
const DATA = {"bg": ["🔍", "🐞", "🌸"], "decoys": ["🌸", "🌼", "🍀", "🌿", "🐝", "🦋", "🪨", "💧", "🌸", "🌼", "🍀", "🌿", "🐝", "🦋", "🌼"], "targets": [{"e": "🐞", "name": "Ladybug"}, {"e": "🐛", "name": "Caterpillar"}, {"e": "🐜", "name": "Ant"}, {"e": "🕷️", "name": "Spider"}, {"e": "🐌", "name": "Snail"}, {"e": "🍄", "name": "Mushroom"}], "rot": 1};
const SLOTS = [
  { x: 110, y: 215, s: 56 }, { x: 300, y: 195, s: 48 }, { x: 480, y: 220, s: 60 },
  { x: 660, y: 200, s: 50 }, { x: 850, y: 215, s: 58 }, { x: 1040, y: 200, s: 48 },
  { x: 180, y: 335, s: 52 }, { x: 380, y: 345, s: 60 }, { x: 580, y: 330, s: 46 },
  { x: 780, y: 345, s: 56 }, { x: 980, y: 335, s: 50 }, { x: 1160, y: 340, s: 54 },
  { x: 130, y: 480, s: 58 }, { x: 330, y: 495, s: 48 }, { x: 520, y: 480, s: 60 },
  { x: 720, y: 495, s: 52 }, { x: 920, y: 485, s: 56 }, { x: 1120, y: 490, s: 50 },
  { x: 230, y: 615, s: 54 }, { x: 640, y: 625, s: 58 }, { x: 1050, y: 615, s: 52 },
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const FIND_PTS = Math.round(20 * PWR);
  const diffKey = options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie');
  const totalTime = TIME[diffKey] * (options.power === 'speed' ? 1.5 : 1);
  const S = {
    phase: 'intro', t: 0, found: 0, points: 0, hits: 0, bestPoints: 0,
    timeLeft: totalTime, msg: null, msgT: 0, msgColor: '#fff', reported: false,
    round: 0, checklist: [], objects: [],
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newRound() {
    S.round++;
    const pool = DATA.targets.map((t, i) => i);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const pick = pool.slice(0, 3);
    S.checklist = pick.map(i => ({ ...DATA.targets[i], slot: (DATA.rot + i) % SLOTS.length, found: false }));
    const used = new Set(S.checklist.map(c => c.slot));
    const objs = S.checklist.map(c => ({ e: c.e, name: c.name, x: SLOTS[c.slot].x, y: SLOTS[c.slot].y, s: SLOTS[c.slot].s + 6, target: true, ref: c }));
    let di = 0;
    for (let s = 0; s < SLOTS.length; s++) {
      if (used.has(s)) continue;
      objs.push({ e: DATA.decoys[di % DATA.decoys.length], name: '', x: SLOTS[s].x, y: SLOTS[s].y, s: SLOTS[s].s - 6, target: false, ref: null });
      di++;
    }
    S.objects = objs;
  }
  function tapObject(o) {
    if (S.phase !== 'play' || !o) return;
    if (o.target && !o.ref.found) {
      o.ref.found = true;
      S.found++; S.hits++; S.points += FIND_PTS;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`${o.e} FOUND! +${FIND_PTS}`, '#facc15');
      audio.play('badge'); fx.confetti(o.x, o.y, 36);
      if (S.found >= D.target) { endGame(); return; }
      if (S.checklist.every(c => c.found)) {
        say('Checklist done! Here is a new list!', '#a3e635');
        newRound();
      }
    } else if (o.target && o.ref.found) {
      say('Already found that one!', '#cbd5e1');
    } else {
      S.timeLeft = Math.max(0, S.timeLeft - 2);
      say('Not that one! -2s', '#fca5a5');
      audio.play('tick');
    }
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.found >= D.target;
    say(win ? 'Magnifying Glass CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.found >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.found} FOUND · GOAL ${D.target}`,
      stats: [`Found: <b>${S.found}</b>`, `Points: <b>${S.points}</b>`, `Time left: <b>${Math.ceil(S.timeLeft)}s</b>`],
      match: { game: 'magnifyingglass', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'magnifyingglass') { S.labelKey = 'magnifyingglass'; input.setLabels('TAP!', 'TAP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#7c2d12'); bg.addColorStop(1, '#9a3412');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // faint background scene shapes
    ctx.globalAlpha = 0.16; ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(DATA.bg[0], 150, 560); ctx.fillText(DATA.bg[1] || DATA.bg[0], 1130, 560);
    ctx.fillText(DATA.bg[2] || DATA.bg[0], 640, 660);
    ctx.globalAlpha = 1;
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🔍 Magnifying Glass 🔍', 640, 44);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Found: ${S.found}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    // checklist bar
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 380, 16, 520, 66, 14); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.font = '900 16px Nunito'; ctx.textAlign = 'left';
    ctx.fillText('FIND:', 396, 50);
    S.checklist.forEach((c, i) => {
      const cx = 470 + i * 160;
      ctx.font = '34px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = c.found ? 0.45 : 1;
      ctx.fillText(c.e, cx, 50);
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.found ? '#4ade80' : '#fff'; ctx.font = '900 15px Nunito'; ctx.textAlign = 'left';
      ctx.fillText(c.found ? '✓ ' + c.name : c.name, cx + 26, 50);
    });
    // scene objects
    for (const o of S.objects) {
      ctx.font = `${o.s}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.e, o.x, o.y);
      if (o.target && o.ref && o.ref.found) {
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.s * 0.62, 0, Math.PI * 2); ctx.stroke();
      }
      if (S.phase === 'play') hit(o.x - o.s / 2, o.y - o.s / 2, o.s, o.s, () => tapObject(o));
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.round === 1 && S.t < 5) {
      ctx.font = '800 17px Nunito'; const text = 'Tap the 3 things on your checklist!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 92, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 109);
    }
    if (S.msg && S.msgT < 1.6 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.found} found`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'FIND IT!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__magnifyingglass'] = {
    S, D,
    targets: () => S.checklist.map(c => ({ e: c.e, name: c.name, x: SLOTS[c.slot].x, y: SLOTS[c.slot].y, found: c.found })),
    solveOne: () => { const c = S.checklist.find(cc => !cc.found); if (c) tapObject(S.objects.find(o => o.ref === c)); },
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
  bg.addColorStop(0, '#7c2d12'); bg.addColorStop(1, '#9a3412');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🔍', 640, 330);
  ctx.font = '90px serif';
  ctx.fillText('🔍', 950, 180);
  ctx.fillText('⭐', 300, 500);
  ctx.restore();
}

export default {
  id: 'magnifyingglass',
  title: 'Magnifying Glass',
  tagline: 'Look close with a magnifying glass',
  desc: 'Look close with a magnifying glass',
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li><b>Look at the busy scene</b> and find the 3 things on your checklist at the top.</li><li><b>Tap a checklist object</b> to find it (+20).</li><li><b>Tap the wrong thing</b> and you lose 2 seconds!</li><li>Find all 3 to get a new checklist. Find enough before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
