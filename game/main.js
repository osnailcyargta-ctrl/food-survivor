// FOOD SURVIVOR - main game orchestrator: state machine, run lifecycle, economy, combat helpers
import { Engine } from './engine.js';
import { UI } from './screens.js';
import { AudioManager } from './audio.js';
import { ParticleSystem, RingPool, DecalPool, FloaterPool } from './particles.js';
import { Player, Enemy, Projectile, Pickup, Companion, dist2D } from './entities.js';
import { WeaponInst, updateEffects } from './weapons.js';
import { Director, makeWaveOffers, bossWaveFor } from './waves.js';
import {
  WEAPONS, PRIMARIES, SECONDARIES, STAT_UPGRADES, WEAPON_UNIQUES, GENERAL_UNIQUES,
  CHARACTERS, CHAPTERS, ENEMIES, BOSSES, SHOP_ITEMS, GACHA_POOL, GACHA_COST, GACHA_DUPE_REFUND,
  WEAPON_EVOLUTIONS, WEAPON_UP_COSTS, EVOLVE_COST, WAVE_MODIFIERS,
  RECIPES, RECIPES_NEEDED, RECIPES_PER_BOSS, RECIPE_MIN_CHAPTER,
  DAILY_MISSIONS, DAILY_BONUS_ALL, DAILY_STREAK_STEP, DAILY_STREAK_BONUS,
  store, xpNeeded, pickWeighted, shuffle, chapterUnlocked, getDaily,
} from './data.js';
import { drawPlayer, drawWeaponHeld, drawEnemy, drawProjectile, drawPickup, drawCompanion, drawShield, drawTornado, drawPeel, drawFrostWave } from './sprites.js';
import { tempFX, FlashFX, SmokeFX, CrackFX, BossPortalFX } from './weapons.js';

const BOSS_VISUAL = {
  meatballKing: 'meatball', pineappleKing: 'pineapple', broccoliGeneral: 'broccoli',
  pineappleEmperor: 'pineapple', bananaKing: 'golden',
};

export class Game {
  constructor(container) {
    container.innerHTML = '';
    this.engine = new Engine(container);
    const uiRoot = document.createElement('div');
    uiRoot.id = 'ui-root';
    container.appendChild(uiRoot);

    this.audio = new AudioManager();
    this.ui = new UI(this, uiRoot);
    this.floaters = new FloaterPool(this.ui.floatersEl);
    this.ps = new ParticleSystem(this.engine.scene);
    this.rings = new RingPool(this.engine.scene);
    this.decals = new DecalPool(this.engine.scene);

    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.companions = [];
    this.effects = [];
    this.icePatches = [];
    this.firePatches = [];

    this.state = 'lobby';
    this.time = 0;
    this.timeScale = 1;
    this.deathT = 0;
    this.activeSlot = 0;
    this.player = null;
    this.run = null;
    this.director = new Director(this);
    this.uniques = new Set();
    this.buffs = { adrenaline: 0, berserk: false };
    this.shieldActive = false; this.shieldHits = 0; this.shieldT = 0;
    this.shieldMesh = null;
    this.lobby = { charId: 'chefEgg', weaponId: 'fries', chapterId: 1 };
    this.keys = {};
    // touch controls (mobile): joystick vector; visibility + auto-aim driven by the SETTINGS toggle
    this.touchInput = { x: 0, z: 0 };
    this.touchMode = !!store.load().touchUI;
    this.shopState = null;
    this.mouse = { sx: 0, sy: 0, down0: false, down2: false, seen: false };
    this.mouseWorld = { x: 3, z: 0 };
    // modal queue: level-up always wins; wave-end shop waits its turn
    this.pendingPopups = [];
    this.pendingLevelUps = 0;
    // boss cutscene + new unique-skill systems
    this.cutscene = null;
    this.tornadoes = [];
    this.peels = [];
    this.frostWaves = [];
    // wave modifier events + weapon upgrade/evolve meta
    this.blackout = false;
    this.waveModifier = null;

    this.bindInput();
    this.audio.init().then(() => { this.audio.music('music_lobby'); });
    this._onPointer = () => this.audio.init().then(() => { if (this.state === 'lobby') this.audio.music('music_lobby'); });
    window.addEventListener('pointerdown', this._onPointer);
    this.engine.buildArena(1, '#9be24b');

    this._raf = null;
    this._last = performance.now();
    const loop = () => {
      this._raf = requestAnimationFrame(loop);
      const now = performance.now();
      let dt = Math.min(0.05, (now - this._last) / 1000);
      this._last = now;
      try { this.update(dt); } catch (e) { console.error(e); }
      try { this.engine.render((ctx) => this.drawWorld(ctx)); } catch (e) { console.error(e); }
    };
    loop();
    this.ui.renderLobby();
    // keep HUD counters fresh on every screen (shop/waveSelect/levelup don't run the play loop)
    this._hudTick = setInterval(() => { try { this.ui.updateHUD(); } catch (e) {} }, 300);
    if (typeof window !== 'undefined') window.__FS = this; // debug/testing handle
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    clearInterval(this._hudTick);
    this.audio.stopMusic();
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerdown', this._onDown);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('mousedown', this._onDown);
    window.removeEventListener('mouseup', this._onUp);
    window.removeEventListener('blur', this._onBlur);
    window.removeEventListener('contextmenu', this._onCtx);
    window.removeEventListener('pointerdown', this._onPointer);
    if (this.run) for (const w of this.run.weapons) if (w && w.flameLoop) this.audio.stopLoop(w.flameLoop);
  }

