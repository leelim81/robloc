// MECHANIC: STORY — Wizard: read the scene and choose what happens next!
//   wizard Wizard 🧙 🧙 🪨 #1a2e05 #3f6212 10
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
const DATA = {"scenes": [{"e": "🧙", "scene": "Your first day at wizard school! The teacher asks you to turn a frog into a prince.", "choices": [{"t": "Read the spell book carefully, then wave your staff slowly", "kind": "best", "r": "Poof! The frog becomes a prince who thanks you and hops off to his castle."}, {"t": "Wave your staff as fast as you can", "kind": "silly", "r": "The frog becomes a frog with a crown. Close, but not a prince."}, {"t": "Shout a random spell you made up", "kind": "bad", "r": "The frog turns green with spots and croaks angrily at you."}]}, {"e": "🧪", "scene": "You are brewing a potion, but it starts bubbling over the pot!", "choices": [{"t": "Add a pinch of moonflower to calm it down", "kind": "best", "r": "The potion settles into a beautiful golden glow. Perfect potion!"}, {"t": "Stir it faster and faster", "kind": "silly", "r": "The potion explodes all over your robes. You are now purple."}, {"t": "Run away and leave it bubbling", "kind": "bad", "r": "The potion floods the whole tower. The other wizards are not happy."}]}, {"e": "🐉", "scene": "A baby dragon has moved into your tower and keeps setting your books on fire!", "choices": [{"t": "Teach the dragon to breathe tiny puffs and give it a fireproof bed", "kind": "best", "r": "The dragon becomes your best friend and guards your tower!"}, {"t": "Give the dragon an ice cream", "kind": "silly", "r": "The ice cream melts instantly. The dragon wants more ice cream."}, {"t": "Chase the dragon away with a broom", "kind": "bad", "r": "The dragon breathes fire at the broom. Now you have no broom."}]}, {"e": "🔮", "scene": "Your crystal ball shows a storm coming to the village. The villagers need help.", "choices": [{"t": "Warn the village and help them bring everything inside", "kind": "best", "r": "The village is safe when the storm comes. Everyone calls you a hero!"}, {"t": "Tell the villagers to wear rain hats", "kind": "silly", "r": "Rain hats do not stop a storm. The villagers get very wet."}, {"t": "Hide in your tower and hope it passes", "kind": "bad", "r": "The storm soaks the whole village. A wizard should help!"}]}, {"e": "📜", "scene": "You find an old spell book with a page that glows. It is a spell you have never seen.", "choices": [{"t": "Read the warning at the bottom of the page first", "kind": "best", "r": "The warning says it is a cleaning spell! Your tower has never been so tidy!"}, {"t": "Say the spell out loud right away", "kind": "silly", "r": "You accidentally turn your beard into spaghetti. It takes a week to fix."}, {"t": "Tear the page out and throw it away", "kind": "bad", "r": "The page was a gift from the oldest wizard. He is very sad."}]}, {"e": "🌙", "scene": "It is midnight and the moon is full. Your staff glows brighter than ever!", "choices": [{"t": "Use the moonlight to charge your staff with good magic", "kind": "best", "r": "Your staff shines with moonlight magic. You can help anyone now!"}, {"t": "Try to catch the moon in a jar", "kind": "silly", "r": "The moon is far too big for a jar. It stays right where it is."}, {"t": "Stay up all night and miss school", "kind": "bad", "r": "You fall asleep in class the next day. Even wizards need sleep."}]}, {"e": "🦉", "scene": "Your owl will not deliver your letters. It just sits and blinks at you.", "choices": [{"t": "Give the owl a treat and ask it nicely", "kind": "best", "r": "The owl hoots happily and flies off with all your letters!"}, {"t": "Tie the letters to the owl's feet while it sleeps", "kind": "silly", "r": "The owl wakes up and flies away with the letters still tied on. Oops."}, {"t": "Yell at the owl to hurry up", "kind": "bad", "r": "The owl blinks slowly and goes back to sleep. Owls hate yelling."}]}, {"e": "🏰", "scene": "The wizard council invites you to show them your best spell!", "choices": [{"t": "Show the spell you practised a hundred times", "kind": "best", "r": "The council claps and gives you a golden star! You are a real wizard now!"}, {"t": "Try a brand-new spell you just invented", "kind": "silly", "r": "The spell turns the council's hats into frogs. They are not amused."}, {"t": "Pretend to be sick and skip the show", "kind": "bad", "r": "The council knows you are fine. Wizards can tell."}]}]};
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
    say(win ? 'Wizard CHAMP!' : 'STORY OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.good >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.good} GOOD CHOICES · GOAL ${D.target}`,
      stats: [`Good choices: <b>${S.good}</b>`, `Points: <b>${S.points}</b>`, `Scenes: <b>${Math.min(S.idx + 1, S.order.length)} / ${S.order.length}</b>`],
      match: { game: 'wizard', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'wizard') { S.labelKey = 'wizard'; input.setLabels('PICK!', 'PICK!'); }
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
    bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    // title
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧙 Wizard 🧙', 640, 44);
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
  if (typeof window !== 'undefined') window['__wizard'] = {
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
  bg.addColorStop(0, '#1a2e05'); bg.addColorStop(1, '#3f6212');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🧙', 640, 300);
  ctx.font = '80px serif';
  ctx.fillText('📖', 300, 520);
  ctx.fillText('✨', 980, 520);
  ctx.restore();
}

export default {
  id: 'wizard',
  title: 'Wizard',
  tagline: 'Be a wizard and cast spells',
  desc: 'Be a wizard and cast spells',
  music: 'menu',
  labels: { a: 'PICK!', b: 'PICK!' },
  options: [],
  howto: `<ul><li><b>Read the story scene</b>, then pick what happens next!</li><li>The <b>best choice</b> scores +20, a silly one +5, a bad one 0.</li><li>Make enough good choices to win the story!</li></ul>`,
  create,
  drawThumb,
};
