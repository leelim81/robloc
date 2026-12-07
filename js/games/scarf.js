// REBUILD: DRESS — Scarf plays like the real thing.
// Scarf 🧣 #134e4a #0f766e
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

const OCCASIONS = [["Beach day!", ["👙", "🧳", "🕶️"], ["🧣", "🧥", "🥾"]], ["Snow day!", ["🧣", "🧥", "🧤"], ["👙", "🧳", "🕶️"]], ["Fancy party!", ["👗", "👔", "👠"], ["🧳", "🥾", "🧢"]], ["Rainy day!", ["☂️", "🧥", "🥾"], ["🕶️", "👙", "🧳"]], ["Sports day!", ["👟", "🎽", "🧢"], ["👗", "👠", "👔"]], ["School day!", ["👕", "👖", "🎒"], ["👙", "🧳", "👠"]], ["Picnic day!", ["👒", "👕", "🧳"], ["🧥", "🧣", "🥾"]], ["Sleepover!", ["👕", "🧦", "🧳"], ["👔", "👠", "🕶️"]]];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const GOAL = D.target * 15;
  const S = {
    phase: 'intro', t: 0, outfitNo: 0, occasions: [], occ: null, items: [], worn: [],
    fitsWorn: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newOutfit() {
    S.outfitNo++;
    if (S.outfitNo > D.rounds) { endGame(); return; }
    S.occ = S.occasions[S.outfitNo - 1];
    const all = S.occ[1].map(e => ({ e, fits: true })).concat(S.occ[2].map(e => ({ e, fits: false })));
    for (let i = all.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [all[i], all[j]] = [all[j], all[i]]; }
    S.items = all;
    S.worn = [];
    S.fitsWorn = 0;
    say(`${S.occ[0]} — dress for it!`, '#fff');
  }
  function wear(i) {
    if (S.phase !== 'play') return false;
    const it = S.items[i];
    if (!it) return false;
    const wi = S.worn.indexOf(i);
    if (wi !== -1) {
      S.worn.splice(wi, 1);
      if (it.fits) S.fitsWorn--;
      else S.points = Math.max(0, S.points - 0);
      audio.play('tick');
      return true;
    }
    S.worn.push(i);
    if (it.fits) {
      S.fitsWorn++;
      const pts = Math.round(15 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`Perfect for ${S.occ[0]} +${pts} ${it.e}`, '#a3e635');
      audio.play('badge');
    } else {
      S.points = Math.max(0, S.points - 5);
      say(`Nope! ${it.e} is wrong for ${S.occ[0]}`, '#fca5a5');
      audio.play('aww');
    }
    S.hits++;
    if (S.points >= GOAL && S.fitsWorn >= 3) { endGame(); return true; }
    return true;
  }
  function done() {
    if (S.phase !== 'play') return false;
    if (S.fitsWorn >= 3) {
      const bonus = Math.round(25 * PWR);
      S.points += bonus;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`GREAT OUTFIT! +${bonus}`, '#facc15');
      audio.play('badge'); fx.confetti(640, 380, 50);
    } else {
      say('Not quite ready — wear 3 things that fit!', '#fca5a5');
      audio.play('aww');
      return false;
    }
    if (S.points >= GOAL) { endGame(); return true; }
    newOutfit();
    return true;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.points >= GOAL;
    say(win ? 'Scarf CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.points >= GOAL;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${GOAL}`,
      stats: [`Points: <b>${S.points}</b>`, `Outfits: <b>${S.outfitNo}</b>`],
      match: { game: 'scarf', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'scarf') { S.labelKey = 'scarf'; input.setLabels('WEAR', 'DONE'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') {
      if (S.t > 1.2) {
        S.phase = 'play'; S.t = 0;
        S.occasions = OCCASIONS.slice();
        for (let i = S.occasions.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [S.occasions[i], S.occasions[j]] = [S.occasions[j], S.occasions[i]]; }
        S.outfitNo = 0;
        newOutfit();
      }
      return;
    }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#134e4a'); bg.addColorStop(1, '#0f766e');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧣 Scarf 🧣', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}  (goal ${GOAL})`, 42, 40);
    ctx.fillText(`Outfit ${Math.min(S.outfitNo, D.rounds)} of ${D.rounds}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Right items worn: ${S.fitsWorn} / 3`, 934, 40);
    ctx.fillText('Tap DONE for a +25 bonus!', 934, 66);
    if (S.occ) {
      ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 340, 100, 600, 64, 16); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.occ[0], 640, 132);
    }
    // character
    ctx.fillStyle = 'rgba(255,255,255,.10)'; rrect(ctx, 140, 190, 420, 340, 24); ctx.fill();
    ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧒', 350, 330);
    // worn items on the character
    S.worn.forEach((wi, k) => {
      ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.items[wi].e, 350, 470 + (k % 2) * 0);
    });
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('WORN:', 350, 500);
    S.worn.forEach((wi, k) => {
      ctx.font = '48px serif';
      ctx.fillText(S.items[wi].e, 260 + k * 60, 530);
    });
    // rack
    ctx.fillStyle = 'rgba(15,23,42,.5)'; rrect(ctx, 600, 190, 540, 340, 24); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('THE RACK — tap to wear!', 870, 220);
    for (let i = 0; i < 6; i++) {
      const it = S.items[i];
      const r = (i / 3) | 0, c = i % 3;
      const x = 630 + c * 170, y = 250 + r * 120;
      if (!it) continue;
      const isWorn = S.worn.includes(i);
      ctx.fillStyle = isWorn ? (it.fits ? '#4ade80' : '#f87171') : '#fff';
      rrect(ctx, x, y, 150, 100, 14); ctx.fill();
      ctx.strokeStyle = isWorn ? '#facc15' : '#e2e8f0'; ctx.lineWidth = isWorn ? 5 : 2;
      rrect(ctx, x + 2, y + 2, 146, 96, 12); ctx.stroke();
      ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(it.e, x + 75, y + 52);
      if (S.phase === 'play') hit(x, y, 150, 100, () => wear(i));
    }
    // DONE button
    ctx.fillStyle = S.fitsWorn >= 3 ? '#16a34a' : '#475569';
    rrect(ctx, 600, 560, 540, 90, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DONE! 👗', 870, 606);
    if (S.phase === 'play') hit(600, 560, 540, 90, () => done());
    fx.draw(ctx);
    if (S.phase === 'play' && S.outfitNo === 1 && S.worn.length === 0) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap clothes that fit the day — 3 right ones, then tap DONE!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 668, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 683);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#0f766e' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#0f766e' });
    if (S.phase === 'intro') drawBanner(ctx, 'Scarf!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#0f766e' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__scarf'] = { S, D, GOAL, OCCASIONS, wear, done, items: () => S.items, worn: () => S.worn, fitsWorn: () => S.fitsWorn };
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
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🧒', 400, 360);
  ctx.font = '90px serif';
  ctx.fillText('🧣', 400, 430);
  for (let i = 0; i < 6; i++) {
    const r = (i / 3) | 0, c = i % 3;
    const x = 630 + c * 170, y = 250 + r * 120;
    ctx.fillStyle = '#fff'; rrect(ctx, x, y, 150, 100, 14); ctx.fill();
    ctx.font = '56px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(['👙', '🩳', '🕶️', '🧣', '🧥', '🥾'][i], x + 75, y + 52);
  }
  ctx.fillStyle = '#16a34a'; rrect(ctx, 630, 520, 480, 90, 20); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = "40px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('DONE!', 870, 566);
  ctx.restore();
}

export default {
  id: 'scarf',
  title: 'Scarf',
  tagline: 'Wear a warm scarf',
  desc: 'Wear a warm scarf',
  music: 'menu',
  labels: { a: 'WEAR', b: 'DONE' },
  options: [],
  howto: `<ul><li><b>Dress for the day!</b> The occasion is shown at the top — Beach day, Snow day, Fancy party...</li><li><b>Tap clothes on the rack to wear them.</b> Clothes that fit the day score +15. Wrong clothes cost 5 points. Tap again to take something off.</li><li>Wear 3 right things, then tap <b>DONE!</b> for a +25 bonus. Reach the goal points to win!</li></ul>`,
  create,
  drawThumb,
};
