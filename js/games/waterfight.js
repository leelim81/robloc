// TEMPLATE: THROW — a real throwing game. Drag from the thrower to set
// angle and power (a dotted arc shows the flight path), release to throw
// the real object at the real target. Score by how close the object flies
// to the target. 5 throws per match. Parameterized by:
//   waterfight Water Fight 💦 #3b0764 #6b21a8 water balloon #0284c7
//   Have a water fight
// Based on js/games/chess.js + js/games/skateboard.js (proven framework).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, R: 1.25 },
  pro: { target: 300, R: 1.1 },
  legend: { target: 350, R: 1.0 },
  boost: { target: 200, R: 1.4 },
  tough: { target: 400, R: 0.75 },
};
const THROWS = 5;
const GRAV = 1500;
const VMAX = 1250;
const LX = 200, LY = 500;      // the thrower's hand (launch point)
const GROUND_Y = 640;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// --- drag tracking (module level, attached once, like skateboard's hold) ---
// The framework only reports taps, so we track the pointer ourselves for
// "drag from the thrower". Conversion matches main.js tap conversion.
let dragHooked = false;
let dragView = null;
let CURRENT = null; // { S, release } of the running game instance
function toGame(e) {
  const cv = document.getElementById('game-canvas');
  if (!cv || !dragView) return null;
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / dragView.scale - dragView.ox, y: (e.clientY - r.top) / dragView.scale - dragView.oy };
}
function hookDrag() {
  if (dragHooked || typeof document === 'undefined') return;
  dragHooked = true;
  const cv = document.getElementById('game-canvas');
  if (!cv) return;
  cv.addEventListener('pointerdown', e => {
    const p = toGame(e);
    if (!p || !CURRENT || !CURRENT.S || CURRENT.S.phase !== 'aim') return;
    // Drag must start at the thrower (generous radius for small hands).
    if (Math.hypot(p.x - 185, p.y - 540) > 200) return;
    CURRENT.S.dragging = true;
    CURRENT.S.dragX = p.x; CURRENT.S.dragY = p.y;
    updateDragAim(p);
  });
  window.addEventListener('pointermove', e => {
    if (!CURRENT || !CURRENT.S || !CURRENT.S.dragging) return;
    const p = toGame(e);
    if (!p) return;
    CURRENT.S.dragX = p.x; CURRENT.S.dragY = p.y;
    updateDragAim(p);
  });
  const up = () => {
    if (!CURRENT || !CURRENT.S || !CURRENT.S.dragging) return;
    CURRENT.S.dragging = false;
    if (CURRENT.S.phase === 'aim') CURRENT.release();
  };
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}
// Slingshot: pull back from the hand; the throw flies the opposite way.
function updateDragAim(p) {
  const S = CURRENT.S;
  const dx = LX - p.x, dy = p.y - LY;
  let angle = Math.atan2(dy, dx) * 180 / Math.PI;
  angle = clamp(angle, 15, 80);
  const dist = Math.hypot(LX - p.x, LY - p.y);
  S.angle = angle;
  S.power = clamp(dist / 300, 0.15, 1);
}

