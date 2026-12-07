// REBUILD: HIDDEN — Starfish plays like the real thing.
// Starfish ⭐ #4a044e #701a75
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

const POOL = ["⭐", "🐚", "🐟", "🦀", "🐢", "🌊", "🏖️", "⛱️", "🐙", "🦐", "🐬", "🪸", "🏖", "🐠", "🐡", "🏖"];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const MAX_WRONG = options.power === 'speed' ? 8 : 5;
  const S = {
    phase: 'intro', t: 0, sceneNo: 0, objects: [], targets: [],
    found: 0, wrongs: 0, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function newScene() {
    S.sceneNo++;
    if (S.sceneNo > D.rounds) { endGame(); return; }
    const pool = POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const chosen = pool.slice(0, 13);
    const spots = [];
    for (let i = 0; i < 13; i++) {
      let x, y, ok = false, tries = 0;
      while (!ok && tries < 40) {
        x = 150 + Math.random() * 980; y = 190 + Math.random() * 400;
        ok = spots.every(s => Math.hypot(s.x - x, s.y - y) > 130);
        tries++;
      }
      spots.push({ x, y });
    }
    S.objects = chosen.map((e, i) => ({ e, x: spots[i].x, y: spots[i].y, size: 44 + ((Math.random() * 36) | 0), hidden: Math.random() < 0.3, target: false, found: false }));
    const tIdx = [0, 1, 2];
    for (let i = tIdx.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [tIdx[i], tIdx[j]] = [tIdx[j], tIdx[i]]; }
    const picks = tIdx.slice(0, 3).map(() => (Math.random() * S.objects.length) | 0);
    const uniq = [...new Set(picks)];
    while (uniq.length < 3) { const v = (Math.random() * S.objects.length) | 0; if (!uniq.includes(v)) uniq.push(v); }
    S.targets = uniq.map(i => { S.objects[i].target = true; return S.objects[i]; });
    S.wrongs = 0;
    say(`Scene ${S.sceneNo} — find the 3 things on the list!`, '#fff');
  }
  function tapObj(i) {
    if (S.phase !== 'play') return false;
    const o = S.objects[i];
    if (!o) return false;
    if (o.target && !o.found) {
      o.found = true; S.found++; S.hits++;
      const pts = Math.round(20 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`FOUND ${o.e}! +${pts}`, '#a3e635');
      audio.play('badge'); fx.confetti(o.x, o.y, 30);
      if (S.found >= D.target) { endGame(); return true; }
      if (S.targets.every(t => t.found)) newScene();
      return true;
    }
    if (o.target && o.found) return false;
    S.wrongs++;
    say('Not on the list — look again!', '#fca5a5');
    audio.play('aww');
    if (S.wrongs >= MAX_WRONG) {
      say('Too many wrong taps — new scene!', '#fca5a5');
      newScene();
    }
    return false;
  }
  function findTarget(k) {
    const t = S.targets[k];
    if (!t) return false;
    const i = S.objects.indexOf(t);
    return tapObj(i);
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.found >= D.target;
    say(win ? 'Starfish CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.found >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.found} FOUND · GOAL ${D.target}`,
      stats: [`Found: <b>${S.found}</b>`, `Points: <b>${S.points}</b>`, `Scenes: <b>${S.sceneNo}</b>`],
      match: { game: 'starfish', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'starfish') { S.labelKey = 'starfish'; input.setLabels('FOUND!', 'FOUND!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; newScene(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#4a044e'); bg.addColorStop(1, '#701a75');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⭐ Starfish ⭐', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Found: ${S.found}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Scene ${Math.min(S.sceneNo, D.rounds)} of ${D.rounds} · Wrong: ${S.wrongs}/${MAX_WRONG}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}`, 934, 40);
    ctx.fillText('Find the 3 things on the list!', 934, 66);
    // checklist
    ctx.fillStyle = 'rgba(15,23,42,.7)'; rrect(ctx, 340, 96, 600, 64, 16); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.textAlign = 'left';
    ctx.fillText('FIND:', 360, 136);
    for (let k = 0; k < 3; k++) {
      const t = S.targets[k];
      const x = 440 + k * 170;
      if (t) {
        ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(t.e, x + 30, 128);
        if (t.found) {
          ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(x + 30, 128, 34, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#4ade80'; ctx.font = '900 22px Nunito'; ctx.fillText('✓', x + 78, 128);
        }
      }
    }
    // scene
    ctx.fillStyle = 'rgba(255,255,255,.08)'; rrect(ctx, 90, 170, 1100, 470, 24); ctx.fill();
    for (let i = 0; i < S.objects.length; i++) {
      const o = S.objects[i];
      ctx.font = `${o.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (o.found) {
        ctx.globalAlpha = 0.35;
        ctx.fillText(o.e, o.x, o.y);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.size * 0.75, 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      if (o.hidden) {
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.beginPath(); ctx.arc(o.x + 14, o.y + 10, o.size * 0.55, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillText(o.e, o.x, o.y);
      if (S.phase === 'play') hit(o.x - 55, o.y - 55, 110, 110, () => tapObj(i));
    }
    fx.draw(ctx);
    if (S.phase === 'play' && S.found === 0 && S.sceneNo === 1) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap the things on the FIND list — some are half-hidden!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 648, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 663);
    }
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#701a75' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.found} found · ${S.points} points`, color: S.msgColor, glow: '#701a75' });
    if (S.phase === 'intro') drawBanner(ctx, 'Starfish!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#701a75' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__starfish'] = { S, D, POOL, tapObj, findTarget, objects: () => S.objects, targets: () => S.targets };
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
  for (let i = 0; i < 12; i++) {
    const x = 150 + (i % 4) * 260 + (i % 2) * 40, y = 200 + ((i / 4) | 0) * 130;
    ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(POOL[i % POOL.length], x, y);
  }
  ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(190, 200, 55, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('⭐', 1120, 620);
  ctx.restore();
}

export default {
  id: 'starfish',
  title: 'Starfish',
  tagline: 'Be a starfish on the beach',
  desc: 'Be a starfish on the beach',
  music: 'menu',
  labels: { a: 'FOUND!', b: 'FOUND!' },
  options: [],
  howto: `<ul><li><b>Beach hunt!</b> A busy beach is full of shells, fish and starfish — some are half-buried in the sand!</li><li><b>Tap the 3 things on the FIND list</b> at the top. Each one found is +20 points!</li><li>Wrong taps 5 times and the scene changes. Find enough to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
