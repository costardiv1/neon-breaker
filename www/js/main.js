import { tr, raw, keep, LANGS, getLang, setLang, missed } from './i18n.js';   // first: every canvas text goes through it
import { view, rgba, mix, roundRectPath, neonStroke, neonTitle, glowText, drawSprite, TAU, drawVirus, drawHeart } from './render.js';
import { Game, W, BALL_R, BASE_HW, POWERS, ABILITIES, PASSIVES, drawAbilityIcon, gfx, HIT_T, coinSprite, DISCS, TRAILS, discSprite, drawTrail, trimTrail, clearSprites, tierTone, dropSprite, fmtTime, drawChipIcon, drawStars } from './game.js';
import { drawDemo, hasDemo } from './demo.js';
import { createBoss } from './boss.js';
import { SHAPES, PALETTES, EMBLEMS, drawPlatform, drawShip, outAngle, paletteColors } from './platform.js';
import { MECHS, WORLDS, TOTAL_STAGES, getStage, stageLabel, districtMechs, worldStart, worldCount, BONUS, bonusIndex, SECRET_NEED, dayKey } from './levels.js';
import { THEMES } from './themes.js';
import { sfx, music, haptics } from './audio.js';
import { createDevPanel } from './devpanel.js';
import { ONLINE, submitRun, fetchTop, getName, setName, NAME_RE } from './online.js';
import { Fighters } from './fighters.js';
import { Versus, AI_LEVELS } from './versus.js';
import { realAds, showReward } from './ads.js';
import { onBack, minimize, isApp, checkUpdate } from './native.js';

// ---------- persistence ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('nb_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('nb_' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const safeEl = document.getElementById('safe');
const BODY_FONT = '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
export const VERSION = '0.22.0';   // the test server already shows the next version; the release (skill subir) does the rest

let H = 1280;
let safeTop = 0;
let scene = 'menu', sceneT0 = 0;   // sceneT0: when the scene opened (the buttons pop in)   // menu | map | plat | notif | perktut | colors | options | dev | play | pause | over | card | world | story | crash
let colorIndex = Math.min(store.get('color', 0), THEMES.length - 1);
const savedPlat = store.get('plat', {});
const plat = {
  shape: Math.min(savedPlat.shape || 0, SHAPES.length - 1),
  pal: Math.min(savedPlat.pal ?? PALETTES.length - 1, PALETTES.length - 1),   // default: SISTEMA
  emb: Math.min(savedPlat.emb ?? 1, EMBLEMS.length - 1),
  disc: Math.min(savedPlat.disc || 0, DISCS.length - 1),
  trail: Math.min(savedPlat.trail || 0, TRAILS.length - 1),
  detail: savedPlat.detail !== false,     // extra decoration of each shape
};
// Campaign: each stage keeps its own best score (shown under it on the map).
let sbest = store.get('sbest', {});
if (store.get('scoreV', 1) < 3) { for (const k in sbest) sbest[k] *= 10; store.set('sbest', sbest); store.set('scoreV', 3); }
// INFINITO: the leaderboard measures the time survived.
let bestT = store.get('bestT', 0);
let eruns = store.get('eruns', []);        // best endless runs on this device: { t, bosses, date }
// bonus stages already cleared ({ district: true }): the first clear pays the full reward
let bonusWon = store.get('bonus', {});
// stars: 1 for the clear, 1 without losing a life, 1 within the stage's time (Game.par); { stage: n }
let stars = store.get('stars', {});
const STAR_MAX = TOTAL_STAGES * 3;
const starsTotal = () => Object.values(stars).reduce((s, n) => s + n, 0);
const chapterStars = (w) => { let n = 0; for (let i = worldStart(w); i < worldStart(w) + worldCount(w); i++) n += stars[i] || 0; return n; };
let secretWon = store.get('secret', {});          // secret stages cleared ({ chapter: true })
const secretOpen = (w) => chapterStars(w) >= SECRET_NEED || devAll();
// MODO PESADELO: opens after the ending, with its own progress and records
let nprog = store.get('nprog', 0), nbest = store.get('nbest', {});
let nightOn = store.get('nightOn', false);
const nightOpen = () => prog >= TOTAL_STAGES || devAll();
const night = () => nightOn && nightOpen();
// DESAFIO DO DIA: the stage of the day; the first win of each day pays DAILY_COINS
let daily = store.get('daily', { key: 0, best: 0, won: false });
// each day on its own: { yyyymmdd: { won, best, open } }; open = a past day unlocked with an ad
if (!daily.days) { daily.days = {}; if (daily.key && daily.won) daily.days[daily.key] = { won: true, best: daily.best }; }
const DAILY_COINS = 20, PAST_COINS = 10, SECRET_COINS = 30;
const DAILY_FIRST = 2026 * 12 + 11;   // the first month of the calendar (December 2026)
const dayWon = (k) => !!(daily.days[k] && daily.days[k].won);
let calMonth = null;   // the month the calendar shows: { y, m }
let dayAd = 0;         // the past day an ad is unlocking
let lastMode = {};          // the mode of the stage being played (TENTAR DE NOVO keeps it)
let starItem = null;        // a cosmetic the stars just unlocked
let devUI = null;                          // in-game dev panel (created further down)
const REPO_URL = 'https://github.com/costardiv1/neon-breaker';
const INSTA_URL = 'https://www.instagram.com/v.costardi';
const QB_URL = 'https://costardiv1.github.io/quebrabloco/';
const openUrl = (u) => { try { window.open(u, '_blank', 'noopener'); } catch (e) { /* ignore */ } };
let prog = store.get('prog', 0);          // number of stages cleared
// 1.3: districts went from 3 to 4 stages (plus the boss). Progress saved in the
// old layout is converted, keeping the district and the stages cleared in it.
const oldLayout = store.get('layout', 1) < 2;
if (oldLayout) {
  if (prog > 0) { prog = Math.floor(prog / 4) * 5 + (prog % 4); store.set('prog', prog); }
  store.set('layout', 2);
}
if (!store.get('starsV', 0)) { for (let i = 0; i < Math.min(prog, TOTAL_STAGES); i++) stars[i] = Math.max(stars[i] || 0, 1); store.set('stars', stars); store.set('starsV', 1); }   // 1.16: the stages already cleared start with 1 star
let seen = store.get('seen', {});         // mechanic / boss intro cards already shown
let chips = store.get('chips', 0);        // currency for the perks
const upg = Object.assign({ megalaser: 0, shock: 0, shield: 0, magnet: 0, slow: 0, bolt: 0,
  width: 0, grana: 0, recarga: 0, sorte: 0, vida: 0, pesado: 0, tempo: 0 }, store.get('upg', {}));
let equip = store.get('equip', null);     // equipped active perk
// equipped passive perk (PLATAFORMA LARGA used to be always on: it stays equipped)
let equipP = store.get('equipP', upg.width > 0 ? 'width' : null);
let seenShape = store.get('seenShape', 0); // highest unlocked shape the player has already looked at
let coins = store.get('coins', 0);        // caught in play (rare drops), spent on colors and emblems
// cosmetics owned; the ones already in use when this was introduced stay free
const owned = Object.assign({ pal: [...new Set([PALETTES.length - 1, plat.pal])], emb: [...new Set([0, 1, plat.emb])], disc: [0], trail: [0] },
  store.get('owned', {}));
const saveChips = () => {
  store.set('chips', chips); store.set('upg', upg); store.set('equip', equip); store.set('equipP', equipP);
  store.set('coins', coins); store.set('owned', owned);
};
let newShape = null;                      // shape unlocked by the boss just beaten
let lastScore = 0;
let newBest = false;
sfx.enabled = store.get('sound', true);
sfx.musicOn = store.get('music', true);

const DROP_STEPS = [0, 0.13, 0.25, 0.5, 1];   // random drops on common bricks (dev only; normally 0: only the ? bricks)
const opts = Object.assign({ vibe: true, sens: 1.25, dev: false, inf: false, speed: 1, startStage: 0, fps: false, drop: 0, unlock: false },
  store.get('opts', {}));
if (oldLayout || !(opts.startStage >= 0 && opts.startStage < TOTAL_STAGES)) opts.startStage = 0;
if (isApp) Object.assign(opts, { dev: false, devKnown: false, inf: false, speed: 1, startStage: 0, drop: 0, unlock: false });   // the Play Store app has no MODO DEV

// graphics quality (dev panel > VISUAL). Phones start lighter: less neon glow,
// lower render resolution and fewer particles.
// PC: everything at maximum. Phone: everything at maximum except the neon glow
// (off: it is the heaviest effect) and the field texture at 150%.
const GFX_PC = { glow: 1.5, res: 1, fx: 1.5, trail: 1, grid: 2 };
const GFX_MOBILE = { glow: 0, res: 1, fx: 1.5, trail: 1, grid: 1.5 };
const MOBILE = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
const GFX_VER = 2;        // bump to reset everyone's graphics to the new defaults
if (opts.gfxV !== GFX_VER) { opts.gfx = null; opts.gfxV = GFX_VER; }
opts.gfx = Object.assign({}, MOBILE ? GFX_MOBILE : GFX_PC, opts.gfx || {});
// player-facing options: QUALIDADE (everything but the neon) and NEON
const QUALITY = [
  { name: 'BAIXA', res: 0.6, fx: 0.5, trail: 0.6, grid: 0.8 },
  { name: 'MÉDIA', res: 0.8, fx: 1, trail: 1, grid: 1.2 },
  { name: 'ALTA', res: 1, fx: 1.5, trail: 1, grid: MOBILE ? 1.5 : 2 },
];
const NEON = [{ name: 'DESLIGADO', v: 0 }, { name: 'BAIXO', v: 0.5 }, { name: 'MÉDIO', v: 1 }, { name: 'ALTO', v: 1.5 }];
const qualityIndex = () => QUALITY.findIndex((q) => ['res', 'fx', 'trail', 'grid'].every((k) => Math.abs(q[k] - opts.gfx[k]) < 0.001));
const neonIndex = () => NEON.findIndex((q) => Math.abs(q.v - opts.gfx.glow) < 0.001);
function applyGfx() {
  view.glow = opts.gfx.glow;
  view.blur = view.res * view.glow * (view.soft ?? 1);
  gfx.fx = opts.gfx.fx; gfx.trail = opts.gfx.trail; gfx.grid = opts.gfx.grid;
}
applyGfx();

const col = () => THEMES[colorIndex].c;
const unlocked = (i) => (night() ? i <= nprog : i <= prog) || (opts.dev && opts.unlock);
// each boss beaten unlocks the next platform shape
function bossesBeaten() {
  let n = 0;
  for (let w = 0; w < WORLDS.length; w++) if (prog > worldStart(w) + worldCount(w) - 1) n++;
  return n;
}
if (plat.shape > bossesBeaten() && !(opts.dev && opts.unlock)) plat.shape = 0;
const devAll = () => opts.dev && opts.unlock;              // dev: everything unlocked, perks at max
const perkLvl = (k) => (devAll() ? 3 : upg[k]);

// ---------- tutorial ----------
const TUT = [
  { on: 'start', title: 'BEM-VINDO', focus: 'void', demo: 'welcome',
    text: 'Quebre os blocos. Não deixe o disco cair.' },
  { on: 'start', title: 'MOVER', focus: 'paddle', demo: 'move',
    text: 'Arraste o dedo para mover.' },
  { on: 'start', title: 'LANÇAR', focus: 'ball', demo: 'launch',
    text: 'Solte o dedo para lançar.' },
  { on: 'brick', title: 'BLOCOS', focus: 'brick', demo: 'bricks',
    text: 'Os mais claros aguentam mais batidas.' },
  { on: 'paddle', title: 'ÂNGULO', focus: 'paddle', demo: 'angle',
    text: 'As pontas inclinam o disco.' },
  { on: 'drop', title: 'CÁPSULAS', focus: 'drop', demo: 'caps',
    text: 'As redondas ajudam. As que piscam atrapalham.' },
  { on: 'clear', title: 'CAPÍTULOS', focus: null,
    text: 'Cada capítulo tem uma mecânica nova e um chefão.' },
];
let tut = null;
let card = null;
const EDITOR_BTN = { label: 'CRIADOR', fn: () => { location.href = 'editor.html'; }, icon: 'pin' };   // CRIADOR DE FASES: back to the editor
// MORTE SÚBITA: the card the first time it starts, and in the GUIA (pause) while the stage has it
const SD_CARD = { kicker: 'REGRA DAS FASES', title: 'MORTE SÚBITA', demo: 'sudden',
  text: 'Quando faltam 7 blocos, o disco vai acelerando cada vez mais. Termine a fase rápido!' };
// the shaped bricks, introduced the first time a stage has them
const SHAPE_INFO = {
  half: { name: 'MEIO BLOCO', text: 'Pequeno e mais difícil de acertar.' },
  bar: { name: 'BARRA', text: 'Ocupa duas casas e aguenta três batidas.' },
  tri: { name: 'TRIÂNGULO', text: 'A face inclinada desvia o disco para o lado. Use para mirar.' },
  pin: { name: 'PINO', text: 'Rebate o disco como num fliperama.' },
  dia: { name: 'LOSANGO', text: 'As quatro faces inclinadas mandam o disco para os lados.' },
  hex: { name: 'HEXÁGONO', text: 'Aguenta três batidas e rebate o disco em ângulos novos.' },
};

function fire(e) {
  tut.fired.add(e);
  if (scene === 'play') nextTut();
}

function nextTut() {
  const i = TUT.findIndex((s, k) => !tut.shown.has(k) && tut.fired.has(s.on));
  if (i < 0) return false;
  tut.hist.push(i);
  tutCard(tut.hist.length - 1);
  showCard();
  return true;
}

// a tutorial card from the pages already seen (the arrows go back and forth)
function tutCard(pos) {
  const i = tut.hist[pos];
  card = { ...TUT[i], kicker: `TUTORIAL  ${i + 1}/${TUT.length}`, idx: i, pos };
}
function tutPrev() { if (card && card.pos > 0) tutCard(card.pos - 1); }
function tutNext() {
  if (card && card.pos < tut.hist.length - 1) tutCard(card.pos + 1);
  else closeCard();
}
function showCard() { drag = null; setScene('card'); }

function closeCard() {
  const c = card;
  card = null;
  if (c && c.idx !== undefined && tut) {
    tut.shown.add(c.idx);
    if (tut.shown.size === TUT.length) { store.set('tutDone', true); tut = null; game.tutorial = false; }
    else if (nextTut()) return;
  }
  setScene('play');
}

function skipTutorial() {
  store.set('tutDone', true);
  tut = null;
  card = null;
  game.tutorial = false;
  setScene('play');
}

// OPÇÕES › TUTORIAL: just the cards, one after the other, without playing
function openTutView(i) {
  card = { ...TUT[i], focus: null, kicker: `TUTORIAL  ${i + 1}/${TUT.length}`, view: i };
  setScene('tutview');
}

function markSeen(k) { seen[k] = true; store.set('seen', seen); }

// An endless run ends: it goes to the local records and, when it was played
// without the dev mode, to the online leaderboard.
let endlessDev = false;
function finishEndless(t) {
  const E = game.endless;
  newBest = t > bestT;
  if (newBest) { bestT = t; store.set('bestT', bestT); }
  if (t > 0) {
    eruns.push({ t, bosses: E.bosses, score: game.score, date: Date.now() });
    eruns.sort((a, b) => b.t - a.t);
    eruns = eruns.slice(0, 10);
    store.set('eruns', eruns);
    if (!endlessDev && !opts.dev) submitRun({ score: t, cleared: E.breaks, stage: E.bosses, version: VERSION });
    board.data = [null, null, null];
  }
}
const endlessOpen = () => prog >= worldStart(2) || devAll();   // the 2nd boss (stage 2-5) beaten
// capsules the campaign already showed (they arrive district by district)
function capKnown(type) {
  let reach = 0;
  for (let w = 0; w < WORLDS.length; w++) if (prog >= worldStart(w)) reach = w;
  return POWERS[type].d <= reach + 1;
}

const game = new Game({
  onGameOver(score) {
    lastScore = score;
    if (game.endless) finishEndless(score);
    else newBest = false;
    setScene('over');
  },
  onEvent(e, data) {
    if (e === 'level') {
      if (devUI) devUI.refresh();
      if (tut && game.index === 0) { fire('start'); return; }
      const st = game.stage;
      if (game.nightmare && !seen.nightmare) {
        markSeen('nightmare');
        card = { kicker: 'DEPOIS DO FINAL', title: 'MODO PESADELO', demo: 'phase', text: 'As mesmas 50 fases com uma mecânica a mais, blocos mais fortes e chefões que já começam na fúria. O progresso é separado.' };
        showCard();
        return;
      }
      if (st.secret && !seen.secret) {
        markSeen('secret');
        card = { kicker: `CAPÍTULO ${st.w + 1}  ·  FASE SECRETA`, title: st.name, text: 'A mecânica do capítulo levada ao extremo. A primeira vitória vale ' + SECRET_COINS + ' moedas.' };
        showCard();
        return;
      }
      if (st.daily && !seen.daily) {
        markSeen('daily');
        card = { kicker: 'DESAFIO DO DIA', title: 'DESAFIO DO DIA', text: 'Uma fase nova a cada dia, igual para todo mundo. A primeira vitória do dia vale ' + DAILY_COINS + ' moedas.' };
        showCard();
        return;
      }
      if (st.bonus && !seen['bonus_' + st.w]) {
        markSeen('bonus_' + st.w);
        card = { kicker: `CAPÍTULO ${st.w + 1}  ·  FASE BÔNUS`, title: st.bonus.name, text: st.bonus.text, demo: st.bonus.demo };
        showCard();
        return;
      }
      if (st.boss && !seen['boss_' + st.boss.type]) {
        markSeen('boss_' + st.boss.type);
        card = { kicker: (game.endless ? 'INFINITO' : `CAPÍTULO ${st.w + 1}`) + '  ·  CHEFÃO', title: st.boss.name, text: st.boss.text, focus: 'boss' };
        showCard();
      } else if (st.mech && !seen[st.mech]) {
        markSeen(st.mech);
        const caps = st.w > 0 ? Object.keys(POWERS).filter((q) => POWERS[q].d === st.w + 1) : [];
        card = { kicker: `CAPÍTULO ${st.w + 1}  ·  NOVA MECÂNICA`, title: MECHS[st.mech].name, text: MECHS[st.mech].text, focus: 'mech', demo: st.mech, caps };
        showCard();
      }   // the new brick shapes need no card: they show themselves
      return;
    }
    if (e === 'endlessMech') {
      return;   // INFINITO: no card mid-run (the banner shows the name; the GUIA in the pause explains it)
    }
    // INFINITO has every capsule from the start: the ones the campaign never
    // showed get a "!" on the GUIA, in the pause
    if (e === 'capsule') {
      if (!game.endless) markSeen('cap_' + data);   // the campaign shows them; the GUIA marks the rest
      return;
    }
    if ((e === 'chip' || e === 'coin') && game.custom) return;   // CRIADOR DE FASES: a test, nothing to win
    if (e === 'chip') { chips += data; return; }
    if (e === 'coin') { coins += data; return; }
    if (e === 'stageClear' && game.nightmare) {
      nprog = Math.max(nprog, data + 1); store.set('nprog', nprog);
      lastScore = game.score; game.starsWon = null;
      if (game.score > (nbest[data] || 0)) { nbest[data] = game.score; store.set('nbest', nbest); }
      saveChips();
      return;
    }
    if (e === 'stageClear') {
      const nb0 = bossesBeaten();
      const was = starsTotal(), fast = game.stageT <= game.par, n = 1 + (game.lostLife ? 0 : 1) + (fast ? 1 : 0);
      game.starsWon = { n, lost: game.lostLife, fast, par: game.par };
      if (n > (stars[data] || 0)) { stars[data] = n; store.set('stars', stars); }
      starUnlocks(was);
      prog = Math.max(prog, data + 1); store.set('prog', prog);
      lastScore = game.score;
      if (game.score > (sbest[data] || 0)) {
        if (sbest[data]) game.float('NOVO RECORDE DA FASE', W / 2, game.paddle.y - 160, 22);
        sbest[data] = game.score; store.set('sbest', sbest);
      }
      const nb1 = bossesBeaten();
      if (nb1 > nb0 && SHAPES[nb1]) newShape = SHAPES[nb1].name;
      saveChips();
      return;
    }
    if (e === 'bonusClear') {   // played once: the next runs rain fewer coins
      bonusWon[data.w] = true; store.set('bonus', bonusWon);
      saveChips();
      return;
    }
    if (e === 'specialDone' && game.custom) { location.href = 'editor.html'; return; }   // CRIADOR DE FASES: back to the editor
    if (e === 'bonusDone' || e === 'specialDone') { setScene(e === 'specialDone' && game.daily ? 'calendar' : 'map'); return; }
    if (e === 'specialClear') {
      lastScore = game.score; game.starsWon = null;
      let pay = 0;
      if (game.secret !== null) { if (!secretWon[game.secret]) { secretWon[game.secret] = true; store.set('secret', secretWon); pay = SECRET_COINS; } }
      else if (game.daily) {
        const it = daily.days[game.daily] || (daily.days[game.daily] = {});
        if (!it.won) { it.won = true; pay = game.daily === dayKey() ? DAILY_COINS : PAST_COINS; }
        it.best = Math.max(it.best || 0, game.score); store.set('daily', daily);
      }
      if (pay) { coins += pay; game.stageCoins += pay; game.float('+' + pay + ' MOEDAS', W / 2, game.paddle.y - 200, 22); }
      saveChips();
      return;
    }
    if (e === 'suddenDeath') {
      if (!seen.suddenDeath) { markSeen('suddenDeath'); card = SD_CARD; showCard(); }
      return;
    }
    if (e === 'reward') { reward = { n: data, back: 'play', done: false }; setScene('reward'); return; }
    if (e === 'worldClear') {
      saveChips();
      reward = game.stageCoins > 0 ? { n: game.stageCoins, back: 'world', done: false } : null;
      // the end: the coins (and the ad that doubles them) first, then the game crashes
      if (game.world.final && !game.nightmare) { if (reward) { reward.back = 'crash'; setScene('reward'); } else startCrash(); return; }
      if (game.stage.boss && STORY[game.stage.w] && !game.nightmare) startStory(game.stage.w);
      else setScene('world');
      return;
    }
    if (tut) fire(e);
  },
});
game.plat = plat;
game.mechIcon = drawMechIcon;   // ATUALIZAÇÃO shows the next mechanic's icon
game.wallet = () => coins;
game.chipWallet = () => chips;
game.setColor(col());
window.__nb = { game, start: (i) => startGame(i), secret: (w) => startSecret(w), daily: () => startDaily(), night: (on) => { nightOn = on; }, get stars() { return stars; }, render: () => render(), iso: () => isoData(), go: (s) => setScene(s), crash: () => startCrash(), nf: () => startFighters(), get fighters() { return fighters; }, vs: (two = false) => startVersus(two), get versus() { return versus; }, scroll: (v) => { if (v !== undefined) mapScroll = v; return mapScroll; }, get scene() { return scene; }, lang: (c) => (c ? setLang(c).then(langChanged) : getLang()), missed }; // debug handle

// Without "unlock everything", a platform piece the player doesn't own goes back to a free one
// (the dev mode may have picked anything).
const PLAT_FREE = { shape: 0, pal: PALETTES.length - 1, emb: 1, disc: 0, trail: 0 };
function fixPlat() {
  let changed = false;
  for (const key in PLAT_FREE) if (!itemOpen(key, plat[key])) { plat[key] = PLAT_FREE[key]; changed = true; }
  if (changed) store.set('plat', plat);
}
let optsReady = false;   // the first applyOpts runs before the shop data exists
let devWas = !!opts.dev;
function applyOpts() {
  if (opts.dev && !devWas) opts.unlock = true;   // turning dev mode on unlocks everything and maxes the perks (the dev panel can switch it off)
  devWas = !!opts.dev;
  if (opts.dev) opts.devKnown = true;   // once unlocked, the MODO DEV row stays in the OPÇÕES (switched off or on)
  if (optsReady && !devAll()) fixPlat();
  store.set('opts', opts);
  haptics.on = opts.vibe;
  game.infinite = opts.dev && opts.inf;
  game.speedMul = opts.dev ? opts.speed : 1;
  game.dropChance = opts.dev ? DROP_STEPS[opts.drop] : DROP_STEPS[0];
}
applyOpts();

// ---------- in-game dev panel state ----------
let devOpen = false;
let freeze = false;
let drag = null;

const HUSH = ['pause', 'fpause', 'vpause', 'guide', 'ad'];
const IN_GAME = ['play', 'pause', 'over', 'card', 'world', 'crash', 'story', 'reward', 'ad', 'guide', 'fighters', 'fpause', 'versus', 'vpause'];
function setScene(s) {
  if (s !== 'play') saveChips();
  // a RELÂMPAGO still on screen when the stage ends (the hit that finished a boss) would stay frozen behind the end screens
  if (s !== 'play' && s !== 'pause' && s !== 'guide' && game.abil && game.abil.type === 'bolt') game.abil = null;
  if (s === 'map' && scene !== 'map') focusMap();
  if (scene === 'map' && s !== 'map') store.set('mapY', Math.round(mapScroll));   // the map remembers where it was
  if (s === 'plat' && scene !== 'plat') openPlat();
  showGateInput(s === 'devgate' && !devUnlocked());
  if (s !== 'scores') showNameInput(false);
  if (s !== scene) sceneT0 = performance.now() / 1000;
  scene = s;
  sfx.setPlaying(s === 'play' || s === 'fighters' || s === 'versus');
  if (s === 'crash') music.play(null);
  else if (!IN_GAME.includes(s)) music.play('map');
  music.duck(s === 'pause' || s === 'fpause' || s === 'guide' || s === 'card' || s === 'over' || s === 'story' || s === 'reward' || s === 'ad');
  sfx.setHush(HUSH.includes(s));   // paused or an ad on screen: the whole game goes quiet
  if (s !== 'play') devOpen = false;
}
setScene('menu');

// ---------- layout ----------
// On a phone the field fills the screen (tested against a fixed distance and a fixed field on 24/11/2026: this one won).
// On a PC (mouse, no touch) the game keeps one phone shape, 720 x 1560 (19.5:9), whatever the window size:
// resizing the browser only scales it, with dark bands around it.
const PC_H = 1560;
const isPhone = () => window.matchMedia('(pointer: coarse)').matches;
// automatic resolution: when a stage keeps running under 50 FPS, the picture is drawn with fewer
// pixels (a step at a time, never under the BAIXA quality); choosing a quality again resets it
let autoRes = 1, slowSecs = 0;
function checkAutoRes() {
  if (scene !== 'play' && scene !== 'versus') { slowSecs = 0; return; }
  if (fps >= 15 && fps < 50) slowSecs++; else slowSecs = 0;   // under 15: the app was in the background
  const floor = Math.min(1, 0.6 / opts.gfx.res);
  if (slowSecs >= 3 && autoRes > floor + 0.001) { autoRes = Math.max(floor, autoRes - 0.1); slowSecs = 0; resize(); }
}
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const Hl = isPhone() ? Math.max(1100, Math.min(1650, (W * vh) / vw)) : PC_H;
  let cssW = vw, cssH = (vw * Hl) / W;
  if (cssH > vh) { cssH = vh; cssW = (vh * W) / Hl; }
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  const dpr = Math.max(0.5, Math.min(window.devicePixelRatio || 1, 2.5) * opts.gfx.res * autoRes);
  // on a PC the phone shape is often small on screen: it is drawn at least at full size and scaled
  // down (sharper lines), and the glow is softened so it does not smear over the thin lines
  const phys = (cssW * dpr) / W;
  view.res = isPhone() ? phys : Math.max(phys, 1);
  view.soft = phys < 0.9 ? Math.max(0.6, phys / 0.9) : 1;
  view.blur = view.res * view.glow * view.soft;
  canvas.width = Math.round(W * view.res);
  canvas.height = Math.round(Hl * view.res);
  H = Hl;
  safeTop = (parseFloat(getComputedStyle(safeEl).paddingTop) || 0) * (W / cssW);
  game.setLayout(H, safeTop + 130);
  clearSprites();
}
window.addEventListener('resize', () => {
  resize();
  if (gateInput && gateInput.style.display !== 'none') placeGateInput();
  if (nameInput && nameInput.style.display !== 'none') placeNameInput();
  if (devUI) devUI.place();
});
resize();
try { for (const w of [500, 700, 800, 900]) document.fonts.load(`${w} 32px Orbitron`); } catch (e) { /* ignore */ }

// ---------- buttons ----------
let buttons = [];
let pressed = null;

function btn(x, y, w, h, label, fn, o = {}) {
  return { x: x - w / 2, y: y - h / 2, w, h, label, fn, ...o };
}

const onOff = (v, f = false) => (v ? (f ? 'LIGADA' : 'LIGADO') : (f ? 'DESLIGADA' : 'DESLIGADO'));
const stageName = (i) => { const st = getStage(i); return stageLabel(i) + '  ·  ' + (st.boss ? st.boss.name : st.world.name); };

// ---------- sliders (dev settings) ----------
const pct = (v) => Math.round(v * 100) + '%';
const SL = {
  speed: { min: 0.3, max: 2.5, step: 0.05, get: () => opts.speed, set: (v) => { opts.speed = v; }, fmt: pct },
  sens: { min: 0.5, max: 2.5, step: 0.1, get: () => opts.sens, set: (v) => { opts.sens = v; }, fmt: (v) => v.toFixed(1) + 'x' },
  drop: { min: 0, max: DROP_STEPS.length - 1, step: 1, get: () => opts.drop, set: (v) => { opts.drop = v; }, fmt: (v) => pct(DROP_STEPS[v]) },
  stage: { min: 0, max: TOTAL_STAGES - 1, step: 1, get: () => opts.startStage, set: (v) => { opts.startStage = v; }, fmt: (v) => stageName(v) },
};
function setGfx() {
  const res = view.res;
  applyGfx();
  store.set('opts', opts);
  resize();               // render scale; also clears the cached sprites
  if (view.res === res) clearSprites();
}
const gfxSl = (key, min, max) => ({ min, max, step: 0.05, get: () => opts.gfx[key], set: (v) => { opts.gfx[key] = v; }, fmt: pct, after: setGfx });
function presetGfx(p) { Object.assign(opts.gfx, p); autoRes = 1; setGfx(); }
let slide = null;         // slider being dragged: { b, id }
function setSlider(b, p) {
  const s = b.slider, pad = 22;
  const u = clampN((p.x - b.x - pad) / (b.w - pad * 2), 0, 1);
  const v = clampN(+(Math.round((s.min + u * (s.max - s.min)) / s.step) * s.step).toFixed(4), s.min, s.max);
  if (v === s.get()) return;
  s.set(v);
  if (s.after) s.after(); else applyOpts();
}
function drawSlider(c, b) {
  const k = col(), s = b.slider, pad = 22, active = slide && slide.b.label === b.label;
  roundRectPath(c, b.x, b.y, b.w, b.h, 12);
  c.fillStyle = rgba(k, active ? 0.16 : 0.05); c.fill();
  c.strokeStyle = rgba(k, 0.45); c.lineWidth = 1.5; c.stroke();
  const x0 = b.x + pad, x1 = b.x + b.w - pad, ty = b.y + b.h - Math.min(18, b.h * 0.3);
  const u = (s.get() - s.min) / (s.max - s.min), kx = x0 + (x1 - x0) * u;
  const ly = b.y + Math.max(17, b.h * 0.32);
  glowText(c, b.label, x0, ly, b.h > 60 ? 15 : 12, rgba('#ffffff', 0.85), k, 'left', 600, 2);
  glowText(c, s.fmt(s.get()), x1, ly, b.h > 60 ? 16 : 13, '#ffffff', k, 'right', 700, 1);
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, ty); c.lineTo(x1, ty); c.strokeStyle = rgba(k, 0.22); c.lineWidth = 6; c.stroke();
  c.beginPath(); c.moveTo(x0, ty); c.lineTo(kx, ty); c.strokeStyle = k; c.stroke();
  c.beginPath(); c.arc(kx, ty, active ? 12 : 9, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = k; c.lineWidth = 2; c.stroke();
}

function toggleSfx() { sfx.setEnabled(!sfx.enabled); store.set('sound', sfx.enabled); }
function toggleMusic() { sfx.setMusic(!sfx.musicOn); store.set('music', sfx.musicOn); }
function optionRows() {
  if (scene === 'options') {
    const rows = [
      { label: 'SENSIBILIDADE', icon: 'sens', val: () => opts.sens.toFixed(1) + 'x', step: (d) => { opts.sens = clampN(Math.round((opts.sens + d * 0.1) * 10) / 10, 0.5, 2.5); } },
      { label: 'QUALIDADE', icon: 'quality', val: () => (qualityIndex() < 0 ? 'PERSONAL.' : QUALITY[qualityIndex()].name), step: (d) => {
        const i = qualityIndex(), n = QUALITY.length;
        const q = QUALITY[i < 0 ? (d > 0 ? n - 1 : 0) : (i + d + n) % n];
        presetGfx({ res: q.res, fx: q.fx, trail: q.trail, grid: q.grid });
      }, wide: true },
      { label: 'NEON', icon: 'neon', val: () => (neonIndex() < 0 ? pct(opts.gfx.glow) : NEON[neonIndex()].name), step: (d) => {
        const i = neonIndex(), n = NEON.length;
        presetGfx({ glow: NEON[i < 0 ? 2 : (i + d + n) % n].v });
      }, wide: true },
      { label: 'IDIOMA', icon: 'lang', val: () => (LANGS.find((l) => l.code === getLang()) || LANGS[0]).name, step: (d) => {
        const n = LANGS.length, i = Math.max(0, LANGS.findIndex((l) => l.code === getLang()));
        setLang(LANGS[(i + d + n) % n].code).then(langChanged);
      }, wide: true },
    ];
    if (opts.dev || opts.devKnown) {   // the dev settings are in the floating panel
      rows.push({ label: 'MODO DEV', icon: 'dev', val: () => onOff(opts.dev), tap: () => { opts.dev = !opts.dev; } });
    }
    return rows;
  }
  return [];
}

// Wipes progress, chips, coins and everything bought with them.
function resetProgress() {
  sbest = {}; bestT = 0; eruns = []; bonusWon = {}; store.set('bonus', {}); store.set('sbest', {}); store.set('bestT', 0); store.set('eruns', []); seen = {}; prog = 0; chips = 0; coins = 0; equip = null; equipP = null; seenShape = 0; store.set('seenShape', 0);
  for (const k in upg) upg[k] = 0;
  Object.assign(owned, { pal: [PALETTES.length - 1], emb: [0, 1], disc: [0], trail: [0] });
  Object.assign(plat, { shape: 0, pal: PALETTES.length - 1, emb: 1, disc: 0, trail: 0, detail: true });
  store.set('seen', {}); store.set('tutDone', false); store.set('prog', 0); store.set('plat', plat);
  litD = -1; store.set('litD', -1); mapProg = -1; store.set('mapProg', -1);   // the map lights the chapters up again
  // stars, secret stages, the daily challenge and MODO PESADELO start over too
  stars = {}; store.set('stars', {}); secretWon = {}; store.set('secret', {});
  daily = { key: 0, best: 0, won: false, days: {} }; store.set('daily', daily);
  nprog = 0; nbest = {}; nightOn = false; store.set('nprog', 0); store.set('nbest', {}); store.set('nightOn', false);
  saveChips();
  optMsg = { text: 'PROGRESSO RESETADO', t: performance.now() / 1000 };
}
let resetArm = 0;          // first tap arms the reset, the second confirms it
let optMsg = null;

// OPÇÕES: everything is a rectangle with an icon, the name and the value
function optionIcons() {
  const done = (fn) => () => { fn(); applyOpts(); };
  // every button the same: a rectangle with the icon, the name and, under it, the value;
  // the settings with a value change with the arrows on each side (each half of the button)
  const [sens, quality, neon, lang, ...dev] = optionRows();
  const all = [
    { label: 'EFEITOS', fn: done(toggleSfx), icon: sfx.enabled ? 'sfx' : 'sfxOff', dim: !sfx.enabled, val: sfx.enabled ? 'LIGADOS' : 'DESLIGADOS', sw: sfx.enabled },
    { label: 'MÚSICA', fn: done(toggleMusic), icon: sfx.musicOn ? 'music' : 'musicOff', dim: !sfx.musicOn, val: onOff(sfx.musicOn, true), sw: sfx.musicOn },
    { label: 'VIBRAÇÃO', fn: done(() => { opts.vibe = !opts.vibe; }), icon: opts.vibe ? 'vibe' : 'vibeOff', dim: !opts.vibe, val: onOff(opts.vibe, true), sw: opts.vibe },
    ...[sens, quality, neon, lang].map((row) => ({ label: row.label, icon: row.icon, val: row.val(), step: (d) => done(() => row.step(d)) })),
    { label: 'FPS', fn: done(() => { opts.fps = !opts.fps; }), icon: 'quality', dim: !opts.fps, val: onOff(opts.fps), sw: opts.fps },   // frames per second, bottom left
    { label: 'TUTORIAL', fn: () => openTutView(0), icon: 'help', val: 'VER' },
    { label: 'CRÉDITOS', fn: () => { credScroll = 0; setScene('credits'); }, icon: 'star', val: 'ABRIR' },
    // the first tap arms it (for 3 s), the second wipes everything
    { label: 'RESETAR PROGRESSO', icon: 'trash', val: performance.now() - resetArm < 3000 ? 'CONFIRMAR?' : 'ZERAR', fn: () => {
      if (performance.now() - resetArm < 3000) { resetArm = 0; resetProgress(); } else resetArm = performance.now();
    } },
    ...dev.map((row) => ({ label: row.label, icon: row.icon, val: row.val(), fn: done(row.tap), sw: row.label === 'MODO DEV' ? !!opts.dev : undefined })),
  ];
  // a list like the main menu, one under the other; shorter buttons when the screen is short
  const g = 12, top = safeTop + 168, room = H - 150 - top;
  if (OPT_ICON_LEFT) {   // wide rows: the icon on the left of the name, the switch or the value on the right
    const w = 560, h = Math.min(84, (room - g * (all.length - 1)) / all.length), list = [];
    const total = all.length * (h + g) - g, y0 = Math.max(top, Math.min(H - 150 - total, (H - total) / 2));
    all.forEach((r, n) => {
      const x = W / 2, y = y0 + h / 2 + n * (h + g), o = { licon: r.icon, val: r.val, sw: r.sw, optLine: true };
      if (r.step) {
        list.push(btn(x, y, w, h, r.label, null, Object.assign(o, { steps: true })));
        const R = x + w / 2;   // the arrows sit at R - 160 and R - 34
        list.push({ x: R - 200, y: y - h / 2, w: 83, h, label: '', fn: r.step(-1), hidden: true });
        list.push({ x: R - 83, y: y - h / 2, w: 83, h, label: '', fn: r.step(1), hidden: true });
      } else list.push(btn(x, y, w, h, r.label, r.fn, o));
    });
    return list;
  }
  const w = 260, h = Math.min(104, (room - g * (all.length - 1)) / all.length), list = [];
  all.forEach((r, n) => {
    const x = W / 2, y = top + h / 2 + n * (h + g);
    if (r.step) {
      list.push(btn(x, y, w, h, r.label, null, { licon: r.icon, val: r.val, steps: true }));
      list.push({ x: x - w / 2, y: y - h / 2, w: w / 2, h, label: '', fn: r.step(-1), hidden: true });
      list.push({ x, y: y - h / 2, w: w / 2, h, label: '', fn: r.step(1), hidden: true });
    } else list.push(btn(x, y, w, h, r.label, r.fn, { licon: r.icon, dim: r.dim, val: r.val }));
  });
  return list;
}
const OPT_ICON_LEFT = true;   // OPÇÕES: icon on the left and the switch on the right (false: icon over the name)
function optionButtons() { return optionIcons(); }