// --- the real target art, one per game ---
function drawTarget(ctx, tx, ty, t) {
  const id = 'waterfight';
  if (id === 'cornhole') {
    // A wooden board, leaning up, with a dark hole to land the beanbag in.
    ctx.save(); ctx.translate(tx, ty + 40); ctx.rotate(-0.5);
    ctx.fillStyle = '#b45309'; rrect(ctx, -70, -90, 140, 180, 10); ctx.fill();
    ctx.fillStyle = '#d97706'; rrect(ctx, -58, -78, 116, 156, 8); ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.arc(0, -30, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -30, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  } else if (id === 'horseshoes') {
    // A stake stuck in the dirt — ring it with the horseshoe!
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.ellipse(tx, GROUND_Y + 6, 90, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.ellipse(tx, GROUND_Y + 2, 70, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(tx - 7, ty - 60, 14, GROUND_Y - (ty - 60));
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(tx - 7, ty - 60, 5, GROUND_Y - (ty - 60));
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(tx, ty - 60, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(tx, ty - 60, 20, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'croquet') {
    // A white hoop (wicket) standing on the grass.
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx - 34, GROUND_Y); ctx.lineTo(tx - 34, ty + 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx + 34, GROUND_Y); ctx.lineTo(tx + 34, ty + 10); ctx.stroke();
    ctx.beginPath(); ctx.arc(tx, ty + 10, 34, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(tx, ty + 10, 34, Math.PI, 0); ctx.stroke();
  } else if (id === 'pool') {
    // A pool table corner pocket — sink the cue ball!
    ctx.fillStyle = '#065f46'; rrect(ctx, tx - 130, ty - 70, 260, 150, 16); ctx.fill();
    ctx.fillStyle = '#047857'; rrect(ctx, tx - 118, ty - 58, 236, 126, 12); ctx.fill();
    ctx.fillStyle = '#78350f'; rrect(ctx, tx - 130, ty - 70, 260, 18, 8); ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(tx, ty, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(tx, ty, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 15px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('POCKET', tx, ty - 52);
  } else if (id === 'waterfight') {
    // A big splash target on a stand — soak it!
    ctx.fillStyle = '#7c2d12'; ctx.fillRect(tx - 8, ty + 30, 16, GROUND_Y - ty - 30);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(tx, ty, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(tx, ty, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(tx, ty, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath(); ctx.arc(tx, ty, 16, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'pillow') {
    // A pile of soft pillows — land on top!
    ctx.fillStyle = '#e2e8f0'; rrect(ctx, tx - 78, GROUND_Y - 46, 156, 46, 18); ctx.fill();
    ctx.fillStyle = '#f8fafc'; rrect(ctx, tx - 62, GROUND_Y - 88, 124, 46, 18); ctx.fill();
    ctx.fillStyle = '#fff'; rrect(ctx, tx - 46, GROUND_Y - 128, 92, 44, 18); ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
    rrect(ctx, tx - 46, GROUND_Y - 128, 92, 44, 18); ctx.stroke();
    ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💤', tx, ty - 20);
  } else if (id === 'lasertag') {
    // A robot target with a glowing bullseye on its chest.
    ctx.fillStyle = '#475569'; rrect(ctx, tx - 52, ty - 10, 104, 110, 14); ctx.fill();
    ctx.fillStyle = '#64748b'; rrect(ctx, tx - 40, ty - 70, 80, 64, 12); ctx.fill();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath(); ctx.arc(tx - 16, ty - 40, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tx + 16, ty - 40, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(tx, ty + 44, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(tx, ty + 44, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(tx, ty + 44, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(tx - 58, ty + 6, 14, 60); ctx.fillRect(tx + 44, ty + 6, 14, 60);
  } else {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(tx, ty, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(tx, ty, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(tx, ty, 22, 0, Math.PI * 2); ctx.fill();
  }
}

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const SWAY = options.power === 'speed' ? 1.25 : 1;
  const BIG = options.power === 'power' ? 1.5 : 1;
  const R = D.R * SWAY * BIG; // scoring radius multiplier (boost = biggest)
  const av = env.profile?.avatar || {};
  const SHIRT = av.shirt || '#f59e0b';
  const SKIN = av.skin || '#f9d7b9';
  hookDrag();
  const S = {
    phase: 'intro', t: 0, n: 0, points: 0, hits: 0, bestPoints: 0,
    angle: 50, power: 0.6, dragging: false, dragX: 0, dragY: 0,
    tx: 900, ty: 540, obj: null, minDist: 1e9, lastPts: 0,
    landX: 0, landY: 0, msg: null, msgT: 0, msgColor: '#fff',
    reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newTarget() {
    S.tx = 760 + Math.random() * 380;
    S.ty = 480 + Math.random() * 120;
  }
  function release() {
    if (S.phase !== 'aim') return;
    const a = S.angle * Math.PI / 180;
    const v = S.power * VMAX;
    S.obj = { x: LX, y: LY, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, t: 0 };
    S.minDist = 1e9;
    S.phase = 'fly'; S.t = 0;
    audio.play('whoosh');
  }
  CURRENT = { S, release }; // bind this instance for the drag tracker
  function scoreThrow() {
    const d = S.minDist;
    let pts = 0;
    if (d < 36 * R) { pts = 100; S.hits++; say('PERFECT! +100', '#facc15'); audio.play('badge'); audio.cheer(1.2); fx.confetti(S.tx, S.ty, 60); }
    else if (d < 80 * R) { pts = 60; S.hits++; say('GREAT! +60', '#a3e635'); audio.play('point'); }
    else if (d < 140 * R) { pts = 30; say('GOOD! +30', '#a3e635'); audio.play('point'); }
    else { say('MISS!', '#fca5a5'); audio.play('aww'); }
    S.points += pts;
    if (pts > S.bestPoints) S.bestPoints = pts;
    S.lastPts = pts;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'Water Fight CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Hits: <b>${S.hits}</b>`, `Throws: <b>${THROWS}</b>`, `Best throw: <b>${S.bestPoints}</b>`],
      match: { game: 'waterfight', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  // Test hook: throw with an exact angle/power, or solve the arc so the
  // object flies straight through the middle of the target.
  function throwAt(angleDeg, power01) {
    if (S.phase !== 'aim') return false;
    S.angle = clamp(angleDeg, 15, 80);
    S.power = clamp(power01, 0.15, 1);
    release();
    return true;
  }
  function autoThrow() {
    if (S.phase !== 'aim') return false;
    const dx = S.tx - LX;
    for (const deg of [50, 55, 60, 45, 65, 40]) {
      const a = deg * Math.PI / 180;
      const denom = 2 * Math.cos(a) * Math.cos(a) * (S.ty - LY + Math.tan(a) * dx);
      if (denom <= 0) continue;
      const v = Math.sqrt(GRAV * dx * dx / denom);
      const power = v / VMAX;
      if (power >= 0.25 && power <= 1) return throwAt(deg, power);
    }
    return throwAt(50, 0.7);
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'waterfight') { S.labelKey = 'waterfight'; input.setLabels('THROW', 'THROW'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'aim'; S.t = 0; newTarget(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'aim') {
      // Keyboard / joystick aim: up-down = angle, left-right = power.
      if (input.my) S.angle = clamp(S.angle - input.my * 45 * dt, 15, 80);
      if (input.mx) S.power = clamp(S.power + input.mx * 0.5 * dt, 0.15, 1);
      if (input.a.pressed || input.b.pressed) release();
    } else if (S.phase === 'fly') {
      const o = S.obj;
      o.t += dt;
      o.vy += GRAV * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      const d = Math.hypot(o.x - S.tx, o.y - S.ty);
      if (d < S.minDist) S.minDist = d;
      if (o.y >= GROUND_Y || o.x > 1300 || o.t > 4) {
        S.landX = clamp(o.x, 60, 1240); S.landY = Math.min(o.y, GROUND_Y);
        if (S.minDist < 36 * R) { S.landX = S.tx; S.landY = S.ty; fx.sparks(S.tx, S.ty, 14, '#fde68a'); }
        else fx.dust(S.landX, GROUND_Y, 6);
        scoreThrow();
        S.phase = 'settle'; S.t = 0;
      }
    } else if (S.phase === 'settle') {
      if (S.t > 1.1) {
        S.n++;
        if (S.n >= THROWS) endGame();
        else { newTarget(); S.angle = 50; S.power = 0.6; S.phase = 'aim'; S.t = 0; }
      }
    }
  }

  function drawArc(ctx) {
    const a = S.angle * Math.PI / 180;
    const v = S.power * VMAX;
    let x = LX, y = LY, vx = Math.cos(a) * v, vy = -Math.sin(a) * v;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 40; i++) {
      const dt = 1 / 30;
      vy += GRAV * dt; x += vx * dt; y += vy * dt;
      if (y > GROUND_Y) break;
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  function drawThrower(ctx) {
    // A kid standing at the left, ready to throw.
    const x = 170, feet = GROUND_Y;
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 8, feet - 58); ctx.lineTo(x - 16, feet); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, feet - 58); ctx.lineTo(x + 18, feet); ctx.stroke();
    ctx.strokeStyle = SHIRT; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(x, feet - 56); ctx.lineTo(x + 2, feet - 108); ctx.stroke();
    // throwing arm, pointing along the current aim
    const a = -S.angle * Math.PI / 180;
    const hx = x + 2 + Math.cos(a) * 52, hy = feet - 104 + Math.sin(a) * 52;
    ctx.strokeStyle = SKIN; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x + 2, feet - 104); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = SHIRT; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x + 2, feet - 104); ctx.lineTo(x - 30, feet - 84); ctx.stroke();
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(x + 4, feet - 128, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.arc(x + 4, feet - 132, 17, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(x + 11, feet - 128, 2, 0, Math.PI * 2); ctx.fill();
    if (S.phase === 'aim') {
      ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💦', hx + 14, hy - 6);
    }
  }

  function draw(ctx, view) {
    hits = [];
    dragView = view;
    if (typeof window !== 'undefined') window.__waterfight_view = view;
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#6b21a8');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // ground
    ctx.fillStyle = '#0284c7'; ctx.fillRect(x0, GROUND_Y, view.W, y0 + view.H - GROUND_Y);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(x0, GROUND_Y, view.W, 6);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💦 Water Fight 💦', 640, 54);
    drawTarget(ctx, S.tx, S.ty, S.t);
    // distance marker under the target
    ctx.fillStyle = 'rgba(15,23,42,.6)'; ctx.font = '800 16px Nunito';
    ctx.fillText('TARGET', S.tx, GROUND_Y + 34);
    drawThrower(ctx);
    // drag line: hand to pointer while pulling back
    if (S.dragging && S.phase === 'aim') {
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(LX, LY); ctx.lineTo(S.dragX, S.dragY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(S.dragX, S.dragY, 10, 0, Math.PI * 2); ctx.fill();
    }
    if (S.phase === 'aim') drawArc(ctx);
    // the flying / landed object
    if (S.phase === 'fly' && S.obj) {
      ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💦', S.obj.x, S.obj.y);
    }
    if ((S.phase === 'settle' || S.phase === 'end') && S.lastPts >= 0 && S.n < THROWS) {
      ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💦', S.landX, S.landY - 10);
    }
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 30, 40, 300, 150, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Throw ${Math.min(S.n + 1, THROWS)} of ${THROWS}`, 52, 74);
    ctx.fillText(`Points: ${S.points}  (goal ${D.target})`, 52, 104);
    ctx.fillText(`Hits: ${S.hits}`, 52, 134);
    ctx.fillText(`Best throw: ${S.bestPoints}`, 52, 164);
    // aim meters
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 30, 210, 300, 118, 18); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito';
    ctx.fillText(`Angle: ${Math.round(S.angle)}°`, 52, 240);
    ctx.fillText(`Power: ${Math.round(S.power * 100)}%`, 52, 272);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 52, 288, 256, 12, 6); ctx.fill();
    ctx.fillStyle = S.power > 0.8 ? '#f87171' : S.power > 0.5 ? '#facc15' : '#4ade80';
    rrect(ctx, 52, 288, 256 * S.power, 12, 6); ctx.fill();
    // big THROW button (tap it to throw with the current aim)
    const ready = S.phase === 'aim';
    ctx.fillStyle = ready ? '#16a34a' : '#475569'; rrect(ctx, 990, 560, 240, 110, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 990, 560, 240, 55, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('THROW', 1110, 617);
    hit(990, 560, 240, 110, () => release());
    fx.draw(ctx);
    if (S.phase === 'aim' && S.n === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = input.touchMode ? 'Drag from the thrower, then let go!' : 'Drag from the thrower — or arrows + SPACE!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 96, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Water Fight!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__waterfight = { S, throwAt, autoThrow, release, setTarget: (x, y) => { S.tx = x; S.ty = y; } };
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
  ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 640, 1280, 80);
  // the object arcing towards the target
  const px = 300 + ((t * 260) % 700);
  const arcY = 560 - Math.sin(((px - 300) / 700) * Math.PI) * 260;
  ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('💦', px, arcY);
  drawTarget(ctx, 1020, 540, t);
  ctx.restore();
}

export default {
  id: 'waterfight',
  title: 'Water Fight',
  tagline: 'Have a water fight',
  desc: 'Have a water fight',
  music: 'menu',
  labels: { a: 'THROW', b: 'THROW' },
  options: [],
  howto: `<ul><li><b>Drag from the thrower</b>: press on the thrower and pull back, then let go to throw the water balloon! The dotted line shows where it will fly.</li><li><b>Aim</b>: pull further for more power, and change the angle to arc it onto the target. You can also use the arrow keys and press <kbd>Space</kbd> to throw.</li><li><b>Score</b>: the closer your water balloon lands to the target, the more points — a perfect hit is 100!</li><li>5 throws per match. Reach the goal to win!</li></ul>`,
  create,
  drawThumb,
};
