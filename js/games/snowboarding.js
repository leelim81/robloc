// REBUILT 2026-12-07 (w7-drive): BALANCE — keep the needle in the green while you shred down the mountain!
// Keep the needle in the green zone: lean left (A / ◀ / joystick left)
// or right (B / ▶ / joystick right). Every half second balanced in the
// green scores points; wobble out and you lose points. Tip too far and
// you wipe out!
// Parameterized: snowboarding Snowboarding 🏂 #1e3a8a #1d4ed8
// Based on js/games/drums.js (proven file shape).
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
// Wobble strength per difficulty. Boost is calmest.
const WOBBLE = { boost: 0.9, rookie: 1.1, pro: 1.3, legend: 1.5, tough: 1.7 };
const TIME = 30;
const GREEN = 0.35;

// Pointer hold tracker (module-level, attached once): the framework only
// reports taps, so we track pointer hold ourselves for the lean pads.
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
  // Superpowers: Speed = the wobble is slower (calmer ride);
  // Power = every point scores 1.5x.
  const SLOW = options.power === 'speed' ? 0.7 : 1;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const wobble = (WOBBLE[options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie')] || 1.1) * SLOW;
  const pts = n => Math.round(n * PWR);
  hookPointer();
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME,
    theta: 0, vel: 0, balanced: 0, tick: 0, wipeouts: 0,
    points: 0, bestPoints: 0, autoLean: 0, lean: 0, stun: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.balanced >= D.target;
    S.bestPoints = S.points;
    say(win ? 'Snowboarding CHAMP!' : 'WIPEOUT!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }

  function report() {
    const win = S.balanced >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${Math.floor(S.balanced)}s BALANCED · GOAL ${D.target}s`,
      stats: [`Balanced: <b>${Math.floor(S.balanced)}s</b>`, `Points: <b>${S.points}</b>`, `Wipeouts: <b>${S.wipeouts}</b>`, `Time: <b>${TIME}s</b>`],
      match: { game: 'snowboarding', difficulty: options.difficulty, won: win, points: S.points, hits: Math.floor(S.balanced), bestPoints: S.bestPoints },
    });
  }

  // Lean the right way — the debug auto-player.
  function auto() {
    S.autoLean = S.theta > 0.08 ? -1 : S.theta < -0.08 ? 1 : 0;
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'snowboarding') { S.labelKey = 'snowboarding'; input.setLabels('◀ LEAN', 'LEAN ▶'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    // Lean: joystick / arrows, A/B buttons, on-screen pads, or auto-lean.
    let lean = input.mx;
    if (input.a.down) lean -= 1;
    if (input.b.down) lean += 1;
    if (lean === 0 && ptr.down) {
      if (ptr.x < 300 && ptr.y > 560) lean = -1;
      else if (ptr.x > 980 && ptr.y > 560) lean = 1;
    }
    if (lean === 0) lean = S.autoLean;
    S.lean = clamp(lean, -1, 1);
    if (S.stun > 0) { S.stun -= dt; S.lean = 0; }
    // The board wobbles: a random walk plus gusts, fought by leaning.
    S.vel += (Math.sin(S.t * 1.7) * 0.9 + (Math.random() - 0.5) * 2.4) * wobble * dt;
    S.vel += S.lean * 3.4 * dt;
    S.vel *= Math.pow(0.4, dt);
    S.theta += S.vel * dt;
    S.theta = clamp(S.theta, -1.25, 1.25);
    // Wipeout: tipped too far.
    if (Math.abs(S.theta) >= 1.2 && S.stun <= 0) {
      S.wipeouts++;
      S.points = Math.max(0, S.points - pts(10));
      S.theta = 0; S.vel = 0; S.stun = 0.8;
      say('WIPEOUT! -10', '#fca5a5'); audio.play('aww'); fx.shake(10);
    }
    // Scoring: half-second ticks in the green.
    S.tick += dt;
    if (S.tick >= 0.5) {
      S.tick -= 0.5;
      if (Math.abs(S.theta) < GREEN) {
        S.balanced += 0.5;
        S.points += pts(5);
        if (S.points > S.bestPoints) S.bestPoints = S.points;
      } else {
        S.points = Math.max(0, S.points - 2);
      }
    }
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
  }

  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
    // Snowy slope.
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, '#1e3a8a'); bg.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 480); ctx.lineTo(1280, 380); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
    // Pines on the slope, scrolling with the ride.
    const off = ((S.t * 60) % 220 + 220) % 220;
    for (let i = 0; i < 7; i++) {
      const px = ((i * 220 - S.t * 60) % (W + 440) + W + 440) % (W + 440) - 220;
      ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🌲', px, 420 + (i % 2) * 60);
    }
    // Falling snow.
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 137 + S.t * 30) % 1280), sy = ((i * 89 + S.t * 90) % 720);
      ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
    }
    // Title.
    ctx.fillStyle = '#0f172a'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏂 Snowboarding 🏂', 640, 54);
    // HUD.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target}s balanced)`, 42, 40);
    ctx.fillText(`Balanced: ${Math.floor(S.balanced)}s · Time: ${Math.max(0, Math.ceil(S.timeLeft))}s`, 42, 66);
    // The balance meter: a big arc with a green zone.
    const cx = 640, cy = 330, r = 150;
    ctx.lineWidth = 26;
    ctx.strokeStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.strokeStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.5 - GREEN * 0.55, Math.PI * 1.5 + GREEN * 0.55); ctx.stroke();
    // The needle.
    const na = Math.PI * 1.5 + S.theta * 0.55;
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * (r + 20), cy + Math.sin(na) * (r + 20)); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GREEN = BALANCED', cx, cy + r + 56);
    // The snowboarder, tilted by the needle.
    ctx.save();
    ctx.translate(640, 520);
    ctx.rotate(S.theta * 0.5);
    ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏂', 0, 0);
    ctx.restore();
    ctx.fillStyle = '#0f172a'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(S.stun > 0 ? '💥 WIPEOUT!' : Math.abs(S.theta) < GREEN ? '😎 PERFECT BALANCE!' : '😬 WOBBLING!', 640, 620);
    // Lean pads.
    ctx.fillStyle = S.lean < 0 ? '#f59e0b' : '#64748b';
    rrect(ctx, 60, 600, 200, 90, 20); ctx.fill();
    ctx.fillStyle = S.lean > 0 ? '#f59e0b' : '#64748b';
    rrect(ctx, 1020, 600, 200, 90, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "32px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('◀ LEAN', 160, 645);
    ctx.fillText('LEAN ▶', 1120, 645);
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 250, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 88, sub: `${S.points} points · ${Math.floor(S.balanced)}s balanced`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Snowboarding!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__snowboarding'] = { S, D, auto, theta: () => S.theta, GREEN };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#1e3a8a'); bg.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 480); ctx.lineTo(1280, 380); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
  // Balance arc.
  ctx.lineWidth = 26;
  ctx.strokeStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(640, 300, 150, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.strokeStyle = '#22c55e';
  ctx.beginPath(); ctx.arc(640, 300, 150, Math.PI * 1.5 - 0.19, Math.PI * 1.5 + 0.19); ctx.stroke();
  const na = Math.PI * 1.5 + Math.sin(t * 1.4) * 0.3;
  ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(640, 300); ctx.lineTo(640 + Math.cos(na) * 170, 300 + Math.sin(na) * 170); ctx.stroke();
  ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🏂', 640, 540);
  ctx.restore();
}

export default {
  id: 'snowboarding',
  title: 'Snowboarding',
  tagline: 'Shred the snow',
  desc: 'Shred the snow',
  music: 'menu',
  labels: { a: '◀ LEAN', b: 'LEAN ▶' },
  options: [],
  howto: `<ul><li>You're riding down the mountain — <b>keep the needle in the green!</b></li><li><b>Lean left</b> (A / ◀ / joystick left) or <b>right</b> (B / ▶ / joystick right) to fight the wobble.</li><li>Every half second in the green is 5 points. Tip too far and you <b>wipe out</b>!</li><li>Stay balanced for enough seconds in 30 seconds to win!</li></ul>`,
  create,
  drawThumb,
};