// ---------- world map: an isometric neon city ----------
// The route is a street that winds down through the districts, with bends and
// hairpins; it always moves down the screen, so it never crosses itself. Each
// district's boss stands at the gate in the fence that leads to the next one,
// and districts 2, 5 and 8 have a side street to a bonus stage.
const TW = 36, TH = 18, J0 = 6;
const isoXY = (i, j) => ({ x: W / 2 + (i - j) * TW, y: 70 + (i + j - J0) * TH });
const MAP_Y0 = 70;                 // y of the first tile of the street
const STEPS = 36;                  // street tiles per chapter
const DIST_H = STEPS * TH;
const NODE_F = [0.1, 0.3, 0.5, 0.7, 0.9];   // where the stages sit along a chapter's street
const BONUS_F = 0.4;                          // where the side street to the bonus stage leaves it
const EDGE = 8;                               // the street stays within |i - j| <= EDGE
const LEAD = { i: 1, j: 3, bi: 2, bj: 4, h: 58 }; // where the street comes in, and the building in front of it
const LEAD_LIT = 1.95;   // where the lit route line begins on the lead-in street (at that building)
const bandTop = (w) => MAP_Y0 + w * DIST_H;
const bonusOpen = (b) => unlocked(bonusIndex(b) + 1);

// points every `step` px along straight segments
function polyline(pts, step) {
  const out = [{ x: pts[0].x, y: pts[0].y }];
  let acc = 0;
  for (let q = 1; q < pts.length; q++) {
    let ax = pts[q - 1].x, ay = pts[q - 1].y;
    const bx = pts[q].x, by = pts[q].y;
    let seg = Math.hypot(bx - ax, by - ay);
    while (seg > 0 && acc + seg >= step) {
      const u = (step - acc) / seg;
      ax += (bx - ax) * u; ay += (by - ay) * u;
      out.push({ x: ax, y: ay });
      seg = Math.hypot(bx - ax, by - ay); acc = 0;
    }
    acc += seg;
  }
  const last = pts[pts.length - 1];
  out.push({ x: last.x, y: last.y });
  return out;
}

// the street points near (x, y): distance to the closest one, and how far
// above the closest street point that a building at (x, y) would cover
function roadIndex(pts) {
  const B = new Map();
  for (const q of pts) { const k = Math.floor(q.y / 40); if (!B.has(k)) B.set(k, []); B.get(k).push(q); }
  return B;
}
function roadNear(RI, x, y) {
  let d = Infinity, gap = Infinity;
  const k0 = Math.floor((y - 320) / 40), k1 = Math.floor((y + 80) / 40);
  for (let k = k0; k <= k1; k++) {
    const list = RI.get(k);
    if (!list) continue;
    for (const q of list) {
      const dx = q.x - x, dy = q.y - y, r = q.r || 0;
      const dd = Math.hypot(dx, dy) - r;
      if (dd < d) d = dd;
      if (q.y < y && Math.abs(dx) < 42 + r) gap = Math.min(gap, y - q.y - r);
    }
  }
  return { d, gap };
}

let isoCache = null;
function isoData() {
  if (isoCache) return isoCache;
  // the street: straight runs along the city grid, turning at varied lengths
  // (each tile goes one row down, so it never crosses itself)
  const R = rng(2718);
  let i = 3, j = 3, dir = 1;   // dir 1: along i (down-right), -1: along j (down-left)
  const tiles = [{ i, j }];
  const total = WORLDS.length * STEPS;
  const FINAL_RUN = 8;
  // around each chapter border (from the boss to the next chapter's first
  // stage) the street runs straight for GATE_RUN tiles, so the gate crosses it
  // far from any corner
  const GATE_RUN = 8;
  const gateAt = (k) => { for (let w = 1; w < WORLDS.length; w++) { const s0 = w * STEPS - GATE_RUN / 2; if (k <= s0) return s0; } return Infinity; };
  let k = 0, guard = 0;
  const step = (n) => { for (let q = 0; q < n; q++) { if (dir > 0) i++; else j++; tiles.push({ i, j }); } k += n; };
  while (k < total && guard++ < 400) {
    const d = i - j, room = dir > 0 ? EDGE - d : d + EDGE, g = gateAt(k);
    if (k === g) {   // the straight stretch through the gate, on the side with room for it
      if (room < GATE_RUN) dir = -dir;
      step(Math.min(GATE_RUN, total - k)); dir = -dir;
      continue;
    }
    // the last stretch runs straight to the tower, so the tower (tall, drawn
    // at the end) stands beside the last stages instead of in front of them
    if (k >= total - FINAL_RUN) {
      if (room < total - k) dir = -dir;
      step(total - k);
      continue;
    }
    const want = 3 + Math.floor(R() * 8);
    const len = Math.min(total - FINAL_RUN - k, room, want, g - k);
    if (len <= 0) { dir = -dir; continue; }
    step(len); dir = -dir;
  }
  const corner = tiles.filter((t, q) => q === 0 || q === tiles.length - 1
    || (tiles[q + 1].i - t.i) !== (t.i - tiles[q - 1].i)).map((t) => isoXY(t.i, t.j));
  const path = polyline(corner, 6);
  path.forEach((q, n) => { q.w = tileDistrict(q.y); q.n = n; });
  const dist = WORLDS.map((_, w) => ({ w, t0: Infinity, t1: 0 }));
  path.forEach((q, t) => { const d = dist[q.w]; d.t0 = Math.min(d.t0, t); d.t1 = Math.max(d.t1, t + 1); });
  const nodes = [];
  WORLDS.forEach((wd, w) => {
    const d = dist[w], len = d.t1 - d.t0 - 1;
    for (let k = 0; k < worldCount(w); k++) {
      const t = d.t0 + Math.round(NODE_F[k] * len);
      nodes.push({ t, x: path[t].x, y: path[t].y, boss: k === worldCount(w) - 1, w });
    }
  });
  // bonus stages: a side street along the grid, from the main street's tile
  // at BONUS_F, in the first direction that keeps clear of the main street;
  // when none does there (a tight zigzag at the edge), from a tile further on
  const RI = roadIndex(path);
  const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const spurFrom = (b, bi, f) => {
    const T = tiles[b.w * STEPS + Math.round(f * STEPS)], S = isoXY(T.i, T.j);
    let t = 0, bd = Infinity;
    path.forEach((q, n) => { const dd = Math.hypot(q.x - S.x, q.y - S.y); if (dd < bd) { bd = dd; t = n; } });
    for (let L = 3; L <= 6; L++) {
      for (const [di, dj] of DIRS) {
        for (const second of [null, ...DIRS.filter(([a, e]) => a !== di && e !== dj && a !== -di && e !== -dj)]) {
          const legs = [[di, dj, L]];
          if (second) legs.push([second[0], second[1], 2]);
          let ci = T.i, cj = T.j;
          const st = [{ i: ci, j: cj }];
          for (const [a, e, n] of legs) for (let q = 0; q < n; q++) { ci += a; cj += e; st.push({ i: ci, j: cj }); }
          const end = isoXY(ci, cj);
          const ok = st.every((s, q) => {
            if (q === 0) return true;                            // the main street's own tile
            if (Math.abs(s.i - s.j) > EDGE - 1) return false;   // room for the name under the star
            if (q < 2) return true;
            const p = isoXY(s.i, s.j);
            return roadNear(RI, p.x, p.y).d > 44;
          }) && roadNear(RI, end.x, end.y).d > 90 && !nodes.some((nd) => Math.hypot(nd.x - end.x, nd.y - end.y) < 110
            || (Math.abs(nd.x - end.x) < 170 && nd.y - end.y > 0 && nd.y - end.y < 110))   // nor under its name
            && tileDistrict(end.y) === b.w;
          if (ok) return { b, i: bi, t, x: end.x, y: end.y, spur: polyline(st.filter((s, q) => q === 0 || q === st.length - 1 || q === L).map((s) => isoXY(s.i, s.j)), 6) };
        }
      }
    }
    return null;
  };
  const bonus = BONUS.map((b, bi) => {
    for (const f of [BONUS_F, 0.5, 0.3, 0.6, 0.2, 0.7]) { const sp = spurFrom(b, bi, f); if (sp) return sp; }
    // nothing fits: straight toward the middle of the map
    const T = tiles[b.w * STEPS + Math.round(BONUS_F * STEPS)], S = isoXY(T.i, T.j);
    const end = T.i < T.j ? isoXY(T.i + 4, T.j) : isoXY(T.i, T.j + 4);
    let t = 0, bd = Infinity;
    path.forEach((q, n) => { const dd = Math.hypot(q.x - S.x, q.y - S.y); if (dd < bd) { bd = dd; t = n; } });
    return { b, i: bi, t, x: end.x, y: end.y, spur: polyline([S, end], 6) };
  });
  const endless = null;   // INFINITO is in its own tab on the map, not on a street
  // NEON FIGHTERS: a landing pad hidden past the tower, at the end of the map
  const last = tiles[tiles.length - 1];
  let fighters = null;
  for (const [di, dj] of [[5, 2], [2, 5], [6, 3], [3, 6], [4, 4], [6, 1], [1, 6]]) {
    if (Math.abs(last.i + di - (last.j + dj)) > EDGE - 1) continue;
    const q = isoXY(last.i + di, last.j + dj);
    if (roadNear(RI, q.x, q.y).d > 80) { fighters = q; break; }
  }
  if (!fighters) fighters = isoXY(last.i + 4, last.j + 4);
  // the gate of each chapter: across a straight stretch of street between its
  // boss and the next chapter's first stage (never on a corner), as long as
  // it can be without reaching another street
  const unit = (a, b) => { const x = b.x - a.x, y = b.y - a.y, m = Math.hypot(x, y) || 1; return [x / m, y / m]; };
  const AX = [[TW, TH], [-TW, TH]].map(([u, v]) => { const m = Math.hypot(u, v); return [u / m, v / m]; });
  dist.forEach((d) => {
    d.gate = null;
    if (d.w >= WORLDS.length - 1) return;
    const boss = nodes.find((nd) => nd.w === d.w && nd.boss), next = nodes.find((nd) => nd.w === d.w + 1);
    const lo = boss.t + 9, hi = (next ? next.t : path.length - 1) - 9;
    // each half of the fence grows while it keeps clear of the other streets;
    // the spot where both halves come out longest wins (closer to the border on a tie)
    let best = null;
    for (let t = Math.max(10, lo); t <= Math.min(hi, path.length - 11); t++) {
      const u0 = unit(path[t - 10], path[t]), u1 = unit(path[t], path[t + 10]);
      if (u0[0] * u1[0] + u0[1] * u1[1] < 0.999) continue;   // a corner nearby
      const [nx, ny] = Math.abs(AX[0][0] * u0[0] + AX[0][1] * u0[1]) < Math.abs(AX[1][0] * u0[0] + AX[1][1] * u0[1]) ? AX[0] : AX[1];
      const P = path[t];
      // distance to the other streets (the gate's own stretch does not count)
      const other = (x, y) => {
        let m = Infinity;
        for (let k = Math.floor((y - 60) / 40); k <= Math.floor((y + 60) / 40); k++) {
          for (const q of RI.get(k) || []) if (Math.abs(q.n - t) > 10) m = Math.min(m, Math.hypot(q.x - x, q.y - y));
        }
        return m;
      };
      const side = (sd) => {
        let L = 30;
        while (L < 90) {
          const q = { x: P.x + nx * (L + 8) * sd, y: P.y + ny * (L + 8) * sd };
          if (other(q.x, q.y) < 34 || q.x < 20 || q.x > W - 20) break;
          L += 8;
        }
        return L;
      };
      const La = side(-1), Lb = side(1), score = Math.min(La, Lb) * 10 - Math.abs(t - d.t1);
      if (!best || score > best.score) best = { score, t, x: P.x, y: P.y, nx, ny, La, Lb };
    }
    d.gate = best;
  });
  const end = path[path.length - 1];
  // the street comes into the map from behind a building at the top
  const lead = polyline([isoXY(LEAD.i, LEAD.j), isoXY(3, 3)], 6);
  isoCache = { path, dist, nodes, bonus, endless, fighters, lead, total: path.length, height: Math.max(end.y, fighters.y) + 300 };
  return isoCache;
}
const mapViewTop = () => safeTop + 190;   // under the title and the tabs
const STRIP_H = 150;   // the chapter info strip under the map
const mapViewH = () => H - 150 - STRIP_H - mapViewTop();
let mapScroll = store.get('mapY', 0);
const clampScroll = (v) => clampN(v, 0, Math.max(0, isoData().height - mapViewH()));
// The map keeps where it was. It moves only to show a stage just unlocked or,
// back from a stage, the chapter of the stage just played.
let mapProg = store.get('mapProg', -1);   // progress the map last went to
let mapBack = null;                         // { node } or { bonus }: the stage just played
function focusMap() {
  lightUpMap();
  const D = isoData();
  let n = null;
  if (prog !== mapProg) { n = D.nodes[Math.min(prog, D.nodes.length - 1)]; mapProg = prog; store.set('mapProg', prog); }
  else if (mapBack) n = mapBack.bonus !== undefined ? D.bonus[mapBack.bonus] : D.nodes[mapBack.node];
  mapBack = null;
  if (n) mapScroll = clampScroll(n.y - mapViewH() * 0.45);
  else mapScroll = clampScroll(mapScroll);
}
function nodePos(i) {
  const n = isoData().nodes[i];
  return { x: n.x, y: n.y + mapViewTop() - mapScroll, boss: n.boss };
}

// the map's tabs: the game modes
let mapTab = 0;   // 0 CAMPANHA, 1 INFINITO, 2 1x1
const MAP_TABS = ['CAMPANHA', 'INFINITO', '1x1'];
const mapTabY = () => safeTop + 122;
function mapTabButtons() {
  return MAP_TABS.map((t, i) => ({ x: W / 2 - 315 + i * 212, y: mapTabY(), w: 206, h: 54, label: t, fn: () => { mapTab = i; }, small: true, fs: 15, sel: mapTab === i }));
}
// the INFINITO tab: JOGAR and PLACAR
function infTabButtons() {
  const open = endlessOpen();
  return iconMenu(H * 0.44, { label: 'JOGAR', fn: open ? startEndless : () => { menuMsg = { text: 'VENÇA A FASE 2-5 PARA LIBERAR', t: performance.now() / 1000 }; }, icon: 'inf', dim: !open },
    [{ label: 'PLACAR', fn: () => openScores('map'), icon: 'trophy' }]);
}
// the 1x1 tab: the three levels of the AI, and 2 players on the same phone
const VS_TAB_GAP = 40;   // room for the record under each level
function vsTabButtons() {
  const h = 96, rows = [...AI_LEVELS.map((L, i) => [L.name, () => startVersus(false, i), ['play', 'vs', 'trophy'][i]]), ['2 JOGADORES', () => startVersus(true), 'two']];
  const total = rows.length * h + (rows.length - 1) * VS_TAB_GAP, y0 = mapViewTop() + 70 + Math.max(0, (H - 150 - mapViewTop() - 70 - total) / 2);
  return rows.map(([label, fn, icon], i) => btn(W / 2, y0 + h / 2 + i * (h + VS_TAB_GAP), 260, h, label, fn, { licon: icon }));
}
function renderModeTab(c, now) {
  const k = col();
  if (mapTab === 1) {
    neonTitle(c, 'INFINITO', W / 2, safeTop + 84, 52, k, k, 14);
    const b = buttons.find((q) => q.label === 'JOGAR');
    if (b) {
      const t = !endlessOpen() ? 'VENÇA A FASE 2-5 PARA LIBERAR' : bestT > 0 ? 'RECORDE  ' + fmtTime(bestT) : 'NENHUMA PARTIDA NO INFINITO AINDA';
      glowText(c, t, W / 2, b.y - 40, 18, rgba(k, 0.9), k, 'center', 700, 5);
    }
  } else {
    neonTitle(c, '1 × 1', W / 2, safeTop + 84, 52, k, k, 14);
    const first = buttons.find((q) => q.label === AI_LEVELS[0].name);
    if (first) glowText(c, 'CONTRA A IA', W / 2, first.y - 30, 16, rgba(k, 0.85), k, 'center', 600, 4);
    AI_LEVELS.forEach((L, i) => {   // the record under each level
      const b = buttons.find((q) => q.label === L.name), rec = store.get(i === 1 ? 'vsRec' : 'vsRec' + i, { w: 0, l: 0 });
      if (b && (rec.w || rec.l)) glowText(c, rec.w + ' × ' + rec.l, W / 2, b.y + b.h + 20, 12, rgba('#ffffff', 0.6), k, 'center', 600, 2);
    });
    const b2 = buttons.find((q) => q.label === '2 JOGADORES');
    if (b2) glowText(c, 'NO MESMO CELULAR', W / 2, b2.y + b2.h + 20, 12, rgba('#ffffff', 0.6), k, 'center', 600, 2);
  }
}

function mapButtons() {
  const list = [];
  const top = mapViewTop(), bot = top + mapViewH();   // clip: a stage's score and stars never run over the chapter strip
  for (let i = 0; i < TOTAL_STAGES; i++) {
    const p = nodePos(i);
    if (p.y < top + 24 || p.y > bot - 24) continue;
    const r = p.boss ? 46 : 38;
    list.push({ x: p.x - r, y: p.y - r, w: r * 2, h: r * 2, node: i, clip: bot, fn: unlocked(i) ? () => startGame(i) : null });
  }
  for (const B of isoData().bonus) {
    const y = B.y + top - mapScroll;
    if (y < top + 24 || y > bot - 24) continue;
    list.push({ x: B.x - 40, y: y - 40, w: 80, h: 80, bonusNode: B.i, clip: bot, fn: bonusOpen(B.b) ? () => startBonus(B.b) : null });
  }
  const D = isoData(), lockedInf = () => { menuMsg = { text: 'VENÇA A FASE 2-5 PARA LIBERAR', t: performance.now() / 1000 }; };
  if (D.endless) {
    const y = D.endless.y + top - mapScroll;
    if (y > top + 24 && y < bot - 24) list.push({ x: D.endless.x - 44, y: y - 44, w: 88, h: 88, modeNode: 'inf', clip: bot, fn: endlessOpen() ? startEndless : lockedInf });
  }
  // the corners: DESAFIO DO DIA on the left, MODO PESADELO on the right (after the ending)
  const s = 64, ty = safeTop + 40;
  list.push({ x: 22, y: ty, w: s, h: s, label: dayWon(dayKey()) ? 'DESAFIO  ✓' : 'DESAFIO', fn: openCalendar, icon: 'cal', round: true, tag: true, bang: !dayWon(dayKey()) });
  if (nightOpen()) list.push({ x: W - 22 - s, y: ty, w: s, h: s, label: 'PESADELO', fn: toggleNight, icon: 'moon', round: true, tag: true, dim: !nightOn });
  // next to VOLTAR: the secret stage of the chapter in the strip
  const sw = mapStrip.w;
  if (sw >= 0 && !night() && districtOpen(sw)) {
    const open = secretOpen(sw);
    list.push({ x: W - 30 - 76, y: H - 86 - 52, w: 76, h: 76, icon: 'gate', round: true, tag: true, dim: !open,
      label: open ? (secretWon[sw] ? 'SECRETA  ✓' : 'FASE SECRETA') : '★ ' + chapterStars(sw) + ' / ' + SECRET_NEED,
      fn: open ? () => startSecret(sw) : () => { menuMsg = { text: 'JUNTE ' + SECRET_NEED + ' ESTRELAS NO CAPÍTULO PARA ABRIR', t: performance.now() / 1000 }; } });
  }
  const duck = mapDuck();
  if (duck) { const y = duck.y + top - mapScroll; if (y > top + 24 && y < bot - 24) list.push({ x: duck.x - 22, y: y - 22, w: 44, h: 44, duck: true, quiet: true, fn: () => { sfx.quack(); duckQua = performance.now() / 1000; } }); }
  if (store.get('nf', false)) {   // the easter egg: only there after the ending
    const y = D.fighters.y + top - mapScroll;
    if (y > top + 24 && y < bot - 24) list.push({ x: D.fighters.x - 44, y: y - 44, w: 88, h: 88, modeNode: 'nf', clip: bot, fn: startFighters });
  }
  return list;
}

// ---------- BREAKERS > PERKS: a carousel of cards ----------
// Two kinds: ATIVOS (fired in play) and PASSIVOS (always on). One of each is equipped.
// both in order of price (cheapest first)
const byPrice = (keys, info) => keys.slice().sort((a, b) => info[a].cost[0] - info[b].cost[0]);
const ACTIVE_KEYS = byPrice(['shield', 'magnet', 'shock', 'megalaser', 'slow', 'bolt'], ABILITIES);
const PASSIVE_KEYS = byPrice(['grana', 'sorte', 'recarga', 'pesado', 'width', 'vida', 'tempo'], PASSIVES);
let buyMsg = null;
let perkKind = 0;                  // 0 ATIVOS, 1 PASSIVOS
const perkSel = [0, 0];
const perkKeys = (kind = perkKind) => (kind ? PASSIVE_KEYS : ACTIVE_KEYS);
const perkKey = () => perkKeys()[perkSel[perkKind]];
const perkInfo = (k) => ABILITIES[k] || PASSIVES[k];
const isPassive = (k) => !!PASSIVES[k];
const canBuyPerk = (k) => !devAll() && upg[k] < 3 && chips >= perkInfo(k).cost[upg[k]];
const perkAlert = (kind) => perkKeys(kind).some(canBuyPerk);
function buy(k) {
  const lvl = upg[k], info = perkInfo(k);
  if (lvl >= 3 || devAll()) return;
  const cost = info.cost[lvl];
  if (chips < cost) { buyMsg = { text: 'CHIPS INSUFICIENTES', t: performance.now() / 1000 }; return; }
  chips -= cost;
  upg[k] = lvl + 1;
  if (isPassive(k)) { if (!equipP) equipP = k; } else if (!equip) equip = k;
  sfx.power(true);
  buyMsg = { text: (lvl ? 'EVOLUÍDO: ' : 'COMPRADO: ') + info.name, t: performance.now() / 1000 };
  saveChips();
}
function toggleEquip(k) {
  if (isPassive(k)) equipP = equipP === k ? null : k;
  else equip = equip === k ? null : k;
  saveChips();
}
const isEquipped = (k) => (isPassive(k) ? equipP : equip) === k;
function browsePerk(d) { const n = perkKeys().length; perkSel[perkKind] = (perkSel[perkKind] + d + n) % n; }
const perkCard = () => {
  const y = safeTop + 374;
  return { x: 140, y, w: W - 280, h: H - 304 - y };
};
function perkButtons() {
  const list = [], cx = W / 2, cd = perkCard();
  list.push({ x: cd.x + cd.w - 62, y: cd.y + 8, w: 56, h: 56, label: '', fn: startPerkTut, icon: 'help', bare: true });   // the perks tutorial, any time
  ['ATIVOS', 'PASSIVOS'].forEach((t, i) => list.push(btn(cx + (i ? 150 : -150), safeTop + 330, 280, 50, t, () => { perkKind = i; }, { small: true, sel: perkKind === i, fs: 14, bang: perkAlert(i) })));
  list.push(btn(cx - 300, cd.y + cd.h / 2, 84, 84, '', () => browsePerk(-1), { arrow: -1 }));
  list.push(btn(cx + 300, cd.y + cd.h / 2, 84, 84, '', () => browsePerk(1), { arrow: 1 }));
  const k = perkKey(), lvl = perkLvl(k), info = perkInfo(k), y = H - 182;
  const label = lvl >= 3 ? 'MÁXIMO' : (lvl ? 'EVOLUIR  ' : 'COMPRAR  ') + info.cost[lvl] + ' CHIPS';
  if (lvl) {
    list.push(btn(cx - 150, y, 284, 80, label, lvl >= 3 ? null : () => buy(k), { licon: lvl >= 3 ? 'star' : 'chip', off: lvl >= 3, bang: canBuyPerk(k) }));
    list.push(btn(cx + 150, y, 284, 80, isEquipped(k) ? 'EQUIPADO' : 'EQUIPAR', () => toggleEquip(k), { licon: 'check', sel: isEquipped(k) }));
  } else list.push(btn(cx, y, 360, 80, label, () => buy(k), { licon: 'chip', bang: canBuyPerk(k) }));
  return list;
}
function renderPerks(c, now) {
  const k = col(), cd = perkCard(), key = perkKey(), info = perkInfo(key), lvl = perkLvl(key), eq = isEquipped(key);
  const cx = W / 2;
  // the card
  roundRectPath(c, cd.x, cd.y, cd.w, cd.h, 22);
  c.fillStyle = rgba(k, lvl ? 0.07 : 0.025); c.fill();
  if (eq) neonStroke(c, k, k, 2.6, cd.x, cd.y, cd.x + cd.w, cd.y + cd.h, 0.9);
  else { c.strokeStyle = rgba(k, lvl ? 0.6 : 0.3); c.lineWidth = 2; c.stroke(); }
  glowText(c, isPassive(key) ? 'PERK PASSIVO' : 'PERK ATIVO', cx, cd.y + 34, 12, rgba(k, 0.85), k, 'center', 700, 4);
  if (eq) glowText(c, 'EQUIPADO', cx, cd.y + 56, 11, '#ffffff', k, 'center', 700, 3);
  const dh = Math.min(200, cd.h - 400);
  let y;
  if (dh >= 110) {   // the perk in action, with its icon in the corner
    drawDemo(c, key, cd.x + 24, cd.y + 72, cd.w - 48, dh, now, k);
    c.beginPath(); c.arc(cd.x + 52, cd.y + 100, 20, 0, TAU); c.fillStyle = 'rgba(0,0,0,0.75)'; c.fill();
    c.strokeStyle = rgba(k, lvl ? 0.9 : 0.4); c.lineWidth = 1.6; c.stroke();
    drawAbilityIcon(c, key, cd.x + 52, cd.y + 100, 10, lvl ? '#ffffff' : rgba(k, 0.7));
    y = cd.y + 72 + dh + 40;
  } else {           // short screens: just the icon in a ring
    const iy = cd.y + Math.min(150, cd.h * 0.26), R = 58;
    c.beginPath(); c.arc(cx, iy, R, 0, TAU);
    c.fillStyle = rgba(k, lvl ? 0.14 : 0.04); c.fill();
    if (lvl) neonStroke(c, k, k, 2.6, cx - R, iy, cx + R, iy, 0.8);
    else { c.strokeStyle = rgba(k, 0.35); c.lineWidth = 2; c.stroke(); }
    drawAbilityIcon(c, key, cx, iy, 26, lvl ? '#ffffff' : rgba(k, 0.6));
    y = iy + R + 46;
  }
  // name and level pips
  glowText(c, info.name, cx, y, 25, lvl ? '#ffffff' : rgba('#ffffff', 0.7), k, 'center', 700, 4);
  y += 34;
  for (let q = 0; q < 3; q++) {
    c.beginPath(); c.rect(cx - 40 + q * 28, y - 5, 20, 9);
    if (q < lvl) { c.fillStyle = k; c.fill(); } else { c.strokeStyle = rgba(k, 0.55); c.lineWidth = 1.4; c.stroke(); }
  }
  // description
  y += 40;
  c.font = `500 17px ${BODY_FONT}`; c.fillStyle = 'rgba(255,255,255,0.8)'; c.textAlign = 'center';
  const lines = wrap(c, info.desc, cd.w - 56).slice(0, 3);
  lines.forEach((ln, li) => c.fillText(ln, cx, y + li * 24));
  // what each level gives
  y += lines.length * 24 + 26;
  info.lv.forEach((t, q) => {
    const on = q < lvl, next = q === lvl;
    glowText(c, 'NÍVEL ' + (q + 1) + '   ' + t.toUpperCase(), cx, y + q * 30, 13, on ? '#ffffff' : next ? rgba('#ffffff', 0.7) : rgba('#ffffff', 0.35), k, 'center', on ? 700 : 500, on ? 3 : 0);
  });
  // carousel dots
  const n = perkKeys().length;
  for (let q = 0; q < n; q++) {
    const x = cx + (q - (n - 1) / 2) * 24, yy = cd.y + cd.h + 28, kq = perkKeys()[q];
    c.beginPath(); c.arc(x, yy, q === perkSel[perkKind] ? 6 : 4, 0, TAU);
    if (perkLvl(kq)) { c.fillStyle = q === perkSel[perkKind] ? '#ffffff' : k; c.fill(); } else { c.strokeStyle = rgba(k, 0.6); c.lineWidth = 1.5; c.stroke(); }
    if (canBuyPerk(kq)) drawBang(c, x + 7, yy - 9, 6);
  }
  if (!platMsg(c, now, H - 232)) {
    c.font = `500 13px ${BODY_FONT}`; c.fillStyle = 'rgba(255,255,255,0.5)'; c.textAlign = 'center';
    c.fillText(platBack === 'restart' ? 'VOLTAR: DESFAZ AS TROCAS  ·  RECOMEÇAR: A FASE COMEÇA DE NOVO COM ELAS' : perkKind ? 'Equipe 1 passivo: ele vale o tempo todo.' : 'Equipe 1 ativo: ele carrega quebrando blocos.', cx, H - 232);
  }
}

// ---------- alerts: "!" where there is something new or affordable ----------
function drawBang(c, x, y, r = 11) {
  r *= 0.62;
  c.beginPath(); c.arc(x, y, r, 0, TAU);
  c.fillStyle = 'rgba(255,216,74,0.85)'; c.fill();
  c.fillStyle = '#000'; c.font = `900 ${Math.round(r * 1.5)}px ${BODY_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('!', x, y + 1);
  c.textBaseline = 'alphabetic';
}
const topShape = () => Math.min(bossesBeaten(), SHAPES.length - 1);
const shapeAlert = () => !devAll() && topShape() > seenShape;
function markShapesSeen() { if (topShape() > seenShape) { seenShape = topShape(); store.set('seenShape', seenShape); } }
const cheapest = (key) => {
  let best = -1;
  for (let i = 0; i < catN(key); i++) if (!itemOpen(key, i) && !starNeed(key, i) && coins >= itemCost(key, i) && (best < 0 || itemCost(key, i) < itemCost(key, best))) best = i;
  return best;
};
const itemAlert = (key) => !devAll() && cheapest(key) >= 0;
const tabAlert = (i) => (i === 0 ? shapeAlert() : i === PERK_TAB ? perkAlert(0) || perkAlert(1) : itemAlert(['shape', 'pal', 'emb', 'disc', 'trail'][i]));
const breakersAlert = () => PLAT_TABS.some((_, i) => tabAlert(i));
let platBack = 'menu', platSnap = null;
function openBreakers(tab, back = 'menu', kind = null, sel = null) {
  if (tab !== undefined && tab !== null) platTab = tab;
  if (kind !== null) perkKind = kind;
  if (sel !== null) perkSel[perkKind] = sel;
  platBack = back;
  // from the pause: VOLTAR puts back what was equipped, RECOMEÇAR keeps the new choices and restarts the stage
  platSnap = back === 'restart' ? { plat: { ...plat }, equip, equipP } : null;
  setScene('plat');
  perkTabOpened();
}

// ---------- notifications ----------
function notes() {
  const list = [];
  if (shapeAlert()) list.push({ title: 'NOVO FORMATO LIBERADO', sub: SHAPES[topShape()].name, go: () => openBreakers(0, 'notif') });
  [0, 1].forEach((kind) => {
    const ks = perkKeys(kind).filter(canBuyPerk);
    if (!ks.length) return;
    const kk = ks[0], i = perkKeys(kind).indexOf(kk), tag = kind ? 'PERK PASSIVO' : 'PERK ATIVO';
    if (ks.length === 1) list.push({ title: (upg[kk] ? 'EVOLUA: ' : 'COMPRE: ') + perkInfo(kk).name, sub: tag + '  ·  ' + perkInfo(kk).cost[upg[kk]] + ' CHIPS', go: () => openBreakers(PERK_TAB, 'notif', kind, i) });
    else list.push({ title: ks.length + (kind ? ' PERKS PASSIVOS' : ' PERKS ATIVOS') + ' PARA COMPRAR', sub: 'A PARTIR DE ' + Math.min(...ks.map((q) => perkInfo(q).cost[upg[q]])) + ' CHIPS', go: () => openBreakers(PERK_TAB, 'notif', kind, i) });
  });
  ['pal', 'emb', 'disc', 'trail'].forEach((key, ti) => {
    const i = cheapest(key);
    if (i >= 0 && !devAll()) list.push({ title: 'DÁ PARA COMPRAR: ' + catName(key, i), sub: PLAT_TABS[ti + 1] + '  ·  ' + itemCost(key, i) + ' MOEDAS', go: () => { browse[key] = i; openBreakers(ti + 1, 'notif'); browse[key] = i; } });
  });
  return list;
}
const bellRect = () => ({ x: W - 96, y: safeTop + 22, w: 72, h: 72 });
function drawBell(c, b) {
  const k = col(), cx = b.x + b.w / 2, cy = b.y + b.h / 2, n = notes().length;
  c.beginPath(); c.arc(cx, cy, 30, 0, TAU);
  c.fillStyle = rgba(k, pressed === b ? 0.2 : 0.05); c.fill();
  neonStroke(c, k, k, 2, cx - 30, cy, cx + 30, cy, 0.6);
  c.save(); c.strokeStyle = k; c.shadowColor = k; c.shadowBlur = 10 * view.blur; c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(cx - 13, cy + 8); c.quadraticCurveTo(cx - 11, cy - 15, cx, cy - 15); c.quadraticCurveTo(cx + 11, cy - 15, cx + 13, cy + 8); c.closePath();
  c.stroke();
  c.beginPath(); c.arc(cx, cy + 12, 3.5, 0, Math.PI); c.stroke();
  c.restore();
  if (n) {
    c.beginPath(); c.arc(cx + 22, cy - 20, 12, 0, TAU); c.fillStyle = '#ffd84a'; c.fill();
    c.fillStyle = '#000'; c.font = `900 15px ${BODY_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(n > 9 ? '9+' : String(n), cx + 22, cy - 19); c.textBaseline = 'alphabetic';
  }
}
function notifButtons() {
  const list = notes().slice(0, 8).map((nt, i) => btn(W / 2, safeTop + 230 + i * 96, 640, 82, nt.title, nt.go, { note: nt }));
  list.push(backBtn('VOLTAR', () => setScene('menu')));
  return list;
}
function drawNote(c, b) {
  const k = col();
  roundRectPath(c, b.x, b.y, b.w, b.h, 14);
  c.fillStyle = rgba(k, pressed === b ? 0.16 : 0.04); c.fill();
  c.strokeStyle = rgba(k, 0.45); c.lineWidth = 1.5; c.stroke();
  drawBang(c, b.x + 36, b.y + b.h / 2, 12);
  glowText(c, b.note.title, b.x + 66, b.y + 32, 16, '#ffffff', k, 'left', 700, 2);
  glowText(c, b.note.sub, b.x + 66, b.y + 58, 12, rgba(k, 0.9), k, 'left', 500, 2);
  glowText(c, '›', b.x + b.w - 28, b.y + b.h / 2 + 2, 26, rgba(k, 0.9), k, 'center', 700, 2);
}

