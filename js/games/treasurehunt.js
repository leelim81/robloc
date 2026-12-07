// MECHANIC: DETECT — Treasure Hunt: sweep the detector, follow the beeps, dig up treasure.
//   treasurehunt Treasure Hunt 🗺️ 🗺️ 🪨 #831843 #9d174d 10
// Rebuilt 2026-12-07 (w5-dig): was DIG template; now a real metal-detector hunt.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 4, digs: 10 },
  pro: { target: 5, digs: 10 },
  legend: { target: 6, digs: 10 },
  boost: { target: 3, digs: 9 },
  tough: { target: 7, digs: 10 },
};
// Win = find D.target treasures in D.digs digs. The detector beeps faster
// and glows hotter the closer you are to the hidden treasure.
const FIELD = { x: 40, y: 150, w: 960, h: 500 };
const DATA = {"ground": "#65a30d", "decor": ["🌳", "🌻", "🪨", "🧭", "🌳", "🌻", "🪨", "🧭", "🌼", "🌳"], "treasures": [{"e": "🗝️", "name": "Chest Key"}, {"e": "💰", "name": "Gold"}, {"e": "👑", "name": "Crown"}, {"e": "🏆", "name": "Trophy"}], "rocks": [{"e": "🪨", "name": "Rock"}, {"e": "🥫", "name": "Can"}, {"e": "🧦", "name": "Sock"}]};
const DECOR_SPOTS = [
  { x: 140, y: 230 }, { x: 320, y: 190 }, { x: 520, y: 250 }, { x: 720, y: 200 },
  { x: 900, y: 240 }, { x: 200, y: 420 }, { x: 420, y: 480 }, { x: 620, y: 420 },
  { x: 830, y: 480 }, { x: 930, y: 580 },
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const FIND_PTS = Math.round(25 * PWR);
  const SPEED = 300 * (options.power === 'speed' ? 1.5 : 1);
  const S = {
    phase: 'intro', t: 0, det: { x: 520, y: 400 }, moveTo: null,
    tx: 0, ty: 0, found: 0, digs: 0, misses: 0, points: 0, hits: 0, bestPoints: 0,
    beepT: 0, rockMark: null, rockT: 0, msg: null, msgT: 0, msgColor: '#fff', reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function hideTreasure() {
    S.tx = FIELD.x + 70 + Math.random() * (FIELD.w - 140);
    S.ty = FIELD.y + 70 + Math.random() * (FIELD.h - 140);
  }
  hideTreasure();
  function heat() {
    const d = Math.hypot(S.det.x - S.tx, S.det.y - S.ty);
    return clamp(1 - d / 620, 0, 1);
  }
  function heatColor(h) { return h > 0.66 ? '#ef4444' : h > 0.33 ? '#f59e0b' : '#38bdf8'; }
  function heatWord(h) { return h > 0.8 ? 'BOILING!' : h > 0.66 ? 'RED HOT!' : h > 0.45 ? 'WARM' : h > 0.2 ? 'COLD' : 'FREEZING'; }
  function doDig() {
    if (S.phase !== 'play') return;
    if (S.digs >= D.digs) return;
    S.digs++;
    const d = Math.hypot(S.det.x - S.tx, S.det.y - S.ty);
    if (d <= 75) {
      const tr = DATA.treasures[Math.floor(Math.random() * DATA.treasures.length)];
      S.found++; S.hits++; S.points += FIND_PTS;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`${tr.e} ${tr.name}! +${FIND_PTS}`, '#facc15');
      audio.play('badge'); fx.confetti(S.det.x, S.det.y, 40);
      S.misses = 0; S.rockMark = null;
      if (S.found >= D.target) { endGame(); return; }
      hideTreasure();
    } else {
      S.misses++;
      const rk = DATA.rocks[Math.floor(Math.random() * DATA.rocks.length)];
      S.rockMark = { x: S.det.x, y: S.det.y, e: rk.e, name: rk.name }; S.rockT = 0;
      say(`${rk.e} Just a ${rk.name}...`, '#cbd5e1');
      audio.play('tick');
      if (S.digs >= D.digs) endGame();
    }
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.found >= D.target;
    say(win ? 'Treasure Hunt CHAMP!' : 'OUT OF DIGS!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.found >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.found} FOUND · GOAL ${D.target}`,
      stats: [`Found: <b>${S.found}</b>`, `Points: <b>${S.points}</b>`, `Digs used: <b>${S.digs} / ${D.digs}</b>`],
      match: { game: 'treasurehunt', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt; S.rockT += dt;
    if (S.labelKey !== 'treasurehunt') { S.labelKey = 'treasurehunt'; input.setLabels('DIG', 'DIG'); }
    input.setTapMode(false);
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    // Move the detector: joystick / arrow keys, or glide to a tapped spot.
    const mx = input.mx, my = input.my;
    if (Math.abs(mx) > 0.12 || Math.abs(my) > 0.12) {
      S.moveTo = null;
      S.det.x = clamp(S.det.x + mx * SPEED * dt, FIELD.x + 20, FIELD.x + FIELD.w - 20);
      S.det.y = clamp(S.det.y + my * SPEED * dt, FIELD.y + 20, FIELD.y + FIELD.h - 20);
    } else if (S.moveTo) {
      const dx = S.moveTo.x - S.det.x, dy = S.moveTo.y - S.det.y;
      const d = Math.hypot(dx, dy);
      if (d < 8) S.moveTo = null;
      else { S.det.x += dx / d * SPEED * dt; S.det.y += dy / d * SPEED * dt; }
    }
    // Beep faster the hotter the signal gets.
    const h = heat();
    S.beepT += dt;
    const interval = 0.85 - h * 0.7;
    if (S.beepT >= interval) { S.beepT = 0; if (h > 0.05) audio.play('tick'); }
    if (input.a.pressed || input.b.pressed) doDig();
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#831843'); bg.addColorStop(1, '#9d174d');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🗺️ Treasure Hunt 🗺️', 640, 44);
    // field
    ctx.fillStyle = DATA.ground; rrect(ctx, FIELD.x, FIELD.y, FIELD.w, FIELD.h, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
    rrect(ctx, FIELD.x, FIELD.y, FIELD.w, FIELD.h, 18); ctx.stroke();
    // field decor
    ctx.globalAlpha = 0.55; ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    DECOR_SPOTS.forEach((p, i) => ctx.fillText(DATA.decor[i % DATA.decor.length], p.x, p.y));
    ctx.globalAlpha = 1;
    // hint ring after 3 misses
    const h = heat();
    if (S.phase === 'play' && S.misses >= 3) {
      const pulse = 80 + Math.sin(S.t * 5) * 10;
      ctx.strokeStyle = 'rgba(250,204,21,.85)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.arc(S.tx, S.ty, pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '900 18px Nunito'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center';
      ctx.fillText('HINT! Dig here!', S.tx, S.ty - pulse - 14);
    }
    // rock mark from a bad dig
    if (S.rockMark && S.rockT < 1.4) {
      ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.rockMark.e, S.rockMark.x, S.rockMark.y - 10);
      ctx.font = '900 16px Nunito'; ctx.fillStyle = '#fff';
      ctx.fillText(S.rockMark.name, S.rockMark.x, S.rockMark.y + 34);
    }
    // detector: glowing ring + dish
    const hc = heatColor(h);
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(S.det.x, S.det.y + 26, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = hc; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(S.det.x, S.det.y, 34 + Math.sin(S.t * 6) * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(S.det.x, S.det.y, 30, 0, Math.PI * 2); ctx.fill();
    ctx.font = '34px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('📡', S.det.x, S.det.y + 1);
    // tap the field to move the detector there
    if (S.phase === 'play') hit(FIELD.x, FIELD.y, FIELD.w, FIELD.h, (t) => { S.moveTo = { x: t.x, y: t.y }; });
    // right panel: stats + signal meter + DIG button
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 1020, 150, 220, 500, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Found: ${S.found} / ${D.target}`, 1040, 186);
    ctx.fillText(`Digs: ${S.digs} / ${D.digs}`, 1040, 216);
    ctx.fillText(`Points: ${S.points}`, 1040, 246);
    ctx.fillStyle = '#fde68a'; ctx.font = '900 17px Nunito';
    ctx.fillText('SIGNAL', 1040, 290);
    // signal meter (vertical)
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 1040, 306, 180, 150, 10); ctx.fill();
    const mh = 150 * h;
    ctx.fillStyle = hc; rrect(ctx, 1040, 306 + 150 - mh, 180, mh, 10); ctx.fill();
    ctx.fillStyle = hc; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center';
    ctx.fillText(heatWord(h), 1130, 486);
    // DIG button
    const ready = S.phase === 'play';
    ctx.fillStyle = ready ? '#16a34a' : '#475569'; rrect(ctx, 1040, 510, 180, 110, 20); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, 1040, 510, 180, 52, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "38px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DIG!', 1130, 566);
    hit(1040, 510, 180, 110, () => doDig());
    fx.draw(ctx);
    if (S.phase === 'play' && S.digs === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito'; const text = 'Sweep the field — beeps get faster when you are close!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 520 - w / 2, 108, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 520, 125);
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 520, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.found} found`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'FIND IT!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__treasurehunt'] = {
    S, D,
    treasure: () => ({ x: S.tx, y: S.ty }),
    goTo: (x, y) => { S.det.x = x; S.det.y = y; S.moveTo = null; },
    dig: () => doDig(),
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
  bg.addColorStop(0, '#831843'); bg.addColorStop(1, '#9d174d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🗺️', 640, 330);
  ctx.font = '90px serif';
  ctx.fillText('📡', 950, 180);
  ctx.fillText('💎', 300, 520);
  ctx.restore();
}

export default {
  id: 'treasurehunt',
  title: 'Treasure Hunt',
  tagline: 'Find the hidden treasure',
  desc: 'Find the hidden treasure',
  music: 'menu',
  labels: { a: 'DIG', b: 'DIG' },
  options: [],
  howto: `<ul><li><b>Move your detector</b> with the joystick or arrow keys (or tap the field) — it beeps faster when you are close to treasure.</li><li>The light turns <b>red</b> when you are really hot!</li><li><b>Tap DIG</b> (or press A) to dig. Treasure is +25, a rock is 0.</li><li>After 3 bad digs, a hint ring shows where the treasure hides!</li></ul>`,
  create,
  drawThumb,
};
