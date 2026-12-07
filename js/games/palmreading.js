// REBUILD: STORY — Palm Reading plays like the real thing.
// Palm Reading 🤲 #1e3a8a #1d4ed8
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

const SCENES = [["You look at a palm and see a long, strong lifeline. What happens next?", "You tell them they will have a long, happy life!", "You tell them they are a banana.", "You say nothing and walk away."], ["A little star shines on the palm's heart line. What happens next?", "You say love and kindness are coming their way!", "You say they will marry a frog.", "You hide under the table."], ["The palm shows a bumpy road ahead. What happens next?", "You tell them to be brave and keep going!", "You tell them to give up at once.", "You laugh and run away."], ["You see a tiny crown on the palm. What happens next?", "You say they will be great at something they love!", "You say they will be king of the ducks.", "You throw the palm away."], ["Two lines cross like a lucky star. What happens next?", "You say good luck is on its way!", "You say they will trip over a shoe.", "You pretend you cannot see."], ["The palm has a wavy line like a river. What happens next?", "You say a fun trip is coming soon!", "You say they will fall in a puddle.", "You close the book and go home."], ["You spot a bright sun on the palm. What happens next?", "You say happy days are coming!", "You say they will turn into toast.", "You yawn and fall asleep."], ["The palm shows a big, bold star. What happens next?", "You say they will shine bright in what they do!", "You say they will sneeze all day.", "You tell them nothing at all."]];

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}
function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const REVEAL = options.power === 'speed' ? 0.6 : 1.4;
  const NS = D.rounds || 8;
  const S = {
    phase: 'intro', t: 0, scenes: [], si: 0, scene: null, order: [], picked: -1,
    good: 0, points: 0, hits: 0, bestPoints: 0, result: null,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function nextScene() {
    if (S.si >= S.scenes.length) { endGame(); return; }
    S.scene = S.scenes[S.si];
    S.order = [0, 1, 2];
    for (let i = S.order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [S.order[i], S.order[j]] = [S.order[j], S.order[i]]; }
    S.picked = -1; S.result = null; S.phase = 'play'; S.t = 0;
  }
  function bestIdx() {
    if (!S.scene) return -1;
    return S.order.indexOf(0);
  }
  function choose(i) {
    if (S.phase !== 'play' || S.picked !== -1) return false;
    S.picked = i;
    const kind = S.order[i];
    S.result = S.scene[1 + kind];
    if (kind === 0) {
      S.good++; S.hits++;
      const pts = Math.round(20 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`BEST CHOICE! +${pts}`, '#a3e635');
      audio.play('badge'); fx.confetti(640, 380, 40);
    } else if (kind === 1) {
      const pts = Math.round(5 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`Silly but fun! +${pts}`, '#facc15');
      audio.play('point');
    } else {
      say('Oh no — bad choice!', '#fca5a5');
      audio.play('aww');
    }
    S.phase = 'reveal'; S.t = 0;
    return kind;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.good >= D.target;
    say(win ? 'Palm Reading CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.good >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.good} BEST CHOICES · GOAL ${D.target}`,
      stats: [`Best choices: <b>${S.good}</b>`, `Points: <b>${S.points}</b>`, `Scenes: <b>${NS}</b>`],
      match: { game: 'palmreading', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'palmreading') { S.labelKey = 'palmreading'; input.setLabels('CHOOSE', 'CHOOSE'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') {
      if (S.t > 1.2) {
        S.phase = 'play'; S.t = 0;
        S.scenes = SCENES.slice();
        for (let i = S.scenes.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [S.scenes[i], S.scenes[j]] = [S.scenes[j], S.scenes[i]]; }
        S.scenes = S.scenes.slice(0, NS);
        S.si = 0;
        nextScene();
      }
      return;
    }
    if (S.phase === 'reveal') {
      if (S.t > REVEAL) { S.si++; nextScene(); }
      return;
    }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#1e3a8a'); bg.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🤲 Palm Reading 🤲', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Best choices: ${S.good}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Scene ${Math.min(S.si + 1, NS)} of ${NS}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}`, 934, 40);
    ctx.fillText('Pick what happens next!', 934, 66);
    if (S.scene) {
      ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🤲', 640, 170);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 140, 240, 1000, 130, 20); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 26px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lines = wrapText(ctx, S.scene[0], 940);
      lines.forEach((ln, i) => ctx.fillText(ln, 640, 268 + i * 32 + (lines.length === 1 ? 16 : 0)));
      ctx.fillStyle = '#fde68a'; ctx.font = '900 24px Nunito';
      ctx.fillText('What happens next?', 640, 400);
      for (let i = 0; i < 3; i++) {
        const x = 140, y = 430 + i * 82, w = 1000, h = 68;
        const kind = S.order[i];
        let fill = '#fff';
        if (S.picked !== -1) {
          if (i === S.picked && kind === 0) fill = '#4ade80';
          else if (i === S.picked && kind === 1) fill = '#fde68a';
          else if (i === S.picked) fill = '#f87171';
          else if (kind === 0) fill = '#bbf7d0';
          else fill = '#e2e8f0';
        }
        ctx.fillStyle = fill; rrect(ctx, x, y, w, h, 16); ctx.fill();
        ctx.strokeStyle = S.picked === i ? '#facc15' : 'rgba(0,0,0,.15)'; ctx.lineWidth = S.picked === i ? 5 : 2;
        rrect(ctx, x + 2, y + 2, w - 4, h - 4, 14); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const tlines = wrapText(ctx, S.scene[1 + kind], w - 60);
        tlines.forEach((ln, li) => ctx.fillText(ln, x + w / 2, y + h / 2 + (li - (tlines.length - 1) / 2) * 26));
        if (S.phase === 'play') hit(x, y, w, h, () => choose(i));
      }
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 52, color: S.msgColor, glow: '#1d4ed8' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.good} best choices · ${S.points} points`, color: S.msgColor, glow: '#1d4ed8' });
    if (S.phase === 'intro') drawBanner(ctx, 'Palm Reading!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#1d4ed8' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__palmreading'] = { S, D, SCENES, choose, bestIdx, scene: () => S.scene };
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
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🤲', 640, 260);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; rrect(ctx, 140, 400, 1000, 90, 20); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 30px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('What happens next?', 640, 445);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i === 0 ? '#4ade80' : '#fff'; rrect(ctx, 140, 510 + i * 60, 1000, 48, 12); ctx.fill();
  }
  ctx.restore();
}

export default {
  id: 'palmreading',
  title: 'Palm Reading',
  tagline: 'Read palms',
  desc: 'Read palms',
  music: 'menu',
  labels: { a: 'CHOOSE', b: 'CHOOSE' },
  options: [],
  howto: `<ul><li><b>Read the palm!</b> A fortune-telling scene appears — read what you see on the palm.</li><li><b>Pick what happens next!</b> The kindest, wisest choice is the BEST (+20). A silly one is +5. A mean one is 0.</li><li>Make enough best choices to reach the goal and win!</li></ul>`,
  create,
  drawThumb,
};
