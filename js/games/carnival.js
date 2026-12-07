// REBUILT 2026-12-07 (w7-drive): AIM — pop the balloons at the carnival — never the bombs!
// Targets pop up around the carnival: tap the good ones fast, never tap
// the bombs. One good target per wave, D.rounds waves.
// Parameterized: carnival Carnival 🎡 #14532d #166534
// Based on js/games/drums.js (proven file shape).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 5, rounds: 8 },
  pro: { target: 6, rounds: 8 },
  legend: { target: 7, rounds: 8 },
  boost: { target: 4, rounds: 7 },
  tough: { target: 7, rounds: 8 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// How long a target stays up, per difficulty. Boost is slowest.
const LIVE = { boost: 1.6, rookie: 1.35, pro: 1.2, legend: 1.05, tough: 0.9 };
const GOOD_EMOJI = '🎈';
const BAD_EMOJI = '💣';

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = targets stay up longer; Power = every point 1.5x.
  const SLOW = options.power === 'speed' ? 1.35 : 1;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const live = (LIVE[options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie')] || 1.35) * SLOW;
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, wave: 0, waveT: 0, between: 0,
    targets: [], hits: 0, points: 0, bestPoints: 0, badHits: 0, quicks: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  function spawnWave() {
    S.wave++;
    S.targets = [];
    const spots = [];
    while (spots.length < 3) {
      const x = 180 + Math.random() * 920, y = 170 + Math.random() * 420;
      if (spots.every(s => Math.hypot(s.x - x, s.y - y) > 170)) spots.push({ x, y });
    }
    // One good target, two bombs. The good one is in a random spot.
    const goodSpot = (Math.random() * 3) | 0;
    for (let i = 0; i < 3; i++) {
      S.targets.push({ x: spots[i].x, y: spots[i].y, good: i === goodSpot, t: 0, gone: false, born: S.t });
    }
    S.waveT = 0;
  }

  function tapTarget(tg) {
    if (S.phase !== 'play' || tg.gone) return;
    tg.gone = true;
    if (tg.good) {
      S.hits++;
      const quick = S.t - tg.born < 0.5;
      if (quick) S.quicks++;
      const p = pts(quick ? 15 : 10);
      S.points += p;
      say(quick ? `QUICK! +${p}` : `POP! +${p}`, '#facc15');
      audio.play('badge'); fx.confetti(tg.x, tg.y, 30);
      fx.text(`+${p}`, tg.x, tg.y - 20, { color: '#facc15', size: 30 });
    } else {
      S.badHits++;
      S.points = Math.max(0, S.points - pts(10));
      say('BOOM! -10', '#fca5a5'); audio.play('aww'); fx.shake(8);
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
  }

  // Pop the live good target — the debug auto-player.
  function auto() {
    const g = S.targets.find(tg => tg.good && !tg.gone);
    if (g) tapTarget(g);
  }

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.hits >= D.target;
    S.bestPoints = S.points;
    say(win ? 'Carnival CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }

  function report() {
    const win = S.hits >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.hits} POPPED · GOAL ${D.target}`,
      stats: [`Popped: <b>${S.hits}</b>`, `Quick pops: <b>${S.quicks}</b>`, `Bombs hit: <b>${S.badHits}</b>`, `Points: <b>${S.points}</b>`, `Waves: <b>${D.rounds}</b>`],
      match: { game: 'carnival', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'carnival') { S.labelKey = 'carnival'; input.setLabels('POP!', 'POP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; spawnWave(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    if (input.a.pressed || input.b.pressed) auto();
    S.waveT += dt;
    for (const tg of S.targets) if (!tg.gone) tg.t += dt;
    // Targets vanish after their time is up.
    for (const tg of S.targets) if (!tg.gone && tg.t >= live) tg.gone = true;
    const allGone = S.targets.length > 0 && S.targets.every(tg => tg.gone);
    if (allGone) {
      S.between += dt;
      if (S.between > 0.6) {
        S.between = 0;
        if (S.wave >= D.rounds) endGame();
        else spawnWave();
      }
    }
  }

  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
    // Carnival night sky + string lights + ferris wheel.
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, '#14532d'); bg.addColorStop(1, '#166534');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 30; i++) {
      const sx = ((i * 173) % 1280), sy = ((i * 97) % 120) + 20;
      ctx.fillRect(sx, sy, 3, 3);
    }
    // Ferris wheel, slowly turning.
    const wx = 1080, wy = 250, wr = 130;
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(wx, wy, 20, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = S.t * 0.25 + i * Math.PI / 4;
      const gx = wx + Math.cos(a) * wr, gy = wy + Math.sin(a) * wr;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(gx, gy); ctx.stroke();
      ctx.fillStyle = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6'][i % 4];
      ctx.beginPath(); ctx.arc(gx, gy, 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#92400e';
    ctx.fillRect(wx - 8, wy + wr - 10, 16, 190);
    // Tents along the bottom.
    for (let i = 0; i < 4; i++) {
      const tx = 120 + i * 150;
      ctx.fillStyle = i % 2 ? '#dc2626' : '#f8fafc';
      ctx.beginPath(); ctx.moveTo(tx - 55, 680); ctx.lineTo(tx, 610); ctx.lineTo(tx + 55, 680); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7c2d12'; ctx.fillRect(tx - 55, 680, 110, 12);
    }
    // Title.
    ctx.fillStyle = '#fff'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎡 Carnival 🎡', 640, 54);
    // HUD.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target} pops)`, 42, 40);
    ctx.fillText(`Wave ${Math.min(S.wave, D.rounds)} of ${D.rounds} · Popped ${S.hits}`, 42, 66);
    // Targets.
    for (const tg of S.targets) {
      if (tg.gone) continue;
      const pop = clamp(tg.t * 6, 0, 1);
      const r = 46 * (0.6 + 0.4 * pop);
      const fade = tg.t > live - 0.3 ? 0.5 + 0.5 * Math.sin(S.t * 20) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = tg.good ? '#fde68a' : '#1f2937';
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = tg.good ? '#f59e0b' : '#ef4444'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tg.good ? GOOD_EMOJI : BAD_EMOJI, tg.x, tg.y + 2);
      ctx.restore();
      hit(tg.x - r, tg.y - r, r * 2, r * 2, () => tapTarget(tg));
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.wave === 1 && S.waveT < 3) {
      ctx.font = '800 18px Nunito';
      const text = `Tap the ${GOOD_EMOJI} fast — never tap the 💣!`;
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 96, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 113);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 300, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 88, sub: `${S.points} points · ${S.hits} popped`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Carnival!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__carnival'] = { S, D, auto, tapTarget, liveTargets: () => S.targets.filter(tg => !tg.gone) };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#14532d'); bg.addColorStop(1, '#166534');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // Ferris wheel.
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(640, 330, 200, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = t * 0.25 + i * Math.PI / 4;
    ctx.fillStyle = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6'][i % 4];
    ctx.beginPath(); ctx.arc(640 + Math.cos(a) * 200, 330 + Math.sin(a) * 200, 22, 0, Math.PI * 2); ctx.fill();
  }
  // Targets.
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.arc(300, 560, 52, 0, Math.PI * 2); ctx.fill();
  ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🎈', 300, 562);
  ctx.fillStyle = '#1f2937';
  ctx.beginPath(); ctx.arc(980, 560, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillText('💣', 980, 562);
  ctx.font = '90px serif';
  ctx.fillText('🎡', 640, 120);
  ctx.restore();
}

export default {
  id: 'carnival',
  title: 'Carnival',
  tagline: 'Ride the ferris wheel at the carnival',
  desc: 'Ride the ferris wheel at the carnival',
  music: 'menu',
  labels: { a: 'POP!', b: 'POP!' },
  options: [],
  howto: `<ul><li><b>Targets pop up</b> around the carnival — tap the 🎈 balloons fast!</li><li><b>Never tap the 💣 bombs</b> — they cost 10 points!</li><li>A <b>quick pop</b> (in half a second) is worth 15 points, a normal pop 10.</li><li>Pop enough balloons in 8 waves to win!</li></ul>`,
  create,
  drawThumb,
};
