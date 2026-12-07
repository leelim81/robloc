// REBUILD (2026-12-07): PLACE — build the sundae for real: tap a topping in the tray, then tap the matching ghost spot on the sundae. Right topping, right spot!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'icecreammaker';
const TITLE = 'Ice Cream Maker';
const EMOJI = '🍦';
const C1 = '#7c2d12';
const C2 = '#9a3412';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },   // Trevor: easy game, lots of time, few steps
  tough: { target: 400, time: 45, steps: 6 },   // others: hard game, little time, all steps
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const ITEMS = [['🍓', 'Strawberry'], ['🍫', 'Choc chips'], ['🍒', 'Cherry'], ['🍪', 'Cookie'], ['🍌', 'Banana'], ['🍬', 'Sprinkles']];
const SPOT_PTS = 20, BASE_BONUS = 30;

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time, Power = 50% more points, wrong taps never cost time.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const WRONG_COST = options.power === 'power' ? 0 : 2;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    spots: [], selected: -1, placed: 0, bases: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = n => { S.points += n; S.hits++; if (S.points > S.bestPoints) S.bestPoints = S.points; };

  // 6 spots on the base, each wanting one topping (shuffled, one of each).
  function newBase() {
    const order = ITEMS.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
    S.spots = order.map((want, i) => ({ want, done: false, pop: 0 }));
    S.selected = -1;
  }
  function pick(i) {
    if (S.phase !== 'play') return;
    S.selected = i; audio.play('tick');
  }
  function placeSpot(i) {
    if (S.phase !== 'play') return;
    const sp = S.spots[i];
    if (!sp || sp.done) return;
    if (S.selected < 0) { say('Pick a topping first!', '#fde68a'); audio.play('tick'); return; }
    if (sp.want === S.selected) {
      sp.done = true; sp.pop = 0.25; S.placed++;
      addPts(pts(SPOT_PTS)); audio.play('point');
      say(`Yum! ${ITEMS[sp.want][1]} +${pts(SPOT_PTS)}`, '#a3e635');
      fx.confetti(spotXY(i).x, spotXY(i).y, 18);
      S.selected = -1;
      if (S.spots.every(s => s.done)) {
        addPts(pts(BASE_BONUS)); S.bases++;
        say(`DONE! +${pts(BASE_BONUS)} bonus!`, '#fde68a'); audio.play('badge');
        fx.rain(1280, 120); newBase();
      }
    } else {
      S.timeLeft = Math.max(0, S.timeLeft - WRONG_COST);
      say(`That spot wants ${ITEMS[sp.want][1]}! -${WRONG_COST}s`, '#fca5a5'); audio.play('aww');
    }
  }
  function spotXY(i) {
    if ('sundae' === 'pizza') {
      const a = -Math.PI / 2 + i * (Math.PI * 2 / 6);
      return { x: 640 + Math.cos(a) * 120, y: 330 + Math.sin(a) * 105 };
    }
    if ('sundae' === 'sushi') return { x: 400 + i * 96, y: 330 };
    return { x: 480 + (i % 3) * 160, y: 270 + ((i / 3) | 0) * 130 };
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? 'CHAMP!' : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Toppings placed: <b>${S.placed}</b>`, `Finished: <b>${S.bases}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== GAME_ID) { S.labelKey = GAME_ID; input.setLabels('PLACE!', 'PLACE!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    for (const sp of S.spots) if (sp.pop > 0) sp.pop -= dt;
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newBase(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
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
    ctx.fillText(`Placed: ${S.placed}   Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    const prog = clamp(S.points / D.target, 0, 1);
    ctx.fillText('Goal progress', 974, 40);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#facc15'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 340, 24, 600, 16, 8); ctx.fill();
    ctx.fillStyle = S.timeLeft < 10 ? '#ef4444' : '#4ade80';
    rrect(ctx, 340, 24, 600 * clamp(S.timeLeft / TIME, 0, 1), 16, 8); ctx.fill();
    // ---- the base ----
    drawBase(ctx);
    // ---- spots (ghost of the topping they want) ----
    S.spots.forEach((sp, i) => {
      const p = spotXY(i);
      ctx.save(); ctx.globalAlpha = sp.done ? 1 : 0.45;
      ctx.font = `${sp.pop > 0 ? 64 : 52}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ITEMS[sp.want][0], p.x, p.y);
      ctx.restore();
      if (!sp.done) {
        ctx.strokeStyle = S.selected === sp.want ? '#facc15' : 'rgba(255,255,255,.6)';
        ctx.lineWidth = S.selected === sp.want ? 5 : 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(p.x, p.y, 46, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (S.phase === 'play') hit(p.x - 50, p.y - 50, 100, 100, () => placeSpot(i));
    });
    // ---- topping tray ----
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(ctx, 180, 520, 920, 130, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "900 20px Nunito"; ctx.textAlign = 'center';
    ctx.fillText('TAP A TOPPING, THEN TAP ITS SPOT!', 640, 548);
    ITEMS.forEach(([e, name], i) => {
      const x = 220 + i * 150, y = 570;
      const sel = S.selected === i;
      ctx.fillStyle = sel ? '#facc15' : 'rgba(255,255,255,.15)';
      rrect(ctx, x - 62, y - 8, 124, 74, 16); ctx.fill();
      ctx.font = '40px serif'; ctx.fillText(e, x, y + 22);
      ctx.fillStyle = sel ? '#7c2d12' : '#fff'; ctx.font = '900 15px Nunito';
      ctx.fillText(name, x, y + 52);
      if (S.phase === 'play') hit(x - 62, y - 8, 124, 74, () => pick(i));
    });
    fx.draw(ctx);
    if (S.phase === 'play' && S.placed === 0) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap a topping below, then tap the spot showing that topping!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 100, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 115);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.placed} toppings`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  function drawBase(ctx) {
    if ('sundae' === 'pizza') {
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(640, 330, 195, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(640, 330, 175, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(640, 330, 160, 0, Math.PI * 2); ctx.fill();
    } else if ('sundae' === 'sushi') {
      ctx.fillStyle = '#1e293b'; rrect(ctx, 330, 240, 620, 180, 60); ctx.fill();
      ctx.fillStyle = '#f8fafc'; rrect(ctx, 350, 258, 580, 144, 48); ctx.fill();
      ctx.fillStyle = '#f97316'; rrect(ctx, 368, 276, 544, 108, 36); ctx.fill();
    } else {
      // sundae glass with 3 scoops
      ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.arc(560, 250, 80, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(640, 230, 80, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a16207'; ctx.beginPath(); ctx.arc(720, 250, 80, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, 520, 330, 240, 120, 20); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; rrect(ctx, 520, 330, 240, 120, 20); ctx.stroke();
    }
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__' + GAME_ID] = { S, D, ITEMS, pick, placeSpot, spotXY, newBase };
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
  ctx.fillText('🍓', 420 + Math.sin(t * 2) * 10, 330);
  ctx.fillText('🍒', 640, 330);
  ctx.fillText('🍌', 860 - Math.sin(t * 2) * 10, 330);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 620);
  ctx.restore();
}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Make ice cream sundaes',
  desc: 'Make ice cream sundaes',
  music: 'menu',
  labels: { a: 'PLACE!', b: 'PLACE!' },
  options: [],
  howto: `<ul><li>Each <b>ghost spot</b> on the sundae shows the topping it wants — look for the faint emoji!</li><li><b>Tap a topping</b> in the tray at the bottom, then <b>tap its matching spot</b> to place it (+20).</li><li>Wrong topping on a spot costs <b>2 seconds</b>. Finish all 6 spots for a <b>+30 bonus</b>!</li><li>Reach the goal score before time runs out!</li></ul>`,
  create,
  drawThumb,
};