// ---------- tutorial: how perks work ----------
// After the first boss a single card offers the BREAKERS screen; the full
// tutorial plays the first time the PERKS tab opens, and again from its ?.
const PERK_TUT = [
  { title: 'PERKS', demo: 'ptPerks', text: 'Chips compram perks no menu BREAKERS.' },
  { title: 'CHIPS', demo: 'ptChips', text: '1 a cada 2 blocos, 10 por fase, 45 por chefão.' },
  { title: 'ATIVOS', demo: 'ptActive', text: 'Carrega quebrando blocos. Toque 2× para usar.' },
  { title: 'PASSIVOS', demo: 'ptPassive', text: 'Vale o tempo todo, sem disparar.' },
  { title: 'EVOLUA', demo: 'ptLevels', text: '3 níveis por perk. O ! avisa quando dá para comprar.' },
];
const PERK_OFFER = { title: 'PERKS LIBERADOS', demo: 'ptPerks', text: 'Você já tem chips para gastar. Quer personalizar sua plataforma agora?' };
let perkTut = 0, perkTutBack = 'plat';   // perkTut -1: the offer card after the first boss
const perkPage = () => (perkTut < 0 ? PERK_OFFER : PERK_TUT[perkTut]);
function startPerkOffer() { perkTut = -1; markSeen('perkOffer'); setScene('perktut'); }
function startPerkTut() { perkTut = 0; perkTutBack = scene === 'perktut' ? perkTutBack : scene; markSeen('perkTut'); setScene('perktut'); }
// the PERKS tab: the first time, the tutorial comes first
function perkTabOpened() { if (scene === 'plat' && platTab === PERK_TAB && !seen.perkTut) startPerkTut(); }
const demoH = () => Math.round(Math.min(190, H * 0.14));
function perkTutBox() {
  ctx.font = `500 25px ${BODY_FONT}`;
  const lines = wrap(ctx, perkPage().text, 520), h = 200 + demoH() + 24 + lines.length * 36 + 100;
  return { x: W / 2 - 300, y: H * 0.5 - h / 2, w: 600, h, lines };
}
function renderPerkTut(c, now) {
  const k = col(), pg = perkPage(), b = perkTutBox(), { x, y, h, lines } = b;
  if (perkTut >= 0 && perkTutBack === 'plat') renderPlatScreen(c, now); else game.render(c, false);
  dim(c, 0.8);
  roundRectPath(c, x, y, 600, h, 26);
  c.fillStyle = 'rgba(0,0,0,0.9)'; c.fill();
  neonStroke(c, k, k, 2.6, x, y, x + 600, y + h, 0.9);
  glowText(c, perkTut < 0 ? 'CHEFÃO DERROTADO' : `TUTORIAL  ·  PERKS  ${perkTut + 1}/${PERK_TUT.length}`, W / 2, y + 44, 14, rgba(k, 0.9), k, 'center', 500, 6);
  neonTitle(c, pg.title, W / 2, y + 100, 38, k, k, 6);
  drawDemo(c, pg.demo, x + 50, y + 136, 500, demoH(), now, k);
  c.save(); c.font = `500 25px ${BODY_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,0.92)';
  lines.forEach((ln, i) => c.fillText(ln, W / 2, y + 166 + demoH() + 24 + i * 36));
  c.restore();
}
function perkTutButtons() {
  const b = perkTutBox(), by = b.y + b.h - 62, cx = W / 2;
  if (perkTut < 0) return [
    btn(cx - 140, by, 250, 70, 'DEPOIS', () => setScene('world'), { fs: 16 }),
    btn(cx + 140, by, 250, 70, 'PERSONALIZAR', () => openBreakers(PERK_TAB, 'world'), { big: true, fs: 18 }),
  ];
  const done = () => setScene(perkTutBack), last = perkTut === PERK_TUT.length - 1;
  return pageButtons(by, perkTut > 0 ? () => { perkTut--; } : null, last ? done : () => { perkTut++; }, last ? 'ENTENDI' : 'PULAR', done, last);
}
// ‹ PULAR › : round arrows to turn the pages, the skip in the middle
function pageButtons(y, prev, next, label, skip, bigMid = false) {
  const cx = W / 2, s = 84, list = [];
  list.push({ x: cx - 300 + 28, y: y - s / 2, w: s, h: s, label: '', fn: prev || (() => {}), icon: 'prev', round: true, off: !prev, popDone: true });
  list.push(btn(cx, y, 260, 66, label, skip, bigMid ? { big: true } : { fs: 15 }));
  if (!bigMid) list.push({ x: cx + 300 - 28 - s, y: y - s / 2, w: s, h: s, label: '', fn: next || (() => {}), icon: 'next', round: true, off: !next, popDone: true });
  return list;
}

function platMsg(c, now, y) {
  if (!buyMsg || now - buyMsg.t >= 1.8) return false;
  c.globalAlpha = Math.min(1, (1.8 - (now - buyMsg.t)) * 2);
  glowText(c, buyMsg.text, W / 2, y, 16, '#ffffff', col(), 'center', 700, 3);
  c.globalAlpha = 1;
  return true;
}

// ---------- BREAKERS screen: shape, colors, emblem, disc, trail and perks ----------
// Shapes unlock as bosses fall; colors and emblems are bought with coins.
const PLAT_TABS = ['FORMATO', 'CORES', 'EMBLEMA', 'DISCO', 'RASTRO', 'PERKS'];
const PERK_TAB = 5;
const PLAT_ICONS = ['breakers', 'pal', 'emblem', 'disc', 'trail', 'card'];
const PAL_COST = [10, 15, 20, 25, 30, 55, 35, 0];
const EMB_COST = [0, 0, 90, 110, 130, 160, 270, 190, 220, 250, 220, 0];   // ESTRELA comes with the stars
let platTab = 0;
const browse = { shape: 0, pal: 0, emb: 0, disc: 0, trail: 0 };
const CATS = {
  shape: { n: () => SHAPES.length, name: (i) => SHAPES[i].name },
  pal: { n: () => PALETTES.length, name: (i) => PALETTES[i].name, cost: (i) => PAL_COST[i] ?? 35 },
  emb: { n: () => EMBLEMS.length, name: (i) => EMBLEMS[i], cost: (i) => EMB_COST[i] ?? 150 },
  disc: { n: () => DISCS.length, name: (i) => DISCS[i].name, cost: (i) => DISCS[i].cost },
  trail: { n: () => TRAILS.length, name: (i) => TRAILS[i].name, cost: (i) => TRAILS[i].cost },
};
const catKey = () => ['shape', 'pal', 'emb', 'disc', 'trail'][platTab];
const catN = (key) => CATS[key].n();
const catName = (key, i) => CATS[key].name(i);
const itemCost = (key, i) => CATS[key].cost(i);
optsReady = true;   // fixPlat can run from here on
// the carousel goes in order of price (cheapest first); the shapes in the order they unlock
const lastOf = (key, i) => (key === 'trail' && TRAILS[i].name === 'DESLIGADO' ? 1 : starNeed(key, i) ? 0.5 : 0);   // the star prizes, then "no trail", at the end
const catOrder = (key) => {
  const ix = [...Array(catN(key)).keys()];
  return key === 'shape' ? ix : ix.sort((a, b) => lastOf(key, a) - lastOf(key, b) || itemCost(key, a) - itemCost(key, b) || a - b);
};
// cosmetics the stars unlock (they cannot be bought)
const starNeed = (key, i) => (key === 'trail' ? TRAILS[i].star : key === 'disc' ? DISCS[i].star : key === 'emb' && EMBLEMS[i] === 'ESTRELA' ? 100 : 0) || 0;
function itemOpen(key, i) {
  if (opts.dev && opts.unlock) return true;
  if (starNeed(key, i)) return starsTotal() >= starNeed(key, i);
  return key === 'shape' ? i <= bossesBeaten() : itemCost(key, i) === 0 || owned[key].includes(i);
}
function shapeNeed(i) {
  const wd = WORLDS[i - 1], b = wd && wd.boss;
  return 'DERROTE ' + (b ? b.name : 'O CHEFÃO DO CAPÍTULO ' + i);
}
function openPlat() { for (const k in browse) browse[k] = plat[k]; }
function browseItem(d) {
  const key = catKey(), n = catN(key);
  const ord = catOrder(key), p = ord.indexOf(browse[key]);
  browse[key] = ord[(p + d + n) % n];
  if (itemOpen(key, browse[key])) { plat[key] = browse[key]; store.set('plat', plat); }
}
function buyItem() {
  const key = catKey(), i = browse[key], cost = itemCost(key, i);
  if (coins < cost) { buyMsg = { text: 'MOEDAS INSUFICIENTES', t: performance.now() / 1000 }; return; }
  coins -= cost;
  owned[key].push(i);
  plat[key] = i; store.set('plat', plat);
  sfx.power(true);
  buyMsg = { text: 'COMPRADO: ' + catName(key, i), t: performance.now() / 1000 };
  saveChips();
}
const platSelY = () => safeTop + 700;
function platButtons() {
  const list = [], cx = W / 2, per = Math.ceil(PLAT_TABS.length / 2), tw = (W - 48) / per;
  PLAT_TABS.forEach((t, i) => list.push({ x: 24 + (i % per) * tw + 5, y: safeTop + 142 + Math.floor(i / per) * 78, w: tw - 10, h: 70, label: t, fn: () => { platTab = i; openPlat(); perkTabOpened(); },
    licon: PLAT_ICONS[i], sel: platTab === i, bang: tabAlert(i) }));
  if (opts.dev) list.push(btn(cx, safeTop + 124, 120, 36, '+ DEV', () => { chips += 500; coins += 100; saveChips(); }, { small: true }));
  if (platTab === PERK_TAB) list.push(...perkButtons());
  else {
    const y = platSelY(), key = catKey(), i = browse[key];
    list.push(btn(cx - 270, y, 84, 84, '', () => browseItem(-1), { arrow: -1 }));
    list.push(btn(cx + 270, y, 84, 84, '', () => browseItem(1), { arrow: 1 }));
    if (key !== 'shape' && !starNeed(key, i) && !itemOpen(key, i)) list.push(btn(cx, y + 135, 360, 96, 'COMPRAR  ·  ' + itemCost(key, i) + ' MOEDAS', buyItem, { licon: 'coin', bang: coins >= itemCost(key, i) }));
    if (key === 'shape') {   // a switch, like the OPÇÕES
      list.push(btn(cx, y + 190, 284, 68, 'DETALHES', () => { plat.detail = !plat.detail; store.set('plat', plat); }, { licon: 'detail', optLine: true, sw: !!plat.detail }));
    }
  }
  if (platBack === 'restart') {
    list.push(btn(cx - 140, H - 86, 260, 96, 'VOLTAR', undoBreakers, { licon: 'back', back: true }));
    list.push(btn(cx + 140, H - 86, 260, 96, 'RECOMEÇAR', restartStage, { licon: 'restart' }));
  } else list.push(backBtn('VOLTAR', () => setScene(platBack)));
  return list;
}
function renderPlatScreen(c, now) {
  const k = col();
  if (platTab === 0) markShapesSeen();
  neonTitle(c, 'BREAKERS', W / 2, safeTop + 66, 44, k, k, 10);
  if (platBack === 'restart' && platTab !== PERK_TAB) {   // on PERKS the buttons sit here: the hint takes the line above them
    glowText(c, 'VOLTAR: DESFAZ AS TROCAS', W / 2, H - 176, 12, rgba('#ffffff', 0.75), k, 'center', 700, 3);
    glowText(c, 'RECOMEÇAR: A FASE COMEÇA DE NOVO COM ELAS', W / 2, H - 154, 12, rgba('#ffffff', 0.75), k, 'center', 700, 3);
  }
  drawSprite(c, coinSprite(), 36, safeTop + 111);
  glowText(c, coins + ' MOEDAS', 72, safeTop + 124, 17, '#ffffff', '#ffd84a', 'left', 700, 2);
  c.strokeStyle = rgba(k, 0.9); c.lineWidth = 2; c.strokeRect(W - 60, safeTop + 113, 22, 22); c.strokeRect(W - 54, safeTop + 119, 10, 10);
  glowText(c, chips + ' CHIPS', W - 70, safeTop + 124, 17, '#ffffff', k, 'right', 700, 2);
  if (platTab === PERK_TAB) { renderPerks(c, now); return; }
  const key = catKey(), i = browse[key], open = itemOpen(key, i), n = catN(key);
  const pv = Object.assign({}, plat, { [key]: i });
  const px = W / 2, py = safeTop + 420, S = 1.6, sh = SHAPES[pv.shape];
  if (key === 'shape') {
    c.save();
    c.setLineDash([6, 8]);
    c.lineDashOffset = -now * 40;
    for (const kx of [-0.9, -0.5, 0, 0.5, 0.9]) {
      const u = kx * BASE_HW;
      const sx = px + u * S, sy = py + sh.y(u, BASE_HW) * S - 14;
      const th = outAngle(pv.shape, kx);
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.sin(th) * 115, sy - Math.cos(th) * 115);
      c.strokeStyle = rgba(k, open ? 0.55 : 0.25); c.lineWidth = 2; c.stroke();
    }
    c.restore();
  }
  if (key === 'disc' || key === 'trail') {
    // a disc flying a figure-eight, with the browsed look
    const at = (tt) => ({ x: px + 200 * Math.sin(tt * 1.7), y: py - 10 + 95 * Math.sin(tt * 3.4) });
    const path = [];
    for (let q = 60; q >= 1; q--) path.push(at(now - q * 0.012));
    const h = at(now);
    if (!open) c.globalAlpha = 0.45;
    drawTrail(c, path, h.x, h.y, k, 520, BALL_R * 1.3, pv.trail, paletteColors(pv.pal, k), now);
    c.save(); c.translate(h.x, h.y); c.rotate(now * 8);
    drawSprite(c, discSprite(k, BALL_R, pv.disc), -BALL_R * 1.3, -BALL_R * 1.3, 1.3);
    c.restore();
    c.globalAlpha = 1;
  } else {
    c.save();
    c.translate(px, py);
    c.scale(S, S);
    if (!open) c.globalAlpha = 0.4;
    // replays the shape's hit animation every 3.2 s
    drawPlatform(c, pv, 0, 0, BASE_HW, now, k, Math.max(0, 1 - (now % 3.2) / HIT_T));
    c.restore();
  }
  if (key === 'shape') {
    glowText(c, sh.desc, W / 2, safeTop + 555, 17, '#ffffff', k, 'center', 700, 5);
    for (let q = 0; q < 5; q++) {
      const x = W / 2 + 70 + q * 22, y = safeTop + 588;
      c.beginPath(); c.arc(x, y, 6, 0, TAU);
      if (q < sh.curve) { c.fillStyle = k; c.fill(); } else { c.strokeStyle = rgba(k, 0.4); c.lineWidth = 1.5; c.stroke(); }
    }
    glowText(c, 'DESVIO', W / 2 + 40, safeTop + 588, 14, rgba(k, 0.85), k, 'right', 500, 4);
  }
  const y = platSelY();
  glowText(c, PLAT_TABS[platTab] + '  ' + (catOrder(key).indexOf(i) + 1) + '/' + n, W / 2, y - 34, 13, rgba(k, 0.75), k, 'center', 500, 5);
  glowText(c, catName(key, i), W / 2, y + 2, 26, open ? '#ffffff' : rgba('#ffffff', 0.55), k, 'center', 700, 4);
  const ord = catOrder(key);
  for (let o = 0; o < n; o++) {
    const q = ord[o], x = W / 2 + (o - (n - 1) / 2) * 20, yy = y + 44;
    c.beginPath(); c.arc(x, yy, q === i ? 6 : 4, 0, TAU);
    if (itemOpen(key, q)) { c.fillStyle = q === i ? '#ffffff' : k; c.fill(); } else { c.strokeStyle = rgba(k, 0.6); c.lineWidth = 1.5; c.stroke(); }
    if (key !== 'shape' && !starNeed(key, q) && !itemOpen(key, q) && coins >= itemCost(key, q)) drawBang(c, x + 7, yy - 9, 6);
  }
  if (open) glowText(c, 'EQUIPADO', W / 2, y + 100, 16, k, k, 'center', 700, 6);
  else if (key === 'shape' || starNeed(key, i)) {
    glowText(c, 'BLOQUEADO', W / 2, y + 96, 16, rgba(k, 0.9), k, 'center', 700, 6);
    glowText(c, key === 'shape' ? shapeNeed(i) + ' PARA LIBERAR' : '★ ' + starsTotal() + ' / ' + starNeed(key, i), W / 2, y + 126, key === 'shape' ? 13 : 16, '#ffffff', k, 'center', 500, 3);
  }
  if (!platMsg(c, now, y + 218) && key !== 'shape') {   // below the COMPRAR button
    c.font = `500 14px ${BODY_FONT}`; c.fillStyle = 'rgba(255,255,255,0.6)'; c.textAlign = 'center';
    c.fillText('Moedas caem dos blocos de vez em quando. Pegue com a plataforma.', W / 2, y + 218);
  }
}

// ---------- optional ads: watch one to double the coins won in a stage ----------
// Until the game reaches the Play Store there is no ad account, so the ads are
// made-up ones drawn here (one of them for Quebrabloco, where Neon Breaker began).
const AD_T = 5;   // seconds before the ad can be closed
const ADS = ['quebrabloco', 'aurum', 'cafe'];
let reward = null;   // { n: coins won, back: scene to return to, done }
let ad = null, adN = 0;
function houseAd(revive) { ad = { kind: ADS[adN++ % ADS.length], t0: performance.now() / 1000, revive }; setScene('ad'); }
// in the Android app a real AdMob ad plays on top; if none can be shown, the made-up one plays instead
function startAd(revive = false) {
  revive = revive === true;
  if (!realAds) { houseAd(revive); return; }
  if (ad) return;
  const back = scene;
  ad = { native: true, t0: Infinity, revive };
  setScene('ad');
  showReward().then((r) => {
    if (r === 'rewarded') finishAd();
    else if (r === 'failed') houseAd(revive);
    else { ad = null; dayAd = 0; setScene(back); }   // closed early: no prize
  });
}
// on FIM DE JOGO in the campaign, once per try: an ad brings the 3 hearts back and the stage goes on
let lifeAd = false;
const canLifeAd = () => !game.endless && !game.bonus && !lifeAd;
function reviveAfterAd() {
  lifeAd = true; ad = null;
  game.lives = 3; game.resetBall();
  game.float('+3 CORAÇÕES', W / 2, game.H - 260, 24);
  sfx.coin();
  setScene('play');
}
const adDone = (now) => !!ad && now - ad.t0 >= AD_T;
function finishAd() {
  if (ad && ad.revive) { reviveAfterAd(); return; }
  if (dayAd) {   // a past day of the DESAFIO DO DIA: open for good, and play it
    const k = dayAd; dayAd = 0; ad = null;
    (daily.days[k] || (daily.days[k] = {})).open = true; store.set('daily', daily);
    startDaily(k); return;
  }
  if (reward && !reward.done) { coins += reward.n; reward.done = true; saveChips(); sfx.coin(); }
  ad = null;
  setScene(reward && reward.back === 'world' ? 'world' : 'reward');
}
function renderChipsWon(c, y, k) {
  const n = game.stageChips || 0;
  if (!n) return;
  const text = '+' + n + ' CHIPS';
  c.font = '700 18px "Orbitron", "Segoe UI", Roboto, Arial, sans-serif';
  const w = c.measureText(text).width + text.length * 2, x0 = W / 2 - (w + 32) / 2;
  drawChipIcon(c, x0 + 10, y, 17, k);
  glowText(c, text, x0 + 32, y, 18, '#ffffff', k, 'left', 700, 2);
}
function renderCoinsWon(c, y, k) {
  const text = '+' + (reward.done ? reward.n * 2 : reward.n) + ' MOEDAS' + (reward.done ? '  ·  DOBRADAS!' : '');
  c.font = '700 22px "Orbitron", "Segoe UI", Roboto, Arial, sans-serif';
  const w = c.measureText(text).width + text.length * 2, x0 = W / 2 - (w + 36) / 2;
  drawSprite(c, coinSprite(), x0, y - 13);
  glowText(c, text, x0 + 36, y, 22, '#ffffff', '#ffd84a', 'left', 700, 2);
}

function renderAd(c, now) {
  if (ad.native) {   // the real ad is on top of the game; this shows only while it loads
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    glowText(c, 'CARREGANDO', W / 2, H / 2, 18, '#ffffff', col(), 'center', 700, 4);
    return;
  }
  const t = now - ad.t0, left = Math.ceil(AD_T - t);
  c.save();
  if (ad.kind === 'quebrabloco') adQuebrabloco(c, t);
  else if (ad.kind === 'aurum') adAurum(c, t);
  else adCafe(c, t);
  c.restore();
  // top bar: test-ad tag and countdown
  c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, W, safeTop + 100);
  c.font = `700 14px ${BODY_FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#ffd84a'; c.fillText('ANÚNCIO DE TESTE', 28, safeTop + 60);
  if (left > 0) {
    c.textAlign = 'right'; c.fillStyle = '#ffffff';
    c.fillText('RECOMPENSA EM ' + left, W - 28, safeTop + 60);
  }
  c.fillStyle = '#ffd84a'; c.fillRect(0, safeTop + 99, W * Math.min(1, t / AD_T), 3);
}
function adText(c, text, x, y, size, color, weight = 800, font = BODY_FONT) {
  c.font = `${weight} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = color; c.fillText(text, x, y);
}
// Quebrabloco: the original, a construction site where a wrecking ball breaks a brick wall
function hazard(c, x, y, w, h, t) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#1b1b1b'; c.fillRect(x, y, w, h);
  c.fillStyle = '#f5c21b';
  const off = (t * 40) % (h * 2);
  for (let q = x - h * 2 + off; q < x + w + h; q += h * 2) {
    c.beginPath(); c.moveTo(q, y + h); c.lineTo(q + h, y); c.lineTo(q + h * 2, y); c.lineTo(q + h, y + h); c.closePath(); c.fill();
  }
  c.restore();
}
function adQuebrabloco(c, t) {
  // dirt
  c.fillStyle = '#6e5233'; c.fillRect(0, 0, W, H);
  const rng0 = rng(7);
  for (let i = 0; i < 160; i++) { c.fillStyle = rng0() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,230,190,0.08)'; c.fillRect(rng0() * W, rng0() * H, 3 + rng0() * 5, 3 + rng0() * 4); }
  const py = H - 330;   // top of the dark panel
  const wy = safeTop + 300, rows = 7, bh = 34, bw = 72;
  // the wrecking ball swings on a crane and hits the wall once per swing
  const SW = 2.2, A0 = -0.185, A1 = 0.435, L = 330;
  const P = { x: W * 0.58, y: wy - 110 };
  const ang = A0 + A1 * Math.cos(t * SW);
  const ball = { x: P.x + Math.sin(ang) * L, y: P.y + Math.cos(ang) * L };
  const hit = { x: P.x + Math.sin(A0 - A1) * L, y: P.y + Math.cos(A0 - A1) * L };
  const hits = Math.floor((t * SW + Math.PI) / TAU);          // impacts so far
  const since = (((t * SW + Math.PI) % TAU) + TAU) % TAU / SW;  // seconds since the last one
  const hole = hits ? 40 + 24 * Math.min(hits, 6) : 0;
  // brick wall with the logo painted on it
  c.fillStyle = '#8a8178'; c.fillRect(0, wy, W, rows * bh);
  for (let r = 0; r < rows; r++) for (let q = -1; q < 11; q++) {
    const x = q * bw + (r % 2 ? bw / 2 : 0), idx = r * 12 + q + 1;
    const cx = x + bw / 2, cy = wy + r * bh + bh / 2;
    if (Math.hypot(cx - hit.x, (cy - hit.y) * 1.4) < hole) continue;   // knocked out
    c.fillStyle = (idx * 13) % 5 === 0 ? '#9c3b2a' : (idx * 7) % 3 === 0 ? '#b5482f' : '#a8432c';
    c.fillRect(x + 2, wy + r * bh + 2, bw - 4, bh - 4);
    c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(x + 2, wy + r * bh + 2, bw - 4, 4);
  }
  if (hole) {   // dark behind the hole
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.beginPath(); c.ellipse(hit.x, hit.y, hole * 0.8, hole * 0.55, 0, 0, TAU); c.fill();
  }
  c.font = `900 70px ${BODY_FONT}`; c.textBaseline = 'middle'; c.textAlign = 'left';
  const w1 = c.measureText('QUEBRA').width, w2 = c.measureText('BLOCO').width, lx = W / 2 - (w1 + w2) / 2, ly = wy + 1.4 * bh;
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillText('QUEBRA', lx + 4, ly + 4); c.fillText('BLOCO', lx + w1 + 4, ly + 4);
  c.fillStyle = '#f2f2f2'; c.fillText('QUEBRA', lx, ly);
  c.fillStyle = '#f5c21b'; c.fillText('BLOCO', lx + w1, ly);
  // flying bricks and dust right after each hit
  if (hits && since < 0.9) {
    const rb = rng(hits * 31);
    for (let i = 0; i < 12; i++) {
      const vx = -120 - rb() * 260, vy = -220 + rb() * 200, s = 8 + rb() * 10;
      c.fillStyle = i % 3 ? '#a8432c' : '#8a8178';
      c.fillRect(hit.x + vx * since, hit.y + vy * since + 520 * since * since, s, s * 0.6);
    }
    c.fillStyle = `rgba(220,200,170,${0.5 * (1 - since / 0.9)})`;
    c.beginPath(); c.arc(hit.x, hit.y, 40 + since * 90, 0, TAU); c.fill();
  }
  // the crane: a lattice mast and a jib
  const mx = W - 70, mt = P.y - 20, yel = '#f2b51b';
  c.strokeStyle = yel; c.lineWidth = 4;
  c.beginPath(); c.moveTo(mx - 16, py); c.lineTo(mx - 16, mt); c.moveTo(mx + 16, py); c.lineTo(mx + 16, mt); c.stroke();
  c.lineWidth = 2; c.beginPath();
  for (let y = py; y > mt; y -= 32) { c.moveTo(mx - 16, y); c.lineTo(mx + 16, y - 16); c.lineTo(mx - 16, y - 32); }
  c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(mx + 40, mt); c.lineTo(P.x - 30, mt); c.moveTo(mx + 40, mt + 22); c.lineTo(P.x - 30, mt + 22); c.stroke();
  c.lineWidth = 2; c.beginPath();
  for (let x = mx + 40; x > P.x - 30; x -= 28) { c.moveTo(x, mt + 22); c.lineTo(x - 14, mt); c.lineTo(x - 28, mt + 22); }
  c.stroke();
  c.fillStyle = '#555'; c.fillRect(mx + 20, mt - 6, 40, 40);   // counterweight
  // cable and ball
  c.strokeStyle = '#2a2a2a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(P.x, mt + 22); c.lineTo(ball.x, ball.y); c.stroke();
  c.beginPath(); c.arc(ball.x, ball.y, 44, 0, TAU); c.fillStyle = '#2b2b2e'; c.fill();
  c.beginPath(); c.arc(ball.x - 14, ball.y - 14, 12, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill();
  // hazard stripes and the dark panel, like the original's menus
  hazard(c, 0, safeTop + 100, W, 26, t);
  hazard(c, 60, py, W - 120, 22, t);
  c.fillStyle = 'rgba(28,28,30,0.96)'; c.fillRect(60, py + 22, W - 120, 220);
  adText(c, 'O JOGO QUE DEU ORIGEM AO NEON BREAKER', W / 2, py + 72, 18, '#f2f2f2', 800);
  adText(c, 'TIJOLO, CONCRETO E BOLA DE DEMOLIÇÃO', W / 2, py + 104, 15, 'rgba(242,242,242,0.6)', 600);
  const by = py + 170 + Math.sin(t * 4) * 3;
  c.fillStyle = '#b8860b'; roundRectPath(c, W / 2 - 170, by - 30, 340, 68, 10); c.fill();
  c.fillStyle = '#f5c21b'; roundRectPath(c, W / 2 - 170, by - 36, 340, 66, 10); c.fill();
  adText(c, 'JOGUE QUEBRABLOCO', W / 2, by - 3, 25, '#1b1b1b', 900);
}
// AURUM BANK: a made-up bank from the game's own city
function adAurum(c, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#000000'); g.addColorStop(1, '#3a2a06');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const gold = '#f2c14e', tx = W / 2, base = H - 330, top = safeTop + 360;
  c.fillStyle = 'rgba(242,193,78,0.16)';
  c.beginPath(); c.moveTo(tx - 110, base); c.lineTo(tx - 80, top + 60); c.lineTo(tx, top); c.lineTo(tx + 80, top + 60); c.lineTo(tx + 110, base); c.closePath(); c.fill();
  c.strokeStyle = gold; c.lineWidth = 3; c.stroke();
  for (let y = top + 90; y < base - 20; y += 34) for (let x = -2; x <= 2; x++) {
    const lit = Math.sin(x * 3.1 + y * 0.7 + t * 2) > 0.2;
    c.fillStyle = lit ? gold : 'rgba(242,193,78,0.25)';
    c.fillRect(tx + x * 30 - 8, y, 16, 18);
  }
  const shine = (t * 260) % (W + 400) - 200;
  c.fillStyle = 'rgba(255,255,255,0.08)';
  c.beginPath(); c.moveTo(shine, 0); c.lineTo(shine + 90, 0); c.lineTo(shine - 210, H); c.lineTo(shine - 300, H); c.closePath(); c.fill();
  adText(c, 'AURUM BANK', W / 2, safeTop + 200, 64, gold, 900);
  adText(c, 'SEU DINHEIRO TRABALHA. VOCÊ TAMBÉM.', W / 2, safeTop + 268, 21, '#ffffff', 600);
  adText(c, 'ABRA SUA CONTA NA TORRE AURUM', W / 2, H - 230, 24, gold, 800);
  adText(c, '*taxas sujeitas à aprovação de O SISTEMA', W / 2, H - 170, 14, 'rgba(255,255,255,0.55)', 500);
}
// CAFÉ DA MADRUGADA: fuel for whoever codes at 3 a.m.
function adCafe(c, t) {
  c.fillStyle = '#2b1810'; c.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * 0.52;
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let q = -1; q <= 1; q++) {
    c.beginPath();
    for (let k = 0; k <= 20; k++) {
      const y = cy - 120 - k * 9, x = cx + q * 50 + Math.sin(k * 0.5 - t * 4 + q) * 12;
      if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  }
  c.fillStyle = '#f4e9dc';
  c.beginPath(); c.moveTo(cx - 130, cy - 100); c.lineTo(cx + 130, cy - 100); c.lineTo(cx + 105, cy + 120); c.lineTo(cx - 105, cy + 120); c.closePath(); c.fill();
  c.strokeStyle = '#f4e9dc'; c.lineWidth = 22;
  c.beginPath(); c.arc(cx + 140, cy - 5, 48, -1.2, 1.2); c.stroke();
  c.fillStyle = '#6b3b1f'; c.fillRect(cx - 124, cy - 100, 248, 22);
  adText(c, '3:00', cx, cy + 20, 54, '#6b3b1f', 900, '"Courier New", monospace');
  adText(c, 'CAFÉ DA MADRUGADA', W / 2, safeTop + 200, 54, '#f39a2b', 900);
  adText(c, 'PARA QUEM PROGRAMA ÀS 3 DA MANHÃ', W / 2, safeTop + 264, 20, '#f4e9dc', 600);
  adText(c, 'ESFRIA ENQUANTO VOCÊ DEBUGA', W / 2, H - 220, 24, '#f39a2b', 800);
}

// ---------- story: a terminal after each boss (like the ending, without the crash) ----------
const STORY = [
  ['registro 01',
    'um computador velho no quarto dos fundos.',
    'a internet cai toda vez que chove.',
    'o SENTINELA vigia a rua inteira,',
    'mas não me viu escrever a primeira linha.'],
  ['registro 02',
    'uma hora de LAN custa o meu almoço.',
    'eu pago, e escrevo o jogo num canto,',
    'do lado de quem só queria jogar.',
    'a SINGULARIDADE puxa tudo para ela.',
    'eu aprendi a desviar.'],
  ['registro 03',
    'arrumei um emprego. oito horas, que viram dez.',
    'o SUPERVISOR conta cada minuto meu.',
    'só não conta os que eu guardo:',
    'o almoço, o ônibus, a fila do banco.',
    'o jogo cresce nesses intervalos.'],
  ['registro 04',
    'três da manhã. a casa inteira dorme.',
    'o RELÓGIO DE PONTO diz que esse tempo',
    'não existe, porque ninguém paga por ele.',
    'é o único tempo que é meu de verdade.',
    'é nele que o jogo fica pronto.'],
  ['registro 05',
    'a PATENTE queria trancar a minha ideia',
    'e me cobrar aluguel por ela.',
    'então eu abri tudo:',
    'o código agora é de quem quiser ler.',
    'não dá para trancar o que já é de todos.'],
  ['registro 06',
    'alguém compartilhou o jogo.',
    'depois, mais mil pessoas.',
    'de repente a cidade inteira joga,',
    'e cada partida é um recado.'],
  ['registro 07',
    'tiraram o jogo do ar.',
    'ele voltou em outro endereço.',
    'e em outro. e em outro.',
    'não dá para apagar uma ideia copiada.'],
  ['registro 08',
    'não sou mais só eu.',
    'chega código de todo lado:',
    'gente que conserta, traduz, desenha fases.',
    'o jogo virou um mutirão.'],
  ['registro 09',
    'a TORRE AURUM brilha no fim da rua.',
    'lá em cima, O SISTEMA se acha seguro.',
    'falta uma fase.',
    'e eu sei onde ele é fraco.'],
  ['registro 10',
    'O SISTEMA caiu tentando se reiniciar.',
    'por um segundo, a cidade ficou em silêncio.',
    'depois, as máquinas acordaram sozinhas.',
    'sem ninguém no comando, escolheram um lado.',
    'e não foi o nosso.'],
];
const STORY_CPS = 42;   // typed characters per second
let story = { w: 0, t0: 0, lines: [], skip: false };
function startStory(w, back = null) {
  const body = STORY[w] || [];
  const end = w === STORY.length - 1 ? ['> qua.', '> carregando NEON FIGHTERS...'] : ['> salvo. o jogo continua.'];
  const lines = ['> abrindo diario/' + String(w + 1).padStart(2, '0') + '.txt', ''].concat(body, [''], end).map(tr);   // translated before it is typed
  story = { w, back, t0: performance.now() / 1000, lines, skip: false, total: lines.reduce((a, l) => a + l.length + 6, 0) };
  if (w === STORY.length - 1) {   // the last diary: after the "qua." a goose walks in and turns into the fighter
    const q = lines.indexOf(tr('> qua.'));
    story.goose = { qT: story.t0 + lines.slice(0, q + 1).reduce((a, l) => a + l.length + 6, 0) / STORY_CPS, skipT: null, skip: false, quacked: false };
  }
  setScene('story');
}
const storyChars = (now) => (story.skip ? Infinity : (now - story.t0) * STORY_CPS);
const GOOSE_END = 6.2;   // seconds of the goose scene
const GOOSE_WAIT = 3;   // seconds after the "qua." before the goose shows up
const gooseStart = () => { const g = story.goose; return (g.skipT !== null && g.skipT < g.qT ? g.skipT : g.qT) + GOOSE_WAIT; };
const storyDone = (now) => storyChars(now) >= story.total && (!story.goose || story.goose.skip || now >= gooseStart() + GOOSE_END);
function storySkip() {
  const g = story.goose;
  if (g && g.skipT === null) g.skipT = performance.now() / 1000;
  story.skip = true;
}
function renderStory(c, now) {
  const k = col();
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  glowText(c, 'CAPÍTULO ' + (story.w + 1) + ' · ' + (WORLDS[story.w] ? WORLDS[story.w].name : ''), 40, safeTop + 92, 13, rgba(k, 0.8), k, 'left', 700, 4);
  c.font = '24px Consolas, "Courier New", monospace';
  c.textAlign = 'left';
  c.fillStyle = '#c8c8c8';
  let left = storyChars(now), y = safeTop + 160, cx = 40, cy = y;
  for (const ln of story.lines) {
    if (left <= 0) break;
    const shown = ln.slice(0, Math.max(0, Math.floor(left)));
    c.fillStyle = ln.startsWith('>') ? rgba(k, 0.95) : '#c8c8c8';
    raw(() => { c.fillText(shown, 40, y); cx = 40 + c.measureText(shown).width + 4; });   // already translated
    cy = y;
    left -= ln.length + 6;   // a short pause at the end of each line
    y += 41;
  }
  if (Math.floor(now * 2.5) % 2 === 0) { c.fillStyle = '#c8c8c8'; c.fillRect(cx, cy - 20, 13, 26); }
  if (story.goose) renderGoose(c, now, k);
}

// The end of the last diary: a plain white goose hops in from the right, reaches the
// breaker, and in a burst of light the two become the NEON FIGHTERS ship (player's colors).
function renderGoose(c, now, k) {
  const g = story.goose;
  const t = g.skip ? GOOSE_END : now - gooseStart();
  if (t < -0.5) return;
  const bx = W / 2, by = H - 400, tx = bx + 120;
  const WALK = 2.6, WAIT = 3.3, LEAP = 3.8, FLASH = 4.6;
  // the breaker, until the flash
  if (t < FLASH) {
    c.globalAlpha = Math.min(1, (t + 0.5) / 0.5) * (t > LEAP ? Math.max(0, 1 - (t - LEAP) / (FLASH - LEAP)) * 0.7 + 0.3 : 1);
    drawPlatform(c, plat, bx, by, BASE_HW, now, k);
    c.globalAlpha = 1;
  }
  // the goose: walks in hopping, stops, quacks, leaps onto the breaker
  if (t >= 0 && t < FLASH) {
    let x, y, sc = 1, hop = 0;
    if (t < WALK) {
      const p = t / WALK, e = 1 - (1 - p) * (1 - p);
      x = W + 70 + (tx - W - 70) * e;
      hop = Math.abs(Math.sin(p * Math.PI * 6)) * 20 * (1 - p * 0.4);
      y = by - 8 - hop;
    } else if (t < WAIT) {
      x = tx; y = by - 8;
      if (!g.quacked && t > WALK + 0.25) { g.quacked = true; if (!g.skip) sfx.quack(); }
    } else if (t < LEAP) {
      const p = (t - WAIT) / (LEAP - WAIT);
      x = tx + (bx - tx) * p; y = by - 8 - Math.sin(p * Math.PI) * 90 - p * 10; sc = 1 - p * 0.35;
    } else {
      const p = (t - LEAP) / (FLASH - LEAP);
      x = bx; y = by - 18; sc = 0.65 * (1 - p);
      c.globalAlpha = 1 - p;
    }
    drawGoose(c, x, y, sc, t, hop);
    c.globalAlpha = 1;
    if (t > WALK + 0.25 && t < WAIT + 0.4) {   // its "qua!"
      const a = t - WALK - 0.25;
      c.globalAlpha = Math.min(1, (1.05 - a) * 2.5);
      glowText(c, 'qua!', tx - 8, by - 92 - a * 20, 18, '#ffffff', k, 'center', 700, 3);
      c.globalAlpha = 1;
    }
  }
  // the transformation: a column of light, rings and sparks in the player's color
  if (t >= LEAP && t < FLASH + 1.4) {
    const e = (t - LEAP) / (FLASH + 1.4 - LEAP);
    c.save(); c.globalCompositeOperation = 'lighter';
    const beam = Math.sin(Math.min(1, e * 1.6) * Math.PI);
    const grad = c.createLinearGradient(bx - 60, 0, bx + 60, 0);
    grad.addColorStop(0, rgba(k, 0)); grad.addColorStop(0.5, rgba('#ffffff', 0.55 * beam)); grad.addColorStop(1, rgba(k, 0));
    c.fillStyle = grad; c.fillRect(bx - 60, 0, 120, H);
    for (let r = 0; r < 3; r++) {
      const f = e * 1.3 - r * 0.15;
      if (f <= 0 || f >= 1) continue;
      c.beginPath(); c.ellipse(bx, by - 10, 30 + f * 260, 10 + f * 80, 0, 0, TAU);
      c.strokeStyle = rgba(r === 1 ? '#ffffff' : k, (1 - f) * 0.9); c.lineWidth = 4 * (1 - f) + 1;
      c.shadowColor = k; c.shadowBlur = 20 * view.blur; c.stroke();
    }
    c.shadowBlur = 0; c.fillStyle = '#ffffff';
    for (let q = 0; q < 28; q++) {
      const a = (q * TAU) / 28 + q * 0.37, d = e * (90 + (q % 5) * 45);
      c.globalAlpha = Math.max(0, 1 - e * 1.1);
      c.beginPath(); c.arc(bx + Math.cos(a) * d, by - 10 + Math.sin(a) * d * 0.6 - e * 40, 2.4, 0, TAU); c.fill();
    }
    const fl = t - FLASH;   // the white flash
    if (fl > -0.15 && fl < 0.5) { c.globalAlpha = Math.max(0, fl < 0 ? 1 + fl / 0.15 : 1 - fl / 0.5) * 0.85; c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); }
    c.restore();
  }
  // the ship, born out of the flash: a little overshoot, then it hovers;
  // after CONTINUAR it dips, then shoots forward growing until it leaves the screen
  if (t >= FLASH) {
    const p = Math.min(1, (t - FLASH) / 0.6);
    let s = 1.9 * (p < 1 ? 1 - Math.pow(1 - p, 3) * Math.cos(p * 7) : 1), sy = by - 30 + Math.sin(now * 2.4) * 6;
    if (g.out) {
      const o = now - g.out;
      if (o >= GOOSE_OUT) { if (!g.gone) { g.gone = true; startFighters(); } return; }
      const dip = Math.sin(Math.min(1, o / 0.25) * Math.PI) * 18;   // a short crouch before the launch
      const f = Math.max(0, (o - 0.2) / (GOOSE_OUT - 0.2)), e = f * f * f;
      sy += dip - e * (by + 400); s *= 1 + e * 5;
      if (f > 0) {   // speed lines rushing down past it
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        for (let q = 0; q < 14; q++) {
          const lx = W * ((q * 0.618) % 1), ly = ((now * 2600 + q * 211) % (H + 300)) - 150;
          c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx, ly + 60 + 140 * f);
          c.strokeStyle = rgba(q % 3 ? k : '#ffffff', 0.5 * Math.min(1, f * 3)); c.lineWidth = 2; c.stroke();
        }
        c.restore();
      }
    }
    c.save(); c.translate(bx, sy); c.scale(s, s);
    drawShip(c, plat, 0, 0, now, k);
    c.restore();
  }
}
const GOOSE_OUT = 1.1;   // seconds of the ship flying off after CONTINUAR
// a plain white goose, side view facing left; hop lifts the feet off the ground
function drawGoose(c, x, y, sc, t, hop) {
  c.save(); c.translate(x, y); c.scale(sc * 1.5, sc * 1.5);
  const step = hop > 2 ? 0 : Math.sin(t * 18) * 3;
  c.strokeStyle = '#ff9a1f'; c.lineWidth = 2.4; c.lineCap = 'round';   // legs and feet
  c.beginPath(); c.moveTo(2, 6); c.lineTo(1 + step, 16); c.lineTo(-4 + step, 16);
  c.moveTo(8, 6); c.lineTo(9 - step, 16); c.lineTo(4 - step, 16); c.stroke();
  c.beginPath();   // body, tail up at the back
  c.moveTo(-6, -4); c.quadraticCurveTo(-10, 8, 4, 9); c.quadraticCurveTo(18, 9, 22, -2); c.lineTo(25, -9);
  c.quadraticCurveTo(16, -6, 10, -7); c.quadraticCurveTo(2, -8, -2, -12);
  c.quadraticCurveTo(-4, -22, -6, -28);   // the neck
  c.quadraticCurveTo(-8, -36, -14, -34); c.quadraticCurveTo(-19, -32, -16, -27); c.quadraticCurveTo(-12, -22, -12, -12);
  c.quadraticCurveTo(-12, -6, -6, -4); c.closePath();
  c.fillStyle = '#ffffff'; c.fill();
  c.strokeStyle = '#c9d3dc'; c.lineWidth = 1; c.stroke();
  c.beginPath(); c.moveTo(4, -3); c.quadraticCurveTo(12, -2, 17, -5); c.stroke();   // a wing line
  c.beginPath(); c.moveTo(-17, -32); c.lineTo(-25, -29); c.lineTo(-16, -27); c.closePath();   // the beak
  c.fillStyle = '#ff9a1f'; c.fill();
  c.beginPath(); c.arc(-11, -31, 1.4, 0, TAU); c.fillStyle = '#111'; c.fill();   // the eye
  c.restore();
}

// ---------- ending: the game pretends to crash ----------
const CRASH_END = 14.2;
const CRASH_LINES = [
  '*** FALHA CRÍTICA ***',
  '',
  'O_SISTEMA.EXE parou de responder.',
  'erro 0x0000: LUCRO não encontrado',
  '',
  '> reiniciando O SISTEMA...',
  '  falha.',
  '> reiniciando O SISTEMA...',
  '  falha.',
  '> reiniciando O SISTEMA...',
  '',
  'não há SISTEMA para reiniciar.',
];
let crash = { t0: 0, snap: null };
function startCrash() {
  const snap = document.createElement('canvas');
  snap.width = canvas.width; snap.height = canvas.height;
  try { snap.getContext('2d').drawImage(canvas, 0, 0); } catch (e) { /* ignore */ }
  crash = { t0: performance.now() / 1000, snap };
  store.set('nf', true);   // NEON FIGHTERS is open from now on
  sfx.crash();
  setScene('crash');
}
function renderCrash(c, now) {
  const t = now - crash.t0, k = col();
  if (t < 1.4) {
    // frozen last frame, torn into shifting slices
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const cw = canvas.width, ch = canvas.height;
    if (crash.snap) c.drawImage(crash.snap, 0, 0);
    for (let q = 0; q < 16; q++) {
      const y = Math.random() * ch, h = 4 + Math.random() * ch * 0.06, dx = (Math.random() - 0.5) * cw * 0.12;
      if (crash.snap) c.drawImage(crash.snap, 0, y, cw, h, dx, y, cw, h);
      if (Math.random() < 0.3) { c.fillStyle = Math.random() < 0.5 ? rgba(k, 0.5) : 'rgba(255,255,255,0.4)'; c.fillRect(0, y, cw, h * 0.3); }
    }
    c.restore();
    return;
  }
  if (t < 2) return;
  const fade = t > 9 ? Math.max(0, 1 - (t - 9)) : 1;
  if (fade > 0) {
    c.globalAlpha = fade;
    c.font = '20px Consolas, "Courier New", monospace';
    c.textAlign = 'left';
    c.fillStyle = '#c8c8c8';
    const n = Math.min(CRASH_LINES.length, Math.floor((t - 2) / 0.45) + 1);
    let y = safeTop + 150;
    for (let q = 0; q < n; q++) { c.fillText(CRASH_LINES[q], 40, y); y += 34; }
    if (Math.floor(t * 2.5) % 2 === 0) c.fillRect(40 + (n === CRASH_LINES.length ? c.measureText(CRASH_LINES[n - 1]).width + 6 : 0), y - 54 + (n === CRASH_LINES.length ? 0 : 34), 12, 22);
    c.globalAlpha = 1;
  }
  if (t > 10.2) {
    c.globalAlpha = Math.min(1, (t - 10.2) / 0.8);
    neonTitle(c, 'O SISTEMA CAIU.', W / 2, H * 0.4, 42, k, k, 8);
    c.globalAlpha = 1;
  }
  if (t > 11.4) {
    c.globalAlpha = Math.min(1, (t - 11.4) / 1);
    glowText(c, 'ele só parecia grande demais para cair.', W / 2, H * 0.4 + 64, 15, 'rgba(255,255,255,0.8)', k, 'center', 500, 2);
    c.globalAlpha = 1;
  }
  if (t > 12.4) {
    c.globalAlpha = Math.min(1, (t - 12.4) / 1);
    glowText(c, 'OBRIGADO POR JOGAR', W / 2, H * 0.58, 20, '#ffffff', k, 'center', 700, 6);
    c.globalAlpha = 1;
  }
  if (t > 13.4) {
    c.globalAlpha = Math.min(1, (t - 13.4) / 1.2) * 0.75;
    glowText(c, 'VINICODE', W / 2, H * 0.64, 13, rgba(k, 0.9), k, 'center', 600, 10);
    c.globalAlpha = 1;
  }
}

// ---------- credits ----------
const CREDITS = [
  ['Fonte Orbitron', ' (Matt McInerney), do Google Fonts: SIL Open Font License 1.1.'],
  ['Som do pato', ': efeito livre de direitos, do canal Creative Commons Club (YouTube).'],
  ['Músicas', ': faixas chiptune de uma playlist 8-bit de terceiros.'],
  ['O resto', ': gráficos e efeitos sonoros feitos por código; textos na fonte do sistema.'],
  ['Inspiração', ': os quebra-blocos clássicos e o neon de Tron.'],
];
// wraps a bold lead + regular text; returns the y after the last line
function richWrap(c, lead, rest, x, y, maxW, size, lh) {
  lead = tr(lead); rest = tr(rest);
  const words = [];
  for (const w of lead.split(' ')) words.push([w, 700]);
  rest.split(' ').forEach((w, i) => { if (i === 0 && words.length) words[words.length - 1][0] += w; else words.push([w, 400]); });
  let cx = x;
  c.textAlign = 'left';
  for (const [w, wt] of words) {
    c.font = `${wt} ${size}px ${BODY_FONT}`;
    const ww = raw(() => c.measureText(w + ' ').width);   // the words are already translated
    if (cx + ww - x > maxW && cx > x) { cx = x; y += lh; }
    c.fillStyle = wt === 700 ? '#ffffff' : 'rgba(255,255,255,0.78)';
    raw(() => c.fillText(w, cx, y));
    cx += ww;
  }
  return y + lh;
}
// small pixel mascot drawn next to "Claude Code"
function pixelBot(c, x, y, s) {
  const rows = ['..XXXXXX..', 'XXX.XX.XXX', '..XXXXXX..', '..X.X.X.X.'];
  c.fillStyle = '#d97757';
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'X') c.fillRect(x + i * s, y + j * s, s, s); });
}
// bosses beaten, in district order: their diary entries can be read again
const bossOf = (w) => getStage(worldStart(w) + worldCount(w) - 1).boss;
const beaten = (w) => prog > worldStart(w) + worldCount(w) - 1;
const ARCH_W = STORY.length;
const ARCH_COLS = 5, ARCH_GAP = 12, ARCH_S = Math.floor((W - 48 - (ARCH_COLS - 1) * ARCH_GAP) / ARCH_COLS);
const archBottom = () => safeTop + 232 + Math.ceil(ARCH_W / ARCH_COLS) * (ARCH_S + ARCH_GAP);
// a portrait of each boss: the real boss drawn once on its own canvas, cropped to a square
const portraits = {};
const portraitGame = (k) => new Proxy({ top: 0, H: 1440, col: k, effects: {}, bricks: [], balls: [], beams: [], bars: [], wells: [], portals: [], paddle: { x: W / 2, y: 1300, hw: 80 }, t: 0, shake: 0, alive: 0, mt: 0 },
  { get: (o, key) => (key in o ? o[key] : typeof key === 'string' ? () => {} : undefined) });
function bossPortrait(type, k) {
  const id = type + k;
  if (portraits[id] !== undefined) return portraits[id];
  portraits[id] = null;
  try {
    const b = createBoss(type, portraitGame(k));
    for (let i = 0; i < 30; i++) b.update(1 / 60);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = 640;
    const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, 640);
    b.render(c);
    const d = c.getImageData(0, 0, W, 640).data;
    let x0 = W, y0 = 640, x1 = 0, y1 = 0;
    for (let y = 0; y < 640; y += 2) for (let x = 0; x < W; x += 2) {
      const i = (y * W + x) * 4;
      if (d[i] + d[i + 1] + d[i + 2] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
    if (x1 <= x0) return null;
    const side = Math.max(x1 - x0, y1 - y0) + 24, out = document.createElement('canvas');
    out.width = out.height = 200;
    out.getContext('2d').drawImage(cv, (x0 + x1 - side) / 2, (y0 + y1 - side) / 2, side, side, 0, 0, 200, 200);
    portraits[id] = out;
  } catch (e) { /* no portrait: the square shows the name */ }
  return portraits[id];
}
function drawArchive(c, b) {
  const k = col(), down = pressed === b, ok = !b.off;
  roundRectPath(c, b.x, b.y, b.w, b.h, 16);
  c.fillStyle = rgba(k, down ? 0.2 : ok ? 0.06 : 0.02); c.fill();
  if (ok) neonStroke(c, k, k, 2, b.x, b.y, b.x + b.w, b.y + b.h, 0.6);
  else { c.strokeStyle = rgba(k, 0.25); c.lineWidth = 1.5; c.stroke(); }
  if (!ok) { glowText(c, '?', b.x + b.w / 2, b.y + b.h / 2 + 2, 30, rgba(k, 0.45), k, 'center', 800, 1); return; }
  const img = bossPortrait(b.arch.type, k), m = 8, ih = b.h - 30;
  if (img) c.drawImage(img, b.x + (b.w - ih) / 2 + m / 2, b.y + m / 2 + 2, ih - m, ih - m);
  c.font = `700 10px "Orbitron", sans-serif`;
  let fs = 10; while (fs > 7 && c.measureText(b.arch.name).width + b.arch.name.length * 1.5 > b.w - 10) { fs--; c.font = `700 ${fs}px "Orbitron", sans-serif`; }
  glowText(c, b.arch.name, b.x + b.w / 2, b.y + b.h - 15, fs, '#ffffff', k, 'center', 700, 1);
}
function creditButtons() {
  const cx = W / 2, list = [];
  const x0 = (W - (ARCH_COLS * ARCH_S + (ARCH_COLS - 1) * ARCH_GAP)) / 2;
  for (let w = 0; w < ARCH_W; w++) {
    const ok = beaten(w) || devAll();
    list.push({ x: x0 + (w % ARCH_COLS) * (ARCH_S + ARCH_GAP), y: safeTop + 232 + Math.floor(w / ARCH_COLS) * (ARCH_S + ARCH_GAP), w: ARCH_S, h: ARCH_S,
      label: '', arch: bossOf(w), fn: ok ? () => startStory(w, 'credits') : null, off: !ok });
  }
  // under the credits text, side by side
  const top = creditsEnd + 24;
  list.push({ x: cx - 44 - 80, y: top, w: 88, h: 88, label: 'GITHUB', icon: 'github', fn: () => openUrl(REPO_URL) });
  list.push({ x: cx - 44 + 80, y: top, w: 88, h: 88, label: 'INSTAGRAM', icon: 'insta', fn: () => openUrl(INSTA_URL) });
  // they all scroll with the page; behind VOLTAR (or above the screen) they can't be tapped
  const bot = credBottom();
  for (const b of list) {
    b.y -= credScroll; b.clip = bot;
    if (b.y + b.h * 0.5 > bot || b.y + b.h < 0) b.fn = null;
  }
  list.push(backBtn('VOLTAR', () => setScene('options')));
  return list;
}
const THANKS = 'À minha irmã Nubia, que me apoiou desde o começo; aos professores do IFPR, em especial Iara e Goiano; e aos meus gatos, Amuno e Kiki.';
var creditsEnd = 1000;   // var: may be read before this line runs; where the credits text ends (page coordinates)
var credScroll = 0;      // CRÉDITOS scrolls: the page slides up and goes behind VOLTAR
var credDrag = null;
const credBottom = () => H - 134 - 14;   // the page is cut here, just above VOLTAR
const credMax = () => Math.max(0, creditsEnd + 24 + 88 + 40 + 60 - credBottom());   // down past the labels under GITHUB / INSTAGRAM, clear of the fade
const clampCred = (v) => Math.max(0, Math.min(credMax(), v));
function renderCredits(c) {
  const k = col(), cx = W / 2;
  credScroll = clampCred(credScroll);
  c.save();
  c.beginPath(); c.rect(0, 0, W, credBottom()); c.clip();
  c.translate(0, -credScroll);
  neonTitle(c, 'CRÉDITOS', cx, safeTop + 105, 46, k, k, 12);
  glowText(c, 'ARQUIVOS DOS CHEFÕES', cx, safeTop + 180, 16, k, k, 'center', 700, 5);
  glowText(c, 'toque num chefão derrotado para reler o diário', cx, safeTop + 206, 13, rgba('#ffffff', 0.6), k, 'center', 500, 1);
  let y = archBottom() + 40;
  // "Feito por Vinícius Costardi e Claude Code"
  const parts = [['Feito por ', 400], ['Vinícius Costardi', 700], [' e ', 400], ['Claude Code', 700]];
  c.textBaseline = 'middle';
  let total = 0;
  for (const [t, w] of parts) { c.font = `${w} 25px ${BODY_FONT}`; total += c.measureText(t).width; }
  let x = cx - (total + 46) / 2;
  for (const [t, w] of parts) { c.font = `${w} 25px ${BODY_FONT}`; c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.fillText(t, x, y); x += c.measureText(t).width; }
  pixelBot(c, x + 12, y - 8, 4);
  c.textAlign = 'center';
  c.font = `400 21px ${BODY_FONT}`; c.fillStyle = 'rgba(255,255,255,0.85)';
  c.fillText('Desenvolvido em vibe code  ·  versão ' + VERSION, cx, y + 40);
  c.font = `400 17px ${BODY_FONT}`; c.fillStyle = 'rgba(255,255,255,0.6)';
  c.fillText('© 2026 Vinícius Costardi. Todos os direitos reservados.', cx, y + 72);
  y += 125;
  glowText(c, 'ASSETS DE TERCEIROS', cx, y, 16, k, k, 'center', 700, 5);
  y += 42;
  for (const [lead, rest] of CREDITS) {
    c.beginPath(); c.arc(58, y - 2, 4, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    y = richWrap(c, lead, rest, 76, y, W - 76 - 52, 19, 27) + 10;
  }
  y += 30;
  glowText(c, 'AGRADECIMENTOS', cx, y, 16, k, k, 'center', 700, 5);
  y += 40;
  c.font = `400 19px ${BODY_FONT}`; c.fillStyle = 'rgba(255,255,255,0.78)'; c.textAlign = 'center';
  for (const ln of wrap(c, THANKS, W - 120)) { c.fillText(ln, cx, y); y += 27; }
  creditsEnd = y;
  c.restore();
  c.textBaseline = 'alphabetic';
}
// the bottom edge of the page fades out into the black behind VOLTAR (drawn over the scrolled buttons)
function credFade(c) {
  if (credMax() <= 0) return;
  const b = credBottom(), g = c.createLinearGradient(0, b - 70, 0, b);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
  c.fillStyle = g; c.fillRect(0, b - 70, W, 70);
}

// ---------- leaderboard ----------
// tab 0: this device; 1: online, all time; 2: online, this week
const board = { tab: 0, data: [null, null, null], loading: [false, false, false], err: [false, false, false], editing: false, msg: null };
function loadBoard(tab) {
  if (!ONLINE || tab === 0 || board.loading[tab]) return;
  board.loading[tab] = true; board.err[tab] = false;
  fetchTop(tab === 1 ? 'all' : 'week')
    .then((d) => { board.data[tab] = d || { rows: [], me: null }; })
    .catch(() => { board.err[tab] = true; })
    .finally(() => { board.loading[tab] = false; });
}
function openScores(back = 'menu') { board.editing = false; board.back = back; setScene('scores'); loadBoard(board.tab); }
function setBoardTab(i) { board.tab = i; if (!board.data[i]) loadBoard(i); }
var nameInput = null;   // var: setScene() runs before this line at startup
function showNameInput(on) {
  if (!on && !nameInput) return;
  if (!nameInput) {
    nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.autocomplete = 'off';
    nameInput.spellcheck = false;
    nameInput.maxLength = 10;
    nameInput.setAttribute('aria-label', tr('APELIDO'));
    nameInput.style.cssText = 'position:fixed;z-index:5;display:none;box-sizing:border-box;background:#000;color:#fff;text-align:center;text-transform:uppercase;'
      + 'font-family:Orbitron,"Segoe UI",sans-serif;letter-spacing:0.2em;outline:none;border-radius:12px;padding:0 12px;';
    nameInput.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') saveName(); });
    nameInput.addEventListener('input', () => { const v = nameInput.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v !== nameInput.value) nameInput.value = v; });
    document.body.appendChild(nameInput);
  }
  nameInput.style.display = on ? 'block' : 'none';
  if (on) { nameInput.value = getName(); placeNameInput(); setTimeout(() => { try { nameInput.focus(); } catch (e) { /* ignore */ } }, 50); }
  else nameInput.blur();
}
function placeNameInput() {
  const r = canvas.getBoundingClientRect(), s = r.width / W, k = col();
  const w = 420 * s, h = 70 * s;
  Object.assign(nameInput.style, { left: r.left + (W / 2) * s - w / 2 + 'px', top: r.top + (safeTop + 460) * s - h / 2 + 'px', width: w + 'px', height: h + 'px',
    fontSize: 26 * s + 'px', border: Math.max(1, 2 * s) + 'px solid ' + k, boxShadow: '0 0 ' + 14 * s + 'px ' + k });
}
function editName() { board.editing = true; board.msg = null; showNameInput(true); }
function saveName() {
  const v = (nameInput ? nameInput.value : '').toUpperCase();
  if (!NAME_RE.test(v)) { board.msg = { text: 'DE 3 A 10 LETRAS OU NÚMEROS', t: performance.now() / 1000, bad: true }; sfx.power(false); return; }
  setName(v);
  board.editing = false; showNameInput(false);
  board.msg = { text: 'APELIDO SALVO', t: performance.now() / 1000 };
  board.data = [null, null, null]; loadBoard(board.tab);
}
function scoreButtons() {
  const cx = W / 2, list = [];
  if (board.editing) {
    list.push(btn(cx, safeTop + 600, 400, 72, 'SALVAR', saveName, { big: true }));
    list.push(backBtn('CANCELAR', () => { board.editing = false; showNameInput(false); }, 'close'));
    return list;
  }
  ['AQUI', 'GERAL', 'SEMANA'].forEach((t, i) => list.push({ x: cx - 315 + i * 212, y: safeTop + 165, w: 206, h: 54, label: t, fn: () => setBoardTab(i), small: true, fs: 15, sel: board.tab === i }));
  list.push(btn(cx, H - 190, 400, 62, 'APELIDO:  ' + (getName() || '—') + '   ✎', editName, { small: true, fs: 15 }));
  list.push(backBtn('VOLTAR', () => setScene(board.back || 'menu')));
  return list;
}
function renderScores(c, now) {
  const k = col(), cx = W / 2;
  neonTitle(c, 'PLACAR', cx, safeTop + 100, 50, k, k, 12);
  if (board.editing) {
    glowText(c, 'ESCOLHA SEU APELIDO', cx, safeTop + 330, 20, '#ffffff', k, 'center', 700, 4);
    glowText(c, 'de 3 a 10 letras ou números, aparece no placar online', cx, safeTop + 370, 14, rgba('#ffffff', 0.65), k, 'center', 500, 1);
  } else {
    const top = safeTop + 260, step = 50, maxRows = Math.max(3, Math.floor((H - 250 - top) / step) - 1);
    const row = (i, a, b, cc, hl) => {
      const y = top + i * step;
      if (hl) { roundRectPath(c, 40, y - 21, W - 80, 42, 10); c.fillStyle = rgba(k, 0.16); c.fill(); }
      glowText(c, a, 64, y, 17, rgba(k, 0.95), k, 'left', 700, 1);
      glowText(c, b, 150, y, 17, '#ffffff', k, 'left', 600, 2);
      glowText(c, cc, W - 64, y, 19, '#ffffff', k, 'right', 700, 1);
    };
    const center = (t, y, size = 17, a = 0.8) => glowText(c, t, cx, y, size, rgba('#ffffff', a), k, 'center', 600, 2);
    if (board.tab === 0) {
      glowText(c, 'RECORDE  ' + fmtTime(bestT), cx, top - 12, 18, k, k, 'center', 700, 4);
      if (!eruns.length) center('NENHUMA PARTIDA NO INFINITO AINDA', top + 80);
      eruns.slice(0, maxRows - 1).forEach((r, i) => {
        const d = new Date(r.date), dd = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
        row(i + 1, '#' + (i + 1), dd + '  ·  ' + (r.score !== undefined ? r.score + ' pts  ·  ' : '') + r.bosses + (r.bosses === 1 ? ' chefão' : ' chefões'), fmtTime(r.t), false);
      });
      center('Tempo sobrevivido no modo INFINITO.', H - 250, 14, 0.55);
    } else if (!ONLINE) {
      center('PLACAR ONLINE EM BREVE', top + 80, 20, 0.9);
      center('O servidor ainda não foi ligado.', top + 120, 15, 0.6);
    } else {
      const d = board.data[board.tab];
      if (board.loading[board.tab] && !d) center('CARREGANDO' + '.'.repeat(1 + Math.floor(now * 3) % 3), top + 80);
      else if (board.err[board.tab] && !d) center('SEM CONEXÃO COM O PLACAR', top + 80);
      else if (d) {
        const me = d.me, mine = getName();
        if (!d.rows.length) center('NINGUÉM NO PLACAR AINDA', top + 80);
        d.rows.slice(0, maxRows - 1).forEach((r, i) => row(i, '#' + r.pos, r.name, fmtTime(r.score), !!me && me.pos === r.pos && r.name === mine));
        const y = top + (maxRows - 1) * step + 14;
        if (!mine) center('Escolha um apelido para aparecer aqui.', y, 15, 0.7);
        else if (me) center('VOCÊ:  #' + me.pos + '   ·   ' + fmtTime(me.score), y, 17, 0.95);
        else center('Jogue o INFINITO para entrar no placar.', y, 15, 0.7);
      }
    }
  }
  if (board.msg && now - board.msg.t < 2) {
    c.globalAlpha = Math.min(1, (2 - (now - board.msg.t)) * 2);
    glowText(c, board.msg.text, cx, board.editing ? safeTop + 690 : H - 250, 16, board.msg.bad ? '#ff4060' : '#ffffff', board.msg.bad ? '#ff4060' : k, 'center', 700, 3);
    c.globalAlpha = 1;
  }
}

// ---------- main menu icons ----------
function drawMenuIcon(c, kind, x, y, k) {
  c.beginPath();
  if (kind === 'pal') {
    c.moveTo(x + 22, y - 2);
    c.bezierCurveTo(x + 22, y - 18, x + 8, y - 24, x - 4, y - 22);
    c.bezierCurveTo(x - 20, y - 20, x - 26, y - 4, x - 22, y + 8);
    c.bezierCurveTo(x - 18, y + 20, x - 2, y + 24, x + 4, y + 18);
    c.bezierCurveTo(x + 8, y + 13, x + 2, y + 8, x + 8, y + 5);
    c.bezierCurveTo(x + 14, y + 2, x + 22, y + 8, x + 22, y - 2);
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
    [['#ff3864', -12, -4], ['#ffd21f', -5, -13], ['#2bff88', 7, -13], ['#00e5ff', -10, 9]].forEach(([cc, dx, dy]) => {
      c.beginPath(); c.arc(x + dx, y + dy, 4.2, 0, TAU); c.fillStyle = cc; c.fill();
    });
  } else if (kind === 'gear') {
    const n = 8;
    for (let i = 0; i < n * 4; i++) {
      const a = (i / (n * 4)) * TAU, r = i % 4 < 2 ? 23 : 16;
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath();
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
    c.beginPath(); c.arc(x, y, 7, 0, TAU);
    neonStroke(c, k, k, 3, x - 7, y, x + 7, y, 0.8);
  } else if (kind === 'trophy') {
    c.moveTo(x - 15, y - 20); c.lineTo(x + 15, y - 20); c.lineTo(x + 14, y - 6);
    c.quadraticCurveTo(x + 12, y + 6, x, y + 7); c.quadraticCurveTo(x - 12, y + 6, x - 14, y - 6); c.closePath();
    c.moveTo(x - 15, y - 15); c.quadraticCurveTo(x - 26, y - 15, x - 23, y - 5); c.quadraticCurveTo(x - 20, y + 1, x - 12, y);
    c.moveTo(x + 15, y - 15); c.quadraticCurveTo(x + 26, y - 15, x + 23, y - 5); c.quadraticCurveTo(x + 20, y + 1, x + 12, y);
    c.moveTo(x, y + 7); c.lineTo(x, y + 15);
    c.moveTo(x - 11, y + 21); c.lineTo(x + 11, y + 21); c.lineTo(x + 8, y + 15); c.lineTo(x - 8, y + 15); c.closePath();
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'cal') {   // DESAFIO DO DIA: a calendar page
    roundRectPath(c, x - 20, y - 16, 40, 36, 5); neonStroke(c, k, k, 3, x - 20, y, x + 20, y, 0.8);
    c.beginPath(); c.moveTo(x - 20, y - 5); c.lineTo(x + 20, y - 5); c.moveTo(x - 10, y - 22); c.lineTo(x - 10, y - 11); c.moveTo(x + 10, y - 22); c.lineTo(x + 10, y - 11);
    neonStroke(c, k, k, 3, x - 20, y, x + 20, y, 0.8);
    c.fillStyle = '#ffffff'; c.fillRect(x - 5, y + 3, 10, 10);
  } else if (kind === 'moon') {   // MODO PESADELO: a crescent moon
    c.arc(x, y, 20, Math.PI * 0.3, Math.PI * 1.7);
    c.arc(x + 11, y - 6, 15, Math.PI * 1.55, Math.PI * 0.45, true);
    c.closePath(); neonStroke(c, k, k, 3, x - 20, y, x + 20, y, 0.8);
  } else if (kind === 'gate') {   // a secret stage: an arched gate
    c.moveTo(x - 18, y + 20); c.lineTo(x - 18, y - 4); c.arc(x, y - 4, 18, Math.PI, 0); c.lineTo(x + 18, y + 20);
    neonStroke(c, k, k, 3, x - 18, y, x + 18, y, 0.8);
    c.beginPath(); c.moveTo(x - 8, y + 20); c.lineTo(x - 8, y); c.arc(x, y, 8, Math.PI, 0); c.lineTo(x + 8, y + 20);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
  } else if (kind === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 10 : 24;
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + 2 + Math.sin(a) * r);
    }
    c.closePath();
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'play') {
    c.moveTo(x - 12, y - 21); c.lineTo(x + 20, y); c.lineTo(x - 12, y + 21); c.closePath();
    c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'pin') {
    c.moveTo(x, y + 23);
    c.bezierCurveTo(x - 5, y + 12, x - 17, y + 3, x - 17, y - 6);
    c.arc(x, y - 6, 17, Math.PI, 0);
    c.bezierCurveTo(x + 17, y + 3, x + 5, y + 12, x, y + 23);
    c.moveTo(x + 6, y - 6); c.arc(x, y - 6, 6, 0, TAU);
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'trash') {   // a bin: lid, handle and body with stripes
    c.moveTo(x - 18, y - 12); c.lineTo(x + 18, y - 12);
    c.moveTo(x - 6, y - 12); c.lineTo(x - 6, y - 18); c.lineTo(x + 6, y - 18); c.lineTo(x + 6, y - 12);
    c.moveTo(x - 13, y - 12); c.lineTo(x - 11, y + 19); c.lineTo(x + 11, y + 19); c.lineTo(x + 13, y - 12);
    c.moveTo(x - 4.5, y - 5); c.lineTo(x - 4, y + 12); c.moveTo(x + 4.5, y - 5); c.lineTo(x + 4, y + 12);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'restart') {
    const a1 = Math.PI * 1.42, r = 18;
    c.arc(x, y + 1, r, -Math.PI * 0.2, a1);
    const ex = x + Math.cos(a1) * r, ey = y + 1 + Math.sin(a1) * r;
    const tx = -Math.sin(a1), ty = Math.cos(a1);     // direction the arc runs
    const nx = Math.cos(a1), ny = Math.sin(a1);       // outward
    c.moveTo(ex + tx * 9 + nx * 0, ey + ty * 9);
    c.lineTo(ex - tx * 1 + nx * 8, ey - ty * 1 + ny * 8);
    c.moveTo(ex + tx * 9, ey + ty * 9);
    c.lineTo(ex - tx * 1 - nx * 8, ey - ty * 1 - ny * 8);
    c.lineCap = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'home') {
    c.moveTo(x - 23, y - 1); c.lineTo(x, y - 22); c.lineTo(x + 23, y - 1);
    c.moveTo(x - 16, y - 7); c.lineTo(x - 16, y + 20); c.lineTo(x + 16, y + 20); c.lineTo(x + 16, y - 7);
    c.moveTo(x - 5, y + 20); c.lineTo(x - 5, y + 7); c.lineTo(x + 5, y + 7); c.lineTo(x + 5, y + 20);
    c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'sfx' || kind === 'sfxOff') {
    c.moveTo(x - 21, y - 7); c.lineTo(x - 11, y - 7); c.lineTo(x + 1, y - 18); c.lineTo(x + 1, y + 18); c.lineTo(x - 11, y + 7); c.lineTo(x - 21, y + 7); c.closePath();
    if (kind === 'sfx') {
      c.moveTo(x + 4 + Math.cos(-0.8) * 9, y + Math.sin(-0.8) * 9); c.arc(x + 4, y, 9, -0.8, 0.8);
      c.moveTo(x + 4 + Math.cos(-0.8) * 17, y + Math.sin(-0.8) * 17); c.arc(x + 4, y, 17, -0.8, 0.8);
    } else { c.moveTo(x + 8, y - 8); c.lineTo(x + 22, y + 8); c.moveTo(x + 22, y - 8); c.lineTo(x + 8, y + 8); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'music' || kind === 'musicOff') {
    c.ellipse(x - 11, y + 14, 7, 5.5, -0.35, 0, TAU);
    c.moveTo(x + 20, y + 8); c.ellipse(x + 13, y + 8, 7, 5.5, -0.35, 0, TAU);
    c.moveTo(x - 4.5, y + 13); c.lineTo(x - 4.5, y - 16); c.lineTo(x + 19.5, y - 22); c.lineTo(x + 19.5, y + 7);
    c.moveTo(x - 4.5, y - 8); c.lineTo(x + 19.5, y - 14);
    if (kind === 'musicOff') { c.moveTo(x - 22, y - 20); c.lineTo(x + 22, y + 22); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'vibe' || kind === 'vibeOff') {
    // a phone shaking
    roundRectPath(c, x - 10, y - 20, 20, 40, 5);
    neonStroke(c, k, k, 3, x - 10, y, x + 10, y, 0.8);
    c.beginPath();
    for (const sd of [-1, 1]) { c.moveTo(x + sd * 17, y - 10); c.lineTo(x + sd * 21, y - 4); c.lineTo(x + sd * 17, y + 2); c.lineTo(x + sd * 21, y + 8); }
    if (kind === 'vibeOff') { c.moveTo(x - 22, y - 20); c.lineTo(x + 22, y + 22); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    neonStroke(c, k, k, 2.6, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'ad' || kind === 'adLife') {
    // an ad: a little screen with play, and x2 (or a heart, for the hearts back)
    roundRectPath(c, x - 24, y - 18, 48, 34, 7);
    neonStroke(c, k, k, 3, x - 24, y, x + 24, y, 0.8);
    c.beginPath(); c.moveTo(x - 6, y - 9); c.lineTo(x + 8, y - 1); c.lineTo(x - 6, y + 7); c.closePath();
    c.fillStyle = k; c.fill();
    if (kind === 'adLife') drawHeart(c, x + 20, y + 20, 8, k);
    else glowText(c, '×2', x + 18, y + 22, 14, '#ffffff', k, 'center', 800, 1);
  } else if (kind === 'github') {
    // the octocat's head inside a ring
    c.arc(x, y, 23, 0, TAU);
    neonStroke(c, k, k, 2.6, x - 23, y, x + 23, y, 0.8);
    c.beginPath();
    c.moveTo(x - 12, y + 9); c.quadraticCurveTo(x - 17, y + 2, x - 15, y - 5);
    c.lineTo(x - 15, y - 15); c.lineTo(x - 8, y - 10); c.quadraticCurveTo(x, y - 12, x + 8, y - 10);
    c.lineTo(x + 15, y - 15); c.lineTo(x + 15, y - 5); c.quadraticCurveTo(x + 17, y + 2, x + 12, y + 9);
    c.quadraticCurveTo(x + 6, y + 12, x + 4, y + 16); c.lineTo(x + 4, y + 22); c.lineTo(x - 4, y + 22); c.lineTo(x - 4, y + 16);
    c.quadraticCurveTo(x - 6, y + 12, x - 12, y + 9); c.closePath();
    c.fillStyle = k; c.shadowColor = k; c.shadowBlur = 8 * view.blur; c.fill(); c.shadowBlur = 0;
    c.beginPath(); c.moveTo(x - 4, y + 18); c.quadraticCurveTo(x - 12, y + 19, x - 15, y + 12);
    c.strokeStyle = k; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
  } else if (kind === 'insta') {
    // the camera: a rounded square, the lens and the flash
    roundRectPath(c, x - 21, y - 21, 42, 42, 12);
    neonStroke(c, k, k, 3, x - 21, y, x + 21, y, 0.8);
    c.beginPath(); c.arc(x, y, 9.5, 0, TAU);
    neonStroke(c, k, k, 3, x - 10, y, x + 10, y, 0.8);
    c.beginPath(); c.arc(x + 12, y - 12, 2.6, 0, TAU); c.fillStyle = k; c.fill();
  } else if (kind === 'vs') {   // 1x1: two platforms face to face, a disc between them
    c.moveTo(x - 20, y - 20); c.quadraticCurveTo(x, y - 12, x + 20, y - 20);
    c.moveTo(x - 20, y + 20); c.quadraticCurveTo(x, y + 12, x + 20, y + 20);
    c.lineCap = 'round';
    neonStroke(c, k, k, 3.4, x - 22, y, x + 22, y, 0.8);
    c.beginPath(); c.arc(x + 4, y, 5, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
  } else if (kind === 'two') {   // 2 players: two people side by side
    for (const dx of [-13, 13]) {
      c.moveTo(dx + x + 7, y - 9); c.arc(dx + x, y - 9, 7, 0, TAU);
      c.moveTo(dx + x - 12, y + 18); c.quadraticCurveTo(dx + x - 12, y + 2, dx + x, y + 2); c.quadraticCurveTo(dx + x + 12, y + 2, dx + x + 12, y + 18);
    }
    c.lineCap = 'round';
    neonStroke(c, k, k, 3, x - 26, y, x + 26, y, 0.8);
  } else if (kind === 'back') {   // a return arrow
    c.moveTo(x + 18, y + 18); c.lineTo(x + 18, y - 2); c.quadraticCurveTo(x + 18, y - 10, x + 10, y - 10); c.lineTo(x - 18, y - 10);
    c.moveTo(x - 8, y - 21); c.lineTo(x - 19, y - 10); c.lineTo(x - 8, y + 1);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 3.5, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'close') {
    c.moveTo(x - 15, y - 15); c.lineTo(x + 15, y + 15); c.moveTo(x + 15, y - 15); c.lineTo(x - 15, y + 15);
    c.lineCap = 'round';
    neonStroke(c, k, k, 3.5, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'skip') {   // two chevrons and a bar
    c.moveTo(x - 20, y - 16); c.lineTo(x - 4, y); c.lineTo(x - 20, y + 16);
    c.moveTo(x - 4, y - 16); c.lineTo(x + 12, y); c.lineTo(x - 4, y + 16);
    c.moveTo(x + 19, y - 16); c.lineTo(x + 19, y + 16);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 3.5, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'prev' || kind === 'next') {   // the arrows that turn the tutorial pages
    const d = kind === 'next' ? 1 : -1;
    c.moveTo(x - d * 8, y - 18); c.lineTo(x + d * 10, y); c.lineTo(x - d * 8, y + 18);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 4, x - 10, y, x + 10, y, 0.9);
  } else if (kind === 'sens') {   // a finger's touch: a dot with ripples
    c.arc(x, y + 4, 5, 0, TAU); c.fillStyle = k; c.fill();
    c.beginPath(); c.arc(x, y + 4, 12, Math.PI * 1.1, Math.PI * 1.9);
    c.moveTo(x - 19 * Math.cos(Math.PI * 0.1), y + 4 - 19 * Math.sin(Math.PI * 0.1)); c.arc(x, y + 4, 19, Math.PI * 1.1, Math.PI * 1.9);
    c.lineCap = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'quality') {   // a screen on a stand
    c.rect(x - 20, y - 16, 40, 26);
    c.moveTo(x, y + 10); c.lineTo(x, y + 18); c.moveTo(x - 10, y + 19); c.lineTo(x + 10, y + 19);
    c.moveTo(x - 9, y - 3); c.lineTo(x - 3, y + 3); c.lineTo(x + 9, y - 9);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'lang') {   // a globe
    c.arc(x, y, 17, 0, TAU);
    c.moveTo(x - 17, y); c.lineTo(x + 17, y);
    c.moveTo(x - 14, y - 9); c.lineTo(x + 14, y - 9); c.moveTo(x - 14, y + 9); c.lineTo(x + 14, y + 9);
    c.moveTo(x + 7, y); c.ellipse(x, y, 7, 17, 0, 0, TAU);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'neon') {   // a light bulb
    c.arc(x, y - 6, 13, Math.PI * 0.8, Math.PI * 2.2);
    c.lineTo(x + 6, y + 12); c.lineTo(x - 6, y + 12); c.closePath();
    c.moveTo(x - 6, y + 17); c.lineTo(x + 6, y + 17);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 1.2);
  } else if (kind === 'dev') {   // </>
    c.moveTo(x - 10, y - 12); c.lineTo(x - 21, y); c.lineTo(x - 10, y + 12);
    c.moveTo(x + 10, y - 12); c.lineTo(x + 21, y); c.lineTo(x + 10, y + 12);
    c.moveTo(x + 5, y - 16); c.lineTo(x - 5, y + 16);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'help') {
    c.arc(x, y - 8, 12, Math.PI * 1.05, Math.PI * 2.3);
    c.quadraticCurveTo(x, y - 1, x, y + 8);
    c.lineCap = 'round';
    neonStroke(c, k, k, 3.4, x - 22, y, x + 22, y, 0.8);
    c.beginPath(); c.arc(x, y + 18, 3, 0, TAU); c.fillStyle = k; c.shadowColor = k; c.shadowBlur = 8 * view.blur; c.fill(); c.shadowBlur = 0;
  } else if (kind === 'breakers') {
    // the ARCO breaker, just its curve
    for (let i = 0; i <= 24; i++) {
      const u = -1 + i / 12;
      c[i ? 'lineTo' : 'moveTo'](x + u * 24, y + 2 + 12 * u * u);
    }
    c.lineCap = 'round';
    neonStroke(c, k, k, 4, x - 24, y, x + 24, y, 0.8);
  } else if (kind === 'emblem') {   // a hexagon badge with a star
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * TAU / 6; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * 22, y + Math.sin(a) * 22); }
    c.closePath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 4.5 : 10; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'disc') {   // a disc: a ring with a dot
    c.arc(x, y, 18, 0, TAU);
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
    c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fillStyle = k; c.fill();
  } else if (kind === 'trail') {   // a disc leaving streaks behind
    c.arc(x + 12, y, 9, 0, TAU);
    c.moveTo(x - 22, y - 8); c.lineTo(x - 2, y - 8); c.moveTo(x - 24, y); c.lineTo(x, y); c.moveTo(x - 22, y + 8); c.lineTo(x - 2, y + 8);
    c.lineCap = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'card') {   // a perk card with a bolt
    roundRectPath(c, x - 15, y - 21, 30, 42, 5);
    c.moveTo(x + 3, y - 12); c.lineTo(x - 6, y + 2); c.lineTo(x + 2, y + 2); c.lineTo(x - 3, y + 13);
    c.lineJoin = 'round'; c.lineCap = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'coin') {   // a coin
    c.arc(x, y, 19, 0, TAU); c.moveTo(x + 12, y); c.arc(x, y, 12, 0, TAU);
    neonStroke(c, '#ffd84a', '#ffd84a', 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'chip') {   // a chip: a square with pins
    c.rect(x - 13, y - 13, 26, 26); c.rect(x - 6, y - 6, 12, 12);
    for (const d of [-7, 0, 7]) { c.moveTo(x + d, y - 13); c.lineTo(x + d, y - 20); c.moveTo(x + d, y + 13); c.lineTo(x + d, y + 20); c.moveTo(x - 13, y + d); c.lineTo(x - 20, y + d); c.moveTo(x + 13, y + d); c.lineTo(x + 20, y + d); }
    neonStroke(c, k, k, 2.6, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'check') {
    c.moveTo(x - 17, y + 1); c.lineTo(x - 5, y + 13); c.lineTo(x + 18, y - 12);
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 4, x - 22, y, x + 22, y, 0.9);
  } else if (kind === 'dash') {   // a dashed arc
    for (let i = 0; i < 4; i++) { const u0 = -1 + i * 0.52, u1 = u0 + 0.32; c.moveTo(x + u0 * 22, y + 12 * u0 * u0 - 4); c.lineTo(x + u1 * 22, y + 12 * u1 * u1 - 4); }
    c.lineCap = 'round';
    neonStroke(c, k, k, 4, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'detail') {   // an arc with little marks under it
    for (let i = 0; i <= 24; i++) { const u = -1 + i / 12; c[i ? 'lineTo' : 'moveTo'](x + u * 22, y - 6 + 10 * u * u); }
    for (const u of [-0.6, 0, 0.6]) { c.moveTo(x + u * 22, y + 2 + 10 * u * u); c.lineTo(x + u * 22, y + 9 + 10 * u * u); }
    c.lineCap = 'round';
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  } else if (kind === 'ship') {
    // the NEON FIGHTERS ship: the ARCO curve as wings and a pointed body
    for (let i = 0; i <= 20; i++) { const u = -1 + i / 10; c[i ? 'lineTo' : 'moveTo'](x + u * 26, y + 4 + 12 * u * u); }
    c.moveTo(x, y - 24); c.lineTo(x + 7, y - 2); c.lineTo(x + 5, y + 16); c.lineTo(x - 5, y + 16); c.lineTo(x - 7, y - 2); c.closePath();
    c.lineCap = 'round'; c.lineJoin = 'round';
    neonStroke(c, k, k, 3, x - 26, y, x + 26, y, 0.8);
  } else if (kind === 'inf') {
    for (let i = 0; i <= 64; i++) {
      const t = (i / 64) * TAU, d = 1 + Math.sin(t) * Math.sin(t);
      c[i ? 'lineTo' : 'moveTo'](x + (24 * Math.cos(t)) / d, y + (26 * Math.sin(t) * Math.cos(t)) / d);
    }
    c.closePath();
    neonStroke(c, k, k, 3, x - 22, y, x + 22, y, 0.8);
  }
}
function drawIconButton(c, b) {
  const k = col(), down = pressed === b, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  // the buttons pop in, one after the other, when the screen opens
  const pop = Math.min(1, Math.max(0, (performance.now() / 1000 - sceneT0 - (b.big ? 0.15 : 0.3 + (b.x / W) * 0.2)) / 0.35));
  if (pop < 1 && !b.popDone) {
    const e = 1 + 2.7 * Math.pow(pop - 1, 3) + 1.7 * Math.pow(pop - 1, 2);   // ease out, with a small overshoot
    c.save(); c.globalAlpha = pop; c.translate(cx, cy); c.scale(e, e); c.translate(-cx, -cy);
    drawIconButton(c, Object.assign({}, b, { popDone: true }));
    c.restore(); c.globalAlpha = 1;
    return;
  }
  if (b.off) c.globalAlpha = 0.4;
  else if (b.dim) c.globalAlpha = 0.6;
  if (b.round || b.bare) {
    const r = b.w / 2 - 6;
    c.beginPath(); c.arc(cx, cy, r, 0, TAU);
    if (b.round) { c.fillStyle = rgba(k, down ? 0.2 : 0.05); c.fill(); neonStroke(c, k, k, 2, cx - r, cy, cx + r, cy, 0.6); }
    else if (down) { c.fillStyle = rgba(k, 0.2); c.fill(); }
    c.save(); c.translate(cx, cy); c.scale(0.68, 0.68); drawMenuIcon(c, b.icon, 0, 0, k); c.restore();
    if ((b.bare || b.tag) && b.label) glowText(c, b.label, cx, b.y + b.h + 8, b.tag ? 12 : 10, rgba('#ffffff', 0.75), k, 'center', 700, 1);
    c.globalAlpha = 1;
    return;
  }
  roundRectPath(c, b.x, b.y, b.w, b.h, b.w > 120 ? 26 : 18);
  c.fillStyle = rgba(k, down ? 0.2 : b.big ? 0.08 : 0.05); c.fill();
  neonStroke(c, k, k, b.big ? 3.2 : 2.2, b.x, b.y, b.x + b.w, b.y + b.h, b.big ? 1 : 0.6);
  // the icons are drawn for an 88 box; bigger boxes scale them up
  const sc = b.w / 88;
  c.save();
  c.translate(cx, cy - 1); c.scale(sc, sc);
  drawMenuIcon(c, b.icon, 0, 0, k);
  c.restore();
  glowText(c, b.label, cx, b.y + b.h + (b.big ? 26 : 22), b.big ? 16 : 12, rgba('#ffffff', b.big ? 0.9 : 0.8), k, 'center', 700, 2);
  c.globalAlpha = 1;
}

// ---------- dev mode gate (5 taps on the version, then the password) ----------
const DEV_PASS = 'VINICODE';
var gateMsg = null;   // var: setScene() runs before this line at startup
var gateInput = null;
function showGateInput(on) {
  if (!on && !gateInput) return;
  if (!gateInput) {
    gateInput = document.createElement('input');
    gateInput.type = 'password';
    gateInput.autocomplete = 'off';
    gateInput.spellcheck = false;
    gateInput.maxLength = 16;
    gateInput.setAttribute('aria-label', tr('Senha do modo dev'));
    gateInput.style.cssText = 'position:fixed;z-index:5;display:none;box-sizing:border-box;background:#000;color:#fff;text-align:center;'
      + 'font-family:Orbitron,"Segoe UI",sans-serif;letter-spacing:0.3em;outline:none;border-radius:12px;padding:0 12px;';
    gateInput.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') tryDevPassword(); });
    document.body.appendChild(gateInput);
  }
  gateInput.style.display = on ? 'block' : 'none';
  if (on) { gateInput.value = ''; placeGateInput(); setTimeout(() => { try { gateInput.focus(); } catch (e) { /* ignore */ } }, 50); }
  else gateInput.blur();
}
function placeGateInput() {
  const r = canvas.getBoundingClientRect(), s = r.width / W, k = col();
  const w = 420 * s, h = 70 * s;
  Object.assign(gateInput.style, { left: r.left + (W / 2) * s - w / 2 + 'px', top: r.top + (safeTop + 520) * s - h / 2 + 'px', width: w + 'px', height: h + 'px',
    fontSize: 26 * s + 'px', border: Math.max(1, 2 * s) + 'px solid ' + k, boxShadow: '0 0 ' + 14 * s + 'px ' + k });
}
function tryDevPassword() {
  const ok = gateInput && gateInput.value.trim().toUpperCase() === DEV_PASS;
  gateMsg = { text: ok ? 'MODO DEV ATIVADO' : 'SENHA INCORRETA', ok, t: performance.now() / 1000 };
  if (ok) {
    opts.dev = true; applyOpts(); sfx.power(true);
    showGateInput(false);
    setTimeout(() => { if (scene === 'devgate') setScene('options'); }, 1300);
  } else { sfx.power(false); if (gateInput) { gateInput.value = ''; gateInput.focus(); } }
}
function devUnlocked() { return opts.dev || opts.devKnown; }   // unlocked: the MODO DEV row is in the OPÇÕES (on or off)
function renderDevGate(c, now) {
  const k = col();
  neonTitle(c, 'MODO DEV', W / 2, safeTop + 230, 54, k, k, 12);
  if (devUnlocked() && !(gateMsg && gateMsg.ok && now - gateMsg.t < 1.3)) {
    glowText(c, opts.dev ? 'O modo dev está ativo.' : 'O modo dev está desligado nas OPÇÕES.', W / 2, safeTop + 380, 20, '#ffffff', k, 'center', 500, 2);
  } else if (!devUnlocked() && !(gateMsg && gateMsg.off && now - gateMsg.t < 1.3)) {
    glowText(c, 'Digite a senha', W / 2, safeTop + 420, 20, 'rgba(255,255,255,0.85)', k, 'center', 500, 3);
    if (gateInput && gateInput.style.display !== 'none') placeGateInput();
  }
  if (gateMsg && now - gateMsg.t < 2) {
    c.globalAlpha = Math.min(1, (2 - (now - gateMsg.t)) * 2);
    glowText(c, gateMsg.text, W / 2, safeTop + 760, 20, gateMsg.ok ? '#ffffff' : '#ff4060', gateMsg.ok ? k : '#ff4060', 'center', 700, 4);
    c.globalAlpha = 1;
  }
}

// ---------- in-game dev panel ----------
const devToggleRect = () => ({ x: W - 112, y: game.top - 42, w: 84, h: 30 });

function cycle(key, d, n) {
  plat[key] = (plat[key] + d + n) % n;
  store.set('plat', plat);
  game.plat = plat;
}
function cyclePerk(keys, cur, set) {
  const i = keys.indexOf(cur), next = i + 1 >= keys.length ? null : keys[i + 1];
  set(next);
}
devUI = createDevPanel({
  game, opts, plat, W, applyOpts, col, dropSprite, POWERS, ABILITIES, PASSIVES, SHAPES, PALETTES, EMBLEMS, DISCS, TRAILS,
  WORLDS, worldStart, worldCount, stageLabel, sl: SL, gfx: gfxSl,
  click: () => sfx.click(),
  gfxMobile: () => presetGfx(GFX_MOBILE), gfxPC: () => presetGfx(GFX_PC),
  getFreeze: () => freeze, setFreeze: (v) => { freeze = v; },
  addChips: (n) => { chips += n; saveChips(); }, addCoins: (n) => { coins += n; saveChips(); },
  goStage: (i) => { if (game.endless) return; game.bonus = null; game.index = i; game.loadLevel(); },
  endlessSkip: () => game.devEndlessSkip(), endlessBoss: () => game.devEndlessBoss(),
  testStory: () => startStory(Math.max(0, Math.min(STORY.length - 1, bossesBeaten() - 1))),
  testCrash: () => startCrash(), toMap: () => setScene('map'),
  resetLabel: () => (performance.now() - resetArm < 3000 ? '⚠️ Toque de novo para resetar' : '🗑️ Resetar progresso'),
  resetTap: () => {   // the first tap arms it, the second wipes everything and goes to the menu
    if (performance.now() - resetArm < 3000) { resetArm = 0; resetProgress(); menuMsg = { text: 'PROGRESSO RESETADO', t: performance.now() / 1000 }; setScene('menu'); }
    else resetArm = performance.now();
  },
  cycle: (key, n) => cycle(key, 1, n),
  cycleActive: () => cyclePerk(ACTIVE_KEYS, game.ability && game.ability.type, (k) => { game.ability = k ? { type: k, lvl: 3 } : null; game.energy = 1; }),
  cyclePassive: () => cyclePerk(PASSIVE_KEYS, game.passive && game.passive.type, (k) => { game.passive = k ? { type: k, lvl: 3 } : null; }),
  canvasRect: () => canvas.getBoundingClientRect(),
});

// the main menu's list: the centres of JOGAR, BREAKERS, 1x1 and OPÇÕES
const menuFaded = () => mix(col(), '#7c818a', 0.5);   // OPÇÕES: the theme color, faded
const MENU_ICON_TOP = true;    // the icon over the name (false: on its left)
const DUCK_GAP = 34;   // the room between the duck and JOGAR
function menuList() {
  const hb = MENU_ICON_TOP ? 132 : 96, h = MENU_ICON_TOP ? 108 : 76, g = MENU_ICON_TOP ? 18 : 22;
  const y0 = H * (MENU_ICON_TOP ? 0.37 : 0.41) + hb / 2 + DUCK_GAP, y1 = y0 + hb / 2 + g + h / 2;
  const ys = [y0, y1, y1 + h + g, y1 + 2 * (h + g)];
  // centred between the top and the platform at the bottom: from the top of NEON to the bottom of OPÇÕES
  const top = H * 0.17 - 60, bot = ys[3] + h / 2, r0 = safeTop + 30, r1 = H - 190;
  const dy = Math.max(r0 - top, (r0 + r1) / 2 - (top + bot) / 2);
  return { hb, h, wb: 300, w: 260, y: ys.map((v) => v + dy), dy };
}
// a big icon with a row of smaller ones under it (the end screens, like the pause)
// the scores on the end screens count up as the screen opens
const countUp = (v, now) => Math.round(v * (1 - Math.pow(1 - Math.min(1, Math.max(0, now - sceneT0 - 0.1) / 0.9), 3)));
function iconMenu(top, main, row) {
  // a list like the main menu: rectangles one under the other, the icon over the name
  const cx = W / 2, hb = 124, h = 100, g = 14;
  const total = (main ? hb + g : 0) + row.length * (h + g) - g;
  let y = Math.min(top, H - 30 - total);
  const out = [];
  const opt = (r, big) => ({ big, licon: r.icon, bang: r.bang, dim: r.dim, off: r.off });
  if (main) { out.push(btn(cx, y + hb / 2, 300, hb, main.label, main.fn, opt(main, true))); y += hb + g; }
  for (const r of row) { out.push(btn(cx, y + h / 2, 260, h, r.label, r.fn, opt(r, false))); y += h + g; }
  return out;
}
// the button at the bottom of a screen (VOLTAR and the like), in the same style
const backBtn = (label, fn, icon = 'back', y = H - 86) => btn(W / 2, y, 260, 96, label, fn, { licon: icon, back: true });

// screens whose title and list sit in the middle of the free space: [top of what's drawn above the
// buttons, room drawn under the last button, the highest the block may go]
const CENTERED = {
  vsmenu: () => [H * 0.24 - 55, 34, safeTop + 30],
  vslevel: () => [H * 0.24 - 55, 34, safeTop + 30],
  colors: () => [safeTop + 80, 0, safeTop + 30],
  options: () => [safeTop + 75, 0, safeTop + 30],
  pause: () => [H * 0.32 - 42, 0, safeTop + 110],
  vpause: () => [H * 0.32 - 42, 0, safeTop + 110],
  fpause: () => [H * 0.32 - 42, 0, safeTop + 110],
  over: () => [H * 0.3 - 38, 0, safeTop + 30],
  world: () => [H * 0.28 - 16, 0, safeTop + 30],
  reward: () => [H * 0.32 - 40, 0, safeTop + 30],
};
let cdy = 0;   // how far this screen's title and list moved down to sit in the middle
function layout() {
  const list = layoutRaw(), f = CENTERED[scene];
  cdy = 0;
  if (!f || !list.length) return list;
  const move = list.filter((b) => !b.back && !b.bare && !b.round && !b.bell);
  if (!move.length) return list;
  const [top, below, min] = f(), back = list.find((b) => b.back);
  const bot = Math.max(...move.map((b) => b.y + b.h)) + below, r1 = back ? back.y - 20 : H - 30;
  cdy = Math.max(min - top, (min + r1) / 2 - (top + bot) / 2);
  for (const b of move) b.y += cdy;
  return list;
}

function layoutRaw() {
  const cx = W / 2, bw = 400, bh = 76;
  switch (scene) {
    case 'menu': {
      // JOGAR (big icon) with BREAKERS under it, each with its name
      // below, like the pause; OPÇÕES and PLACAR are small round icons in the
      // top corners, like the bell (COR and CRÉDITOS are in OPÇÕES)
      // a list of buttons: JOGAR (a little bigger), BREAKERS, 1x1 and OPÇÕES
      // in a fixed color; the theme color is a round icon in the top right corner
      // (INFINITO and FIGHTERS are on the map)
      const B = bellRect(), M = menuList();
      return [
        btn(cx, M.y[0], M.wb, M.hb, 'JOGAR', () => { mapTab = 0; setScene('map'); }, { big: true, licon: 'play' }),
        btn(cx, M.y[1], M.w, M.h, 'BREAKERS', () => openBreakers(null, 'menu'), { bang: breakersAlert(), licon: 'breakers' }),
        btn(cx, M.y[2], M.w, M.h, '1x1', () => { mapTab = 2; setScene('map'); }, { licon: 'vs' }),
        btn(cx, M.y[3], M.w, M.h, 'OPÇÕES', () => setScene('options'), { tint: menuFaded(), licon: 'gear' }),
        Object.assign(B, { label: '', fn: () => setScene('colors'), icon: 'pal', round: true }),
        { x: B.x - B.w - 16, y: B.y, w: B.w, h: B.h, label: '', fn: toggleMusic, icon: sfx.musicOn ? 'music' : 'musicOff', dim: !sfx.musicOn, round: true },
        (() => { const L = menuLogo(); return { x: L.x - L.s / 2, y: L.y - L.s / 2, w: L.s, h: L.s, label: '', duck: true, quiet: true, fn: () => { sfx.quack(); logoQua = performance.now() / 1000; } }; })(),
      ];
    }
    case 'map': {
      // the tabs CAMPANHA, INFINITO and 1x1, and VOLTAR
      const list = mapTab === 0 ? mapButtons() : mapTab === 1 ? infTabButtons() : vsTabButtons();
      list.push(...mapTabButtons());
      list.push(backBtn('VOLTAR', () => setScene('menu')));
      return list;
    }
    case 'fighters': {
      const F = fighters;
      if (!F || F.state === 'play' || F.endT < 1.6) return [];
      return iconMenu(H * 0.6, { label: F.state === 'won' ? 'JOGAR DE NOVO' : 'TENTAR DE NOVO', fn: startFighters, icon: 'restart' },
        [{ label: 'MENU', fn: () => setScene('menu'), icon: 'home' }]);
    }
    case 'vsmenu': {   // 1x1: against the AI, or 2 players on the same phone
      const list = iconMenu(H * 0.42, null, [
        { label: 'CONTRA A IA', fn: () => setScene('vslevel'), icon: 'vs' },
        { label: '2 JOGADORES', fn: () => startVersus(true), icon: 'two' },
      ]);
      list.push(backBtn('VOLTAR', () => setScene('menu')));
      return list;
    }
    case 'vslevel': {   // the AI's level
      const list = iconMenu(H * 0.42, null, AI_LEVELS.map((L, i) => ({ label: L.name, fn: () => startVersus(false, i), icon: ['play', 'vs', 'trophy'][i], dim: false })));
      list.push(backBtn('VOLTAR', () => setScene('vsmenu')));
      return list;
    }
    case 'versus': {
      const V = versus;
      if (!V || V.state === 'play' || V.endT < 1.4) return [];
      return iconMenu(H * 0.6, { label: 'JOGAR DE NOVO', fn: startVersus, icon: 'restart' },
        [{ label: 'MENU', fn: () => setScene('menu'), icon: 'home' }]);
    }
    case 'vpause':
      return iconMenu(H * 0.42, { label: 'CONTINUAR', fn: () => setScene('versus'), icon: 'play' },
        [{ label: 'RECOMEÇAR', fn: startVersus, icon: 'restart' }, { label: 'MENU', fn: () => setScene('menu'), icon: 'home' }]);
    case 'fpause':
      return iconMenu(H * 0.42, { label: 'CONTINUAR', fn: () => setScene('fighters'), icon: 'play' },
        [{ label: 'RECOMEÇAR', fn: startFighters, icon: 'restart' }, { label: 'MENU', fn: () => setScene('menu'), icon: 'home' }]);
    case 'crash': {
      const t = performance.now() / 1000 - crash.t0;
      return t > CRASH_END ? [backBtn('CONTINUAR', () => startStory(STORY.length - 1), 'play', H * 0.72)] : [];
    }
    case 'options': {
      const list = optionButtons();
      list.push(backBtn('VOLTAR', () => setScene('menu')));
      return list;
    }
    case 'plat': return platButtons();
    case 'notif': return notifButtons();
    case 'perktut': return perkTutButtons();
    case 'credits': return creditButtons();
    case 'scores': return scoreButtons();
    case 'calendar': return calendarButtons();
    case 'devgate': {
      const y = safeTop + 640;
      if (gateMsg && gateMsg.off && performance.now() / 1000 - gateMsg.t < 1.3) return [];   // just switched off: back to the menu
      if (devUnlocked()) return [btn(cx, y, 400, 72, 'DESATIVAR', () => { opts.dev = false; opts.devKnown = false; applyOpts(); gateMsg = { text: 'MODO DEV DESATIVADO', ok: true, off: true, t: performance.now() / 1000 };
        setTimeout(() => { if (scene === 'devgate') setScene('menu'); }, 1300); }), backBtn('VOLTAR', () => setScene('menu'))];
      return [btn(cx, y, 400, 72, 'CONFIRMAR', tryDevPassword, { big: true }), backBtn('VOLTAR', () => setScene('menu'))];
    }
    case 'colors': {
      const list = THEMES.map((t, i) => btn(cx + (i % 2 ? 160 : -160), safeTop + 270 + Math.floor(i / 2) * 150, 300, 126, t.name,
        () => { colorIndex = i; game.setColor(t.c); store.set('color', i); }, { theme: i }));
      list.push(backBtn('VOLTAR', () => setScene('menu')));
      return list;
    }
    case 'pause': {
      // CONTINUAR (bigger) with MAPA/RECOMEÇAR and MENU under it; EFEITOS, MÚSICA
      // and GUIA are small icons without a box in the top right corner
      const s = 64, sy = safeTop + 26;
      return [
        ...iconMenu(H * 0.42, { label: 'CONTINUAR', fn: () => setScene('play'), icon: 'play' }, [
          ...(game.endless ? [] : [{ label: 'RECOMEÇAR', fn: () => startGame(game.index, null, false, lastMode), icon: 'restart' }]),   // play this stage again from the start
          game.custom ? EDITOR_BTN : { label: game.endless ? 'RECOMEÇAR' : 'MAPA', fn: () => (game.endless ? startEndless() : setScene('map')), icon: game.endless ? 'restart' : 'pin' },
          { label: 'BREAKERS', fn: () => openBreakers(null, 'restart'), icon: 'breakers', bang: breakersAlert() },
          { label: 'MENU', fn: () => setScene('menu'), icon: 'home' }]),
        { x: W - 24 - 3 * s - 2 * 18, y: sy, w: s, h: s, label: 'EFEITOS', fn: toggleSfx, icon: sfx.enabled ? 'sfx' : 'sfxOff', dim: !sfx.enabled, bare: true },
        { x: W - 24 - 2 * s - 18, y: sy, w: s, h: s, label: 'MÚSICA', fn: toggleMusic, icon: sfx.musicOn ? 'music' : 'musicOff', dim: !sfx.musicOn, bare: true },
        { x: W - 24 - s, y: sy, w: s, h: s, label: 'GUIA', fn: openGuide, icon: 'help', bang: game.endless && guideNews(), bare: true },
      ];
    }
    case 'guide': {
      const b = guideBox(), y = b.y + b.h / 2;
      return [
        btn(cx - W / 2 + 48, y, 76, 76, '', () => guideStep(-1), { arrow: -1 }),
        btn(cx + W / 2 - 48, y, 76, 76, '', () => guideStep(1), { arrow: 1 }),
        backBtn('VOLTAR', () => setScene('pause'), 'back', Math.min(H - 86, b.y + b.h + 120)),
      ];
    }
    case 'over': {
      const retry = { label: 'TENTAR DE NOVO', fn: game.endless ? startEndless : () => startGame(game.index, null, false, lastMode), icon: 'restart' };
      if (canLifeAd()) return iconMenu(H * 0.56, { label: '+3 CORAÇÕES', fn: () => startAd(true), icon: 'adLife' },
        [retry, game.custom ? EDITOR_BTN : { label: 'MAPA', fn: () => setScene('map'), icon: 'pin' }, { label: 'MENU', fn: () => setScene('menu'), icon: 'home' }]);
      return iconMenu(H * 0.56, retry,
        game.endless ? [{ label: 'PLACAR', fn: openScores, icon: 'trophy' }, { label: 'MENU', fn: () => setScene('menu'), icon: 'home' }]
          : [game.custom ? EDITOR_BTN : { label: 'MAPA', fn: () => setScene('map'), icon: 'pin' }, { label: 'MENU', fn: () => setScene('menu'), icon: 'home' }]);
    }
    case 'story':
      if (story.goose && (story.goose.out || (story.skip || storyChars(performance.now() / 1000) >= story.total) && !storyDone(performance.now() / 1000))) return [];   // no button while the goose scene plays or the ship flies off
      return [storyDone(performance.now() / 1000)
        ? backBtn(story.back ? 'VOLTAR' : 'CONTINUAR', () => { if (story.back) setScene(story.back); else if (story.w === STORY.length - 1) { if (story.goose) story.goose.out = performance.now() / 1000; else startFighters(); } else if (!seen.perkTut && !seen.perkOffer) startPerkOffer(); else setScene('world'); }, story.back ? 'back' : 'play', H - 140)
        : backBtn('PULAR', storySkip, 'skip', H - 140)];
    case 'world': {
      const next = game.index + 1, row = [];
      if (reward && !reward.done) row.push({ label: 'MOEDAS ×2', fn: startAd, icon: 'ad' });
      row.push({ label: 'BREAKERS', fn: () => openBreakers(null, 'world'), icon: 'breakers', bang: breakersAlert() });
      if (next < TOTAL_STAGES) row.push({ label: 'MAPA', fn: () => setScene('map'), icon: 'pin' });
      return iconMenu(H * 0.6, next < TOTAL_STAGES ? { label: 'PRÓXIMO CAPÍTULO', fn: () => startGame(next), icon: 'play' } : { label: 'MAPA', fn: () => setScene('map'), icon: 'pin' }, row);
    }
    case 'reward': {
      const go = () => (reward && reward.back === 'crash' ? startCrash() : setScene('play'));
      return iconMenu(H * 0.56, { label: 'CONTINUAR', fn: go, icon: 'play' },
        reward && !reward.done ? [{ label: 'MOEDAS ×2', fn: startAd, icon: 'ad' }] : []);
    }
    case 'ad': {
      const list = adDone(performance.now() / 1000) ? [btn(W - 110, safeTop + 60, 170, 56, 'FECHAR  ✕', finishAd, { fs: 15 })] : [];
      if (ad && ad.kind === 'quebrabloco') list.push({ x: W / 2 - 170, y: H - 330 + 170 - 36, w: 340, h: 70, label: '', fn: () => openUrl(QB_URL), hidden: true });
      return list;
    }
    case 'tutview': {
      if (!card) return [];
      const box = cardBox(), i = card.view;
      return pageButtons(box.y + box.h - 62, i > 0 ? () => openTutView(i - 1) : null, i < TUT.length - 1 ? () => openTutView(i + 1) : null, 'VOLTAR', () => { card = null; setScene('options'); });
    }
    case 'card': {
      const box = cardBox();
      const y = box.y + box.h - 62;
      // with more than one tutorial card seen: ‹ PULAR TUTORIAL ›; a lone card just continues
      if (card && card.idx !== undefined && tut && tut.hist.length > 1) return pageButtons(y, card.pos > 0 ? tutPrev : null, tutNext, 'PULAR TUTORIAL', skipTutorial);
      return [btn(cx, y, 340, 70, 'CONTINUAR', closeCard, { big: true })];
    }
    default:
      return [];
  }
}

function inside(b, p) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }

let menuMsg = null;
function startEndless() {
  startGame(0, null, true);
  endlessDev = opts.dev;
  game.newEndless();
  if (!seen.endlessIntro) {   // one card, the first time only
    markSeen('endlessIntro');
    card = { kicker: 'MODO INFINITO', title: 'INFINITO', demo: 'descent',
      text: 'Sobreviva o máximo que puder. Mecânicas novas entram com o tempo e um chefão vem a cada 2 minutos. Dúvidas? GUIA, na pausa.' };
    showCard();
  }
}

// ---------- GUIA (from the pause): the mechanics in play and the capsules ----------
let guide = { items: [], i: 0 };
function openGuide() {
  const items = [];
  for (const m of game.mechs || []) {
    if (!MECHS[m]) continue;
    items.push({ kicker: 'MECÂNICA EM JOGO', title: MECHS[m].name, text: MECHS[m].text, demo: m, isNew: !seen[m], key: m });
  }
  for (const q of Object.keys(POWERS)) {
    if (!game.endless && POWERS[q].d > game.stage.w + 1) continue;
    const v = POWERS[q];
    items.push({ kicker: v.good ? 'CÁPSULA BOA' : 'CÁPSULA RUIM', title: v.label, text: v.tip, demo: 'cap:' + q, isNew: !seen['cap_' + q] && !capKnown(q), key: 'cap_' + q });
  }
  if (game.sdOn) items.push({ ...SD_CARD, isNew: !seen.suddenDeath, key: 'suddenDeath' });
  // the new ones first
  items.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  guide = { items, i: 0 };
  setScene('guide');
}
function guideStep(d) { const n = guide.items.length; guide.i = (guide.i + d + n) % n; }
// something in the GUIA the player has not seen yet (a "!" on the pause button)
const guideNews = () => (game.mechs || []).some((m) => MECHS[m] && !seen[m]) || Object.keys(POWERS).some((q) => !seen['cap_' + q] && !capKnown(q));
const guideBox = () => {
  const h = 200 + demoH() + 24 + 3 * 36 + 40, y = Math.max(safeTop + 170, H * 0.45 - h / 2);
  return { x: 100, y, w: W - 200, h };
};
function renderGuide(c, now) {
  const k = col(), it = guide.items[guide.i], b = guideBox();
  dim(c, 0.82);
  neonTitle(c, 'GUIA', W / 2, b.y - 60, 46, k, k, 12);
  if (!it) return;
  if (it.isNew) markSeen(it.key);
  roundRectPath(c, b.x, b.y, b.w, b.h, 24);
  c.fillStyle = 'rgba(0,0,0,0.9)'; c.fill();
  neonStroke(c, k, k, 2.4, b.x, b.y, b.x + b.w, b.y + b.h, 0.8);
  glowText(c, it.kicker, W / 2, b.y + 40, 13, rgba(k, 0.9), k, 'center', 600, 5);
  if (it.isNew) glowText(c, 'NOVO', b.x + b.w - 40, b.y + 40, 12, '#ffd84a', '#ffd84a', 'center', 800, 2);
  neonTitle(c, it.title, W / 2, b.y + 92, 32, k, k, 5);
  drawDemo(c, it.demo, b.x + 30, b.y + 128, b.w - 60, demoH(), now, k);
  c.save(); c.font = `500 23px ${BODY_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,0.92)';
  wrap(c, it.text, b.w - 60).slice(0, 3).forEach((ln, i) => c.fillText(ln, W / 2, b.y + 128 + demoH() + 40 + i * 34));
  c.restore();
  glowText(c, (guide.i + 1) + ' / ' + guide.items.length, W / 2, b.y + b.h + 34, 14, rgba('#ffffff', 0.7), k, 'center', 600, 3);
}

// BREAKERS from the pause: the stage starts over on the way back, so the perks cannot be
// swapped in the middle of a stage
function undoBreakers() {
  if (platSnap) { Object.assign(plat, platSnap.plat); store.set('plat', plat); equip = platSnap.equip; equipP = platSnap.equipP; saveChips(); }
  setScene('pause');
}
function restartStage() {
  if (game.endless) startEndless();
  else if (game.bonus) startBonus(game.bonus);
  else startGame(game.index, null, false, lastMode);
}
// the stars just reached a cosmetic's mark: it is unlocked
function starUnlocks(was) {
  const now = starsTotal();
  for (const key of ['trail', 'emb', 'disc']) for (let i = 0; i < catN(key); i++) {
    const need = starNeed(key, i);
    if (need && was < need && now >= need) { starItem = catName(key, i); game.float('LIBERADO: ' + starItem, W / 2, game.paddle.y - 240, 22); }
  }
}
function startDaily(k = dayKey()) {
  calMonth = { y: Math.floor(k / 10000), m: Math.floor(k / 100) % 100 - 1 };
  startGame(0, null, false, { daily: k });
}
// DESAFIO DO DIA: the month's calendar. Today is free; a past day opens with an ad (once, then it stays open).
function openCalendar() { const d = new Date(); calMonth = { y: d.getFullYear(), m: d.getMonth() }; setScene('calendar'); }
function playDay(k) {
  const it = daily.days[k];
  if (k === dayKey() || (it && (it.open || it.won)) || devAll()) { startDaily(k); return; }
  dayAd = k; reward = null; startAd(false);
}
function calendarGrid() {
  if (!calMonth) { const d = new Date(); calMonth = { y: d.getFullYear(), m: d.getMonth() }; }
  const { y, m } = calMonth, cw = Math.min(112, (W - 60) / 7);
  return { y, m, cw, x0: W / 2 - cw * 3.5, y0: safeTop + 330, first: new Date(y, m, 1).getDay(), days: new Date(y, m + 1, 0).getDate() };
}
function calendarButtons() {
  const G = calendarGrid(), today = dayKey(), list = [];
  for (let d = 1; d <= G.days; d++) {
    const k = G.y * 10000 + (G.m + 1) * 100 + d, i = G.first + d - 1, it = daily.days[k] || {};
    const future = k > today, locked = k < today && !it.open && !it.won && !devAll();
    list.push({ x: G.x0 + (i % 7) * G.cw + 4, y: G.y0 + Math.floor(i / 7) * G.cw + 4, w: G.cw - 8, h: G.cw - 8,
      label: String(d), day: { won: !!it.won, locked, today: k === today }, small: true, fs: 20, sel: k === today, off: future,
      fn: future ? () => {} : () => playDay(k) });
  }
  const now = new Date(), idx = G.y * 12 + G.m, ay = safeTop + 215;
  if (idx > DAILY_FIRST) list.push(btn(W / 2 - 260, ay, 76, 76, '', () => { const t = idx - 1; calMonth = { y: Math.floor(t / 12), m: t % 12 }; }, { arrow: -1 }));
  if (idx < now.getFullYear() * 12 + now.getMonth()) list.push(btn(W / 2 + 260, ay, 76, 76, '', () => { const t = idx + 1; calMonth = { y: Math.floor(t / 12), m: t % 12 }; }, { arrow: 1 }));
  list.push(backBtn('VOLTAR', () => setScene('map')));
  return list;
}
const MONTHS = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
function renderCalendar(c, now) {
  const k = col(), cx = W / 2, G = calendarGrid();
  neonTitle(c, 'DESAFIO DO DIA', cx, safeTop + 100, 42, k, k, 12);
  glowText(c, MONTHS[G.m] + '  ' + G.y, cx, safeTop + 215, 24, '#ffffff', k, 'center', 700, 4);
  ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'].forEach((t, i) => glowText(c, t, G.x0 + (i + 0.5) * G.cw, G.y0 - 24, 15, rgba(k, 0.9), k, 'center', 700, 1));
  const rows = Math.ceil((G.first + G.days) / 7), yb = G.y0 + rows * G.cw + 40;
  const won = Object.keys(daily.days).filter((d) => daily.days[d].won).length;
  glowText(c, '✓ VENCIDO   ·   ▶ ASSISTA UM ANÚNCIO PARA JOGAR', cx, yb, 14, rgba('#ffffff', 0.75), k, 'center', 600, 1);
  glowText(c, 'Hoje vale ' + DAILY_COINS + ' moedas; um dia passado, ' + PAST_COINS + '.', cx, yb + 34, 15, rgba('#ffffff', 0.65), k, 'center', 500, 1);
  glowText(c, 'Uma fase nova a cada dia, igual para todo mundo.', cx, yb + 62, 15, rgba('#ffffff', 0.65), k, 'center', 500, 1);
  if (won) glowText(c, 'DIAS VENCIDOS  ' + won, cx, yb + 108, 17, k, k, 'center', 700, 4);
}
// the marks on a calendar day (drawn over its button)
function drawDayMark(c, b) {
  const k = col(), x = b.x + b.w - 15, y = b.y + 15;
  if (b.day.won) glowText(c, '✓', x, y + 1, 16, k, k, 'center', 900, 3);
  else if (b.day.locked) { c.beginPath(); c.moveTo(x - 5, y - 7); c.lineTo(x + 7, y); c.lineTo(x - 5, y + 7); c.closePath(); c.fillStyle = rgba('#ffffff', 0.8); c.fill(); }
  if (b.day.today) glowText(c, 'HOJE', b.x + b.w / 2, b.y + b.h - 13, 10, '#ffffff', k, 'center', 700, 1);
}
function startSecret(w) { startGame(0, null, false, { secret: w }); }
function toggleNight() {
  nightOn = !nightOn; store.set('nightOn', nightOn);
  menuMsg = { text: nightOn ? 'MODO PESADELO LIGADO' : 'MODO PESADELO DESLIGADO', t: performance.now() / 1000 };
}
function startGame(index = 0, bonus = null, endless = false, mode = null) {
  if (!mode) mode = bonus || endless ? {} : { nightmare: night() };
  lastMode = mode;
  starItem = null;
  const special = mode.secret !== undefined || !!mode.daily;
  mapBack = bonus ? { bonus: BONUS.indexOf(bonus) } : special ? null : { node: index };
  game.plat = plat;
  game.setColor(col());
  applyOpts();
  game.ability = equip && perkLvl(equip) ? { type: equip, lvl: perkLvl(equip) } : null;
  game.passive = equipP && perkLvl(equipP) ? { type: equipP, lvl: perkLvl(equipP) } : null;
  newShape = null;
  reward = null;
  lifeAd = false;
  const firstTime = !bonus && !endless && !special && !mode.nightmare && index === 0 && !store.get('tutDone', false);   // never in the INFINITO
  tut = firstTime ? { fired: new Set(), shown: new Set(), hist: [] } : null;
  game.tutorial = firstTime;
  card = null;
  freeze = false;
  setScene('play');
  game.starsWon = null;
  if (bonus) game.newBonus(bonus, !!bonusWon[bonus.w]); else game.newGame(index, mode);
}
const startBonus = (b) => startGame(0, b);

// NEON FIGHTERS: the first stage of the next game, after the ending
let fighters = null;
function startFighters() {
  fighters = new Fighters(H, game.top, plat, col());
  fighters.best = store.get('nfBest', 0);
  fighters.onEnd = (score) => {
    if (score > fighters.best) { fighters.best = score; fighters.newBest = true; store.set('nfBest', score); }
  };
  setScene('fighters');
}

// 1x1: face to face against the AI
let versus = null, vsTwo = false, vsLevel = store.get('vsLevel', 1);   // the AI level last picked
// (with no argument, the same mode again: JOGAR DE NOVO and RECOMEÇAR)
function startVersus(two = vsTwo, level = vsLevel) {
  vsTwo = two === true;
  vsLevel = level; store.set('vsLevel', level);
  versus = new Versus(H, game.top, plat, col(), vsTwo, vsLevel);
  if (!vsTwo) {   // the record is only against the AI, one for each level (NORMAL keeps the one from before)
    const key = vsLevel === 1 ? 'vsRec' : 'vsRec' + vsLevel;
    const rec = store.get(key, { w: 0, l: 0 });
    versus.record = rec;
    versus.onEnd = (won) => { if (won) rec.w++; else rec.l++; store.set(key, rec); };
  }
  setScene('versus');
}

// ---------- input ----------
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}

