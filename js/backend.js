// Persistence layer. Uses Firebase (Google sign-in + Firestore) when configured,
// otherwise falls back to a local demo mode backed by localStorage.
import { firebaseConfig } from './firebase-config.js';
import { applyMatch, normalizeProfile, totalPoints, payPlan, playerLevel, isOwnerName, isSiweiName, gameStats, SIWEI_STATS, coinsOf, moneyOf, moneyCentsOf } from './economy.js';

const OWNER_NAME_SPELLINGS = ['trevor', 'Trevor', 'TREVOR', 'trevor ', 'Trevor '];
// Spellings of Si Wei's name, so only the first account with that name can use it.
// Trevor calls him "Uncle Si Wei", so that spelling is protected too.
const SIWEI_NAME_SPELLINGS = ['Si Wei', 'si wei', 'SI WEI', 'siwei', 'SiWei', 'SIWEI', 'Si Wei ', 'si wei ', 'Uncle Si Wei', 'uncle si wei', 'UNCLE SI WEI', 'UncleSiWei', 'unclesiwei', 'Uncle Si Wei ', 'uncle si wei '];

const FB_VERSION = '10.12.2';
// Add ?demo to the URL to force local demo mode (handy for offline testing).
const forceDemo = new URLSearchParams(location.search).has('demo');
const configured = !forceDemo && !!(firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('YOUR_'));

const BAD_WORDS = ['fuck', 'shit', 'bitch', 'cunt', 'dick', 'nigg', 'fag', 'slut', 'whore', 'rape', 'porn', 'sex'];
export function validateName(raw) {
  const name = (raw || '').trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 16) return { ok: false, error: 'Use 2–16 characters.' };
  if (!/^[A-Za-z0-9 _.\-]+$/.test(name)) return { ok: false, error: 'Use letters, numbers, spaces, - _ or . only.' };
  const flat = name.toLowerCase().replace(/[^a-z]/g, '');
  if (BAD_WORDS.some(w => flat.includes(w))) return { ok: false, error: 'Please choose a friendlier name.' };
  return { ok: true, name };
}

const LB_FIELD = { points: 'points', soccer: 'stats.soccer.wins', pickleball: 'stats.pickleball.wins', baseball: 'stats.baseball.wins' };

function lbValue(p, kind) {
  if (kind === 'soccer' || kind === 'pickleball' || kind === 'baseball') return gameStats(p, kind).wins;
  if (kind === 'money') return moneyOf(p);
  return totalPoints(p);
}
const ROLE_FIELDS = ['role', 'moneyBase', 'coinsBase', 'pointsBase', 'playedBase', 'winsBase', 'winChance'];
// Role values should be typed as strings in the console. Numbers still work, but very big ones lose digits.
function roleValue(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? BigInt(Math.round(v)).toString() : '0';
  const s = String(v ?? '0').replace(/[,\s$]/g, '');
  return /^\d+$/.test(s) ? s : '0';
}
// The role fields written to Firestore for a plain player. They are '0'
// on purpose: the old Firestore rules only allow '0' here, and the new
// rules allow '0' or '10', so '0' is the value that is always allowed.
// That matters because syncRole/resetRole repair a player's document by
// writing these values — if they wrote '10', the repair itself would be
// refused by the old rules and every save (superpowers, shop, matches)
// would keep failing with permission-denied. The 10/10/10 start does NOT
// come from these stored values: normalizeProfile gives a plain player
// 10 points, $10 and 10 coins in memory, so the game still shows 10/10/10.
const PLAYER_ROLE = { role: 'player', moneyBase: '0', coinsBase: '0', pointsBase: '0', playedBase: '0', winsBase: '0', winChance: '0' };
// Everything a plain player starts with: 10 points, $10 and 10 coins to
// get going with, and nothing else — no badges, no items. The 10/10/10 is
// given by normalizeProfile in memory; the stored role fields stay '0' so
// writing them is always allowed by the rules (old and new). Used by
// "Start over" in Settings.
const ZERO_PROFILE = {
  ...PLAYER_ROLE,
  levelBase: 0, ownedBase: '0', gamesBase: {},
  points: 0, coinsEarned: 0, totalCoinsEarned: 0,
  badges: [], stats: {},
  inventory: {}, moneySpentCents: '0', coinsSpent: 0, moneyEarnedCents: '0',
  bossPaidCents: '0',
};

