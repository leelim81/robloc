// TEMPLATE: HIT-BACK — a Pong-style rally: the ball / strike comes at you,
// move your paddle to hit it back over the net. The computer hits it back;
// every return scores, a miss costs a life. First to the target wins.
// Parameterized by:
//   badminton Badminton 🏸 #3b0764 #6b21a8
//   Hit the shuttlecock over the net
// Paddle control: drag your finger across the court, tap where you want the
// paddle to go, arrow keys / joystick, or hold the ◀ ▶ buttons.
// 3 lives, 90s cap so the game always ends. Boost = slow ball + big paddle
// (Trevor wins ~90%); tough = fast ball + small paddle.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, speed: 340, padW: 150, cpuW: 130, cpuSpeed: 300, cpuMiss: 0.18, time: 90 },
  pro: { target: 300, speed: 400, padW: 140, cpuW: 120, cpuSpeed: 360, cpuMiss: 0.12, time: 90 },
  legend: { target: 350, speed: 460, padW: 130, cpuW: 110, cpuSpeed: 430, cpuMiss: 0.08, time: 90 },
  boost: { target: 200, speed: 300, padW: 175, cpuW: 145, cpuSpeed: 290, cpuMiss: 0.25, time: 90 },
  tough: { target: 400, speed: 520, padW: 110, cpuW: 100, cpuSpeed: 520, cpuMiss: 0.05, time: 90 },
};
const GAME_ID = 'badminton';
const TITLE = 'Badminton';
const ICON = '🏸';
const C1 = '#3b0764';
const C2 = '#6b21a8';
const COMBAT = false;
const PADDLE_KIND = 'racket';
const PADDLE_NAME = 'racket';
const PROJECTILE = 'shuttlecock';
const SURFACE = 'court';
const BALL = {kind:'shuttle', emoji:'', color:'#f8fafc', r:18}; // {kind:'emoji'|'draw'|'shuttle', emoji, color, r}
const PLAYER_Y = 600, CPU_Y = 118, NET_Y = 360, WALL_L = 90, WALL_R = 1190;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- drag tracking (module level, hooked once) ----------
// The framework only reports discrete taps, so we track the pointer
// ourselves for smooth drag-the-paddle play (like skateboard's touch hold).
let dragX = null, dragT = 0, dragDown = false, dragHooked = false;
function hookDrag() {
  if (dragHooked || typeof document === 'undefined') return;
  dragHooked = true;
  const cv = document.getElementById('game-canvas');
  if (!cv) return;
  const toGameX = e => {
    const r = cv.getBoundingClientRect();
    return (e.clientX - r.left) * (1280 / r.width);
  };
  cv.addEventListener('pointerdown', e => { dragDown = true; dragX = toGameX(e); dragT = Date.now(); });
  cv.addEventListener('pointermove', e => { if (dragDown) { dragX = toGameX(e); dragT = Date.now(); } });
  const up = () => { dragDown = false; };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('lostpointercapture', up);
}

