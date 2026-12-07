// REBUILD: TEND — Farm plays like the real thing.
// Farm 🚜 #0c4a6e #0369a1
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


const CROPS = ['🌽', '🥕', '🍅', '🥬', '🎃'];
const NEEDS = [
  { id: 'water', e: '💧', name: 'Water', pts: 15 },
  { id: 'weed', e: '🌿', name: 'Weed', pts: 15 },
  { id: 'ripe', e: '🧺', name: 'Harvest', pts: 25 },
];
function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const FREE_WRONG = options.power === 'speed';
  const GOAL = D.target * 15;
  const S = {
    phase: 'intro', t: 0, round: 0, plants: [], action: -1,
    wrongs: 0, tended: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newRound() {
    S.round++;
    if (S.round > D.rounds) { endGame(); return; }
    S.plants = CROPS.map((crop, i) => ({ crop, need: NEEDS[(Math.random() * 3) | 0].id, done: false, x: 190 + i * 225 }));
    S.action = -1; S.wrongs = 0;
    say(`Round ${S.round} — what does each plant need?`, '#fff');
  }
  function tend(action, i) {
    if (S.phase !== 'play') return false;
    const p = S.plants[i];
    if (!p || p.done) return false;
    const need = NEEDS[action];
    if (p.need === need.id) {
      p.done = true; S.tended++; S.hits++;
      const pts = Math.round(need.pts * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`${need.name} done! +${pts} ${p.crop}`, '#a3e635');
      audio.play('badge'); fx.confetti(p.x, 380, 24);
      if (S.points >= GOAL) { endGame(); return true; }
      if (S.plants.every(pl => pl.done)) newRound();
      return true;
    }
    S.wrongs++;
    if (!FREE_WRONG) S.points = Math.max(0, S.points - 5);
    const right = NEEDS.find(n => n.id === p.need);
    say(`Nope! That plant needs ${right.name} ${right.e}.`, '#fca5a5');
    audio.play('aww');
    return false;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'Farm CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Plants tended: <b>${S.tended}</b>`, `Rounds: <b>${S.round}</b>`],
      match: { game: 'farm', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'farm') { S.labelKey = 'farm'; input.setLabels('TEND', 'TEND'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; newRound(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#0c4a6e'); bg.addColorStop(1, '#0369a1');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🚜 Farm 🚜', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Round ${Math.min(S.round, D.rounds)} of ${D.rounds}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Tended: ${S.tended}`, 934, 40);
    ctx.fillText('Ripe plants are worth +25!', 934, 66);
    // sky + field
    ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(1120, 130, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#65a30d'; rrect(ctx, 90, 470, 1100, 60, 20); ctx.fill();
    ctx.fillStyle = '#78350f'; rrect(ctx, 90, 500, 1100, 90, 20); ctx.fill();
    // plants
    for (let i = 0; i < S.plants.length; i++) {
      const p = S.plants[i];
      const x = p.x, y = 400;
      ctx.fillStyle = '#78350f'; rrect(ctx, x - 95, 470, 190, 60, 16); ctx.fill();
      ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.done ? '🌱' : p.crop, x, y);
      if (p.done) {
        ctx.fillStyle = 'rgba(34,197,94,.9)';
        ctx.beginPath(); ctx.arc(x, y - 90, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 28px Nunito'; ctx.fillText('✓', x, y - 89);
      } else {
        const need = NEEDS.find(n => n.id === p.need);
        ctx.fillStyle = p.need === 'ripe' ? '#facc15' : p.need === 'water' ? '#38bdf8' : '#4ade80';
        ctx.beginPath(); ctx.arc(x, y - 90, 38, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y - 90, 38, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '38px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(need.e, x, y - 88);
        ctx.fillStyle = '#fff'; ctx.font = '900 16px Nunito';
        ctx.fillText(need.name, x, y - 128);
      }
      if (S.phase === 'play' && S.action >= 0) hit(x - 95, y - 140, 190, 280, () => tend(S.action, i));
    }
    // action buttons
    for (let a = 0; a < 3; a++) {
      const x = 340 + a * 200, y = 610;
      ctx.fillStyle = S.action === a ? '#facc15' : '#fff';
      rrect(ctx, x, y, 180, 80, 16); ctx.fill();
      ctx.strokeStyle = S.action === a ? '#eab308' : '#e2e8f0'; ctx.lineWidth = 3;
      rrect(ctx, x + 2, y + 2, 176, 76, 14); ctx.stroke();
      ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(NEEDS[a].e, x + 40, y + 42);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 24px Nunito'; ctx.textAlign = 'left';
      ctx.fillText(NEEDS[a].name, x + 72, y + 34);
      ctx.font = '900 16px Nunito';
      ctx.fillText(`+${NEEDS[a].pts}`, x + 72, y + 60);
      if (S.phase === 'play') hit(x, y, 180, 80, () => { S.action = a; audio.play('tick'); say(`Picked ${NEEDS[a].name} — now tap a plant that needs it!`, '#fff'); });
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.tended === 0 && S.round === 1) {
      ctx.font = '800 17px Nunito';
      const text = '💧 dry plants need Water · 🌿 weedy plants need Weeding · 🧺 ripe plants need Harvest!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 48, color: S.msgColor, glow: '#0369a1' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.tended} plants tended`, color: S.msgColor, glow: '#0369a1' });
    if (S.phase === 'intro') drawBanner(ctx, 'Farm!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#0369a1' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__farm'] = { S, D, GOAL, NEEDS, tend, plants: () => S.plants, actionFor: (need) => NEEDS.findIndex(n => n.id === need) };
  audio.setCrowd(0.12);
  return { update, draw };
}
// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#0c4a6e'); bg.addColorStop(1, '#0369a1');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#65a30d'; rrect(ctx, 90, 470, 1100, 120, 20); ctx.fill();
  const crops = ['🌽', '🥕', '🍅', '🥬', '🎃'];
  for (let i = 0; i < 5; i++) {
    const x = 190 + i * 225;
    ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(crops[i], x, 400);
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(x, 300, 38, 0, Math.PI * 2); ctx.fill();
    ctx.font = '38px serif'; ctx.fillText(['💧', '🌿', '🧺', '💧', '🧺'][i], x, 302);
  }
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🚜', 1120, 130);
  ctx.restore();
}

export default {
  id: 'farm',
  title: 'Farm',
  tagline: 'Grow crops and feed the animals',
  desc: 'Grow crops and feed the animals',
  music: 'menu',
  labels: { a: 'TEND', b: 'TEND' },
  options: [],
  howto: `<ul><li><b>Run a real farm!</b> Each plant shows what it needs: 💧 Water when dry, 🌿 Weed when weedy, 🧺 Harvest when ripe.</li><li><b>Tap an action button</b> (Water / Weed / Harvest), then <b>tap the plant that needs it</b>. Right action = +15, ripe harvest = +25!</li><li>Wrong action costs 5 points. Tend enough plants to reach the goal!</li></ul>`,
  create,
  drawThumb,
};
