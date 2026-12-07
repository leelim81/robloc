// TEMPLATE: TEND — sit by the campfire.
// Parameterized by:
//   campfire Campfire 🏕️ #500724 #831843 Sit by the campfire
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'campfire';
const TITLE = 'Campfire';
const EMOJI = '🏕️';
const C1 = '#500724';
const C2 = '#831843';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ACTIONS = [{"n": "Add Wood", "i": "🪵"}, {"n": "Blow", "i": "💨"}, {"n": "Roast", "i": "🍡"}];
const ITEM_X = [280, 520, 760, 1000];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, action: -1, items: [], tended: 0
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    const v = Math.max(0, Math.round(n * PWR));
    S.points += v;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${v}`, x, y, { color: '#4ade80', size: 30 });
    return v;
  };
  function newItems() {
    S.items = ITEM_X.map(x => ({ x, y: 400, need: (Math.random() * 3) | 0, count: 0, ready: false, wait: 0 }));
    S.action = -1;
  }
  function tapAction(i) {
    if (S.phase !== 'play') return false;
    S.action = (S.action === i) ? -1 : i;
    audio.play('tick');
    return true;
  }
  function tapItem(k) {
    if (S.phase !== 'play' || S.action < 0) return false;
    const it = S.items[k];
    if (!it) return false;
    if (it.need === S.action) {
      S.hits++;
      if (it.ready) {
        addPts(25, it.x, it.y - 90); say('Marshmallows roasted! +25', '#fde68a');
        audio.play('badge'); fx.confetti(it.x, it.y - 40, 20);
        it.ready = false; it.count = 0; it.need = (Math.random() * 3) | 0; it.wait = 0;
      } else {
        it.count++; addPts(15, it.x, it.y - 90); audio.play('point');
        if (it.count >= 3) { it.ready = true; say('It is ready! Tap it again!', '#fde68a'); }
        else { it.need = (Math.random() * 3) | 0; say('Nice!', '#a3e635'); }
        it.wait = 0;
      }
      return true;
    }
    S.points = Math.max(0, S.points - 5);
    say('Wrong care! -5', '#fca5a5'); audio.play('aww');
    return false;
  }
  function act(a, k) { tapAction(a); return tapItem(k); }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Tended: <b>${S.hits}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; newItems(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    for (const it of S.items) {
      if (it.ready) continue;
      it.wait += dt;
      if (it.wait > 12) { it.wait = 0; it.need = (it.need + 1 + ((Math.random() * 2) | 0)) % 3; }
    }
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
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Tended: ${S.hits}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    ctx.fillStyle = '#78350f'; ctx.fillRect(0, 520, 1280, 200);
    ctx.fillStyle = '#fde68a'; ctx.font = '70px serif'; ctx.textAlign = 'center'; ctx.fillText('🌙', 1150, 170);
    ctx.fillStyle = '#fff'; ctx.font = '30px serif'; ctx.fillText('⭐', 200, 150); ctx.fillText('⭐', 640, 120);
    for (let k = 0; k < S.items.length; k++) {
      const it = S.items[k];
            const flame = 50 + it.count * 26 + (it.ready ? 30 : 0);
      ctx.font = `${flame}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🔥', it.x, it.y - 10);
      ctx.fillStyle = '#92400e'; rrect(ctx, it.x - 70, it.y + 34, 140, 22, 8); ctx.fill();
      ctx.fillStyle = '#78350f'; ctx.font = '30px serif'; ctx.fillText('🪵', it.x - 30, it.y + 46); ctx.fillText('🪵', it.x + 30, it.y + 46);
      // need bubble
      ctx.fillStyle = it.ready ? '#fde68a' : 'rgba(255,255,255,.95)';
      ctx.beginPath(); ctx.arc(it.x, it.y - 118, 34, 0, Math.PI * 2); ctx.fill();
      ctx.font = '36px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.ready ? '✨' : ACTIONS[it.need].i, it.x, it.y - 116);
      if (it.ready) {
        ctx.fillStyle = '#fff'; ctx.font = '900 17px Nunito';
        ctx.fillText('READY!', it.x, it.y - 62);
      } else if (it.count > 0) {
        ctx.fillStyle = '#fff'; ctx.font = '900 17px Nunito';
        ctx.fillText('♥'.repeat(it.count), it.x, it.y - 62);
      }
      if (S.phase === 'play') hit(it.x - 90, it.y - 160, 180, 220, () => tapItem(k));
    }
    // action buttons
    const AW = 220, AH = 104, AY = 566;
    const ax0 = 640 - (ACTIONS.length * (AW + 16)) / 2 + 8;
    for (let i = 0; i < ACTIONS.length; i++) {
      const x = ax0 + i * (AW + 16);
      ctx.fillStyle = S.action === i ? '#fde68a' : 'rgba(255,255,255,.95)';
      rrect(ctx, x, AY, AW, AH, 14); ctx.fill();
      if (S.action === i) { ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5; rrect(ctx, x, AY, AW, AH, 14); ctx.stroke(); }
      ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ACTIONS[i].i, x + AW / 2, AY + 38);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 17px Nunito';
      ctx.fillText(ACTIONS[i].n, x + AW / 2, AY + 84);
      if (S.phase === 'play') hit(x, AY, AW, AH, () => tapAction(i));
    }
    if (S.phase === 'play' && S.action < 0) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap an action below, then tap the one that needs it!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 96, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 111);
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__campfire'] = { S, D, tapAction, tapItem, act, newItems };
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
  for (let i = 0; i < 4; i++) {
    ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🔥', 280 + i * 240, 420);
  }
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Sit by the campfire",
  desc: "Sit by the campfire",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Each one shows what it needs — look at the bubble above it!</li><li><b>Tap an action</b> at the bottom, then <b>tap the one</b> that needs it. Right care scores <b>+15</b>.</li><li>Tend one 3 times and it is ready — tend it once more to harvest <b>+25</b>!</li><li>Wrong care costs 5 points. Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
