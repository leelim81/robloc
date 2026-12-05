// ROBLOC Chess: REAL chess — you are White, the computer is Black.
// Tap one of your white pieces to see where it can go (glowing squares),
// then tap a glowing square to move. Checkmate the black king to win!
// Full rules: pawn double step, captures, en passant, promotion to queen,
// castling, check, checkmate and stalemate. 40 full moves max — then the
// side that captured more material wins (equal = draw).
import { rrect } from '../art.js';
import { drawBanner } from '../fx.js';

const DIFF = {
  rookie: { target: 250 },
  pro: { target: 300 },
  legend: { target: 350 },
  boost: { target: 200 },
  tough: { target: 400 },
};
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0, P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
const GLYPH = { P: '♙', N: '♘', B: '♗', R: '♖', Q: '♕', K: '♔', p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
const BX = 384, BY = 104, SQ = 64;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const isWhite = pc => !!pc && pc >= 'A' && pc <= 'Z';
const isBlack = pc => !!pc && pc >= 'a' && pc <= 'z';
const cloneBoard = b => b.map(row => row.slice());
const sqName = (r, c) => 'abcdefgh'[c] + (8 - r);

function startBoard() {
  const b = Array.from({ length: 8 }, () => Array(8).fill(null));
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  for (let c = 0; c < 8; c++) { b[0][c] = back[c]; b[1][c] = 'p'; b[6][c] = 'P'; b[7][c] = back[c].toUpperCase(); }
  return b;
}

// ---------- chess rules (pure functions on a board) ----------
function isAttacked(b, r, c, by) {
  // Pawns: a white pawn on (r+1, c±1) attacks (r, c); a black pawn on (r-1, c±1).
  if (by === 'w') {
    if (r + 1 < 8 && c - 1 >= 0 && b[r + 1][c - 1] === 'P') return true;
    if (r + 1 < 8 && c + 1 < 8 && b[r + 1][c + 1] === 'P') return true;
  } else {
    if (r - 1 >= 0 && c - 1 >= 0 && b[r - 1][c - 1] === 'p') return true;
    if (r - 1 >= 0 && c + 1 < 8 && b[r - 1][c + 1] === 'p') return true;
  }
  const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (const [dr, dc] of KN) {
    const rr = r + dr, cc = c + dc;
    if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
    if (b[rr][cc] === (by === 'w' ? 'N' : 'n')) return true;
  }
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
    if (b[rr][cc] === (by === 'w' ? 'K' : 'k')) return true;
  }
  const slide = (dirs, pieces) => {
    for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const pc = b[rr][cc];
        if (pc) { if (pieces.includes(pc)) return true; break; } // blocked: next ray
        rr += dr; cc += dc;
      }
    }
    return false;
  };
  if (slide([[-1, 0], [1, 0], [0, -1], [0, 1]], by === 'w' ? ['R', 'Q'] : ['r', 'q'])) return true;
  if (slide([[-1, -1], [-1, 1], [1, -1], [1, 1]], by === 'w' ? ['B', 'Q'] : ['b', 'q'])) return true;
  return false;
}
function kingPos(b, color) {
  const k = color === 'w' ? 'K' : 'k';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === k) return { r, c };
  return null;
}
function isInCheck(b, color) {
  const k = kingPos(b, color);
  return !!k && isAttacked(b, k.r, k.c, color === 'w' ? 'b' : 'w');
}
function applyMoveTo(b, m) {
  const pc = b[m.from.r][m.from.c];
  b[m.from.r][m.from.c] = null;
  if (m.ep) b[m.from.r][m.to.c] = null; // en passant takes the pawn beside
  if (m.castle === 'K') { b[7][5] = b[7][7]; b[7][7] = null; }
  if (m.castle === 'Q') { b[7][3] = b[7][0]; b[7][0] = null; }
  if (m.castle === 'k') { b[0][5] = b[0][7]; b[0][7] = null; }
  if (m.castle === 'q') { b[0][3] = b[0][0]; b[0][0] = null; }
  b[m.to.r][m.to.c] = m.promo ? (pc === 'P' ? 'Q' : 'q') : pc;
}
function pawnMoves(b, r, c, dir, startRow, promoRow, ep, moves) {
  const pc = b[r][c];
  const enemy = dir === -1 ? isBlack : isWhite;
  const oneR = r + dir;
  if (oneR >= 0 && oneR < 8 && !b[oneR][c]) {
    moves.push({ from: { r, c }, to: { r: oneR, c }, piece: pc, captured: null, promo: oneR === promoRow });
    if (r === startRow) {
      const twoR = r + 2 * dir;
      if (!b[twoR][c]) moves.push({ from: { r, c }, to: { r: twoR, c }, piece: pc, captured: null });
    }
  }
  for (const dc of [-1, 1]) {
    const cc = c + dc;
    if (cc < 0 || cc > 7 || oneR < 0 || oneR > 7) continue;
    const target = b[oneR][cc];
    if (target && enemy(target)) {
      moves.push({ from: { r, c }, to: { r: oneR, c: cc }, piece: pc, captured: target, promo: oneR === promoRow });
    }
    if (ep && ep.r === oneR && ep.c === cc) {
      moves.push({ from: { r, c }, to: { r: oneR, c: cc }, piece: pc, captured: dir === -1 ? 'p' : 'P', ep: true });
    }
  }
}
function slideMoves(b, r, c, dirs, moves) {
  const pc = b[r][c];
  const enemy = isWhite(pc) ? isBlack : isWhite;
  for (const [dr, dc] of dirs) {
    let rr = r + dr, cc = c + dc;
    while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
      const target = b[rr][cc];
      if (!target) { moves.push({ from: { r, c }, to: { r: rr, c: cc }, piece: pc, captured: null }); }
      else { if (enemy(target)) moves.push({ from: { r, c }, to: { r: rr, c: cc }, piece: pc, captured: target }); break; }
      rr += dr; cc += dc;
    }
  }
}
function pseudoMoves(b, color, castling, ep) {
  const moves = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const pc = b[r][c];
    if (!pc) continue;
    if (color === 'w' && !isWhite(pc)) continue;
    if (color === 'b' && !isBlack(pc)) continue;
    const kind = pc.toLowerCase();
    if (kind === 'p') {
      pawnMoves(b, r, c, color === 'w' ? -1 : 1, color === 'w' ? 6 : 1, color === 'w' ? 0 : 7, ep, moves);
    } else if (kind === 'n') {
      const enemy = color === 'w' ? isBlack : isWhite;
      for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const target = b[rr][cc];
        if (!target || enemy(target)) moves.push({ from: { r, c }, to: { r: rr, c: cc }, piece: pc, captured: target || null });
      }
    } else if (kind === 'b') {
      slideMoves(b, r, c, [[-1, -1], [-1, 1], [1, -1], [1, 1]], moves);
    } else if (kind === 'r') {
      slideMoves(b, r, c, [[-1, 0], [1, 0], [0, -1], [0, 1]], moves);
    } else if (kind === 'q') {
      slideMoves(b, r, c, [[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]], moves);
    } else if (kind === 'k') {
      const enemy = color === 'w' ? isBlack : isWhite;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const target = b[rr][cc];
        if (!target || enemy(target)) moves.push({ from: { r, c }, to: { r: rr, c: cc }, piece: pc, captured: target || null });
      }
      // Castling: king and rook unmoved, squares between empty, king not in
      // check and not crossing an attacked square.
      const foe = color === 'w' ? 'b' : 'w';
      const row = color === 'w' ? 7 : 0;
      if (r === row && c === 4 && !isAttacked(b, row, 4, foe)) {
        if (castling[color === 'w' ? 'K' : 'k'] && b[row][7] === (color === 'w' ? 'R' : 'r') && !b[row][5] && !b[row][6]
          && !isAttacked(b, row, 5, foe) && !isAttacked(b, row, 6, foe)) {
          moves.push({ from: { r, c }, to: { r: row, c: 6 }, piece: pc, captured: null, castle: color === 'w' ? 'K' : 'k' });
        }
        if (castling[color === 'w' ? 'Q' : 'q'] && b[row][0] === (color === 'w' ? 'R' : 'r') && !b[row][3] && !b[row][2] && !b[row][1]
          && !isAttacked(b, row, 3, foe) && !isAttacked(b, row, 2, foe)) {
          moves.push({ from: { r, c }, to: { r: row, c: 2 }, piece: pc, captured: null, castle: color === 'w' ? 'Q' : 'q' });
        }
      }
    }
  }
  return moves;
}
// A move is legal only if it does not leave your own king in check.
function legalMoves(b, color, castling, ep) {
  const out = [];
  for (const m of pseudoMoves(b, color, castling, ep)) {
    const nb = cloneBoard(b);
    applyMoveTo(nb, m);
    if (!isInCheck(nb, color)) out.push(m);
  }
  return out;
}
function chooseCpuMove(moves, b, mode) {
  if (!moves.length) return null;
  if (mode === 'boost') return moves[(Math.random() * moves.length) | 0]; // very weak: any move
  const caps = moves.filter(m => m.captured);
  if (mode === 'rookie' || mode === 'pro') {
    if (caps.length && Math.random() < 0.5) return caps[(Math.random() * caps.length) | 0];
    return moves[(Math.random() * moves.length) | 0];
  }
  // legend / tough: take the best piece, prefer giving check, prefer promotion.
  let best = null, bestScore = -1e9;
  for (const m of moves) {
    let sc = (m.captured ? VAL[m.captured] * 10 : 0) + Math.random() * 2;
    if (m.promo) sc += 80;
    if (m.castle) sc += 2;
    const nb = cloneBoard(b);
    applyMoveTo(nb, m);
    if (isInCheck(nb, 'w')) sc += 5;
    if (sc > bestScore) { bestScore = sc; best = m; }
  }
  return best;
}

