// MECHANIC: CATCH — Waterfall: move the bucket and catch what falls from the waterfall.
//   waterfall Waterfall 💧 💎 🪨 #3b0764 #6b21a8 10
// Rebuilt 2026-12-07 (w5-dig): was DIG template; now a real catching game.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 4, digs: 10 },
  pro: { target: 5, digs: 10 },
  legend: { target: 6, digs: 10 },
  boost: { target: 3, digs: 9 },
  tough: { target: 7, digs: 10 },
};
// Win = score D.target x 10 points over 36 falling things. A good catch is
// +10 points, so D.target counts net good catches. Bad catches cost 10.
const TOTAL = 36;
const DATA = {"good": [{"e": "💧", "name": "Water Drop"}, {"e": "🐟", "name": "Fish"}, {"e": "⭐", "name": "Star"}], "bad": [{"e": "🪨", "name": "Rock"}, {"e": "🥾", "name": "Boot"}], "catcher": "🪣"};
const CATCH_Y = 620;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const GOOD_PTS = Math.round(10 * PWR);
  const GOAL = D.target * 10;
  const fallMul = (options.power === 'speed' ? 0.7 : 1) * (options.tough ? 1.25 : options.boost ? 0.85 : 1);
  const S = {
    phase: 'intro', t: 0, catcherX: 640, targetX: null, items: [],
    spawnT: 0, spawned: 0, caught: 0, bad: 0, missed: 0,
    points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function spawn() {
    const good = Math.random() < 0.75;
    const pool = good ? DATA.good : DATA.bad;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    S.items.push({
      x: 80 + Math.random() * 1120, y: -40,
      vy: (230 + S.t * 1.5) * fallMul,
      e: pick.e, name: pick.name, kind: good ? 'good' : 'bad',
      spin: Math.random() * Math.PI * 2,
    });
    S.spawned++;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'Waterfall CHAMP!' : 'WATERFALL OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Caught: <b>${S.caught}</b>`, `Bad catches: <b>${S.bad}</b>`, `Missed: <b>${S.missed}</b>`],
      match: { game: 'waterfall', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    if (S.labelKey !== 'waterfall') { S.labelKey = 'waterfall'; input.setLabels('CATCH!', 'CATCH!'); }
    input.setTapMode(false);
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    // Move the catcher: joystick / arrow keys, or glide to a tapped spot.
    const mx = input.mx;
    if (Math.abs(mx) > 0.12) {
      S.targetX = null;
      S.catcherX = clamp(S.catcherX + mx * 520 * dt, 80, 1200);
    } else if (S.targetX !== null) {
      const dx = S.targetX - S.catcherX;
      if (Math.abs(dx) < 6) S.targetX = null;
      else S.catcherX += Math.sign(dx) * 520 * dt;
      S.catcherX = clamp(S.catcherX, 80, 1200);
    }
    // Spawn the falling things.
    S.spawnT += dt;
    if (S.spawned < TOTAL && S.spawnT >= 1.35) { S.spawnT = 0; spawn(); }
    // Fall + resolve at the catch line.
    for (let i = S.items.length - 1; i >= 0; i--) {
      const it = S.items[i];
      it.y += it.vy * dt;
      it.spin += dt * 2;
      if (it.y >= CATCH_Y) {
        S.items.splice(i, 1);
        if (Math.abs(it.x - S.catcherX) <= 85) {
          if (it.kind === 'good') {
            S.caught++; S.hits++; S.points += GOOD_PTS;
            if (S.points > S.bestPoints) S.bestPoints = S.points;
            say(`${it.e} Caught! +${GOOD_PTS}`, '#facc15');
            audio.play('point'); fx.confetti(S.catcherX, CATCH_Y - 30, 18);
          } else {
            S.bad++; S.points = Math.max(0, S.points - 10);
            say(`Ouch! ${it.name} -10`, '#fca5a5');
            audio.play('aww');
          }
        } else if (it.kind === 'good') {
          S.missed++;
        }
      }
    }
    if (S.spawned >= TOTAL && S.items.length === 0) endGame();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#6b21a8');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // waterfall streams
    ctx.fillStyle = 'rgba(186,230,253,.35)';
    for (let i = 0; i < 5; i++) {
      const wx = 180 + i * 230;
      ctx.fillRect(wx, y0, 90, 560);
    }
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 5; i++) {
      const wx = 200 + i * 230 + Math.sin(S.t * 2 + i) * 8;
      ctx.fillRect(wx, y0, 18, 560);
    }
    // rocks at the bottom
    ctx.font = '70px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🪨', 120, 690); ctx.fillText('🪨', 1160, 690);
    ctx.fillText('🌿', 240, 700); ctx.fillText('🌿', 1040, 700);
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💧 Waterfall 💧', 640, 44);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 330, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Caught: ${S.caught}   Left: ${TOTAL - S.spawned + S.items.length}`, 42, 66);
    // falling things
    for (const it of S.items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(Math.sin(it.spin) * 0.2);
      ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.e, 0, 0);
      ctx.restore();
    }
    // catch line
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
    ctx.beginPath(); ctx.moveTo(60, CATCH_Y + 46); ctx.lineTo(1220, CATCH_Y + 46); ctx.stroke();
    ctx.setLineDash([]);
    // catcher bucket
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.beginPath(); ctx.ellipse(S.catcherX, CATCH_Y + 44, 70, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = '84px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(DATA.catcher, S.catcherX, CATCH_Y + 10);
    // tap the bottom to move the bucket there
    if (S.phase === 'play') hit(0, 560, 1280, 160, (t) => { S.targetX = clamp(t.x, 80, 1200); });
    fx.draw(ctx);
    if (S.phase === 'play' && S.spawned < 3 && S.t < 5) {
      ctx.font = '800 17px Nunito'; const text = 'Move your bucket with the joystick or tap below — catch the good stuff!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 92, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 109);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'CATCH IT!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__waterfall'] = {
    S, D, goal: GOAL,
    items: () => S.items,
    moveTo: (x) => { S.catcherX = clamp(x, 80, 1200); S.targetX = null; },
    catcherX: () => S.catcherX,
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
  bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#6b21a8');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(186,230,253,.4)';
  ctx.fillRect(440, 0, 120, 500); ctx.fillRect(720, 0, 120, 500);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🪣', 640, 560);
  ctx.font = '100px serif';
  ctx.fillText('💧', 500, 300);
  ctx.fillText('🐟', 780, 220);
  ctx.restore();
}

export default {
  id: 'waterfall',
  title: 'Waterfall',
  tagline: 'Find the waterfall',
  desc: 'Find the waterfall',
  music: 'menu',
  labels: { a: 'CATCH!', b: 'CATCH!' },
  options: [],
  howto: `<ul><li>Move your bucket with the <b>joystick</b> (or tap below) to catch what falls.</li><li>Catch water drops, fish and stars (+10).</li><li>Do <b>NOT</b> catch rocks or boots — they cost 10 points!</li><li>Catch enough before the waterfall stops!</li></ul>`,
  create,
  drawThumb,
};