// ---------- ball / projectile art (module level, shared with drawThumb) ----------
function drawBallShape(ctx, x, y) {
  if (BALL.kind === 'emoji') {
    ctx.font = (BALL.r * 2 + 10) + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(BALL.emoji, x, y);
  } else if (BALL.kind === 'shuttle') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.6);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(-11, 8); ctx.lineTo(11, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(-5, 8); ctx.moveTo(0, -15); ctx.lineTo(5, 8); ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(0, 11, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = BALL.color;
    ctx.beginPath(); ctx.arc(x, y, BALL.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.arc(x - BALL.r * 0.3, y - BALL.r * 0.3, BALL.r * 0.35, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- paddle art (module level, shared with drawThumb) ----------
// (x, y) is the paddle centre. w is the paddle width.
function drawPaddleShape(ctx, kind, x, y, w, accent) {
  ctx.save(); ctx.translate(x, y);
  if (kind === 'racket') {
    ctx.fillStyle = '#92400e'; rrect(ctx, -6, 6, 12, 36, 5); ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, -14, w / 2, 26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(15,23,42,.4)'; ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w / 6, -36); ctx.lineTo(i * w / 6, 8); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-w / 2 + 5, -14); ctx.lineTo(w / 2 - 5, -14); ctx.stroke();
  } else if (kind === 'bat') {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(0, -8, w / 2, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath(); ctx.ellipse(0, -8, w / 2 - 6, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e'; rrect(ctx, -6, 10, 12, 32, 5); ctx.fill();
  } else if (kind === 'cricketbat') {
    ctx.fillStyle = '#d9a05b'; rrect(ctx, -w / 2, -14, w, 26, 6); ctx.fill();
    ctx.fillStyle = '#b45309'; rrect(ctx, -w / 2, -14, w, 8, 6); ctx.fill();
    ctx.fillStyle = '#78350f'; rrect(ctx, -6, 12, 12, 30, 5); ctx.fill();
  } else if (kind === 'stick') {
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -34); ctx.lineTo(w / 2 - 14, 6); ctx.stroke();
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(w / 2 - 14, 6); ctx.lineTo(w / 2 + 8, 12); ctx.stroke();
  } else if (kind === 'lacrosse') {
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w / 2 + 6, -36); ctx.lineTo(w / 2 - 8, 0); ctx.stroke();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w / 2 - 8, 0); ctx.lineTo(w / 2 + 10, -26); ctx.lineTo(w / 2 - 26, -30); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(w / 2 - 8, 0); ctx.lineTo(w / 2 - 6, -28); ctx.moveTo(w / 2 - 8, 0); ctx.lineTo(w / 2 - 20, -18); ctx.stroke();
  } else if (kind === 'glove') {
    ctx.fillStyle = accent || '#dc2626';
    ctx.beginPath(); ctx.arc(0, -8, w / 2 - 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(-w / 5, -14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w / 5, -14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; rrect(ctx, -w / 4, 14, w / 2, 14, 6); ctx.fill();
  } else if (kind === 'sword') {
    ctx.save(); ctx.rotate(-0.5);
    ctx.fillStyle = '#e2e8f0'; rrect(ctx, -3, -46, 6, 52, 3); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, -14, 4, 28, 7, 3); ctx.fill();
    ctx.fillStyle = '#78350f'; rrect(ctx, -5, 11, 10, 22, 4); ctx.fill();
    ctx.restore();
  } else if (kind === 'fist') {
    ctx.fillStyle = '#f9d7b9';
    ctx.beginPath(); ctx.arc(0, -6, w / 2 - 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c29b';
    for (let i = -1; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * (w / 5), -6 - w / 4, 7, 0, Math.PI * 2); ctx.fill(); }
  } else { // 'hands': two cupped hands (volleyball / handball / water polo)
    ctx.fillStyle = '#f9d7b9';
    ctx.beginPath(); ctx.ellipse(-w / 4, -4, w / 4 - 2, 16, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w / 4, -4, w / 4 - 2, 16, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c29b';
    ctx.beginPath(); ctx.ellipse(-w / 4, -14, w / 4 - 6, 7, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w / 4, -14, w / 4 - 6, 7, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---------- court surface (module level) ----------
function drawSurface(ctx) {
  if (SURFACE === 'pool') {
    const g = ctx.createLinearGradient(0, 90, 0, 690);
    g.addColorStop(0, '#0369a1'); g.addColorStop(1, '#0ea5e9');
    ctx.fillStyle = g; ctx.fillRect(60, 90, 1160, 600);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      for (let x = 60; x <= 1220; x += 20) ctx.lineTo(x, 200 + i * 110 + Math.sin(x / 90 + i) * 6);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4;
    for (let x = 260; x <= 1220; x += 200) { ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x, 680); ctx.stroke(); }
  } else if (SURFACE === 'ice') {
    ctx.fillStyle = '#e0f2fe'; ctx.fillRect(60, 90, 1160, 600);
    ctx.strokeStyle = 'rgba(100,116,139,.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const x = 120 + Math.random() * 1040, y = 120 + Math.random() * 520;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + Math.random() * 60, y + (Math.random() - 0.5) * 30); ctx.stroke();
    }
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(60, 150); ctx.lineTo(1220, 150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, 630); ctx.lineTo(1220, 630); ctx.stroke();
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(60, 210); ctx.lineTo(1220, 210); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, 570); ctx.lineTo(1220, 570); ctx.stroke();
  } else if (SURFACE === 'mat') {
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(60, 90, 1160, 600);
    ctx.fillStyle = '#b45309'; rrect(ctx, 340, 130, 600, 500, 12); ctx.fill();
    ctx.fillStyle = '#d97706'; rrect(ctx, 360, 150, 560, 460, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(640, 380, 130, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(60, 90, 1160, 600);
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4;
    ctx.strokeRect(90, 120, 1100, 520);
    ctx.beginPath(); ctx.moveTo(90, 380); ctx.lineTo(1190, 380); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.moveTo(640, 120); ctx.lineTo(640, 640); ctx.stroke();
  }
  // the net across the middle
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(60, NET_Y - 4, 1160, 8);
  ctx.fillStyle = 'rgba(15,23,42,.35)';
  for (let x = 70; x < 1220; x += 24) ctx.fillRect(x, NET_Y - 4, 2, 8);
  ctx.fillStyle = '#64748b';
  ctx.beginPath(); ctx.arc(60, NET_Y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1220, NET_Y, 9, 0, Math.PI * 2); ctx.fill();
}

// A little player standing behind a paddle. (x, y) is the head centre.
function drawPlayer(ctx, x, y, shirt, flip) {
  ctx.fillStyle = '#f9d7b9';
  ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(x, y - 4, 17, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shirt;
  const dir = flip ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(x - 22, y + (flip ? -52 : 52));
  ctx.lineTo(x - 16, y + 16 * dir);
  ctx.lineTo(x + 16, y + 16 * dir);
  ctx.lineTo(x + 22, y + (flip ? -52 : 52));
  ctx.closePath(); ctx.fill();
}

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = a slower ball, Power = a wider paddle.
  const SPD = (options.power === 'speed' ? 0.7 : 1);
  const PADW = D.padW * (options.power === 'power' ? 1.5 : 1);
  const SPD_BALL = D.speed * SPD;
  const av = env.profile?.avatar || {};
  const SHIRT = av.shirt || '#f59e0b';
  hookDrag();
  const S = {
    phase: 'intro', t: 0, serveT: 0, timeLeft: D.time,
    points: 0, hits: 0, bestPoints: 0, lives: 3, rallies: 0,
    padX: 640, padTarget: 640, cpuX: 640, cpuTarget: 640,
    ball: { x: 640, y: CPU_Y + 40, vx: 0, vy: 0 },
    trail: [], msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hot = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const hit = (x, y, w, h, fn) => hot.push({ x, y, w, h, fn });

  // Where will the ball land on the top line, with wall bounces folded in?
  function predictTopX(x, y, vx, vy) {
    if (vy >= 0) return clamp(x, WALL_L, WALL_R);
    const t = (y - CPU_Y) / -vy;
    let px = x + vx * t;
    const span = WALL_R - WALL_L;
    px = ((px - WALL_L) % (2 * span) + 2 * span) % (2 * span);
    if (px > span) px = 2 * span - px;
    return WALL_L + px;
  }
  function planCpuReturn() {
    const land = predictTopX(S.ball.x, S.ball.y, S.ball.vx, S.ball.vy);
    if (Math.random() < D.cpuMiss) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      S.cpuTarget = clamp(land + dir * rand(200, 320), WALL_L, WALL_R);
    } else {
      S.cpuTarget = land;
    }
  }
  function serve() {
    S.rallies++;
    S.ball.x = S.cpuX; S.ball.y = CPU_Y + 40; S.ball.vx = 0; S.ball.vy = 0;
    S.cpuTarget = 640;
    S.phase = 'serve'; S.t = 0; S.serveT = 0.8;
  }
  function addPoints(n, msg, color) {
    S.points += n;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (msg) say(msg, color);
    if (S.points >= D.target) endGame();
  }
  function playerReturn() {
    const off = clamp((S.ball.x - S.padX) / (PADW / 2), -1, 1);
    const perfect = Math.abs(off) < 0.35;
    S.ball.vy = -SPD_BALL;
    S.ball.vx = clamp(off * 340, -340, 340) + rand(-30, 30);
    S.ball.y = PLAYER_Y - BALL.r - 1;
    S.hits++;
    if (perfect) { addPoints(20, 'PERFECT! +20', '#facc15'); audio.play('badge'); fx.confetti(S.ball.x, S.ball.y, 30); }
    else { addPoints(10, COMBAT ? 'BLOCKED! +10' : 'HIT! +10', '#a3e635'); audio.play('point'); }
    if (S.phase === 'play') planCpuReturn();
  }
  function cpuReturn() {
    S.ball.vy = SPD_BALL;
    S.ball.vx = rand(-260, 260);
    S.ball.y = CPU_Y + BALL.r + 1;
    audio.play('tick');
  }
  function playerMiss() {
    S.lives--;
    audio.play('aww'); fx.shake(8); fx.flashScreen('#f87171', 0.25);
    say('MISS!', '#fca5a5');
    if (S.lives <= 0) endGame();
    else serve();
  }
  function cpuMiss() {
    addPoints(25, 'THEY MISSED! +25', '#facc15');
    audio.play('badge'); fx.confetti(S.ball.x, S.ball.y, 40);
    if (S.phase === 'play') serve();
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? TITLE.toUpperCase() + ' CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Returns: <b>${S.hits}</b>`, `Rallies: <b>${S.rallies}</b>`, `Lives left: <b>${S.lives}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('◀', '▶'); }
    for (const t of input.taps) for (let k = hot.length - 1; k >= 0; k--) {
      const h = hot[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'serve'; S.t = 0; S.serveT = 0.8; S.rallies++; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }

    // --- move the paddle: drag wins, then tap-to-go, then keys / joystick / buttons ---
    if (dragX !== null && Date.now() - dragT < 500) S.padTarget = clamp(dragX, WALL_L + PADW / 2, WALL_R - PADW / 2);
    for (const t of input.taps) S.padTarget = clamp(t.x, WALL_L + PADW / 2, WALL_R - PADW / 2);
    if (input.mx) S.padTarget = clamp(S.padTarget + input.mx * 760 * dt, WALL_L + PADW / 2, WALL_R - PADW / 2);
    if (input.a.down) S.padTarget = clamp(S.padTarget - 760 * dt, WALL_L + PADW / 2, WALL_R - PADW / 2);
    if (input.b.down) S.padTarget = clamp(S.padTarget + 760 * dt, WALL_L + PADW / 2, WALL_R - PADW / 2);
    const step = 1400 * dt;
    S.padX += clamp(S.padTarget - S.padX, -step, step);
    // --- the computer paddle chases its target ---
    const cstep = D.cpuSpeed * dt;
    S.cpuX += clamp(S.cpuTarget - S.cpuX, -cstep, cstep);

    if (S.phase === 'serve') {
      S.ball.x = S.cpuX; S.ball.y = CPU_Y + 40;
      S.serveT -= dt;
      if (S.serveT <= 0) {
        S.ball.vy = SPD_BALL * 0.95; S.ball.vx = rand(-140, 140);
        S.phase = 'play'; S.t = 0;
        audio.play('whoosh');
      }
      return;
    }
    // --- play: the clock runs out -> the match ends ---
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }

    const b = S.ball;
    const prevY = b.y;
    b.x += b.vx * dt; b.y += b.vy * dt;
    // walls
    if (b.x - BALL.r < WALL_L) { b.x = WALL_L + BALL.r; b.vx = Math.abs(b.vx); }
    if (b.x + BALL.r > WALL_R) { b.x = WALL_R - BALL.r; b.vx = -Math.abs(b.vx); }
    // trail
    S.trail.push({ x: b.x, y: b.y });
    if (S.trail.length > 8) S.trail.shift();
    // player line: ball coming down crosses PLAYER_Y
    if (b.vy > 0 && prevY + BALL.r < PLAYER_Y && b.y + BALL.r >= PLAYER_Y) {
      if (Math.abs(b.x - S.padX) <= PADW / 2 + BALL.r) playerReturn();
      else if (b.y - BALL.r > PLAYER_Y + 34) playerMiss();
    } else if (b.vy > 0 && b.y - BALL.r > PLAYER_Y + 34) {
      playerMiss();
    }
    if (S.phase !== 'play') return;
    // computer line: ball going up crosses CPU_Y
    if (b.vy < 0 && prevY - BALL.r > CPU_Y && b.y - BALL.r <= CPU_Y) {
      if (Math.abs(b.x - S.cpuX) <= D.cpuW / 2 + BALL.r) cpuReturn();
      else if (b.y + BALL.r < CPU_Y - 34) cpuMiss();
    } else if (b.vy < 0 && b.y + BALL.r < CPU_Y - 34) {
      cpuMiss();
    }
  }

  function draw(ctx, view) {
    hot = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${ICON} ${TITLE} ${ICON}`, 640, 54);
    drawSurface(ctx);
    // ball trail
    for (let i = 0; i < S.trail.length; i++) {
      const p = S.trail[i];
      ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.2 * (i / S.trail.length)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, BALL.r * (0.4 + 0.5 * (i / S.trail.length)), 0, Math.PI * 2); ctx.fill();
    }
    // computer player + paddle (top)
    drawPlayer(ctx, S.cpuX, 66, '#38bdf8', true);
    drawPaddleShape(ctx, PADDLE_KIND, S.cpuX, CPU_Y, D.cpuW, '#38bdf8');
    // you + your paddle (bottom)
    drawPlayer(ctx, S.padX, 648, SHIRT, false);
    drawPaddleShape(ctx, PADDLE_KIND, S.padX, PLAYER_Y, PADW, SHIRT);
    // the ball / strike
    if (S.phase !== 'intro') drawBallShape(ctx, S.ball.x, S.ball.y);
    // tap anywhere on the court to move your paddle there
    if (S.phase === 'play' || S.phase === 'serve') hit(60, 90, 1160, 600, t => { S.padTarget = clamp(t.x, WALL_L + PADW / 2, WALL_R - PADW / 2); });
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 30, 40, 320, 168, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 52, 74);
    ctx.fillText(`Returns: ${S.hits}`, 52, 104);
    ctx.fillStyle = '#f87171';
    ctx.fillText(`Lives: ${'♥'.repeat(S.lives)}${'♡'.repeat(Math.max(0, 3 - S.lives))}`, 52, 134);
    ctx.fillStyle = '#fff';
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(S.timeLeft))}s`, 52, 164);
    ctx.fillText(`Rally ${S.rallies}`, 52, 194);
    const tk = clamp(S.timeLeft / D.time, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 30, 214, 320, 10, 5); ctx.fill();
    ctx.fillStyle = tk > 0.3 ? '#4ade80' : '#f87171'; rrect(ctx, 30, 214, 320 * tk, 10, 5); ctx.fill();
    fx.draw(ctx);
    if (S.phase === 'play' && S.t < 5 && S.rallies <= 1) {
      ctx.font = '800 17px Nunito';
      const text = COMBAT
        ? `Drag to move your ${PADDLE_NAME} — block the ${PROJECTILE}!`
        : `Drag to move your ${PADDLE_NAME} — hit the ${PROJECTILE} back!`;
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.6 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 72, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, TITLE.toUpperCase() + '!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }

  if (typeof window !== 'undefined') {
    window['__' + GAME_ID] = {
      S,
      setPaddle(x) { S.padTarget = clamp(x, WALL_L + PADW / 2, WALL_R - PADW / 2); S.padX = S.padTarget; },
      serve,
      placeBall(x, y, vx, vy) { S.ball.x = x; S.ball.y = y; S.ball.vx = vx; S.ball.vy = vy; S.phase = 'play'; },
    };
  }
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
  drawSurface(ctx);
  drawPlayer(ctx, 640, 648, '#f59e0b', false);
  drawPaddleShape(ctx, PADDLE_KIND, 640, PLAYER_Y, 180, '#f59e0b');
  const bx = 640 + Math.sin(t * 0.9) * 260, by = 300 + Math.abs(Math.sin(t * 1.7)) * -90;
  drawBallShape(ctx, bx, by);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Hit the shuttlecock over the net',
  desc: 'Hit the shuttlecock over the net',
  music: 'menu',
  labels: { a: '◀', b: '▶' },
  options: [],
  howto: `<ul><li><b>Move your racket</b>: drag your finger across the court, use the arrow keys or joystick, tap where you want it to go, or hold the ◀ ▶ buttons.</li><li><b>Hit it back</b>: when the shuttlecock flies at you, get your racket in its way to send it back over the net. A hit right in the middle is PERFECT (+20)!</li><li><b>Score</b>: every return is +10. If the other side misses, you score +25!</li><li><b>Watch out</b>: if the shuttlecock gets past you, you lose a life. 3 misses ends the match — reach the goal to win!</li></ul>`,
  create,
  drawThumb,
};