class FirebaseBackend {
  mode = 'firebase';
  async init(onUser) {
    const base = `https://www.gstatic.com/firebasejs/${FB_VERSION}/`;
    const [app, auth, fs] = await Promise.all([
      import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js'),
    ]);
    this.A = auth; this.F = fs;
    this.app = app.initializeApp(firebaseConfig);
    this.auth = auth.getAuth(this.app);
    this.db = fs.getFirestore(this.app);
    // Stay signed in on this device (Trevor, 2026-11-24: "every time
    // you want to play the game, you must start from the front page...
    // pick your Gmail"). Remember the sign-in on this device so opening
    // the game goes straight to the hub instead of the front page.
    try { await auth.setPersistence(this.auth, auth.browserLocalPersistence); } catch (e) { console.warn('Could not set auth persistence', e); }
    try { await auth.getRedirectResult(this.auth); } catch (e) { this.redirectError = e; }
    auth.onAuthStateChanged(this.auth, u => {
      this.user = u ? { uid: u.uid, email: u.email, displayName: u.displayName } : null;
      onUser(this.user);
    });
  }
  async signIn() {
    if (!this.A) throw Object.assign(new Error('Firebase Auth is not ready.'), { code: 'auth/network-request-failed' });
    const provider = new this.A.GoogleAuthProvider();
    // No 'select_account' prompt: Google signs in with the account
    // already on this device, so Trevor does not have to pick his Gmail
    // every time (Trevor, 2026-11-24).
    try {
      await this.A.signInWithPopup(this.auth, provider);
    } catch (e) {
      if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
        await this.A.signInWithRedirect(this.auth, provider);
      } else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
        throw e;
      }
    }
  }
  // Play as guest — no Google account needed, so everyone can play.
  // The guest gets a real Firebase UID, so their save, leaderboard place
  // and rewards all work like a Google player's. Anonymous sign-in must
  // be turned on in the Firebase console (Authentication → Sign-in
  // method → Anonymous → Enable), or this throws
  // auth/operation-not-allowed.
  async signInGuest() {
    if (!this.A) throw Object.assign(new Error('Firebase Auth is not ready.'), { code: 'auth/network-request-failed' });
    await this.A.signInAnonymously(this.auth);
  }
  signOut() { return this.A.signOut(this.auth); }
  userRef(uid = this.user.uid) { return this.F.doc(this.db, 'users', uid); }

  async readRole() {
    try {
      const snap = await this.F.getDoc(this.F.doc(this.db, 'roles', this.user.uid));
      if (snap.exists()) {
        const r = snap.data();
        const out = { role: String(r.role || 'player') };
        for (const k of ROLE_FIELDS.slice(1)) out[k] = roleValue(r[k]);
        return out;
      }
    } catch (e) { console.warn('role read failed', e); }
    return { ...PLAYER_ROLE };
  }

  // Role bonuses for the signed-in player, from roles/{uid} - and from the
  // player's own name. The owner gets all of them, but only when the name
  // is Trevor: a roles document that says "owner" for anyone else is
  // ignored, or it would hand them Trevor's whole fortune. Si Wei gets
  // only his starting money and coins (the amounts in the code, so an old
  // roles document can never under-pay him), whether his role comes from
  // the roles document or from his name - so he gets the balance even when
  // no roles document exists for him yet. He gets ALL of SIWEI_STATS, so
  // his points stay 0 even though a plain player now starts with 10.
  // Everyone else starts with 10 points, $10 and 10 coins.
  // p is the player's own profile, already normalized, so its role already
  // reflects the name.
  bonusesFor(r, p) {
    if (r.role === 'owner' && isOwnerName(p?.name)) return r;
    if (r.role === 'siwei' || p?.role === 'siwei') return { ...PLAYER_ROLE, ...SIWEI_STATS, role: 'siwei' };
    return { ...PLAYER_ROLE };
  }

  async loadProfile() {
    const snap = await this.F.getDoc(this.userRef());
    if (!snap.exists()) return null;
    const p = normalizeProfile(snap.data());
    const r = await this.readRole();
    await this.syncRole({ ...PLAYER_ROLE, ...snap.data() }, r);
    // Show the role bonuses locally even if saving them to the profile was refused.
    // Pending match rewards kept on this device are applied too, so a player
    // still sees the money they earned even when Firebase refused the save.
    // The device wallet (by name) is applied last, so money earned on this
    // device is still there even if the sign-in changed since it was earned.
    return mergeWallet(mergePending(this.user.uid, mergeLocal(this.user.uid, { ...p, ...this.bonusesFor(r, p) })));
  }
  // Copies roles/{uid} into the player's profile so others see it on the leaderboard. Never blocks play.
  async syncRole(p, r) {
    // Trevor is recognized by name, so his saved profile only needs plain-player values.
    if (isOwnerName(p.name)) r = PLAYER_ROLE;
    // A roles document that says "owner" for anyone who is not Trevor is
    // wrong (or stale) - never write it into their profile, or the board
    // would show them with Trevor's fortune.
    if (r.role === 'owner' && !isOwnerName(p.name)) r = PLAYER_ROLE;
    if (!ROLE_FIELDS.some(k => r[k] !== p[k])) return;
    try { await this.F.updateDoc(this.userRef(), r); }
    catch (e) {
      console.warn('Role bonuses could not be saved to the profile (check that roles fields are strings)', e);
      await this.resetRole();
    }
  }
  // Old role values that no longer match roles/{uid} make Firebase refuse every save. Plain-player values are always allowed.
  async resetRole() {
    try { await this.F.updateDoc(this.userRef(), PLAYER_ROLE); return true; }
    catch (e) { console.warn('Could not reset role fields', e); return false; }
  }
  // Runs a save; if Firebase refuses it, resets the role fields and tries once more.
  async withRepair(fn) {
    try { return await fn(); }
    catch (e) {
      if (e.code !== 'permission-denied' || !(await this.resetRole())) throw e;
      return fn();
    }
  }

  // Duplicate names are allowed for everyone (Trevor, 2026-11-29: "All
  // acounts can use duplicate names"). Any account called Trevor gets the
  // owner's superpowers, money and points by name (isOwnerName in
  // normalizeProfile), so there is nothing to protect by blocking a name.
  async nameTaken(name) {
    return false;
  }
  async createProfile({ name, avatar }) {
    const r = await this.readRole();
    const { serverTimestamp, setDoc } = this.F;
    // Always create as a plain player first, so sign-up works no matter how the roles document is set up.
    const data = {
      name, avatar, ...PLAYER_ROLE,
      points: 0, coinsEarned: 0, totalCoinsEarned: 0,
      badges: [], stats: {},
      inventory: {}, moneySpentCents: '0', coinsSpent: 0, moneyEarnedCents: '0',
      createdAt: serverTimestamp(), lastAward: serverTimestamp(),
    };
    await setDoc(this.userRef(), data);
    const p = normalizeProfile({ ...data, createdAt: null, lastAward: null });
    if (r.role !== 'player') await this.syncRole(p, r);
    return normalizeProfile({ ...p, ...r });
  }

  async updateIdentity({ name, avatar }) {
    // Keep the saved role fields plain (see recordMatch).
    await this.withRepair(() => this.F.updateDoc(this.userRef(), { name, avatar, ...PLAYER_ROLE }));
  }
  // Start over: erase everything (points, coins, money, badges, stats, items,
  // boss tax paid) and begin again from zero. Only the signed-in player can
  // reset their own save - the rules let a player write only their own
  // document - so the owner cannot reset anyone else from his account. The
  // device-local shop store is cleared too, so nothing old can merge back in.
  async resetProfile() {
    const { serverTimestamp } = this.F;
    await this.withRepair(() => this.F.updateDoc(this.userRef(), { ...ZERO_PROFILE, lastAward: serverTimestamp() }));
    clearLocal(this.user.uid);
    // The device wallet (by name) is cleared too, so starting over does
    // not bring old earnings back.
    writePending(this.user.uid, []);
    const snap = await this.F.getDoc(this.userRef());
    // Starting over returns the player to their starting balance: Si Wei
    // gets his $700,000 and 10,000 coins back, like a brand-new Si Wei
    // player. Everyone else starts from zero.
    const prof = normalizeProfile(snap.data());
    clearWallet(prof.name);
    return { ...prof, ...this.bonusesFor(await this.readRole(), prof) };
  }
  async recordMatch(match, currentProfile) {
    const { runTransaction, serverTimestamp } = this.F;
    // Work out the reward on this device first, from the profile already
    // in memory, so the player is paid even if Firebase cannot be reached
    // at all (network "unavailable") or refuses the save (old rules still
    // published in the console). The match is kept on this device until
    // the cloud confirms it, so the money survives a reload and is never
    // paid twice. Only fall back to reading the cloud profile when the
    // caller did not pass one.
    let p;
    let fromCloud = false;
    if (currentProfile) {
      p = normalizeProfile(currentProfile);
    } else {
      const snap = await this.F.getDoc(this.userRef());
      if (!snap.exists()) throw new Error('Profile missing');
      p = normalizeProfile(snap.data());
      fromCloud = true;
    }
    // Only merge the pending list when the profile came fresh from the
    // cloud: the cloud doc does NOT have those matches yet. The
    // in-memory profile (state.profile) ALREADY includes them — merging
    // again here counted every earlier unconfirmed match twice, three
    // times, ... and made the grand totals wrong (Hunted cash, points,
    // coins, money). loadProfile still merges pending for reloads.
    const base = fromCloud ? mergePending(this.user.uid, p) : p;
    const { next, reward, newBadges } = applyMatch(base, match);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const list = readPending(this.user.uid);
    list.push({ id, match });
    writePending(this.user.uid, list);
    // Cloud sync in the background: on confirm, drop the local copy so it
    // is not counted twice; on refusal, keep it on this device.
    this.withRepair(() => runTransaction(this.db, async tx => {
      const s2 = await tx.get(this.userRef());
      if (!s2.exists()) throw new Error('Profile missing');
      const p2 = normalizeProfile(s2.data());
      const { next: next2 } = applyMatch(p2, match);
      // The saved document must keep plain-player role fields: the rules
      // only allow role 'player' with bases 0/10, or an exact roles/{uid}
      // match. Trevor's own amounts come from his NAME in the code, not
      // from the saved role fields, so writing his owner role ('owner'
      // with huge bases) here made Firebase refuse EVERY save for him —
      // matches said "could not save rewards" and nothing was stored.
      tx.update(this.userRef(), { ...next2, ...PLAYER_ROLE, lastAward: serverTimestamp() });
    })).then(() => {
      writePending(this.user.uid, readPending(this.user.uid).filter(e => e.id !== id));
    }).catch(e => {
      console.warn('Match rewards kept on this device only (Firebase did not accept them)', e);
    });
    const profile = mergeLocal(this.user.uid, { ...base, ...next });
    // Save the new totals to the device wallet (by name), so the money is
    // still there the next time the player comes back, even with no
    // internet and even if the sign-in changed.
    writeWallet(profile.name, profile);
    return { profile, reward, newBadges };
  }

  // Trevor (2026-12-09): "the person earns $10 For listening" — each
  // time the song finishes a full play (16 bars) and repeats, the
  // listener earns $10. Trevor then corrected it (2026-12-09): "$1 not
  // $10" — the listening reward is $1, not $10. Device-first like a
  // match reward: the $1 is kept on this device (wallet high-water
  // mark) right away, and the cloud sync runs in the background.
  async grantListening(currentProfile) {
    const LISTEN_CENTS = 100; // $1
    const p = currentProfile ? normalizeProfile(currentProfile) : await this.loadProfile();
    if (!p) throw new Error('Profile missing');
    const profile = { ...p, moneyEarnedCents: String(BigInt(p.moneyEarnedCents || '0') + BigInt(LISTEN_CENTS)) };
    writeWallet(p.name, profile);
    this.withRepair(() => this.F.runTransaction(this.db, async tx => {
      const snap = await tx.get(this.userRef());
      if (!snap.exists()) throw new Error('Profile missing');
      const raw = normalizeProfile(snap.data());
      tx.update(this.userRef(), {
        moneyEarnedCents: String(BigInt(raw.moneyEarnedCents || '0') + BigInt(LISTEN_CENTS)),
        lastAward: this.F.serverTimestamp(),
        ...PLAYER_ROLE,
      });
    })).catch(e => console.warn('Listening reward kept on this device only', e));
    return { profile };
  }

  // Spend dollars AND coins on a superpower, like a real game. Throws
  // { code: 'not-enough' } when the player cannot afford either price.
  // Buy a superpower with dollars AND coins. Like a shop purchase, the
  // spend is kept on this device first: if Firebase refuses the save —
  // for example the old rules are still published in the console — the
  // power still works and the spend still counts. The cloud sync runs
  // in the background; once it confirms, the local record is removed
  // so the spend is not counted twice. (Before this, a Firebase
  // refusal meant no power at all, and Trevor kept seeing "permission".)
  async spendPower(power) {
    const uid = this.user.uid;
    const dollarsCents = BigInt(power.dollars || 0) * 100n;
    // Affordability uses the profile as loaded (cloud + device-local spends).
    const p = await this.loadProfile();
    if (!p) throw new Error('Profile missing');
    if (moneyCentsOf(p) < dollarsCents || coinsOf(p) < BigInt(power.cost)) { const e = new Error('Not enough money or coins'); e.code = 'not-enough'; throw e; }
    const local = sign => {
      const l = readLocal(uid);
      l.moneySpentCents = String(BigInt(l.moneySpentCents || '0') + BigInt(sign) * dollarsCents);
      l.coinsSpent = (l.coinsSpent || 0) + sign * power.cost;
      writeLocal(uid, l);
    };
    local(1);
    this.withRepair(() => this.F.runTransaction(this.db, async tx => {
      const snap = await tx.get(this.userRef());
      if (!snap.exists()) throw new Error('Profile missing');
      const raw = normalizeProfile(snap.data());
      tx.update(this.userRef(), {
        moneySpentCents: String(BigInt(raw.moneySpentCents || '0') + dollarsCents),
        coinsSpent: (raw.coinsSpent || 0) + power.cost,
        lastAward: this.F.serverTimestamp(),
        // Keep the saved role fields plain (see recordMatch): writing
        // Trevor's owner role here would make Firebase refuse the buy.
        ...PLAYER_ROLE,
      });
    })).then(() => local(-1)).catch(e => console.warn('Superpower kept on this device only', e));
    const outProfile = {
      ...p,
      moneySpentCents: String(BigInt(p.moneySpentCents || '0') + dollarsCents),
      coinsSpent: (p.coinsSpent || 0) + power.cost,
    };
    writeWallet(p.name, outProfile);
    return { profile: outProfile };
  }

  // Buys one shop item for `cents` (tax included). Throws { code: 'not-enough' } when it can't be afforded.
  // Buying is instant: the item is saved on this device right away, then saved to Firebase in the
  // background. When Firebase confirms, the device copy is removed (Firebase has it now).
  // current: the profile the player sees now (already including device-only purchases).
  // taxCents: the sales tax in this purchase, which goes to Trevor, the boss.
  async purchase(itemId, cents, current, taxCents = 0) {
    const { runTransaction } = this.F;
    const uid = this.user.uid;
    const cur = normalizeProfile(current || {});
    const plan = payPlan(cur, cents);
    if (!plan) { const err = new Error('Not enough money or coins'); err.code = 'not-enough'; throw err; }
    const local = sign => {
      const l = readLocal(uid);
      l.inventory[itemId] = (l.inventory[itemId] || 0) + sign;
      if (l.inventory[itemId] <= 0) delete l.inventory[itemId];
      l.moneySpentCents = String(BigInt(l.moneySpentCents || '0') + BigInt(sign * plan.money));
      l.coinsSpent = (l.coinsSpent || 0) + sign * plan.coins;
      l.bossPaidCents = String(BigInt(l.bossPaidCents || '0') + BigInt(sign * taxCents));
      writeLocal(uid, l);
    };
    local(1);
    this.withRepair(() => runTransaction(this.db, async tx => {
      const snap = await tx.get(this.userRef());
      if (!snap.exists()) throw new Error('Profile missing');
      const raw = normalizeProfile(snap.data());
      // Keep the saved role fields plain (see recordMatch).
      tx.update(this.userRef(), { ...spend(raw, itemId, cents, true, taxCents), ...PLAYER_ROLE });
    })).then(() => local(-1)).catch(e => console.warn('Purchase kept on this device only', e));
    const inv = { ...cur.inventory, [itemId]: (cur.inventory[itemId] || 0) + 1 };
    const outProfile = { ...cur, inventory: inv, moneySpentCents: String(BigInt(cur.moneySpentCents) + BigInt(plan.money)), coinsSpent: cur.coinsSpent + plan.coins, bossPaidCents: String(BigInt(cur.bossPaidCents || '0') + BigInt(taxCents)) };
    writeWallet(cur.name, outProfile);
    return { profile: outProfile };
  }

  // The boss's earnings: the sales tax every player has paid in the mall.
  // It is counted from each player's own save, so no special rules or
  // shared document is needed: anyone can buy, and Trevor can always read it.
  async bossTotal() {
    const { collection, getDocs } = this.F;
    try {
      const snaps = await getDocs(collection(this.db, 'users'));
      let total = 0n;
      for (const d of snaps.docs) total += BigInt(d.data().bossPaidCents || '0');
      return Number(total);
    } catch { return 0; }
  }

  // How many players exist in total, for the leaderboard footer. This is
  // the real count from the database, not a made-up number. Null when it
  // cannot be read, so the footer is hidden instead of guessed.
  async playerCount() {
    const { collection, getCountFromServer } = this.F;
    try {
      const snap = await getCountFromServer(collection(this.db, 'users'));
      return snap.data().count;
    } catch { return null; }
  }

  async leaderboard(kind) {
    const { collection, query, orderBy, limit, getDocs, where } = this.F;
    // Money is not one Firestore field (it is moneyBase + earned − spent),
    // so the Money tab fetches by points and ranks by money below.
    const field = kind === 'money' ? 'points' : LB_FIELD[kind];
    const q = query(collection(this.db, 'users'), where(field, '>', 0), orderBy(field, 'desc'), limit(50));
    // Role holders can have bonus points that the points query does not see, so fetch them too.
    const [snaps, special, named] = await Promise.all([
      getDocs(q),
      kind === 'points' ? getDocs(query(collection(this.db, 'users'), where('role', '==', 'owner'))) : null,
      // the player named Trevor is the owner even without a roles document
      getDocs(query(collection(this.db, 'users'), where('name', 'in', OWNER_NAME_SPELLINGS))),
    ]);
    const byId = new Map();
    for (const d of [...snaps.docs, ...(special ? special.docs : []), ...(named ? named.docs : [])]) {
      const p = normalizeProfile(d.data());
      const value = lbValue(p, kind);
      if (value > 0) byId.set(d.id, { uid: d.id, name: p.name, avatar: p.avatar, role: p.role, value, points: totalPoints(p), level: playerLevel(p).level, money: moneyOf(p), coins: coinsOf(p), badges: p.badges.length });
    }
    return [...byId.values()].sort((a, b) => (BigInt(b.value) > BigInt(a.value) ? 1 : BigInt(b.value) < BigInt(a.value) ? -1 : 0)).slice(0, 50);
  }
}

