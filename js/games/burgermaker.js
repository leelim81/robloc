// REBUILD (2026-12-07): SERVE — run the shop for real: customers walk in with an order bubble — tap the matching dish on the counter to serve it before they get grumpy!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'burgermaker';
const TITLE = 'Burger Maker';
const EMOJI = '🍔';
const C1 = '#1e1b4b';
const C2 = '#312e81';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const DISHES = [['🍔', 'Burger'], ['🍟', 'Fries'], ['🥤', 'Soda'], ['🍗', 'Chicken'], ['🍦', 'Shake'], ['🥗', 'Salad']];
const FACES = ['🧑', '👩', '👨', '🧒', '👵', '👴'];
const SERVE_PTS = 20, FAST_BONUS = 5, WRONG_PTS = 5;

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = customers wait 50% longer; Power = 50% more points.
  // Match runs on the clock (D.time); win = points >= D.target.
  const TIME = D.time;
  const PATIENCE = 8 * (options.power === 'speed' ? 1.5 : 1);
  const SPAWN_EVERY = options.power === 'speed' ? 3.2 : 2.6;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    customers: [], spawnT: 0, spawned: 0, served: 0, lost: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = n => { S.points = Math.max(0, S.points + n); S.hits++; if (S.points > S.bestPoints) S.bestPoints = S.points; };

  function spawnCustomer() {
    S.spawned++;
    S.customers.push({
      face: FACES[(Math.random() * FACES.length) | 0],
      want: (Math.random() * DISHES.length) | 0,
      wait: 0, patience: PATIENCE,
    });
    audio.play('tick');
  }
  function serveDish(i) {
    if (S.phase !== 'play') return;
    const ci = S.customers.findIndex(c => c.want === i);
    if (ci < 0) {
      addPts(-WRONG_PTS);
      say(`Nobody ordered ${DISHES[i][1]}! -${WRONG_PTS}`, '#fca5a5'); audio.play('aww');
      return;
    }
    const c = S.customers[ci];
    S.customers.splice(ci, 1);
    S.served++;
    const fast = c.wait < 3;
    addPts(pts(SERVE_PTS + (fast ? FAST_BONUS : 0)));
    say(fast ? `FAST SERVE! +${pts(SERVE_PTS + FAST_BONUS)}` : `Served! +${pts(SERVE_PTS)}`, '#a3e635');
    audio.play('badge'); fx.confetti(640, 300, 24);
  }
  function dishIndexFor(name) { return DISHES.findIndex(d => d[1] === name || d[0] === name); }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'SHOP CHAMP!' : 'SHOP CLOSED', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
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
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; spawnCustomer(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }
    S.spawnT += dt;
    if (S.customers.length < 3 && S.spawnT >= SPAWN_EVERY) { S.spawnT = 0; spawnCustomer(); }
    for (let i = S.customers.length - 1; i >= 0; i--) {
      const c = S.customers[i];
      c.wait += dt;
      if (c.wait >= c.patience) {
        S.customers.splice(i, 1); S.lost++;
        say('A customer walked away!', '#fca5a5'); audio.play('aww');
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
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Served: ${S.served}   Left: ${S.lost}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    const prog = clamp(S.points / D.target, 0, 1);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 974, 40);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    // shop floor + customers
    ctx.fillStyle = 'rgba(255,255,255,.08)'; rrect(ctx, 120, 110, 1040, 260, 24); ctx.fill();
    S.customers.forEach((c, i) => {
      const cx = 340 + i * 300, cy = 250;
      // order bubble
      ctx.fillStyle = '#fff'; rrect(ctx, cx - 70, cy - 130, 140, 92, 18); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 14, cy - 40); ctx.lineTo(cx + 14, cy - 40); ctx.lineTo(cx, cy - 18); ctx.closePath(); ctx.fill();
      ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(DISHES[c.want][0], cx, cy - 84);
      // patience bar
      const pw = 120, left = clamp(1 - c.wait / c.patience, 0, 1);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, cx - pw / 2, cy - 152, pw, 12, 6); ctx.fill();
      ctx.fillStyle = left > 0.5 ? '#4ade80' : left > 0.25 ? '#facc15' : '#ef4444';
      rrect(ctx, cx - pw / 2, cy - 152, pw * left, 12, 6); ctx.fill();
      // the customer
      const bob = Math.sin(S.t * 3 + i * 2) * 4;
      ctx.font = '120px serif';
      ctx.fillText(c.face, cx, cy + 40 + bob);
    });
    if (S.customers.length === 0 && S.phase === 'play') {
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '900 26px Nunito'; ctx.textAlign = 'center';
      ctx.fillText('A customer is coming...', 640, 250);
    }
    // counter with dishes
    ctx.fillStyle = '#7c2d12'; rrect(ctx, 100, 400, 1080, 120, 20); ctx.fill();
    ctx.fillStyle = '#92400e'; rrect(ctx, 100, 400, 1080, 26, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "900 22px Nunito"; ctx.textAlign = 'center';
    ctx.fillText('TAP THE DISH THE CUSTOMER WANTS!', 640, 445);
    DISHES.forEach(([e, name], i) => {
      const x = 190 + i * 180, y = 560;
      const wanted = S.customers.some(c => c.want === i);
      ctx.fillStyle = wanted ? '#facc15' : 'rgba(255,255,255,.15)';
      rrect(ctx, x - 78, y - 55, 156, 110, 18); ctx.fill();
      ctx.font = '52px serif'; ctx.fillText(e, x, y - 2);
      ctx.fillStyle = wanted ? '#7c2d12' : '#fff'; ctx.font = '900 16px Nunito';
      ctx.fillText(name, x, y + 40);
      if (S.phase === 'play') hit(x - 78, y - 55, 156, 110, () => serveDish(i));
    });
    fx.draw(ctx);
    if (S.phase === 'play' && S.served === 0 && S.customers.length > 0) {
      ctx.font = '800 17px Nunito';
      const text = `They want ${DISHES[S.customers[0].want][0]} ${DISHES[S.customers[0].want][1]} — tap it on the counter!`;
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 100, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 115);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.served} served · ${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, DISHES, serveDish, dishIndexFor };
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
  ctx.fillText('🍔', 420 + Math.sin(t * 2) * 10, 330);
  ctx.fillText('🧑', 640, 330);
  ctx.fillText('🍟', 860 - Math.sin(t * 2) * 10, 330);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 620);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Make burgers and serve them',
  desc: 'Make burgers and serve them',
  music: 'menu',
  labels: { a: 'SERVE!', b: 'SERVE!' },
  options: [],
  howto: `<ul><li>Customers walk in with an <b>order bubble</b> — look at the emoji they want!</li><li><b>Tap the matching dish</b> on the counter to serve it (+20). Serve fast (under 3 seconds) for a <b>+5 bonus</b>!</li><li>Wrong dish costs <b>5 points</b>. A customer who waits too long <b>walks away</b> — watch the patience bar!</li><li>Serve customers to score points — reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
