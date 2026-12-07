// REBUILT 2026-12-07 (w2-craft): CARE — plays like the real thing!
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'hairdresser';
const TITLE = 'Hairdresser';
const EMOJI = '💇';
const C1 = '#1a2e05';
const C2 = '#3f6212';
const SUBJECT = '🧑';
const TOOLS = ['💧', '🪮', '✂️', '💨', '🎀'];
const SPOT_TOOLS = ['💧', '🪮', '✂️', '💨', '🎀', '🪮'];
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
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null, won: false, selTool: null, spots: [], rounds: 0,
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
      match: { game: 'hairdresser', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }

  const SPOT_AT = [[640, 150], [830, 250], [830, 420], [640, 520], [450, 420], [450, 250]];
  function newRound() {
    const tools = shuffle(SPOT_TOOLS.slice());
    S.spots = tools.map((tool, i) => ({ x: SPOT_AT[i][0], y: SPOT_AT[i][1], tool, done: false }));
    S.selTool = null;
  }
  function fixSpot(i) {
    const sp = S.spots[i];
    if (!sp || sp.done) return false;
    if (!S.selTool) { say('Pick a tool first!', '#fde68a'); return false; }
    if (S.selTool === sp.tool) {
      sp.done = true;
      addPts(pts(15), sp.x, sp.y - 30);
      say('All clean! +15', '#a3e635');
      audio.play('point');
      fx.confetti(sp.x, sp.y, 10);
      if (S.spots.every((q) => q.done)) {
        addPts(pts(25), 640, 300);
        S.rounds++;
        say('SPOTLESS! +25', '#fde68a');
        fx.confetti(640, 320, 40);
        audio.play('badge');
        newRound();
      }
      return true;
    }
    S.timeLeft = Math.max(0, S.timeLeft - 2);
    say('Wrong tool! -2s', '#fca5a5');
    audio.play('aww');
    return false;
  }
  function fixNext() {
    const i = S.spots.findIndex((sp) => !sp.done);
    if (i < 0) return false;
    S.selTool = S.spots[i].tool;
    return fixSpot(i);
  }
  newRound();

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'hairdresser') { S.labelKey = 'hairdresser'; input.setLabels('FIX!', 'FIX!'); }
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
    ctx.fillText(`Rounds done: ${S.rounds}`, 974, 40);
    ctx.fillText(S.selTool ? `Tool: ${S.selTool}` : 'Pick a tool!', 974, 66);


    // the subject in the middle
    ctx.font = '200px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(SUBJECT, 640, 330);
    // messy spots around it
    for (let i = 0; i < S.spots.length; i++) {
      const sp = S.spots[i];
      if (sp.done) {
        ctx.font = '40px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('✨', sp.x, sp.y);
        continue;
      }
      const pulse = 1 + Math.sin(S.t * 6 + i) * 0.12;
      ctx.fillStyle = 'rgba(120,53,15,.92)';
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 34 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 34 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💢', sp.x, sp.y + 1);
      if (S.phase === 'play') hit(sp.x - 40, sp.y - 40, 80, 80, () => fixSpot(i));
    }
    // tool tray at the bottom
    ctx.fillStyle = 'rgba(15,23,42,.55)'; rrect(ctx, 30, 545, 1220, 140, 18); ctx.fill();
    const tw = 200;
    const tx0 = 640 - (TOOLS.length * (tw + 10)) / 2 + 5;
    for (let i = 0; i < TOOLS.length; i++) {
      const x = tx0 + i * (tw + 10), y = 565;
      const sel = S.selTool === TOOLS[i];
      ctx.fillStyle = sel ? '#fde68a' : '#fff';
      rrect(ctx, x, y, tw, 105, 16); ctx.fill();
      if (sel) { ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; rrect(ctx, x, y, tw, 105, 16); ctx.stroke(); }
      ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(TOOLS[i], x + tw / 2, y + 55);
      if (S.phase === 'play') hit(x, y, tw, 105, () => { S.selTool = sel ? null : TOOLS[i]; audio.play('tick'); });
    }
    ctx.font = '800 20px Nunito'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center';
    ctx.fillText('Tap a tool, then tap a messy spot that needs it!', 640, 530);

    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${EMOJI} ${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__hairdresser'] = { S, D, fixNext, fixSpot };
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
  ctx.font = '200px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(SUBJECT, 640, 330);
  ctx.fillStyle = 'rgba(120,53,15,.92)';
  ctx.beginPath(); ctx.arc(830, 250, 34, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(450, 420, 34, 0, Math.PI * 2); ctx.fill();
  ctx.font = '30px sans-serif'; ctx.fillText('💢', 830, 251); ctx.fillText('💢', 450, 421);
  ctx.fillStyle = '#fde68a'; rrect(ctx, 440, 565, 200, 105, 16); ctx.fill();
  ctx.font = '56px sans-serif'; ctx.fillText(TOOLS[0], 540, 620);
  ctx.font = "64px 'Lilita One'"; ctx.fillStyle = '#fff';
  ctx.fillText(`${EMOJI} ${TITLE}`, 640, 90);
  ctx.restore();

}

export default {
  id: GAME_ID,
  title: TITLE,
  tagline: 'Cut hair and make cool styles',
  desc: 'Cut hair and make cool styles',
  music: 'menu',
  labels: { a: 'FIX!', b: 'FIX!' },
  options: [],
  howto: `<ul><li><b>Messy spots</b> (💢) appear around the picture — each one needs a different tool.</li><li><b>Tap a tool</b> in the tray at the bottom, then <b>tap the spot</b> it fixes. Right tool clears it (+15), wrong tool costs 2 seconds.</li><li>Clear every spot for +25, then a new round of mess appears.</li><li>Reach the goal score before time runs out to win!</li></ul>`,
  create,
  drawThumb,
};
