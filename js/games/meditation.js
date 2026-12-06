// TEMPLATE: RHYTHM — notes fall down 4 lanes towards a glowing hit line.
// Tap the matching lane exactly on the beat. Score by timing:
// PERFECT = 15 points, GOOD = 8, MISS = 0. One song per match.
// Parameterized by:
//   meditation Meditation 🧘‍♀️ 🧘‍♀️ #4a044e #701a75
//   250 300 350 150 400 Meditate
// Based on js/games/skateboard.js (proven framework) + the rhythm design.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250, beat: 0.78, travel: 2.3, perfect: 0.10, good: 0.22, notes: 48, extra: 0 },
  pro: { target: 300, beat: 0.68, travel: 2.0, perfect: 0.09, good: 0.20, notes: 48, extra: 0.08 },
  legend: { target: 350, beat: 0.60, travel: 1.8, perfect: 0.08, good: 0.17, notes: 48, extra: 0.15 },
  boost: { target: 200, beat: 0.82, travel: 2.5, perfect: 0.13, good: 0.28, notes: 48, extra: 0 },
  tough: { target: 400, beat: 0.52, travel: 1.55, perfect: 0.06, good: 0.13, notes: 48, extra: 0.25 },
};
const LANES = 4;
const LANE_X0 = 140, LANE_W = 250, LANE_TOP = 100, LANE_BOT = 700;
const HIT_Y = 560;
const LANE_CX = [265, 515, 765, 1015];
const LANE_COLORS = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6'];
const LANE_KEYS = ['1', '2', '3', '4'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = the notes fall slower and the timing window is wider;
  // Power = every hit scores more points.
  const SLOW = options.power === 'speed' ? 1.35 : 1;
  const PWR = options.power === 'power' ? 1.35 : 1;
  const TRAVEL = D.travel * SLOW;
  const SPEED = (HIT_Y + 60) / TRAVEL;
  const PERFECT_W = D.perfect * (options.power === 'speed' ? 1.25 : 1);
  const GOOD_W = D.good * (options.power === 'speed' ? 1.25 : 1);
  const PERFECT_PTS = Math.round(15 * PWR);
  const GOOD_PTS = Math.round(8 * PWR);
  const S = {
    phase: 'intro', t: 0, songT: 0, song: [], resolved: 0,
    points: 0, hits: 0, perfects: 0, goods: 0, misses: 0,
    combo: 0, bestCombo: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false,
    laneFlash: [0, 0, 0, 0], endT: 0, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  // Build the song: one note per beat, sometimes a second note on another
  // lane (harder difficulties). Every note knows when it must cross the line.
  for (let i = 0; i < D.notes; i++) {
    const lane = (Math.random() * LANES) | 0;
    S.song.push({ lane, hitTime: TRAVEL + i * D.beat, state: 'fall' });
    if (D.extra > 0 && Math.random() < D.extra) {
      let lane2 = (Math.random() * LANES) | 0;
      if (lane2 === lane) lane2 = (lane + 1) % LANES;
      S.song.push({ lane: lane2, hitTime: TRAVEL + i * D.beat, state: 'fall' });
    }
  }
  const lastHit = S.song[S.song.length - 1].hitTime;

  function noteY(n) { return HIT_Y - (n.hitTime - S.songT) * SPEED; }

  function judge(lane) {
    if (S.phase !== 'play') return false;
    // The closest unjudged note in this lane to the hit line.
    let best = null, bestDt = 1e9;
    for (const n of S.song) {
      if (n.state !== 'fall' || n.lane !== lane) continue;
      const dt = Math.abs(S.songT - n.hitTime);
      if (dt < bestDt) { bestDt = dt; best = n; }
    }
    if (!best || bestDt > GOOD_W) {
      // Tapped with nothing to hit: a tiny whiff, no penalty.
      S.laneFlash[lane] = 0.12;
      return false;
    }
    best.state = 'hit';
    S.resolved++;
    S.hits++;
    S.combo++;
    if (S.combo > S.bestCombo) S.bestCombo = S.combo;
    S.laneFlash[lane] = 0.22;
    if (bestDt <= PERFECT_W) {
      S.points += PERFECT_PTS; S.perfects++;
      say(S.combo >= 5 ? `PERFECT! x${S.combo} COMBO!` : 'PERFECT!', '#facc15');
      audio.play('badge');
      fx.confetti(LANE_CX[lane], HIT_Y, 24);
      fx.text(`+${PERFECT_PTS}`, LANE_CX[lane], HIT_Y - 70, { color: '#facc15', size: 34 });
    } else {
      S.points += GOOD_PTS; S.goods++;
      say('GOOD!', '#a3e635');
      audio.play('point');
      fx.text(`+${GOOD_PTS}`, LANE_CX[lane], HIT_Y - 70, { color: '#a3e635', size: 30 });
    }
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    return true;
  }
  // A / SPACE hits whichever note is nearest the line, in any lane.
  function autoHit() {
    let best = null, bestDt = 1e9;
    for (const n of S.song) {
      if (n.state !== 'fall') continue;
      const dt = Math.abs(S.songT - n.hitTime);
      if (dt < bestDt) { bestDt = dt; best = n; }
    }
    if (best) judge(best.lane);
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    say(win ? 'Meditation CHAMP!' : 'SONG OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Perfect: <b>${S.perfects}</b>`, `Good: <b>${S.goods}</b>`, `Missed: <b>${S.misses}</b>`, `Best combo: <b>${S.bestCombo}</b>`],
      match: { game: 'meditation', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    for (let i = 0; i < LANES; i++) if (S.laneFlash[i] > 0) S.laneFlash[i] -= dt;
    input.setTapMode(true);
    if (S.labelKey !== 'meditation') { S.labelKey = 'meditation'; input.setLabels('TAP!', 'TAP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; S.songT = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.songT += dt;
    if (input.a.pressed || input.b.pressed) autoHit();
    // Notes that sailed past the line unjudged are misses.
    for (const n of S.song) {
      if (n.state === 'fall' && S.songT > n.hitTime + GOOD_W) {
        n.state = 'miss'; S.resolved++; S.misses++;
        S.combo = 0;
        say('MISS!', '#fca5a5'); audio.play('aww');
      }
    }
    // The song is over once every note has been judged.
    if (S.resolved >= S.song.length) {
      S.endT += dt;
      if (S.endT > 0.9) endGame();
    } else if (S.songT > lastHit + GOOD_W + 3) {
      endGame(); // safety net: never hang without ending
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#4a044e'); bg.addColorStop(1, '#701a75');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧘‍♀️ Meditation 🧘‍♀️ 🧘‍♀️', 640, 52);
    // HUD: score left, goal + progress right
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Combo: x${S.combo}   Notes: ${S.song.length - S.resolved}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Perfect ${S.perfects} · Good ${S.goods} · Miss ${S.misses}`, 974, 40);
    const prog = clamp(S.songT / (lastHit + 1), 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
    // lanes
    for (let i = 0; i < LANES; i++) {
      const lx = LANE_X0 + i * LANE_W;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)';
      ctx.fillRect(lx, LANE_TOP, LANE_W, LANE_BOT - LANE_TOP);
      if (S.laneFlash[i] > 0) {
        ctx.fillStyle = `rgba(255,255,255,${clamp(S.laneFlash[i] * 2.5, 0, 0.55)})`;
        ctx.fillRect(lx, LANE_TOP, LANE_W, LANE_BOT - LANE_TOP);
      }
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.fillRect(lx + LANE_W - 2, LANE_TOP, 2, LANE_BOT - LANE_TOP);
      // tap the whole lane column
      if (S.phase === 'play') hit(lx, LANE_TOP, LANE_W, LANE_BOT - LANE_TOP, () => judge(i));
    }
    // hit line (pulses when a note is close)
    let near = false;
    for (const n of S.song) if (n.state === 'fall' && Math.abs(S.songT - n.hitTime) < GOOD_W) { near = true; break; }
    const pulse = near ? 0.75 + Math.sin(S.t * 14) * 0.25 : 0.55;
    ctx.fillStyle = `rgba(250,204,21,${pulse})`;
    ctx.fillRect(LANE_X0, HIT_Y - 6, LANES * LANE_W, 12);
    ctx.fillStyle = '#fff';
    ctx.fillRect(LANE_X0, HIT_Y - 2, LANES * LANE_W, 4);
    // falling notes
    for (const n of S.song) {
      if (n.state !== 'fall') continue;
      const y = noteY(n);
      if (y < -60 || y > LANE_BOT + 60) continue;
      const cx = LANE_CX[n.lane];
      const inWindow = Math.abs(S.songT - n.hitTime) <= GOOD_W;
      ctx.fillStyle = inWindow ? '#fef9c3' : '#ffffff';
      ctx.beginPath(); ctx.arc(cx, y, 36, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = LANE_COLORS[n.lane]; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, y, 36, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🧘‍♀️', cx, y + 2);
    }
    // big lane buttons at the bottom
    for (let i = 0; i < LANES; i++) {
      const lx = LANE_X0 + i * LANE_W;
      ctx.fillStyle = LANE_COLORS[i]; rrect(ctx, lx + 14, 606, LANE_W - 28, 92, 20); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, lx + 14, 606, LANE_W - 28, 44, 20); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = "44px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🧘‍♀️', lx + LANE_W / 2, 640);
      ctx.font = '900 18px Nunito';
      ctx.fillText(LANE_KEYS[i], lx + LANE_W / 2, 680);
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.resolved === 0 && S.songT < 4) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the lane when the 🧘‍♀️ hits the yellow line!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.combo >= 5 && S.phase === 'play') {
      ctx.fillStyle = '#fde68a'; ctx.font = "44px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`COMBO x${S.combo}!`, 640, 140);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.perfects} perfect`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Meditation!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__meditation'] = { S, judge, autoHit, laneCenters: LANE_CX, hitY: HIT_Y, perfectW: PERFECT_W, goodW: GOOD_W };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#4a044e'); bg.addColorStop(1, '#701a75');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // four lanes with falling notes
  for (let i = 0; i < 4; i++) {
    const lx = 140 + i * 250;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)';
    ctx.fillRect(lx, 100, 250, 600);
    const y = 140 + ((t * 160 + i * 170) % 380);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(lx + 125, y, 36, 0, Math.PI * 2); ctx.fill();
    ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧘‍♀️', lx + 125, y + 2);
  }
  ctx.fillStyle = 'rgba(250,204,21,.85)';
  ctx.fillRect(140, 554, 1000, 12);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🧘‍♀️', 640, 330);
  ctx.restore();
}

export default {
  id: 'meditation',
  title: 'Meditation',
  tagline: 'Meditate',
  desc: 'Meditate',
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li><b>Notes fall</b> down 4 lanes towards the glowing yellow hit line — each note is a 🧘‍♀️.</li><li><b>Tap the lane</b> (anywhere in its column, or the big coloured button at the bottom) exactly when the note crosses the line.</li><li><b>Perfect</b> (right on the beat) scores 15 points, <b>Good</b> scores 8, a <b>Miss</b> scores 0. Chain hits to build your combo!</li><li><b>Press A / Space</b> to hit whichever note is nearest the line, in any lane.</li><li>One song, 48 beats. Reach the goal score before the song ends to win!</li></ul>`,
  create,
  drawThumb,
};
