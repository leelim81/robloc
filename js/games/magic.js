// MECHANIC: STORY — Magic: read the scene and choose what happens next!
//   magic Magic ✨ ✨ 🪨 #14532d #166534 10
// Rebuilt 2026-12-07 (w5-dig): was DIG template; now a real choose-your-own story.
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 4, digs: 10 },
  pro: { target: 5, digs: 10 },
  legend: { target: 6, digs: 10 },
  boost: { target: 3, digs: 9 },
  tough: { target: 7, digs: 10 },
};
// Win = make D.target BEST choices across the 8 hand-written scenes.
// A silly choice is +5, a bad choice is 0.
const DATA = {"scenes": [{"e": "🎩", "scene": "You are on stage! The crowd is waiting for your very first magic trick.", "choices": [{"t": "Pull a rabbit out of your hat with a big smile", "kind": "best", "r": "The crowd gasps and cheers! The rabbit takes a bow too."}, {"t": "Pull a sock out of your hat", "kind": "silly", "r": "The crowd giggles. A sock is not very magical."}, {"t": "Trip over your own cape", "kind": "bad", "r": "You fall flat on your face. The crowd goes quiet."}]}, {"e": "🐰", "scene": "Your rabbit will not come out of the hat for the show!", "choices": [{"t": "Offer the rabbit a carrot and ask nicely", "kind": "best", "r": "The rabbit hops out happily and the trick works perfectly!"}, {"t": "Shake the hat upside down", "kind": "silly", "r": "The rabbit holds on tight and you look very silly shaking a hat."}, {"t": "Yell at the rabbit", "kind": "bad", "r": "The rabbit hides deeper. Rabbits do not like yelling."}]}, {"e": "🪄", "scene": "Your magic wand is broken! The show starts in five minutes.", "choices": [{"t": "Fix it with tape and practise the trick slowly", "kind": "best", "r": "The wand works again — and the trick is even better than before!"}, {"t": "Use a spoon instead and call it a wand", "kind": "silly", "r": "The spoon does nothing. The audience wants a wand, not a spoon."}, {"t": "Cry and cancel the show", "kind": "bad", "r": "The crowd goes home sad. The show must go on!"}]}, {"e": "🃏", "scene": "A volunteer from the crowd picks a card. You must guess which one it is!", "choices": [{"t": "Watch carefully and remember the card they picked", "kind": "best", "r": "You name the card correctly! The crowd cannot believe their eyes!"}, {"t": "Guess every card in the deck", "kind": "silly", "r": "By the tenth guess, the crowd has gone home."}, {"t": "Peek at the card and lie about it", "kind": "bad", "r": "The volunteer saw you peek. No one claps for a peeker."}]}, {"e": "🎈", "scene": "You need to make a balloon animal, but the balloon keeps popping!", "choices": [{"t": "Blow it up gently and twist it slowly", "kind": "best", "r": "You make a perfect balloon dog! The kids love it!"}, {"t": "Blow it up as big as you can", "kind": "silly", "r": "POP! The balloon bursts and everyone jumps."}, {"t": "Give up and hand out flat balloons", "kind": "bad", "r": "Flat balloons are just sad rubber. The kids are not impressed."}]}, {"e": "✨", "scene": "You want to make sparkles appear, but the spell is not working.", "choices": [{"t": "Practise the magic words three times slowly", "kind": "best", "r": "Sparkles burst out everywhere! The stage glitters like stars!"}, {"t": "Shout the magic words as loud as you can", "kind": "silly", "r": "You scare the front row. No sparkles, just a sore throat."}, {"t": "Throw glitter at the crowd", "kind": "bad", "r": "Glitter goes everywhere — in hair, in eyes. The crowd is not happy."}]}, {"e": "🧁", "scene": "For the big finale you must make a cupcake appear from thin air!", "choices": [{"t": "Hide the cupcake in your sleeve first, then wave your wand", "kind": "best", "r": "The cupcake appears! The crowd cheers and the cupcake tastes great!"}, {"t": "Pretend the cupcake is invisible", "kind": "silly", "r": "Invisible cupcakes do not fool anyone. The crowd wants a real one."}, {"t": "Buy a cupcake and say you made it with magic", "kind": "bad", "r": "The shop bag gives you away. The crowd boos."}]}, {"e": "🎪", "scene": "The circus ringmaster asks you to perform for a huge crowd tonight.", "choices": [{"t": "Practise your best tricks and take a deep bow", "kind": "best", "r": "You are the star of the show! The ringmaster invites you back tomorrow!"}, {"t": "Do all your tricks at once", "kind": "silly", "r": "Rabbits, cards and balloons everywhere! It is a mess, not a show."}, {"t": "Hide backstage until it is over", "kind": "bad", "r": "The crowd waits and waits. The ringmaster is not pleased."}]}]};
const BEST_PTS = 20, SILLY_PTS = 5;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const BEST = Math.round(BEST_PTS * PWR);
  const SILLY = Math.round(SILLY_PTS * PWR);
  const AUTO_NEXT = options.power === 'speed';
  const order = DATA.scenes.map((s, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const S = {
    phase: 'intro', t: 0, order, idx: 0, good: 0, points: 0, hits: 0, bestPoints: 0,
    answered: false, picked: -1, result: '', resultT: 0, msg: null, msgT: 0, msgColor: '#fff', reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function scene() { return DATA.scenes[S.order[S.idx]]; }
  function choose(i) {
    if (S.phase !== 'play' || S.answered) return;
    const ch = scene().choices[i];
    S.answered = true; S.picked = i; S.result = ch.r; S.resultT = 0;
    if (ch.kind === 'best') {
      S.good++; S.hits++; S.points += BEST;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`Best choice! +${BEST}`, '#facc15');
      audio.play('badge'); fx.confetti(640, 300, 30);
    } else if (ch.kind === 'silly') {
      S.points += SILLY;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      say(`Silly, but fun! +${SILLY}`, '#a3e635');
      audio.play('point');
    } else {
      say('Oh no! That was a bad choice...', '#fca5a5');
      audio.play('aww');
    }
  }
  function advance() {
    if (S.phase !== 'play') return;
    if (S.good >= D.target || S.idx >= S.order.length - 1) { endGame(); return; }
    S.idx++; S.answered = false; S.picked = -1; S.result = ''; S.resultT = 0;
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.good >= D.target;
    say(win ? 'Magic CHAMP!' : 'STORY OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.good >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.good} GOOD CHOICES · GOAL ${D.target}`,
      stats: [`Good choices: <b>${S.good}</b>`, `Points: <b>${S.points}</b>`, `Scenes: <b>${Math.min(S.idx + 1, S.order.length)} / ${S.order.length}</b>`],
      match: { game: 'magic', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'magic') { S.labelKey = 'magic'; input.setLabels('PICK!', 'PICK!'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    if (S.answered) {
      S.resultT += dt;
      if (AUTO_NEXT && S.resultT > 1.4) advance();
    }
  }
  function wrap(ctx, text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#14532d'); bg.addColorStop(1, '#166534');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✨ Magic ✨', 640, 44);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 330, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Good choices: ${S.good}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Points: ${S.points}   Scene ${Math.min(S.idx + 1, S.order.length)} of ${S.order.length}`, 42, 66);
    const sc = scene();
    // scene panel
    ctx.fillStyle = 'rgba(255,255,255,.10)'; rrect(ctx, 60, 110, 1160, 250, 22); ctx.fill();
    ctx.font = '120px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sc.e, 190, 235);
    ctx.font = '800 27px Nunito'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    const lines = wrap(ctx, sc.scene, 860);
    lines.forEach((ln, i) => ctx.fillText(ln, 300, 190 + i * 38 - (lines.length - 1) * 10));
    ctx.fillStyle = '#fde68a'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center';
    ctx.fillText('What happens next?', 640, 330);
    // choice buttons
    sc.choices.forEach((ch, i) => {
      const y = 392 + i * 88;
      const picked = S.answered && S.picked === i;
      const dim = S.answered && !picked;
      ctx.globalAlpha = dim ? 0.45 : 1;
      let fill = 'rgba(15,23,42,.85)';
      if (picked) fill = ch.kind === 'best' ? '#16a34a' : ch.kind === 'silly' ? '#ca8a04' : '#b91c1c';
      ctx.fillStyle = fill; rrect(ctx, 140, y, 1000, 72, 18); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.15)'; rrect(ctx, 140, y, 1000, 30, 18); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 24px Nunito'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const cLines = wrap(ctx, ch.t, 940);
      cLines.forEach((ln, li) => ctx.fillText(ln, 170, y + 36 + (li - (cLines.length - 1) / 2) * 26));
      ctx.globalAlpha = 1;
      if (S.phase === 'play' && !S.answered) hit(140, y, 1000, 72, () => choose(i));
    });
    // result + next
    if (S.answered) {
      ctx.fillStyle = 'rgba(15,23,42,.9)'; rrect(ctx, 60, 656, 940, 52, 14); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.font = '800 21px Nunito'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const rLines = wrap(ctx, S.result, 900);
      rLines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, 80, 682 + (li - (rLines.slice(0, 2).length - 1) / 2) * 22));
      ctx.fillStyle = '#16a34a'; rrect(ctx, 1020, 656, 200, 52, 14); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = "28px 'Lilita One'"; ctx.textAlign = 'center';
      ctx.fillText('NEXT ➜', 1120, 683);
      hit(1020, 656, 200, 52, () => advance());
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 48, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.good} good choices`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'YOUR STORY!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__magic'] = {
    S, D,
    scene: () => scene(),
    best: () => scene().choices.findIndex(c => c.kind === 'best'),
    answer: (i) => choose(i),
    next: () => advance(),
  };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#14532d'); bg.addColorStop(1, '#166534');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✨', 640, 300);
  ctx.font = '80px serif';
  ctx.fillText('📖', 300, 520);
  ctx.fillText('✨', 980, 520);
  ctx.restore();
}

export default {
  id: 'magic',
  title: 'Magic',
  tagline: 'Learn magic tricks and cast spells',
  desc: 'Learn magic tricks and cast spells',
  music: 'menu',
  labels: { a: 'PICK!', b: 'PICK!' },
  options: [],
  howto: `<ul><li><b>Read the story scene</b>, then pick what happens next!</li><li>The <b>best choice</b> scores +20, a silly one +5, a bad one 0.</li><li>Make enough good choices to win the story!</li></ul>`,
  create,
  drawThumb,
};
