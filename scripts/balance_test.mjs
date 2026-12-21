// FOOD SURVIVOR - balance harness: runs the REAL weapon fire code headless (no DOM)
// and measures single-target + crowd DPS for every primary weapon.
// The results feed the lobby stat bars (UI.WSIM in game/screens.js) and drive
// buff/nerf decisions (e.g. the melon minigun rework).
//
// Usage:  node scripts/balance_test.mjs [simSeconds]
import { PRIMARIES } from '../game/data.js';
import { WeaponInst } from '../game/weapons.js';
import { Enemy } from '../game/entities.js';

const SIM_T = Number(process.argv[2] || 30);
const DT = 1 / 60;
const CRIT = 0.05; // base player crit chance, same as the real game

function makeDummy(x, z) {
  const def = { id: 'berry', hp: 1e12, speed: 0, dmg: 0, xp: 0, coins: 0, scale: 1, ai: 'chase' };
  const e = new Enemy(null, def, { hpMul: 1, dmgMul: 1 }, false, null);
  e.pos.x = x; e.pos.z = z;
  e.spawnT = 0; // fully spawned
  return e;
}

function makeGame(enemies) {
  const g = {
    time: 0,
    player: null,
    enemies,
    projectiles: [],
    companions: [],
    effects: [],
    tornadoes: [], peels: [], frostWaves: [], icePatches: [], firePatches: [],
    pickups: [],
    ps: { spawn() {}, burst() {} },
    rings: { spawn() {} },
    decals: { spawn() {} },
    floaters: { spawn() {} },
    audio: { play() {}, loop() { return 1; }, stopLoop() {} },
    engine: { shake() {} },
    uniques: new Set(),
    buffs: { adrenaline: 0, berserk: false },
    activeSlot: 0,
    wLevel: () => 1,
    isEvolved: () => false,
    mouseWorld: { x: 6, z: 0 },
    blackout: false,
    state: 'playing',
    totalDamage: 0,
    damageEnemy(e, amount, opts = {}) {
      if (!e.alive || e.spawnT > 0) return;
      let dmg = amount;
      if ((opts.canCrit !== false) && Math.random() < this.player.crit) dmg *= 2;
      e.hp -= dmg;
      this.totalDamage += dmg;
    },
    explode(x, z, aoe, dmg, opts = {}) {
      for (const e of this.enemies) {
        if (!e.alive || e.spawnT > 0) continue;
        const d = Math.hypot(e.pos.x - x, e.pos.z - z);
        if (d < aoe + e.radius) {
          const falloff = 1 - Math.max(0, (d - aoe * 0.4)) / aoe * 0.5;
          this.damageEnemy(e, dmg * Math.max(0.5, falloff), { canCrit: false, kbDir: { x: e.pos.x - x, z: e.pos.z - z }, kb: 6 });
          if (opts.flashpoint || opts.burnHit) e.applyBurn(opts.burnDps || 5, 2.2);
        }
      }
    },
    shieldOn() {}, shieldOff() {},
    nearestEnemy(pos, range) {
      let best = null, bd = Infinity;
      for (const e of this.enemies) {
        if (!e.alive || e.spawnT > 0) continue;
        const d = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z);
        if (d < bd && d <= (range || 99)) { bd = d; best = e; }
      }
      return best;
    },
  };
  g.player = {
    pos: { x: 0, y: 0, z: 0 },
    aim: 0, visAim: 0,
    hp: 100, maxHp: 100,
    dmgMul: 1, atkSpeedMul: 1, crit: CRIT, rangeMul: 1,
    swingT: 0, stabT: 0, recoilT: 0,
    walking: false, walkT: 0, visBob: 0, visFlip: 1,
    upgrades: {}, runStats: {},
    magnetMul: 1, moneyGain: 1, xpGain: 1,
    takeDamage() {}, heal() {},
  };
  return g;
}

// mirrors Game.tryFire (the real firing gate)
function tryFire(g, w, held) {
  w.held = !!held;
  if (!held) return;
  const s = w.stats();
  if (w.def.id === 'banana') {
    if (w.charge < 0 && w.timer <= 0) w.charge = 0;
    return;
  }
  if (w.charge >= 0 || w.timer > 0) return;
  w.trigger(s);
}

function simWeapon(def, layout) {
  const g = makeGame(layout.enemies.map(p => makeDummy(p.x, p.z)));
  // aim at the pack center
  const cx = layout.aim.x, cz = layout.aim.z;
  g.mouseWorld = { x: cx, z: cz };
  g.player.aim = Math.atan2(cx, cz);
  const w = new WeaponInst(g, def, 0);
  let t = 0;
  let burnAcc = new Map();
  while (t < SIM_T) {
    // banana: hold while charging, release at full charge, then re-hold after cd
    let held = true;
    if (def.id === 'banana') {
      const s = w.stats();
      if (w.charge >= 0 && w.charge >= s.charge) held = false; // release to fire
    }
    tryFire(g, w, held);
    w.update(DT);
    for (const pr of g.projectiles) if (pr.alive) pr.update(DT);
    g.projectiles = g.projectiles.filter(p => p.alive);
    // burn DoT exactly like Enemy.update (0.4s chunks, no crit)
    for (const e of g.enemies) {
      if (!e.alive) continue;
      if (e.burn) {
        e.burn.t -= DT;
        const acc = (burnAcc.get(e) || 0) + DT;
        if (acc > 0.4) { g.damageEnemy(e, e.burn.dps * 0.4, { silent: true, canCrit: false, dot: true }); burnAcc.set(e, 0); }
        else burnAcc.set(e, acc);
        if (e.burn.t <= 0) e.burn = null;
      }
    }
    t += DT;
    g.time = t;
  }
  return g.totalDamage / SIM_T;
}

// ---------- scenarios ----------
// single: one dummy at ~60% of the weapon's range (melee/spin weapons get close range)
// crowd: 5 dummies in a ring (radius 1.7) centered at ~60% range
const results = {};
for (const w of PRIMARIES) {
  const s = w.stats;
  const dist = Math.min(6, (s.range || 3) * 0.62);
  const center = { x: dist, z: 0 };
  const single = [{ x: center.x, z: center.z }];
  const crowd = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    crowd.push({ x: center.x + Math.sin(a) * 1.7, z: center.z + Math.cos(a) * 1.7 });
  }
  const avg = (n, fn) => { let acc = 0; for (let i = 0; i < n; i++) acc += fn(); return acc / n; };
  const d1 = avg(3, () => simWeapon(w, { enemies: single, aim: center }));
  const d5 = avg(3, () => simWeapon(w, { enemies: crowd, aim: center }));
  results[w.id] = { single: +d1.toFixed(1), crowd: +d5.toFixed(1) };
}

console.log('\n=== FOOD SURVIVOR DPS HARNESS (base weapons, crit 5%, ' + SIM_T + 's sim) ===');
console.log('weapon         |  single DPS | crowd DPS (5 in ring)');
console.log('---------------|-------------|----------------------');
for (const [id, r] of Object.entries(results)) {
  console.log(id.padEnd(15) + '| ' + String(r.single).padStart(10) + ' | ' + String(r.crowd).padStart(12));
}
console.log('\nWSIM table for game/screens.js:');
console.log('static WSIM = ' + JSON.stringify(results) + ';');
