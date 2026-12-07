// REBUILT 2026-12-07 (w2-craft): PLACE — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'embroidery';
const TITLE = 'Embroidery';
const EMOJI = '🧵';
const C1 = '#422006';
const C2 = '#713f12';
const BASE = '🌸';
const ITEMS = ['🌸', '⭐', '🌈', '🦋', '🌻', '✨'];
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const TIME = (D.time || 150) * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const pts = (n) => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, sel: -1, spots: [], tray: [], picsDone: 0, picsStarted: 0,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    S.points += n; S.hits++;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${n}`, x, y, { color: '#fde68a', size: 30 });
  };
  const losePts = (n) => { S.points = Math.max(0, S.points - n); };
  function endGame(won) {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = won !== undefined ? won : (S.points >= D.target);
    S.won = win;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = !!S.won;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Hits: <b>${S.hits}</b>`, `Best: <b>${S.bestPoints}</b>`],
      match: { game: 'embroidery', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  const SPOT_POS = [[460, 215], [820, 215], [640, 315], [460, 430], [820, 430], [640, 200]];
  function newBase() {
    const n = D.steps || 5;
    const icons = shuffle(ITEMS.slice(0, Math.max(n, 5))).slice(0, n);
    S.spots = icons.map((icon, i) => ({ icon, x: SPOT_POS[i][0], y: SPOT_POS[i][1], done: false }));
    S.tray = shuffle(icons.map((icon) => ({ icon })));
    S.sel = -1;
    S.picsStarted++;
  }
  function placeItem(ti, si) {
    const it = S.tray[ti];
    const sp = S.spots[si];
    if (!it || !sp || sp.done) return false;
    if (it.icon === sp.icon) {
      sp.done = true;
      addPts(pts(20), sp.x, sp.y - 20);
      audio.play('point');
      S.tray.splice(ti, 1);
      if (S.spots.every((q) => q.done)) {
        addPts(pts(30), 640, 300);
        S.picsDone++;
        say('DONE! +30', '#fde68a');
        fx.confetti(640, 320, 40);
        audio.play('badge');

        newBase();
      } else {
        say('Perfect spot!', '#a3e635');
      }
      return true;
    }
    if (D.time) S.timeLeft = Math.max(0, S.timeLeft - 2);
    say('Wrong spot! Try another', '#fca5a5');
    audio.play('aww');
    return false;
  }
  function placeNext() {
    for (let ti = 0; ti < S.tray.length; ti++) {
      const si = S.spots.findIndex((sp) => !sp.done && sp.icon === S.tray[ti].icon);
      if (si >= 0) { placeItem(ti, si); return true; }
    }
    return false;
  }
  newBase();

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'embroidery') { S.labelKey = 'embroidery'; input.setLabels('PLACE!', 'PLACE!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); return; }

  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE}`, 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);

    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Pictures done: ${S.picsDone}`, 974, 40);
    ctx.fillText('Tap an item, then its spot!', 974, 66);


    // the base (big work area in the middle)
    ctx.fillStyle = 'rgba(255,255,255,.92)'; rrect(ctx, 340, 130, 600, 380, 24); ctx.fill();
    ctx.font = '200px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.18; ctx.fillText(BASE, 640, 320); ctx.globalAlpha = 1;
    for (let si = 0; si < S.spots.length; si++) {
      const sp = S.spots[si];
      ctx.fillStyle = sp.done ? '#dcfce7' : 'rgba(15,23,42,.10)';
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = sp.done ? '#16a34a' : '#94a3b8'; ctx.lineWidth = 4;
      ctx.setLineDash(sp.done ? [] : [8, 7]); ctx.beginPath(); ctx.arc(sp.x, sp.y, 52, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '52px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (sp.done) ctx.fillText(sp.icon, sp.x, sp.y + 2);
      else { ctx.globalAlpha = 0.3; ctx.fillText(sp.icon, sp.x, sp.y + 2); ctx.globalAlpha = 1; }
      if (S.phase === 'play') hit(sp.x - 56, sp.y - 56, 112, 112, () => { if (S.sel >= 0) { placeItem(S.sel, si); S.sel = -1; } });
    }
    // tray of items at the bottom
    ctx.fillStyle = 'rgba(15,23,42,.55)'; rrect(ctx, 30, 545, 1220, 140, 18); ctx.fill();
    const tw = S.tray.length > 0 ? Math.min(190, 1080 / S.tray.length) : 190;
    for (let i = 0; i < S.tray.length; i++) {
      const x = 640 - (S.tray.length * (tw + 10)) / 2 + i * (tw + 10) + 5, y = 565;
      const sel = S.sel === i;
      ctx.fillStyle = sel ? '#fde68a' : '#fff';
      rrect(ctx, x, y, tw, 105, 16); ctx.fill();
      if (sel) { ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; rrect(ctx, x, y, tw, 105, 16); ctx.stroke(); }
      ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.tray[i].icon, x + tw / 2, y + 55);
      if (S.phase === 'play') hit(x, y, tw, 105, () => { S.sel = sel ? -1 : i; audio.play('tick'); });
    }
    if (S.sel >= 0) {
      ctx.font = '800 20px Nunito'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center';
      ctx.fillText('Now tap where it goes!', 640, 530);
    }

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__embroidery'] = { S, D, placeNext };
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
  ctx.fillStyle = 'rgba(255,255,255,.92)'; rrect(ctx, 340, 130, 600, 380, 24); ctx.fill();
  ctx.font = '200px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.18; ctx.fillText(BASE, 640, 320); ctx.globalAlpha = 1;
  ctx.font = '64px sans-serif';
  ctx.fillText(ITEMS[0], 460, 217); ctx.fillText(ITEMS[1], 820, 217); ctx.fillText(ITEMS[2], 640, 317);
  ctx.fillStyle = '#fde68a'; rrect(ctx, 90, 565, 190, 105, 16); ctx.fill();
  ctx.font = '56px sans-serif'; ctx.fillText(ITEMS[3], 185, 620);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Embroider pictures',
  desc: 'Embroider pictures',
  music: 'menu',
  labels: { a: 'PLACE!', b: 'PLACE!' },
  options: [],
  howto: `<ul><li><b>Tap an item</b> in the tray at the bottom — it lifts up.</li><li><b>Tap the spot</b> on the base where it belongs. Right spot sticks (+20), wrong spot costs time.</li><li>Fill every spot to finish one (+30) and start a new one.</li><li>Reach the goal before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
