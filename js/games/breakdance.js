// REBUILD: LANES — Breakdance plays like the real thing.
// Breakdance 🕺 #1a2e05 #3f6212
// Keep id/title/desc/colours/DIFF exactly as before; only the play is new.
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

const LANE_EMOJI = ["🕺", "🤸", "🌀", "🔥"];

const LANES = 4;
const LANE_X0 = 140, LANE_W = 250, LANE_TOP = 100, LANE_BOT = 700;
const HIT_Y = 560;
const LANE_CX = [265, 515, 765, 1015];
const LANE_COLORS = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6'];
const LANE_KEYS = ['1', '2', '3', '4'];
const LDIFF = {
  boost: { beat: 0.82, travel: 2.5, perfect: 0.13, good: 0.28, extra: 0 },
  rookie: { beat: 0.78, travel: 2.3, perfect: 0.10, good: 0.22, extra: 0 },
  pro: { beat: 0.68, travel: 2.0, perfect: 0.09, good: 0.20, extra: 0.08 },
  legend: { beat: 0.60, travel: 1.8, perfect: 0.08, good: 0.17, extra: 0.15 },
  tough: { beat: 0.52, travel: 1.55, perfect: 0.06, good: 0.13, extra: 0.25 },
};
function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const key = options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie');
  const LD = LDIFF[key] || LDIFF.rookie;
  const GOAL = D.target * 25;
  const SLOW = options.power === 'speed' ? 1.35 : 1;
  const PWR = options.power === 'power' ? 1.5 : 1;
  const TRAVEL = LD.travel * SLOW;
  const SPEED = (HIT_Y + 60) / TRAVEL;
  const PERFECT_W = LD.perfect * (options.power === 'speed' ? 1.25 : 1);
  const GOOD_W = LD.good * (options.power === 'speed' ? 1.25 : 1);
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
  const NOTES = D.rounds * 6;
  for (let i = 0; i < NOTES; i++) {
    const lane = (Math.random() * LANES) | 0;
    S.song.push({ lane, hitTime: TRAVEL + i * LD.beat, state: 'fall' });
    if (LD.extra > 0 && Math.random() < LD.extra) {
      let lane2 = (Math.random() * LANES) | 0;
      if (lane2 === lane) lane2 = (lane + 1) % LANES;
      S.song.push({ lane: lane2, hitTime: TRAVEL + i * LD.beat, state: 'fall' });
    }
  }
  const lastHit = S.song[S.song.length - 1].hitTime;
  function noteY(n) { return HIT_Y - (n.hitTime - S.songT) * SPEED; }
  function judge(lane) {
    if (S.phase !== 'play') return false;
    let best = null, bestDt = 1e9;
    for (const n of S.song) {
      if (n.state !== 'fall' || n.lane !== lane) continue;
      const dt = Math.abs(S.songT - n.hitTime);
      if (dt < bestDt) { bestDt = dt; best = n; }
    }
    if (!best || bestDt > GOOD_W) { S.laneFlash[lane] = 0.12; return false; }
    best.state = 'hit';
    S.resolved++; S.hits++; S.combo++;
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
    if (S.points >= GOAL) endGame();
    return true;
  }
  function autoHit() {
    let best = null, bestDt = 1e9;
    for (const n of S.song) {
      if (n.state !== 'fall') continue;
      const dt = Math.abs(S.songT - n.hitTime);
      if (dt < bestDt) { bestDt = dt; best = n; }
    }
    if (best) judge(best.lane);
  }
  function nextNote() {
    let best = null, bestDt = 1e9;
    for (const n of S.song) {
      if (n.state !== 'fall') continue;
      const dt = n.hitTime - S.songT;
      if (dt < bestDt) { bestDt = dt; best = n; }
    }
    return best ? { lane: best.lane, dt: bestDt, note: best } : null;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    say(win ? 'Breakdance CHAMP!' : 'SONG OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Perfect: <b>${S.perfects}</b>`, `Good: <b>${S.goods}</b>`, `Missed: <b>${S.misses}</b>`, `Best combo: <b>${S.bestCombo}</b>`],
      match: { game: 'breakdance', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    for (let i = 0; i < LANES; i++) if (S.laneFlash[i] > 0) S.laneFlash[i] -= dt;
    input.setTapMode(true);
    if (S.labelKey !== 'breakdance') { S.labelKey = 'breakdance'; input.setLabels('TAP!', 'TAP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; S.songT = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.songT += dt;
    if (input.a.pressed || input.b.pressed) autoHit();
    for (const n of S.song) {
      if (n.state === 'fall' && S.songT > n.hitTime + GOOD_W) {
        n.state = 'miss'; S.resolved++; S.misses++;
        S.combo = 0;
        say('MISS!', '#fca5a5'); audio.play('aww');
      }
    }
    if (S.resolved >= S.song.length) {
      S.endT += dt;
      if (S.endT > 0.9) endGame();
    } else if (S.songT > lastHit + GOOD_W + 3) {
      endGame();
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🕺 Breakdance 🕺', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 300, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Combo: x${S.combo}   Notes: ${S.song.length - S.resolved}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 956, 16, 300, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Perfect ${S.perfects} · Good ${S.goods} · Miss ${S.misses}`, 974, 40);
    const prog = clamp(S.songT / (lastHit + 1), 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 974, 58, 264, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 974, 58, 264 * prog, 10, 5); ctx.fill();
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
      if (S.phase === 'play') hit(lx, LANE_TOP, LANE_W, LANE_BOT - LANE_TOP, () => judge(i));
    }
    let near = false;
    for (const n of S.song) if (n.state === 'fall' && Math.abs(S.songT - n.hitTime) < GOOD_W) { near = true; break; }
    const pulse = near ? 0.75 + Math.sin(S.t * 14) * 0.25 : 0.55;
    ctx.fillStyle = `rgba(250,204,21,${pulse})`;
    ctx.fillRect(LANE_X0, HIT_Y - 6, LANES * LANE_W, 12);
    ctx.fillStyle = '#fff';
    ctx.fillRect(LANE_X0, HIT_Y - 2, LANES * LANE_W, 4);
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
      ctx.fillText(LANE_EMOJI[n.lane], cx, y + 2);
    }
    for (let i = 0; i < LANES; i++) {
      const lx = LANE_X0 + i * LANE_W;
      ctx.fillStyle = LANE_COLORS[i]; rrect(ctx, lx + 14, 606, LANE_W - 28, 92, 20); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, lx + 14, 606, LANE_W - 28, 44, 20); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = "44px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(LANE_EMOJI[i], lx + LANE_W / 2, 640);
      ctx.font = '900 18px Nunito';
      ctx.fillText(LANE_KEYS[i], lx + LANE_W / 2, 680);
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.resolved === 0 && S.songT < 4) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the lane when the breakdance move hits the yellow line!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.combo >= 5 && S.phase === 'play') {
      ctx.fillStyle = '#fde68a'; ctx.font = "44px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`COMBO x${S.combo}!`, 640, 140);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#3f6212' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.perfects} perfect`, color: S.msgColor, glow: '#3f6212' });
    if (S.phase === 'intro') drawBanner(ctx, 'Breakdance!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#3f6212' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__breakdance'] = { S, D, GOAL, judge, autoHit, nextNote, laneCenters: LANE_CX, hitY: HIT_Y, perfectW: PERFECT_W, goodW: GOOD_W };
  audio.setCrowd(0.12);
  return { update, draw };
}
// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 4; i++) {
    const lx = 140 + i * 250;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)';
    ctx.fillRect(lx, 100, 250, 600);
    const y = 140 + ((t * 160 + i * 170) % 380);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(lx + 125, y, 36, 0, Math.PI * 2); ctx.fill();
    ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(LANE_EMOJI[i], lx + 125, y + 2);
  }
  ctx.fillStyle = 'rgba(250,204,21,.85)';
  ctx.fillRect(140, 554, 1000, 12);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🕺', 640, 330);
  ctx.restore();
}

export default {
  id: 'breakdance',
  title: 'Breakdance',
  tagline: 'Breakdance',
  desc: 'Breakdance',
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li><b>Breakdance Battle!</b> Notes fall down 4 lanes towards the glowing yellow hit line.</li><li><b>Tap the lane</b> exactly when the note crosses the line. Perfect = 15 points, Good = 8, Miss = 0.</li><li>Chain hits to build your combo! <b>Press A / Space</b> to hit whichever note is nearest the line.</li><li>One song. Reach the goal score before the song ends to win!</li></ul>`,
  create,
  drawThumb,
};