// Purchases Firebase refused (usually because new rules weren't published yet) are kept on this device
// so shopping still works; they're added to the profile whenever it loads.
const localKey = uid => 'robloc_local_shop_' + uid;
function readLocal(uid) {
  try { return JSON.parse(localStorage.getItem(localKey(uid)) || 'null') || { inventory: {}, moneySpentCents: '0', coinsSpent: 0 }; }
  catch { return { inventory: {}, moneySpentCents: '0', coinsSpent: 0 }; }
}
function writeLocal(uid, l) { try { localStorage.setItem(localKey(uid), JSON.stringify(l)); } catch {} }
function clearLocal(uid) { try { localStorage.removeItem(localKey(uid)); } catch {} }
function mergeLocal(uid, p) {
  const l = readLocal(uid), inv = { ...(p.inventory || {}) };
  for (const [k, n] of Object.entries(l.inventory)) inv[k] = (inv[k] || 0) + n;
  return normalizeProfile({
    ...p, inventory: inv,
    moneySpentCents: String(BigInt(p.moneySpentCents || '0') + BigInt(l.moneySpentCents || '0')),
    coinsSpent: (p.coinsSpent || 0) + (l.coinsSpent || 0),
    bossPaidCents: String(BigInt(p.bossPaidCents || '0') + BigInt(l.bossPaidCents || '0')),
  });
}

