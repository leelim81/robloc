// REBUILT 2026-12-07 (w7-drive): CATCH — drift along the sea floor and catch the glowing plankton!
// Drift along the sea floor with the joystick / arrow keys / drag and
// catch the glowing plankton. Catch the good ones (+10), dodge the trash
// (-10). D.rounds x 2 things drift down; catch enough to win.
// Parameterized: jellyfish Jellyfish 🪼 #1e1b4b #312e81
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
const CATCH_Y = 600;
const GOOD_EMOJIS = ['🦠', '✨', '🫧'];
const BAD_EMOJIS = ['🗑️', '🪝', '🥫'];

// Pointer hold tracker (module-level, attached once): the framework only
// reports taps, so we track pointer hold ourselves for drag-moving.
let ptr = { down: false, x: 0, y: 0, id: null };
let ptrHooked = false;
function hookPointer() {
  if (ptrHooked || typeof document === 'undefined') return;
  ptrHooked = true;
  const cv = document.getElementById('game-canvas');
  if (!cv) return;
  const toGame = e => {
    const r = cv.getBoundingClientRect();
    const scale = Math.min(innerWidth / 1280, innerHeight / 720);
    const W = Math.min(innerWidth / scale, 1280 * 1.45);
    const H = Math.min(innerHeight / scale, 720 * 1.45);
    return { x: (e.clientX - r.left) / scale - (W - 1280) / 2, y: (e.clientY - r.top) / scale - (H - 720) / 2 };
  };
  cv.addEventListener('pointerdown', e => { const p = toGame(e); ptr = { down: true, x: p.x, y: p.y, id: e.pointerId }; });
  cv.addEventListener('pointermove', e => { if (ptr.down && e.pointerId === ptr.id) { const p = toGame(e); ptr.x = p.x; ptr.y = p.y; } });
  const up = e => { if (e.pointerId === ptr.id) ptr.down = false; };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('lostpointercapture', up);
}

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = things drift down slower; Power = every point 1.5x.
  const SLOW = options.power === 'speed' ? 0.7 : 1;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const TOTAL = (D.rounds || 8) * 2;
  const FALL = (options.boost ? 150 : 185) * SLOW;
  hookPointer();
  const S = {
    phase: 'intro', t: 0, cx: 640, tx: 640,
    items: [], spawned: 0, spawnT: 0.6, caught: 0, badCaught: 0, missed: 0,
    points: 0, bestPoints: 0, bubbles: [],
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  for (let i = 0; i < 14; i++) S.bubbles.push({ x: Math.random() * 1280, y: Math.random() * 720, r: 3 + Math.random() * 8, s: 20 + Math.random() * 30 });

  function spawnOne() {
    const good = Math.random() < 0.7;
    S.items.push({
      x: 90 + Math.random() * 1100, y: -40,
      vy: FALL * (0.9 + Math.random() * 0.35) + S.spawned * 3,
      good, emoji: good ? GOOD_EMOJIS[(Math.random() * GOOD_EMOJIS.length) | 0] : BAD_EMOJIS[(Math.random() * BAD_EMOJIS.length) | 0],
      ph: Math.random() * 6, sway: 20 + Math.random() * 30,
    });
    S.spawned++;
  }

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.caught >= D.target;
    S.bestPoints = S.points;
    say(win ? 'Jellyfish CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }

  function report() {
    const win = S.caught >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.caught} CAUGHT · GOAL ${D.target}`,
      stats: [`Caught: <b>${S.caught}</b>`, `Trash caught: <b>${S.badCaught}</b>`, `Missed: <b>${S.missed}</b>`, `Points: <b>${S.points}</b>`, `Things: <b>${TOTAL}</b>`],
      match: { game: 'jellyfish', difficulty: options.difficulty, won: win, points: S.points, hits: S.caught, bestPoints: S.bestPoints },
    });
  }

  // Drift under the nearest falling good thing — the debug auto-player.
  function auto() {
    let best = null;
    for (const it of S.items) {
      if (!it.good) continue;
      if (!best || it.y > best.y) best = it;
    }
    if (best) { S.tx = best.x; S.cx = best.x; }
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'jellyfish') { S.labelKey = 'jellyfish'; input.setLabels('◀', '▶'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    // Move: joystick / arrows, A/B nudge, or drag.
    let move = input.mx;
    if (input.a.down) move -= 1;
    if (input.b.down) move += 1;
    if (move !== 0) { S.cx += clamp(move, -1, 1) * 520 * dt; S.tx = S.cx; }
    else if (ptr.down) { S.tx = clamp(ptr.x, 70, 1210); }
    S.cx += clamp(S.tx - S.cx, -520 * dt, 520 * dt);
    S.cx = clamp(S.cx, 70, 1210);
    // Bubbles rise.
    for (const b of S.bubbles) {
      b.y -= b.s * dt;
      if (b.y < -10) { b.y = 730; b.x = Math.random() * 1280; }
    }
    // Spawn the next drifting thing.
    if (S.spawned < TOTAL) {
      S.spawnT -= dt;
      if (S.spawnT <= 0) { spawnOne(); S.spawnT = options.boost ? 0.85 : 0.7; }
    }
    // Things drift down, swaying side to side.
    for (const it of S.items) {
      it.y += it.vy * dt;
      it.x += Math.sin(S.t * 2 + it.ph) * it.sway * dt;
      it.x = clamp(it.x, 50, 1230);
    }
    // Catch (or miss) at the sea floor.
    for (const it of S.items) {
      if (it.y < CATCH_Y - 30 || it.y > CATCH_Y + 90) continue;
      if (Math.abs(it.x - S.cx) < 72) {
        it.y = 9999; // mark resolved
        if (it.good) {
          S.caught++;
          const p = pts(10);
          S.points += p;
          say(`YUM! +${p}`, '#4ade80'); audio.play('point');
          fx.ring(it.x, CATCH_Y, '#4ade80', 30);
        } else {
          S.badCaught++;
          S.points = Math.max(0, S.points - pts(10));
          say('YUCK! TRASH! -10', '#fca5a5'); audio.play('aww'); fx.shake(6);
        }
        if (S.points > S.bestPoints) S.bestPoints = S.points;
      }
    }
    S.items = S.items.filter(it => {
      if (it.y >= 9999) return false;
      if (it.y > 730) {
        if (it.good) S.missed++;
        return false;
      }
      return true;
    });
    if (S.items.length === 0 && S.spawned >= TOTAL) endGame();
  }

  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
    // Underwater.
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, '#1e1b4b'); bg.addColorStop(1, '#312e81');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    // Light rays from the surface.
    ctx.fillStyle = 'rgba(255,255,255,.07)';
    for (let i = 0; i < 5; i++) {
      const rx = 150 + i * 240 + Math.sin(S.t * 0.4 + i) * 30;
      ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + 90, 0); ctx.lineTo(rx + 40, H); ctx.lineTo(rx - 50, H); ctx.closePath(); ctx.fill();
    }
    // Sand + rocks + seaweed on the floor.
    ctx.fillStyle = '#d9a066'; ctx.fillRect(x0, 660, W, 60);
    ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🪨', 120, 650); ctx.fillText('🌿', 1150, 645); ctx.fillText('🪸', 980, 655); ctx.fillText('🐚', 300, 660);
    // Bubbles.
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    for (const b of S.bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
    // Title.
    ctx.fillStyle = '#fff'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🪼 Jellyfish 🪼', 640, 54);
    // HUD.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target} caught)`, 42, 40);
    ctx.fillText(`Caught ${S.caught} · Trash ${S.badCaught} · Left ${TOTAL - S.spawned}`, 42, 66);
    // Falling things.
    for (const it of S.items) {
      const bob = Math.sin(S.t * 3 + it.ph) * 3;
      ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.emoji, it.x, it.y + bob);
      if (it.good) {
        ctx.strokeStyle = 'rgba(74,222,128,.7)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(it.x, it.y, 32, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // The jellyfish, pulsing as it drifts.
    const pulse = 1 + Math.sin(S.t * 4) * 0.06;
    ctx.save();
    ctx.translate(S.cx, CATCH_Y);
    ctx.scale(pulse, pulse);
    ctx.font = '96px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🪼', 0, 0);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(S.cx, CATCH_Y, 72, 0, Math.PI * 2); ctx.stroke();
    // Whole sea is draggable.
    if (S.phase === 'play') hit(0, 90, 1280, 630, t => { S.tx = clamp(t.x, 70, 1210); });
    fx.draw(ctx);
    if (S.phase === 'play' && S.spawned < 3) {
      ctx.font = '800 17px Nunito';
      const text = 'Drift under the glowing 🦠 to catch it — dodge the trash!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 96, w, 32, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 112);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 300, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 88, sub: `${S.points} points · ${S.caught} caught`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Jellyfish!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__jellyfish'] = { S, D, auto, setX: x => { S.cx = x; S.tx = x; }, TOTAL };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#1e1b4b'); bg.addColorStop(1, '#312e81');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#d9a066'; ctx.fillRect(0, 640, 1280, 80);
  ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🦠', 400, 200 + Math.sin(t * 2) * 12);
  ctx.fillText('✨', 880, 260 + Math.sin(t * 2 + 1) * 12);
  ctx.fillText('🗑️', 640, 150 + Math.sin(t * 2 + 2) * 10);
  ctx.font = '180px serif';
  ctx.fillText('🪼', 640, 520);
  ctx.restore();
}

export default {
  id: 'jellyfish',
  title: 'Jellyfish',
  tagline: 'Be a jellyfish and float',
  desc: 'Be a jellyfish and float',
  music: 'menu',
  labels: { a: '◀', b: '▶' },
  options: [],
  howto: `<ul><li>You're a jellyfish! <b>Drift left and right</b> with the joystick, arrow keys, or drag.</li><li><b>Catch the glowing plankton</b> 🦠 — each one is 10 points!</li><li><b>Dodge the trash</b> 🗑️ — catching it costs 10 points!</li><li>Catch enough plankton before they all drift past to win!</li></ul>`,
  create,
  drawThumb,
};