// ---------- game ----------
function create(env) {
  const { input, audio, fx, options } = env;
  const MODE = options.boost ? 'boost' : options.tough ? 'tough' : (options.difficulty || 'rookie');
  const D = DIFF[MODE] || DIFF.rookie;
  const S = {
    phase: 'intro', t: 0, cpuT: 0, msg: null, msgT: 0, msgColor: '#fff',
    board: startBoard(), turn: 'w',
    castling: { K: true, Q: true, k: true, q: true }, ep: null,
    fullmove: 1, selected: null, legal: [], lastMove: null, lastMoveText: '',
    check: false, points: 0, hits: 0, bestPoints: 0,
    capturedW: [], capturedB: [], capValW: 0, capValB: 0,
    result: null, resultText: '', reported: false,
  };
  let hits = [];
  const say = (msg, color = '#fff') => { S.msg = msg; S.msgColor = color; S.msgT = 0; };

  function doMove(m) {
    const b = S.board;
    const pc = b[m.from.r][m.from.c];
    if (m.captured) {
      if (S.turn === 'w') {
        S.capturedW.push(m.captured); S.capValW += VAL[m.captured];
        S.hits++; S.points += VAL[m.captured] * 10;
        if (S.points > S.bestPoints) S.bestPoints = S.points;
      } else {
        S.capturedB.push(m.captured); S.capValB += VAL[m.captured];
      }
    }
    applyMoveTo(b, m);
    if (pc === 'K') { S.castling.K = false; S.castling.Q = false; }
    if (pc === 'k') { S.castling.k = false; S.castling.q = false; }
    if (pc === 'R') { if (m.from.r === 7 && m.from.c === 0) S.castling.Q = false; if (m.from.r === 7 && m.from.c === 7) S.castling.K = false; }
    if (pc === 'r') { if (m.from.r === 0 && m.from.c === 0) S.castling.q = false; if (m.from.r === 0 && m.from.c === 7) S.castling.k = false; }
    if (m.captured === 'R') { if (m.to.r === 7 && m.to.c === 0) S.castling.Q = false; if (m.to.r === 7 && m.to.c === 7) S.castling.K = false; }
    if (m.captured === 'r') { if (m.to.r === 0 && m.to.c === 0) S.castling.q = false; if (m.to.r === 0 && m.to.c === 7) S.castling.k = false; }
    S.ep = (pc.toLowerCase() === 'p' && Math.abs(m.to.r - m.from.r) === 2)
      ? { r: (m.from.r + m.to.r) / 2, c: m.from.c } : null;
    S.lastMove = { from: { ...m.from }, to: { ...m.to } };
    S.lastMoveText = (S.turn === 'w' ? 'You: ' : 'Black: ') + sqName(m.from.r, m.from.c) + ' → ' + sqName(m.to.r, m.to.c)
      + (m.captured ? ' ✕' : '') + (m.promo ? ' = Q!' : '') + (m.castle ? ' (castle!)' : '');
    S.selected = null; S.legal = [];
    S.turn = S.turn === 'w' ? 'b' : 'w';
    if (S.turn === 'w') S.fullmove++;
    S.check = isInCheck(b, S.turn);
  }
  // After any move: mate / stalemate / 40-move limit. Returns true if the game ended.
  function checkEnd() {
    const moves = legalMoves(S.board, S.turn, S.castling, S.ep);
    if (moves.length === 0) {
      if (S.check) endGame(S.turn === 'b' ? 'win' : 'lose', 'Checkmate!');
      else endGame('draw', 'Stalemate!');
      return true;
    }
    if (S.fullmove > 40) {
      if (S.capValW > S.capValB) endGame('win', 'You captured more!');
      else if (S.capValB > S.capValW) endGame('lose', 'Black captured more!');
      else endGame('draw', 'Even game!');
      return true;
    }
    return false;
  }
  function endGame(result, text) {
    S.phase = 'end'; S.t = 0;
    S.result = result; S.resultText = text;
    if (result === 'win') S.points += 400; // win bonus — a win always beats the goal
    if (S.points > S.bestPoints) S.bestPoints = S.points;
    say(result === 'win' ? 'CHECKMATE! YOU WIN! 🏆' : result === 'draw' ? 'DRAW!' : 'CHECKMATE! BLACK WINS',
      result === 'win' ? '#fde68a' : result === 'draw' ? '#fde68a' : '#cbd5e1');
    if (result === 'win') { fx.rain(1280, 160); audio.cheer(1.5); }
    else audio.play(result === 'draw' ? 'draw' : 'aww');
  }
  function report() {
    const win = S.result === 'win';
    env.end({
      outcome: S.result,
      scoreline: `${S.points} POINTS · ${S.resultText.toUpperCase()}`,
      stats: [`Points: <b>${S.points}</b>`, `Captured: <b>${S.hits}</b> pieces`, `Moves: <b>${S.fullmove - 1}</b>`],
      match: { game: 'chess', difficulty: options.difficulty, won: win, draw: S.result === 'draw', points: S.points, hits: S.hits, bestPoints: S.bestPoints },
    });
  }
  function doPlayerMove(m) {
    doMove(m);
    audio.play('point');
    if (m.captured) { say('Captured! +' + (VAL[m.captured] * 10), '#facc15'); audio.play('badge'); }
    else if (S.check) say('Check!', '#f87171');
    if (!checkEnd()) { S.phase = 'cpu'; S.cpuT = 0; }
  }
  function cpuMoveNow() {
    if (S.phase !== 'cpu') return;
    const moves = legalMoves(S.board, 'b', S.castling, S.ep);
    if (!moves.length) { checkEnd(); return; }
    const m = chooseCpuMove(moves, S.board, MODE);
    if (!m) { checkEnd(); return; }
    doMove(m);
    if (S.check) say('Check! Protect your king!', '#f87171');
    if (!checkEnd()) { S.phase = 'play'; S.t = 0; }
  }
  function handleBoardTap(x, y) {
    if (S.phase !== 'play') return;
    const c = Math.floor((x - BX) / SQ), r = Math.floor((y - BY) / SQ);
    if (r < 0 || r > 7 || c < 0 || c > 7) return;
    const pc = S.board[r][c];
    if (S.selected) {
      const m = S.legal.find(m => m.to.r === r && m.to.c === c);
      if (m) { doPlayerMove(m); return; }
    }
    if (pc && isWhite(pc)) {
      if (S.selected && S.selected.r === r && S.selected.c === c) { S.selected = null; S.legal = []; }
      else {
        S.selected = { r, c };
        S.legal = legalMoves(S.board, 'w', S.castling, S.ep).filter(m => m.from.r === r && m.from.c === c);
        audio.play('tick');
      }
    } else { S.selected = null; S.legal = []; }
  }
  // Test hook: drive a move ('e2' style or {r,c}), force the computer move,
  // or load a custom position (board of piece codes, turn 'w'/'b').
  function parseSq(s) {
    if (s && typeof s === 'object') return s;
    const c = 'abcdefgh'.indexOf(s[0]);
    return { r: 8 - parseInt(s[1], 10), c };
  }
  function driveMove(from, to) {
    if (S.phase !== 'play') return false;
    const f = parseSq(from), t = parseSq(to);
    const m = legalMoves(S.board, 'w', S.castling, S.ep)
      .find(m => m.from.r === f.r && m.from.c === f.c && m.to.r === t.r && m.to.c === t.c);
    if (!m) return false;
    doPlayerMove(m);
    return true;
  }
  function loadPosition(b, turn, opts = {}) {
    S.board = b.map(row => row.slice());
    S.turn = turn || 'w';
    S.castling = opts.castling || { K: false, Q: false, k: false, q: false };
    S.ep = opts.ep || null; S.selected = null; S.legal = []; S.lastMove = null; S.lastMoveText = '';
    S.check = isInCheck(S.board, S.turn);
    S.phase = 'play'; S.t = 0;
    checkEnd(); // e.g. a loaded stalemate / mate position ends at once
  }

  function update(dt) {
    S.t += dt; S.msgT += dt;
    input.setTapMode(true);
    if (S.labelKey !== 'chess') { S.labelKey = 'chess'; input.setLabels('MOVE', 'MOVE'); }
    for (const t of input.taps) for (let k = hits.length - 1; k >= 0; k--) {
      const h = hits[k];
      if (t.x >= h.x && t.x <= h.x + h.w && t.y >= h.y && t.y <= h.y + h.h) { h.fn(t); break; }
    }
    if (input.a.pressed || input.b.pressed) { S.selected = null; S.legal = []; }
    if (S.phase === 'intro') { if (S.t > 1.5) { S.phase = 'play'; S.t = 0; } return; }
    if (S.phase === 'end') { if (!S.reported) { S.reported = true; report(); } return; }
    if (S.phase === 'cpu') {
      S.cpuT += dt;
      if (S.cpuT > 0.8) cpuMoveNow();
    }
  }

  function drawPiece(ctx, pc, x, y) {
    ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (isWhite(pc)) { ctx.lineWidth = 4; ctx.strokeStyle = '#1f2937'; ctx.strokeText(GLYPH[pc], x, y); ctx.fillStyle = '#ffffff'; }
    else { ctx.lineWidth = 3; ctx.strokeStyle = '#f8fafc'; ctx.strokeText(GLYPH[pc], x, y); ctx.fillStyle = '#1f2937'; }
    ctx.fillText(GLYPH[pc], x, y);
  }
  function drawCapturedRow(ctx, pieces, x, y, maxW) {
    ctx.font = '28px serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let px = x;
    for (const pc of pieces) {
      if (px > x + maxW) break;
      if (isWhite(pc)) { ctx.lineWidth = 3; ctx.strokeStyle = '#1f2937'; ctx.strokeText(GLYPH[pc], px + 12, y); ctx.fillStyle = '#fff'; }
      else { ctx.lineWidth = 2; ctx.strokeStyle = '#f8fafc'; ctx.strokeText(GLYPH[pc], px + 12, y); ctx.fillStyle = '#1f2937'; }
      ctx.fillText(GLYPH[pc], px + 12, y);
      px += 26;
    }
  }
  function draw(ctx, view) {
    hits = [];
    const x0 = -view.ox, y0 = -view.oy;
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + view.H);
    bg.addColorStop(0, '#451a03'); bg.addColorStop(1, '#7c2d12');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, view.W, view.H);
    ctx.fillStyle = '#f8fafc'; ctx.font = "34px 'Lilita One'"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('♟️ Chess ♟️', 640, 54);
    // board frame
    ctx.fillStyle = '#78350f'; rrect(ctx, BX - 10, BY - 10, 512 + 20, 512 + 20, 14); ctx.fill();
    // squares
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f0d9b5' : '#b58863';
      ctx.fillRect(BX + c * SQ, BY + r * SQ, SQ, SQ);
    }
    // last move
    if (S.lastMove) {
      ctx.fillStyle = 'rgba(147,197,253,.45)';
      ctx.fillRect(BX + S.lastMove.from.c * SQ, BY + S.lastMove.from.r * SQ, SQ, SQ);
      ctx.fillRect(BX + S.lastMove.to.c * SQ, BY + S.lastMove.to.r * SQ, SQ, SQ);
    }
    // selected square + legal targets
    if (S.selected) {
      ctx.fillStyle = 'rgba(250,204,21,.65)';
      ctx.fillRect(BX + S.selected.c * SQ, BY + S.selected.r * SQ, SQ, SQ);
      for (const m of S.legal) {
        const cx = BX + m.to.c * SQ + SQ / 2, cy = BY + m.to.r * SQ + SQ / 2;
        if (m.captured) {
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(22,163,74,.85)';
          ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // king in check: red ring
    if (S.check) {
      const k = kingPos(S.board, S.turn);
      if (k) {
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(BX + k.c * SQ + SQ / 2, BY + k.r * SQ + SQ / 2, 30, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // pieces
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const pc = S.board[r][c];
      if (pc) drawPiece(ctx, pc, BX + c * SQ + SQ / 2, BY + r * SQ + SQ / 2 + 2);
    }
    // coordinates
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '800 16px Nunito';
    for (let c = 0; c < 8; c++) ctx.fillText('abcdefgh'[c], BX + c * SQ + SQ / 2, BY + 512 + 22);
    for (let r = 0; r < 8; r++) ctx.fillText(String(8 - r), BX - 20, BY + r * SQ + SQ / 2);
    // tap the whole board
    if (S.phase === 'play') hit(BX, BY, 512, 512, t => handleBoardTap(t.x, t.y));
    // left panel: you
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 32, 104, 320, 300, 18); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fde68a'; ctx.font = "26px 'Lilita One'";
    ctx.fillText('YOU · WHITE', 56, 138);
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(`Move ${S.fullmove} of 40`, 56, 174);
    ctx.fillText(`Points: ${S.points}  (goal ${D.target})`, 56, 204);
    ctx.fillText('You captured:', 56, 236);
    drawCapturedRow(ctx, S.capturedW, 56, 264, 270);
    const diff = S.capValW - S.capValB;
    ctx.fillStyle = diff > 0 ? '#4ade80' : diff < 0 ? '#f87171' : '#cbd5e1';
    ctx.fillText(diff > 0 ? `You are up +${diff}!` : diff < 0 ? `Black is up +${-diff}` : 'Even game', 56, 300);
    ctx.fillStyle = S.check && S.turn === 'w' ? '#f87171' : '#fff';
    ctx.font = '900 20px Nunito';
    ctx.fillText(S.phase === 'cpu' ? 'Black is thinking…' : S.check && S.turn === 'w' ? 'CHECK! Protect your king!' : S.phase === 'play' ? 'Your move!' : 'Get ready…', 56, 336);
    if (S.check && S.turn === 'w') {
      ctx.fillStyle = '#dc2626'; rrect(ctx, 56, 352, 130, 34, 10); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 20px Nunito'; ctx.fillText('⚠ CHECK!', 72, 370);
    }
    // right panel: black
    ctx.fillStyle = 'rgba(15,23,42,.85)'; rrect(ctx, 928, 104, 320, 300, 18); ctx.fill();
    ctx.fillStyle = '#fca5a5'; ctx.font = "26px 'Lilita One'";
    ctx.fillText('BLACK', 952, 138);
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText('Black captured:', 952, 174);
    drawCapturedRow(ctx, S.capturedB, 952, 202, 270);
    ctx.fillText('Last move:', 952, 250);
    ctx.font = '800 18px Nunito'; ctx.fillStyle = '#fde68a';
    ctx.fillText(S.lastMoveText || '—', 952, 278);
    ctx.fillStyle = '#fff'; ctx.font = '900 19px Nunito';
    ctx.fillText(S.check && S.turn === 'b' ? 'Black is in check!' : S.phase === 'cpu' ? 'Black is thinking…' : 'Black is waiting…', 952, 322);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '800 17px Nunito';
    ctx.fillText('Checkmate the black king', 952, 360);
    ctx.fillText('to win the game!', 952, 384);
    fx.draw(ctx);
    // bottom hint
    if (S.phase === 'play' && S.fullmove === 1 && S.t < 6) {
      ctx.font = '800 17px Nunito';
      const text = 'Tap one of your white pieces, then tap a glowing square to move!';
      const w = ctx.measureText(text).width + 40;
      ctx.fillStyle = 'rgba(15,23,42,.8)'; rrect(ctx, 640 - w / 2, 636, w, 34, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 640, 653);
    }
    if (S.msg && S.msgT < 1.8 && S.phase !== 'end') drawBanner(ctx, S.msg, 640, 480, S.msgT, { size: 56, color: S.msgColor, glow: '#f59e0b' });
    if (S.phase === 'end') drawBanner(ctx, S.msg, 640, 480, S.t, { size: 72, sub: `${S.points} points · ${S.resultText}`, color: S.msgColor, glow: '#db2777' });
    if (S.phase === 'intro') drawBanner(ctx, 'Chess!', 640, 480, S.t, { size: 96, color: '#fde68a', glow: '#b45309' });
  }
  const hit = (x, y, w, h, fn) => hits.push({ x, y, w, h, fn });
  if (typeof window !== 'undefined') window.__chess = { S, move: driveMove, cpuMove: cpuMoveNow, loadPosition, legalMoves: (color) => legalMoves(S.board, color, S.castling, S.ep) };
  audio.setCrowd(0.12);
  return { update, draw };
}

// ---------- menu thumbnail (module level — never inside create) ----------
function drawThumb(ctx, w, h, t, view) {
  ctx.save();
  const s = Math.max(w / 1280, h / 720);
  if (!view) { ctx.translate((w - 1280 * s) / 2, (h - 720 * s) / 2); ctx.scale(s, s); }
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#451a03'); bg.addColorStop(1, '#7c2d12');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  const b = startBoard();
  const ox = 400, oy = 120, sq = 60;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    ctx.fillStyle = (r + c) % 2 === 0 ? '#f0d9b5' : '#b58863';
    ctx.fillRect(ox + c * sq, oy + r * sq, sq, sq);
    const pc = b[r][c];
    if (pc) {
      ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (isWhite(pc)) { ctx.lineWidth = 4; ctx.strokeStyle = '#1f2937'; ctx.strokeText(GLYPH[pc], ox + c * sq + 30, oy + r * sq + 32); ctx.fillStyle = '#fff'; }
      else { ctx.lineWidth = 3; ctx.strokeStyle = '#f8fafc'; ctx.strokeText(GLYPH[pc], ox + c * sq + 30, oy + r * sq + 32); ctx.fillStyle = '#1f2937'; }
      ctx.fillText(GLYPH[pc], ox + c * sq + 30, oy + r * sq + 32);
    }
  }
  ctx.restore();
}

export default {
  id: 'chess',
  title: 'Chess',
  tagline: 'Play real chess and checkmate the king',
  desc: 'Real chess! You are White, the computer is Black. Tap one of your pieces to see where it can go, then tap a glowing square to move. Pawns, knights, bishops, rooks, queens and the king — with castling, en passant and promotion. Checkmate the black king to win, or capture more pieces in 40 moves!',
  music: 'menu',
  labels: { a: 'MOVE', b: 'MOVE' },
  options: [],
  howto: `<ul><li><b>Tap a white piece</b> to see its legal moves (glowing squares). Green dots are moves, red rings are captures.</li><li><b>Tap a glowing square</b> to move there. Pawns can move two squares first, capture diagonally, and become a queen at the far side.</li><li><b>Castling</b>: move your king two squares towards a rook when the squares between are empty.</li><li><b>Win</b> by checkmating the black king, or by capturing more pieces when 40 moves are up. Watch out — if your king is in check you must get out of it!</li></ul>`,
  create,
  drawThumb,
};
