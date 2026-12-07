// REBUILT 2026-12-07 (w4-nature): HIDDEN — plays like the real activity.
//   parkranger Park Ranger 🌲 🦌 #7c2d12 #9a3412 10
//   Look after the forest and animals
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 6, items: 10 },
  pro: { target: 7, items: 10 },
  legend: { target: 8, items: 10 },
  boost: { target: 5, items: 9 },
  tough: { target: 9, items: 10 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));


function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const PTS = Math.round(20 * PWR);
  const POOL = ["\ud83e\udd8c", "\ud83e\udd89", "\ud83c\udf44", "\ud83d\udc3f\ufe0f", "\ud83e\udd8a", "\ud83e\udda1"];
  const DECOYS = ["\ud83c\udf32", "\ud83c\udf33", "\ud83c\udf42", "\ud83c\udf3c", "\ud83e\udeb5", "\ud83d\udc1c"];
  const MAXMISS = 6;
  const S = {
    phase: 'intro', t: 0, found: 0, misses: 0, points: 0, bestPoints: 0,
    checklist: [], decoys: [], msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function placeChecklist() {
    const pool = shuffle(POOL.slice());
    S.checklist = pool.slice(0, 3).map(e => ({
      e, x: 140 + Math.random() * 1000, y: 150 + Math.random() * 480, found: false,
    }));
  }
  function placeDecoys() {
    S.decoys = [];
    for (let i = 0; i < 14; i++) {
      S.decoys.push({ e: DECOYS[i % DECOYS.length], x: 90 + Math.random() * 1100, y: 130 + Math.random() * 520, s: 34 + Math.random() * 40 });
    }
  }
  function tapTarget(c) {
    if (S.phase !== 'play' || c.found) return;
    c.found = true;
    S.found++; S.points += PTS;
    say('FOUND IT! +' + PTS, '#a3e635'); audio.play('point');
    fx.confetti(c.x, c.y, 26);
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (S.checklist.every(x => x.found)) {
      if (S.found >= D.target) endGame();
      else { placeChecklist(); placeDecoys(); say('NEW LIST!', '#fde68a'); }
    }
  }
  function wrongTap() {
    if (S.phase !== 'play') return;
    S.misses++;
    say('NOT THERE! ' + (MAXMISS - S.misses) + ' tries left', '#fca5a5'); audio.play('aww');
    if (S.misses >= MAXMISS) endGame();
  }
  function findNext() {
    const c = S.checklist.find(x => !x.found);
    if (c) tapTarget(c);
    return !!c;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.found >= D.target;
    say(win ? 'RANGER STAR!' : 'OUT OF TRIES!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.found >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.found} FOUND · GOAL ${D.target}`,
      stats: [`Found: <b>${S.found}</b>`, `Points: <b>${S.points}</b>`, `Wrong taps: <b>${S.misses}</b>`],
      match: { game: 'parkranger', difficulty: options.difficulty, won: win, points: S.points, hits: S.found, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'parkranger') { S.labelKey = 'parkranger'; input.setLabels('FIND!', 'FIND!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; placeChecklist(); placeDecoys(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#7c2d12'); bg.addColorStop(1, '#9a3412');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.font = '80px serif'; ctx.textAlign = 'center';
    ctx.fillText('🌲', 130, 620); ctx.fillText('🌳', 1150, 620); ctx.fillText('🌲', 1150, 220); ctx.fillText('🌳', 130, 220);
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(0, 660, 1280, 60);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌲 Park Ranger 🌲', 640, 52);
    // decoys (the busy scene)
    for (const d of S.decoys) {
      ctx.font = d.s + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(d.e, d.x, d.y);
    }
    // background tap = wrong (registered first so target hits win)
    if (S.phase === 'play') hit(0, 150, 1280, 570, () => wrongTap());
    // hidden targets
    for (const c of S.checklist) {
      ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(c.e, c.x, c.y);
      if (c.found) {
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(c.x, c.y, 44, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '44px serif'; ctx.fillText('✅', c.x + 34, c.y - 30);
      } else {
        hit(c.x - 40, c.y - 40, 80, 80, () => tapTarget(c));
      }
    }
    // checklist bar at the top
    ctx.fillStyle = 'rgba(15,23,42,.9)'; rrect(ctx, 330, 92, 620, 56, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('FIND:  ' + S.checklist.map(c => c.e + (c.found ? '✅' : '')).join('   '), 640, 120);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Found: ${S.found}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Tries left: ${MAXMISS - S.misses}`, 42, 66);
    fx.draw(ctx);
    if (S.phase === 'play' && S.found === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the 3 animals named at the top — they are hiding in the forest!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 660, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 675);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.found} found`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Park Ranger!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__parkranger'] = { S, D, findNext, tapTarget, wrongTap };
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
  ctx.fillText('🌲', 640, 360);
  ctx.font = '110px serif'; ctx.fillText('🦌', 300, 200); ctx.fillText('🦉', 980, 220);
  ctx.restore();
}

export default {
  id: 'parkranger',
  title: 'Park Ranger',
  tagline: 'Look after the forest and animals',
  desc: 'Look after the forest and animals',
  music: 'menu',
  labels: { a: 'FIND!', b: 'FIND!' },
  options: [],
  howto: `<ul><li>Look closely at the forest — <b>3 animals are hiding</b> there. They are named at the top!</li><li><b>Tap each hidden animal</b> to spot it — each one is +20!</li><li>Spot all 3 and a <b>new list</b> appears. A wrong tap costs you one of your 6 tries!</li><li>Spot enough animals to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