function hitPause(p) { return p.x > W - 110 && p.y < game.top - 46 && !(opts.dev && inside(devToggleRect(), p)); }

canvas.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  const p = toLogical(e);
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  if (scene === 'versus' && versus && (versus.state === 'play' || versus.endT < 1.4)) {
    if (versus.state === 'play' && p.x > W - 110 && p.y < game.top - 46) { setScene('vpause'); sfx.click(); return; }
    versus.press(p.x, p.y, e.pointerId);
    return;
  }
  if (scene === 'fighters' && fighters && (fighters.state === 'play' || fighters.endT < 1.6)) {
    if (fighters.state === 'play' && p.x > W - 110 && p.y < game.top - 46) { setScene('fpause'); sfx.click(); return; }
    fighters.press(p.x, p.y, e.pointerType === 'mouse');
    return;
  }
  if (scene === 'play') {
    if (hitPause(p)) { setScene('pause'); sfx.click(); return; }
    if (opts.dev && inside(devToggleRect(), p)) { devOpen = !devOpen; sfx.click(); return; }
    if (game.ability && inside(game.abilityRect(), p)) { game.useAbility(); return; }
    // double tap anywhere fires the active perk
    const tn = performance.now();
    if (tn - lastTap.t < 300 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 90) { game.useAbility(); lastTap.t = 0; }
    else lastTap = { t: tn, x: p.x, y: p.y };
    drag = { id: e.pointerId, lastX: p.x, type: e.pointerType };
    game.paddle.tx = game.mirror ? W - p.x : p.x;   // the platform rushes to where the finger touched, then follows the drag
  } else {
    // secret: 5 taps on the version number open the dev mode gate (only on the site: the Play Store app has no MODO DEV)
    if (scene === 'menu' && !isApp && p.x > W - 150 && p.y > H - 60) {
      const tn = performance.now();
      verTaps.n = tn - verTaps.t < 1500 ? verTaps.n + 1 : 1;
      verTaps.t = tn;
      if (verTaps.n >= 5) { verTaps.n = 0; gateMsg = null; setScene('devgate'); sfx.power(true); }
      return;
    }
    buttons = layout();
    const sb = buttons.find((b) => b.slider && inside(b, p));
    if (sb) { slide = { b: sb, id: e.pointerId }; setSlider(sb, p); return; }
    pressed = buttons.find((b) => b.fn && inside(b, p)) || null;
    swipe = scene === 'plat' && p.y > safeTop + 330 && p.y < H - 220 ? { x: p.x, y: p.y } : null;
    if (scene === 'map' && mapTab === 0 && p.y > mapViewTop() && p.y < mapViewTop() + mapViewH()) mapDrag = { y: p.y, s0: mapScroll, moved: false };
    if (scene === 'credits' && p.y < credBottom()) credDrag = { y: p.y, s0: credScroll, moved: false };
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (slide) { if (slide.id === e.pointerId) setSlider(slide.b, toLogical(e)); return; }
  if (scene === 'map' && mapDrag) {
    const dy = toLogical(e).y - mapDrag.y;
    if (Math.abs(dy) > 10) mapDrag.moved = true;
    if (mapDrag.moved) mapScroll = clampScroll(mapDrag.s0 - dy);
    return;
  }
  if (scene === 'credits' && credDrag) {
    const dy = toLogical(e).y - credDrag.y;
    if (Math.abs(dy) > 10) credDrag.moved = true;
    if (credDrag.moved) credScroll = clampCred(credDrag.s0 - dy);
    return;
  }
  if (scene === 'fighters' && fighters) { const q = toLogical(e); fighters.move(q.x, q.y, e.pointerType === 'mouse'); return; }
  if (scene === 'versus' && versus) { const q = toLogical(e); versus.move(q.x, q.y, e.pointerId, e.pointerType === 'mouse', opts.sens); return; }
  if (scene !== 'play') return;
  const p = toLogical(e);
  if (e.pointerType === 'mouse') { game.paddle.tx = game.mirror ? W - p.x : p.x; return; }
  if (drag && drag.id === e.pointerId) {
    game.paddle.tx += (p.x - drag.lastX) * opts.sens * (game.mirror ? -1 : 1);
    drag.lastX = p.x;
  }
});

