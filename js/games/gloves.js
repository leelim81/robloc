// REBUILT 2026-12-07 (w4-nature): MEMORY — plays like the real activity.
//   gloves Gloves 🧤 🧤 #422006 #713f12 10
//   Wear gloves and catch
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
  const PAIRS = D.target + 1;
  const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#ec4899', '#f97316', '#14b8a6', '#92400e', '#111827'];
  const S = {
    phase: 'intro', t: 0, pairs: 0, flips: 0, points: 0, bestPoints: 0,
    cards: [], open: [], lockT: 0, msg: null, msgT: 0, reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function deal() {
    const deck = [];
    for (let i = 0; i < PAIRS; i++) { deck.push(i); deck.push(i); }
    shuffle(deck);
    const cols = PAIRS <= 6 ? 4 : 5;
    const cw = 150, ch = 170, gap = 18;
    const rows = Math.ceil(deck.length / cols);
    const x0 = 640 - (cols * (cw + gap) - gap) / 2;
    const y0 = 360 - (rows * (ch + gap) - gap) / 2 + 20;
    S.cards = deck.map((v, i) => ({
      v, color: COLORS[v], x: x0 + (i % cols) * (cw + gap), y: y0 + Math.floor(i / cols) * (ch + gap),
      w: cw, h: ch, flipped: false, matched: false,
    }));
    S.open = [];
  }
  function flipCard(c) {
    if (S.phase !== 'play' || c.flipped || c.matched || S.open.length >= 2 || S.lockT > 0) return;
    c.flipped = true; S.flips++;
    audio.play('tick');
    S.open.push(c);
    if (S.open.length === 2) {
      const [a, b] = S.open;
      if (a.v === b.v) {
        a.matched = true; b.matched = true; S.open = [];
        S.pairs++; S.points += PTS;
        say('A PAIR! +' + PTS, '#a3e635'); audio.play('point');
        fx.confetti((a.x + b.x) / 2 + 75, (a.y + b.y) / 2 + 85, 26);
        if (S.points > S.bestPoints) S.bestPoints = S.points;
        if (S.pairs >= D.target) endGame();
      } else {
        S.lockT = 0.9;
      }
    }
  }
  function matchPair() {
    for (let i = 0; i < S.cards.length; i++) {
      const a = S.cards[i];
      if (a.matched || a.flipped) continue;
      const b = S.cards.find(c => c !== a && c.v === a.v && !c.matched);
      if (b) { flipCard(a); flipCard(b); return true; }
    }
    return false;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.pairs >= D.target;
    say(win ? 'MEMORY CHAMP!' : 'OUT OF CARDS!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.pairs >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.pairs} PAIRS · GOAL ${D.target}`,
      stats: [`Pairs: <b>${S.pairs}</b>`, `Points: <b>${S.points}</b>`, `Flips: <b>${S.flips}</b>`],
      match: { game: 'gloves', difficulty: options.difficulty, won: win, points: S.points, hits: S.pairs, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'gloves') { S.labelKey = 'gloves'; input.setLabels('FLIP!', 'FLIP!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; deal(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.lockT > 0) {
      S.lockT -= dt;
      if (S.lockT <= 0) {
        for (const c of S.open) c.flipped = false;
        S.open = [];
      }
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#422006'); bg.addColorStop(1, '#713f12');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.font = '60px serif'; ctx.textAlign = 'center';
    ctx.fillText('🧤', 120, 640); ctx.fillText('🧤', 1160, 640);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧤 Gloves 🧤', 640, 52);
    for (const c of S.cards) {
      if (c.matched) {
        ctx.fillStyle = c.color; rrect(ctx, c.x, c.y, c.w, c.h, 16); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, c.x, c.y, c.w, c.h / 2, 16); ctx.fill();
        ctx.font = '72px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🧤', c.x + c.w / 2, c.y + c.h / 2);
        ctx.font = '40px serif'; ctx.fillText('✅', c.x + c.w - 22, c.y + 24);
      } else if (c.flipped) {
        ctx.fillStyle = c.color; rrect(ctx, c.x, c.y, c.w, c.h, 16); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.25)'; rrect(ctx, c.x, c.y, c.w, c.h / 2, 16); ctx.fill();
        ctx.font = '72px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🧤', c.x + c.w / 2, c.y + c.h / 2);
        hit(c.x, c.y, c.w, c.h, () => flipCard(c));
      } else {
        ctx.fillStyle = '#1e293b'; rrect(ctx, c.x, c.y, c.w, c.h, 16); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, c.x, c.y, c.w, c.h / 2, 16); ctx.fill();
        ctx.font = '64px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('?', c.x + c.w / 2, c.y + c.h / 2);
        hit(c.x, c.y, c.w, c.h, () => flipCard(c));
      }
    }
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 320, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Pairs: ${S.pairs}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Flips: ${S.flips}`, 42, 66);
    fx.draw(ctx);
    if (S.phase === 'play' && S.pairs === 0 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap two cards — find the matching gloves!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 88, w, 30, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 103);
    }
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.pairs} pairs`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Gloves!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__gloves'] = { S, D, flipCard, matchPair, pairs: PAIRS };
  audio.setCrowd(0.12);
  return { update, draw };
}


function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#422006'); bg.addColorStop(1, '#713f12');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🧤', 640, 360);
  ctx.font = '110px serif'; ctx.fillText('🧤', 300, 200); ctx.fillText('🧤', 980, 220);
  ctx.restore();
}

export default {
  id: 'gloves',
  title: 'Gloves',
  tagline: 'Wear gloves and catch',
  desc: 'Wear gloves and catch',
  music: 'menu',
  labels: { a: 'FLIP!', b: 'FLIP!' },
  options: [],
  howto: `<ul><li>All the gloves are face down — each glove has a <b>matching glove of the same colour</b>!</li><li><b>Tap two cards</b> to flip them over. A matching pair stays up and is +20!</li><li>A wrong pair flips back down — remember where each colour is!</li><li>Find enough pairs to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
