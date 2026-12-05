// TEMPLATE: DRIVING — top-down driving: steer up a scrolling road, dodge
// traffic, collect coins, and stop at red lights / stop signs.
// Score = distance + coins + green lights. 45 seconds, 3 crashes ends the run.
// Parameterized by:
//   garbagetruck Garbage Truck 🚛 #134e4a #0f766e
//   vehicle truck (#16a34a) · signal light x1.0
//   Drive a garbage truck
// Based on js/games/skateboard.js (proven runner structure).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, speed: 260, spawn: 1.15, coinRate: 0.45, lightRate: 0.10, time: 45, lanes: 3, roadW: 600 },
  pro: { target: 300, speed: 300, spawn: 0.95, coinRate: 0.42, lightRate: 0.12, time: 45, lanes: 3, roadW: 600 },
  legend: { target: 350, speed: 340, spawn: 0.80, coinRate: 0.40, lightRate: 0.14, time: 45, lanes: 3, roadW: 600 },
  boost: { target: 150, speed: 200, spawn: 1.60, coinRate: 0.65, lightRate: 0.08, time: 45, lanes: 4, roadW: 720 },
  tough: { target: 400, speed: 380, spawn: 0.65, coinRate: 0.35, lightRate: 0.16, time: 45, lanes: 3, roadW: 560 },
};
const PLAYER_Y = 560;
const STEER = 560;
const LIGHT_MULT = 1.0;
const SIGNAL_KIND = 'light';
const VEHICLE_KIND = 'truck';
const VEHICLE_BODY = '#16a34a';
const GAME_EMOJI = '🚛';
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
function drawVehicle(ctx, x, y, kind, body, o = {}) {
  const { tilt = 0, alpha = 1 } = o;
  const dims = { car: [56, 88], race: [56, 88], van: [58, 100], truck: [62, 124] };
  const [w, h] = dims[kind] || dims.car;
  ctx.save();
  ctx.translate(x, y);
  if (tilt) ctx.rotate(tilt);
  if (alpha !== 1) ctx.globalAlpha = alpha;
  // wheels
  ctx.fillStyle = '#111827';
  for (const wx of [-w / 2 - 4, w / 2 - 4]) for (const wy of [-h / 2 + 16, h / 2 - 24]) { rrect(ctx, wx, wy, 8, 24, 3); ctx.fill(); }
  // body
  ctx.fillStyle = body;
  rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.fill();
  // windshield + rear window
  ctx.fillStyle = 'rgba(186,230,253,.92)';
  rrect(ctx, -w / 2 + 7, -h / 2 + 16, w - 14, 16, 5); ctx.fill();
  rrect(ctx, -w / 2 + 7, h / 2 - 30, w - 14, 12, 5); ctx.fill();
  // roof
  ctx.fillStyle = 'rgba(0,0,0,.14)';
  rrect(ctx, -w / 2 + 7, -h / 2 + 36, w - 14, h - 70, 6); ctx.fill();
  if (kind === 'race') {
    ctx.fillStyle = '#fff'; ctx.fillRect(-4, -h / 2, 8, h);
    ctx.fillStyle = '#111827'; rrect(ctx, -w / 2 - 2, h / 2 - 8, w + 4, 8, 3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 16px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('7', 0, 2);
  }
  if (kind === 'truck') {
    ctx.fillStyle = 'rgba(255,255,255,.28)'; rrect(ctx, -w / 2 + 6, h / 2 - 54, w - 12, 42, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 6, h / 2 - 33); ctx.lineTo(w / 2 - 6, h / 2 - 33); ctx.stroke();
  }
  if (kind === 'van') {
    ctx.fillStyle = '#dc2626'; ctx.fillRect(-w / 2, -6, w, 9);
    ctx.fillStyle = '#fff'; ctx.font = '900 13px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MAIL', 0, -h / 2 + 52);
  }
  // headlights
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(-w / 2 + 6, -h / 2 + 2, 10, 5);
  ctx.fillRect(w / 2 - 16, -h / 2 + 2, 10, 5);
  ctx.restore();
}

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = the road rolls slower (easier to dodge),
  // Power = a bigger coin magnet.
  const SWAY = options.power === 'speed' ? 0.55 : 1;
  const BIG = options.power === 'power' ? 1.5 : 1;
  const ROAD_X0 = 640 - D.roadW / 2, ROAD_X1 = 640 + D.roadW / 2;
  const LANES = [];
  for (let i = 0; i < D.lanes; i++) LANES.push(ROAD_X0 + D.roadW * (i + 0.5) / D.lanes);
  const MIN_X = ROAD_X0 + 34, MAX_X = ROAD_X1 - 34;
  hookPointer();
  const S = {
    phase: 'intro', t: 0, timeLeft: D.time, dist: 0, distPts: 0,
    px: 640, tx: 640, tilt: 0, speed: 0, braking: false, testBrake: false,
    points: 0, coins: 0, stars: 0, hits: 0, bestPoints: 0, greens: 0, stops: 0,
    lives: 3, crashes: 0, inv: 0, spawnT: 0.9, stopT: 0,
    cars: [], coinList: [], signals: [],
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const inBrake = p => p.x >= BRAKE.x && p.x <= BRAKE.x + BRAKE.w && p.y >= BRAKE.y && p.y <= BRAKE.y + BRAKE.h;

  function spawnSlot() {
    const r = Math.random();
    const lightP = D.lightRate * LIGHT_MULT;
    if (r < lightP && !S.signals.length) {
      S.signals.push({ y: -90, kind: SIGNAL_KIND, state: SIGNAL_KIND === 'stop' ? 'stop' : (Math.random() < 0.6 ? 'green' : 'red'), t: 0, resolved: false });
      return;
    }
    if (r < lightP + D.coinRate) {
      const lane = LANES[(Math.random() * LANES.length) | 0];
      for (let i = 0; i < 4; i++) S.coinList.push({ x: lane, y: -60 - i * 52, kind: 'coin', taken: false, ph: Math.random() * 6 });
      if (Math.random() < 0.25) S.coinList.push({ x: lane, y: -60 - 4 * 52 - 30, kind: 'star', taken: false, ph: Math.random() * 6 });
      return;
    }
    // Traffic car in a random lane (not on top of a car already near the top).
    const lane = LANES[(Math.random() * LANES.length) | 0];
    if (S.cars.some(c => c.lane === lane && c.y < 120)) return;
    S.cars.push({ lane, x: lane, y: -70, w: 56, h: 88, speed: 50 + Math.random() * 70, color: CAR_COLORS[(Math.random() * CAR_COLORS.length) | 0] });
  }

  function crash(kind) {
    S.lives--; S.crashes++;
    S.inv = 1.6;
    audio.play('thud'); audio.play('aww');
    fx.shake(12); fx.flashScreen('#f87171', 0.3);
    if (kind === 'red') say('RED LIGHT! YOU MUST STOP!', '#fca5a5');
    else if (kind === 'stop') say('STOP SIGN! YOU MUST STOP!', '#fca5a5');
    else say('CRASH!', '#fca5a5');
    if (S.lives <= 0) { S.phase = 'crash'; S.t = 0; }
  }

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    S.bestPoints = S.points;
    say(win ? 'Garbage Truck CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }

  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Coins: <b>${S.coins}</b>`, `Stars: <b>${S.stars}</b>`, `Distance: <b>${Math.floor(S.dist / 50)}m</b>`, `Lights & stops: <b>${S.greens + S.stops}</b>`, `Lives left: <b>${S.lives}</b>`],
      match: { game: 'garbagetruck', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'garbagetruck') { S.labelKey = 'garbagetruck'; input.setLabels('◀ LEFT', 'RIGHT ▶'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'crash') { if (S.t > 1.1) endGame(); return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }

    const prevPx = S.px;
    // Steering: arrows / joystick, A/B buttons, or drag on the road.
    let steer = input.mx;
    if (input.a.down) steer -= 1;
    if (input.b.down) steer += 1;
    steer = clamp(steer, -1, 1);
    if (steer !== 0) { S.px += steer * STEER * dt; S.tx = S.px; }
    else if (ptr.down && !inBrake(ptr)) { S.tx = clamp(ptr.x, MIN_X, MAX_X); }
    S.px += clamp(S.tx - S.px, -STEER * dt, STEER * dt);
    S.px = clamp(S.px, MIN_X, MAX_X);
    S.tilt = clamp((S.px - prevPx) * 0.02, -0.2, 0.2);
    // Brake: DOWN arrow / joystick down, hold the BRAKE pedal, or test hook.
    S.braking = input.my > 0.4 || S.testBrake || (ptr.down && inBrake(ptr));
    const targetSpeed = S.braking ? 0 : D.speed * SWAY;
    S.speed += clamp(targetSpeed - S.speed, -1400 * dt, 500 * dt);
    // The clock runs out -> the run ends.
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    // Driving forward scores distance points.
    S.dist += S.speed * dt;
    const nd = Math.floor(S.dist / 100);
    if (nd > S.distPts) { S.points += nd - S.distPts; S.distPts = nd; }
    if (S.inv > 0) S.inv -= dt;
    // Spawn the next stretch of road.
    S.spawnT -= dt;
    if (S.spawnT <= 0) { spawnSlot(); S.spawnT = D.spawn / SWAY; }
    // Everything on the road rolls with the world; traffic pulls ahead
    // at its own speed, so it drifts up when you brake.
    for (const c of S.cars) c.y += (S.speed - c.speed) * dt;
    for (const c of S.coinList) c.y += S.speed * dt;
    S.cars = S.cars.filter(c => c.y < 820 && c.y > -220);
    S.coinList = S.coinList.filter(c => !c.taken && c.y < 820);

    // Signals: cycle the light, resolve when it reaches the player.
    let nearStop = false;
    for (const sg of S.signals) {
      sg.y += S.speed * dt;
      if (sg.kind === 'light') {
        sg.t += dt;
        const cyc = sg.state === 'green' ? 2.6 : sg.state === 'yellow' ? 0.9 : 3.2;
        if (sg.t >= cyc) { sg.t = 0; sg.state = sg.state === 'green' ? 'yellow' : sg.state === 'yellow' ? 'red' : 'green'; }
      }
      // Stopped at a stop sign for a moment = a good stop.
      if (sg.kind === 'stop' && !sg.resolved && sg.y > PLAYER_Y - 160 && S.speed < 10) {
        nearStop = true;
        S.stopT += dt;
        if (S.stopT >= 1.0) {
          sg.resolved = true;
          S.stops++; S.points += 10;
          say('NICE STOP! +10', '#4ade80'); audio.play('point'); fx.ring(S.px, PLAYER_Y - 60, '#4ade80', 40);
        }
      }
      if (!sg.resolved && sg.y >= PLAYER_Y - 16) {
        sg.resolved = true;
        if (sg.kind === 'light') {
          if (sg.state === 'green') { S.greens++; S.points += 10; say('GREEN LIGHT! +10', '#4ade80'); audio.play('point'); }
          else if (sg.state === 'yellow') { S.points += 5; say('YELLOW — GO! +5', '#facc15'); audio.play('point'); }
          else if (S.inv <= 0) crash('red');
          else say('RED LIGHT! STOP!', '#fca5a5');
        } else {
          if (S.speed < 60) { S.stops++; S.points += 10; say('NICE STOP! +10', '#4ade80'); audio.play('point'); }
          else if (S.inv <= 0) crash('stop');
          else say('STOP SIGN! STOP!', '#fca5a5');
        }
      }
    }
    if (!nearStop) S.stopT = 0;
    S.signals = S.signals.filter(sg => !sg.resolved && sg.y < 820);

    // Grab coins and stars.
    const rad = 46 * BIG;
    for (const c of S.coinList) {
      if (c.taken) continue;
      if (Math.abs(c.x - S.px) < rad && Math.abs(c.y - PLAYER_Y) < 56) {
        c.taken = true;
        S.hits++;
        if (c.kind === 'star') {
          S.stars++; S.points += 25;
          say('STAR! +25', '#facc15'); audio.play('badge'); fx.confetti(c.x, c.y, 40);
          fx.text('+25', c.x, c.y - 10, { color: '#facc15', size: 30 });
        } else {
          S.coins++; S.points += 10;
          audio.play('coin'); fx.ring(c.x, c.y, '#fde68a', 26);
          fx.text('+10', c.x, c.y - 10, { color: '#fde68a', size: 26 });
        }
      }
    }

    // Crashes: bumping into traffic. 3 crashes ends the run.
    if (S.inv <= 0 && S.phase === 'play') {
      for (const c of S.cars) {
        if (Math.abs(c.x - S.px) < 52 && Math.abs(c.y - PLAYER_Y) < 80) { crash('car'); break; }
      }
    }
  }

  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    // Roadside bushes scrolling past.
    const bushGap = 170, bushSpan = 720 + bushGap * 2;
    for (let i = 0; i < 8; i++) {
      const by = (((i * bushGap - S.dist) % bushSpan) + bushSpan) % bushSpan - bushGap;
      const side = i % 2 === 0 ? ROAD_X0 - 52 : ROAD_X1 + 52;
      const r = 16 + hash(i * 3 + 1) * 14;
      ctx.fillStyle = i % 3 === 0 ? '#16a34a' : '#15803d';
      ctx.beginPath(); ctx.arc(side, by, r, 0, Math.PI * 2); ctx.fill();
      if (hash(i * 7 + 2) < 0.3) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(side - 6, by - 4, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    // The road.
    ctx.fillStyle = '#3f3f46'; ctx.fillRect(ROAD_X0, y0, D.roadW, H);
    ctx.fillStyle = '#52525b'; ctx.fillRect(ROAD_X0, y0, 14, H); ctx.fillRect(ROAD_X1 - 14, y0, 14, H);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(ROAD_X0 + 4, y0, 5, H); ctx.fillRect(ROAD_X1 - 9, y0, 5, H);
    const off = ((S.dist % 90) + 90) % 90;
    ctx.fillStyle = '#facc15';
    for (let l = 1; l < D.lanes; l++) {
      const lx = ROAD_X0 + D.roadW * l / D.lanes;
      for (let y = y0 - off; y < y0 + H; y += 90) ctx.fillRect(lx - 4, y, 8, 46);
    }
    // Title.
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(GAME_EMOJI + ' Garbage Truck ' + GAME_EMOJI, 640, 54);

    // Signals: stop line + light gantry or stop sign.
    for (const sg of S.signals) {
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.fillRect(ROAD_X0 + 10, sg.y - 4, D.roadW - 20, 8);
      if (sg.kind === 'stop') {
        const cx = 640, cy = sg.y - 70, r = 44;
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx - 4, cy + 40, 8, 34);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = Math.PI / 8 + i * Math.PI / 4;
          const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('STOP', cx, cy);
      } else {
        ctx.fillStyle = '#1f2937'; ctx.fillRect(ROAD_X0, sg.y - 116, D.roadW, 10);
        const lx = ROAD_X0 + D.roadW - 70, ly = sg.y - 106;
        ctx.fillStyle = '#111827'; rrect(ctx, lx, ly, 44, 96, 10); ctx.fill();
        const lamp = (yy, col, on) => {
          ctx.fillStyle = on ? col : 'rgba(255,255,255,.18)';
          ctx.beginPath(); ctx.arc(lx + 22, yy, 13, 0, Math.PI * 2); ctx.fill();
        };
        lamp(ly + 18, '#ef4444', sg.state === 'red');
        lamp(ly + 48, '#facc15', sg.state === 'yellow');
        lamp(ly + 78, '#22c55e', sg.state === 'green');
      }
    }
    // Coins and stars (bobbing).
    for (const c of S.coinList) {
      if (c.taken) continue;
      const bob = Math.sin(S.t * 3 + c.ph) * 4;
      if (c.kind === 'star') {
        ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⭐', c.x, c.y + bob);
      } else {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(c.x, c.y + bob, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath(); ctx.arc(c.x, c.y + bob, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b45309';
        ctx.font = '900 16px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('$', c.x, c.y + bob + 1);
      }
    }
    // Traffic cars.
    for (const c of S.cars) drawVehicle(ctx, c.x, c.y, 'car', c.color);
    // The player: shadow, then the vehicle.
    const shA = S.braking ? 0.3 : 0.22;
    ctx.fillStyle = `rgba(15,23,42,${shA})`;
    ctx.beginPath(); ctx.ellipse(S.px, PLAYER_Y + 48, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
    let alpha = 1;
    if (S.inv > 0 && S.phase === 'play') alpha = (Math.floor(S.inv * 12) % 2 === 0) ? 0.35 : 1;
    drawVehicle(ctx, S.px, PLAYER_Y, VEHICLE_KIND, VEHICLE_BODY, { tilt: S.tilt, alpha });

    // HUD.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 40, 240, 168, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 44, 74);
    ctx.fillText(`Coins: ${S.coins}   Stars: ${S.stars}`, 44, 104);
    ctx.fillStyle = '#f87171';
    ctx.fillText(`Lives: ${'♥'.repeat(S.lives)}${'♡'.repeat(Math.max(0, 3 - S.lives))}`, 44, 134);
    ctx.fillStyle = '#fff';
    ctx.fillText(`Distance: ${Math.floor(S.dist / 50)}m`, 44, 164);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(S.timeLeft))}s`, 44, 194);
    const tk = clamp(S.timeLeft / D.time, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 24, 214, 240, 10, 5); ctx.fill();
    ctx.fillStyle = tk > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 24, 214, 240 * tk, 10, 5); ctx.fill();
    // BRAKE pedal (hold it to stop at red lights and stop signs).
    ctx.fillStyle = S.braking ? '#ef4444' : '#b91c1c'; rrect(ctx, BRAKE.x, BRAKE.y, BRAKE.w, BRAKE.h, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, BRAKE.x, BRAKE.y, BRAKE.w, BRAKE.h / 2, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "36px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🛑 BRAKE', BRAKE.x + BRAKE.w / 2, BRAKE.y + BRAKE.h / 2);
    // Tap zones: the road steers, the pedal brakes.
    hit(ROAD_X0, 90, D.roadW, 630, t => { S.tx = clamp(t.x, MIN_X, MAX_X); audio.play('tick'); });
    hit(BRAKE.x, BRAKE.y, BRAKE.w, BRAKE.h, () => {});
    fx.draw(ctx);
    // Signal warning strip.
    const near = S.signals.find(sg => !sg.resolved && sg.y > 150 && sg.y < PLAYER_Y);
    if (near && S.phase === 'play') {
      let warn = null, col = '#fff';
      if (near.kind === 'light' && near.state === 'red') { warn = '🚦 RED LIGHT — HOLD BRAKE!'; col = '#fca5a5'; }
      else if (near.kind === 'light' && near.state === 'yellow') { warn = '🟡 YELLOW — GET READY TO STOP!'; col = '#fde68a'; }
      else if (near.kind === 'stop') { warn = S.speed < 10 ? '🛑 STOPPED… KEEP HOLDING!' : '🛑 STOP SIGN — HOLD BRAKE!'; col = '#fca5a5'; }
      if (warn) {
        ctx.font = '900 24px Nunito';
        const w = ctx.measureText(warn).width + 44;
        ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 640 - w / 2, 92, w, 42, 14); ctx.fill();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(warn, 640, 114);
      }
    }
    if (S.phase === 'play' && S.t < 5) {
      ctx.font = '800 17px Nunito';
      const text = input.touchMode ? 'Drag on the road to steer · hold BRAKE at red lights!' : 'Arrow keys to steer · hold DOWN / BRAKE to stop!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 300, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 96, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Garbage Truck!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
    if (S.phase === 'crash') drawBanner(ctx, 'CRASH!', 640, 300, S.t, { size: 96, color: '#fca5a5', glow: '#dc2626' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__garbagetruck = { S, steer: x => { S.tx = x; S.px = x; }, setBrake: b => { S.testBrake = !!b; }, BRAKE };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // Road with scrolling dashes.
  ctx.fillStyle = '#3f3f46'; ctx.fillRect(440, 0, 400, 720);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(448, 0, 5, 720); ctx.fillRect(827, 0, 5, 720);
  ctx.fillStyle = '#facc15';
  const off = (t * 120) % 90;
  for (let y = -off; y < 720; y += 90) ctx.fillRect(636, y, 8, 46);
  // A traffic car and a coin up ahead.
  drawVehicle(ctx, 540, 180 + Math.sin(t * 1.3) * 20, 'car', '#3b82f6');
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.arc(760, 300, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.arc(760, 300, 12, 0, Math.PI * 2); ctx.fill();
  // The player's vehicle.
  drawVehicle(ctx, 640, 540, 'truck', '#16a34a');
  ctx.font = '90px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🚛', 1060, 620);
  ctx.restore();
}

export default {
  id: 'garbagetruck',
  title: 'Garbage Truck',
  tagline: 'Drive a garbage truck',
  desc: 'Drive a garbage truck',
  music: 'menu',
  labels: { a: '◀ LEFT', b: 'RIGHT ▶' },
  options: [],
  howto: `<ul><li><b>Drive your garbage truck</b> up the road!</li><li><b>Steer</b>: drag left or right on the road, use the arrow keys or the joystick, or hold &#9664; LEFT / RIGHT &#9654;.</li><li><b>Dodge traffic</b>: don't bump into other cars! 3 crashes ends the run.</li><li><b>Coins</b> are worth 10 points, <b>stars</b> 25. Driving further scores points too.</li><li><b>Traffic lights</b>: when the light is red, hold BRAKE (or the DOWN arrow) and wait for green! Running a red light is a crash. Green means GO — +10 points!</li><li><b>45 seconds</b> on the clock. Reach the target score to win!</li></ul>`,
  create,
  drawThumb,
};