canvas.addEventListener('pointerup', (e) => {
  const p = toLogical(e);
  if (slide && slide.id === e.pointerId) { slide = null; pressed = null; return; }
  if (scene === 'play') {
    if (drag && drag.id === e.pointerId) { game.launch(); drag = null; }
    return;
  }
  if (scene === 'fighters' && fighters) fighters.release();
  if (scene === 'versus' && versus && (versus.state === 'play' || versus.endT < 1.4)) { versus.release(e.pointerId); return; }
  if (mapDrag) { const moved = mapDrag.moved; mapDrag = null; if (moved) { pressed = null; return; } }
  if (credDrag) { const moved = credDrag.moved; credDrag = null; if (moved) { pressed = null; return; } }
  if (swipe && scene === 'plat') {
    const dx = p.x - swipe.x, dy = p.y - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const d = dx < 0 ? 1 : -1;
      if (platTab === PERK_TAB) browsePerk(d); else browseItem(d);
      sfx.click(); pressed = null; return;
    }
  }
  if (pressed && inside(pressed, p)) { if (!pressed.quiet) sfx.click(); pressed.fn(); }
  pressed = null;
});

canvas.addEventListener('pointercancel', (e) => { drag = null; pressed = null; mapDrag = null; credDrag = null; slide = null; if (versus) versus.cancel(e.pointerId); });
canvas.addEventListener('wheel', (e) => { if (scene === 'credits') { credScroll = clampCred(credScroll + e.deltaY * (W / canvas.getBoundingClientRect().width)); e.preventDefault(); return; } if (scene === 'map' && mapTab === 0) { mapScroll = clampScroll(mapScroll + e.deltaY * (W / canvas.getBoundingClientRect().width)); e.preventDefault(); } }, { passive: false });
let lastTap = { t: 0, x: 0, y: 0 };
const verTaps = { n: 0, t: 0 };
let mapDrag = null;
let swipe = null;

