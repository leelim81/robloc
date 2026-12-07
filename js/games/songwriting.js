// REBUILD: SPELL — Songwriting plays like the real thing.
// Songwriting 🎶 #500724 #831843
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

const WORDS = [["LOVE", "💕"], ["SONG", "🎵"], ["BEAT", "🥁"], ["STAR", "⭐"], ["DANCE", "💃"], ["MUSIC", "🎶"], ["HEART", "❤️"], ["SING", "🎤"]];

function create(env) {
  const { input, audio, fx, options } = env;
  const D = options.boost ? DIFF.boost : options.tough ? DIFF.tough : (DIFF[options.difficulty] || DIFF.rookie);
  const PWR = options.power === 'power' ? 1.5 : 1;
  const HINT = options.power === 'speed';
  const S = {
    phase: 'intro', t: 0, words: [], wi: 0, word: null, tiles: [], placed: 0,
    wordsDone: 0, points: 0, hits: 0, bestPoints: 0, shake: -1, shakeT: 0,
    msg: null, msgT: 0, msgColor: '#fff', reported: false, labelKey: null,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };
  function nextWord() {
    if (S.wi >= S.words.length) { endGame(); return; }
    const [w, pic] = S.words[S.wi];
    S.word = { w, pic };
    S.placed = 0;
    const letters = w.split('');
    const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(ch => !letters.includes(ch));
    const extra = [];
    while (extra.length < 2) { const ch = pool[(Math.random() * pool.length) | 0]; if (!extra.includes(ch)) extra.push(ch); }
    const all = letters.concat(extra);
    for (let i = all.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [all[i], all[j]] = [all[j], all[i]]; }
    S.tiles = all.map(ch => ({ ch, used: false }));
    say(`Spell the song word!`, '#fff');
  }
  function tapLetter(i) {
    if (S.phase !== 'play' || !S.word) return false;
    const tile = S.tiles[i];
    if (!tile || tile.used) return false;
    const need = S.word.w[S.placed];
    if (tile.ch === need) {
      tile.used = true; S.placed++; S.hits++;
      const pts = Math.round(5 * PWR);
      S.points += pts;
      if (S.points > S.bestPoints) S.bestPoints = S.points;
      audio.play('point');
      if (S.placed >= S.word.w.length) {
        S.wordsDone++;
        const bonus = Math.round(20 * PWR);
        S.points += bonus;
        if (S.points > S.bestPoints) S.bestPoints = S.points;
        say(`${S.word.w} — YOU WROTE A SONG! +${bonus}`, '#facc15');
        audio.play('badge'); fx.confetti(640, 380, 50);
        if (S.wordsDone >= D.target) { endGame(); return true; }
        S.wi++;
        nextWord();
      }
      return true;
    }
    S.shake = i; S.shakeT = 0.35;
    say(`Not ${tile.ch} — the next letter is ${need}!`, '#fca5a5');
    audio.play('aww');
    return false;
  }
  function nextLetter() {
    if (!S.word) return null;
    const need = S.word.w[S.placed];
    return S.tiles.findIndex(t => !t.used && t.ch === need);
  }
  function endGame() {
    if (S.phase === 'end') return;
    S.phase = 'end'; S.t = 0;
    const win = S.wordsDone >= D.target;
    say(win ? 'Songwriting CHAMP!' : 'GAME OVER', win ? '#fde68a' : '#cbd5e1');
    if (win) { fx.rain(1280, 160); audio.cheer(1.5); } else audio.play('aww');
  }
  function report() {
    const win = S.wordsDone >= D.target;
    env.end({
      outcome: win ? 'win' : 'lose',
      scoreline: `${S.wordsDone} SONGS WRITTEN · GOAL ${D.target}`,
      stats: [`Songs: <b>${S.wordsDone}</b>`, `Points: <b>${S.points}</b>`, `Letters: <b>${S.hits}</b>`],
      match: { game: 'songwriting', difficulty: options.difficulty, won: win, points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function update(dt) {
    S.t += dt; S.msgT += dt; if (S.shakeT > 0) S.shakeT -= dt;
    input.setTapMode(true);
    if (S.labelKey !== 'songwriting') { S.labelKey = 'songwriting'; input.setLabels('SPELL', 'SPELL'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (S.phase === 'intro') {
      if (S.t > 1.2) {
        S.phase = 'play'; S.t = 0;
        S.words = WORDS.slice();
        for (let i = S.words.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [S.words[i], S.words[j]] = [S.words[j], S.words[i]]; }
        S.words = S.words.slice(0, D.rounds);
        S.wi = 0;
        nextWord();
      }
      return;
    }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#500724'); bg.addColorStop(1, '#831843');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎶 Songwriting 🎶', 640, 52);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 24, 16, 340, 66, 14); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Songs: ${S.wordsDone}  (goal ${D.target})`, 42, 40);
    ctx.fillText(`Song ${Math.min(S.wi + 1, D.rounds)} of ${D.rounds}`, 42, 66);
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 916, 16, 340, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Points: ${S.points}`, 934, 40);
    ctx.fillText('Spell the word, letter by letter!', 934, 66);
    if (S.word) {
      ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.word.pic, 640, 210);
      // slots
      const n = S.word.w.length;
      const sw = 96, sg = 12, tw = n * sw + (n - 1) * sg;
      for (let i = 0; i < n; i++) {
        const x = 640 - tw / 2 + i * (sw + sg), y = 300;
        const done = i < S.placed;
        ctx.fillStyle = done ? '#4ade80' : 'rgba(255,255,255,.15)';
        rrect(ctx, x, y, sw, sw, 14); ctx.fill();
        ctx.strokeStyle = done ? '#16a34a' : 'rgba(255,255,255,.5)'; ctx.lineWidth = 3;
        rrect(ctx, x + 2, y + 2, sw - 4, sw - 4, 12); ctx.stroke();
        if (done) {
          ctx.fillStyle = '#fff'; ctx.font = "56px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(S.word.w[i], x + sw / 2, y + sw / 2 + 2);
        } else if (i === S.placed) {
          ctx.fillStyle = '#facc15'; ctx.font = '900 40px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('?', x + sw / 2, y + sw / 2);
        }
      }
      // tiles
      const tn = S.tiles.length;
      const tw2 = 96, tg2 = 14, ttw = tn * tw2 + (tn - 1) * tg2;
      const needIdx = HINT ? nextLetter() : -1;
      for (let i = 0; i < tn; i++) {
        const tile = S.tiles[i];
        const x = 640 - ttw / 2 + i * (tw2 + tg2), y = 460;
        const shakeX = (S.shake === i && S.shakeT > 0) ? Math.sin(S.shakeT * 60) * 8 : 0;
        if (tile.used) {
          ctx.fillStyle = 'rgba(255,255,255,.08)'; rrect(ctx, x, y, tw2, tw2, 14); ctx.fill();
          continue;
        }
        ctx.fillStyle = needIdx === i ? '#facc15' : '#fff';
        rrect(ctx, x + shakeX, y, tw2, tw2, 14); ctx.fill();
        ctx.strokeStyle = needIdx === i ? '#eab308' : '#e2e8f0'; ctx.lineWidth = 3;
        rrect(ctx, x + shakeX + 2, y + 2, tw2 - 4, tw2 - 4, 12); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.font = "56px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tile.ch, x + shakeX + tw2 / 2, y + tw2 / 2 + 2);
        if (S.phase === 'play') hit(x, y, tw2, tw2, () => tapLetter(i));
      }
      ctx.fillStyle = '#fff'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center';
      ctx.fillText(`Spell it: ${S.word.w.split('').map((ch, i) => (i < S.placed ? ch : '_')).join(' ')}`, 640, 620);
    }
    fx.draw(ctx);
    if (S.msg && S.msgT < 1.4 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 330, S.msgT, { size: 48, color: S.msgColor, glow: '#831843' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 330, S.t, { size: 88, sub: `${S.wordsDone} songs written · ${S.points} points`, color: S.msgColor, glow: '#831843' });
    if (S.phase === 'intro') drawBanner(ctx, 'Songwriting!', 640, 330, S.t, { size: 96, color: '#fde68a', glow: '#831843' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window['__songwriting'] = { S, D, WORDS, tapLetter, nextLetter, word: () => S.word, tiles: () => S.tiles };
  audio.setCrowd(0.12);
  return { update, draw };
}
// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#500724'); bg.addColorStop(1, '#831843');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.font = '150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🎶', 640, 260);
  for (let i = 0; i < 4; i++) {
    const x = 440 + i * 110, y = 450;
    ctx.fillStyle = i < 2 ? '#4ade80' : 'rgba(255,255,255,.15)'; rrect(ctx, x, y, 96, 96, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = "56px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('LOVE'[i], x + 48, y + 50);
  }
  ctx.restore();
}

export default {
  id: 'songwriting',
  title: 'Songwriting',
  tagline: 'Write songs',
  desc: 'Write songs',
  music: 'menu',
  labels: { a: 'SPELL', b: 'SPELL' },
  options: [],
  howto: `<ul><li><b>Write a real song word!</b> A picture shows you the word — now spell it with the letter tiles.</li><li><b>Tap the letters in order</b> — each right letter is 5 points. Tap a wrong letter and it shakes no!</li><li>Finish the whole word for a 20-point song bonus. Write enough songs to reach the goal!</li></ul>`,
  create,
  drawThumb,
};
