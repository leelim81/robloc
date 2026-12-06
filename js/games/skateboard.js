// ROBLOC Skateboard: REAL skateboarding — ride down the street!
// Tap (or A / SPACE) to jump (ollie). Hold for a higher jump.
// Land on rails to grind for trick points. Grab coins and stars.
// Jump cones, barriers and gaps — 3 crashes ends the run.
// 45 seconds on the clock. Reach the target score to win.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, speed: 260, spawn: 1.15, coinRate: 0.45, time: 45 },
  pro: { target: 300, speed: 300, spawn: 0.95, coinRate: 0.42, time: 45 },
  legend: { target: 350, speed: 340, spawn: 0.80, coinRate: 0.40, time: 45 },
  boost: { target: 200, speed: 230, spawn: 1.35, coinRate: 0.55, time: 45 },
  tough: { target: 400, speed: 380, spawn: 0.65, coinRate: 0.35, time: 45 },
};
const GROUND = 600;     // feet y when rolling on the street
const SKATER_X = 260;   // the skater stays here; the world rolls past
const GRAV = 1700;
const JUMP_V = 620;
const GRIND_Y = 86;     // skater height (S.y) while grinding a rail
const RAIL_TOP = 520;   // rail bar top y (the board sits here while grinding)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Touch-hold tracker (module-level, attached once): the framework only
// reports taps, so we track pointer hold ourselves for "hold = higher jump".
let touchHeld = false;
let touchHooked = false;
function hookTouchHold() {
  if (touchHooked || typeof document === 'undefined') return;
  touchHooked = true;
  const cv = document.getElementById('game-canvas');
  if (!cv) return;
  cv.addEventListener('pointerdown', () => { touchHeld = true; });
  const up = () => { touchHeld = false; };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('lostpointercapture', up);
}