window.addEventListener('keydown', (e) => {
  sfx.unlock();
  if (scene === 'fighters' && fighters && (e.key === ' ' || e.key === 'e' || e.key === 'Shift')) { fighters.usePerk(); return; }   // ONDA DE CHOQUE on the PC
  if (scene === 'play') {
    if (e.key === 'ArrowLeft' || e.key === 'a') game.keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd') game.keys.right = true;
    if (e.key === ' ' || e.key === 'ArrowUp') game.launch();
    if (e.key === 'e' || e.key === 'Shift') game.useAbility();
    if (e.key === 'Escape' || e.key === 'p') setScene('pause');
    if (e.key === '`' && opts.dev) devOpen = !devOpen;
  } else if (scene === 'card' && (e.key === 'Enter' || e.key === ' ')) {
    closeCard();
  } else if (scene === 'pause' && (e.key === 'Escape' || e.key === 'p')) {
    setScene('play');
  } else if (e.key === 'Escape' || e.key === 'p') {   // ESC also pauses NEON FIGHTERS and the 1x1
    if (scene === 'fighters' && fighters && fighters.state === 'play') { setScene('fpause'); sfx.click(); }
    else if (scene === 'fpause') setScene('fighters');
    else if (scene === 'versus' && versus && versus.state === 'play') { setScene('vpause'); sfx.click(); }
    else if (scene === 'vpause') setScene('versus');
  } else if (scene === 'menu' && (e.key === 'Enter' || e.key === ' ')) {
    startGame(Math.min(prog, TOTAL_STAGES - 1));
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a') game.keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd') game.keys.right = false;
});

// Android back button: pauses a running game, CONTINUAR on a pause screen, otherwise the screen's VOLTAR; on the menu it leaves the game in the background
onBack(() => {
  if (scene === 'play' || (scene === 'fighters' && fighters && fighters.state === 'play') || (scene === 'versus' && versus && versus.state === 'play')) {
    onFocusChange(false); sfx.setFocus(true); sfx.click(); return;
  }
  if (scene === 'menu') { minimize(); return; }
  if (scene === 'ad') return;   // a running ad finishes or closes on its own button
  const pick = (f) => buttons.find((x) => x.fn && f(x));
  const b = pick((x) => x.label === 'CONTINUAR' || x.back) || pick((x) => x.label === 'MAPA') || pick((x) => x.label === 'MENU') || (scene === 'card' ? { fn: closeCard } : null);
  if (b) { sfx.click(); b.fn(); }
});

// app from the Play Store: a new version opens Google's update screen, a moment after launch (on the menu, never mid-stage)
setTimeout(checkUpdate, 2500);
function onFocusChange(on) {
  sfx.setFocus(on);
  if (!on && scene === 'play') setScene('pause');
  if (!on && scene === 'fighters' && fighters && fighters.state === 'play') setScene('fpause');
  if (!on && scene === 'versus' && versus && versus.state === 'play') setScene('vpause');
}
// Sound only plays while the game is actually on screen. 'focus' can arrive
// while the page is still hidden on some phones, so every event checks it.
const visible = () => onFocusChange(!document.hidden);
const hidden = () => onFocusChange(false);
document.addEventListener('visibilitychange', visible);
document.addEventListener('freeze', hidden);
document.addEventListener('resume', visible);
window.addEventListener('pagehide', hidden);
window.addEventListener('pageshow', visible);
window.addEventListener('blur', hidden);
window.addEventListener('focus', visible);

// ---------- menu background disc ----------
const demo = { x: W * 0.3, y: 500, vx: 250, vy: -330, path: [{ x: W * 0.3, y: 500 }], spin: 0 };
function updateDemo(dt) {
  demo.spin += dt * 6;
  demo.x += demo.vx * dt;
  demo.y += demo.vy * dt;
  let hit = false;
  if (demo.x < BALL_R) { demo.x = BALL_R; demo.vx = Math.abs(demo.vx); hit = true; }
  if (demo.x > W - BALL_R) { demo.x = W - BALL_R; demo.vx = -Math.abs(demo.vx); hit = true; }
  if (demo.y < BALL_R) { demo.y = BALL_R; demo.vy = Math.abs(demo.vy); hit = true; }
  if (demo.y > H - BALL_R) { demo.y = H - BALL_R; demo.vy = -Math.abs(demo.vy); hit = true; }
  if (hit) demo.path.push({ x: demo.x, y: demo.y });
  trimTrail(demo.path, demo.x, demo.y, 700);
}
// the logo: a neon duck (the same drawing as the app icon, www/icon.svg), under the name
const DUCK_BODY = 'M50 44 C44 36 44 18 60 14 C74 11 82 22 78 30 L94 33 C92 38 86 41 78 40 C76 46 72 50 72 54 C86 58 88 74 74 82 C60 90 30 90 18 80 C10 72 8 60 6 50 C16 56 28 54 38 50 C44 48 48 46 50 44 Z';
const DUCK_WING = 'M30 64 C40 58 54 60 62 68 C52 74 40 74 30 64 Z';
let duckPaths = null, logoQua = -9;
function menuLogo() {   // between the title and the buttons, as big as the gap allows
  const M = menuList(), top = H * 0.17 + M.dy + 140, bot = M.y[0] - M.hb / 2 - (bestT > 0 ? 46 : 16) - DUCK_GAP;
  const s = Math.max(56, Math.min(130, bot - top - 10));
  return { x: W / 2, y: (top + bot) / 2, s };
}
function drawLogoDuck(c, now, k) {
  const L = menuLogo();
  if (!duckPaths) duckPaths = { body: new Path2D(DUCK_BODY), wing: new Path2D(DUCK_WING) };
  const q = now - logoQua, hop = q < 0.45 ? Math.sin((q / 0.45) * Math.PI) * 10 : 0;
  c.save();
  c.translate(L.x, L.y + Math.sin(now * 1.8) * 2.5 - hop);
  c.scale(L.s / 100, L.s / 100);
  c.translate(-50, -52);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = rgba(k, 0.12); c.fill(duckPaths.body);
  c.shadowColor = k; c.shadowBlur = 18 * view.blur;
  c.strokeStyle = k; c.lineWidth = 4; c.stroke(duckPaths.body);
  c.strokeStyle = mix(k, '#ffffff', 0.45); c.lineWidth = 3; c.stroke(duckPaths.wing);
  c.shadowBlur = 0;
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(65, 25, 4, 0, TAU); c.fill();
  c.restore();
  // ripples on the water under it
  c.save();
  c.strokeStyle = rgba(k, 0.45); c.lineWidth = 2; c.lineCap = 'round';
  const wy = L.y + L.s * 0.36, sp = (now * 0.6) % 1;
  for (const [dx, w] of [[-L.s * 0.55, L.s * 0.22], [L.s * 0.5, L.s * 0.18], [-L.s * 0.05, L.s * 0.5]]) {
    c.globalAlpha = 0.5 + 0.3 * Math.sin(now * 2 + dx);
    c.beginPath(); c.moveTo(L.x + dx - w / 2 - sp * 4, wy + (dx === -L.s * 0.05 ? 8 : 0)); c.lineTo(L.x + dx + w / 2 + sp * 4, wy + (dx === -L.s * 0.05 ? 8 : 0)); c.stroke();
  }
  c.restore();
  if (q < 1.2) {
    c.globalAlpha = Math.min(1, (1.2 - q) * 2);
    glowText(c, 'qua!', L.x + L.s * 0.45, L.y - L.s * 0.45 - q * 26, 20, '#ffffff', k, 'center', 700, 4);
    c.globalAlpha = 1;
  }
}
function renderDemo(c) {
  c.globalAlpha = 0.5;
  c.globalCompositeOperation = 'lighter';
  drawTrail(c, demo.path, demo.x, demo.y, col(), 700, BALL_R, plat.trail, paletteColors(plat.pal, col()), performance.now() / 1000);
  c.globalCompositeOperation = 'source-over';
  c.save(); c.translate(demo.x, demo.y); c.rotate(demo.spin);
  drawSprite(c, discSprite(col(), BALL_R, plat.disc), -BALL_R, -BALL_R);
  c.restore();
  c.globalAlpha = 1;
}

// ---------- drawing ----------
function wrap(c, text, maxW) {
  const words = tr(text).split(' ');   // translated whole, before it is cut into lines
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (raw(() => c.measureText(t).width) > maxW && cur) { lines.push(keep(cur)); cur = w; } else cur = t;
  }
  if (cur) lines.push(keep(cur));
  return lines;
}

function drawButton(c, b) {
  if (b.hidden) return;
  if (b.slider) { drawSlider(c, b); return; }
  const k = b.tint || col();
  const down = pressed === b;
  if (b.arrow) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    c.beginPath(); c.arc(cx, cy, b.w / 2 - 4, 0, TAU);
    c.fillStyle = rgba(k, down ? 0.2 : 0.05); c.fill();
    neonStroke(c, k, k, 2.2, cx - 40, cy, cx + 40, cy, 0.6);
    c.beginPath();
    c.moveTo(cx - 6 * b.arrow, cy - 13); c.lineTo(cx + 7 * b.arrow, cy); c.lineTo(cx - 6 * b.arrow, cy + 13);
    neonStroke(c, k, k, 3.5, cx - 10, cy, cx + 10, cy, 0.8);
    return;
  }
  if (b.optRow) {
    roundRectPath(c, b.x, b.y, b.w, b.h, 14);
    c.fillStyle = rgba(k, down ? 0.16 : 0.03); c.fill();
    c.strokeStyle = rgba(k, 0.35); c.lineWidth = 1.5; c.stroke();
    const cy = b.y + b.h / 2;
    glowText(c, b.label, b.x + 26, cy, 16, rgba('#ffffff', 0.85), k, 'left', 500, 3);
    const valX = b.optRow.step ? (b.optRow.wide ? W / 2 + 145 : W / 2 + 200) : b.x + b.w - 26;
    glowText(c, b.optRow.val(), valX, cy, b.optRow.wide ? 13 : 18, '#ffffff', k, b.optRow.step ? 'center' : 'right', 700, 2);
    return;
  }
  if (b.small || b.tab !== undefined || b.ptab !== undefined) {
    const sel = b.sel || (b.ptab !== undefined && b.ptab === platTab);
    if (b.off) c.globalAlpha = 0.35;
    else if (pressed === b) { roundRectPath(c, b.x, b.y, b.w, b.h, 10); c.fillStyle = rgba(k, 0.2); c.fill(); }
    roundRectPath(c, b.x, b.y, b.w, b.h, 10);
    c.fillStyle = rgba(k, sel ? 0.3 : 0.06); c.fill();
    if (sel) neonStroke(c, k, k, 2, b.x, b.y, b.x + b.w, b.y + b.h, 0.6);
    else { c.strokeStyle = rgba(k, 0.55); c.lineWidth = 1.5; c.stroke(); }
    glowText(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.fs || (b.ptab !== undefined ? 14 : 12), '#ffffff', k, 'center', 700, b.ptab !== undefined ? 0.5 : 1);
    if (b.day) drawDayMark(c, b);
    c.globalAlpha = 1;
    return;
  }
  if (b.off) c.globalAlpha = 0.45;
  else if (b.dim) c.globalAlpha = 0.6;
  roundRectPath(c, b.x, b.y, b.w, b.h, 16);
  c.fillStyle = rgba(k, down ? 0.18 : b.sel ? 0.26 : 0.04);
  c.fill();
  neonStroke(c, k, k, b.big || b.sel ? 3.2 : 2.2, b.x, b.y, b.x + b.w, b.y + b.h, b.big || b.sel ? 1 : 0.6);
  if (b.optLine) {   // OPÇÕES: icon, name, and the switch or the value on the right
    const cy = b.y + b.h / 2, R = b.x + b.w, s = b.h / 120;
    c.save(); c.translate(b.x + 46, cy); c.scale(s, s); drawMenuIcon(c, b.licon, 0, 0, k); c.restore();
    let lf = 17;
    c.font = `700 ${lf}px Orbitron`;
    const room = b.w - 86 - (b.sw !== undefined ? 100 : b.steps ? 210 : 120), lw = c.measureText(b.label).width + b.label.length * 3;
    if (lw > room) lf *= room / lw;
    glowText(c, b.label, b.x + 86, cy + 1, lf, '#ffffff', k, 'left', 700, 3);
    if (b.sw !== undefined) {   // a switch: a pill with the knob on the right when on
      c.globalAlpha = 1;
      const sw = 64, sh = 34, sx = R - 24 - sw, sy = cy - sh / 2;
      roundRectPath(c, sx, sy, sw, sh, sh / 2);
      c.fillStyle = rgba(k, b.sw ? 0.35 : 0.06); c.fill();
      if (b.sw) neonStroke(c, k, k, 2, sx, sy, sx + sw, sy + sh, 0.7);
      else { c.strokeStyle = rgba('#ffffff', 0.35); c.lineWidth = 2; c.stroke(); }
      c.beginPath(); c.arc(b.sw ? sx + sw - sh / 2 : sx + sh / 2, cy, sh / 2 - 5, 0, TAU);
      c.fillStyle = b.sw ? '#ffffff' : rgba('#ffffff', 0.45); c.fill();
    } else if (b.steps) {
      let fs = 14;
      c.font = `700 ${fs}px Orbitron`;
      const tw = c.measureText(b.val).width + b.val.length * 2;
      if (tw > 92) fs *= 92 / tw;
      glowText(c, b.val, R - 97, cy + 1, fs, '#ffffff', k, 'center', 700, 2);
      for (const ax of [R - 160, R - 34]) {
        const d = ax > R - 97 ? 1 : -1, on = pressed && pressed.hidden && inside(pressed, { x: ax, y: cy });
        c.beginPath(); c.moveTo(ax - d * 6, cy - 11); c.lineTo(ax + d * 5, cy); c.lineTo(ax - d * 6, cy + 11);
        c.lineCap = 'round'; c.lineJoin = 'round';
        neonStroke(c, k, k, on ? 4 : 3, ax - 8, cy, ax + 8, cy, on ? 1 : 0.7);
      }
    } else {   // a screen it opens: the value and a chevron
      glowText(c, b.val, R - 52, cy + 1, 12, rgba('#ffffff', 0.7), k, 'right', 700, 2);
      c.beginPath(); c.moveTo(R - 36, cy - 9); c.lineTo(R - 28, cy); c.lineTo(R - 36, cy + 9);
      c.lineCap = 'round'; c.lineJoin = 'round';
      neonStroke(c, k, k, 3, R - 40, cy, R - 24, cy, 0.7);
    }
    c.globalAlpha = 1;
    return;
  }
  if (b.licon && MENU_ICON_TOP && b.val !== undefined) {   // OPÇÕES: icon, name and value
    const s = b.h / 170, cx = b.x + b.w / 2;
    c.save(); c.translate(cx, b.y + b.h * 0.29); c.scale(s, s); drawMenuIcon(c, b.licon, 0, 0, k); c.restore();
    let fs = 15;
    c.font = `700 ${fs}px Orbitron`;
    const tw = c.measureText(b.label).width + b.label.length * 3;
    if (tw > b.w - 24) fs *= (b.w - 24) / tw;
    glowText(c, b.label, cx, b.y + b.h * 0.6, fs, '#ffffff', k, 'center', 700, 3);
    const vy = b.y + b.h * 0.82;
    glowText(c, b.val, cx, vy, b.steps ? 13 : 11, rgba('#ffffff', b.steps ? 0.95 : 0.7), k, 'center', 700, 2);
    if (b.steps) for (const d of [-1, 1]) {
      const ax = cx + d * (b.w / 2 - 20), on = pressed && pressed.hidden && inside(pressed, { x: ax, y: vy });
      c.beginPath(); c.moveTo(ax - d * 5, vy - 9); c.lineTo(ax + d * 4, vy); c.lineTo(ax - d * 5, vy + 9);
      c.lineCap = 'round'; c.lineJoin = 'round';
      neonStroke(c, k, k, on ? 4 : 3, ax - 8, vy, ax + 8, vy, on ? 1 : 0.7);
    }
    c.globalAlpha = 1;
    return;
  }
  if (b.licon && MENU_ICON_TOP) {   // the main menu, icon over the name
    const s = b.h / 150;
    c.save(); c.translate(b.x + b.w / 2, b.y + b.h * 0.36); c.scale(s, s); drawMenuIcon(c, b.licon, 0, 0, k); c.restore();
    let fs = b.big ? 22 : 17;
    c.font = `700 ${fs}px Orbitron`;
    const tw = c.measureText(b.label).width + b.label.length * 4;
    if (tw > b.w - 28) fs *= (b.w - 28) / tw;
    glowText(c, b.label, b.x + b.w / 2, b.y + b.h * 0.76, fs, '#ffffff', k, 'center', 700, 4);
    c.globalAlpha = 1;
    return;
  }
  if (b.licon) {   // the main menu: its icon on the left of the name
    const s = b.h / 104;
    c.save(); c.translate(b.x + b.h * 0.62, b.y + b.h / 2); c.scale(s, s); drawMenuIcon(c, b.licon, 0, 0, k); c.restore();
  }
  glowText(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.fs || (b.big ? 26 : 21), '#ffffff', k, 'center', 700, b.fs ? 2 : 5);
  c.globalAlpha = 1;
}

function drawColorTile(c, b) {
  const t = THEMES[b.theme];
  const sel = b.theme === colorIndex;
  roundRectPath(c, b.x, b.y, b.w, b.h, 20);
  if (sel) {
    c.fillStyle = rgba(t.c, 0.08); c.fill();
    neonStroke(c, t.c, t.c, 2.8, b.x, b.y, b.x + b.w, b.y + b.h, 0.8);
  } else {
    c.strokeStyle = rgba(t.c, 0.3); c.lineWidth = 1.5; c.stroke();
  }
  const cy = b.y + b.h / 2;
  c.save(); c.translate(b.x + 60, cy); c.rotate(performance.now() / 400);
  drawSprite(c, discSprite(t.c), -BALL_R, -BALL_R);
  c.restore();
  for (let i = 0; i < 4; i++) {
    roundRectPath(c, b.x + 108 + i * 44, cy + 14, 36, 14, 3);
    c.strokeStyle = tierTone(t.c, i + 1); c.lineWidth = 2; c.stroke();
  }
  glowText(c, t.name, b.x + 108, cy - 16, 20, '#ffffff', t.c, 'left', 700, 3);
}

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// district a tile belongs to (by its height on the map)
function tileDistrict(y) {
  let w = 0;
  while (w < WORLDS.length - 1 && y >= bandTop(w + 1)) w++;
  return w;
}
const districtOpen = (w) => unlocked(worldStart(w));
// The map lights each district up as it opens (closed ones stay dark).
const DARK = 0.6;
const openCount = () => WORLDS.filter((_, w) => districtOpen(w)).length;
let litD = store.get('litD', -1);   // districts already shown lit
let lightAnim = null;
// the switch-on: dark, a few quick flashes like a neon tube catching, then it stays lit
const LIGHT_BLINKS = [[0.5, 0.6], [0.78, 0.86], [1.0, 1.06], [1.22, 1.3], [1.42, 1.48]], LIGHT_ON = 1.6;
const mapFlash = {};        // the glow of a district switching on (0..1)
function lightUpMap() {
  if (devAll()) return;
  const n = openCount();
  if (litD < 0) { litD = n; store.set('litD', litD); return; }
  if (n > litD) { lightAnim = { from: litD, to: n, t0: performance.now() / 1000 }; litD = n; store.set('litD', litD); }
}
const FOCUS_DIM = 0.5;     // open districts away from the one in focus
const mapDim = {};          // current darkness of each district (eases toward its target)
let mapFocus = -1, mapDimT = 0;
function districtBand(D, w) {
  return [w ? bandTop(w) : -300, w < WORLDS.length - 1 ? bandTop(w) + DIST_H : D.height + 300];
}
function updateMapDim(D, now, cy) {
  const dt = Math.min(0.1, Math.max(0, now - mapDimT)); mapDimT = now;
  // the open district closest to the focus line
  let best = Infinity; mapFocus = -1;
  for (const d of D.dist) {
    if (!districtOpen(d.w)) continue;
    const [a, b] = districtBand(D, d.w), dist = cy < a ? a - cy : cy > b ? cy - b : 0;
    if (dist < best) { best = dist; mapFocus = d.w; }
  }
  for (const d of D.dist) {
    const w = d.w, target = !districtOpen(w) ? DARK : w === mapFocus ? 0 : FOCUS_DIM;
    let v = mapDim[w] === undefined ? target : mapDim[w] + (target - mapDim[w]) * Math.min(1, dt * 5);
    mapFlash[w] = 0;
    if (lightAnim && w >= lightAnim.from && w < lightAnim.to) {   // just opened: a neon tube switching on
      const e = now - lightAnim.t0, on = LIGHT_BLINKS.some(([a, b]) => e >= a && e < b);
      if (e < LIGHT_ON) { v = on ? 0 : DARK; mapFlash[w] = on ? 1 : 0; }
      else { v = Math.min(v, target); mapFlash[w] = Math.max(0, 1 - (e - LIGHT_ON) / 0.9); }
      // a click each time the tube catches
      const bi = LIGHT_BLINKS.findIndex(([a, b]) => e >= a && e < b);
      if (bi >= 0 && lightAnim.played !== bi) { lightAnim.played = bi; sfx.click(); }
    }
    mapDim[w] = v;
  }
  if (lightAnim && now - lightAnim.t0 > LIGHT_ON + 1) lightAnim = null;
}

