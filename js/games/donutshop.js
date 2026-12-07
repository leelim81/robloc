// REBUILD (2026-12-07): SERVE-RUSH — the dishes ride a conveyor belt past your customer — tap the dish they want WHILE it is in front of them!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'donutshop';
const TITLE = 'Donut Shop';
const EMOJI = '🍩';
const C1 = '#422006';
const C2 = '#713f12';
const DIFF = {
  rookie: { target: 6, items: 10 },
  pro: { target: 7, items: 10 },
  legend: { target: 8, items: 10 },
  boost: { target: 5, items: 9 },
  tough: { target: 9, items: 10 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const DISHES = [['🍩', 'Glazed'], ['🍩', 'Chocolate'], ['🍩', 'Strawberry'], ['🍩', 'Sprinkles'], ['🍩', 'Jelly'], ['🍩', 'Cinnamon']];
const TINTS = ['#f59e0b', '#78350f', '#f472b6', '#f43f5e', '#a855f7', '#b45309'];
const FACES = ['🧑', '👩', '👨', '🧒', '👵', '👴'];
const ZONE_X0 = 830, ZONE_X1 = 1120;
const SERVE_PTS = 20, FAST_BONUS = 5, WRONG_PTS = 5;

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = belt moves slower and customers wait longer; Power = 50% more points.
  const TOTAL = D.items || D.rounds;
  const BELT_SPEED = (options.power === 'speed' ? 95 : 150);
  const PATIENCE = 10 * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, points: 0, hits: 0, bestPoints: 0,
    belt: [], spawnT: 0, spawnN: 0, customer: null, spawned: 0, served: 0, lost: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = n => { S.points = Math.max(0, S.points + n); S.hits++; if (S.points > S.bestPoints) S.bestPoints = S.points; };

  function newCustomer() {
    if (S.spawned >= TOTAL) { S.customer = null; return; }
    S.spawned++;
    S.customer = {
      face: FACES[(Math.random() * FACES.length) | 0],
      want: (Math.random() * DISHES.length) | 0,
      wait: 0, patience: PATIENCE,
    };
    audio.play('tick');
  }
  function spawnDish() {
    // Every 3rd dish is the one the customer wants, so the order always
    // arrives before they walk away.
    S.spawnN++;
    const want = S.customer ? S.customer.want : -1;
    const dish = (want >= 0 && S.spawnN % 3 === 0) ? want : (Math.random() * DISHES.length) | 0;
    S.belt.push({ dish, x: -70 });
  }
  function inZone(d) { return d.x >= ZONE_X0 && d.x <= ZONE_X1; }
  function tapDish(d) {
    if (S.phase !== 'play') return;
    const i = typeof d === 'object' ? S.belt.indexOf(d) : d;
    const dish = S.belt[i];
    if (!dish || !S.customer) return;
    if (!inZone(dish)) { say('Wait until it reaches the customer!', '#fde68a'); audio.play('tick'); return; }
    if (dish.dish === S.customer.want) {
      const fast = S.customer.wait < 3;
      S.belt.splice(i, 1);
      S.served++;
      addPts(pts(SERVE_PTS + (fast ? FAST_BONUS : 0)));
      say(fast ? `FAST SERVE! +${pts(SERVE_PTS + FAST_BONUS)}` : `Served! +${pts(SERVE_PTS)}`, '#a3e635');
      audio.play('badge'); fx.confetti(1000, 300, 24);
      newCustomer();
    } else {
      S.belt.splice(i, 1);
      addPts(-WRONG_PTS);
      say(`They wanted ${DISHES[S.customer.want][1]}! -${WRONG_PTS}`, '#fca5a5'); audio.play('aww');
    }
    checkDone();
  }
  function checkDone() {
    if (S.spawned >= TOTAL && !S.customer) endGame();
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.served >= D.target;
    say(win ? 'SHOP CHAMP!' : 'SHOP CLOSED', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.served >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.served} SERVED · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Served: <b>${S.served}</b>`, `Walked away: <b>${S.lost}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('SERVE!', 'SERVE!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newCustomer(); spawnDish(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.spawnT += dt;
    if (S.spawnT >= 1.15) { S.spawnT = 0; spawnDish(); }
    for (let i = S.belt.length - 1; i >= 0; i--) {
      const d = S.belt[i];
      d.x += BELT_SPEED * dt;
      if (d.x > 1350) S.belt.splice(i, 1);
    }
    if (S.customer) {
      S.customer.wait += dt;
      if (S.customer.wait >= S.customer.patience) {
        S.lost++;
        say('A customer walked away!', '#fca5a5'); audio.play('aww');
        newCustomer(); checkDone();
      }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE} ${EMOJI}`, 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target} served)`, 42, 40);
    ctx.fillText(`Served: ${S.served}   Left: ${S.lost}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    const prog = clamp(S.served / D.target, 0, 1);
    ctx.fillText(`Customers: ${S.spawned}/${TOTAL}`, 974, 40);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    // customer waiting at the right end
    if (S.customer) {
      const c = S.customer, cx = 1010, cy = 250;
      ctx.fillStyle = '#fff'; rrect(ctx, cx - 80, cy - 140, 160, 96, 18); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 14, cy - 46); ctx.lineTo(cx + 14, cy - 46); ctx.lineTo(cx, cy - 22); ctx.closePath(); ctx.fill();
      ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(DISHES[c.want][0], cx, cy - 92);
      const pw = 140, left = clamp(1 - c.wait / c.patience, 0, 1);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, cx - pw / 2, cy - 164, pw, 12, 6); ctx.fill();
      ctx.fillStyle = left > 0.5 ? '#4ade80' : left > 0.25 ? '#facc15' : '#ef4444';
      rrect(ctx, cx - pw / 2, cy - 164, pw * left, 12, 6); ctx.fill();
      const bob = Math.sin(S.t * 3) * 4;
      ctx.font = '130px serif';
      ctx.fillText(c.face, cx, cy + 50 + bob);
      ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito';
      ctx.fillText(`wants ${DISHES[c.want][1]}!`, cx, cy + 150);
    } else if (S.phase === 'play') {
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '900 26px Nunito'; ctx.textAlign = 'center';
      ctx.fillText('Next customer coming...', 1010, 250);
    }
    // conveyor belt
    ctx.fillStyle = '#475569'; rrect(ctx, 60, 400, 1160, 130, 20); ctx.fill();
    ctx.fillStyle = '#64748b';
    for (let x = 60; x < 1220; x += 60) { ctx.fillRect(x + ((S.t * 60) % 60), 455, 30, 6); }
    // serve zone highlight
    const zonePulse = 0.25 + Math.sin(S.t * 4) * 0.1;
    ctx.fillStyle = `rgba(74,222,128,${zonePulse})`;
    rrect(ctx, ZONE_X0, 390, ZONE_X1 - ZONE_X0, 150, 16); ctx.fill();
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    rrect(ctx, ZONE_X0, 390, ZONE_X1 - ZONE_X0, 150, 16); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('SERVE ZONE', (ZONE_X0 + ZONE_X1) / 2, 382);
    // dishes on the belt
    S.belt.forEach((d, i) => {
      const [e, name] = DISHES[d.dish];
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d.x, 465, 52, 0, Math.PI * 2); ctx.fill();
      if (TINTS) { ctx.fillStyle = TINTS[d.dish]; ctx.beginPath(); ctx.arc(d.x, 465, 40, 0, Math.PI * 2); ctx.fill(); }
      ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(e, d.x, 465);
      ctx.fillStyle = '#fff'; ctx.font = '900 16px Nunito';
      ctx.fillText(name, d.x, 535);
      if (S.phase === 'play') hit(d.x - 55, 405, 110, 130, () => tapDish(d));
    });
    fx.draw(ctx);
    if (S.phase === 'play' && S.served === 0 && S.customer) {
      ctx.font = '800 17px Nunito';
      const text = `They want ${DISHES[S.customer.want][0]} ${DISHES[S.customer.want][1]} — tap it in the green SERVE ZONE!`;
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 100, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 115);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.served} served · ${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, DISHES, tapDish, inZone, newCustomer, ZONE_X0, ZONE_X1 };
  audio.setCrowd(0.12);
  return { update, draw };
}

function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, C1); bg.addColorStop(1, C2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🍩', 420 + Math.sin(t * 2) * 10, 330);
  ctx.fillText('➡️', 640, 330);
  ctx.fillText('🍩', 860 - Math.sin(t * 2) * 10, 330);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 620);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Make donuts and sell them',
  desc: 'Make donuts and sell them',
  music: 'menu',
  labels: { a: 'SERVE!', b: 'SERVE!' },
  options: [],
  howto: `<ul><li>Dishes ride the <b>conveyor belt</b> past your customer — look at their order bubble!</li><li><b>Tap the dish they want</b> while it is inside the green <b>SERVE ZONE</b> (+20, +5 if fast).</li><li>Tap too early and nothing happens — wait for the zone! Wrong dish costs <b>5 points</b>.</li><li>A customer who waits too long walks away. Serve enough to reach the goal!</li></ul>`,
  create,
  drawThumb,
};
