// REBUILD: CARE — Pet Shop plays like the real thing.
// Pet Shop 🐶 #134e4a #0f766e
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

const TOOLS = [["🪮", "Comb", "tangles"], ["🧴", "Shampoo", "dirty"], ["🩹", "Bandage", "scratch"], ["💦", "Water", "muddy"]];
const SPOT_EMOJI = {"tangles": "🧶", "dirty": "💩", "scratch": "✂️", "muddy": "🐾"};

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const MAX_WRONG = options.power === 'speed' ? 5 : 3;
  const GOAL = D.target * 15;
  const SPOT_POS = [[430, 300], [640, 250], [850, 300], [500, 430], [780, 430]];
  const S = {
    phase: 'intro', t: 0, round: 0, spots: [], tool: -1,
    wrongs: 0, cleared: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newRound() {
    S.round++;
    if (S.round > D.rounds) { endGame(); return; }
    const types = TOOLS.map(t => t[2]);
    S.spots = SPOT_POS.map(([x, y], i) => ({ x, y, type: types[(Math.random() * types.length) | 0], done: false }));
    S.tool = -1; S.wrongs = 0;
    say(`Round ${S.round} — pick the right tool, then tap the spot!`, '#fff');
  }
  function treat(tool, spot) {
    if (S.phase !== 'play') return false;
    const sp = S.spots[spot];
    if (!sp || sp.done) return false;
    if (TOOLS[tool][2] === sp.type) {
      sp.done = true; S.cleared++; S.hits++;
      const pts = Math.round(15 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`All better! +${pts} ${TOOLS[tool][0]}`, '#a3e635');
      audio.play('badge'); fx.confetti(sp.x, sp.y, 24);
      if (S.points >= GOAL) { endGame(); return true; }
      if (S.spots.every(s => s.done)) newRound();
      return true;
    }
    S.wrongs++;
    say(`Wrong tool! That spot needs ${TOOLS.find(t => t[2] === sp.type)[0]}.`, '#fca5a5');
    audio.play('aww');
    if (S.wrongs >= MAX_WRONG) {
      say('Too many wrong tools — next one!', '#fca5a5');
      newRound();
    }
    return false;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'Pet Shop CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Spots fixed: <b>${S.cleared}</b>`, `Rounds: <b>${S.round}</b>`],
      match: { game: 'petshop', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'petshop') { S.labelKey = 'petshop'; input.setLabels('FIX', 'FIX'); }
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
    bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🐶 Pet Shop 🐶', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Round ${Math.min(S.round, D.rounds)} of ${D.rounds} · Wrong: ${S.wrongs}/${MAX_WRONG}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Fixed: ${S.cleared}`, 934, 40);
    ctx.fillText('Right tool + right spot = +15!', 934, 66);
    // tool bar
    ctx.fillStyle = 'rgba(15,23,42,.5)'; rrect(ctx, 240, 100, 800, 110, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('PICK A TOOL:', 330, 155);
    for (let i = 0; i < 4; i++) {
      const x = 430 + i * 140, y = 112;
      ctx.fillStyle = S.tool === i ? '#facc15' : '#fff';
      rrect(ctx, x, y, 120, 86, 16); ctx.fill();
      ctx.strokeStyle = S.tool === i ? '#eab308' : '#e2e8f0'; ctx.lineWidth = 3;
      rrect(ctx, x + 2, y + 2, 116, 82, 14); ctx.stroke();
      ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(TOOLS[i][0], x + 60, y + 34);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 15px Nunito';
      ctx.fillText(TOOLS[i][1], x + 60, y + 72);
      if (S.phase === 'play') hit(x, y, 120, 86, () => { S.tool = i; audio.play('tick'); say(`Picked ${TOOLS[i][1]} — now tap a spot!`, '#fff'); });
    }
    // patient / car / pet
    ctx.font = '190px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🐶', 640, 380);
    for (let i = 0; i < S.spots.length; i++) {
      const sp = S.spots[i];
      if (sp.done) {
        ctx.fillStyle = 'rgba(34,197,94,.85)';
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 30px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('✓', sp.x, sp.y + 1);
        continue;
      }
      const spotEmoji = (SPOT_EMOJI[sp.type] || '❗');
      ctx.fillStyle = 'rgba(239,68,68,.9)';
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 40, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 40, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(spotEmoji, sp.x, sp.y + 2);
      if (S.phase === 'play' && S.tool >= 0) hit(sp.x - 48, sp.y - 48, 96, 96, () => treat(S.tool, i));
    }
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
    ctx.fillText(S.tool >= 0 ? `Holding ${TOOLS[S.tool][1]} — tap a red messy spot!` : 'Tap a tool first, then tap a red spot!', 640, 600);
    ctx.fillStyle = 'rgba(15,23,42,.6)'; rrect(ctx, 380, 620, 520, 44, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 17px Nunito';
    ctx.fillText(TOOLS.map(t => `${t[0]} = ${t[2]}`).join('   '), 640, 642);
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 48, color: S.msgColor, glow: '#0f766e' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points · ${S.cleared} spots fixed`, color: S.msgColor, glow: '#0f766e' });
    if (S.phase === 'intro') drawBanner(ctx, 'Pet Shop!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#0f766e' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__petshop'] = { S, D, GOAL, TOOLS, treat, spots: () => S.spots, toolFor: (type) => TOOLS.findIndex(t => t[2] === type) };
  audio.setCrowd(0.12);
  return { update, draw };
}
// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '190px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🐶', 640, 380);
  ctx.fillStyle = 'rgba(239,68,68,.9)';
  ctx.beginPath(); ctx.arc(430, 300, 40, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(850, 300, 40, 0, Math.PI * 2); ctx.fill();
  ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('❗', 430, 302);
  ctx.fillText('❗', 850, 302);
  ctx.fillStyle = '#fff'; rrect(ctx, 430, 560, 120, 86, 16); ctx.fill();
  ctx.font = '44px serif'; ctx.fillText('🪮', 490, 596);
  ctx.fillStyle = '#fff'; rrect(ctx, 570, 560, 120, 86, 16); ctx.fill();
  ctx.fillText('🧴', 630, 596);
  ctx.fillStyle = '#fff'; rrect(ctx, 710, 560, 120, 86, 16); ctx.fill();
  ctx.fillText('🩹', 770, 596);
  ctx.restore();
}

export default {
  id: 'petshop',
  title: 'Pet Shop',
  tagline: 'Look after pets in the shop',
  desc: 'Look after pets in the shop',
  music: 'menu',
  labels: { a: 'FIX', b: 'FIX' },
  options: [],
  howto: `<ul><li><b>Be the pet shop!</b> Look at the red spots — each one needs the right tool.</li><li><b>Tap a tool</b> at the top, then <b>tap the spot it fixes</b>. Right tool = +15 points!</li><li>Wrong tool 3 times and the round is gone. Fix enough spots to reach the goal!</li></ul>`,
  create,
  drawThumb,
};
