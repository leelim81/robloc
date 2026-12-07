// TEMPLATE: STORY — write a diary.
// Parameterized by:
//   diary Diary 📔 #0f172a #334155 Write a diary
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const GAME_ID = 'diary';
const TITLE = 'Diary';
const EMOJI = '📔';
const C1 = '#0f172a';
const C2 = '#334155';
const DIFF = {
  rookie: { target: 250, time: 60, steps: 4 },
  pro: { target: 300, time: 55, steps: 5 },
  legend: { target: 350, time: 50, steps: 5 },
  boost: { target: 200, time: 65, steps: 4 },
  tough: { target: 400, time: 45, steps: 6 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SCENES = [{"s": "Today you found a lost puppy in the park. What do you write in your diary?", "c": [{"t": "Write how you helped it find its home — and how happy that felt!", "p": 20, "r": "A happy ending for the puppy!"}, {"t": "Draw the puppy wearing a superhero cape!", "p": 5, "r": "Super Puppy to the rescue!"}, {"t": "Write that you walked past and did nothing.", "p": 0, "r": "A sad, empty page."}]}, {"s": "Your best friend is sad today. What do you do?", "c": [{"t": "Sit with them, listen, and share your snack!", "p": 20, "r": "Your friend smiles again!"}, {"t": "Tell them your funniest joke!", "p": 5, "r": "They laugh so hard milk comes out!"}, {"t": "Pretend you did not notice.", "p": 0, "r": "Your friend feels alone."}]}, {"s": "You practised all week and finally scored a goal!", "c": [{"t": "Write about all the practise that made it happen!", "p": 20, "r": "Practise really does pay off!"}, {"t": "Draw the ball with a big smile on it!", "p": 5, "r": "The happiest ball ever!"}, {"t": "Say it was just luck.", "p": 0, "r": "You forget how hard you worked."}]}, {"s": "You broke your mum's favourite vase by accident.", "c": [{"t": "Tell the truth and help clean it up!", "p": 20, "r": "Mum hugs you — honesty wins!"}, {"t": "Glue it back and add glitter so it looks fancy!", "p": 5, "r": "The fanciest vase ever!"}, {"t": "Blame it on the cat.", "p": 0, "r": "The cat looks very confused."}]}, {"s": "You tried a new food today and it was yummy!", "c": [{"t": "Write down the name so you can ask for it again!", "p": 20, "r": "You will taste it again soon!"}, {"t": "Give the food a funny nickname!", "p": 5, "r": "Sir Yummy the Third!"}, {"t": "Forget all about it.", "p": 0, "r": "You never remember its name."}]}, {"s": "It rained all day and you could not go outside.", "c": [{"t": "Write about the fun games you played inside instead!", "p": 20, "r": "A cosy, happy day!"}, {"t": "Draw a rain monster and a sunshine hero!", "p": 5, "r": "The sunshine hero wins!"}, {"t": "Write that the day was ruined.", "p": 0, "r": "A grey, grumpy page."}]}, {"s": "You read a whole book by yourself for the first time!", "c": [{"t": "Write your favourite part so you never forget it!", "p": 20, "r": "A reader is born!"}, {"t": "Give yourself a gold star on the page!", "p": 5, "r": "Shiny gold star!"}, {"t": "Say the book was boring.", "p": 0, "r": "You forget the story."}]}, {"s": "Tomorrow is your birthday! How do you feel?", "c": [{"t": "Write your wishes and thank everyone you love!", "p": 20, "r": "The best birthday ever!"}, {"t": "Draw a cake as tall as a tower!", "p": 5, "r": "A very tall, very yummy cake!"}, {"t": "Worry that nobody will remember.", "p": 0, "r": "A worried, wobbly page."}]}];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  // Superpowers: Speed = 50% more time (or slower movement); Power = 1.5x points.
  const TIME = D.time * (options.power === 'speed' ? 1.5 : 1);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const S = {
    phase: 'intro', t: 0, timeLeft: TIME, points: 0, hits: 0, bestPoints: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, scene: null, choices: [], shown: 0, good: 0, picked: -1, nextT: 0, deck: [], result: ''
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  const addPts = (n, x, y) => {
    const v = Math.max(0, Math.round(n * PWR));
    S.points += v;
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    if (x !== undefined) fx.text(`+${v}`, x, y, { color: '#4ade80', size: 30 });
    return v;
  };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function wrapText(ctx, text, x, y, maxW, lh, size) {
    ctx.font = `800 ${size}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const words = text.split(' '); let line = ''; let yy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; }
      else line = test;
    }
    ctx.fillText(line, x, yy);
    return yy;
  }
  function nextScene() {
    if (!S.deck || S.deck.length === 0) S.deck = shuffle(SCENES.map((_, i) => i));
    const sc = SCENES[S.deck.pop()];
    S.scene = sc; S.choices = shuffle(sc.c.slice()); S.picked = -1; S.shown++; S.result = ''; S.nextT = 0;
  }
  function choose(i) {
    if (S.phase !== 'play' || S.picked >= 0 || !S.choices[i]) return false;
    const c = S.choices[i]; S.picked = i;
    if (c.p >= 20) { S.good++; S.hits++; addPts(c.p, 640, 200); say('Great choice!', '#a3e635'); audio.play('badge'); fx.confetti(640, 300, 20); }
    else if (c.p > 0) { S.hits++; addPts(c.p, 640, 200); say('Silly but fun!', '#fde68a'); audio.play('point'); }
    else { say('Oh no!', '#fca5a5'); audio.play('aww'); }
    S.result = c.r; S.nextT = 1.6;
    return true;
  }
  function endGame() {
    S.phase = 'end'; S.t = 0;
    const win = S.points >= D.target;
    say(win ? `${TITLE} CHAMP!` : 'TIME UP!', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play('aww');
  }
  function report() {
    const win = S.points >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.points} POINTS · GOAL ${D.target}`,
      stats: [`Points: <b>${S.points}</b>`, `Great choices: <b>${S.good}</b>`, `Scenes: <b>${S.shown}</b>`],
      match: { game: GAME_ID, difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; nextScene(); } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase !== 'play') return;
    S.timeLeft -= dt;
    if (S.picked >= 0) { S.nextT -= dt; if (S.nextT <= 0) nextScene(); }
    if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(); }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, C1); bg.addColorStop(1, C2);
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${EMOJI} ${TITLE} ${EMOJI}`, 640, 52);
    // HUD
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Score: ${S.points}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Time: ${Math.ceil(S.timeLeft)}s`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Great: ${S.good} · Scene ${S.shown}`, 934, 40);
    const prog = clamp(1 - S.timeLeft / TIME, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(ctx, 934, 58, 304, 10, 5); ctx.fill();
    ctx.fillStyle = '#4ade80'; rrect(ctx, 934, 58, 304 * prog, 10, 5); ctx.fill();
    if (S.scene) {
      ctx.fillStyle = 'rgba(255,255,255,.14)'; rrect(ctx, 140, 110, 1000, 190, 24); ctx.fill();
      ctx.fillStyle = '#fff';
      wrapText(ctx, S.scene.s, 640, 150, 940, 34, 25);
      ctx.fillStyle = '#fde68a'; ctx.font = "30px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('What happens next?', 640, 268);
      for (let i = 0; i < S.choices.length; i++) {
        const c = S.choices[i]; const y = 330 + i * 86;
        let col = 'rgba(255,255,255,.95)';
        if (S.picked === i) col = c.p >= 20 ? '#4ade80' : (c.p > 0 ? '#fde68a' : '#f87171');
        else if (S.picked >= 0) col = 'rgba(255,255,255,.55)';
        ctx.fillStyle = col; rrect(ctx, 180, y, 920, 70, 16); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = '800 22px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(c.t, 640, y + 36);
        if (S.phase === 'play' && S.picked < 0) hit(180, y, 920, 70, () => choose(i));
      }
      if (S.picked >= 0 && S.result) {
        ctx.fillStyle = '#fff'; ctx.font = '800 22px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(S.result, 640, 620);
      }
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.2 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.points} points`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, `${TITLE}!`, 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__diary'] = { S, D, choose, nextScene };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, C1); bg.addColorStop(1, C2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(255,255,255,.9)'; rrect(ctx, 340, 220, 600, 320, 20); ctx.fill();
  ctx.fillStyle = '#0f172a'; ctx.font = '900 34px Nunito'; ctx.textAlign = 'center';
  ctx.fillText('Once upon', 640, 320); ctx.fillText('a time...', 640, 380);
  ctx.font = '180px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI, 640, 330);
  ctx.restore();
}


export default {
  id: GAME_ID,
  title: TITLE,
  tagline: "Write a diary",
  desc: "Write a diary",
  music: 'menu',
  labels: { a: 'TAP!', b: 'TAP!' },
  options: [],
  howto: `<ul><li>Read the scene, then pick <b>what happens next</b>!</li><li>The kindest, smartest choice scores <b>+20</b>, a silly one <b>+5</b>, a bad one 0.</li><li>Tap a choice to see what happens, then the next scene begins. Reach the goal before time runs out!</li></ul>`,
  create,
  drawThumb,
};
