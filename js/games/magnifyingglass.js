// TEMPLATE: DIG — tap spots on a grid to find hidden items. Good items
// score, bad ones score 0. N digs per match. Parameterized:
//   magnifyingglass Magnifying Glass 🔍 🐞 🪨 #7c2d12 #9a3412 10
//   4 5 6 3 7 Look close with a magnifying glass <ul><li>Tap a spot to pick it, then tap DIG!</li><li>Find the 🐞 — it scores +20. A 🪨 scores 0.</li><li>10 digs per match. Find enough to reach the goal and win.</li></ul>
// Based on js/games/archaeologist.js (proven).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 4, digs: 10 },
  pro: { target: 5, digs: 10 },
  legend: { target: 6, digs: 10 },
  boost: { target: 3, digs: 10 },
  tough: { target: 7, digs: 10 },
};
const GOOD_ICONS = ['🐞', '🐞', '🐞', '🐞', '🐞', '🐞', '🐞'];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const kinds = ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'bad', 'bad', 'bad', 'empty', 'empty'];
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const spots = kinds.map((kind, i) => {
    const c = i % 4, r = Math.floor(i / 4);
    return {
      x: 140 + c * 190, y: 170 + r * 140, w: 170, h: 120,
      cx: 140 + c * 190 + 85, cy: 170 + r * 140 + 60,
      kind, icon: kind === 'good' ? GOOD_ICONS[i % GOOD_ICONS.length] : kind === 'bad' ? '🪨' : null,
      dug: false,
    };
  });
  const S = { phase: 'intro', t: 0, swayT: 0, dig: 0, found: 0, points: 0, sel: -1, dugSpot: -1, msg: null, msgT: 0, reported: false };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function dig() {
    if (S.phase !== 'aim') return;
    if (S.sel < 0) { say('Tap a spot first!'); return; }
    if (spots[S.sel].dug) { say('Already dug there!'); return; }
    S.phase = 'dig'; S.t = 0; S.dugSpot = S.sel; audio.play('whoosh');
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.found >= D.target;
    say(win ? 'Magnifying Glass CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
  }
  function report() {
    const win = S.found >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.found} FOUND · GOAL ${D.target}`,
      stats: [`Found: <b>${S.found}</b>`, `Points: <b>${S.points}</b>`, `Digs: <b>${D.digs}</b>`],
      match: { game: 'magnifyingglass', difficulty: options.difficulty, won: win, found: S.found, points: S.points },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt; S.swayT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'magnifyingglass') { S.labelKey = 'magnifyingglass'; input.setLabels('DIG', 'DIG'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'aim'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'aim') {
      if (input.a.pressed || input.b.pressed) dig();
    } else if (S.phase === 'dig') {
      if (S.t > 0.6) {
        const p = spots[S.dugSpot];
        p.dug = true;
        if (p.kind === 'good') { S.found++; S.points += 20; say(`${p.icon} FOUND! +20`, '#facc15'); audio.play('badge'); fx.confetti(p.cx, p.cy, 40); }
        else if (p.kind === 'bad') { say('Oh no! 🪨', '#fca5a5'); audio.play('aww'); }
        else { say('Just empty...', '#cbd5e1'); audio.play('tick'); }
        S.phase = 'reset'; S.t = 0;
      }
    } else if (S.phase === 'reset') {
      if (S.t > 1.0) {
        S.dig++;
        S.sel = -1;
        if (S.dig >= D.digs) endGame();
        else { S.phase = 'aim'; S.t = 0; }
      }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#7c2d12'); bg.addColorStop(1, '#9a3412');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🔍 Magnifying Glass 🔍', 640, 70);
    spots.forEach((p, i) => {
      ctx.fillStyle = p.dug ? 'rgba(120,53,15,.55)' : '#d97706';
      rrect(ctx, p.x, p.y, p.w, p.h, 20); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, p.x, p.y, p.w, 26, 20); ctx.fill();
      if (p.dug && p.icon) {
        ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(p.icon, p.cx, p.cy);
      }
      if (S.sel === i && !p.dug && S.phase === 'aim') {
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
        rrect(ctx, p.x - 4, p.y - 4, p.w + 8, p.h + 8, 24); ctx.stroke();
      }
      if (S.phase === 'aim' && !p.dug) hit(p.x, p.y, p.w, p.h, () => { S.sel = i; audio.play('tick'); });
    });
    const ready = S.phase === 'aim';
    ctx.fillStyle = ready ? '#16a34a' : '#475569'; rrect(ctx, 990, 260, 240, 120, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 990, 260, 240, 60, 26); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DIG!', 1110, 322);
    hit(990, 260, 240, 120, () => dig());
    ctx.fillStyle = '#fff'; ctx.font = '800 16px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(S.sel >= 0 ? 'Spot picked — DIG!' : 'Tap a spot!', 1110, 182);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 990, 60, 240, 180, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito';
    ctx.fillText(`Dig ${Math.min(S.dig + 1, D.digs)} of ${D.digs}`, 1012, 92);
    ctx.fillText(`Found: ${S.found}  (goal ${D.target})`, 1012, 122);
    ctx.fillText(`Points: ${S.points}`, 1012, 152);
    fx.draw(ctx);
    if (S.phase === 'aim' && S.dig === 0 && S.t < 5) {
      ctx.font = '800 17px Nunito'; const text = 'Tap a spot, then tap DIG!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 8, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 25);
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 100, sub: `${S.found} found`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'FIND IT!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__magnifyingglass = { S, dig };
  audio.setCrowd(0.12);
  return { update, draw };
}
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#7c2d12'); bg.addColorStop(1, '#9a3412');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🐞', 640, 360);
  ctx.restore();
}
export default {
  id: 'magnifyingglass',
  title: 'Magnifying Glass',
  tagline: 'Look close with a magnifying glass',
  desc: 'Look close with a magnifying glass',
  music: 'menu',
  labels: { a: 'DIG', b: 'DIG' },
  options: [],
  howto: `<ul><li>Tap a spot to pick it, then tap DIG!</li><li>Find the 🐞 — it scores +20. A 🪨 scores 0.</li><li>10 digs per match. Find enough to reach the goal and win.</li></ul>`,
  create,
  drawThumb,
};
