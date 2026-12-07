// REBUILT 2026-12-07 (w7-drive): TIMING — stop the cable car right on the platform!
// A marker sweeps back and forth; tap STOP (or A) when it is in the green
// zone. PERFECT = dead centre, GOOD = inside the green, MISS = outside.
// Parameterized: cablecar Cable Car 🚠 #1e3a8a #1d4ed8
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
// Sweep speed (marker units per second) and green-zone half-width, per
// difficulty. Boost is slowest with the widest green zone.
const SWEEP = { boost: 0.85, rookie: 1.05, pro: 1.25, legend: 1.45, tough: 1.65 };
const ZONE = { boost: 0.24, rookie: 0.20, pro: 0.17, legend: 0.15, tough: 0.12 };
const BAR = { x: 190, y: 560, w: 900, h: 64 };

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = the marker sweeps slower and the zone is wider;
  // Power = every point scores 1.5x.
  const SLOW = options.power === 'speed' ? 0.7 : 1;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const sweep = (SWEEP[options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie')] || 1.05) * SLOW;
  const zoneW = (ZONE[options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie')] || 0.20) * (options.power === 'speed' ? 1.25 : 1);
  const pts = n => Math.round(n * PWR);
  const S = {
    phase: 'intro', t: 0, round: 0, good: 0, perfects: 0, misses: 0,
    points: 0, bestPoints: 0, marker: 0, dir: 1,
    green: { c: 0.5, w: zoneW }, state: 'sweep', judgeT: 0, judged: null,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  function nextRound() {
    S.round++;
    S.green = { c: 0.2 + Math.random() * 0.6, w: zoneW };
    S.marker = Math.random() < 0.5 ? 0 : 1;
    S.dir = S.marker === 0 ? 1 : -1;
    S.state = 'sweep'; S.judged = null;
  }

  function judge() {
    if (S.phase !== 'play' || S.state !== 'sweep') return;
    S.state = 'judged'; S.judgeT = 0;
    const d = Math.abs(S.marker - S.green.c);
    if (d <= S.green.w * 0.4) {
      S.perfects++; S.good++;
      const p = pts(25); S.points += p;
      S.judged = 'PERFECT';
      say(`PERFECT! +${p}`, '#facc15'); audio.play('badge');
      fx.confetti(640, 300, 40);
      fx.text(`+${p}`, 640, 300, { color: '#facc15', size: 36 });
    } else if (d <= S.green.w) {
      S.good++;
      const p = pts(10); S.points += p;
      S.judged = 'GOOD';
      say(`GOOD! +${p}`, '#a3e635'); audio.play('point');
    } else {
      S.misses++;
      S.judged = 'MISS';
      say(d < S.green.c ? 'TOO EARLY!' : 'TOO LATE!', '#fca5a5'); audio.play('aww');
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
  }

  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.good >= D.target;
    S.bestPoints = S.points;
    say(win ? 'Cable Car CHAMP!' : 'TIME UP', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }

  function report() {
    const win = S.good >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.good} ON TARGET · GOAL ${D.target}`,
      stats: [`On target: <b>${S.good}</b>`, `Perfect: <b>${S.perfects}</b>`, `Missed: <b>${S.misses}</b>`, `Points: <b>${S.points}</b>`, `Rounds: <b>${D.rounds}</b>`],
      match: { game: 'cablecar', difficulty: options.difficulty, won: win, points: S.points, hits: S.good, bestPoints: S.bestPoints },
    });
  }

  // Stop the marker exactly in the green — the debug auto-player.
  function auto() {
    if (S.phase === 'play' && S.state === 'sweep' && Math.abs(S.marker - S.green.c) < S.green.w * 0.3) judge();
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'cablecar') { S.labelKey = 'cablecar'; input.setLabels('STOP!', 'STOP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; nextRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    if (input.a.pressed || input.b.pressed) judge();
    if (S.state === 'sweep') {
      S.marker += S.dir * sweep * dt;
      if (S.marker >= 1) { S.marker = 1; S.dir = -1; }
      if (S.marker <= 0) { S.marker = 0; S.dir = 1; }
    } else {
      S.judgeT += dt;
      if (S.judgeT > 0.9) {
        if (S.round >= D.rounds) endGame();
        else nextRound();
      }
    }
  }

  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const W = view.W, H = view.H;
        const bg = ctx.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, '#38bdf8'); bg.addColorStop(1, '#bae6fd');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, W, H);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(1120, 110, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(220, 240); ctx.lineTo(440, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.moveTo(300, 560); ctx.lineTo(640, 180); ctx.lineTo(980, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(640, 180); ctx.lineTo(580, 280); ctx.lineTo(700, 280); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.moveTo(840, 560); ctx.lineTo(1060, 260); ctx.lineTo(1280, 560); ctx.closePath(); ctx.fill();
    for (const tx of [300, 980]) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 8, BAR.y, 16, 160);
      ctx.fillRect(tx - 40, BAR.y - 6, 80, 12);
    }
    ctx.fillStyle = '#166534'; ctx.fillRect(x0, 640, W, 80);
    // Title.
    ctx.fillStyle = '#fff'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🚠 Cable Car 🚠', 640, 54);
    // HUD.
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target} on target)`, 42, 40);
    ctx.fillText(`Round ${Math.min(S.round, D.rounds)} of ${D.rounds} · Perfect ${S.perfects}`, 42, 66);
    // The sweeping bar.
    const gx = BAR.x + (S.green.c - S.green.w) * BAR.w;
    const gw = S.green.w * 2 * BAR.w;
    ctx.fillStyle = 'rgba(15,23,42,.6)'; rrect(ctx, BAR.x - 10, BAR.y - 14, BAR.w + 20, BAR.h + 28, 20); ctx.fill();
    ctx.fillStyle = '#ef4444'; rrect(ctx, BAR.x, BAR.y, BAR.w, BAR.h, 12); ctx.fill();
    ctx.fillStyle = '#22c55e'; rrect(ctx, gx, BAR.y, gw, BAR.h, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; rrect(ctx, gx, BAR.y, gw, BAR.h / 2, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GREEN = JUST RIGHT', 640, 112);
    // The marker.
    const mx = BAR.x + S.marker * BAR.w;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx, BAR.y - 4); ctx.lineTo(mx, BAR.y - 58); ctx.stroke();
    ctx.font = '58px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🚠', mx, BAR.y - 30);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(mx, BAR.y + BAR.h / 2, 12, 0, Math.PI * 2); ctx.fill();
    // Big STOP button.
    ctx.fillStyle = S.state === 'sweep' ? '#f59e0b' : '#64748b';
    rrect(ctx, 490, 640, 300, 64, 20); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, 490, 640, 300, 30, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "32px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🛑 STOP!', 640, 672);
    if (S.phase === 'play' && S.state === 'sweep') hit(490, 640, 300, 64, () => judge());
    hit(BAR.x, BAR.y - 20, BAR.w, BAR.h + 40, () => judge());
    fx.draw(ctx);
    if (S.state === 'judged' && S.judged) {
      ctx.font = "72px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = S.judged === 'PERFECT' ? '#facc15' : S.judged === 'GOOD' ? '#a3e635' : '#fca5a5';
      ctx.fillText(S.judged + '!', 640, 300);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 220, S.msgT, { size: 52, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 300, S.t, { size: 88, sub: `${S.points} points · ${S.good} on target`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Cable Car!', 640, 300, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__cablecar'] = { S, D, judge, auto, marker: () => S.marker, green: () => S.green, BAR };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#1e3a8a'); bg.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // The bar with a green zone and a sweeping marker.
  ctx.fillStyle = '#ef4444'; rrect(ctx, 190, 460, 900, 64, 12); ctx.fill();
  ctx.fillStyle = '#22c55e'; rrect(ctx, 560, 460, 220, 64, 12); ctx.fill();
  const mx = 190 + (0.5 + 0.45 * Math.sin(t * 1.6)) * 900;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(mx, 492, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(mx, 492, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🚠', 640, 260);
  ctx.restore();
}

export default {
  id: 'cablecar',
  title: 'Cable Car',
  tagline: 'Ride a cable car',
  desc: 'Ride a cable car',
  music: 'menu',
  labels: { a: 'STOP!', b: 'STOP!' },
  options: [],
  howto: `<ul><li>Your <b>cable car</b> slides along the cable — watch it go back and forth!</li><li><b>Tap STOP!</b> (or press A) when the 🚠 is inside the <b>green zone</b> — that's the platform!</li><li><b>PERFECT</b> (dead centre) is 25 points, <b>GOOD</b> is 10 points, a miss is 0.</li><li>Stop on target enough times in 8 rounds to win!</li></ul>`,
  create,
  drawThumb,
};
