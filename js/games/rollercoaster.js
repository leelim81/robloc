// ROBLOC Roller Coaster: REAL Roller Coaster — Ride a roller coaster
// Run, jump and collect! Tap to jump over barriers and loops, grab 🪙
// and stars. 3 crashes ends the run. 45 seconds — reach the target score to win!
// Based on js/games/skateboard.js (proven runner).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, speed: 260, spawn: 1.15, coinRate: 0.45, time: 45 },
  pro: { target: 300, speed: 300, spawn: 0.95, coinRate: 0.42, time: 45 },
  legend: { target: 350, speed: 340, spawn: 0.80, coinRate: 0.40, time: 45 },
  boost: { target: 200, speed: 230, spawn: 1.35, coinRate: 0.55, time: 45 },
  tough: { target: 400, speed: 380, spawn: 0.65, coinRate: 0.35, time: 45 },
};
const KIND = 'land'; // 'land' | 'water' | 'sky' | 'vertical'
const VERTICAL = false;
const RIDER = '🎢';
const OB_LOW = '🚧';
const OB_TALL = '🎢';
const COLLECT = '🪙';
const VERB = 'JUMP!';
const C1 = '#422006';
const C2 = '#713f12';
const GROUND_C = '#475569';
const SCENERY = ["🎡", "🎪", "🎢"];
const BASE_Y = VERTICAL ? 520 : 600; // feet y when standing / floating
const RIDER_X = VERTICAL ? 640 : 260; // the rider stays here; the world moves
const GRAV = 1700;
const JUMP_V = 620;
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

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = the world rolls slower (fewer, slower obstacles),
  // Power = bigger jumps.
  const SWAY = options.power === 'speed' ? 0.55 : 1;
  const BIG = options.power === 'power' ? 1.5 : 1;
  hookTouchHold();
  const S = {
    phase: 'intro', t: 0, timeLeft: D.time, dist: 0, distPts: 0, rollT: 0,
    y: 0, vy: 0, grounded: true, floatT: 0,
    points: 0, coins: 0, stars: 0, hits: 0,
    lives: 3, crashes: 0, inv: 0, spawnT: 0.9,
    obstacles: [], rocks: [], coinList: [],
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  function jump() {
    if (S.phase !== 'play') return;
    if (!S.grounded) return;
    S.vy = JUMP_V * BIG;
    S.grounded = false;
    S.floatT = 0.12;
    audio.play('whoosh');
  }

  // Horizontal runner: a line of coins, or an obstacle to jump over.
  function spawnSlot() {
    const x = 1340;
    const r = Math.random();
    const coinP = D.coinRate;
    if (r < coinP) {
      const high = Math.random() < 0.45;
      const baseY = high ? 470 : 550;
      for (let i = 0; i < 4; i++) {
        S.coinList.push({ x: x + i * 46, y: baseY - Math.sin((i / 3) * Math.PI) * 28, kind: 'coin', taken: false, ph: Math.random() * 6 });
      }
      if (high && Math.random() < 0.45) S.coinList.push({ x: x + 70, y: 400, kind: 'star', taken: false, ph: Math.random() * 6 });
    } else {
      const k = Math.random();
      if (k < 0.45) S.obstacles.push({ x, kind: 'low', w: 44 });
      else if (k < 0.85) S.obstacles.push({ x, kind: 'tall', w: 56 });
      else if (KIND === 'land') S.obstacles.push({ x, kind: 'gap', w: 95 + Math.random() * 35 });
      else S.obstacles.push({ x, kind: 'low', w: 44 });
    }
  }

  // Vertical climber: coins and holds float on the wall, rocks fall from above.
  function spawnSlotV() {
    const r = Math.random();
    if (r < 0.45) {
      const cx = 470 + Math.random() * 300;
      const cy = 280 + Math.random() * 220;
      for (let i = 0; i < 3; i++) S.coinList.push({ x: cx + i * 44, y: cy - Math.sin((i / 2) * Math.PI) * 24, kind: 'coin', taken: false, ph: Math.random() * 6 });
      if (Math.random() < 0.4) S.coinList.push({ x: cx + 60, y: cy - 90, kind: 'star', taken: false, ph: Math.random() * 6 });
    } else if (r < 0.72) {
      // a hold to grab (+5)
      S.coinList.push({ x: 470 + Math.random() * 340, y: 260 + Math.random() * 260, kind: 'hold', taken: false, ph: 0 });
    } else {
      // a falling rock — dodge it!
      S.rocks.push({ x: 470 + Math.random() * 340, y: -50, vy: 280 + Math.random() * 180, rot: Math.random() * 6 });
    }
  }

  function crash(kind) {
    S.lives--; S.crashes++;
    S.inv = 1.6;
    S.y = 0; S.vy = 0; S.grounded = true;
    audio.play('thud'); audio.play('aww');
    fx.shake(12); fx.flashScreen('#f87171', 0.3);
    say(kind === 'gap' ? 'WATCH THE GAP!' : kind === 'rock' ? 'ROCK!' : 'OUCH!', '#fca5a5');
    if (S.lives <= 0) { S.phase = 'crash'; S.t = 0; }
  }

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'ROLLER COASTER CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }

  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Coins: <b>${S.coins}</b>`, `Stars: <b>${S.stars}</b>`, `${VERTICAL ? 'Height' : 'Distance'}: <b>${Math.floor(S.dist / 50)}m</b>`, `Lives left: <b>${S.lives}</b>`],
      match: { game: 'rollercoaster', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.points, coins: S.coins, stars: S.stars, distance: Math.floor(S.dist / 50) },
    });
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'rollercoaster') { S.labelKey = 'rollercoaster'; input.setLabels(VERB, VERB); }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'crash') { if (S.t > 1.1) endGame(); return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }

    const speed = D.speed * SWAY;
    // Tap anywhere, or A / SPACE, to jump.
    if (input.a.pressed || input.b.pressed || input.taps.length > 0) jump();
    // The clock runs out -> the run ends.
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    // Move forward: distance points trickle in as the world rolls past.
    S.dist += (VERTICAL ? speed * 0.55 : speed) * dt;
    S.rollT += dt;
    const nd = Math.floor(S.dist / 100);
    if (nd > S.distPts) { S.points += nd - S.distPts; S.distPts = nd; }
    if (S.inv > 0) S.inv -= dt;
    // Spawn the next stretch.
    S.spawnT -= dt;
    if (S.spawnT <= 0) { if (VERTICAL) spawnSlotV(); else spawnSlot(); S.spawnT = D.spawn / SWAY; }

    if (VERTICAL) {
      // Rocks fall from the top of the wall.
      for (const rk of S.rocks) { rk.y += (rk.vy + speed * 0.3) * dt; rk.rot += dt * 2; }
      S.rocks = S.rocks.filter(rk => rk.y < 780);
      // Holds and coins drift down the wall as you climb.
      for (const c of S.coinList) c.y += speed * 0.35 * dt;
      S.coinList = S.coinList.filter(c => !c.taken && c.y < 760);
    } else {
      // Everything rolls left past the rider.
      for (const ob of S.obstacles) ob.x -= speed * dt;
      for (const c of S.coinList) c.x -= speed * dt;
      S.obstacles = S.obstacles.filter(o => o.x + (o.w || 60) > -140);
      S.coinList = S.coinList.filter(c => !c.taken && c.x > -60);
    }

    // Jump physics: holding the jump makes gravity weaker while rising,
    // so a longer press jumps higher.
    const holding = input.a.down || input.b.down || touchHeld;
    if (holding) S.floatT = 0.12;
    const g = (S.vy > 0 && S.floatT > 0) ? GRAV * 0.45 : GRAV;
    S.floatT = Math.max(0, S.floatT - dt);
    S.vy -= g * dt;
    S.y += S.vy * dt;
    // Land back down.
    if (S.y <= 0) {
      const wasAir = !S.grounded;
      S.y = 0; S.vy = 0; S.grounded = true;
      if (wasAir && !VERTICAL) fx.dust(RIDER_X, BASE_Y, 5);
    } else {
      S.grounded = false;
    }

    // Grab coins, stars and holds.
    const cy = BASE_Y - S.y - 35;
    for (const c of S.coinList) {
      if (c.taken) continue;
      const dx = Math.abs(c.x - RIDER_X);
      if (dx < 40 && Math.abs(c.y - cy) < 52) {
        c.taken = true;
        S.hits++;
        if (c.kind === 'star') {
          S.stars++; S.points += 25;
          say('STAR! +25', '#facc15'); audio.play('badge'); fx.confetti(c.x, c.y, 40);
          fx.text('+25', c.x, c.y - 10, { color: '#facc15', size: 30 });
        } else if (c.kind === 'hold') {
          S.points += 5;
          say('HOLD! +5', '#a3e635'); audio.play('point');
          fx.text('+5', c.x, c.y - 10, { color: '#a3e635', size: 26 });
        } else {
          S.coins++; S.points += 10;
          audio.play('coin'); fx.ring(c.x, c.y, '#fde68a', 26);
          fx.text('+10', c.x, c.y - 10, { color: '#fde68a', size: 26 });
        }
      }
    }

    if (VERTICAL) {
      // Falling rocks hit the climber.
      if (S.inv <= 0 && S.phase === 'play') {
        const ccy = BASE_Y - S.y - 30;
        for (const rk of S.rocks) {
          if (Math.abs(rk.x - RIDER_X) < 44 && Math.abs(rk.y - ccy) < 58) { crash('rock'); break; }
        }
      }
    } else if (S.inv <= 0 && S.phase === 'play') {
      // Crashes: low and tall obstacles need a jump over them; gaps swallow
      // a rider who rolls into them.
      let hitKind = null;
      for (const ob of S.obstacles) {
        const overlap = RIDER_X + 18 > ob.x && RIDER_X - 18 < ob.x + ob.w;
        if (!overlap) continue;
        if (ob.kind === 'low' && S.y < 46) { hitKind = 'low'; break; }
        if (ob.kind === 'tall' && S.y < 74) { hitKind = 'tall'; break; }
        if (ob.kind === 'gap' && S.grounded) { hitKind = 'gap'; break; }
      }
      if (hitKind) crash(hitKind);
    }
  }

  function drawRider(ctx, x, feetY, tilt, alpha) {
    ctx.save();
    ctx.translate(x, feetY);
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.rotate(tilt);
    ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(RIDER, 0, -34);
    ctx.restore();
  }

  function draw(ctx, view) {
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
    // background
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    // drifting scenery
    ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < SCENERY.length; i++) {
      const span = W + 240;
      const spd = 0.10 + i * 0.06;
      const cx = x0 - 120 + (((i * 431 + 120 - S.dist * spd) % span) + span) % span;
      const cy = 110 + (i % 3) * 95;
      ctx.globalAlpha = 0.8;
      ctx.fillText(SCENERY[i], cx, cy);
      ctx.globalAlpha = 1;
    }
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(RIDER + ' Roller Coaster ' + RIDER, 640, 70);

    if (VERTICAL) {
      // the climbing wall
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(x0, y0, 380, H);
      ctx.fillRect(900, y0, W - 900, H);
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      const off = ((S.dist % 90) + 90) % 90;
      for (let yy = y0 - off; yy < y0 + H; yy += 90) {
        ctx.fillRect(430, yy, 6, 40);
        ctx.fillRect(820, yy + 45, 6, 40);
      }
      // rope from the top to the climber
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(RIDER_X, 0); ctx.lineTo(RIDER_X, BASE_Y - S.y - 62); ctx.stroke();
    } else if (KIND === 'water') {
      // water surface
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      for (let x = x0; x < x0 + W; x += 90) {
        const wy = 596 + Math.sin((x + S.dist) * 0.02) * 5;
        ctx.beginPath(); ctx.ellipse(x + 45, wy, 45, 7, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(2,20,40,.35)'; ctx.fillRect(x0, 606, W, y0 + H - 606);
    } else if (KIND === 'sky') {
      // soft clouds far below
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 4; i++) {
        const span = W + 320;
        const cx = x0 - 160 + (((i * 317 + 80 - S.dist * 0.08) % span) + span) % span;
        ctx.beginPath();
        ctx.arc(cx, 668, 34, 0, Math.PI * 2);
        ctx.arc(cx + 32, 674, 24, 0, Math.PI * 2);
        ctx.arc(cx - 32, 676, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // land: ground strip + the earth below it
      ctx.fillStyle = GROUND_C; ctx.fillRect(x0, 560, W, 40);
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x0, 596, W, 4);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x0, 600, W, y0 + H - 600);
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      const off = ((S.dist % 90) + 90) % 90;
      for (let x = x0 - off; x < x0 + W; x += 90) ctx.fillRect(x, 560, 3, 40);
    }

    // gaps are pits in the ground (land only)
    for (const g of S.obstacles) {
      if (g.kind !== 'gap') continue;
      ctx.fillStyle = '#0f172a';
      rrect(ctx, g.x, 588, g.w, 52, 8); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(g.x + 6, 582, 18, 6);
      ctx.fillRect(g.x + g.w - 24, 582, 18, 6);
    }
    // coins, stars and holds (bobbing)
    for (const c of S.coinList) {
      if (c.taken) continue;
      const bob = Math.sin(S.t * 3 + c.ph) * 4;
      ctx.font = c.kind === 'hold' ? '40px serif' : '44px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (c.kind === 'star') ctx.fillText('⭐', c.x, c.y + bob);
      else if (c.kind === 'hold') ctx.fillText('🪨', c.x, c.y + bob);
      else ctx.fillText(COLLECT, c.x, c.y + bob);
    }
    // falling rocks (vertical only)
    for (const rk of S.rocks) {
      ctx.save();
      ctx.translate(rk.x, rk.y); ctx.rotate(rk.rot);
      ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🪨', 0, 0);
      ctx.restore();
    }
    // low and tall obstacles
    for (const ob of S.obstacles) {
      if (ob.kind === 'gap') continue;
      ctx.font = ob.kind === 'tall' ? '72px serif' : '52px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const ey = ob.kind === 'tall' ? BASE_Y - 36 : BASE_Y - 26;
      ctx.fillText(ob.kind === 'tall' ? OB_TALL : OB_LOW, ob.x + ob.w / 2, ey);
    }

    // rider shadow (land / water), then the rider
    if (KIND === 'land') {
      const shA = clamp(0.32 - S.y / 700, 0.08, 0.32);
      const shW = 34 - Math.min(14, S.y / 25);
      ctx.fillStyle = `rgba(15,23,42,${shA})`;
      ctx.beginPath(); ctx.ellipse(RIDER_X, BASE_Y + 10, shW, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else if (KIND === 'water') {
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      ctx.beginPath(); ctx.ellipse(RIDER_X, BASE_Y + 6, 40 - Math.min(16, S.y / 20), 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    let alpha = 1;
    if (S.inv > 0 && S.phase === 'play') alpha = (Math.floor(S.inv * 12) % 2 === 0) ? 0.35 : 1;
    const tilt = S.phase === 'crash' ? -1.15 : clamp(-S.vy * 0.00035, -0.28, 0.24);
    const bobY = (KIND === 'water' || KIND === 'sky') && S.grounded ? Math.sin(S.t * 4) * 4 : 0;
    drawRider(ctx, RIDER_X, BASE_Y - S.y + bobY, tilt, alpha);

    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 30, 40, 330, 168, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 52, 74);
    ctx.fillText(`Coins: ${S.coins}   Stars: ${S.stars}`, 52, 104);
    ctx.fillStyle = '#f87171';
    ctx.fillText(`Lives: ${'♥'.repeat(S.lives)}${'♡'.repeat(Math.max(0, 3 - S.lives))}`, 52, 134);
    ctx.fillStyle = '#fff';
    ctx.fillText(`${VERTICAL ? 'Height' : 'Distance'}: ${Math.floor(S.dist / 50)}m`, 52, 164);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(S.timeLeft))}s`, 52, 194);
    const tk = clamp(S.timeLeft / D.time, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 30, 214, 330, 10, 5); ctx.fill();
    ctx.fillStyle = tk > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 30, 214, 330 * tk, 10, 5); ctx.fill();
    // big action button (tapping anywhere jumps; this is the friendly target)
    ctx.fillStyle = '#16a34a'; rrect(ctx, 990, 560, 240, 110, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 990, 560, 240, 55, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(VERB, 1110, 617);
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
    if (S.phase === 'intro') drawBanner(ctx, 'ROLLER COASTER!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
    if (S.phase === 'crash') drawBanner(ctx, 'WIPEOUT!', 640, 300, S.t, { size: 96, color: '#fca5a5', glow: '#dc2626' });
  }

  if (typeof window !== 'undefined') window.__rollercoaster = { S, jump };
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
  ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < SCENERY.length; i++) {
    ctx.globalAlpha = 0.8;
    ctx.fillText(SCENERY[i], 180 + i * 260, 130 + (i % 2) * 90);
  }
  ctx.globalAlpha = 1;
  if (KIND === 'land') {
    ctx.fillStyle = GROUND_C; ctx.fillRect(0, 560, 1280, 40);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 600, 1280, 120);
  }
  // an obstacle and a collectible on the track
  ctx.font = '72px serif';
  ctx.fillText(OB_TALL, 940, 540);
  ctx.font = '44px serif';
  ctx.fillText(COLLECT, 420, 500);
  // the rider
  const bob = Math.abs(Math.sin(t * 3)) * 8;
  ctx.font = '150px serif';
  ctx.fillText(RIDER, 640, 460 - bob);
  ctx.restore();
}

export default {
  id: 'rollercoaster',
  title: 'Roller Coaster',
  tagline: 'Ride a roller coaster',
  desc: 'Ride a roller coaster',
  music: 'menu',
  labels: { a: 'JUMP!', b: 'JUMP!' },
  options: [],
  howto: `<ul><li><b>JUMP!</b>: tap anywhere, or press <kbd>Space</kbd>. Hold longer to jump higher!</li><li><b>Collect</b>: 🪙 coins are worth 10 points, <b>stars</b> 25. Moving forward also scores points.</li><li><b>Watch out</b>: barriers and loops and gaps in the ground — 3 crashes ends the run. The clock runs for 45 seconds. Reach the target score to win!</li></ul>`,
  create,
  drawThumb,
};