  // ---------------- INPUT ----------------
  bindInput() {
    this._onKeyDown = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'Space') { e.preventDefault(); if (this.state === 'playing' && this.player) this.player.startDash(); }
      if (e.code === 'Digit1') this.setActiveSlot(0);
      if (e.code === 'Digit2') this.setActiveSlot(1);
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (this.state === 'playing' || this.state === 'pause') this.togglePause();
      }
    };
    this._onKeyUp = (e) => { this.keys[e.code] = false; };
    this._onWheel = (e) => {
      if (this.state !== 'playing') return;
      const other = this.activeSlot === 0 ? 1 : 0;
      if (this.run && this.run.weapons[other]) this.setActiveSlot(other);
    };
    this._onMove = (e) => {
      this.mouse.sx = e.clientX; this.mouse.sy = e.clientY; this.mouse.seen = true;
    };
    this._onDown = (e) => {
      if (this.state !== 'playing') return;
      if (e.target && e.target !== this.engine.canvas) return; // clicks on UI don't attack
      if (e.button === 0) this.mouse.down0 = true;
      if (e.button === 2) this.mouse.down2 = true;
    };
    this._onUp = (e) => {
      if (e.button === 0) this.mouse.down0 = false;
      if (e.button === 2) this.mouse.down2 = false;
    };
    this._onCtx = (e) => { if (this.state === 'playing') e.preventDefault(); };
    this._onBlur = () => { this.mouse.down0 = false; this.mouse.down2 = false; this.keys = {}; };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('wheel', this._onWheel, { passive: true });
    window.addEventListener('pointermove', this._onMove);
    window.addEventListener('pointerdown', this._onDown);
    window.addEventListener('pointerup', this._onUp);
    // some browsers/environments only deliver mouse events for certain buttons
    window.addEventListener('mousedown', this._onDown);
    window.addEventListener('mouseup', this._onUp);
    window.addEventListener('blur', this._onBlur);
    window.addEventListener('contextmenu', this._onCtx);
  }

  getMoveInput() {
    let x = 0, z = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) z -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) z += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) x -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) x += 1;
    // mobile joystick vector merges with keyboard
    if (this.touchInput.x || this.touchInput.z) { x += this.touchInput.x; z += this.touchInput.z; }
    const len = Math.hypot(x, z);
    if (len > 1) { x /= len; z /= len; }
    return { x, z, lengthSq() { return this.x * this.x + this.z * this.z; } };
  }

  // closest living enemy to the player (mobile auto-aim)
  nearestEnemy(maxDist) {
    if (!this.player) return null;
    let best = null, bd = maxDist * maxDist;
    for (const e of this.enemies) {
      if (!e || e.hp <= 0) continue;
      const dx = e.pos.x - this.player.pos.x, dz = e.pos.z - this.player.pos.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bd) { bd = d2; best = e; }
    }
    return best;
  }

  // ---------------- RUN LIFECYCLE ----------------
  startRun() {
    const s = store.load();
    this.audio.init().then(() => this.audio.music('music_battle'));
    // clean previous run entities
    this.clearEntities();
    const charDef = CHARACTERS.find(c => c.id === this.lobby.charId) || CHARACTERS[0];
    const primDef = PRIMARIES.find(w => w.id === this.lobby.weaponId) || PRIMARIES[0];
    const chapterDef = CHAPTERS.find(c => c.id === this.lobby.chapterId);
    if (!chapterUnlocked(chapterDef)) { this.lobby.chapterId = 1; return this.startRun(); }

    this.player = new Player(this, charDef);
    this.run = {
      chapterDef,
      waveIndex: 0,
      level: 1, xp: 0, xpNeed: xpNeeded(1),
      money: 25,
      kills: 0,
      gemsEarned: 0,
      weapons: [new WeaponInst(this, primDef, 0), null],
      uniques: [],
      takenWuniques: [],       // weapon unique skill ids taken this run (max 2)
      waveOffers: null,
      firstWave: true,
      purchases: 0,            // stat upgrades bought in shops this run -> drives the price curve
      gemsBanked: false,       // gemsEarned already added to the meta save
      dailyBanked: false,      // daily mission progress already merged into the save
      recipesGained: [],       // recipe names gained from bosses this run (victory screen)
      stats: { kills: 0, waves: 0, elites: 0, bosses: 0, coins: 0, level: 1 },  // DAILY MENU trackers
    };
    this.run.weapons[0].attach();
    this.uniques = new Set();
    this.buffs = { adrenaline: 0, berserk: false };
    this.pendingPopups = [];
    this.pendingLevelUps = 0;
    this.tornadoes = []; this.peels = []; this.frostWaves = [];
    this.cutscene = null;
    this.activeSlot = 0;
    this.engine.buildArena(chapterDef.id, chapterDef.color);
    this.state = 'playing';
    this.ui.clearScreens();
    this.ui.showHUD(true);
    // first wave: gentle intro
    const first = chapterDef.endless ? { ...makeWaveOffers(this, chapterDef, 0)[0] } : { id: 'intro', name: 'FIRST COURSE', color: '#9BE24B', icon: 'burger', difficulty: 1, desc: 'Warm up the kitchen!', risk: 'Easy', duration: 28, coins: 12, xpBonus: 0, hpMul: 0.9, dmgMul: 0.9, pool: chapterDef.pool.slice(0, 3), rate: 1.0, rateMax: 12 };
    this.ui.showBanner('WAVE 1', first.name, first.color || '#FFD93D');
    this.audio.play('wave_start');
    this.director.startWave(first, 0);
  }

  clearEntities() {
    for (const c of this.companions) if (c.alive) c.destroy();
    this.player = null;
    this.enemies = []; this.projectiles = []; this.pickups = []; this.companions = []; this.effects = [];
    this.icePatches = []; this.firePatches = [];
    this.tornadoes = []; this.peels = []; this.frostWaves = [];
    this.blackout = false;
    this.waveModifier = null;
    this.shieldOff();
  }

  toLobby() {
    // quitting mid-run still banks every gem earned this run (bestiary discoveries, elites, endless milestones)
    if (this.run && !this.run.gemsBanked) {
      const earned = Math.round(this.run.gemsEarned);
      if (earned > 0) {
        const s = store.load();
        s.gems += earned;
        store.save();
        this._bankToast = earned;
      }
      this.run.gemsBanked = true;
    }
    this.bankDaily();
    this.clearEntities();
    this.run = null;
    this.state = 'lobby';
    this.ui.showHUD(false);
    this.ui.renderLobby();
    this.audio.music('music_lobby');
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'pause';
      this.ui.renderPause();
      this.audio.play('ui_open');
    } else if (this.state === 'pause') {
      this.state = 'playing';
      this.ui.clearScreens();
      this.audio.play('ui_click');
    }
  }

  setActiveSlot(i) {
    if (!this.run || !this.run.weapons[i]) { this.audio.play('ui_error', { vol: 0.4 }); return; }
    if (this.activeSlot !== i) { this.audio.play('ui_click', { vol: 0.6 }); }
    this.activeSlot = i;
  }

  // ---------------- ENEMY MANAGEMENT ----------------
  spawnEnemy(id, x, z, mods, elite = false, bossDef = null) {
    const def = ENEMIES[id] || ENEMIES.berry;
    const e = new Enemy(this, def, mods, elite, bossDef);
    e.pos.x = x; e.pos.z = z;
    e.mods = mods;
    this.enemies.push(e);
    this.rings.spawn(x, z, bossDef ? '#f43f5e' : (elite ? '#a56be8' : '#ff5e8a'), 1.4, 0.4);
    return e;
  }

  bossBaseType(bossDef) { return BOSS_VISUAL[bossDef.id] || 'berry'; }

  spawnEnemyBullet(x, z, vx, vz, dmg) {
    this.projectiles.push(new Projectile(this, {
      owner: 'enemy', type: 'ebullet', x, y: 0.7, z, vx, vz,
      dmg, life: 3, radius: 0.28,
    }));
  }

  nearestEnemy(pos, range) {
    let best = null, bd = range * range;
    for (const e of this.enemies) {
      if (!e.alive || e.spawnT > 0) continue;
      const dx = e.pos.x - pos.x, dz = e.pos.z - pos.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bd) { bd = d2; best = e; }
    }
    return best;
  }

  damageEnemy(e, amount, opts = {}) {
    if (!e.alive || e.spawnT > 0) return;
    if (e.solid === false) {
      if (!opts.silent) this.floaters.spawn(e.pos.x, 1.2, e.pos.z, 'IMMUNE', 'immune', this.engine);
      return;
    }
    const hitSpark = !opts.silent && !opts.dot;
    let dmg = amount;
    let crit = false;
    if (opts.canCrit !== false && Math.random() < this.player.crit) { crit = true; dmg *= 2; }
    if (e.frozenT > 0 && this.uniques.has('absoluteZero')) dmg *= 1.3;
    e.hp -= dmg;
    e.hitFlash();
    if (opts.kbDir && !e.isBoss) {
      const k = opts.kb || 3;
      const d = Math.hypot(opts.kbDir.x, opts.kbDir.z) || 1;
      e.kb.x += (opts.kbDir.x / d) * k;
      e.kb.z += (opts.kbDir.z / d) * k;
    }
    if (!opts.silent || crit) {
      // JUICED DAMAGE NUMBERS: element-colored tiers (burn/ice/butter), crits glow + pop
      const cls = crit ? 'dmg-crit' : (opts.elem ? 'dmg-' + opts.elem : (opts.dot ? 'dmg-dot' : 'dmg'));
      this.floaters.spawn(
        e.pos.x + (Math.random() - 0.5) * 0.4, 1.1 + Math.random() * 0.4, e.pos.z,
        Math.round(dmg).toString(),
        cls,
        this.engine
      );
    }
    this.audio.play('e_hit', { vol: crit ? 0.8 : 0.55, throttle: 70 });
    if (hitSpark) {
      this.ps.burst(e.pos.x, 0.75, e.pos.z, crit ? 6 : 3, { color: crit ? '#ffb020' : '#ffe9a3', speed: 3.2, life: 0.16, size: 0.22, gravity: 0 });
      if (crit) this.rings.spawn(e.pos.x, e.pos.z, '#ffb020', 0.9, 0.18);
    }
    if (crit) this.ps.burst(e.pos.x, 0.7, e.pos.z, 4, { color: '#ff9d3c', speed: 3, life: 0.3, size: 0.3 });
    if (this.uniques.has('vampiric')) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + dmg * 0.03);
    }
    if (e.hp <= 0) this.killEnemy(e);
  }

  killEnemy(e) {
    if (!e.alive) return;
    e.alive = false;
    if (this.run && this.run.stats) {
      if (e.elite) this.run.stats.elites++;
      if (e.isBoss) this.run.stats.bosses++;
    }
    const poof = e.poofKill || this.director && !this.director.active;
    this.ps.burst(e.pos.x, 0.6, e.pos.z, e.isBoss ? 40 : (e.elite ? 18 : 10), {
      color: poof ? '#a56be8' : '#ff7ba9', speed: e.isBoss ? 6 : 3.5, life: 0.5, size: 0.45,
    });
    this.rings.spawn(e.pos.x, e.pos.z, poof ? '#a56be8' : '#ff5e8a', e.radius * 2.4, 0.35);
    this.audio.play('e_die', { vol: 0.7, throttle: 60 });
    // FLASHPOINT: burning enemies detonate into a fire nova on death
    if (!poof && this.uniques.has('flashpoint') && e.burn && (this._flashDepth || 0) < 2) {
      this._flashDepth = (this._flashDepth || 0) + 1;
      this.explode(e.pos.x, e.pos.z, 2.1, 14, { color: '#ff9d3c', sfx: 'w_chili_boom', mini: true, shake: 0.15, flashpoint: true });
      this._flashDepth--;
    }
    if (poof) return;
    this.run.kills++;
    if (this.run.stats) this.run.stats.kills++;   // DAILY MENU tracker
    store.load().totalKills = (store.load().totalKills || 0) + 1;
    store.save();
    this.recordCookex(e);
    // drops
    const coins = Math.max(1, Math.round(e.coins));
    const nCoin = Math.min(4, Math.max(1, Math.round(coins / 4)));
    for (let i = 0; i < nCoin; i++) this.pickups.push(new Pickup(this, 'coin', e.pos.x, e.pos.z, coins / nCoin));
    const nXp = Math.min(3, Math.max(1, Math.round(e.xp / 2)));
    for (let i = 0; i < nXp; i++) this.pickups.push(new Pickup(this, 'xp', e.pos.x, e.pos.z, e.xp / nXp));
    if (e.elite) {
      this.pickups.push(new Pickup(this, 'gemDrop', e.pos.x, e.pos.z, 1));
      this.pickups.push(new Pickup(this, 'coin', e.pos.x, e.pos.z, e.coins));
    }
    if (Math.random() < 0.035) this.pickups.push(new Pickup(this, 'heart', e.pos.x, e.pos.z, 0));
    if (this.uniques.has('adrenaline') && (e.elite || e.isBoss)) {
      this.buffs.adrenaline = 4;
      this.floaters.spawn(this.player.pos.x, 1.8, this.player.pos.z, 'ADRENALINE!', 'special', this.engine);
      this.audio.play('ui_unique', { vol: 0.6 });
    }
    if (e.isBoss) {
      this.audio.play('gacha_new', { vol: 1 });
      this.engine.shake(0.8);
      // RECIPE DROPS: bosses from chapter 3+ (and every endless milestone boss) scatter 3 random recipes
      if (this.run) this.dropBossRecipes(e);
      // epic boss death: slow-mo chain-explosion cutscene, then victory
      this.cutscene = { type: 'death', t: 0, dur: 2.4, boss: e };
      this.ui.showBossCutscene(e.bossDef.name, 'death');
    }
  }

  // ---------------- WEAPON RECIPES (inventory crafting) ----------------
  dropBossRecipes(e) {
    const s = store.load();
    const ch = this.run.chapterDef;
    if (!ch.endless && ch.id < RECIPE_MIN_CHAPTER) return;
    // favor recipes for weapons you do NOT own yet (pizzaCutter/clubpop can ONLY be crafted)
    const unowned = Object.values(RECIPES).filter(r => !s.unlockedWeapons.includes(r.weapon));
    const pool = unowned.length ? unowned : Object.values(RECIPES);
    const gained = [];
    for (let i = 0; i < RECIPES_PER_BOSS; i++) {
      const r = pool[(Math.random() * pool.length) | 0];
      s.recipes[r.id] = (s.recipes[r.id] || 0) + 1;
      gained.push(r.id);
    }
    store.save();
    this.run.recipesGained = (this.run.recipesGained || []).concat(gained);
    const counts = {};
    for (const id of gained) counts[id] = (counts[id] || 0) + 1;
    let off = 0;
    for (const [id, n] of Object.entries(counts)) {
      const r = RECIPES[id];
      this.floaters.spawn(e.pos.x + (off % 2 ? 0.8 : -0.8), 2.3 + Math.floor(off / 2) * 0.5, e.pos.z, '+' + n + ' ' + r.name, 'special', this.engine);
      off++;
    }
    this.audio.play('p_gem', { vol: 0.9 });
  }

  craftWeapon(recipeId) {
    const s = store.load();
    const r = RECIPES[recipeId];
    if (!r) return { ok: false, why: 'missing' };
    if (s.unlockedWeapons.includes(r.weapon)) return { ok: false, why: 'owned' };
    if ((s.recipes[recipeId] || 0) < RECIPES_NEEDED) return { ok: false, why: 'need' };
    s.recipes[recipeId] -= RECIPES_NEEDED;
    if (s.recipes[recipeId] <= 0) delete s.recipes[recipeId];
    s.unlockedWeapons.push(r.weapon);
    store.save();
    const w = WEAPONS.find(x => x.id === r.weapon);
    this.audio.play('gacha_new', { vol: 1 });
    return { ok: true, weapon: w, recipe: r };
  }

  // ---------------- DAILY MENU ----------------
  // merge this run's tracked stats into today's missions (runs never double-bank)
  bankDaily() {
    if (!this.run || !this.run.stats || this.run.dailyBanked) return;
    this.run.dailyBanked = true;
    const d = getDaily();
    const st = this.run.stats;
    for (const mid of d.mids) {
      if (d.claimed.includes(mid)) continue;
      const m = DAILY_MISSIONS.find(x => x.id === mid);
      if (!m) continue;
      if (m.track === 'level') d.prog[mid] = Math.max(d.prog[mid] || 0, st.level);
      else d.prog[mid] = (d.prog[mid] || 0) + (st[m.track] || 0);
    }
    store.save();
  }

  claimDaily(id) {
    const d = getDaily();
    const m = DAILY_MISSIONS.find(x => x.id === id);
    if (!m || d.claimed.includes(id)) return null;
    if ((d.prog[id] || 0) < m.target) return null;
    const s = store.load();
    let gems = m.reward;
    d.claimed.push(id);
    let streakBonus = 0;
    let allDone = d.claimed.length >= d.mids.length;
    if (allDone && !d.allBonus) {
      d.allBonus = true;
      gems += DAILY_BONUS_ALL;
      d.streak++;
      if (d.streak % DAILY_STREAK_STEP === 0) streakBonus = DAILY_STREAK_BONUS;
    }
    s.gems += gems + streakBonus;
    store.save();
    return { gems, streakBonus, allDone };
  }

  explode(x, z, aoe, dmg, opts = {}) {
    const col = opts.color || '#ffd93d';
    // white core flash + double shockwave
    tempFX(this, FlashFX(x, z, aoe * 0.85));
    this.rings.spawn(x, z, '#ffffff', aoe * 0.55, 0.22);
    this.rings.spawn(x, z, col, aoe, 0.42);
    if (opts.big) this.rings.spawn(x, z, col, aoe * 1.45, 0.6);
    this.ps.burst(x, 0.5, z, opts.big ? 26 : 16, {
      color: Math.random() < 0.5 ? col : '#ff9d3c', speed: opts.big ? 6.5 : 4.5, life: 0.45, size: opts.big ? 0.55 : 0.42, up: 3, gravity: 2,
    });
    this.ps.burst(x, 0.4, z, opts.big ? 12 : 7, {
      color: '#ffe9a3', speed: opts.big ? 8 : 5.5, life: 0.2, size: 0.2, up: 1, gravity: 4,
    });
    // NEW: dark debris chunks + ground dust ring + secondary spark ring
    this.ps.burst(x, 0.3, z, opts.big ? 10 : 6, { color: '#585077', speed: opts.big ? 5 : 3.4, life: 0.55, size: 0.34, up: 4.5, gravity: 7 });
    this.ps.burst(x, 0.15, z, opts.big ? 14 : 9, { color: 'rgba(210,190,160,0.55)', speed: opts.big ? 7.5 : 5.2, life: 0.4, size: 0.5, up: 0.6, gravity: 1.2 });
    this.rings.spawn(x, z, 'rgba(255,255,255,0.7)', aoe * 0.8, 0.3);
    tempFX(this, SmokeFX(x, z, aoe * (opts.big ? 1.15 : 0.9)));
    if (opts.sfx) this.audio.play(opts.sfx, { vol: opts.big ? 1 : 0.8 });
    if (opts.shake || opts.big) this.engine.shake(opts.shake || 0.4);
    for (const e of this.enemies) {
      if (!e.alive || e.spawnT > 0) continue;
      const d = dist2D(e.pos, { x, z });
      if (d < aoe + e.radius) {
        const falloff = 1 - Math.max(0, (d - aoe * 0.4)) / aoe * 0.5;
        this.damageEnemy(e, dmg * Math.max(0.5, falloff), { canCrit: false, kbDir: { x: e.pos.x - x, z: e.pos.z - z }, kb: 6 });
        // FLASHPOINT novas + explosive arrows set things on fire
        if (opts.flashpoint || opts.burnHit) e.applyBurn(opts.burnDps || 5, 2.2);
      }
    }
    if (opts.after) opts.after();
    this.decals.spawn(x, z, opts.decal || '#2a2140', aoe * 0.7, 1.2, 0.25, true);
  }

  // ---------------- XP / LEVEL UP ----------------
  addXp(v) {
    const r = this.run;
    r.xp += v;
    while (r.xp >= r.xpNeed) {
      r.xp -= r.xpNeed;
      r.level++;
      r.xpNeed = xpNeeded(r.level);
      this.pendingLevelUps++;
    }
    if (r.stats) r.stats.level = Math.max(r.stats.level, r.level);   // DAILY MENU tracker
    this.maybeOpenLevelUp();
  }

  // level-up modal opens only when gameplay is actually idle (never steals another modal)
  maybeOpenLevelUp() {
    if (this.pendingLevelUps <= 0) return;
    if (this.state !== 'playing' && this.state !== 'waveEnd') return;
    this.pendingLevelUps--;
    this.openLevelUp();
  }

  // wave-end popups (shop) wait in a queue while a level-up is on screen
  queueOrOpen(kind) {
    if (this.state === 'levelup') { this.pendingPopups.push(kind); return; }
    if (kind === 'shop') this.openShop();
  }

  makeOffers() {
    const pool = [];
    for (const su of STAT_UPGRADES) {
      pool.push({
        kind: 'stat', item: su, weight: su.rarity === 'rare' ? 6 : 11,
        name: su.name, desc: su.desc + ' ' + su.fmt, icon: su.icon, color: '#FF5E8A',
        rarity: su.rarity, effectText: su.fmt + ' · STACKS',
        owned: this.player.upgrades[su.id] || 0,
      });
    }
    const ownedGeneral = this.run.uniques.filter(u => GENERAL_UNIQUES.some(g => g.id === u)).length;
    if (ownedGeneral < 2) {
      for (const gu of GENERAL_UNIQUES) {
        if (this.uniques.has(gu.id)) continue;
        pool.push({
          kind: 'unique', item: gu, weight: 1.4,
          name: gu.name, desc: gu.desc, icon: gu.icon, color: '#A56BE8', rarity: gu.rarity,
          effectText: 'UNIQUE · ONE PER RUN',
        });
      }
    }
    // weapon unique skills: one offer per level-up, up to TWO per run
    const prim = this.run.weapons[0].def;
    if (this.run.takenWuniques.length < 2) {
      const avail = (WEAPON_UNIQUES[prim.id] || []).filter(u => !this.run.takenWuniques.includes(u.id));
      if (avail.length) {
        const wu = avail[(Math.random() * avail.length) | 0];
        pool.push({
          kind: 'wunique', item: wu, weight: 2.2,
          name: wu.name, desc: wu.desc, icon: wu.icon, color: prim.color, rarity: 'epic',
          effectText: prim.name + ' ONLY',
        });
      }
    }
    if (!this.run.weapons[1]) {
      for (const sw of SECONDARIES) {
        pool.push({
          kind: 'weapon', item: sw, weight: 2.2,
          name: sw.name, desc: sw.desc, icon: sw.icon, color: sw.color, rarity: 'special',
          effectText: 'EQUIP SLOT 2',
        });
      }
    }
    // pick 3 distinct
    const offers = [];
    const used = new Set();
    while (offers.length < 3 && used.size < pool.length) {
      const cands = pool.filter(p => !used.has(p.item.id || p.item.name));
      if (!cands.length) break;
      const pick = pickWeighted(cands, p => p.weight);
      used.add(pick.item.id || pick.item.name);
      offers.push(pick);
    }
    return offers;
  }

  openLevelUp() {
    this.state = 'levelup';
    this.audio.play('ui_levelup', { vol: 0.9 });
    this.ps.burst(this.player.pos.x, 0.8, this.player.pos.z, 24, { color: '#ffd93d', speed: 4, life: 0.7, size: 0.5, gravity: -2 });
    this.ui.renderLevelUp(this.makeOffers());
  }

  applyLevelUp(i) {
    if (i >= 0) {
      const offers = this.ui.lastOffers || [];
      const o = offers[i];
      if (o) {
        if (o.kind === 'stat') {
          this.player.addUpgrade(o.item.id);
          this.run.uniques.push('stat:' + o.item.id);
        } else if (o.kind === 'unique') {
          this.uniques.add(o.item.id);
          this.run.uniques.push(o.item.id);
          if (o.item.id === 'companion') {
            const comp = new Companion(this, 'pet', { stats: { dmg: 9, cd: 0.7, range: 8 } });
            this.companions.push(comp);
          }
          this.audio.play('ui_unique', { vol: 1 });
        } else if (o.kind === 'wunique') {
          this.run.takenWuniques.push(o.item.id);
          this.run.uniques.push(o.item.id);
          this.uniques.add(o.item.id);
          this.audio.play('ui_unique', { vol: 1 });
          this.floaters.spawn(this.player.pos.x, 1.8, this.player.pos.z, o.item.name + '!', 'special', this.engine);
        } else if (o.kind === 'weapon') {
          const def = o.item;
          const inst = new WeaponInst(this, def, 1);
          inst.attach();
          this.run.weapons[1] = inst;
          this.activeSlot = 1;
          this.audio.play('gacha_new', { vol: 0.8 });
          this.ui.toast('NEW WEAPON: ' + def.name);
        }
      }
    } else {
      this.run.money += 8;
    }
    this.ui.clearScreens();
    // chained level-ups first (decrement BEFORE re-opening, otherwise the modal can never close),
    // then queued popups (shop), then back to gameplay
    if (this.pendingLevelUps > 0) { this.pendingLevelUps--; this.openLevelUp(); return; }
    if (this.pendingPopups.length) {
      const kind = this.pendingPopups.shift();
      if (kind === 'shop') { this.openShop(); return; }
    }
    this.state = 'playing';
  }

  // hook offers into UI
  patchOfferCache() { /* offers stored on ui.lastOffers in renderLevelUp */ }

  // ---------------- WAVE FLOW ----------------
  onWaveCleared() {
    const r = this.run;
    const dir = this.director;
    this.audio.play('wave_clear', { vol: 0.9 });
    if (r.stats && !dir.waveDef.boss) r.stats.waves++;   // DAILY MENU tracker
    // poof remaining
    for (const e of this.enemies) {
      if (e.alive && !e.isBoss) { e.poofKill = true; this.killEnemy(e); }
    }
    const wd = dir.waveDef;
    if (!wd.boss) {
      r.money += wd.coins || 10;
      if (wd.xpBonus) this.addXp(wd.xpBonus);
      // milestone every 10 waves in endless (boss waves grant it too, via cutscene end)
      const chapter = r.chapterDef;
      const waveNum = r.waveIndex + 1;
      if (chapter.endless && waveNum % 10 === 0) {
        this.grantEndlessMilestone(waveNum);
        return;
      }
      // if the xp bonus triggered a level-up, the shop goes into the queue instead of stomping the modal
      setTimeout(() => this.queueOrOpen('shop'), 900);
      if (this.state === 'playing') this.state = 'waveEnd';
      // the final wave of the chapter is always the BOSS (openWaveSelect auto-starts it)
    }
  }

  grantEndlessMilestone(waveNum) {
    const r = this.run;
    const bonusMoney = 40 + waveNum * 2;
    r.money += bonusMoney;
    r.gemsEarned += 3;
    const buffs = [
      { t: 'BONUS MONEY', f: () => { r.money += 30; } },
      { t: '+3 GEMS', f: () => { r.gemsEarned += 3; } },
      { t: 'PERMANENT +8% DAMAGE', f: () => { this.player.dmgMul *= 1.08; } },
      { t: 'PERMANENT +6% ATTACK SPEED', f: () => { this.player.atkSpeedMul *= 1.06; } },
      { t: 'FULL HEAL', f: () => { this.player.heal(this.player.maxHp); } },
      { t: '+1 ARMOR', f: () => { this.player.armor += 1; } },
    ];
    const b = buffs[(Math.random() * buffs.length) | 0];
    b.f();
    const s = store.load();
    if (waveNum > s.bestEndless) { s.bestEndless = waveNum; store.save(); }
    this.ui.showMilestone(waveNum, b.t + ' · +' + bonusMoney + ' COINS · +3 GEMS');
    this.audio.play('milestone', { vol: 1 });
    this.rings.spawn(this.player.pos.x, this.player.pos.z, '#4cd7e8', 6, 0.9);
    setTimeout(() => this.queueOrOpen('shop'), 2200);
    this.state = 'playing';
  }

  openShop() {
    const offers = this.makeShopOffers();
    this.shopState = { offers, sold: [], rerolls: 0 };
    this.state = 'shop';
    this.ui.renderShop(offers, []);
  }

  makeShopOffers() {
    const pool = [];
    const slot2 = this.run.weapons[1];
    for (const sw of SECONDARIES) {
      if (slot2 && slot2.def.id === sw.id) continue;
      pool.push({ kind: 'secondary', item: sw, weight: 2.4, price: sw.price });
    }
    for (const si of SHOP_ITEMS) pool.push({ kind: 'item', item: si, weight: si.kind === 'heal40' || si.kind === 'healFull' ? 2.2 : 1.8, price: si.price });
    for (const su of STAT_UPGRADES) {
      // price is computed LIVE from stacks + total purchases (see priceFor)
      pool.push({ kind: 'stat', item: su, weight: 1.6, price: this.priceFor({ kind: 'stat', item: su }), name: su.name, desc: su.desc + ' ' + su.fmt, icon: su.icon, color: '#FF5E8A' });
    }
    const offers = [];
    const used = new Set();
    while (offers.length < 6 && used.size < pool.length) {
      const cands = pool.filter(p => {
        const id = p.item.id;
        if (used.has(id)) return false;
        if (p.kind === 'secondary' && offers.some(o => o.kind === 'secondary')) return false;
        return true;
      });
      if (!cands.length) break;
      const pick = pickWeighted(cands, p => p.weight);
      used.add(pick.item.id);
      offers.push({
        id: pick.item.id, kind: pick.kind, item: pick.item, price: pick.price,
        name: pick.item.name, desc: pick.item.desc, icon: pick.item.icon, color: pick.item.color,
      });
    }
    return offers;
  }

  // ---------------- SHOP ECONOMY ----------------
  // STEEP CURVE: every stat upgrade you buy makes the NEXT one pricier, both per-stat
  // (x1.5 per stack) and globally (x1.07 per purchase this run). Buy more -> pay way more.
  priceFor(o) {
    if (o.kind === 'stat') {
      const stacks = this.player ? (this.player.upgrades[o.item.id] || 0) : 0;
      const global = this.run ? Math.pow(1.07, this.run.purchases || 0) : 1;
      return Math.max(15, Math.round(30 * Math.pow(1.5, stacks) * global));
    }
    return o.price;
  }

  // rerolls get pricier WITHIN a shop session (resets on the next shop)
  rerollCost() {
    const n = this.shopState ? (this.shopState.rerolls || 0) : 0;
    return Math.round(12 * Math.pow(1.5, n));
  }

  buyShopItem(i) {
    const st = this.shopState;
    if (!st || !st.offers[i] || st.sold.includes(st.offers[i].id)) { this.audio.play('ui_error', { vol: 0.5 }); return; }
    const o = st.offers[i];
    const price = this.priceFor(o);   // live price so buying one upgrade raises the others right away
    if (this.run.money < price) { this.audio.play('ui_error', { vol: 0.6 }); this.ui.toast('NOT ENOUGH COINS'); return; }
    this.ui.lastBoughtId = o.id;
    const p = this.player;
    if (o.kind === 'secondary') {
      if (this.run.weapons[1]) this.run.weapons[1].detach();
      const inst = new WeaponInst(this, o.item, 1);
      inst.attach();
      this.run.weapons[1] = inst;
      this.activeSlot = 1;
      this.ui.toast('EQUIPPED: ' + o.item.name);
    } else if (o.kind === 'item') {
      const it = o.item;
      if (it.kind === 'heal40') p.heal(p.maxHp * 0.4);
      else if (it.kind === 'healFull') p.heal(p.maxHp);
      else if (it.kind === 'stat') {
        if (it.stat === 'magnet') p.runStats.magnet = (p.runStats.magnet || 0) + it.value;
        else if (it.stat === 'crit') p.runStats.crit = (p.runStats.crit || 0) + it.value;
        else if (it.stat === 'dmg') p.runStats.dmg = (p.runStats.dmg || 0) + it.value;
        else if (it.stat === 'atkSpeed') p.runStats.atkSpeed = (p.runStats.atkSpeed || 0) + it.value;
        p.recompute();
      }
    } else if (o.kind === 'stat') {
      p.addUpgrade(o.item.id);
      this.run.purchases = (this.run.purchases || 0) + 1;
      const stacks = p.upgrades[o.item.id] || 0;
      this.ui.toast(o.item.name + ' ×' + stacks + ' — NEXT: ' + this.priceFor(o) + ' COINS');
    }
    this.run.money -= price;
    st.sold.push(o.id);
    this.audio.play('ui_buy', { vol: 0.9 });
    this.ui.renderShop(st.offers, st.sold);
  }

  rerollShop() {
    const cost = this.rerollCost();
    if (this.run.money < cost) { this.audio.play('ui_error'); this.ui.toast('NOT ENOUGH COINS'); return; }
    this.run.money -= cost;
    this.shopState.rerolls = (this.shopState.rerolls || 0) + 1;
    this.audio.play('ui_buy', { vol: 0.7 });
    const offers = this.makeShopOffers();
    this.shopState.offers = offers;
    this.shopState.sold = [];
    this.ui.renderShop(offers, []);
  }

  openWaveSelect() {
    const chapter = this.run.chapterDef;
    const nextWaveIndex = this.run.waveIndex + 1;
    const isBossWave = (!chapter.endless && nextWaveIndex >= chapter.waves - 1)
      || (chapter.endless && (nextWaveIndex + 1) % 10 === 0);
    if (isBossWave) {
      // boss wave auto
      this.startNextWave(0, true);
      return;
    }
    this.state = 'waveSelect';
    const offers = makeWaveOffers(this, chapter, nextWaveIndex);
    this.run.waveOffers = offers;
    this.ui.renderWaveSelect(offers);
  }

  startNextWave(i, forceBoss = false) {
    const chapter = this.run.chapterDef;
    const nextWaveIndex = this.run.waveIndex + 1;
    let waveDef;
    const isBossWave = forceBoss || (!chapter.endless && nextWaveIndex >= chapter.waves - 1)
      || (chapter.endless && (nextWaveIndex + 1) % 10 === 0);
    if (isBossWave) {
      waveDef = bossWaveFor(chapter);
      let bd;
      if (chapter.endless) {
        // endless: a RANDOM boss every 10 waves, scaled up hard
        const cycle = ['meatballKing', 'pineappleKing', 'broccoliGeneral', 'pineappleEmperor', 'bananaKing'];
        const base = BOSSES[cycle[(Math.random() * cycle.length) | 0]];
        bd = { ...base, hp: base.hp * (1 + nextWaveIndex * 0.22), dmg: base.dmg * (1 + nextWaveIndex * 0.035) };
      } else {
        bd = BOSSES[chapter.boss];
      }
      waveDef.boss = bd;
      this.waveModifier = null;
    } else {
      waveDef = this.run.waveOffers[i];
      // random wave modifier event (~38% of non-boss waves)
      this.waveModifier = null;
      if (Math.random() < 0.38) {
        const wm = WAVE_MODIFIERS[(Math.random() * WAVE_MODIFIERS.length) | 0];
        waveDef = { ...waveDef, modifier: wm };
        this.waveModifier = wm;
      }
    }
    this.run.waveIndex = nextWaveIndex;
    this.ui.clearScreens();
    this.state = 'playing';
    this.ui.showBanner('WAVE ' + (nextWaveIndex + 1), waveDef.name, waveDef.color || '#FFD93D');
    this.audio.play('wave_start', { vol: 0.9 });
    if (this.waveModifier) {
      // chained banner announcing the modifier
      const wm = this.waveModifier;
      setTimeout(() => {
        if (this.waveModifier === wm && (this.state === 'playing')) {
          this.ui.showBanner(wm.name, wm.desc, wm.color, 2.4);
          this.audio.play('ui_unique', { vol: 0.7 });
        }
      }, 2100);
    }
    if (isBossWave) this.audio.music('music_boss');
    this.director.startWave(waveDef, nextWaveIndex);
  }

  onBossSpawn(boss) {
    this.audio.play('boss_roar', { vol: 1 });
    this.engine.shake(0.7);
    // EPIC BOSS INTRO CUTSCENE: letterbox bars, warning, name slam, sky pillar of light
    this.cutscene = { type: 'intro', t: 0, dur: 3.0, boss };
    this.ui.showBossCutscene(boss.bossDef.name, 'intro');
    // spawn portal VFX at the boss position
    const bx = boss.pos.x, bz = boss.pos.z;
    tempFX(this, BossPortalFX(bx, bz));
    this.rings.spawn(bx, bz, '#f43f5e', 3, 0.5);
    this.rings.spawn(bx, bz, '#ff9d3c', 5, 0.7);
    this.ps.burst(bx, 0.4, bz, 30, { color: '#ff5e8a', speed: 6, life: 0.7, size: 0.5, up: 5, gravity: 3 });
    this.ps.burst(bx, 0.2, bz, 16, { color: '#585077', speed: 4, life: 0.8, size: 0.45, up: 3, gravity: 6 });
  }

  // BOSS PHASE TRANSITION (3-phase system): mini cutscene + shockwave + letterbox slam
  onBossPhase(boss, phase, label) {
    this.audio.play('boss_roar', { vol: 1 });
    this.audio.play('ui_unique', { vol: 1 });
    this.engine.shake(0.85);
    const bx = boss.pos.x, bz = boss.pos.z;
    this.rings.spawn(bx, bz, '#f43f5e', 7, 0.6);
    this.rings.spawn(bx, bz, '#ffd93d', 5, 0.45);
    this.rings.spawn(bx, bz, '#ffffff', 3.5, 0.3);
    this.ps.burst(bx, 0.5, bz, 36, { color: boss.bossDef.color || '#ff5e8a', speed: 8, life: 0.7, size: 0.5, up: 6, gravity: 3 });
    this.ps.burst(bx, 0.3, bz, 18, { color: '#ffd93d', speed: 6, life: 0.6, size: 0.42, up: 5, gravity: 4 });
    tempFX(this, CrackFX(bx, bz, 3.2));
    this.floaters.spawn(bx, 3.0, bz, 'PHASE ' + phase + ': ' + label, 'special', this.engine);
    this.ui.showBossPhase(boss.bossDef.name, phase, label);
  }

  // ---------------- COOKEX (bestiary / recipe book) ----------------
  recordCookex(e) {
    const id = e.bossDef ? e.bossDef.id : e.def.id;
    if (!id) return;
    const s = store.load();
    s.bestiary = s.bestiary || {};
    const entry = s.bestiary[id] || { k: 0, f: 0 };
    entry.k++;
    if (!entry.f) {
      entry.f = 1;
      const reward = e.bossDef ? 5 : 2;
      s.gems += reward;
      if (this.run) this.run.gemsEarned += reward;
      this.floaters.spawn(e.pos.x, 2.0, e.pos.z, 'NEW COOKEX ENTRY! +' + reward + ' GEMS', 'special', this.engine);
      this.audio.play('ui_unique', { vol: 1 });
      this.rings.spawn(e.pos.x, e.pos.z, '#4cd7e8', 2.2, 0.5);
    }
    s.bestiary[id] = entry;
    store.save();
  }

  // ---------------- WEAPON UPGRADE / EVOLVE (gem meta, lobby armory) ----------------
  wLevel(id) { return store.load().weaponLevels[id] || 1; }
  isEvolved(id) { return store.load().evolved.includes(id); }

  upgradeWeapon(id) {
    const s = store.load();
    const lv = s.weaponLevels[id] || 1;
    if (lv >= 5 || s.evolved.includes(id)) { this.audio.play('ui_error', { vol: 0.5 }); return false; }
    const cost = WEAPON_UP_COSTS[lv - 1];
    if (s.gems < cost) { this.audio.play('ui_error', { vol: 0.6 }); return 'gems'; }
    s.gems -= cost;
    s.weaponLevels[id] = lv + 1;
    store.save();
    this.audio.play('ui_buy', { vol: 1 });
    return true;
  }

  evolveWeapon(id) {
    const s = store.load();
    const lv = s.weaponLevels[id] || 1;
    const evo = WEAPON_EVOLUTIONS[id];
    if (!evo || lv < 5 || s.evolved.includes(id)) { this.audio.play('ui_error', { vol: 0.5 }); return false; }
    if (s.gems < EVOLVE_COST) { this.audio.play('ui_error', { vol: 0.6 }); return 'gems'; }
    s.gems -= EVOLVE_COST;
    s.evolved.push(id);
    store.save();
    this.audio.play('gacha_new', { vol: 1 });
    this.audio.play('milestone', { vol: 0.8 });
    return true;
  }

  // cutscene driver: freezes gameplay, choreographs the boss show
  updateCutscene(dt) {
    const cs = this.cutscene;
    cs.t += dt;
    const boss = cs.boss;
    // effects stay alive during the show, world is frozen
    this.ps.update(dt); this.rings.update(dt); this.decals.update(dt); this.floaters.update(dt);
    updateEffects(this, dt);
    if (boss && boss.pos) this.engine.updateCameraFollow(cs.type === 'death' ? this.player.pos : boss.pos, dt);
    if (cs.type === 'intro') {
      // boss slams its arrival: two impact beats
      if (cs.t > 1.1 && !cs.beat1) {
        cs.beat1 = true;
        this.engine.shake(0.55);
        this.rings.spawn(boss.pos.x, boss.pos.z, '#f43f5e', 6, 0.45);
        this.ps.burst(boss.pos.x, 0.3, boss.pos.z, 22, { color: '#ff9d3c', speed: 7, life: 0.5, size: 0.5, up: 4, gravity: 4 });
        this.audio.play('boss_roar', { vol: 0.8, throttle: 3000 });
      }
      if (cs.t > 2.0 && !cs.beat2) {
        cs.beat2 = true;
        this.engine.shake(0.75);
        tempFX(this, CrackFX(boss.pos.x, boss.pos.z, 3.4));
        this.rings.spawn(boss.pos.x, boss.pos.z, '#ffffff', 4, 0.3);
      }
      if (cs.t >= cs.dur) { this.cutscene = null; this.ui.hideBossCutscene(); }
    } else if (cs.type === 'death') {
      // slow-mo chain explosions over the boss corpse
      const bx = boss.pos.x, bz = boss.pos.z;
      cs.acc = (cs.acc || 0) + dt;
      if (cs.acc > 0.28 && cs.t < cs.dur - 0.5) {
        cs.acc = 0;
        const ox = (Math.random() - 0.5) * 3.2, oz = (Math.random() - 0.5) * 3.2;
        this.explode(bx + ox, bz + oz, 1.8, 0, { color: Math.random() < 0.5 ? '#ffd93d' : '#f43f5e', sfx: Math.random() < 0.5 ? 'w_boom_big' : 'w_cherry_boom', big: true, shake: 0.5 });
      }
      if (cs.t > 0.35 && !cs.slowHit) {
        cs.slowHit = true;
        this.ps.burst(bx, 0.5, bz, 60, { color: '#ffd93d', speed: 9, life: 0.9, size: 0.55, up: 6, gravity: 3 });
      }
      if (cs.t >= cs.dur) {
        this.cutscene = null;
        this.ui.hideBossCutscene();
        this.onBossKilled();
      }
    }
  }

  onBossKilled() {
    const chapter = this.run.chapterDef;
    if (chapter.endless) {
      this.grantEndlessMilestone(this.run.waveIndex + 1);
      return;
    }
    this.chapterVictory();
  }

  chapterVictory() {
    if (this.state === 'victory') return;
    const chapter = this.run.chapterDef;
    const s = store.load();
    const unlocks = [];
    if (chapter.unlockWeapon && !s.unlockedWeapons.includes(chapter.unlockWeapon)) {
      s.unlockedWeapons.push(chapter.unlockWeapon);
      const w = WEAPONS.find(x => x.id === chapter.unlockWeapon);
      unlocks.push('WEAPON UNLOCKED: ' + w.name);
    }
    if (chapter.unlockChar && !s.unlockedChars.includes(chapter.unlockChar)) {
      s.unlockedChars.push(chapter.unlockChar);
      const c = CHARACTERS.find(x => x.id === chapter.unlockChar);
      unlocks.push('CHARACTER UNLOCKED: ' + c.name);
    }
    s.chaptersCleared = Math.max(s.chaptersCleared, chapter.id);
    const gems = chapter.gemReward + this.run.gemsEarned;
    s.gems += gems;
    this.run.gemsBanked = true;
    store.save();
    this.bankDaily();
    this.state = 'victory';
    this.audio.stopLoop && this.audio.music('music_lobby');
    this.audio.play('milestone', { vol: 1 });
    this.ui.showHUD(false);
    const hasNext = chapter.id < 6;
    this.ui.renderVictory({
      chapterName: chapter.name, gems, kills: this.run.kills, level: this.run.level,
      unlocks, hasNext, nextId: chapter.id + 1,
      recipes: this.run.recipesGained || [],
    });
  }

  onPlayerDeath() {
    this.state = 'dying';
    this.deathT = 1.3;
    this.audio.play('e_die', { vol: 1 });
    this.audio.music('');
    this.engine.shake(0.7);
    this.ps.burst(this.player.pos.x, 0.6, this.player.pos.z, 30, { color: '#ffd93d', speed: 5, life: 0.8, size: 0.5 });
  }

  showGameOver() {
    const s = store.load();
    s.gems += this.run.gemsEarned;
    this.run.gemsBanked = true;
    store.save();
    this.bankDaily();
    this.state = 'gameover';
    this.ui.showHUD(false);
    this.ui.renderGameOver({
      wave: this.run.waveIndex + 1, kills: this.run.kills, level: this.run.level, gems: this.run.gemsEarned,
    });
  }

  // ---------------- SHIELD ----------------
  shieldOn(hits, dur) {
    this.shieldActive = true;
    this.shieldHits = hits;
    this.shieldT = dur;
  }
  shieldOff() {
    this.shieldActive = false; this.shieldHits = 0;
  }

  // ---------------- GACHA ----------------
  doGachaRoll() {
    const s = store.load();
    s.gems -= GACHA_COST;
    // NEW-WEAPON GUARANTEE: a duplicate is impossible until the whole gacha pool is owned.
    // (Fixes the "always Frosty Skater" streak — the roll now happens ONLY over unowned
    // weapons, so every pull until you complete the pool is a brand-new unlock.)
    const fresh = GACHA_POOL.filter(w => !s.unlockedWeapons.includes(w.id));
    let weapon, dupe = false;
    if (fresh.length) {
      weapon = fresh[(Math.random() * fresh.length) | 0];
      s.unlockedWeapons.push(weapon.id);
      this.audio.play('gacha_new', { vol: 1 });
    } else {
      weapon = GACHA_POOL[(Math.random() * GACHA_POOL.length) | 0];
      dupe = true;
      s.gems += GACHA_DUPE_REFUND;
      this.audio.play('ui_buy', { vol: 0.8 });
    }
    store.save();
    return { weapon, dupe };
  }

  // ---------------- MAIN UPDATE ----------------
  update(dt) {
    this.time += dt;
    const playing = this.state === 'playing';
    const simDt = dt * (this.state === 'dying' ? 0.3 : 1);

    if (this.state === 'lobby') {
      // idle camera orbit
      this.engine.updateCameraFollow({ x: Math.cos(this.time * 0.12) * 6, z: Math.sin(this.time * 0.12) * 6 }, dt);
      this.ps.update(dt); this.rings.update(dt); this.decals.update(dt);
      this.floaters.update(dt);
      return;
    }

    // BOSS CUTSCENES freeze gameplay and play the show
    if (this.cutscene) { this.updateCutscene(dt); return; }

    if (this.state === 'dying') {
      this.deathT -= dt;
      this.updateWorld(simDt, false);
      if (this.deathT <= 0) this.showGameOver();
      this.engine.updateCameraFollow(this.player.pos, dt);
      this.ps.update(dt); this.rings.update(dt); this.decals.update(dt); this.floaters.update(dt);
      updateEffects(this, dt);
      return;
    }

    if (this.state === 'gameover' || this.state === 'victory') {
      this.ps.update(dt); this.rings.update(dt); this.decals.update(dt); this.floaters.update(dt);
      updateEffects(this, dt);
      if (this.player) this.engine.updateCameraFollow(this.player.pos, dt);
      return;
    }

    if (!playing) {
      // paused / levelup / shop / waveSelect: freeze world, still animate particles
      this.ps.update(dt * 0.2); this.rings.update(dt * 0.2); this.decals.update(dt * 0.2);
      this.floaters.update(dt);
      updateEffects(this, dt * 0.3);
      if (this.player) this.engine.updateCameraFollow(this.player.pos, dt);
      return;
    }

    // playing
    // manual aim: face the mouse, weapons only fire on mouse buttons
    if (this.mouse.seen) {
      this.mouseWorld = this.engine.screenToWorld(this.mouse.sx, this.mouse.sy);
      const rawAim = Math.atan2(this.mouseWorld.x - this.player.pos.x, this.mouseWorld.z - this.player.pos.z);
      // weapons visually + fire snapped to 16 directions (visual stays synced with projectiles)
      const SNAP = Math.PI / 8;
      this.player.aim = Math.round(rawAim / SNAP) * SNAP;
      const pdx = this.mouseWorld.x - this.player.pos.x;
      if (Math.abs(pdx) > 0.1) this.player.visFlip = pdx < 0 ? -1 : 1;
    }
    // touch aim: auto-aim nearest enemy while attacking, face walk direction otherwise
    if (this.touchMode && this.state === 'playing') {
      if (this.mouse.down0 || this.mouse.down2) {
        const t = this.nearestEnemy(999);
        if (t) this.mouseWorld = { x: t.pos.x, z: t.pos.z };
        else if (this.touchInput.x || this.touchInput.z) this.mouseWorld = { x: this.player.pos.x + this.touchInput.x * 9, z: this.player.pos.z + this.touchInput.z * 9 };
        const rawAim = Math.atan2(this.mouseWorld.x - this.player.pos.x, this.mouseWorld.z - this.player.pos.z);
        this.player.aim = Math.round(rawAim / (Math.PI / 8)) * (Math.PI / 8);
        const adx = this.mouseWorld.x - this.player.pos.x;
        if (Math.abs(adx) > 0.1) this.player.visFlip = adx < 0 ? -1 : 1;
      } else if (this.touchInput.x || this.touchInput.z) {
        this.player.visFlip = this.touchInput.x < -0.05 ? -1 : (this.touchInput.x > 0.05 ? 1 : this.player.visFlip);
      }
    }
    // per-weapon custom cursor
    const curW = this.run.weapons[this.activeSlot];
    if (curW && this._cursorW !== curW.def.id) {
      this._cursorW = curW.def.id;
      this.engine.setWeaponCursor(curW.def.id);
    }
    this.buffs.adrenaline = Math.max(0, this.buffs.adrenaline - dt);
    this.buffs.berserk = this.player.hp < this.player.maxHp * 0.25 && this.uniques.has('berserk');
    if (this.buffs.berserk && Math.random() < 0.1) {
      this.ps.spawn({ x: this.player.pos.x + (Math.random() - 0.5), y: 0.8, z: this.player.pos.z + (Math.random() - 0.5), color: '#f43f5e', speed: 1, up: 2, life: 0.4, size: 0.3 });
    }
    // shield timer
    if (this.shieldActive) {
      this.shieldT -= dt;
      if (this.shieldT <= 0 || this.shieldHits <= 0) this.shieldOff();
    }
    this.player.update(dt, { move: this.getMoveInput() });
    // hand swing / stab anim timing
    if (this.player.swingT > 0) this.player.swingT -= dt;
    if (this.player.stabT > 0) this.player.stabT -= dt;
    if (this.player.recoilT > 0) this.player.recoilT -= dt;
    for (const w of this.run.weapons) if (w) w.held = false;
    this.tryFire(0, this.mouse.down0);
    if (this.run.weapons[1]) this.tryFire(1, this.mouse.down2);
    for (const w of this.run.weapons) if (w) w.update(dt);
    this.player.visAim = this.player.aim;
    this.updateWorld(dt, true);
    this.director.update(dt);
    // camera + fx
    this.engine.updateCameraFollow(this.player.pos, dt);
    this.ps.update(dt); this.rings.update(dt); this.decals.update(dt);
    this.floaters.update(dt);
    updateEffects(this, dt);
    this.ui.updateHUD();
  }

  tryFire(slot, held) {
    if (!this.run || !this.player || this.player.hp <= 0) return;
    const w = this.run.weapons[slot];
    if (!w) return;
    w.held = !!held;
    if (!held) return;
    const s = w.stats();
    if (w.def.id === 'banana') {
      if (w.charge < 0 && w.timer <= 0) {
        w.charge = 0;
        this.audio.play('w_banana_charge', { vol: 0.7 });
      }
      return;
    }
    if (w.charge >= 0 || w.timer > 0) return;
    w.trigger(s);
  }

  updateWorld(dt, allowSpawns) {
    // enemies
    const enemies = this.enemies;
    for (const e of enemies) {
      if (!e.alive) continue;
      e.update(dt, this.player);
    }
    // separation
    for (let i = 0; i < enemies.length; i++) {
      const a = enemies[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < enemies.length; j++) {
        const b = enemies[j];
        if (!b.alive) continue;
        const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
        const rr = (a.radius + b.radius) * 0.9;
        const d2 = dx * dx + dz * dz;
        if (d2 < rr * rr && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          const push = (rr - d) / d * 0.5 * dt * 12;
          const pa = a.isBoss ? 0 : 1, pb = b.isBoss ? 0 : 1;
          a.pos.x -= dx * push * pa; a.pos.z -= dz * push * pa;
          b.pos.x += dx * push * pb; b.pos.z += dz * push * pb;
        }
      }
    }
    this.enemies = enemies.filter(e => e.alive);
    // contact damage (bosses mid-leap are airborne and skip contact damage)
    if (this.player.hp > 0) {
      for (const e of this.enemies) {
        if (!e.alive || e.spawnT > 0 || (e.leapY || 0) > 0.8) continue;
        const d = dist2D(e.pos, this.player.pos);
        if (d < e.radius + 0.45) {
          if (e.ai === 'charge' && e.state === 'dash') {
            this.player.takeDamage(e.dmg * 1.4, e.pos);
          } else if (e.solid !== false) {
            this.player.takeDamage(e.dmg, e.pos);
          }
        }
        // donut bomber explodes on contact
        if (e.def.id === 'donut' && d < e.radius + 0.6 && e.alive) {
          e.alive = false;
          this.explode(e.pos.x, e.pos.z, 2.4, e.dmg * 1.2, { color: '#ff9d3c', sfx: 'w_cherry_boom', shake: 0.3 });
          this.run.kills++;
          if (this.run.stats) this.run.stats.kills++;   // DAILY MENU tracker
          store.load().totalKills = (store.load().totalKills || 0) + 1;
          this.recordCookex(e);
        }
      }
    }
    // companions
    for (const c of this.companions) if (c.alive) c.update(dt);
    this.companions = this.companions.filter(c => c.alive);
    // projectiles
    for (const p of this.projectiles) if (p.alive) p.update(dt);
    this.projectiles = this.projectiles.filter(p => p.alive);
    // pickups
    for (const p of this.pickups) if (p.alive) p.update(dt);
    this.pickups = this.pickups.filter(p => p.alive);
    // ice patches
    for (const ip of this.icePatches) {
      ip.t -= dt;
      for (const e of this.enemies) {
        if (!e.alive || e.spawnT > 0) continue;
        if (dist2D(e.pos, ip) < ip.r + e.radius * 0.5) {
          e.applySlow(0.5, 0.3);
          if (Math.random() < dt * 0.22 && (!e.lastFreezeT || this.time - e.lastFreezeT > 2.5)) {
            e.freeze(ip.freeze);
            e.lastFreezeT = this.time;
          }
        }
      }
    }
    this.icePatches = this.icePatches.filter(p => p.t > 0);
    // FRY-NADO tornadoes (orbit the player, shred on contact)
    for (const tn of this.tornadoes) {
      tn.life -= dt;
      tn.ang += dt * 4.6;
      const px = this.player ? this.player.pos.x : tn.px || 0;
      const pz = this.player ? this.player.pos.z : tn.pz || 0;
      tn.px = px; tn.pz = pz;
      tn.x = px + Math.cos(tn.ang) * 1.9;
      tn.z = pz + Math.sin(tn.ang) * 1.9;
      tn.hitT -= dt;
      if (tn.hitT <= 0) {
        tn.hitT = 0.28;
        for (const e of this.enemies) {
          if (!e.alive || e.spawnT > 0) continue;
          if (dist2D(e.pos, tn) < 1.3 + e.radius) {
            this.damageEnemy(e, tn.dmg, { canCrit: true, kbDir: { x: e.pos.x - tn.x, z: e.pos.z - tn.z }, kb: 3.5 });
          }
        }
      }
      if (Math.random() < dt * 24) {
        this.ps.spawn({ x: tn.x + (Math.random() - 0.5) * 0.8, y: 0.3 + Math.random() * 1.2, z: tn.z + (Math.random() - 0.5) * 0.8, color: Math.random() < 0.5 ? '#ffd93d' : '#ffe37a', speed: 1.4, up: 2.6, life: 0.35, size: 0.28, gravity: 0.4 });
      }
    }
    this.tornadoes = this.tornadoes.filter(t => t.life > 0);
    // PEEL MINEFIELD: banana peels trip enemies
    for (const pe of this.peels) {
      pe.t -= dt;
      if (pe.sprung) continue;
      for (const e of this.enemies) {
        if (!e.alive || e.spawnT > 0 || e.isBoss) continue;
        if (dist2D(e.pos, pe) < pe.r + e.radius) {
          pe.sprung = true;
          pe.t = 0.4;
          e.stunT = 1.25;
          this.audio.play('w_boomerang', { vol: 0.6, rate: 1.4 });
          this.floaters.spawn(e.pos.x, 1.3, e.pos.z, 'TRIPPED!', 'special', this.engine);
          this.ps.burst(pe.x, 0.3, pe.z, 8, { color: '#ffe37a', speed: 3, life: 0.4, size: 0.3, up: 2.5, gravity: 3 });
          this.rings.spawn(pe.x, pe.z, '#ffd93d', 1.1, 0.25);
          break;
        }
      }
    }
    this.peels = this.peels.filter(p => p.t > 0);
    // GLACIAL WAVE: expanding frost shockwave rings
    for (const fw of this.frostWaves) {
      fw.r += fw.speed * dt;
      fw.life -= dt;
      for (const e of this.enemies) {
        if (!e.alive || e.spawnT > 0) continue;
        const d = dist2D(e.pos, fw);
        if (Math.abs(d - fw.r) < 0.95 + e.radius && !fw.hits.has(e.uid)) {
          fw.hits.add(e.uid);
          this.damageEnemy(e, fw.dmg, { canCrit: true, kbDir: { x: e.pos.x - fw.x, z: e.pos.z - fw.z }, kb: 2.5 });
          e.applySlow(0.45, 2.2);
          this.ps.spawn({ x: e.pos.x, y: 0.7, z: e.pos.z, color: '#bfefff', speed: 1.5, up: 2, life: 0.4, size: 0.3, gravity: 1 });
        }
      }
    }
    this.frostWaves = this.frostWaves.filter(w => w.life > 0 && w.r < w.maxR);
    // fire patches (chili bombs + BUTTERFIRE puddles)
    for (const fp of this.firePatches) {
      fp.t -= dt;
      fp.acc = (fp.acc || 0) + dt;
      if (fp.acc > 0.4) {
        fp.acc = 0;
        for (const e of this.enemies) {
          if (!e.alive || e.spawnT > 0) continue;
          if (dist2D(e.pos, fp) < fp.r) {
            this.damageEnemy(e, fp.dps * 0.4, { silent: false, canCrit: false, dot: true });
            if (fp.butter) e.applySlow(0.55, 0.7);
            else { e.applyBurn(fp.dps * 0.5, 1); }
          }
        }
        if (fp.butter) {
          if (Math.random() < 0.5) this.ps.spawn({ x: fp.x + (Math.random() - 0.5) * fp.r * 1.6, y: 0.2, z: fp.z + (Math.random() - 0.5) * fp.r * 1.6, color: Math.random() < 0.5 ? '#ffe37a' : '#fff7e8', speed: 0.3, up: 1.6, life: 0.5, size: 0.35, gravity: 0.6 });
        } else if (Math.random() < 0.6) this.ps.spawn({ x: fp.x + (Math.random() - 0.5) * fp.r * 1.6, y: 0.2, z: fp.z + (Math.random() - 0.5) * fp.r * 1.6, color: Math.random() < 0.5 ? '#ff9d3c' : '#f43f5e', speed: 0.3, up: 2.4, life: 0.5, size: 0.4, gravity: 0.5 });
      }
    }
    this.firePatches = this.firePatches.filter(p => p.t > 0);
  }

  // ---------------- 2D RENDER PIPELINE ----------------
  // small HP bar drawn UNDER every enemy so you can see how close it is to dying
  drawEnemyHpBar(ctx, e) {
    const pct = Math.max(0, e.hp / e.maxHp);
    if (pct <= 0) return;
    const w = Math.max(0.85, Math.min(1.9, e.radius * 1.75));
    const y = e.radius * (e.visScale && e.visScale !== e.scale ? e.visScale / e.scale : 1) + 0.34;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-w / 2 - 0.05, y - 0.05, w + 0.1, 0.21, 0.1); else ctx.rect(-w / 2 - 0.05, y - 0.05, w + 0.1, 0.21);
    ctx.fillStyle = 'rgba(20,14,44,0.8)';
    ctx.fill();
    if (e.elite || e.isBoss) { ctx.strokeStyle = e.isBoss ? 'rgba(244,63,94,0.95)' : 'rgba(255,201,60,0.95)'; ctx.lineWidth = 0.05; ctx.stroke(); }
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-w / 2 + 0.02, y - 0.02, Math.max(0.03, (w - 0.04) * pct), 0.13, 0.06); else ctx.rect(-w / 2 + 0.02, y - 0.02, Math.max(0.03, (w - 0.04) * pct), 0.13);
    ctx.fillStyle = e.isBoss ? '#ff5e8a' : (pct > 0.5 ? '#9be24b' : (pct > 0.25 ? '#ffd93d' : '#f43f5e'));
    ctx.fill();
  }

  drawWorld(ctx) {
    // ground FX
    this.decals.draw(ctx);
    this.rings.draw(ctx);
    for (const f of this.effects) if (f.ground && f.draw) f.draw(ctx);
    // banana peels + glacial waves (ground layer)
    for (const pe of this.peels) drawPeel(ctx, pe, this.time);
    for (const fw of this.frostWaves) drawFrostWave(ctx, fw);

    // y-sorted entities
    const items = [];
    for (const pk of this.pickups) {
      if (!pk.alive) continue;
      items.push({ z: pk.pos.z, f: () => { ctx.save(); ctx.translate(pk.pos.x, pk.pos.z); drawPickup(ctx, pk, this.time); ctx.restore(); } });
    }
    for (const c of this.companions) {
      if (!c.alive) continue;
      items.push({ z: c.pos.z, f: () => { ctx.save(); ctx.translate(c.pos.x, c.pos.z); drawCompanion(ctx, c, this.time); ctx.restore(); } });
    }
    // FRY-NADO tornadoes (drawn with the y-sorted layer)
    for (const tn of this.tornadoes) {
      items.push({ z: tn.z, f: () => { ctx.save(); ctx.translate(tn.x, tn.z); drawTornado(ctx, tn, this.time); ctx.restore(); } });
    }
    for (const e of this.enemies) {
      if (!e.alive) continue;
      items.push({ z: e.pos.z, f: () => { ctx.save(); ctx.translate(e.pos.x, e.pos.z); drawEnemy(ctx, e, this.time, this.player); this.drawEnemyHpBar(ctx, e); ctx.restore(); } });
    }
    const p = this.player;
    if (p && (p.hp > 0 || this.state === 'dying')) {
      items.push({ z: p.pos.z, f: () => {
        ctx.save();
        ctx.translate(p.pos.x, p.pos.z);
        drawPlayer(ctx, p, this.time, this);
        const w = this.run ? this.run.weapons[this.activeSlot] : null;
        if (w && w.def.type === 'primary') {
          drawWeaponHeld(ctx, w.def.id, p.visAim !== undefined ? p.visAim : p.aim, {
            t: this.time,
            swing: p.swingT > 0 ? p.swingT / 0.16 : 0,
            stab: p.stabT > 0 ? p.stabT / 0.24 : 0,
            recoil: p.recoilT > 0 ? p.recoilT / 0.13 : 0,
            charge: w.charge >= 0 ? Math.min(1, w.charge / (w.def.stats.charge || 1)) : -1,
            walking: p.walking,
            walkT: p.walkT,
            evolved: this.isEvolved(w.def.id),
          });
          // banana charge bar — chunky segmented bar with a READY flash at full charge
          if (w.charge >= 0) {
            const cp = Math.min(1, w.charge / (w.def.stats.charge || 1));
            const bw = 1.16, bh = 0.2;
            ctx.save();
            // dark backing
            ctx.fillStyle = 'rgba(20,14,44,0.88)';
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(-bw / 2 - 0.05, -2.12, bw + 0.1, bh + 0.1, 0.11); else ctx.rect(-bw / 2 - 0.05, -2.12, bw + 0.1, bh + 0.1);
            ctx.fill();
            // gradient fill (gold -> red; white-gold flash while READY)
            const grad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
            if (cp >= 1) { grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.5, '#ffe37a'); grad.addColorStop(1, '#ff9d3c'); }
            else { grad.addColorStop(0, '#ffd93d'); grad.addColorStop(1, '#f43f5e'); }
            ctx.fillStyle = grad;
            ctx.globalAlpha = cp >= 1 ? 0.8 + Math.sin(this.time * 14) * 0.2 : 1;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(-bw / 2 + 0.03, -2.09, Math.max(0.02, (bw - 0.06) * cp), bh - 0.06, 0.06); else ctx.rect(-bw / 2 + 0.03, -2.09, Math.max(0.02, (bw - 0.06) * cp), bh - 0.06);
            ctx.fill();
            ctx.globalAlpha = 1;
            // segment ticks at 25/50/75%
            ctx.strokeStyle = 'rgba(20,14,44,0.85)';
            ctx.lineWidth = 0.035;
            for (const seg of [0.25, 0.5, 0.75]) {
              ctx.beginPath();
              ctx.moveTo(-bw / 2 + bw * seg, -2.1);
              ctx.lineTo(-bw / 2 + bw * seg, -2.1 + bh);
              ctx.stroke();
            }
            // READY: pulsing golden outline
            if (cp >= 1) {
              ctx.strokeStyle = 'rgba(255,240,170,' + (0.75 + Math.sin(this.time * 14) * 0.25) + ')';
              ctx.lineWidth = 0.05;
              ctx.beginPath();
              if (ctx.roundRect) ctx.roundRect(-bw / 2 - 0.05, -2.12, bw + 0.1, bh + 0.1, 0.11); else ctx.rect(-bw / 2 - 0.05, -2.12, bw + 0.1, bh + 0.1);
              ctx.stroke();
            }
            ctx.restore();
          }
        }
        ctx.restore();
      } });
    }
    for (const pr of this.projectiles) {
      if (!pr.alive) continue;
      items.push({ z: pr.pos.z, f: () => { ctx.save(); ctx.translate(pr.pos.x, pr.pos.z); drawProjectile(ctx, pr, this.time); ctx.restore(); } });
    }
    items.sort((a, b) => a.z - b.z);
    for (const it of items) it.f();

    // airborne effects
    for (const f of this.effects) if (!f.ground && f.draw) f.draw(ctx);

    // particles
    this.ps.draw(ctx);

    // aim crosshair at the mouse (world space, over everything)
    if (this.state === 'playing' && this.player && this.player.hp > 0) {
      const mw = this.mouseWorld;
      const wc = this.run.weapons[this.activeSlot];
      const cc = wc ? wc.def.color : '#ffd93d';
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = cc;
      ctx.lineWidth = 0.07;
      ctx.beginPath(); ctx.arc(mw.x, mw.z - 0.1, 0.3 + Math.sin(this.time * 6) * 0.03, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 0.055;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + this.time * 0.8;
        ctx.beginPath();
        ctx.moveTo(mw.x + Math.cos(a) * 0.42, mw.z - 0.1 + Math.sin(a) * 0.42);
        ctx.lineTo(mw.x + Math.cos(a) * 0.6, mw.z - 0.1 + Math.sin(a) * 0.6);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff7e8';
      ctx.beginPath(); ctx.arc(mw.x, mw.z - 0.1, 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // shield bubble
    if (this.shieldActive && p) {
      ctx.save();
      ctx.translate(p.pos.x, p.pos.z);
      drawShield(ctx, this.time, this.shieldHits);
      ctx.restore();
    }

    // BLACKOUT wave modifier: screen-space darkness closing in around the player
    if (this.blackout && p && p.hp > 0) {
      ctx.save();
      ctx.setTransform(this.engine.dpr, 0, 0, this.engine.dpr, 0, 0);
      const v = this.engine.worldToScreen(p.pos.x, 0.8, p.pos.z);
      const rad = Math.max(this.engine.w, this.engine.h);
      const grad = ctx.createRadialGradient(v.x, v.y, 70, v.x, v.y, rad * 0.4);
      grad.addColorStop(0, 'rgba(8,5,24,0)');
      grad.addColorStop(0.5, 'rgba(8,5,24,0.78)');
      grad.addColorStop(1, 'rgba(4,2,14,0.96)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.engine.w, this.engine.h);
      ctx.restore();
    }
  }
}
