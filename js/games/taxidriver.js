// REBUILT 2026-12-07 (w7-drive): real driving — steer with the joystick /
// arrow keys / drag, dodge obstacles, collect, and do the real job:
// stop for waving riders and pick them up!
// Parameterized: taxidriver Taxi Driver 🚕 #1e1b4b #312e81
// Based on js/games/driving.js (proven DRIVE structure).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 6, items: 10 },
  pro: { target: 7, items: 10 },
  legend: { target: 8, items: 10 },
  boost: { target: 5, items: 9 },
  tough: { target: 9, items: 10 },
};

// ---- per-game config (only this block differs between DRIVE games) ----
const CFG = {
  mode: 'road', // 'road' | 'arena' | 'park'
  ground: 'asphalt', // 'asphalt' | 'track' | 'water' | 'sky' | 'snow' | 'rink' | 'carpark'
  vehicle: 'taxi', // 'car' | 'bus' | 'taxi' | 'train' | 'boat' | 'plane' | 'snow' | 'bumper'
  body: '#facc15',
  emoji: '🚕',
  speed: 260,
  spawn: 1.2,
  time: 60,
  coinEmoji: '🪙',
  coinName: 'Coins',
  obstacleEmojis: [],
  obstacleIsCar: true,
  special: 'rider', // 'none' | 'station' | 'rider' | 'spot' | 'ring' | 'gate' | 'chase' | 'flash'
  specialEmoji: '🚕',
  specialEvery: 5,
  eventName: 'Pickups',
  drift: 0,
  title: 'Taxi Driver',
};