// Match rewards Firebase refused (usually because new rules weren't published
// yet) are kept on this device so playing still pays; they're applied to the
// profile whenever it loads. Each entry is { id, match } — the match is kept
// until the cloud confirms it, so it survives a reload and is never paid twice.
const pendingKey = uid => 'robloc_local_pending_' + uid;
function readPending(uid) {
  try { return JSON.parse(localStorage.getItem(pendingKey(uid)) || 'null') || []; }
  catch { return []; }
}
function writePending(uid, list) { try { localStorage.setItem(pendingKey(uid), JSON.stringify(list)); } catch {} }
function mergePending(uid, p) {
  const list = readPending(uid);
  let prof = p;
  for (const entry of list) {
    if (!entry || !entry.match) continue;
    const { next } = applyMatch(prof, entry.match);
    prof = { ...prof, ...next };
  }
  return prof;
}

// Device wallet: the money a player earned, saved on THIS device by their
// NAME (not by account), so it is still there when they come back — even
// if the sign-in changed, Firebase never answered, or there is no internet
// at all. Trevor: "if you got $1 the next time when you come back the $1
// is still there". The pending list and the shop store above are keyed by
// account UID, so a new sign-in (or a browser that forgets it) loses
// them; the name is the same every time, so the wallet survives that.
// This is a high-water mark: it only ever raises the money fields, never
// lowers them. Start over clears it, so a fresh start really starts fresh.
const walletKey = name => 'robloc_device_wallet_' + String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const WALLET_FIELDS = ['points', 'coinsEarned', 'totalCoinsEarned', 'moneyEarnedCents', 'moneySpentCents', 'coinsSpent'];
const WALLET_STRING_FIELDS = new Set(['moneyEarnedCents', 'moneySpentCents']);
function readWallet(name) {
  try { return JSON.parse(localStorage.getItem(walletKey(name)) || 'null') || null; }
  catch { return null; }
}
function writeWallet(name, p) {
  if (!name || !p) return;
  try {
    const w = {};
    for (const k of WALLET_FIELDS) w[k] = p[k] ?? (WALLET_STRING_FIELDS.has(k) ? '0' : 0);
    localStorage.setItem(walletKey(name), JSON.stringify(w));
  } catch {}
}
function clearWallet(name) { try { localStorage.removeItem(walletKey(name)); } catch {} }
function mergeWallet(p) {
  // Raise the money fields to the device wallet's high-water mark, so
  // money earned on this device is never lost when the cloud save or the
  // per-account local store cannot be read back.
  const w = readWallet(p.name);
  if (!w) return p;
  const out = { ...p };
  for (const k of WALLET_FIELDS) {
    const a = BigInt(out[k] ?? (WALLET_STRING_FIELDS.has(k) ? '0' : 0));
    const b = BigInt(w[k] ?? (WALLET_STRING_FIELDS.has(k) ? '0' : 0));
    if (b > a) out[k] = WALLET_STRING_FIELDS.has(k) ? String(b) : Number(b);
  }
  return out;
}