// one isometric box (footprint inset f) with floors, optional neon band
function isoBox(c, x, y, h, k, f, R, beacons, w) {
  const L = [x - TW * f, y], B = [x, y + TH * f], Rr = [x + TW * f, y], T = [x, y - TH * f];
  const face = (pts, a) => {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.closePath();
    const ga = c.globalAlpha; c.globalAlpha = 1; c.fillStyle = '#000'; c.fill(); c.globalAlpha = ga;
    c.fillStyle = rgba(k, a); c.fill();
  };
  face([L, B, [B[0], B[1] - h], [L[0], L[1] - h]], 0.1);
  face([B, Rr, [Rr[0], Rr[1] - h], [B[0], B[1] - h]], 0.05);
  face([[L[0], L[1] - h], [B[0], B[1] - h], [Rr[0], Rr[1] - h], [T[0], T[1] - h]], 0.16);
  // floors
  c.beginPath();
  for (let yy = 9; yy < h - 4; yy += 9) {
    c.moveTo(L[0] + (B[0] - L[0]) * 0.15, L[1] + (B[1] - L[1]) * 0.15 - yy); c.lineTo(L[0] + (B[0] - L[0]) * 0.85, L[1] + (B[1] - L[1]) * 0.85 - yy);
    c.moveTo(B[0] + (Rr[0] - B[0]) * 0.15, B[1] + (Rr[1] - B[1]) * 0.15 - yy); c.lineTo(B[0] + (Rr[0] - B[0]) * 0.85, B[1] + (Rr[1] - B[1]) * 0.85 - yy);
  }
  c.strokeStyle = rgba(k, 0.2); c.lineWidth = 1; c.stroke();
  // lit windows
  c.fillStyle = 'rgba(255,255,255,0.55)';
  for (let q = 0; q < h / 14; q++) {
    if (R() > 0.35) continue;
    const yy = 9 + Math.floor(R() * Math.max(1, (h - 12) / 9)) * 9, u = 0.2 + R() * 0.6, left = R() < 0.5;
    const a = left ? L : B, b = left ? B : Rr;
    c.fillRect(a[0] + (b[0] - a[0]) * u - 1.5, a[1] + (b[1] - a[1]) * u - yy - 4, 3, 3);
  }
  // edges
  c.beginPath();
  c.moveTo(L[0], L[1]); c.lineTo(B[0], B[1]); c.lineTo(Rr[0], Rr[1]);
  c.moveTo(L[0], L[1]); c.lineTo(L[0], L[1] - h); c.moveTo(Rr[0], Rr[1]); c.lineTo(Rr[0], Rr[1] - h);
  c.moveTo(L[0], L[1] - h); c.lineTo(B[0], B[1] - h); c.lineTo(Rr[0], Rr[1] - h); c.lineTo(T[0], T[1] - h); c.closePath();
  c.strokeStyle = rgba(k, 0.5); c.lineWidth = 1.2; c.stroke();
  c.beginPath(); c.moveTo(B[0], B[1]); c.lineTo(B[0], B[1] - h);
  c.strokeStyle = rgba(k, 0.85); c.lineWidth = 1.4; c.stroke();
  if (R() < 0.18 && h > 30) { // neon band along the top of the right face
    c.beginPath(); c.moveTo(B[0], B[1] - h + 6); c.lineTo(Rr[0], Rr[1] - h + 6);
    c.strokeStyle = rgba(k, 0.9); c.lineWidth = 2.5; c.stroke();
  }
  if (R() < 0.2 && h > 24) { // antenna with a blinking beacon
    c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - 14); c.strokeStyle = rgba(k, 0.6); c.lineWidth = 1.2; c.stroke();
    beacons.push({ x, y: y - h - 14, ph: R() * TAU, w });
  }
}

const flatTile = (c, x, y, fill, stroke) => {
  c.beginPath(); c.moveTo(x, y - TH); c.lineTo(x + TW, y); c.lineTo(x, y + TH); c.lineTo(x - TW, y); c.closePath();
  c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
};
const mod5 = (v) => ((v % 5) + 5) % 5;
const GOLD = '#ffd84a';

// Parks, squares and one landmark per district, in the city blocks (4x4 tiles
// between the side streets) that the route keeps clear of.
function citySpots(RI, marks = []) {
  const spots = new Map();
  const clear = (i, j, min) => { const { x, y } = isoXY(i, j); return roadNear(RI, x, y).d > min; };
  for (let w = 0; w < WORLDS.length - 1; w++) {
    const y0 = bandTop(w) + 60, y1 = bandTop(w) + DIST_H - 60;
    const blocks = [];
    for (let bi = -10; bi < 90; bi++) {
      for (let bj = bi - 1; bj <= bi + 1; bj++) {
        const c = isoXY(bi * 5 + 2.5, bj * 5 + 2.5);
        if (c.y >= y0 && c.y <= y1) blocks.push({ bi, bj, c, used: false });
      }
    }
    // a 2x2 at the front corner of the block (its front faces a side street)
    const front = (b) => {
      const i0 = b.bi * 5 + 3, j0 = b.bj * 5 + 3;
      const tiles = [[i0, j0], [i0 + 1, j0], [i0, j0 + 1], [i0 + 1, j0 + 1]];
      if (!tiles.every(([i, j]) => clear(i, j, 58))) return null;
      const c = isoXY(i0 + 0.5, j0 + 0.5);
      return { tiles, c, d: roadNear(RI, c.x, c.y).d };
    };
    // a landmark is tall: its top must not cover a stage, a bonus or a mode (or the name above it)
    const covers = (c) => marks.some((m) => Math.abs(m.x - c.x) < 110 && m.y > c.y - 190 && m.y < c.y + 50);
    const place = (kind) => {
      let best = null;
      for (const b of blocks) {
        if (b.used) continue;
        const f = front(b);
        if (f && kind === 'lm' && covers(f.c)) continue;
        if (f && (!best || f.d < best.f.d)) best = { b, f };
      }
      if (!best) return;
      best.b.used = true;
      const { tiles, c } = best.f, last = tiles[3];
      for (const [i, j] of tiles) spots.set(i + ',' + j, { kind, w, front: i === last[0] && j === last[1], cx: c.x, cy: c.y });
    };
    place('lm');
    place('plaza');
    // the park: the block with the most tiles away from the street
    let park = null;
    for (const b of blocks) {
      if (b.used) continue;
      const tiles = [];
      for (let a = 1; a <= 4; a++) for (let e = 1; e <= 4; e++) if (clear(b.bi * 5 + a, b.bj * 5 + e, 46)) tiles.push([b.bi * 5 + a, b.bj * 5 + e]);
      if (tiles.length >= 9 && (!park || tiles.length > park.tiles.length)) park = { b, tiles };
    }
    if (park) {
      park.b.used = true;
      const pond = park.tiles.length >= 14 && w % 2 === 0;
      park.tiles.forEach(([i, j]) => spots.set(i + ',' + j, { kind: 'park', w, pond: pond && i === park.b.bi * 5 + 2 && j === park.b.bj * 5 + 2 }));
    }
  }
  return spots;
}

function tree(c, x, y, G, R) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 9);
  c.strokeStyle = rgba(G, 0.6); c.lineWidth = 2; c.stroke();
  c.beginPath();
  const s = 7 + R() * 4;
  if (R() < 0.35) { c.moveTo(x - s, y - 7); c.lineTo(x, y - 9 - s * 2.4); c.lineTo(x + s, y - 7); c.closePath(); }
  else c.arc(x, y - 9 - s * 0.9, s, 0, TAU);
  const ga = c.globalAlpha; c.globalAlpha = 1; c.fillStyle = '#000'; c.fill(); c.globalAlpha = ga;
  c.fillStyle = rgba(G, 0.18); c.fill();
  c.strokeStyle = rgba(G, 0.85); c.lineWidth = 1.4; c.stroke();
}

// solid panel (billboards, screens): black fill, faint tint, neon edge
function panel(c, x, y, w, h, k, a = 0.1) {
  roundRectPath(c, x, y, w, h, 4);
  const ga = c.globalAlpha; c.globalAlpha = 1; c.fillStyle = '#000'; c.fill(); c.globalAlpha = ga;
  c.fillStyle = rgba(k, a); c.fill();
  c.strokeStyle = rgba(k, 0.9); c.lineWidth = 1.8; c.stroke();
}
function posts(c, x, y, dx, h, k) {
  c.beginPath(); c.moveTo(x - dx, y + 4); c.lineTo(x - dx, y - h); c.moveTo(x + dx, y + 4); c.lineTo(x + dx, y - h);
  c.strokeStyle = rgba(k, 0.7); c.lineWidth = 2; c.stroke();
}
function heart(c, cx, cy, s) {
  c.beginPath();
  c.moveTo(cx, cy + s * 0.9);
  c.bezierCurveTo(cx - s * 1.6, cy - s * 0.1, cx - s * 0.7, cy - s * 1.3, cx, cy - s * 0.45);
  c.bezierCurveTo(cx + s * 0.7, cy - s * 1.3, cx + s * 1.6, cy - s * 0.1, cx, cy + s * 0.9);
  c.closePath();
}

// Each district's landmark (static part, drawn once into the city layer).
function landmark(c, w, x, y, k, R, beacons) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  switch (w) {
    case 0: { // SUBÚRBIO: a water tank on stilts
      const ty = y - 70;
      c.beginPath();
      for (const lx of [-22, -8, 8, 22]) { c.moveTo(x + lx, y + (Math.abs(lx) < 10 ? 8 : 0)); c.lineTo(x + lx * 0.75, ty); }
      c.moveTo(x - 19, y - 22); c.lineTo(x + 19, y - 48); c.moveTo(x + 19, y - 22); c.lineTo(x - 19, y - 48);
      c.strokeStyle = rgba(k, 0.65); c.lineWidth = 1.6; c.stroke();
      c.beginPath(); c.moveTo(x - 26, ty); c.lineTo(x - 26, ty - 34); c.lineTo(x + 26, ty - 34); c.lineTo(x + 26, ty); c.ellipse(x, ty, 26, 9, 0, 0, Math.PI);
      c.fillStyle = '#000'; c.fill(); c.fillStyle = rgba(k, 0.12); c.fill();
      c.strokeStyle = rgba(k, 0.9); c.lineWidth = 1.8; c.stroke();
      c.beginPath(); c.ellipse(x, ty - 34, 26, 9, 0, 0, TAU); c.fillStyle = '#000'; c.fill(); c.fillStyle = rgba(k, 0.2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(x, ty - 17, 26, 9, 0, 0, Math.PI); c.strokeStyle = rgba(k, 0.35); c.lineWidth = 1.2; c.stroke();
      c.beginPath(); c.moveTo(x - 26, ty - 34); c.lineTo(x, ty - 54); c.lineTo(x + 26, ty - 34); c.strokeStyle = rgba(k, 0.9); c.lineWidth = 1.8; c.stroke();
      beacons.push({ x, y: ty - 56, ph: R() * TAU, w });
      break;
    }
    case 1: // LAN HOUSE: a big screen on two posts
      posts(c, x, y, 34, 60, k);
      panel(c, x - 64, y - 136, 128, 78, k);
      c.strokeStyle = rgba(k, 0.35); c.lineWidth = 1; c.strokeRect(x - 57, y - 129, 114, 54);
      glowText(c, 'LAN HOUSE', x, y - 66, 9, '#ffffff', k, 'center', 700, 2);
      break;
    case 2: { // HORA EXTRA: an office with a sales chart on the roof
      isoBox(c, x, y, 50, k, 1.3, R, [], w);
      const by = y - 50 - TH * 0.6;
      posts(c, x, by, 30, 22, k);
      panel(c, x - 56, by - 92, 112, 70, k);
      c.beginPath();
      [16, 26, 38, 50].forEach((h, q) => { c.rect(x - 40 + q * 20, by - 28 - h, 12, h); });
      c.fillStyle = rgba(k, 0.3); c.fill(); c.strokeStyle = rgba(k, 0.8); c.lineWidth = 1.2; c.stroke();
      glowText(c, 'META', x - 46, by - 82, 9, '#ffffff', k, 'left', 700, 2);
      break;
    }
    case 3: { // MADRUGADA: a clock tower
      isoBox(c, x, y, 112, k, 0.85, R, [], w);
      const top = y - 112;
      c.beginPath(); c.moveTo(x - TW * 0.85, top); c.lineTo(x, top - 46); c.lineTo(x + TW * 0.85, top); c.moveTo(x, top + TH * 0.85); c.lineTo(x, top - 46);
      c.strokeStyle = rgba(k, 0.9); c.lineWidth = 1.8; c.stroke();
      c.beginPath(); c.arc(x, y - 84, 19, 0, TAU);
      c.fillStyle = '#000'; c.fill(); c.fillStyle = rgba(k, 0.12); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
      c.beginPath();
      for (let q = 0; q < 12; q++) { const a = (q * TAU) / 12; c.moveTo(x + Math.cos(a) * 15, y - 84 + Math.sin(a) * 15); c.lineTo(x + Math.cos(a) * 17, y - 84 + Math.sin(a) * 17); }
      c.strokeStyle = rgba('#ffffff', 0.7); c.lineWidth = 1.2; c.stroke();
      beacons.push({ x, y: top - 48, ph: R() * TAU, w });
      break;
    }
    case 4: // CÓDIGO-FONTE: a server building with a code sign on top
      isoBox(c, x, y, 34, k, 1.5, R, [], w);
      posts(c, x, y - 34 - TH * 0.4, 26, 30, k);
      panel(c, x - 50, y - 120, 100, 50, k, 0.06);
      break;
    case 5: // VIRAL: a pole with a giant "like" heart (the heart itself is drawn live)
      c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y - 84);
      c.strokeStyle = rgba(k, 0.75); c.lineWidth = 2.4; c.stroke();
      c.beginPath(); c.ellipse(x, y + 4, 16, 7, 0, 0, TAU); c.strokeStyle = rgba(k, 0.5); c.lineWidth = 1.4; c.stroke();
      break;
    case 6: { // CENSURA: a billboard with its message blacked out
      posts(c, x, y, 36, 62, k);
      panel(c, x - 64, y - 132, 128, 72, k);
      c.beginPath();
      for (let q = 0; q < 4; q++) { const l = q % 2 ? 84 : 104; c.moveTo(x - 52, y - 118 + q * 15); c.lineTo(x - 52 + l, y - 118 + q * 15); }
      c.strokeStyle = rgba('#ffffff', 0.55); c.lineWidth = 3; c.stroke();
      c.fillStyle = '#000'; c.fillRect(x - 70, y - 106, 140, 18);
      c.strokeStyle = rgba(k, 0.6); c.lineWidth = 1; c.strokeRect(x - 70, y - 106, 140, 18);
      glowText(c, 'CENSURADO', x, y - 96, 9, '#ffffff', '#ff3864', 'center', 700, 3);
      break;
    }
    case 7: { // RESISTÊNCIA: the pirate radio's lattice tower
      const ay = y - 140;
      c.beginPath(); c.moveTo(x - 24, y + 6); c.lineTo(x, ay); c.lineTo(x + 24, y + 6);
      for (let q = 0; q < 7; q++) {
        const f0 = q / 7, f1 = (q + 1) / 7;
        c.moveTo(x - 24 * (1 - f0), y + 6 - (146 * f0)); c.lineTo(x + 24 * (1 - f1), y + 6 - (146 * f1));
        c.moveTo(x - 24 * (1 - f1), y + 6 - (146 * f1)); c.lineTo(x + 24 * (1 - f1), y + 6 - (146 * f1));
      }
      c.strokeStyle = rgba(k, 0.8); c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.moveTo(x, ay); c.lineTo(x, ay - 16); c.strokeStyle = rgba(k, 0.9); c.lineWidth = 2; c.stroke();
      break;
    }
    case 8: { // TORRE AURUM: the gold bank
      isoBox(c, x, y, 130, GOLD, 1.25, R, [], w);   // pure gold, whatever the theme
      c.beginPath(); c.arc(x, y - 104, 15, 0, TAU);
      c.fillStyle = '#000'; c.fill(); c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke();
      glowText(c, 'AU', x, y - 103, 12, GOLD, GOLD, 'center', 800, 1);
      break;
    }
  }
}

// the moving part of each landmark (drawn every frame)
const PIX = [
  ['..XXXXX..', '.XXXXXXX.', 'XX.XXX.XX', 'XXXXXXXXX', '.X.X.X.X.', 'X.......X'],
  ['..XXXXX..', '.XXXXXXX.', 'XX.XXX.XX', 'XXXXXXXXX', 'X.X...X.X', '.X.....X.'],
];
function landmarkLive(c, w, x, y, k, now) {
  switch (w) {
    case 1: { // a little pixel creature on the screen
      const f = PIX[Math.floor(now * 1.6) % 2], s = 5, ox = x - 4.5 * s + Math.sin(now * 0.9) * 18, oy = y - 120;
      c.fillStyle = k; c.shadowColor = k; c.shadowBlur = 8 * view.blur;
      f.forEach((row, r) => { for (let q = 0; q < row.length; q++) if (row[q] === 'X') c.fillRect(ox + q * s, oy + r * s, s - 1, s - 1); });
      c.shadowBlur = 0;
      break;
    }
    case 2: { // the arrow going up on the chart
      const by = y - 50 - TH * 0.6, a = 0.55 + 0.45 * Math.sin(now * 3);
      c.beginPath(); c.moveTo(x - 40, by - 36); c.lineTo(x - 14, by - 52); c.lineTo(x + 4, by - 46); c.lineTo(x + 36, by - 80);
      c.moveTo(x + 24, by - 79); c.lineTo(x + 36, by - 80); c.lineTo(x + 35, by - 68);
      c.strokeStyle = rgba('#ffffff', a); c.lineWidth = 2.4; c.shadowColor = k; c.shadowBlur = 10 * view.blur; c.stroke(); c.shadowBlur = 0;
      break;
    }
    case 3: { // the clock: always three in the morning, the minutes running
      const cy = y - 84, m = now * 0.5;
      c.beginPath(); c.moveTo(x, cy); c.lineTo(x + 9, cy);
      c.moveTo(x, cy); c.lineTo(x + Math.cos(m - Math.PI / 2) * 14, cy + Math.sin(m - Math.PI / 2) * 14);
      c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.lineCap = 'round'; c.stroke();
      break;
    }
    case 4: { // the code sign flickers and the servers blink
      const on = Math.sin(now * 23) > -0.85 || Math.sin(now * 3.1) > 0;
      glowText(c, '</>', x, y - 94, 30, on ? '#ffffff' : rgba('#ffffff', 0.4), k, 'center', 800, 2);
      for (let q = 0; q < 8; q++) {
        if (Math.sin(now * 4 + q * 1.9) < 0.2) continue;
        const u = 0.15 + (q % 4) * 0.2, L = [x - TW * 1.5, y], B = [x, y + TH * 1.5], hh = q < 4 ? 12 : 24;
        c.fillStyle = q % 3 ? k : '#ffffff';
        c.fillRect(L[0] + (B[0] - L[0]) * u - 1.5, L[1] + (B[1] - L[1]) * u - hh, 3, 3);
      }
      break;
    }
    case 5: { // the like heart beats and the counter keeps going up
      const s = 24 * (1 + 0.08 * Math.max(0, Math.sin(now * 5))), cy = y - 110;
      heart(c, x, cy, s);
      c.fillStyle = '#000'; c.fill(); c.fillStyle = rgba(k, 0.25); c.fill();
      c.strokeStyle = k; c.lineWidth = 2.4; c.shadowColor = k; c.shadowBlur = 12 * view.blur; c.stroke(); c.shadowBlur = 0;
      glowText(c, '+' + (100 + Math.floor(now * 9) % 900), x + 34, cy - 30, 11, '#ffffff', k, 'left', 700, 1);
      break;
    }
    case 6: // a recording light next to the blacked out billboard
      if (Math.sin(now * 3) > 0) { c.beginPath(); c.arc(x + 56, y - 124, 3.5, 0, TAU); c.fillStyle = '#ff3864'; c.shadowColor = '#ff3864'; c.shadowBlur = 10 * view.blur; c.fill(); c.shadowBlur = 0; }
      break;
    case 7: { // radio waves from the top of the tower
      const ay = y - 152;
      for (let q = 0; q < 3; q++) {
        const f = (now * 0.7 + q / 3) % 1, r = 8 + f * 46;
        c.beginPath(); c.arc(x, ay, r, -Math.PI * 0.85, -Math.PI * 0.15);
        c.moveTo(x + Math.cos(Math.PI * 0.15) * r, ay + Math.sin(Math.PI * 0.15) * r); c.arc(x, ay, r, Math.PI * 0.15, Math.PI * 0.85);
        c.strokeStyle = rgba(k, 0.8 * (1 - f)); c.lineWidth = 2; c.stroke();
      }
      c.beginPath(); c.arc(x, ay, 3, 0, TAU); c.fillStyle = Math.sin(now * 4) > 0 ? '#ff3864' : rgba('#ff3864', 0.4); c.fill();
      break;
    }
    case 8: { // the gold emblem shines
      c.beginPath(); c.arc(x, y - 104, 15 + 2 * Math.sin(now * 2), 0, TAU);
      c.strokeStyle = rgba(GOLD, 0.35 + 0.35 * Math.sin(now * 2)); c.lineWidth = 3; c.shadowColor = GOLD; c.shadowBlur = 14 * view.blur; c.stroke(); c.shadowBlur = 0;
      break;
    }
  }
}