const PLAYER_Y = 560;
const STEER = 560;
const ARENA_STEER = 460;
const BRAKE = { x: 1050, y: 600, w: 190, h: 100 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CAR_COLORS = ['#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#84cc16'];
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Pointer hold tracker (module-level, attached once): the framework only
// reports taps, so we track pointer hold ourselves for drag-steering and
// the hold-to-brake pedal.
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

// Top-down vehicle facing up. (x, y) is the centre.
function drawVehicleTop(ctx, x, y, kind, body, o = {}) {
  const { tilt = 0, alpha = 1 } = o;
  ctx.save();
  ctx.translate(x, y);
  if (tilt) ctx.rotate(tilt);
  if (alpha !== 1) ctx.globalAlpha = alpha;
  if (kind === 'boat') {
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, -54); ctx.lineTo(26, -20); ctx.lineTo(26, 38);
    ctx.quadraticCurveTo(26, 52, 0, 52); ctx.quadraticCurveTo(-26, 52, -26, 38);
    ctx.lineTo(-26, -20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; rrect(ctx, -15, -6, 30, 32, 8); ctx.fill();
    ctx.fillStyle = '#0ea5e9'; rrect(ctx, -11, 2, 22, 16, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 12px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BOAT', 0, -16);
  } else if (kind === 'plane') {
    ctx.fillStyle = body;
    rrect(ctx, -12, -58, 24, 116, 12); ctx.fill();
    rrect(ctx, -54, -18, 108, 20, 8); ctx.fill();
    rrect(ctx, -30, 42, 60, 12, 6); ctx.fill();
    ctx.fillStyle = 'rgba(186,230,253,.95)';
    ctx.beginPath(); ctx.ellipse(0, -36, 8, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 12px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✈', 0, 8);
  } else if (kind === 'train') {
    ctx.fillStyle = body; rrect(ctx, -30, -72, 60, 144, 14); ctx.fill();
    ctx.fillStyle = 'rgba(186,230,253,.95)';
    rrect(ctx, -22, -60, 44, 18, 6); ctx.fill();
    for (let i = 0; i < 3; i++) { rrect(ctx, -22, -30 + i * 30, 44, 18, 6); ctx.fill(); }
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -70, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111827'; ctx.font = '900 12px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🚂', 0, 58);
  } else if (kind === 'bus') {
    ctx.fillStyle = body; rrect(ctx, -30, -62, 60, 124, 12); ctx.fill();
    ctx.fillStyle = 'rgba(186,230,253,.95)';
    rrect(ctx, -24, -52, 48, 16, 5); ctx.fill();
    for (let i = 0; i < 3; i++) { rrect(ctx, -24, -28 + i * 26, 48, 14, 4); ctx.fill(); }
    ctx.fillStyle = '#111827';
    for (const wx of [-34, 26]) for (const wy of [-46, 30]) { rrect(ctx, wx, wy, 8, 22, 3); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = '900 12px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BUS', 0, 52);
  } else if (kind === 'taxi') {
    const w = 56, h = 88;
    ctx.fillStyle = '#111827';
    for (const wx of [-w / 2 - 4, w / 2 - 4]) for (const wy of [-h / 2 + 16, h / 2 - 24]) { rrect(ctx, wx, wy, 8, 24, 3); ctx.fill(); }
    ctx.fillStyle = body; rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.fill();
    ctx.fillStyle = 'rgba(186,230,253,.92)';
    rrect(ctx, -w / 2 + 7, -h / 2 + 16, w - 14, 16, 5); ctx.fill();
    rrect(ctx, -w / 2 + 7, h / 2 - 30, w - 14, 12, 5); ctx.fill();
    ctx.fillStyle = '#111827'; rrect(ctx, -18, -14, 36, 16, 4); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.font = '900 11px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('TAXI', 0, -6);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(-w / 2 + 6, -h / 2 + 2, 10, 5); ctx.fillRect(w / 2 - 16, -h / 2 + 2, 10, 5);
  } else if (kind === 'snow') {
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, -48); ctx.lineTo(-24, 48); ctx.moveTo(24, -48); ctx.lineTo(24, 48); ctx.stroke();
    ctx.fillStyle = body; rrect(ctx, -18, -36, 36, 72, 12); ctx.fill();
    ctx.fillStyle = 'rgba(186,230,253,.95)'; rrect(ctx, -13, -32, 26, 14, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 12px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('❄', 0, 14);
  } else if (kind === 'bumper') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(186,230,253,.9)';
    ctx.beginPath(); ctx.ellipse(0, -8, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 18, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // car (default)
    const w = 56, h = 88;
    ctx.fillStyle = '#111827';
    for (const wx of [-w / 2 - 4, w / 2 - 4]) for (const wy of [-h / 2 + 16, h / 2 - 24]) { rrect(ctx, wx, wy, 8, 24, 3); ctx.fill(); }
    ctx.fillStyle = body; rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.fill();
    ctx.fillStyle = 'rgba(186,230,253,.92)';
    rrect(ctx, -w / 2 + 7, -h / 2 + 16, w - 14, 16, 5); ctx.fill();
    rrect(ctx, -w / 2 + 7, h / 2 - 30, w - 14, 12, 5); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.14)'; rrect(ctx, -w / 2 + 7, -h / 2 + 36, w - 14, h - 70, 6); ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(-w / 2 + 6, -h / 2 + 2, 10, 5); ctx.fillRect(w / 2 - 16, -h / 2 + 2, 10, 5);
  }
  ctx.restore();
}

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = the world rolls slower (easier to dodge / stop),
  // Power = every point scores 1.5x.
  const SWAY = options.power === 'speed' ? 0.55 : 1;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const IS_ARENA = CFG.mode === 'arena';
  const IS_PARK = CFG.mode === 'park';
  const ROAD_W = CFG.ground === 'track' ? 420 : IS_PARK ? 560 : 600;
  const ROAD_X0 = 640 - ROAD_W / 2, ROAD_X1 = 640 + ROAD_W / 2;
  const LANES = [];
  for (let i = 0; i < 3; i++) LANES.push(ROAD_X0 + ROAD_W * (i + 0.5) / 3);
  const MIN_X = IS_ARENA ? 130 : ROAD_X0 + 34, MAX_X = IS_ARENA ? 1150 : ROAD_X1 - 34;
  const MIN_Y = 150, MAX_Y = 650;
  const SPEC_TOTAL = D.rounds || D.items || 8;
  const STOP_KIND = CFG.special === 'station' || CFG.special === 'rider' || CFG.special === 'spot';
  hookPointer();
  const S = {
    phase: 'intro', t: 0, timeLeft: CFG.time, dist: 0, distPts: 0,
    px: 640, py: 560, tx: 640, ty: 560, tilt: 0, speed: 0, braking: false, testBrake: false,
    points: 0, coins: 0, stars: 0, events: 0, hits: 0, bestPoints: 0,
    lives: 3, crashes: 0, inv: 0, spawnT: 0.9, specT: 2.5, stopT: 0,
    specSpawned: 0, special: null, cars: [], coinList: [], bumpers: [],
    getaway: null, chaseHide: 0, flashIdx: 0, flashT: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const inBrake = p => p.x >= BRAKE.x && p.x <= BRAKE.x + BRAKE.w && p.y >= BRAKE.y && p.y <= BRAKE.y + BRAKE.h;

  function spawnSpecial() {
    if (S.specSpawned >= SPEC_TOTAL) return;
    S.specSpawned++;
    const lane = LANES[(Math.random() * LANES.length) | 0];
    if (CFG.special === 'station') S.special = { kind: 'station', y: -90, x: 640, resolved: false };
    else if (CFG.special === 'rider') S.special = { kind: 'rider', y: -90, x: Math.random() < 0.5 ? ROAD_X0 + 48 : ROAD_X1 - 48, resolved: false };
    else if (CFG.special === 'spot') S.special = { kind: 'spot', y: -90, x: lane, resolved: false };
    else if (CFG.special === 'ring') S.special = { kind: 'ring', y: -90, x: lane, resolved: false };
    else if (CFG.special === 'gate') S.special = { kind: 'gate', y: -90, x: lane, resolved: false };
  }

  function spawnSlot() {
    const r = Math.random();
    if (r < 0.42) {
      const lane = LANES[(Math.random() * LANES.length) | 0];
      for (let i = 0; i < 4; i++) S.coinList.push({ x: lane, y: -60 - i * 52, kind: 'coin', taken: false, ph: Math.random() * 6 });
      if (Math.random() < 0.25) S.coinList.push({ x: lane, y: -60 - 4 * 52 - 30, kind: 'star', taken: false, ph: Math.random() * 6 });
      return;
    }
    const lane = LANES[(Math.random() * LANES.length) | 0];
    if (S.cars.some(c => c.lane === lane && c.y < 140)) return;
    if (CFG.obstacleIsCar) {
      S.cars.push({ lane, x: lane, y: -70, w: 56, h: 88, speed: 50 + Math.random() * 70, color: CAR_COLORS[(Math.random() * CAR_COLORS.length) | 0], emoji: null });
    } else {
      S.cars.push({ lane, x: lane, y: -70, w: 56, h: 56, speed: 0, color: null, emoji: CFG.obstacleEmojis[(Math.random() * CFG.obstacleEmojis.length) | 0] });
    }
  }

  function scoreEvent(x, y, label) {
    S.events++; S.hits = S.events;
    const p = pts(25);
    S.points += p;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    say(`${label} +${p}`, '#4ade80');
    audio.play('badge'); fx.confetti(x, y, 40);
    fx.text(`+${p}`, x, y - 20, { color: '#4ade80', size: 30 });
  }

  function crash(kind) {
    S.lives--; S.crashes++;
    S.inv = 1.6;
    audio.play('thud'); audio.play('aww');
    fx.shake(12); fx.flashScreen('#f87171', 0.3);
    say(kind === 'car' ? 'CRASH!' : 'BUMP!', '#fca5a5');
    if (S.lives <= 0) { S.phase = 'crash'; S.t = 0; }
  }

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.events >= D.target;
    S.bestPoints = S.points;
    say(win ? `${CFG.title} CHAMP!` : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }

  function report() {
    const win = S.events >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.events} ${CFG.eventName.toUpperCase()} · GOAL ${D.target}`,
      stats: [`${CFG.eventName}: <b>${S.events}</b>`, `Points: <b>${S.points}</b>`, ...(IS_ARENA ? [] : [`${CFG.coinName}: <b>${S.coins}</b>`]), `Stars: <b>${S.stars}</b>`, `Distance: <b>${Math.floor(S.dist / 50)}m</b>`, `Lives left: <b>${S.lives}</b>`],
      match: { game: 'taxidriver', difficulty: options.difficulty, won: win, points: S.points, hits: S.events, bestPoints: S.bestPoints },
    });
  }

  // Where should the driver go right now? Used by the debug auto-player.
  function goal() {
    if (S.phase !== 'play') return null;
    if (IS_ARENA) {
      const b = S.bumpers[S.flashIdx];
      if (b) return { x: b.x, y: b.y, brake: false, kind: 'flash' };
      return { x: 640, y: 400, brake: false, kind: 'wait' };
    }
    const sp = S.special;
    if (sp && !sp.resolved && sp.y > -120 && sp.y < PLAYER_Y + 80) {
      if (sp.kind === 'station') return { x: S.px, y: sp.y, brake: sp.y > PLAYER_Y - 230, kind: 'station' };
      if (sp.kind === 'rider') return { x: sp.x, y: sp.y, brake: sp.y > PLAYER_Y - 230, kind: 'rider' };
      if (sp.kind === 'spot') return { x: sp.x, y: sp.y, brake: Math.abs(sp.y - PLAYER_Y) < 200, kind: 'spot' };
      return { x: sp.x, y: sp.y, brake: false, kind: sp.kind };
    }
    if (CFG.special === 'chase' && S.getaway && S.chaseHide <= 0) return { x: S.getaway.x, y: S.getaway.y, brake: false, kind: 'chase' };
    let best = null;
    for (const c of S.coinList) {
      if (c.taken || c.y > PLAYER_Y + 20 || c.y < -80) continue;
      if (!best || c.y > best.y) best = c;
    }
    if (best) return { x: best.x, y: best.y, brake: false, kind: 'coin' };
    return { x: 640, y: PLAYER_Y, brake: false, kind: 'centre' };
  }

  // Steer (and brake) the right way — the debug auto-player.
  function auto() {
    const g = goal();
    if (!g) { S.testBrake = false; return; }
    if (IS_ARENA) { S.tx = g.x; S.ty = g.y; return; }
    let wantX = g.x;
    // Dodge: if the lane we want is blocked just ahead, take the clearest lane.
    const blockedAt = x => S.cars.some(c => Math.abs(c.x - x) < 66 && c.y > PLAYER_Y - 200 && c.y < PLAYER_Y + 50);
    if (!g.brake && blockedAt(wantX)) {
      let clearLane = null;
      for (const lx of LANES) if (!blockedAt(lx)) { clearLane = lx; break; }
      if (clearLane !== null && Math.abs(clearLane - wantX) < 400) wantX = clearLane;
      else { S.testBrake = true; S.tx = S.px; return; }
    }
    S.tx = clamp(wantX, MIN_X, MAX_X);
    S.testBrake = !!g.brake;
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'taxidriver') { S.labelKey = 'taxidriver'; input.setLabels('◀ LEFT', 'RIGHT ▶'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'crash') { if (S.t > 1.1) endGame(); return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }

    const prevPx = S.px;
    // Steering: arrows / joystick, A/B buttons, or drag.
    let steer = input.mx;
    if (input.a.down) steer -= 1;
    if (input.b.down) steer += 1;
    steer = clamp(steer, -1, 1);
    if (IS_ARENA) {
      if (steer !== 0) { S.px += steer * ARENA_STEER * dt; S.tx = S.px; }
      else if (ptr.down) { S.tx = clamp(ptr.x, MIN_X, MAX_X); }
      S.px += clamp(S.tx - S.px, -ARENA_STEER * dt, ARENA_STEER * dt);
      let steerY = input.my;
      if (steerY !== 0) { S.py += steerY * ARENA_STEER * dt; S.ty = S.py; }
      else if (ptr.down) { S.ty = clamp(ptr.y, MIN_Y, MAX_Y); }
      S.py += clamp(S.ty - S.py, -ARENA_STEER * dt, ARENA_STEER * dt);
      S.px = clamp(S.px, MIN_X, MAX_X); S.py = clamp(S.py, MIN_Y, MAX_Y);
    } else {
      if (steer !== 0) { S.px += steer * STEER * dt * (1 - CFG.drift * 0.4); S.tx = S.px; }
      else if (ptr.down && !inBrake(ptr)) { S.tx = clamp(ptr.x, MIN_X, MAX_X); }
      S.px += clamp(S.tx - S.px, -STEER * dt, STEER * dt);
      S.px = clamp(S.px, MIN_X, MAX_X);
    }
    S.tilt = clamp((S.px - prevPx) * 0.02, -0.2, 0.2);
    // Brake: DOWN arrow / joystick down, hold the BRAKE pedal, or test hook.
    S.braking = input.my > 0.4 || S.testBrake || (ptr.down && inBrake(ptr));
    const targetSpeed = S.braking ? 0 : CFG.speed * SWAY;
    S.speed += clamp(targetSpeed - S.speed, -1400 * dt, 500 * dt);
    // The clock runs out -> the run ends.
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    // Driving forward scores distance points.
    S.dist += S.speed * dt;
    const nd = Math.floor(S.dist / 100);
    if (nd > S.distPts) { S.points += nd - S.distPts; S.distPts = nd; }
    if (S.inv > 0) S.inv -= dt;

    if (IS_ARENA) {
      // Bumper cars drift around the rink, changing direction often;
      // bump the flashing one!
      for (const b of S.bumpers) {
        b.turnT -= dt;
        if (b.turnT <= 0) {
          b.turnT = 1 + Math.random() * 1.2;
          const sp = Math.hypot(b.vx, b.vy) || 140;
          const a = Math.random() * Math.PI * 2;
          b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
        }
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 140 || b.x > 1140) { b.vx *= -1; b.x = clamp(b.x, 140, 1140); }
        if (b.y < 160 || b.y > 640) { b.vy *= -1; b.y = clamp(b.y, 160, 640); }
        if (b.cool > 0) b.cool -= dt;
      }
      S.flashT -= dt;
      if (S.flashT <= 0) { S.flashIdx = (Math.random() * S.bumpers.length) | 0; S.flashT = 3; }
      const b = S.bumpers[S.flashIdx];
      if (b && b.cool <= 0) {
        const dx = b.x - S.px, dy = b.y - S.py;
        if (dx * dx + dy * dy < 68 * 68) {
          b.cool = 1.2;
          const d = Math.max(1, Math.hypot(dx, dy));
          b.vx = (dx / d) * 320; b.vy = (dy / d) * 320;
          scoreEvent(b.x, b.y, 'BUMP!');
          // A short breather before the next car flashes.
          S.flashIdx = -1; S.flashT = 1.5;
        }
      }
      // Stars pop up in the rink.
      if (Math.random() < dt * 0.25 && S.coinList.length < 3) {
        S.coinList.push({ x: 200 + Math.random() * 880, y: 200 + Math.random() * 420, kind: 'star', taken: false, ph: Math.random() * 6 });
      }
      for (const c of S.coinList) {
        if (c.taken) continue;
        const dx = c.x - S.px, dy = c.y - S.py;
        if (dx * dx + dy * dy < 70 * 70) {
          c.taken = true; S.stars++; S.points += pts(25);
          say('STAR! +25', '#facc15'); audio.play('badge'); fx.confetti(c.x, c.y, 30);
        }
      }
      S.coinList = S.coinList.filter(c => !c.taken);
      return;
    }

    // Spawn the next stretch of road.
    S.spawnT -= dt;
    if (S.spawnT <= 0) { spawnSlot(); S.spawnT = (options.boost ? CFG.spawn * 1.35 : CFG.spawn) / SWAY; }
    // Specials (stations, riders, spots, rings, gates) arrive on their own timer.
    if (CFG.special !== 'none' && CFG.special !== 'chase' && CFG.special !== 'flash') {
      S.specT -= dt;
      if (S.specT <= 0 && !S.special && S.specSpawned < SPEC_TOTAL) { spawnSpecial(); S.specT = CFG.specialEvery; }
    }
    // The getaway car (police chase) weaves ahead of you.
    if (CFG.special === 'chase') {
      if (S.chaseHide > 0) {
        S.chaseHide -= dt;
        if (S.chaseHide <= 0) S.getaway = { x: 640, y: -120 };
      } else if (!S.getaway) {
        S.getaway = { x: 640, y: PLAYER_Y - 280 };
      } else {
        if (S.getaway.y < PLAYER_Y - 280) S.getaway.y += 160 * dt;
        else S.getaway.x = 640 + Math.sin(S.t * 0.9) * (ROAD_W / 2 - 90);
        if (Math.abs(S.getaway.x - S.px) < 58 && Math.abs(S.getaway.y - PLAYER_Y) < 85 && S.inv <= 0) {
          scoreEvent(S.getaway.x, S.getaway.y, 'CAUGHT HIM!');
          S.getaway = null; S.chaseHide = 2;
          audio.play('whoosh');
        }
      }
    }
    // Everything on the road rolls with the world; traffic pulls ahead
    // at its own speed, so it drifts up when you brake.
    for (const c of S.cars) c.y += (S.speed - c.speed) * dt;
    for (const c of S.coinList) c.y += S.speed * dt;
    S.cars = S.cars.filter(c => c.y < 820 && c.y > -220);
    S.coinList = S.coinList.filter(c => !c.taken && c.y < 820);

    // The special: stop for it, or drive through it.
    const sp = S.special;
    if (sp && !sp.resolved) {
      sp.y += S.speed * dt;
      if (STOP_KIND) {
        // Wide stop window: slow right down inside it to score. If you
        // stopped too early and the stop is still ahead, roll forward!
        const inZone = Math.abs(sp.y - PLAYER_Y) < 220 && (sp.kind !== 'rider' || Math.abs(sp.x - S.px) < 100) && (sp.kind !== 'spot' || Math.abs(sp.x - S.px) < 70);
        if (inZone && S.speed < 60) {
          S.stopT += dt;
          if (S.stopT >= (sp.kind === 'spot' ? 0.8 : 1.0)) {
            sp.resolved = true;
            const label = sp.kind === 'station' ? 'ALL ABOARD!' : sp.kind === 'rider' ? 'RIDER IN!' : 'PARKED!';
            scoreEvent(sp.x, PLAYER_Y - 80, label);
            S.special = null; S.stopT = 0;
          }
        } else S.stopT = 0;
        if (sp.y > PLAYER_Y + 230) { sp.resolved = true; S.special = null; S.stopT = 0; say('MISSED IT!', '#fca5a5'); }
      } else {
        // ring / gate: drive through it.
        if (Math.abs(sp.x - S.px) < (sp.kind === 'gate' ? 72 : 56) && Math.abs(sp.y - PLAYER_Y) < 64) {
          sp.resolved = true;
          scoreEvent(sp.x, sp.y, sp.kind === 'gate' ? 'GATE!' : 'RING!');
          S.special = null;
        } else if (sp.y > 780) { sp.resolved = true; S.special = null; say('MISSED IT!', '#fca5a5'); }
      }
    }

    // Grab coins and stars.
    const rad = 46;
    for (const c of S.coinList) {
      if (c.taken) continue;
      if (Math.abs(c.x - S.px) < rad && Math.abs(c.y - PLAYER_Y) < 56) {
        c.taken = true;
        if (c.kind === 'star') {
          S.stars++; S.points += pts(25);
          say('STAR! +25', '#facc15'); audio.play('badge'); fx.confetti(c.x, c.y, 40);
          fx.text('+25', c.x, c.y - 10, { color: '#facc15', size: 30 });
        } else {
          S.coins++; S.points += pts(10);
          audio.play('coin'); fx.ring(c.x, c.y, '#fde68a', 26);
          fx.text('+10', c.x, c.y - 10, { color: '#fde68a', size: 26 });
        }
      }
    }

    // Crashes: bumping into traffic or obstacles. 3 crashes ends the run.
    if (S.inv <= 0 && S.phase === 'play') {
      for (const c of S.cars) {
        if (Math.abs(c.x - S.px) < 52 && Math.abs(c.y - PLAYER_Y) < 78) { crash('car'); break; }
      }
    }
    // All specials done -> the run ends.
    if (CFG.special !== 'none' && CFG.special !== 'chase' && CFG.special !== 'flash' && S.specSpawned >= SPEC_TOTAL && !S.special) endGame();
  }

  function drawGround(ctx, x0, y0, W, H) {
    const g = CFG.ground;
    if (g === 'water') {
      const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
      bg.addColorStop(0, '#0c4a6e'); bg.addColorStop(1, '#0369a1');
      ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3;
      const off = ((S.dist % 120) + 120) % 120;
      for (let y = y0 - off; y < y0 + H; y += 120) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y + Math.sin((x + S.t * 40) * 0.02) * 6);
        ctx.stroke();
      }
      return;
    }
    if (g === 'sky') {
      const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
      bg.addColorStop(0, '#7dd3fc'); bg.addColorStop(1, '#38bdf8');
      ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
      const off = ((S.dist % 260) + 260) % 260;
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 6; i++) {
        const cy = (((i * 260 - S.dist) % (H + 260)) + H + 260) % (H + 260) - 130;
        const cx = 180 + hash(i * 5 + 2) * 920;
        ctx.beginPath(); ctx.ellipse(cx, cy, 70, 26, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 40, cy + 8, 50, 20, 0, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    if (g === 'snow') {
      const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
      bg.addColorStop(0, '#e0f2fe'); bg.addColorStop(1, '#bae6fd');
      ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
      const off = ((S.dist % 170) + 170) % 170;
      for (let i = 0; i < 8; i++) {
        const by = (((i * 170 - S.dist) % (H + 340)) + H + 340) % (H + 340) - 170;
        const side = i % 2 === 0 ? ROAD_X0 - 60 : ROAD_X1 + 60;
        ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🌲', side, by);
      }
      return;
    }
    if (g === 'rink') {
      const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
      bg.addColorStop(0, '#500724'); bg.addColorStop(1, '#831843');
      ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
      ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 8;
      rrect(ctx, 100, 130, 1080, 540, 40); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = S.t * 0.7 + i * 0.5;
        ctx.fillStyle = `hsla(${(i * 30 + S.t * 40) % 360},90%,65%,.5)`;
        ctx.beginPath(); ctx.arc(640 + Math.cos(a) * 480, 400 + Math.sin(a) * 240, 10, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    if (g === 'carpark') {
      ctx.fillStyle = '#52525b'; ctx.fillRect(x0, y0, W, H);
      const off = ((S.dist % 200) + 200) % 200;
      ctx.fillStyle = '#f8fafc';
      for (let y = y0 - off; y < y0 + H; y += 200) {
        for (const bx of [ROAD_X0 - 150, ROAD_X1 + 40]) ctx.fillRect(bx, y, 110, 6);
      }
      return;
    }
    // asphalt / track: grassy sides.
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    if (g === 'track') { bg.addColorStop(0, '#78350f'); bg.addColorStop(1, '#92400e'); }
    else { bg.addColorStop(0, '#14532d'); bg.addColorStop(1, '#166534'); }
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    if (g === 'track') {
      const off = ((S.dist % 90) + 90) % 90;
      ctx.fillStyle = '#78350f';
      for (let y = y0 - off; y < y0 + H; y += 90) ctx.fillRect(ROAD_X0, y, ROAD_W, 10);
    } else {
      const off = ((S.dist % 170) + 170) % 170;
      for (let i = 0; i < 8; i++) {
        const by = (((i * 170 - S.dist) % (H + 340)) + H + 340) % (H + 340) - 170;
        const side = i % 2 === 0 ? ROAD_X0 - 52 : ROAD_X1 + 52;
        ctx.fillStyle = i % 3 === 0 ? '#16a34a' : '#15803d';
        ctx.beginPath(); ctx.arc(side, by, 16 + hash(i * 3 + 1) * 14, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
    drawGround(ctx, x0, y0, W, H);
    // The road / track / waterway.
    if (!IS_ARENA) {
      if (CFG.ground === 'track') {
        ctx.fillStyle = '#57534e'; ctx.fillRect(ROAD_X0, y0, ROAD_W, H);
        ctx.fillStyle = '#a8a29e';
        ctx.fillRect(ROAD_X0 + 60, y0, 8, H); ctx.fillRect(ROAD_X1 - 68, y0, 8, H);
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(ROAD_X0 + 64, y0, 3, H); ctx.fillRect(ROAD_X1 - 67, y0, 3, H);
        const off = ((S.dist % 90) + 90) % 90;
        ctx.fillStyle = '#44403c';
        for (let y = y0 - off; y < y0 + H; y += 90) ctx.fillRect(ROAD_X0 + 20, y, ROAD_W - 40, 12);
      } else if (CFG.ground === 'water' || CFG.ground === 'sky') {
        ctx.fillStyle = CFG.ground === 'water' ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.25)';
        const off = ((S.dist % 90) + 90) % 90;
        for (let y = y0 - off; y < y0 + H; y += 90) {
          ctx.fillRect(ROAD_X0 + 8, y, 5, 46); ctx.fillRect(ROAD_X1 - 13, y, 5, 46);
        }
      } else if (CFG.ground === 'snow') {
        ctx.fillStyle = '#f0f9ff'; ctx.fillRect(ROAD_X0, y0, ROAD_W, H);
        ctx.fillStyle = '#bae6fd';
        const off = ((S.dist % 90) + 90) % 90;
        for (let y = y0 - off; y < y0 + H; y += 90) ctx.fillRect(ROAD_X0 + 10, y, 6, 46);
      } else if (CFG.ground === 'carpark') {
        ctx.fillStyle = '#3f3f46'; ctx.fillRect(ROAD_X0, y0, ROAD_W, H);
        ctx.fillStyle = '#facc15';
        const off = ((S.dist % 90) + 90) % 90;
        for (let y = y0 - off; y < y0 + H; y += 90) ctx.fillRect(640 - 4, y, 8, 46);
      } else {
        ctx.fillStyle = '#3f3f46'; ctx.fillRect(ROAD_X0, y0, ROAD_W, H);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ROAD_X0 + 4, y0, 5, H); ctx.fillRect(ROAD_X1 - 9, y0, 5, H);
        ctx.fillStyle = '#facc15';
        const off = ((S.dist % 90) + 90) % 90;
        for (let l = 1; l < 3; l++) {
          const lx = ROAD_X0 + ROAD_W * l / 3;
          for (let y = y0 - off; y < y0 + H; y += 90) ctx.fillRect(lx - 4, y, 8, 46);
        }
      }
    }
    // Title.
    ctx.fillStyle = '#fff'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${CFG.emoji} ${CFG.title} ${CFG.emoji}`, 640, 54);

    // The special: station / rider / spot / ring / gate.
    const sp = S.special;
    if (sp && !sp.resolved) {
      if (sp.kind === 'station') {
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(ROAD_X0 + 10, sp.y - 4, ROAD_W - 20, 8);
        ctx.fillStyle = '#92400e'; ctx.fillRect(ROAD_X0 - 30, sp.y - 90, 70, 120);
        ctx.fillStyle = '#fef3c7'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🚉', ROAD_X0 + 5, sp.y - 60);
        ctx.fillText('STATION', ROAD_X0 + 5, sp.y - 30);
        ctx.font = '900 22px Nunito'; ctx.fillStyle = '#fde68a';
        ctx.fillText('STOP AT THE STATION!', 640, sp.y - 120);
      } else if (sp.kind === 'rider') {
        // A stop sign for this ride, then the waving rider.
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(sp.x - 3, sp.y - 118, 6, 44);
        ctx.fillStyle = '#1e40af'; ctx.beginPath(); ctx.arc(sp.x, sp.y - 124, 22, 0, Math.PI * 2); ctx.fill();
        ctx.font = '24px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(CFG.specialEmoji, sp.x, sp.y - 124);
        const bob = Math.sin(S.t * 6) * 6;
        ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🙋', sp.x, sp.y + bob);
        ctx.fillStyle = '#fde68a'; ctx.font = '900 20px Nunito';
        ctx.fillText('PICK ME UP!', sp.x < 640 ? sp.x + 90 : sp.x - 90, sp.y - 40);
      } else if (sp.kind === 'spot') {
        const pulse = 0.6 + Math.sin(S.t * 6) * 0.3;
        ctx.fillStyle = `rgba(74,222,128,${pulse})`;
        rrect(ctx, sp.x - 56, sp.y - 75, 112, 150, 14); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; rrect(ctx, sp.x - 56, sp.y - 75, 112, 150, 14); ctx.stroke();
        ctx.fillStyle = '#14532d'; ctx.font = "44px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('P', sp.x, sp.y);
      } else if (sp.kind === 'ring') {
        const pulse = 1 + Math.sin(S.t * 6) * 0.08;
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 52 * pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fde68a'; ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(CFG.specialEmoji, sp.x, sp.y + 2);
      } else if (sp.kind === 'gate') {
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(sp.x - 72, sp.y); ctx.lineTo(sp.x + 72, sp.y); ctx.stroke();
        ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🚩', sp.x - 78, sp.y); ctx.fillText('🚩', sp.x + 78, sp.y);
      }
    }
    // The getaway car.
    if (S.getaway && S.chaseHide <= 0) {
      ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💨', S.getaway.x - 40, S.getaway.y);
      drawVehicleTop(ctx, S.getaway.x, S.getaway.y, 'car', '#dc2626');
      ctx.fillStyle = '#fca5a5'; ctx.font = '900 20px Nunito';
      ctx.fillText('GETAWAY CAR — RAM HIM!', S.getaway.x, S.getaway.y - 64);
    }
    // Coins and stars (bobbing).
    for (const c of S.coinList) {
      if (c.taken) continue;
      const bob = Math.sin(S.t * 3 + c.ph) * 4;
      if (c.kind === 'star') {
        ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⭐', c.x, c.y + bob);
      } else {
        ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(CFG.coinEmoji, c.x, c.y + bob);
      }
    }
    // Traffic / obstacles.
    for (const c of S.cars) {
      if (c.emoji) {
        ctx.font = '48px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(c.emoji, c.x, c.y);
      } else {
        drawVehicleTop(ctx, c.x, c.y, 'car', c.color);
      }
    }
    // Bumper cars (arena).
    for (let i = 0; i < S.bumpers.length; i++) {
      const b = S.bumpers[i];
      if (i === S.flashIdx) {
        const pulse = 1 + Math.sin(S.t * 8) * 0.12;
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(b.x, b.y, 48 * pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fde68a'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('BUMP ME!', b.x, b.y - 60);
      }
      drawVehicleTop(ctx, b.x, b.y, 'bumper', b.color);
    }
    // The player: shadow, then the vehicle.
    const shA = S.braking ? 0.3 : 0.22;
    ctx.fillStyle = `rgba(15,23,42,${shA})`;
    ctx.beginPath(); ctx.ellipse(S.px, (IS_ARENA ? S.py : PLAYER_Y) + 48, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
    let alpha = 1;
    if (S.inv > 0 && S.phase === 'play') alpha = (Math.floor(S.inv * 12) % 2 === 0) ? 0.35 : 1;
    drawVehicleTop(ctx, S.px, IS_ARENA ? S.py : PLAYER_Y, CFG.vehicle, CFG.body, { tilt: S.tilt, alpha });

    // HUD.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 40, 250, 168, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target} ${CFG.eventName.toLowerCase()})`, 44, 74);
    ctx.fillText(`${CFG.eventName}: ${S.events}   ${IS_ARENA ? 'Stars' : CFG.coinName}: ${IS_ARENA ? S.stars : S.coins}`, 44, 104);
    ctx.fillStyle = '#f87171';
    ctx.fillText(`Lives: ${'♥'.repeat(S.lives)}${'♡'.repeat(Math.max(0, 3 - S.lives))}`, 44, 134);
    ctx.fillStyle = '#fff';
    ctx.fillText(`Distance: ${Math.floor(S.dist / 50)}m`, 44, 164);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(S.timeLeft))}s`, 44, 194);
    const tk = clamp(S.timeLeft / CFG.time, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 24, 214, 250, 10, 5); ctx.fill();
    ctx.fillStyle = tk > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 24, 214, 250 * tk, 10, 5); ctx.fill();
    if (!IS_ARENA) {
      // BRAKE pedal (hold it to stop at stations, riders and parking spots).
      ctx.fillStyle = S.braking ? '#ef4444' : '#b91c1c'; rrect(ctx, BRAKE.x, BRAKE.y, BRAKE.w, BRAKE.h, 26); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, BRAKE.x, BRAKE.y, BRAKE.w, BRAKE.h / 2, 26); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = "36px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🛑 BRAKE', BRAKE.x + BRAKE.w / 2, BRAKE.y + BRAKE.h / 2);
      hit(ROAD_X0, 90, ROAD_W, 630, t => { S.tx = clamp(t.x, MIN_X, MAX_X); audio.play('tick'); });
      hit(BRAKE.x, BRAKE.y, BRAKE.w, BRAKE.h, () => {});
    } else {
      hit(100, 130, 1080, 540, t => { S.tx = clamp(t.x, MIN_X, MAX_X); S.ty = clamp(t.y, MIN_Y, MAX_Y); });
    }
    fx.draw(ctx);
    // Stop warning strip.
    if (!IS_ARENA) {
      const near = S.special && !S.special.resolved && S.special.y > 150 && S.special.y < PLAYER_Y && STOP_KIND;
      const tooEarly = S.special && !S.special.resolved && STOP_KIND && S.speed < 10 && S.special.y < PLAYER_Y - 220;
      if (tooEarly && S.phase === 'play') {
        const warn = '🛑 YOU STOPPED TOO SOON — LET GO OF BRAKE AND ROLL FORWARD!';
        ctx.font = '900 24px Nunito';
        const w = ctx.measureText(warn).width + 44;
        ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 640 - w / 2, 92, w, 42, 14); ctx.fill();
        ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(warn, 640, 114);
      } else if (near && S.phase === 'play') {
        const warn = S.special.kind === 'station' ? '🚉 STATION AHEAD — HOLD BRAKE TO STOP!'
          : S.special.kind === 'rider' ? '🙋 RIDER WAVING — PULL OVER & STOP!'
          : '🅿️ EMPTY SPOT — DRIVE IN & STOP!';
        ctx.font = '900 24px Nunito';
        const w = ctx.measureText(warn).width + 44;
        ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 640 - w / 2, 92, w, 42, 14); ctx.fill();
        ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(warn, 640, 114);
      }
    }
    if (S.phase === 'play' && S.t < 5) {
      ctx.font = '800 17px Nunito';
      const text = input.touchMode ? 'Drag to steer · hold BRAKE to stop!' : 'Arrow keys to steer · hold DOWN / BRAKE to stop!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 300, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 96, sub: `${S.events} ${CFG.eventName.toLowerCase()} · ${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${CFG.title}!`, 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
    if (S.phase === 'crash') drawBanner(ctx, 'CRASH!', 640, 300, S.t, { size: 96, color: '#fca5a5', glow: '#dc2626' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  // Arena bumpers are created once, here, so every match starts the same.
  if (IS_ARENA) {
    const cols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6'];
    for (let i = 0; i < 5; i++) {
      S.bumpers.push({ x: 300 + i * 170, y: 260 + (i % 2) * 160, vx: (i % 2 ? 1 : -1) * (120 + i * 18), vy: (i % 3 ? 1 : -1) * 90, color: cols[i], cool: 0, turnT: 1 + Math.random() });
    }
  }
  if (typeof window !== 'undefined') window['__taxidriver'] = { S, D, CFG, goal, auto, steer: x => { S.tx = x; S.px = x; }, brake: b => { S.testBrake = !!b; }, BRAKE };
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
  if ('road' === 'arena') {
    ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 8;
    rrect(ctx, 140, 90, 1000, 540, 40); ctx.stroke();
    drawVehicleTop(ctx, 420, 300 + Math.sin(t * 1.4) * 30, 'bumper', '#3b82f6');
    drawVehicleTop(ctx, 860, 380 - Math.sin(t * 1.2) * 30, 'bumper', '#ef4444');
    ctx.font = '60px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⭐', 640, 200);
  } else {
    // Road / track / waterway with scrolling dashes.
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(440, 0, 400, 720);
    ctx.fillStyle = '#facc15';
    const off = (t * 140) % 90;
    for (let y = -off; y < 720; y += 90) ctx.fillRect(636, y, 8, 46);
    ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🚗', 540, 200 + Math.sin(t * 1.3) * 16);
    ctx.font = '56px serif';
    ctx.fillText('🪙', 760, 320);
    drawVehicleTop(ctx, 640, 540, 'taxi', '#facc15');
  }
  ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🚕', 1060, 620);
  ctx.restore();
}

export default {
  id: 'taxidriver',
  title: 'Taxi Driver',
  tagline: 'Drive a taxi and pick up riders',
  desc: 'Drive a taxi and pick up riders',
  music: 'menu',
  labels: { a: '◀ LEFT', b: 'RIGHT ▶' },
  options: [],
  howto: `<ul><li><b>Drive your taxi</b> around town — steer with the joystick, arrow keys, or drag!</li><li><b>STOP for waving riders</b>: pull over and hold BRAKE until they hop in — 25 points!</li><li>Grab 🪙 coins for 10 points and dodge the traffic!</li><li>Pick up enough riders before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