// Side-view skater on a board, facing right. (x, feetY) is the board centre.
// pose: 'roll' | 'air' | 'grind' | 'crash'. tilt rotates the board.
function drawSkater(ctx, x, feetY, o) {
  const { tilt = 0, pose = 'roll', shirt = '#f59e0b', skin = '#f9d7b9', alpha = 1 } = o;
  ctx.save();
  ctx.translate(x, feetY);
  if (alpha !== 1) ctx.globalAlpha = alpha;
  if (pose === 'crash') ctx.rotate(-1.15);
  else ctx.rotate(tilt);
  // board
  ctx.fillStyle = '#f97316';
  rrect(ctx, -34, -10, 68, 9, 4); ctx.fill();
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(-34, -4, 68, 3);
  // wheels
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(-20, 3, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, 3, 5, 0, Math.PI * 2); ctx.fill();
  // legs (bent, crouched low while grinding)
  const crouch = pose === 'grind' ? 7 : pose === 'air' ? -5 : 0;
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-2, -46); ctx.lineTo(-12, -26 + crouch); ctx.lineTo(-16, -10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -46); ctx.lineTo(14, -28 + crouch); ctx.lineTo(17, -10); ctx.stroke();
  // torso, leaning forward
  ctx.strokeStyle = shirt; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(8, -76); ctx.stroke();
  // arms out for balance (wider while grinding)
  const spread = pose === 'grind' ? 14 : 6;
  ctx.strokeStyle = skin; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(7, -72); ctx.lineTo(27, -58 - spread); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -72); ctx.lineTo(-15, -60 + spread); ctx.stroke();
  // head + red cap
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(12, -88, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.arc(12, -90, 13, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(20, -97, 15, 5);
  // eye
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(18, -88, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Parallax buildings across [x0, x1], scrolling with `scroll` (px).
function drawBuildings(ctx, x0, x1, scroll, spacing, groundY, palette, minH, maxH) {
  const off = ((scroll % spacing) + spacing) % spacing;
  const start = Math.floor(scroll / spacing);
  for (let k = -1; k * spacing - off < (x1 - x0) + spacing; k++) {
    const idx = start + k;
    const x = x0 + k * spacing - off;
    const r = hash(idx);
    const h = minH + r * (maxH - minH);
    const w = spacing - 26;
    const c = palette[Math.floor(r * palette.length) % palette.length];
    ctx.fillStyle = c;
    ctx.fillRect(x, groundY - h, w, h);
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.fillRect(x, groundY - h, w, 8);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    const cols = Math.max(2, Math.floor(w / 26));
    const rows = Math.max(2, Math.floor(h / 34));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (hash(idx * 7 + i * 13 + j * 29) < 0.55) ctx.fillRect(x + 8 + i * 26, groundY - h + 16 + j * 34, 12, 16);
    }
  }
}

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = the street rolls slower (fewer, slower obstacles),
  // Power = bigger jumps.
  const SWAY = options.power === 'speed' ? 0.55 : 1;
  const BIG = options.power === 'power' ? 1.5 : 1;
  const av = env.profile?.avatar || {};
  const SHIRT = av.shirt || '#f59e0b';
  const SKIN = av.skin || '#f9d7b9';
  hookTouchHold();
  const S = {
    phase: 'intro', t: 0, timeLeft: D.time, dist: 0, distPts: 0, rollT: 0,
    y: 0, vy: 0, grounded: true, grinding: null, floatT: 0,
    points: 0, coins: 0, stars: 0, hits: 0, grindPts: 0, grindT: 0,
    lives: 3, crashes: 0, inv: 0, spawnT: 0.9,
    obstacles: [], rails: [], coinList: [],
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  function jump() {
    if (S.phase !== 'play') return;
    if (!S.grounded && !S.grinding) return;
    S.grinding = null;
    S.vy = JUMP_V * BIG;
    S.grounded = false;
    S.floatT = 0.12;
    audio.play('whoosh');
  }

  function spawnSlot() {
    const x = 1340;
    const r = Math.random();
    const coinP = D.coinRate;
    if (r < coinP) {
      // a line of coins, low (roll through) or high (jump for them)
      const high = Math.random() < 0.45;
      const baseY = high ? 470 : 550;
      for (let i = 0; i < 4; i++) {
        S.coinList.push({ x: x + i * 46, y: baseY - Math.sin((i / 3) * Math.PI) * 28, kind: 'coin', taken: false, ph: Math.random() * 6 });
      }
      if (high && Math.random() < 0.45) S.coinList.push({ x: x + 70, y: 400, kind: 'star', taken: false, ph: Math.random() * 6 });
    } else if (r < coinP + 0.18) {
      // a grind rail with coins floating above it
      const len = 210 + Math.random() * 120;
      S.rails.push({ x, len });
      for (let i = 0; i < 3; i++) S.coinList.push({ x: x + 46 + i * 62, y: 482, kind: 'coin', taken: false, ph: Math.random() * 6 });
    } else {
      // an obstacle: cone, barrier, or a gap in the pavement
      const k = Math.random();
      if (k < 0.42) S.obstacles.push({ x, kind: 'cone', w: 36 });
      else if (k < 0.78) S.obstacles.push({ x, kind: 'barrier', w: 52 });
      else S.obstacles.push({ x, kind: 'gap', w: 95 + Math.random() * 35 });
    }
  }

  function crash(kind) {
    S.lives--; S.crashes++;
    S.inv = 1.6;
    S.y = 0; S.vy = 0; S.grounded = true; S.grinding = null;
    audio.play('thud'); audio.play('aww');
    fx.shake(12); fx.flashScreen('#f87171', 0.3);
    say(kind === 'gap' ? 'WATCH THE GAP!' : 'OUCH!', '#fca5a5');
    if (S.lives <= 0) { S.phase = 'crash'; S.t = 0; }
  }

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'SKATEBOARD CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }

  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Coins: <b>${S.coins}</b>`, `Stars: <b>${S.stars}</b>`, `Distance: <b>${Math.floor(S.dist / 50)}m</b>`, `Lives left: <b>${S.lives}</b>`],
      match: { game: 'skateboard', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.points, coins: S.coins, stars: S.stars, distance: Math.floor(S.dist / 50) },
    });
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'skateboard') { S.labelKey = 'skateboard'; input.setLabels('JUMP!', 'JUMP!'); }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'crash') { if (S.t > 1.1) endGame(); return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }

    const speed = D.speed * SWAY;
    // Tap anywhere, or A / SPACE, to jump.
    if (input.a.pressed || input.b.pressed || input.taps.length > 0) jump();
    // The clock runs out -> the run ends.
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    // Roll forward: distance points trickle in as the street rolls past.
    S.dist += speed * dt;
    S.rollT += dt;
    const nd = Math.floor(S.dist / 100);
    if (nd > S.distPts) { S.points += nd - S.distPts; S.distPts = nd; }
    if (S.inv > 0) S.inv -= dt;
    // Spawn the next stretch of street.
    S.spawnT -= dt;
    if (S.spawnT <= 0) { spawnSlot(); S.spawnT = D.spawn / SWAY; }
    // Everything on the street rolls left past the skater.
    for (const ob of S.obstacles) ob.x -= speed * dt;
    for (const r of S.rails) r.x -= speed * dt;
    for (const c of S.coinList) c.x -= speed * dt;
    S.obstacles = S.obstacles.filter(o => o.x + (o.w || 60) > -140);
    S.rails = S.rails.filter(r => r.x + r.len > -140);
    S.coinList = S.coinList.filter(c => !c.taken && c.x > -60);

    if (S.grinding) {
      // Riding a rail: trick points tick up, then drop off at the end.
      const rail = S.grinding;
      S.y = GRIND_Y; S.vy = 0;
      S.grindT += dt;
      if (S.grindT >= 0.25) { S.grindT -= 0.25; S.points += 5; S.grindPts += 5; fx.text('+5', SKATER_X, GROUND - GRIND_Y - 60, { color: '#a3e635', size: 26 }); }
      if (rail.x + rail.len < SKATER_X - 8) { S.grinding = null; S.grounded = false; S.vy = 0; }
    } else {
      // Jump physics: holding the jump makes gravity weaker while rising,
      // so a longer press jumps higher.
      const holding = input.a.down || input.b.down || touchHeld;
      if (holding) S.floatT = 0.12;
      const g = (S.vy > 0 && S.floatT > 0) ? GRAV * 0.45 : GRAV;
      S.floatT = Math.max(0, S.floatT - dt);
      const prevY = S.y;
      S.vy -= g * dt;
      S.y += S.vy * dt;
      // Land on a rail while falling onto it.
      if (S.vy <= 0) {
        const prevBottom = GROUND + 6 - prevY;
        const newBottom = GROUND + 6 - S.y;
        for (const r of S.rails) {
          if (SKATER_X >= r.x - 6 && SKATER_X <= r.x + r.len + 6 && prevBottom <= RAIL_TOP && newBottom >= RAIL_TOP) {
            S.y = GRIND_Y; S.vy = 0; S.grinding = r; S.grounded = false; S.grindT = 0;
            say('GRIND!', '#a3e635'); audio.play('point'); fx.sparks(SKATER_X, RAIL_TOP, 10, '#fde68a');
            break;
          }
        }
      }
      // Land back on the street.
      if (S.y <= 0) {
        const wasAir = !S.grounded;
        S.y = 0; S.vy = 0; S.grounded = true;
        if (wasAir) fx.dust(SKATER_X, GROUND, 5);
      } else {
        S.grounded = false;
      }
    }

    // Grab coins and stars.
    const cy = GROUND - S.y - 35;
    for (const c of S.coinList) {
      if (c.taken) continue;
      if (Math.abs(c.x - SKATER_X) < 38 && Math.abs(c.y - cy) < 48) {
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

    // Crashes: cones and barriers need a jump over them; gaps swallow a
    // skater who rolls into them. Grinding sails over everything.
    if (S.inv <= 0 && !S.grinding && S.phase === 'play') {
      let hitKind = null;
      for (const ob of S.obstacles) {
        const overlap = SKATER_X + 18 > ob.x && SKATER_X - 18 < ob.x + ob.w;
        if (!overlap) continue;
        if (ob.kind === 'cone' && S.y < 46) { hitKind = 'cone'; break; }
        if (ob.kind === 'barrier' && S.y < 74) { hitKind = 'barrier'; break; }
        if (ob.kind === 'gap' && S.grounded) { hitKind = 'gap'; break; }
      }
      if (hitKind) crash(hitKind);
    }
  }

  function draw(ctx, view) {
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
    // sky
    const sky = ctx.createLinearGradient(0, y0, 0, y0 + H);
    sky.addColorStop(0, '#38bdf8'); sky.addColorStop(0.55, '#7dd3fc'); sky.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = sky; ctx.fillRect(x0, y0, W, H);
    // sun
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(1150, 92, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(1150, 92, 30, 0, Math.PI * 2); ctx.fill();
    // clouds drifting slowly
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 5; i++) {
      const span = W + 320;
      const cx = x0 - 160 + (((i * 317 + 80 - S.dist * 0.06) % span) + span) % span;
      const cy = 55 + (i % 3) * 48;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.arc(cx + 26, cy + 6, 20, 0, Math.PI * 2);
      ctx.arc(cx - 26, cy + 8, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    // buildings, two parallax layers
    drawBuildings(ctx, x0, x0 + W, S.dist * 0.2, 190, GROUND, ['#a78bfa', '#818cf8', '#c084fc', '#93c5fd'], 130, 300);
    drawBuildings(ctx, x0, x0 + W, S.dist * 0.45, 270, GROUND, ['#f472b6', '#fb923c', '#facc15', '#34d399', '#60a5fa'], 80, 190);
    // street: sidewalk + road
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x0, 560, W, 40);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(x0, 596, W, 4);
    ctx.fillStyle = '#475569'; ctx.fillRect(x0, 600, W, y0 + H - 600);
    // sidewalk lines and road dashes roll with the world
    ctx.fillStyle = 'rgba(15,23,42,.18)';
    const off = ((S.dist % 90) + 90) % 90;
    for (let x = x0 - off; x < x0 + W; x += 90) ctx.fillRect(x, 560, 3, 40);
    ctx.fillStyle = '#facc15';
    const off2 = ((S.dist % 120) + 120) % 120;
    for (let x = x0 - off2; x < x0 + W; x += 120) ctx.fillRect(x, 658, 56, 8);
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🛹 Skateboard 🛹', 640, 70);

    // gaps are pits in the pavement
    for (const g of S.obstacles) {
      if (g.kind !== 'gap') continue;
      ctx.fillStyle = '#0f172a';
      rrect(ctx, g.x, 588, g.w, 52, 8); ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.moveTo(g.x, 588); ctx.lineTo(g.x + 14, 598); ctx.lineTo(g.x + 4, 588); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(g.x + g.w, 588); ctx.lineTo(g.x + g.w - 14, 598); ctx.lineTo(g.x + g.w - 4, 588); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(g.x + 6, 582, 18, 6);
      ctx.fillRect(g.x + g.w - 24, 582, 18, 6);
    }
    // grind rails
    for (const r of S.rails) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(r.x + 10, RAIL_TOP + 4, 6, GROUND - RAIL_TOP - 4);
      ctx.fillRect(r.x + r.len - 16, RAIL_TOP + 4, 6, GROUND - RAIL_TOP - 4);
      ctx.fillStyle = '#94a3b8';
      rrect(ctx, r.x, RAIL_TOP - 4, r.len, 8, 4); ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(r.x, RAIL_TOP - 4, r.len, 3);
    }
    // coins and stars (bobbing)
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
    // cones and barriers
    for (const ob of S.obstacles) {
      if (ob.kind === 'cone') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(ob.x, GROUND); ctx.lineTo(ob.x + 18, GROUND - 40); ctx.lineTo(ob.x + 36, GROUND); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(ob.x + 8, GROUND - 26, 20, 8);
        ctx.fillStyle = '#c2410c';
        ctx.fillRect(ob.x - 4, GROUND - 4, 44, 6);
      } else if (ob.kind === 'barrier') {
        ctx.fillStyle = '#475569';
        ctx.fillRect(ob.x + 4, GROUND - 46, 6, 46);
        ctx.fillRect(ob.x + 42, GROUND - 46, 6, 46);
        ctx.fillStyle = '#f8fafc';
        rrect(ctx, ob.x, GROUND - 68, 52, 22, 6); ctx.fill();
        ctx.fillStyle = '#dc2626';
        for (let i = 0; i < 3; i++) ctx.fillRect(ob.x + 4 + i * 16, GROUND - 68, 8, 22);
      }
    }

    // skater shadow, then the skater
    const shA = clamp(0.32 - S.y / 700, 0.08, 0.32);
    const shW = 34 - Math.min(14, S.y / 25);
    ctx.fillStyle = `rgba(15,23,42,${shA})`;
    ctx.beginPath(); ctx.ellipse(SKATER_X, GROUND + 10, shW, 7, 0, 0, Math.PI * 2); ctx.fill();
    let alpha = 1;
    if (S.inv > 0 && S.phase === 'play') alpha = (Math.floor(S.inv * 12) % 2 === 0) ? 0.35 : 1;
    const tilt = S.grinding ? 0 : S.phase === 'crash' ? 0 : clamp(-S.vy * 0.00035, -0.28, 0.24);
    const pose = S.phase === 'crash' ? 'crash' : S.grinding ? 'grind' : (S.grounded ? 'roll' : 'air');
    drawSkater(ctx, SKATER_X, GROUND - S.y, { tilt, pose, shirt: SHIRT, skin: SKIN, alpha });

    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 30, 40, 330, 168, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 52, 74);
    ctx.fillText(`Coins: ${S.coins}   Stars: ${S.stars}`, 52, 104);
    ctx.fillStyle = '#f87171';
    ctx.fillText(`Lives: ${'♥'.repeat(S.lives)}${'♡'.repeat(Math.max(0, 3 - S.lives))}`, 52, 134);
    ctx.fillStyle = '#fff';
    ctx.fillText(`Distance: ${Math.floor(S.dist / 50)}m`, 52, 164);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(S.timeLeft))}s`, 52, 194);
    const tk = clamp(S.timeLeft / D.time, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 30, 214, 330, 10, 5); ctx.fill();
    ctx.fillStyle = tk > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 30, 214, 330 * tk, 10, 5); ctx.fill();
    // big JUMP button (tapping anywhere jumps; this is the friendly target)
    ctx.fillStyle = '#16a34a'; rrect(ctx, 990, 560, 240, 110, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 990, 560, 240, 55, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('JUMP!', 1110, 617);
    fx.draw(ctx);
    if (S.phase === 'play' && S.t < 5) {
      ctx.font = '800 17px Nunito';
      const text = input.touchMode ? 'Tap to jump · hold for a higher jump!' : 'SPACE to jump · hold SPACE for a higher jump!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 300, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 96, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'SKATEBOARD!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
    if (S.phase === 'crash') drawBanner(ctx, 'WIPEOUT!', 640, 300, S.t, { size: 96, color: '#fca5a5', glow: '#dc2626' });
  }

  if (typeof window !== 'undefined') window.__skateboard = { S, jump };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#38bdf8'); sky.addColorStop(0.6, '#7dd3fc'); sky.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(1150, 90, 40, 0, Math.PI * 2); ctx.fill();
  drawBuildings(ctx, 0, 1280, t * 30, 190, GROUND, ['#a78bfa', '#818cf8', '#c084fc', '#93c5fd'], 130, 300);
  drawBuildings(ctx, 0, 1280, t * 60, 270, GROUND, ['#f472b6', '#fb923c', '#facc15', '#34d399'], 80, 190);
  ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 560, 1280, 40);
  ctx.fillStyle = '#475569'; ctx.fillRect(0, 600, 1280, 120);
  // a cone and a coin on the street
  ctx.fillStyle = '#f97316';
  ctx.beginPath(); ctx.moveTo(900, 600); ctx.lineTo(918, 560); ctx.lineTo(936, 600); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.arc(420, 500, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.arc(420, 500, 13, 0, Math.PI * 2); ctx.fill();
  // the skater rolling along
  const bob = Math.abs(Math.sin(t * 3)) * 6;
  drawSkater(ctx, 640, 600 - bob, { tilt: 0, pose: 'roll', shirt: '#f59e0b', skin: '#f9d7b9', alpha: 1 });
  ctx.restore();
}

export default {
  id: 'skateboard',
  title: 'Skateboard',
  tagline: 'Ride your skateboard down the street',
  desc: 'Ride your skateboard down the street — jump cones, barriers and gaps, grind rails for trick points, and grab coins and stars. 45 seconds, 3 lives. Reach the target score to win!',
  music: 'menu',
  labels: { a: 'JUMP!', b: 'JUMP!' },
  options: [],
  howto: `<ul><li><b>Jump</b>: tap anywhere, or press <kbd>Space</kbd>. Hold longer to jump higher!</li><li><b>Grind</b>: land on a rail to slide along it for trick points (+5).</li><li><b>Coins</b> are worth 10 points, <b>stars</b> 25. Rolling also scores points for distance.</li><li><b>Watch out</b>: cones, barriers and gaps in the pavement. 3 crashes ends the run — and the clock runs for 45 seconds. Reach the target score to win!</li></ul>`,
  create,
  drawThumb,
};