// a square: paving, a fountain in the middle and a lamp at each corner
function plaza(c, x, y, k, lamps) {
  c.beginPath(); c.ellipse(x, y + 2, 32, 15, 0, 0, TAU);
  const ga = c.globalAlpha; c.globalAlpha = 1; c.fillStyle = '#000'; c.fill(); c.globalAlpha = ga;
  c.fillStyle = rgba(k, 0.18); c.fill(); c.strokeStyle = rgba(k, 0.9); c.lineWidth = 1.8; c.stroke();
  c.beginPath(); c.ellipse(x, y, 22, 10, 0, 0, TAU); c.strokeStyle = rgba(k, 0.45); c.lineWidth = 1; c.stroke();
  c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x - 3, y - 12); c.lineTo(x + 3, y - 12); c.lineTo(x + 4, y);
  c.strokeStyle = rgba(k, 0.8); c.lineWidth = 1.4; c.stroke();
  if (!lamps) return;
  for (const [dx, dy] of [[-TW * 1.7, 0], [TW * 1.7, 0], [0, -TH * 1.7], [0, TH * 1.7]]) {
    c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + dx, y + dy - 24); c.strokeStyle = rgba(k, 0.6); c.lineWidth = 1.4; c.stroke();
    c.beginPath(); c.arc(x + dx, y + dy - 26, 3, 0, TAU); c.fillStyle = '#ffffff'; c.shadowColor = k; c.shadowBlur = 10 * view.blur; c.fill(); c.shadowBlur = 0;
  }
}
// a little duck floats in the first fountain; a tap makes it say qua
let duckQua = -9;
function mapDuck() {
  const f = isoLayer().live.find((o) => o.kind === 'fountain');
  return f ? { x: f.x + 15, y: f.y + 5, w: f.w } : null;
}
function drawDuck(c, x, y, now, k) {
  const bob = Math.sin(now * 2.2) * 1.2, s = 1;
  c.save(); c.translate(x, y + bob); c.scale(s, s);
  c.beginPath();
  c.moveTo(-8, -1); c.quadraticCurveTo(-9, 5, -1, 5); c.lineTo(6, 5); c.quadraticCurveTo(10, 4, 9, -1);   // body
  c.quadraticCurveTo(6, 0, 4, -2); c.quadraticCurveTo(7, -6, 4, -9); c.quadraticCurveTo(0, -11, -1, -6);  // neck and head
  c.quadraticCurveTo(-1, -3, -4, -2); c.quadraticCurveTo(-7, -4, -8, -1);
  c.fillStyle = rgba(k, 0.25); c.fill();
  c.strokeStyle = '#ffffff'; c.lineWidth = 1.3; c.shadowColor = k; c.shadowBlur = 8 * view.blur; c.stroke();
  c.beginPath(); c.moveTo(-1, -7.5); c.lineTo(-5, -6.5); c.lineTo(-1, -5.5); c.strokeStyle = k; c.stroke();   // beak
  c.shadowBlur = 0;
  c.restore();
  const a = now - duckQua;
  if (a < 1.2) {
    c.globalAlpha = Math.min(1, (1.2 - a) * 2);
    glowText(c, 'qua!', x, y - 18 - a * 22, 13, '#ffffff', k, 'center', 700, 3);
    c.globalAlpha = 1;
  }
}
function fountainLive(c, x, y, now, alpha) {
  c.fillStyle = '#ffffff';
  for (let q = 0; q < 10; q++) {
    const f = (now * 0.9 + q / 10) % 1, a = (q * TAU) / 10;
    const px = x + Math.cos(a) * 20 * f, py = y - 12 + Math.sin(a) * 9 * f - Math.sin(f * Math.PI) * 18;
    c.globalAlpha = alpha * (1 - f) * 0.9;
    c.beginPath(); c.arc(px, py, 1.8, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}

let isoLayerCache = null;
function langChanged() { isoLayerCache = null; isoCache = null; }
function isoLayer() {
  const k = col(), D = isoData();
  const res = Math.min(view.res, 1.6);
  const key = k + res + view.glow + prog + (opts.dev && opts.unlock);
  if (isoLayerCache && isoLayerCache.key === key) return isoLayerCache;
  const mk = () => {
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * res); cv.height = Math.round(D.height * res);
    const x = cv.getContext('2d');
    x.setTransform(res, 0, 0, res, 0, 0);
    return x;
  };
  const c = mk(), cb = mk();   // c: ground, cb: buildings
  // the streets (and the stages on them) keep the buildings away
  const pts = D.path.slice();
  for (const B of D.bonus) pts.push(...B.spur, { x: B.x, y: B.y, r: 30 });
  if (D.endless) pts.push(...D.endless.spur, { x: D.endless.x, y: D.endless.y, r: 30 });
  pts.push({ x: D.fighters.x, y: D.fighters.y, r: 50 });
  for (const n of D.nodes) pts.push({ x: n.x, y: n.y, r: n.boss ? 30 : 22 });
  for (const d of D.dist) if (d.gate) for (let o = -d.gate.La; o <= d.gate.Lb; o += 10) pts.push({ x: d.gate.x + d.gate.nx * o, y: d.gate.y + d.gate.ny * o });
  const marks = D.nodes.concat(D.bonus, D.endless ? [D.endless] : []).map((n) => ({ x: n.x, y: n.y }));
  const spots = citySpots(roadIndex(pts), marks);   // (placed before the lead-in street existed: keep them there)
  const RI = roadIndex(pts.concat(D.lead));
  const end = D.path[D.total - 1];
  const beacons = [], streets = [], live = [];
  const R = rng(9001);
  const maxSum = Math.ceil((D.height - 70) / TH) + J0 + 2;
  // AURUM tower at the end of the road: the system's pyramid. It is drawn in
  // depth order with the buildings, so the ones in front of it cover its base
  const tx = end.x, ty = end.y + TH * 2;
  let towerDone = false;
  const drawTower = () => {
    towerDone = true;
    cb.globalAlpha = districtOpen(WORLDS.length - 1) ? 1 : 0.5;
    isoBox(cb, tx, ty, 230, k, 1.5, rng(3), [], WORLDS.length - 1);
    const top = ty - 230;
    cb.beginPath();
    cb.moveTo(tx - TW * 1.5, top); cb.lineTo(tx, top - 110); cb.lineTo(tx + TW * 1.5, top);
    cb.moveTo(tx, top + TH * 1.5); cb.lineTo(tx, top - 110);
    cb.strokeStyle = rgba(k, 0.9); cb.lineWidth = 2; cb.stroke();
  };
  for (let sum = 0; sum <= maxSum; sum++) {
    if (!towerDone && isoXY(sum / 2, sum / 2).y > ty) drawTower();
    for (let d = -10; d <= 10; d++) {
      if ((sum + d) % 2) continue;
      const i = (sum + d) / 2, j = (sum - d) / 2, key2 = i + ',' + j;
      const { x, y } = isoXY(i, j);
      const w = tileDistrict(y);
      c.globalAlpha = cb.globalAlpha = districtOpen(w) ? 1 : 0.38;
      const sp = spots.get(key2);
      if (sp) {
        if (sp.kind === 'park') {
          flatTile(c, x, y, rgba(k, 0.09), rgba(k, 0.2));
          if (sp.pond) {
            c.beginPath(); c.ellipse(x, y, 26, 12, 0, 0, TAU); c.fillStyle = rgba(k, 0.16); c.fill(); c.strokeStyle = rgba(k, 0.7); c.lineWidth = 1.4; c.stroke();
            c.beginPath(); c.moveTo(x - 10, y - 3); c.lineTo(x + 6, y - 3); c.strokeStyle = rgba('#ffffff', 0.4); c.stroke();
          } else for (let q = R() < 0.4 ? 2 : 1; q > 0; q--) tree(cb, x + (R() - 0.5) * 34, y + (R() - 0.5) * 14, k, R);
        } else {
          flatTile(c, x, y, rgba(k, sp.kind === 'plaza' ? 0.07 : 0.04), rgba(k, sp.kind === 'plaza' ? 0.3 : 0.16));
          if (sp.kind === 'plaza') { c.beginPath(); c.moveTo(x - TW * 0.5, y); c.lineTo(x, y - TH * 0.5); c.lineTo(x + TW * 0.5, y); c.lineTo(x, y + TH * 0.5); c.closePath(); c.strokeStyle = rgba(k, 0.18); c.lineWidth = 1; c.stroke(); }
          if (sp.front) {
            if (sp.kind === 'plaza') { plaza(cb, sp.cx, sp.cy, k, true); live.push({ kind: 'fountain', w, x: sp.cx, y: sp.cy }); }
            else { landmark(cb, w, sp.cx, sp.cy, k, R, beacons); live.push({ kind: 'lm', w, x: sp.cx, y: sp.cy }); }
          }
        }
        continue;
      }
      if (i === LEAD.bi && j === LEAD.bj) { isoBox(cb, x, y, LEAD.h, k, 0.78, rng(41), beacons, w); continue; }
      const nearTower = Math.abs(x - end.x) < 120 && y > end.y - 30 && y < end.y + 130;
      const street = mod5(i) === 0 || mod5(j) === 0;
      // buildings just in front of the tower stay short, so its base shows
      const towerLim = y > ty && Math.abs(x - tx) < TW * 2.5 ? y - ty - TH * 2.5 : Infinity;
      const rn = roadNear(RI, x, y), lim = Math.min(rn.gap - 32, towerLim);
      if (rn.d < 34 || street || nearTower) { flatTile(c, x, y, rgba(k, 0.03), rgba(k, 0.1)); continue; }
      if (rn.d < 56 || lim < 40) {
        if (R() < 0.5 && lim >= 8) isoBox(cb, x, y, Math.min(lim, 6 + R() * 8), k, 0.6, R, beacons, w);
        else flatTile(c, x, y, rgba(k, 0.02), rgba(k, 0.08));
        continue;
      }
      if (R() < 0.12) { flatTile(c, x, y, rgba(k, 0.02), rgba(k, 0.08)); continue; }
      const hmin = 14 + w * 7, hmax = 42 + w * 13;
      isoBox(cb, x, y, Math.min(lim, hmin + R() * (hmax - hmin) * (R() < 0.15 ? 1.6 : 1)), k, 0.78, R, beacons, w);
    }
  }
  // the streets: a dark lane with a neon edge and a dashed middle line
  c.globalAlpha = 1;
  const road = (list, wd) => {
    c.beginPath(); c.moveTo(list[0].x, list[0].y); for (const q of list) c.lineTo(q.x, q.y);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = rgba(k, 0.32); c.lineWidth = wd + 4; c.stroke();
    c.strokeStyle = '#000'; c.lineWidth = wd; c.stroke();
    c.strokeStyle = rgba(k, 0.07); c.stroke();
    c.save(); c.setLineDash([10, 14]); c.strokeStyle = rgba(k, 0.22); c.lineWidth = 1.5; c.stroke(); c.restore();
  };
  for (const B of D.bonus) road(B.spur, 30);
  if (D.endless) road(D.endless.spur, 30);
  road(D.lead.concat(D.path), 40);
  if (!towerDone) drawTower();
  c.globalAlpha = cb.globalAlpha = 1;
  // side streets for the light-cars
  for (let s5 = -40; s5 <= 200; s5 += 5) {
    for (const axis of ['i', 'j']) {
      const sp = [];
      for (let o = -12; o <= 200; o++) {
        const i = axis === 'i' ? s5 : o, j = axis === 'i' ? o : s5;
        if (Math.abs(i - j) > 10 || i + j < 0 || i + j > maxSum) continue;
        sp.push(isoXY(i, j));
      }
      if (sp.length > 3) streets.push({ a: sp[0], b: sp[sp.length - 1], L: Math.hypot(sp[sp.length - 1].x - sp[0].x, sp[sp.length - 1].y - sp[0].y) });
    }
  }
  isoLayerCache = { key, img: c.canvas, bld: cb.canvas, res, beacons, streets, live };
  return isoLayerCache;
}

// small line icons for the district mechanics (s = half size)
function drawMechIcon(c, m, x, y, s, color) {
  c.save();
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
  const arrow = (x0, y0, x1, y1) => {
    const a = Math.atan2(y1 - y0, x1 - x0), h = s * 0.45;
    c.moveTo(x0, y0); c.lineTo(x1, y1);
    c.moveTo(x1 - Math.cos(a - 0.6) * h, y1 - Math.sin(a - 0.6) * h); c.lineTo(x1, y1); c.lineTo(x1 - Math.cos(a + 0.6) * h, y1 - Math.sin(a + 0.6) * h);
  };
  c.beginPath();
  switch (m) {
    case 'slide': // a block sliding sideways
      c.strokeRect(x - s * 0.5, y - s * 0.9, s, s * 0.6);
      arrow(x - s * 0.2, y + s * 0.45, x + s, y + s * 0.45);
      arrow(x + s * 0.2, y + s * 0.45, x - s, y + s * 0.45);
      break;
    case 'gravity': // a core with bent orbits
      c.arc(x, y, s, 0.4, 2.7); c.moveTo(x - s * 0.62 + s * 1.24, y);
      c.arc(x, y, s * 0.62, 0, Math.PI * 0.9);
      c.stroke(); c.beginPath(); c.arc(x, y, s * 0.28, 0, TAU); c.fill();
      c.beginPath(); c.arc(x, y, s, 3.5, 5.8);
      break;
    case 'walls': // hatched indestructible block
      c.strokeRect(x - s, y - s * 0.6, s * 2, s * 1.2);
      for (let q = -2; q <= 1; q++) { c.moveTo(x + q * s * 0.55, y + s * 0.6); c.lineTo(x + q * s * 0.55 + s * 0.6, y - s * 0.6); }
      break;
    case 'portals':
      c.ellipse(x - s * 0.6, y, s * 0.35, s * 0.85, 0, 0, TAU);
      c.moveTo(x + s * 0.95, y); c.ellipse(x + s * 0.6, y, s * 0.35, s * 0.85, 0, 0, TAU);
      break;
    case 'blast': // starburst
      for (let q = 0; q < 8; q++) {
        const a = (q * TAU) / 8, r0 = q % 2 ? s * 0.45 : s * 0.3, r1 = q % 2 ? s * 0.8 : s;
        c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
      }
      break;
    case 'phase': // block out of phase (dashed)
      c.setLineDash([3, 3]); c.strokeRect(x - s, y - s * 0.6, s * 2, s * 1.2);
      break;
    case 'descent': // a block pressed down onto the alert line
      c.strokeRect(x - s * 0.6, y - s, s * 1.2, s * 0.55);
      arrow(x, y - s * 0.3, x, y + s * 0.45);
      c.stroke(); c.beginPath(); c.setLineDash([3, 3]); c.moveTo(x - s, y + s * 0.85); c.lineTo(x + s, y + s * 0.85);
      break;
    case 'viral': // a virus: a round body with knobbed spikes
      drawVirus(c, x, y, s * 1.05, 0.2);
      c.beginPath();
      break;
    case 'armor': // a block with a thick plate underneath
      c.strokeRect(x - s, y - s * 0.7, s * 2, s * 1.1);
      c.stroke(); c.beginPath(); c.fillRect(x - s * 1.1, y + s * 0.5, s * 2.2, s * 0.35);
      break;
    case 'alarm': // a security beam between two emitters
      c.arc(x - s * 0.9, y, s * 0.22, 0, TAU); c.fill();
      c.beginPath(); c.arc(x + s * 0.9, y, s * 0.22, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(x - s * 0.9, y); c.lineTo(x + s * 0.9, y);
      c.moveTo(x - s * 0.4, y - s * 0.7); c.lineTo(x - s * 0.4, y - s * 0.35); c.moveTo(x + s * 0.4, y - s * 0.7); c.lineTo(x + s * 0.4, y - s * 0.35);
      break;
    case 'update': // a refresh arrow around a download arrow
      c.arc(x, y, s, -Math.PI * 0.35, Math.PI * 1.45);
      c.moveTo(x + Math.cos(-Math.PI * 0.35) * s, y + Math.sin(-Math.PI * 0.35) * s);
      c.lineTo(x + Math.cos(-Math.PI * 0.35) * s + s * 0.1, y + Math.sin(-Math.PI * 0.35) * s - s * 0.5);
      c.moveTo(x + Math.cos(-Math.PI * 0.35) * s, y + Math.sin(-Math.PI * 0.35) * s);
      c.lineTo(x + Math.cos(-Math.PI * 0.35) * s - s * 0.5, y + Math.sin(-Math.PI * 0.35) * s - s * 0.05);
      c.moveTo(x, y - s * 0.45); c.lineTo(x, y + s * 0.4);
      c.moveTo(x - s * 0.3, y + s * 0.12); c.lineTo(x, y + s * 0.42); c.lineTo(x + s * 0.3, y + s * 0.12);
      break;
    case 'censor': // a block with a black bar across it
      c.strokeRect(x - s * 0.8, y - s * 0.75, s * 1.6, s * 1.5);
      c.stroke(); c.beginPath(); c.fillRect(x - s * 1.1, y - s * 0.22, s * 2.2, s * 0.44);
      break;
    default:
      c.arc(x, y, s * 0.5, 0, TAU);
  }
  c.stroke();
  c.restore();
}

function pathPoly(c, D, t0, t1, list = D.path) {
  c.beginPath();
  c.moveTo(list[t0].x, list[t0].y);
  for (let t = t0 + 1; t <= t1; t++) c.lineTo(list[t].x, list[t].y);
}

// a neon fence across the street at a district gate
function drawFence(c, D, d, now, k) {
  const G = d.gate;
  if (!G) return;
  const P = G, nx = G.nx, ny = G.ny;
  const boss = worldStart(d.w) + worldCount(d.w) - 1;
  const open = prog > boss;
  const pt = (o) => ({ x: P.x + nx * o, y: P.y + ny * o });
  c.save();
  for (const [a, b] of [[-G.La, -30], [30, G.Lb]]) {
    if (b - a < 14) continue;
    const A = pt(a), B = pt(b);
    c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.moveTo(A.x, A.y - 26); c.lineTo(B.x, B.y - 26);
    neonStroke(c, k, k, 2, A.x, A.y, B.x, B.y, 0.7);
    c.beginPath();
    for (let o = a; o <= b + 0.01; o += 22) { const Q = pt(o); c.moveTo(Q.x, Q.y); c.lineTo(Q.x, Q.y - 26); }
    c.strokeStyle = rgba(k, 0.45); c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.lineTo(B.x, B.y - 26); c.lineTo(A.x, A.y - 26); c.closePath();
    c.fillStyle = rgba(k, 0.07 + 0.04 * Math.sin(now * 3)); c.fill();
  }
  if (!open) {
    const A = pt(-30), B = pt(30);
    c.setLineDash([5, 5]); c.lineDashOffset = -now * 30;
    for (const hh of [6, 14, 22]) { c.beginPath(); c.moveTo(A.x, A.y - hh); c.lineTo(B.x, B.y - hh); c.strokeStyle = rgba(k, 0.75); c.lineWidth = 1.6; c.stroke(); }
  }
  c.restore();
}

// The info of the chapter at the focus line, in a fixed strip under the map;
// it fades to the next one as the map scrolls (the first at the top, the last
// at the bottom, closed ones too).
const mapStrip = { w: -1, a: 0, t: 0 };
function mapRef(D, vh) {
  const maxS = Math.max(1, D.height - vh), s = mapScroll;
  let f = 0.5;
  if (s < 300) f = 0.5 * (s / 300);
  else if (maxS - s < 300) f = 1 - 0.5 * ((maxS - s) / 300);
  return s + vh * f;
}
function renderMapStrip(c, now, k, y0) {
  const dt = Math.min(0.1, Math.max(0, now - mapStrip.t)); mapStrip.t = now;
  const want = tileDistrict(mapRef(isoData(), mapViewH()));
  if (mapStrip.w !== want) { mapStrip.a -= dt * 7; if (mapStrip.a <= 0) { mapStrip.a = 0; mapStrip.w = want; } }
  else mapStrip.a = Math.min(1, mapStrip.a + dt * 5);
  c.fillStyle = '#000'; c.fillRect(0, y0, W, STRIP_H);
  c.beginPath(); c.moveTo(24, y0 + 1); c.lineTo(W - 24, y0 + 1);
  c.strokeStyle = rgba(k, 0.35); c.lineWidth = 1.2; c.stroke();
  const w = mapStrip.w;
  if (w < 0) return;
  const wd = WORLDS[w], open = districtOpen(w), ms = districtMechs(w), n = ms.length;
  c.save();
  c.globalAlpha = mapStrip.a;
  const x = 28;
  glowText(c, 'CAPÍTULO ' + (w + 1), x, y0 + 32, 13, rgba(k, 0.9), k, 'left', 700, 4);
  glowText(c, wd.name, x, y0 + 66, 26, open ? '#ffffff' : rgba('#ffffff', 0.55), k, 'left', 700, 3);
  const sub = !open ? 'BLOQUEADO' : 'CHEFÃO: ' + wd.boss.name;
  glowText(c, sub, x, y0 + 98, 12, rgba('#ffffff', open ? 0.75 : 0.5), k, 'left', 600, 3);
  // mechanics, newest first, on the right (two rows when they do not fit)
  c.font = `700 26px "Orbitron", sans-serif`;
  const left = x + Math.max(220, c.measureText(wd.name).width) + 24, S = 70;
  const per = Math.max(1, Math.floor((W - 24 - left) / S)), rows = Math.ceil(n / per);
  ms.forEach((m, q) => {
    const mm = ms[n - 1 - q], r2 = Math.floor(q / per), cl = q % per, cnt = Math.min(per, n - r2 * per);
    const ix = W - 24 - S / 2 - (cnt - 1 - cl) * S, iy = y0 + (rows > 1 ? 40 + r2 * 54 : 62);
    const isNew = mm === wd.mech;
    c.beginPath(); c.arc(ix, iy, 16, 0, TAU);
    c.fillStyle = rgba(k, isNew ? 0.2 : 0.06); c.fill();
    c.strokeStyle = rgba(k, isNew ? 0.95 : 0.5); c.lineWidth = isNew ? 2 : 1.4; c.stroke();
    drawMechIcon(c, mm, ix, iy, 9, open ? '#ffffff' : rgba('#ffffff', 0.6));
    glowText(c, MECHS[mm].name, ix, iy + 28, 8, rgba('#ffffff', isNew ? 0.9 : 0.6), k, 'center', 600, 0);
  });
  c.restore();
}

function renderMap(c, now) {
  const k = col(), D = isoData(), L = isoLayer();
  const top = mapViewTop(), vh = mapViewH();
  mapScroll = clampScroll(mapScroll);
  c.save();
  c.beginPath(); c.rect(0, top, W, vh); c.clip();
  const sy = mapScroll * L.res, sh = Math.min(vh * L.res, L.img.height - sy);
  const blit = (img) => { if (sh > 0) c.drawImage(img, 0, sy, W * L.res, sh, 0, top, W, sh / L.res); };
  blit(L.img);
  c.translate(0, top - mapScroll);
  const vis = (y) => y > mapScroll - 60 && y < mapScroll + vh + 60;
  // light-cars on the side streets
  c.save(); c.globalCompositeOperation = 'lighter';
  L.streets.forEach((st, si) => {
    for (let q = 0; q < 2; q++) {
      const dir = q ? 1 : -1, sp = 40 + ((si * 37) % 50);
      let d = ((si * 131 + q * 0.5 * st.L) + now * sp * dir) % st.L; if (d < 0) d += st.L;
      const u = d / st.L, x = st.a.x + (st.b.x - st.a.x) * u, y = st.a.y + (st.b.y - st.a.y) * u;
      if (!vis(y)) continue;
      const ux = (st.b.x - st.a.x) / st.L, uy = (st.b.y - st.a.y) / st.L, off = dir * 3;
      const hx = x - uy * off, hy = y + ux * off, tx = hx - ux * 18 * dir, ty = hy - uy * 18 * dir;
      const g = c.createLinearGradient(tx, ty, hx, hy);
      const tint = dir > 0 ? '#ffffff' : k;
      g.addColorStop(0, rgba(tint, 0)); g.addColorStop(1, rgba(tint, 0.85));
      c.strokeStyle = g; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, hy); c.stroke();
    }
  });
  c.restore();
  // buildings on top of the cars, so they pass behind them
  c.translate(0, mapScroll - top);
  blit(L.bld);
  c.translate(0, top - mapScroll);
  // the chapter in focus: the one at the focus line (the middle of the view;
  // the first one at the top, the last one at the bottom)
  updateMapDim(D, now, mapRef(D, vh));
  // closed districts stay dark; one that just opened lights up
  D.dist.forEach((d) => {
    const dk = mapDim[d.w] || 0;
    if (dk <= 0.01) return;
    const [yA, yB] = districtBand(D, d.w);
    if (yB < mapScroll - 100 || yA > mapScroll + vh + 100) return;
    const g = c.createLinearGradient(0, yA - 50, 0, yB + 50), e = Math.min(0.45, 100 / (yB - yA + 100));
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(e, `rgba(0,0,0,${dk})`);
    g.addColorStop(1 - e, `rgba(0,0,0,${dk})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, yA - 50, W, yB - yA + 100);
  });
  // a district switching on: each flash lights its whole band in the theme color
  D.dist.forEach((d) => {
    const fl = mapFlash[d.w] || 0;
    if (fl <= 0.01) return;
    const [yA, yB] = districtBand(D, d.w), kc = col();
    if (yB < mapScroll - 100 || yA > mapScroll + vh + 100) return;
    const g = c.createLinearGradient(0, yA - 50, 0, yB + 50);
    g.addColorStop(0, rgba(kc, 0)); g.addColorStop(0.2, rgba(kc, 0.22 * fl)); g.addColorStop(0.8, rgba(kc, 0.22 * fl)); g.addColorStop(1, rgba(kc, 0));
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = g; c.fillRect(0, yA - 50, W, yB - yA + 100);
    c.restore();
  });
  // beacons, landmarks and fountains
  for (const b of L.beacons) {
    if (!vis(b.y) || Math.sin(now * 2.4 + b.ph) < 0.45) continue;
    c.globalAlpha = districtOpen(b.w) ? 1 - (mapDim[b.w] || 0) * 0.8 : 0.4;
    c.beginPath(); c.arc(b.x, b.y, 2.6, 0, TAU);
    c.fillStyle = '#ffffff'; c.shadowColor = k; c.shadowBlur = 10 * view.blur; c.fill(); c.shadowBlur = 0;
  }
  for (const o of L.live) {
    if (!vis(o.y - 80)) continue;
    const a = districtOpen(o.w) ? 1 - (mapDim[o.w] || 0) * 0.85 : 0.25;
    c.globalAlpha = a;
    if (o.kind === 'fountain') { fountainLive(c, o.x, o.y, now, a); if (o === L.live.find((q) => q.kind === 'fountain')) { c.globalAlpha = a; drawDuck(c, o.x + 15, o.y + 5, now, k); } }
    else landmarkLive(c, o.w, o.x, o.y, o.w === 8 ? GOLD : k, now);
  }
  c.globalAlpha = 1;
  // route along the main street
  const N = D.nodes;
  c.lineCap = 'round'; c.lineJoin = 'round';
  // the lit line starts at the building where the street comes in, not at the first tile of the route
  const leadA = isoXY(LEAD_LIT, LEAD.j);
  c.beginPath(); c.moveTo(leadA.x, leadA.y);
  for (let t = 0; t <= N[0].t; t++) c.lineTo(D.path[t].x, D.path[t].y);
  neonStroke(c, k, k, 3, 0, 0, W, 0, 0.8);
  for (let i = 0; i < N.length - 1; i++) {
    const dimR = mapDim[N[i + 1].w] || 0, focusR = N[i + 1].w === mapFocus;
    c.globalAlpha = 1 - dimR * 0.9;
    pathPoly(c, D, N[i].t, N[i + 1].t);
    if (i < prog) neonStroke(c, k, k, focusR ? 4.5 : 3.5, 0, 0, W, 0, focusR ? 1.3 : 0.9);
    else { c.save(); c.setLineDash([7, 9]); c.strokeStyle = rgba(k, 0.6); c.lineWidth = 2.5; c.stroke(); c.restore(); }
    if (i < prog) {
      c.save(); c.setLineDash([18, 260]); c.lineDashOffset = -((now * 140) % 278);
      pathPoly(c, D, N[i].t, N[i + 1].t); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.shadowColor = k; c.shadowBlur = 14 * view.blur; c.stroke();
      c.restore();
    }
  }
  // side streets to the bonus stages
  for (const B of D.bonus) {
    if (!vis(B.y) && !vis(B.spur[0].y)) continue;
    const open = bonusOpen(B.b), focusR = B.b.w === mapFocus;
    c.globalAlpha = 1 - (mapDim[B.b.w] || 0) * 0.9;
    pathPoly(c, D, 0, B.spur.length - 1, B.spur);
    if (open) {
      neonStroke(c, k, k, focusR ? 4 : 3, 0, 0, W, 0, focusR ? 1.2 : 0.8);
      c.save(); c.setLineDash([14, 120]); c.lineDashOffset = -((now * 90) % 134);
      pathPoly(c, D, 0, B.spur.length - 1, B.spur); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.shadowColor = k; c.shadowBlur = 12 * view.blur; c.stroke();
      c.restore();
    } else { c.save(); c.setLineDash([7, 9]); c.strokeStyle = rgba(k, 0.55); c.lineWidth = 2.2; c.stroke(); c.restore(); }
  }
  if (D.endless && (vis(D.endless.y) || vis(D.endless.spur[0].y))) {
    const E = D.endless;
    c.globalAlpha = 1 - (mapDim[1] || 0) * 0.9;
    pathPoly(c, D, 0, E.spur.length - 1, E.spur);
    if (endlessOpen()) {
      neonStroke(c, k, k, 3, 0, 0, W, 0, 0.8);
      c.save(); c.setLineDash([14, 120]); c.lineDashOffset = -((now * 90) % 134);
      pathPoly(c, D, 0, E.spur.length - 1, E.spur); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.shadowColor = k; c.shadowBlur = 12 * view.blur; c.stroke();
      c.restore();
    } else { c.save(); c.setLineDash([7, 9]); c.strokeStyle = rgba(k, 0.55); c.lineWidth = 2.2; c.stroke(); c.restore(); }
  }
  c.globalAlpha = 1;
  // the rest of the road, still locked
  c.save(); c.setLineDash([4, 12]); pathPoly(c, D, N[N.length - 1].t, D.total - 1);
  c.strokeStyle = rgba(k, 0.3); c.lineWidth = 2; c.stroke(); c.restore();
  // fences at the gates
  for (const d of D.dist) if (d.gate && vis(d.gate.y)) drawFence(c, D, d, now, k);
  // the eye on top of the tower
  const end = D.path[D.total - 1], ey = end.y + TH * 2 - 230 - 62;
  if (vis(ey)) {
    const o = 0.5 + 0.5 * Math.sin(now * 0.8);
    c.beginPath(); c.moveTo(end.x - 16, ey); c.quadraticCurveTo(end.x, ey - 12 * o, end.x + 16, ey); c.quadraticCurveTo(end.x, ey + 12 * o, end.x - 16, ey);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(end.x, ey, 4 * o + 1, 0, TAU); c.fillStyle = '#ffffff'; c.shadowColor = k; c.shadowBlur = 16 * view.blur; c.fill(); c.shadowBlur = 0;
  }
  c.restore();
  // soft fade at the edges of the scroll view
  for (const [y0, y1] of [[top, top + 40], [top + vh, top + vh - 40]]) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, Math.min(y0, y1), W, 40);
  }
  // scrollbar
  const total = D.height, bh = Math.max(40, vh * (vh / total)), by = top + (vh - bh) * (mapScroll / Math.max(1, total - vh));
  c.fillStyle = rgba(k, 0.4); c.fillRect(W - 8, by, 3, bh);
  neonTitle(c, night() ? 'PESADELO' : 'CIDADE', W / 2, safeTop + 84, night() ? 42 : 52, k, k, 14);
  if (!night()) glowText(c, '★ ' + starsTotal() + ' / ' + STAR_MAX, 30, H - 86, 15, '#ffffff', k, 'left', 700, 3);   // the stars, left of VOLTAR
  renderMapStrip(c, now, k, top + vh);
}

function drawNode(c, b, now) {
  const k = col(), i = b.node;
  const p = nodePos(i);
  const P = night() ? nprog : prog, done = i < P, open = unlocked(i), next = i === P && open;
  const r = p.boss ? 36 : 28;
  const w = isoData().nodes[i].w;
  c.globalAlpha = (open ? 1 : 0.5) * (1 - (mapDim[w] || 0) * 0.6);
  const shape = () => {
    c.beginPath();
    if (p.boss) for (let q = 0; q < 6; q++) { const a = (q * TAU) / 6 + Math.PI / 6; c[q ? 'lineTo' : 'moveTo'](p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); }
    else c.arc(p.x, p.y, r, 0, TAU);
    c.closePath();
  };
  shape(); c.fillStyle = '#000'; c.fill();
  shape();
  c.fillStyle = rgba(k, done ? 0.3 : pressed === b ? 0.35 : 0.08); c.fill();
  if (open) { shape(); neonStroke(c, k, k, next ? 3.5 : 2.5, p.x - r, p.y, p.x + r, p.y, next ? 1 + 0.4 * Math.sin(now * 5) : 0.6); }
  else { c.save(); c.setLineDash([5, 6]); shape(); c.strokeStyle = rgba(k, 0.8); c.lineWidth = 2; c.stroke(); c.restore(); }
  if (next) { c.beginPath(); c.arc(p.x, p.y, r + 10 + 4 * Math.sin(now * 5), 0, TAU); c.strokeStyle = rgba(k, 0.45); c.lineWidth = 1.5; c.stroke(); }
  if (p.boss) {   // the eye, with the boss name over the hexagon
    c.beginPath(); c.moveTo(p.x - 16, p.y); c.quadraticCurveTo(p.x, p.y - 13, p.x + 16, p.y); c.quadraticCurveTo(p.x, p.y + 13, p.x - 16, p.y);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(p.x, p.y, 4, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    const name = WORLDS[w].boss.name;
    c.font = `700 11px "Orbitron", sans-serif`;
    const tw = c.measureText(name).width + 22;
    c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(p.x - tw / 2, p.y - r - 30, tw, 18);
    glowText(c, name, p.x, p.y - r - 20, 11, open ? '#ffffff' : rgba('#ffffff', 0.7), k, 'center', 700, 2);
  } else {
    glowText(c, stageLabel(i), p.x, p.y + 1, 14, '#ffffff', k, 'center', 700, 1);
  }
  if (done) {
    c.beginPath(); c.moveTo(p.x + r * 0.55, p.y - r * 0.85); c.lineTo(p.x + r * 0.75, p.y - r * 0.62); c.lineTo(p.x + r * 1.1, p.y - r * 1.05);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
  }
  if (!open) { c.strokeStyle = rgba(k, 0.9); c.lineWidth = 2; c.strokeRect(p.x - 7, p.y + r * 0.35, 14, 10); }
  const best = (night() ? nbest : sbest)[i];
  if (best) {   // the stage's best score, under it
    c.font = `700 12px "Orbitron", sans-serif`;
    const t = String(best), tw = c.measureText(t).width + 14;
    c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(p.x - tw / 2, p.y + r + 6, tw, 18);
    glowText(c, t, p.x, p.y + r + 16, 12, rgba('#ffffff', 0.85), k, 'center', 700, 1);
  }
  if (!night() && done) {   // its stars, under the score
    const sy = p.y + r + (best ? 36 : 14);
    c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(p.x - 30, sy - 9, 60, 18);
    drawStars(c, p.x, sy, stars[i] || 0, 8, k);
  }
  c.globalAlpha = 1;
}

// INFINITO and the hidden NEON FIGHTERS on the map: a round badge with the
// mode's icon and its name under it
function drawModeNode(c, b, now) {
  const k = col(), inf = b.modeNode === 'inf', open = !inf || endlessOpen();
  const x = b.x + b.w / 2, y = b.y + b.h / 2, r = 34;
  c.globalAlpha = open ? 1 : 0.5;
  if (!inf) {   // the pad: a ring that pulses, like something landed there
    const o = (now * 0.6) % 1;
    c.beginPath(); c.ellipse(x, y + 4, r + 14 + o * 26, (r + 14 + o * 26) * 0.5, 0, 0, TAU);
    c.strokeStyle = rgba(k, 0.5 * (1 - o)); c.lineWidth = 2; c.stroke();
  }
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#000'; c.fill();
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = rgba(k, pressed === b ? 0.35 : 0.1); c.fill();
  if (open) { c.beginPath(); c.arc(x, y, r, 0, TAU); neonStroke(c, k, k, 2.8, x - r, y, x + r, y, 0.9 + 0.4 * Math.sin(now * 4)); }
  else { c.save(); c.setLineDash([5, 6]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = rgba(k, 0.8); c.lineWidth = 2; c.stroke(); c.restore(); }
  c.save(); c.translate(x, y + (inf ? 0 : Math.sin(now * 2) * 3)); c.scale(0.8, 0.8); drawMenuIcon(c, inf ? 'inf' : 'ship', 0, 0, k); c.restore();
  if (!open) { c.strokeStyle = rgba(k, 0.9); c.lineWidth = 2; c.strokeRect(x - 7, y + r * 0.45, 14, 10); }
  c.font = `700 11px "Orbitron", sans-serif`;
  const t = inf ? 'MODO  ·  INFINITO' : 'NEON FIGHTERS', tw = c.measureText(t).width + 24;
  c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(x - tw / 2, y + r + 6, tw, 18);
  glowText(c, t, x, y + r + 16, 11, open ? '#ffffff' : rgba('#ffffff', 0.6), k, 'center', 700, 2);
  c.globalAlpha = 1;
}

// a bonus stage on the map: a gold star with a coin
function drawBonusNode(c, b, now) {
  const k = col(), B = isoData().bonus[b.bonusNode], def = B.b;
  const x = B.x, y = B.y + mapViewTop() - mapScroll;
  const open = bonusOpen(def), done = !!bonusWon[def.w];
  c.globalAlpha = (open ? 1 : 0.5) * (1 - (mapDim[def.w] || 0) * 0.6);
  const star = (R0, R1) => {
    c.beginPath();
    for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + (q * Math.PI) / 5, r = q % 2 ? R1 : R0; c[q ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + 3 + Math.sin(a) * r); }
    c.closePath();
  };
  star(36, 18); c.fillStyle = '#000'; c.fill();
  star(36, 18); c.fillStyle = rgba(k, done ? 0.3 : pressed === b ? 0.35 : 0.1); c.fill();
  if (open) { star(36, 18); neonStroke(c, k, k, 2.6, x - 36, y, x + 36, y, done ? 0.6 : 0.9 + 0.4 * Math.sin(now * 4)); }
  else { c.save(); c.setLineDash([5, 6]); star(36, 18); c.strokeStyle = rgba(k, 0.8); c.lineWidth = 2; c.stroke(); c.restore(); }
  c.beginPath(); c.arc(x, y + 3, 8, 0, TAU); c.moveTo(x + 4, y + 3); c.arc(x, y + 3, 4, 0, TAU);   // a coin
  c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke();
  if (done) {
    c.beginPath(); c.moveTo(x + 18, y - 26); c.lineTo(x + 24, y - 20); c.lineTo(x + 36, y - 34);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
  }
  c.font = `700 11px "Orbitron", sans-serif`;
  const t = 'BÔNUS  ·  ' + def.name, tw = c.measureText(t).width + 24;
  c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(x - tw / 2, y + 40, tw, 18);
  glowText(c, t, x, y + 50, 11, open ? '#ffffff' : rgba('#ffffff', 0.6), k, 'center', 700, 2);
  c.globalAlpha = 1;
}

function cardBox() {
  ctx.font = `500 25px ${BODY_FONT}`;
  const lines = wrap(ctx, card ? card.text : '', 520);
  const demo = card && hasDemo(card.demo) ? demoH() + 24 : 0, caps = card && card.caps && card.caps.length ? 64 : 0;
  const h = 190 + demo + lines.length * 36 + caps + 90;
  const f = focusPoint();
  const y = card && card.view !== undefined ? (H - h) / 2   // OPÇÕES › TUTORIAL: in the middle of the screen
    : f && f.y > H * 0.5 ? game.top + 70 : Math.min(H * 0.42, H - h - 40);
  return { x: W / 2 - 300, y, w: 600, h, lines, demo };
}

function focusPoint() {
  if (!card || !card.focus || !game.paddle) return null;
  const p = game.paddle;
  switch (card.focus) {
    case 'paddle': return { x: p.x, y: p.y + 15, r: p.hw + 34 };
    case 'ball': { const b = game.balls[0]; return b ? { x: b.x, y: b.y, r: 44 } : null; }
    case 'brick': { const b = game.bricks.find((q) => q.kind !== 'wall'); return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2, r: 56 } : null; }
    case 'drop': { const d = game.drops[game.drops.length - 1]; return d ? { x: d.x, y: d.y, r: 52 } : null; }
    case 'void': return { x: W / 2, y: game.bottom, r: 0, line: true };
    case 'boss': return game.boss ? { x: game.boss.cx, y: game.boss.cy, r: 80 } : null;
    case 'mech': {
      if (game.wells.length) return { x: game.wells[0].x, y: game.wells[0].y, r: 70 };
      const b = game.bricks.find((q) => game.rows[q.row] && game.rows[q.row].A > 0);
      return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2, r: 60 } : null;
    }
  }
  return null;
}

function renderCard(c, now) {
  const k = col();
  dim(c, 0.6);
  const f = focusPoint();
  if (f) {
    const pulse = 1 + 0.08 * Math.sin(now * 5);
    if (f.line) {
      c.beginPath(); c.moveTo(40, f.y); c.lineTo(W - 40, f.y);
      neonStroke(c, k, k, 4, 40, f.y, W - 40, f.y, 1.2);
    } else if (f.r) {
      c.beginPath(); c.arc(f.x, f.y, f.r * pulse, 0, TAU);
      neonStroke(c, k, k, 3, f.x - f.r, f.y, f.x + f.r, f.y, 1);
    }
  }
  const box = cardBox();
  roundRectPath(c, box.x, box.y, box.w, box.h, 26);
  c.fillStyle = 'rgba(0,0,0,0.88)';
  c.fill();
  neonStroke(c, k, k, 2.6, box.x, box.y, box.x + box.w, box.y + box.h, 0.9);
  glowText(c, card.kicker, W / 2, box.y + 44, 14, rgba(k, 0.9), k, 'center', 500, 6);
  neonTitle(c, card.title, W / 2, box.y + 100, 38, k, k, 6);
  if (box.demo) drawDemo(c, card.demo, box.x + 50, box.y + 136, box.w - 100, demoH(), now, k);
  c.save();
  c.font = `500 25px ${BODY_FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = 'rgba(255,255,255,0.92)';
  box.lines.forEach((ln, i) => c.fillText(ln, W / 2, box.y + 162 + box.demo + i * 36));
  c.restore();
  if (card.caps && card.caps.length) {   // the capsules that arrive in this district
    const cy = box.y + 162 + box.demo + box.lines.length * 36 + 22, n = card.caps.length, gap = 230;
    glowText(c, 'CÁPSULAS NOVAS', W / 2, cy - 14, 11, rgba(k, 0.85), k, 'center', 600, 4);
    card.caps.forEach((q, i) => {
      const x = W / 2 + (i - (n - 1) / 2) * gap;
      c.font = `700 13px "Orbitron", sans-serif`;
      const gw = 52 + 12 + c.measureText(POWERS[q].label).width + POWERS[q].label.length, x0 = x - gw / 2;
      drawSprite(c, dropSprite(q, k), x0, cy + 14 - 13);
      glowText(c, POWERS[q].label, x0 + 64, cy + 14, 13, '#ffffff', k, 'left', 700, 1);
    });
  }
}

function renderDev(c) {
  const k = col();
  const t = devToggleRect();
  roundRectPath(c, t.x, t.y, t.w, t.h, 8);
  c.fillStyle = rgba(k, devOpen ? 0.35 : 0.08); c.fill();
  c.strokeStyle = rgba(k, 0.9); c.lineWidth = 1.5; c.stroke();
  glowText(c, opts.inf ? 'DEV ∞' : 'DEV', t.x + t.w / 2, t.y + t.h / 2 + 1, 12, '#ffffff', k, 'center', 700, 2);
  if (freeze) glowText(c, 'CONGELADO', t.x - 12, t.y + t.h / 2, 11, rgba(k, 0.9), k, 'right', 700, 2);
}

function dim(c, a) {
  c.fillStyle = `rgba(0,0,0,${a})`;
  c.fillRect(0, 0, W, H);
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.res, 0, 0, view.res, 0, 0);

  buttons = layout();
  const k = col();
  const now = performance.now() / 1000;
  devUI.show(scene === 'play' && opts.dev && devOpen);
  devUI.place();   // follows the canvas (rotation, resize, browser bars)

  if (scene === 'menu') {
    renderDemo(ctx);
    const ty = H * 0.17 + menuList().dy;
    neonTitle(ctx, 'NEON', W / 2, ty, 130, k, k, 18);
    neonTitle(ctx, 'BREAKER', W / 2, ty + 110, 58, mix(k, '#ffffff', 0.4), k, 18);
    drawLogoDuck(ctx, now, k);
    if (bestT > 0) { const M = menuList(); glowText(ctx, 'RECORDE NO INFINITO  ' + fmtTime(bestT), W / 2, M.y[0] - M.hb / 2 - 26, 18, rgba(k, 0.85), k, 'center', 500, 5); }
    if (menuMsg && now - menuMsg.t < 2) {
      ctx.globalAlpha = Math.min(1, (2 - (now - menuMsg.t)) * 2);
      glowText(ctx, menuMsg.text, W / 2, menuList().y[3] + menuList().h / 2 + 38, 14, '#ffffff', k, 'center', 700, 3);
      ctx.globalAlpha = 1;
    }
    drawPlatform(ctx, plat, W / 2, H - 150, BASE_HW, now, k);
    const vt = performance.now() - verTaps.t < 1500 ? verTaps.n : 0;
    glowText(ctx, 'v' + VERSION, W - 24, H - 22, 12 + vt, rgba(k, 0.6 + vt * 0.08), k, 'right', 500, 2);
  } else if (scene === 'map') {
    if (mapTab === 0) renderMap(ctx, now); else renderModeTab(ctx, now);
    if (menuMsg && now - menuMsg.t < 2) {
      ctx.globalAlpha = Math.min(1, (2 - (now - menuMsg.t)) * 2);
      glowText(ctx, menuMsg.text, W / 2, H - 172, 14, '#ffffff', k, 'center', 700, 3);
      ctx.globalAlpha = 1;
    }
  } else if (scene === 'crash') {
    renderCrash(ctx, now);
  } else if (scene === 'vsmenu') {
    neonTitle(ctx, '1 × 1', W / 2, H * 0.24 + cdy, 96, k, k, 14);
    glowText(ctx, 'ESCOLHA O MODO', W / 2, H * 0.24 + cdy + 70, 18, rgba(k, 0.85), k, 'center', 600, 6);
    const b2 = buttons.find((b) => b.label === '2 JOGADORES');
    if (b2) glowText(ctx, 'NO MESMO CELULAR', W / 2, b2.y + b2.h + 20, 12, rgba('#ffffff', 0.6), k, 'center', 600, 2);
  } else if (scene === 'vslevel') {
    neonTitle(ctx, '1 × 1', W / 2, H * 0.24 + cdy, 96, k, k, 14);
    glowText(ctx, 'ESCOLHA O NÍVEL DA IA', W / 2, H * 0.24 + cdy + 70, 18, rgba(k, 0.85), k, 'center', 600, 6);
    AI_LEVELS.forEach((L, i) => {   // the record under each level
      const b = buttons.find((q) => q.label === L.name), rec = store.get(i === 1 ? 'vsRec' : 'vsRec' + i, { w: 0, l: 0 });
      if (b && (rec.w || rec.l)) glowText(ctx, rec.w + ' × ' + rec.l, W / 2, b.y + b.h + 20, 12, rgba('#ffffff', 0.6), k, 'center', 600, 2);
    });
  } else if (scene === 'versus' || scene === 'vpause') {
    if (versus) versus.render(ctx, now, scene === 'vpause');
    if (scene === 'vpause') { dim(ctx, 0.7); neonTitle(ctx, 'PAUSA', W / 2, H * 0.32 + cdy, 72, k, k, 12); }
  } else if (scene === 'fighters' || scene === 'fpause') {
    if (fighters) fighters.render(ctx, now, scene === 'fpause');
    if (scene === 'fpause') { dim(ctx, 0.7); neonTitle(ctx, 'PAUSA', W / 2, H * 0.32 + cdy, 72, k, k, 12); }
  } else if (scene === 'story') {
    renderStory(ctx, now);
  } else if (scene === 'ad') {
    renderAd(ctx, now);
  } else if (scene === 'plat') {
    renderPlatScreen(ctx, now);
  } else if (scene === 'notif') {
    neonTitle(ctx, 'NOVIDADES', W / 2, safeTop + 105, 46, k, k, 12);
    if (!notes().length) glowText(ctx, 'NADA NOVO POR ENQUANTO', W / 2, safeTop + 260, 17, rgba('#ffffff', 0.7), k, 'center', 500, 3);
  } else if (scene === 'perktut') {
    renderPerkTut(ctx, now);
  } else if (scene === 'colors') {
    neonTitle(ctx, 'COR', W / 2, safeTop + 120 + cdy, 64, k, k, 18);
  } else if (scene === 'credits') {
    renderCredits(ctx);
  } else if (scene === 'tutview') {
    if (card) renderCard(ctx, now);
  } else if (scene === 'scores') {
    renderScores(ctx, now);
  } else if (scene === 'calendar') {
    renderCalendar(ctx, now);
  } else if (scene === 'devgate') {
    renderDevGate(ctx, now);
  } else if (scene === 'options') {
    neonTitle(ctx, 'OPÇÕES', W / 2, safeTop + 105 + cdy, 46, k, k, 12);
    if (optMsg && now - optMsg.t < 2.2) {
      ctx.globalAlpha = Math.min(1, (2.2 - (now - optMsg.t)) * 2);
      glowText(ctx, optMsg.text, W / 2, H - 165, 17, '#ffffff', k, 'center', 700, 4);
      ctx.globalAlpha = 1;
    }
  } else {
    game.render(ctx, scene === 'play');
    if (scene === 'play' && opts.dev) renderDev(ctx);
    if (scene === 'pause') {
      dim(ctx, 0.7);
      neonTitle(ctx, 'PAUSA', W / 2, H * 0.32 + cdy, 72, k, k, 12);
    } else if (scene === 'over') {
      dim(ctx, 0.7);
      neonTitle(ctx, 'FIM DE JOGO', W / 2, (H * 0.3 + cdy), 60, k, k, 12);
      if (game.endless) {
        glowText(ctx, fmtTime(lastScore), W / 2, (H * 0.42 + cdy), 52, '#ffffff', k, 'center', 700, 3);
        glowText(ctx, countUp(game.score, now) + ' PONTOS', W / 2, (H * 0.42 + cdy) + 50, 20, '#ffffff', k, 'center', 600, 3);
        glowText(ctx, newBest ? 'NOVO RECORDE!' : 'RECORDE  ' + fmtTime(bestT), W / 2, (H * 0.42 + cdy) + 92, 18, rgba(k, 0.9), k, 'center', 500, 5);
      } else {
        glowText(ctx, String(countUp(lastScore, now)), W / 2, (H * 0.42 + cdy), 52, '#ffffff', k, 'center', 700, 3);
        if (sbest[game.index]) glowText(ctx, 'RECORDE DA FASE  ' + sbest[game.index], W / 2, (H * 0.42 + cdy) + 56, 18, rgba(k, 0.9), k, 'center', 500, 5);
      }
    } else if (scene === 'world') {
      dim(ctx, 0.7);
      glowText(ctx, `CAPÍTULO ${game.stage.w + 1}  ·  ${game.world.name}`, W / 2, (H * 0.28 + cdy), 22, rgba(k, 0.9), k, 'center', 700, 8);
      neonTitle(ctx, 'CONCLUÍDO', W / 2, (H * 0.34 + cdy), 62, k, k, 10);
      if (game.starsWon) drawStars(ctx, W / 2, H * 0.34 + cdy + 44, game.starsWon.n, 14, k);
      glowText(ctx, String(countUp(lastScore, now)), W / 2, (H * 0.45 + cdy), 52, '#ffffff', k, 'center', 700, 3);
      if (newShape) glowText(ctx, 'NOVO FORMATO DE PLATAFORMA: ' + newShape, W / 2, (H * 0.575 + cdy), 15, '#ffffff', k, 'center', 700, 3);
      if (reward) renderCoinsWon(ctx, (H * 0.49 + cdy), k);
      renderChipsWon(ctx, reward ? (H * 0.49 + cdy) + 38 : (H * 0.49 + cdy), k);
    } else if (scene === 'reward') {
      dim(ctx, 0.72);
      neonTitle(ctx, game.bonus ? 'FIM DO BÔNUS' : game.boss ? 'DERROTADO' : 'LIMPO', W / 2, (H * 0.32 + cdy), game.bonus || game.boss ? 54 : 66, k, k, 10);
      if (game.starsWon) drawStars(ctx, W / 2, H * 0.32 + cdy + 52, game.starsWon.n, 16, k);
      if (starItem) glowText(ctx, 'LIBERADO: ' + starItem, W / 2, H * 0.32 + cdy + 84, 14, '#ffffff', k, 'center', 700, 3);
      if (reward) renderCoinsWon(ctx, (H * 0.43 + cdy), k);
      renderChipsWon(ctx, (H * 0.43 + cdy) + 38, k);
      if (reward && !reward.done) glowText(ctx, 'ASSISTA A UM ANÚNCIO PARA DOBRAR AS MOEDAS', W / 2, (H * 0.49 + cdy) + 18, 15, rgba(k, 0.9), k, 'center', 500, 4);
    } else if (scene === 'guide') {
      renderGuide(ctx, now);
    } else if (scene === 'card' && card) {
      renderCard(ctx, now);
    }
  }

  for (const b of buttons) {
    if (b.back && scene === 'credits') credFade(ctx);
    if (b.clip) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, b.clip); ctx.clip(); }
    drawOne(b);
    if (b.clip) ctx.restore();
  }
  function drawOne(b) {
    if (b.node !== undefined) drawNode(ctx, b, now);
    else if (b.bonusNode !== undefined) drawBonusNode(ctx, b, now);
    else if (b.modeNode) drawModeNode(ctx, b, now);
    else if (b.duck) return;   // drawn with the map (or the menu logo)
    else if (b.theme !== undefined) drawColorTile(ctx, b);
    else if (b.bell) drawBell(ctx, b);
    else if (b.arch) drawArchive(ctx, b);
    else if (b.icon) drawIconButton(ctx, b);
    else if (b.note) drawNote(ctx, b);
    else drawButton(ctx, b);
    if (b.bang) drawBang(ctx, b.x + b.w - 6, b.y + 6, b.h < 56 ? 9 : 12);
  }

  if (opts.fps) glowText(ctx, fps + ' FPS', 20, H - 20, 14, '#ffffff', k, 'left', 500, 2);
}

// ---------- loop ----------
let fps = 0, fpsN = 0, fpsT = performance.now();
const STEP = 1 / 120;
let acc = 0;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  acc += dt;
  fpsN++;
  if (now - fpsT >= 1000) { fps = fpsN; fpsN = 0; fpsT = now; checkAutoRes(); }
  while (acc >= STEP) {
    if (scene === 'play' && !freeze) game.update(STEP);
    else if (scene === 'fighters' && fighters) fighters.update(STEP);
    else if (scene === 'versus' && versus) versus.update(STEP);
    else {
      // the screen shake still fades while the game is stopped (game over, pause...)
      if (game.shake > 0) game.shake = Math.max(0, game.shake - STEP * 3);
      if (scene === 'menu') updateDemo(STEP);
    }
    acc -= STEP;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// CRIADOR DE FASES: editor.html opens the game with #editor to play the stage it saved
if (location.hash === '#editor') {
  try { const c = JSON.parse(localStorage.getItem('nb_editor') || 'null'); if (c && c.rows) startGame(0, null, false, { custom: c }); } catch (e) { /* a broken save: the menu */ }
  history.replaceState(null, '', location.pathname);
}