function spend(p, itemId, cents, skipCheck = false, taxCents = 0) {
  // skipCheck: affordability was already checked including device-only purchases; pay with money if it covers it
  const plan = payPlan(p, cents) || (skipCheck ? { money: 0, coins: Math.ceil(cents / 100) } : null);
  if (!plan) { const e = new Error('Not enough money or coins'); e.code = 'not-enough'; throw e; }
  return {
    inventory: { ...p.inventory, [itemId]: (p.inventory[itemId] || 0) + 1 },
    moneySpentCents: String(BigInt(p.moneySpentCents || '0') + BigInt(plan.money)),
    coinsSpent: (p.coinsSpent || 0) + plan.coins,
    // The sales tax in this purchase goes to Trevor, the boss.
    bossPaidCents: String(BigInt(p.bossPaidCents || '0') + BigInt(taxCents)),
  };
}

class DemoBackend {
  mode = 'demo';
  KEY = 'robloc_demo_v1';
  async init(onUser) {
    this.onUser = onUser;
    let signed = false;
    try { signed = localStorage.getItem(this.KEY + '_signed') === '1'; } catch {}
    this.user = signed ? { uid: 'demo-player', email: null, displayName: 'Demo player' } : null;
    setTimeout(() => onUser(this.user), 0);
  }
  async signIn() {
    try { localStorage.setItem(this.KEY + '_signed', '1'); } catch {}
    this.user = { uid: 'demo-player', email: null, displayName: 'Demo player' };
    this.onUser(this.user);
  }
  // Demo mode already plays without sign-in, so guest is the same as sign-in here.
  async signInGuest() { return this.signIn(); }
  async signOut() {
    try { localStorage.removeItem(this.KEY + '_signed'); } catch {}
    this.user = null; this.onUser(null);
  }
  read() { try { const s = localStorage.getItem(this.KEY); return s ? JSON.parse(s) : null; } catch { return null; } }
  write(p) { try { localStorage.setItem(this.KEY, JSON.stringify(p)); } catch {} }
  async loadProfile() { const p = this.read(); return p ? mergeWallet(normalizeProfile(p)) : null; }
  async nameTaken() { return false; }
  async createProfile({ name, avatar }) {
    const p = normalizeProfile({ name, avatar, ...PLAYER_ROLE, badges: [] });
    this.write(p); return p;
  }
  async updateIdentity({ name, avatar }) { const p = this.read(); this.write({ ...p, name, avatar }); }
  async resetProfile() {
    const cur = this.read() || {};
    const wasSiwei = cur.role === 'siwei';
    const p = normalizeProfile({ ...cur, ...ZERO_PROFILE });
    // Starting over returns Si Wei to his starting balance, like the live game.
    const out = wasSiwei ? { ...p, ...SIWEI_STATS, role: 'siwei' } : p;
    this.write(out);
    clearLocal(this.user.uid);
    clearWallet(cur.name);
    return out;
  }
  async recordMatch(match) {
    const p = normalizeProfile(this.read());
    const { next, reward, newBadges } = applyMatch(p, match);
    const profile = { ...p, ...next };
    this.write(profile);
    writeWallet(profile.name, profile);
    return { profile, reward, newBadges };
  }
  // Trevor (2026-12-09): the person earns $1 for listening — each
  // time the song finishes a full play (16 bars) and repeats.
  // (Trevor first said $10, then corrected it: "$1 not $10".)
  async grantListening() {
    const p = normalizeProfile(this.read());
    const profile = { ...p, moneyEarnedCents: String(BigInt(p.moneyEarnedCents || '0') + 100n) };
    this.write(profile);
    writeWallet(p.name, profile);
    return { profile };
  }
  // Spend dollars AND coins on a superpower, like a real game. Throws
  // { code: 'not-enough' } when the player cannot afford either price.
  async spendPower(power) {
    const p = normalizeProfile(this.read());
    const dollarsCents = BigInt(power.dollars || 0) * 100n;
    if (moneyCentsOf(p) < dollarsCents || coinsOf(p) < BigInt(power.cost)) { const e = new Error('Not enough money or coins'); e.code = 'not-enough'; throw e; }
    const profile = {
      ...p,
      moneySpentCents: String(BigInt(p.moneySpentCents || '0') + dollarsCents),
      coinsSpent: (p.coinsSpent || 0) + power.cost,
    };
    this.write(profile);
    writeWallet(p.name, profile);
    return { profile };
  }
  async purchase(itemId, cents, current, taxCents = 0) {
    const p = normalizeProfile(this.read());
    const profile = { ...p, ...spend(p, itemId, cents, false, taxCents) };
    this.write(profile);
    writeWallet(p.name, profile);
    return { profile };
  }
  // Demo mode: only this device's player exists, so the boss total is the tax they paid.
  async bossTotal() {
    return Number(normalizeProfile(this.read()).bossPaidCents || '0');
  }

  // Demo mode has only this device's player.
  async playerCount() { return 1; }
  async leaderboard(kind) {
    const p = this.read();
    if (!p) return [];
    const np = normalizeProfile(p);
    const v = lbValue(np, kind);
    return v > 0 ? [{ uid: 'demo-player', name: np.name, avatar: np.avatar, role: np.role, value: v, points: totalPoints(np), level: playerLevel(np).level, money: moneyOf(np), coins: coinsOf(np), badges: np.badges.length }] : [];
  }
}

export const backend = configured ? new FirebaseBackend() : new DemoBackend();
