// FOOD SURVIVOR - entities: player, enemies (AI + statuses), projectiles, pickups, companions
// Pure data + logic; all drawing lives in sprites.js
import { ARENA_R } from './engine.js';
import { xpNeeded } from './data.js';

export const dist2D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---------------- PLAYER ----------------
export class Player {
  constructor(game, charDef) {
    this.game = game;
    this.charDef = charDef;
    this.pos = { x: 0, y: 0, z: 0 };
    this.speedBase = 5.4;
    this.aim = 0;           // facing angle (rad, atan2 style on XZ)
    this.aimOverride = null;
    this.dashCd = 0;
    this.dashT = 0;
    this.dashDir = { x: 0, z: 1 };
    this.invuln = 0;
    this.hurtFlashT = 0;
    this.moveVec = { x: 0, z: 1 };
    this.upgrades = {};     // statId -> stacks
    this.runStats = {};     // shop stat boosts
    this.walkT = 0;
    this.walking = false;
    this.visBob = 0;
    this.visFlip = 1;
    this.swingT = 0;
    this.stabT = 0;         // frosty downward cone-stab anim
    this.recompute();
    this.hp = this.maxHp;
  }

  recompute() {
    const m = this.charDef.mods || {};
    const u = this.upgrades, rs = this.runStats;
    const lv = (id) => u[id] || 0;
    this.dmgMul = 1 + (m.dmg || 0) + lv('strongArm') * 0.15 + (rs.dmg || 0);
    this.atkSpeedMul = 1 + lv('swiftHands') * 0.12 + (rs.atkSpeed || 0);
    this.maxHp = 100 + (m.maxHp || 0) + lv('ironStomach') * 20;
    this.regen = lv('naturalRecovery') * 1.2;
    this.speedMul = 1 + (m.speed || 0) + lv('quickFeet') * 0.08;
    this.crit = 0.05 + lv('sharpInstincts') * 0.06 + (rs.crit || 0);
    this.xpGain = 1 + (m.xpGain || 0) + lv('luckyAppetite') * 0.15;
    this.rangeMul = 1 + lv('extendedReach') * 0.1;
    this.armor = (m.armor || 0) + lv('thickSkin') * 2;
    this.moneyGain = 1 + (m.moneyGain || 0) + lv('greedyAppetite') * 0.15;
    this.magnetMul = 1 + (rs.magnet || 0);
  }

  addUpgrade(statId) { this.upgrades[statId] = (this.upgrades[statId] || 0) + 1; this.recompute(); }

  update(dt, input) {
    const g = this.game;
    // dash
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    this.hurtFlashT = Math.max(0, this.hurtFlashT - dt);
    if (this.dashT > 0) {
      this.dashT -= dt;
      this.pos.x += this.dashDir.x * 16 * dt;
      this.pos.z += this.dashDir.z * 16 * dt;
      this.visFlip = this.dashDir.x < -0.05 ? -1 : (this.dashDir.x > 0.05 ? 1 : this.visFlip);
      this.walking = false;
      if (Math.random() < 0.7) g.ps.spawn({
        x: this.pos.x, y: 0.5, z: this.pos.z, color: '#4cd7e8',
        speed: 1, up: 0.5, life: 0.3, size: 0.5, gravity: 0, spread: 0.4,
      });
    } else {
      // move
      const mv = input.move;
      const spd = this.speedBase * this.speedMul * (g.buffs.adrenaline > 0 ? 1.4 : 1);
      if (mv.lengthSq() > 0) {
        this.moveVec.x = mv.x; this.moveVec.z = mv.z;
        this.pos.x += mv.x * spd * dt;
        this.pos.z += mv.z * spd * dt;
        // NOTE: aim is NOT set from movement — attacks always aim at the mouse
        this.walking = true;
        this.walkT += dt * 10;
        this.visBob = Math.abs(Math.sin(this.walkT)) * 0.08;
        this.visFlip = mv.x < -0.05 ? -1 : (mv.x > 0.05 ? 1 : this.visFlip);
      } else {
        this.walking = false;
        this.visBob = Math.sin(g.time * 3) * 0.03 + 0.02;
      }
    }
    // clamp arena
    const r = Math.hypot(this.pos.x, this.pos.z);
    if (r > ARENA_R - 1) { const s = (ARENA_R - 1) / r; this.pos.x *= s; this.pos.z *= s; }
    // regen
    if (this.regen > 0 && this.hp < this.maxHp && this.hp > 0) {
      this.hp = Math.min(this.maxHp, this.hp + this.regen * dt);
    }
  }

  startDash() {
    if (this.dashCd > 0 || this.dashT > 0) return;
    const g = this.game;
    const dir = (this.moveVec.x || this.moveVec.z)
      ? { x: this.moveVec.x, z: this.moveVec.z }
      : { x: Math.sin(this.aim), z: Math.cos(this.aim) };
    const d = Math.hypot(dir.x, dir.z) || 1;
    this.dashDir.x = dir.x / d; this.dashDir.z = dir.z / d;
    this.dashT = 0.18;
    this.dashCd = 2.2;
    this.invuln = Math.max(this.invuln, 0.3);
    g.audio.play('p_dash', { vol: 0.8 });
    g.rings.spawn(this.pos.x, this.pos.z, '#4cd7e8', 1.6, 0.3);
  }

  takeDamage(raw, fromPos) {
    if (this.invuln > 0 || this.hp <= 0) return false;
    const g = this.game;
    // soda shield blocks hits
    if (g.shieldActive && g.shieldHits > 0) {
      g.shieldHits--;
      g.audio.play('s_shield', { vol: 0.6 });
      g.floaters.spawn(this.pos.x, 1.5, this.pos.z, 'BLOCKED!', 'special', g.engine);
      g.ps.burst(this.pos.x, 0.8, this.pos.z, 8, { color: '#4cd7e8', speed: 3, life: 0.4, size: 0.3 });
      return false;
    }
    let dmg = (Number.isFinite(raw) ? Math.max(1, raw) : 1);
    // armor: 4% per point, capped 60%
    dmg *= 1 - Math.min(0.6, this.armor * 0.04);
    // last stand
    if (this.game.uniques.has('lastStand')) {
      const near = this.game.enemies.filter(e => e.alive && dist2D(e.pos, this.pos) < 5).length;
      if (near >= 4) dmg *= 0.7;
    }
    this.hp -= dmg;
    this.invuln = 0.45;
    this.hurtFlashT = 0.3;
    g.audio.play('p_hurt', { vol: 0.9 });
    g.floaters.spawn(this.pos.x, 1.4, this.pos.z, '-' + Math.round(dmg), 'dmg-player', g.engine);
    g.ps.burst(this.pos.x, 0.6, this.pos.z, 8, { color: '#ff5e8a', speed: 3, life: 0.4, size: 0.3 });
    g.engine.shake(0.35);
    if (this.hp <= 0) { this.hp = 0; g.onPlayerDeath(); }
    return true;
  }

  heal(v) {
    if (this.hp <= 0) return;
    this.hp = Math.min(this.maxHp, this.hp + v);
    const g = this.game;
    g.floaters.spawn(this.pos.x, 1.5, this.pos.z, '+' + Math.round(v), 'heal', g.engine);
    g.ps.burst(this.pos.x, 0.8, this.pos.z, 12, { color: '#9be24b', speed: 2, life: 0.6, size: 0.35, gravity: 2 });
  }
}

// ---------------- ENEMY ----------------
let enemyUid = 0;
export class Enemy {
  constructor(game, def, mods, elite, bossDef) {
    this.game = game;
    this.uid = ++enemyUid;
    this.def = def; this.elite = !!elite; this.bossDef = bossDef || null;
    const scale = (bossDef ? bossDef.scale : def.scale) * (elite ? 1.35 : 1);
    this.scale = scale;
    this.hp = this.maxHp = (bossDef ? bossDef.hp : def.hp) * mods.hpMul * (elite ? 3.2 : 1);
    this.dmg = (bossDef ? bossDef.dmg : def.dmg) * mods.dmgMul * (elite ? 1.35 : 1);
    this.speed = (bossDef ? bossDef.speed : def.speed) * (mods.speedMul || 1) * (elite ? 0.9 : 1);
    this.xp = (bossDef ? bossDef.xp : def.xp) * (elite ? 3 : 1);
    this.coins = (bossDef ? bossDef.coins : def.coins) * (elite ? 4 : 1) * (mods.coinsMul || 1);
    this.ai = bossDef ? bossDef.ai : def.ai;
    this.radius = 0.48 * scale;
    this.alive = true;
    this.isBoss = !!bossDef;
    this.baseSpeed = this.speed;
    this.spawnT = 0.35;    // spawn pop animation
    this.flashT = 0;
    this.kb = { x: 0, z: 0 };
    // statuses
    this.burn = null;      // {dps, t}
    this.slowT = 0; this.slowMul = 1;
    this.frozenT = 0;
    this.stunT = 0;        // banana-peel trip stun
    this.phaseT = 0; this.solid = true;
    this.aiT = Math.random() * 2;
    this.state = 'chase'; this.stateT = 0;
    this.phaseCycle = Math.random() * 3;
    // 3-phase boss system (data-driven via bossDef.phases)
    this.phase = 1;                 // current phase (1-based)
    this.transT = 0;                // phase-transition freeze timer
    this.spiralAcc = 0;             // spiral barrage rotation offset
    this.pos = { x: 0, y: 0, z: 0 };
    // BOSS KIT: status immunities + signature abilities (royal blink / leap-slam)
    if (bossDef) {
      this.freezeImmune = true;      // kings shrug off being frozen solid
      this.slowRes = 0.7;            // only 30% of any slow applies to a boss
      this.leapY = 0;                // visual height while airborne (leap-slam)
      this.tpAlpha = 1;              // visual alpha while teleporting
      this.rollT = 0;                // rolling spin visual (meatball dashes)
      const tcd = (bossDef.abilities && bossDef.abilities.teleport || [999])[0];
      const lcd = (bossDef.abilities && bossDef.abilities.leap || [999])[0];
      this.teleT = tcd < 900 ? 6 + Math.random() * 4 : Infinity;
      this.leapT = lcd < 900 ? 8 + Math.random() * 5 : Infinity;
    }
    // visuals
    this.hover = ({ grapebat: 0.5, salsa: 0.25, jelly: 0.45, golden: 0.3 })[bossDef ? this.baseTypeForBoss() : def.id] || 0;
    this.visBob = 0;
    this.visFlip = 1;
    this.visScale = scale;
    this.baseType = bossDef ? this.baseTypeForBoss() : def.id;
  }

  baseTypeForBoss() {
    const map = {
      meatballKing: 'meatball', pineappleKing: 'pineapple', broccoliGeneral: 'broccoli',
      pineappleEmperor: 'pineapple', bananaKing: 'golden',
    };
    return map[this.bossDef.id] || 'berry';
  }

  applyBurn(dps, dur) {
    const stronger = !this.burn || dps >= this.burn.dps;
    if (stronger) this.burn = { dps, t: Math.max(this.burn ? this.burn.t : 0, dur) };
    else this.burn.t = Math.max(this.burn.t, dur);
  }
  applySlow(mul, t) {
    if (this.frozenT > 0) return;
    if (this.isBoss) mul = 1 - (1 - Math.min(1, mul)) * 0.3;  // bosses: only 30% of the slow bites
    this.slowMul = Math.min(this.slowMul, mul);
    this.slowT = Math.max(this.slowT, t);
  }
  freeze(t) {
    if (this.isBoss) {
      // BOSS IMMUNITY: kings cannot be frozen — icy shards just shatter around them
      const g = this.game;
      g.audio.play('w_freeze', { vol: 0.28, throttle: 500, rate: 1.4 });
      g.ps.burst(this.pos.x, 0.8, this.pos.z, 5, { color: '#bfefff', speed: 2.6, life: 0.3, size: 0.26, gravity: 2 });
      if (Math.random() < 0.35) g.floaters.spawn(this.pos.x, 2.0, this.pos.z, 'IMMUNE', 'immune', g.engine);
      return;
    }
    this.frozenT = Math.max(this.frozenT, t);
    this.game.audio.play('w_freeze', { vol: 0.5, throttle: 150 });
    this.game.decals.spawn(this.pos.x, this.pos.z, '#bfefff', this.radius * 1.4, this.frozenT, 0.35);
  }

  update(dt, player) {
    const g = this.game;
    if (this.spawnT > 0) {
      this.spawnT -= dt;
      this.visScale = this.scale * Math.max(0.05, Math.min(1, 1 - this.spawnT / 0.35));
      return;
    }
    this.visScale = this.scale;
    this.flashT = Math.max(0, this.flashT - dt);
    // stunned by banana peels: dizzy, no movement, no attacks
    if (this.stunT > 0) {
      this.stunT -= dt;
      this.kb.x *= Math.max(0, 1 - 8 * dt); this.kb.z *= Math.max(0, 1 - 8 * dt);
      this.pos.x += this.kb.x * dt; this.pos.z += this.kb.z * dt;
      this.updateVisual(dt, 0, player);
      return;
    }
    this.slowT = Math.max(0, this.slowT - dt);
    if (this.slowT <= 0) this.slowMul = 1;
    // frozen: no movement
    if (this.frozenT > 0) {
      this.frozenT -= dt;
      this.updateVisual(dt, 0, player);
      return;
    }
    // burn DoT
    if (this.burn) {
      this.burn.t -= dt;
      this.burnAcc = (this.burnAcc || 0) + dt;
      if (this.burnAcc > 0.4) {
        this.burnAcc = 0;
        g.damageEnemy(this, this.burn.dps * 0.4, { silent: true, canCrit: false, dot: true });
      }
      if (Math.random() < 0.3) g.ps.spawn({ x: this.pos.x + (Math.random() - 0.5), y: 0.6, z: this.pos.z + (Math.random() - 0.5), color: Math.random() < 0.5 ? '#ff9d3c' : '#f43f5e', speed: 0.3, up: 2.2, life: 0.5, size: 0.3, gravity: 0.5 });
      if (this.burn.t <= 0) this.burn = null;
    }
    // jelly phase cycle
    if (this.ai === 'phase') {
      this.phaseCycle += dt;
      const cyc = this.phaseCycle % 3;
      this.solid = cyc < 1.9;
    }

    const speedMul = this.slowMul * (g.timeScale);
    const d = dist2D(this.pos, player.pos);
    let mvx = 0, mvz = 0;
    const dirx = (player.pos.x - this.pos.x) / (d || 1);
    const dirz = (player.pos.z - this.pos.z) / (d || 1);

    if (this.ai === 'chase') { mvx = dirx; mvz = dirz; }
    else if (this.ai === 'zigzag') {
      const perp = Math.sin(g.time * 4 + this.uid) * 0.8;
      mvx = dirx + -dirz * perp; mvz = dirz + dirx * perp;
    }
    else if (this.ai === 'bossRing' || this.ai === 'bossSummon' || this.ai === 'bossRage') {
      // bosses NEVER stand still: stalk the player, drift sideways, back off when too close
      if (this.state === 'leapWindup' || this.state === 'leapAir' || this.state === 'tpOut' || this.state === 'tpIn') {
        mvx = mvz = 0;
      } else {
        const strafe = Math.sin(g.time * 1.3 + this.uid) * 0.35;
        const push = d > 9 ? 0.95 : (d < 4.2 ? -0.5 : 0.4);
        mvx = dirx * push + -dirz * strafe;
        mvz = dirz * push + dirx * strafe;
      }
    }
    else if (this.ai === 'charge' || this.ai === 'bossCharge' || this.ai === 'bossDash') {
      this.stateT -= dt;
      if (this.state === 'chase') {
        mvx = dirx * 0.8; mvz = dirz * 0.8;
        const range = this.isBoss ? 9 : 6;
        if (d < range && this.stateT <= 0) { this.state = 'windup'; this.stateT = this.isBoss ? 0.7 : 0.55; }
      } else if (this.state === 'windup') {
        mvx = mvz = 0;
        if (this.stateT <= 0) {
          this.state = 'dash'; this.stateT = this.isBoss ? 0.9 : 0.45;
          this.dashVx = dirx; this.dashVz = dirz;
        }
      } else if (this.state === 'dash') {
        const bs = this.isBoss ? 10 : 12;
        mvx = this.dashVx * (bs / this.speed); mvz = this.dashVz * (bs / this.speed);
        if (Math.random() < 0.5) g.ps.spawn({ x: this.pos.x, y: 0.4, z: this.pos.z, color: '#ff5e8a', speed: 0.5, up: 0.5, life: 0.25, size: 0.4, gravity: 0 });
        if (this.isBoss) this.rollT += dt * 9;    // rolling spin visual
        if (this.stateT <= 0) {
          this.state = 'chase';
          this.stateT = this.isBoss ? 1.6 : 1.8;
          if (this.ai === 'bossDash') { this.state = 'windup'; this.stateT = 0.4; }
        }
      }
    }
    else if (this.ai === 'brute') {
      mvx = dirx; mvz = dirz;
      if (d < 2.6 && this.slamCd <= 0) { this.slamCd = 2.5; this.slamT = 0.7; }
      if (this.slamT > 0) {
        this.slamT -= dt;
        mvx *= 0.1; mvz *= 0.1;
        if (this.slamT <= 0) {
          // slam: aoe damage + ring
          g.rings.spawn(this.pos.x, this.pos.z, '#ff9d3c', 3.2, 0.35);
          g.ps.burst(this.pos.x, 0.3, this.pos.z, 16, { color: '#ff9d3c', speed: 5, life: 0.5, size: 0.5 });
          g.engine.shake(0.3);
          if (dist2D(this.pos, player.pos) < 3.2) player.takeDamage(this.dmg, this.pos);
        }
      }
      this.slamCd = Math.max(0, (this.slamCd || 0) - dt);
    }
    else if (this.ai === 'phase') { mvx = dirx; mvz = dirz; }

    // boss specials: 3-phase system (phase transitions + per-phase attack patterns)
    if (this.isBoss) {
      const bd = this.bossDef;
      // mid-transition: frozen show, sparks, no movement/attacks
      if (this.transT > 0) {
        this.transT -= dt;
        mvx = 0; mvz = 0;
        if (Math.random() < 0.65) {
          g.ps.spawn({ x: this.pos.x + (Math.random() - 0.5) * 2.4, y: 0.3 + Math.random() * 2.2, z: this.pos.z + (Math.random() - 0.5) * 2.4, color: Math.random() < 0.5 ? (bd.color || '#ff5e8a') : '#ffd93d', speed: 0.8, up: 3, life: 0.5, size: 0.4, gravity: 1 });
        }
      } else {
        const phases = bd.phases;
        if (phases && phases.length) {
          // advance to next phase when HP drops to the CURRENT phase's threshold
          if (this.phase < phases.length && this.hp / this.maxHp <= phases[this.phase - 1].hpAbove) {
            this.enterPhase();
          } else {
            const pd = phases[Math.min(this.phase, phases.length) - 1];
            this.spT = (this.spT || 0) + dt;
            if (this.spT > (pd.spIv || 8)) { this.spT = 0; this.bossSpecial(pd); }
            // SIGNATURE ABILITIES on their own cooldowns (never during a dash / transition)
            const ab = bd.abilities;
            if (ab && this.state !== 'dash' && this.state !== 'windup' && this.state !== 'leapWindup' && this.state !== 'leapAir' && this.state !== 'tpOut' && this.state !== 'tpIn') {
              this.teleT -= dt; this.leapT -= dt;
              if (this.leapT <= 0 && this.teleT > 0) {
                const cdL = ab.leap && this.phase <= ab.leap.length ? ab.leap[Math.min(this.phase, ab.leap.length) - 1] : (ab.leap ? ab.leap[ab.leap.length - 1] : 999);
                if (cdL < 900) { this.leapT = cdL * (0.85 + Math.random() * 0.3); this.startLeap(); }
                else this.leapT = 6;
              } else if (this.teleT <= 0) {
                const cdT = ab.teleport && this.phase <= ab.teleport.length ? ab.teleport[Math.min(this.phase, ab.teleport.length) - 1] : (ab.teleport ? ab.teleport[ab.teleport.length - 1] : 999);
                if (cdT < 900) { this.teleT = cdT * (0.85 + Math.random() * 0.3); this.startTeleport(); }
                else this.teleT = 6;
              }
            }
          }
        } else {
          // legacy fallback (no phases defined)
          this.spT = (this.spT || 0) + dt;
          if (bd.ai === 'bossRing' && this.spT > 4.5) {
            this.spT = 0;
            this.bossRingShot(12);
          }
          if ((bd.ai === 'bossCharge' || bd.ai === 'bossSummon' || bd.ai === 'bossRage') && this.spT > (bd.ai === 'bossRage' ? 6 : 8)) {
            this.spT = 0;
            this.bossSummon(3);
          }
        }
      }
    }

    // BOSS KIT: leap-slam + teleport movement states (run before the shared move step)
    if (this.isBoss && (this.state === 'leapWindup' || this.state === 'leapAir' || this.state === 'tpOut' || this.state === 'tpIn')) {
      const decHere = !(this.ai === 'charge' || this.ai === 'bossCharge' || this.ai === 'bossDash');
      if (decHere) this.stateT -= dt;
      if (this.state === 'leapWindup') {
        this.leapTarget = { x: player.pos.x, z: player.pos.z };
        if (Math.random() < 0.3) g.ps.spawn({ x: this.pos.x + (Math.random() - 0.5) * 1.8, y: 0.35, z: this.pos.z + (Math.random() - 0.5) * 1.8, color: this.bossDef.color || '#ff9d3c', speed: 1, up: 2.4, life: 0.35, size: 0.32, gravity: 1.5 });
        if (this.stateT <= 0) {
          this.state = 'leapAir';
          this.leapDur = 0.62;
          this.stateT = this.leapDur;
          const ldx = this.leapTarget.x - this.pos.x, ldz = this.leapTarget.z - this.pos.z;
          this.leapVx = ldx / this.leapDur; this.leapVz = ldz / this.leapDur;
          g.audio.play('p_dash', { vol: 0.7, rate: 0.6, throttle: 600 });
        }
      } else if (this.state === 'leapAir') {
        this.pos.x += this.leapVx * dt;
        this.pos.z += this.leapVz * dt;
        const q = Math.min(1, 1 - this.stateT / (this.leapDur || 0.62));
        this.leapY = Math.sin(q * Math.PI) * 3.4;
        if (this.stateT <= 0) this.landLeap();
      } else if (this.state === 'tpOut') {
        this.tpAlpha = Math.max(0.05, this.stateT / 0.38);
        if (Math.random() < 0.6) g.ps.spawn({ x: this.pos.x + (Math.random() - 0.5) * 1.6, y: 0.4 + Math.random() * 1.6, z: this.pos.z + (Math.random() - 0.5) * 1.6, color: '#c86bff', vx: 0, vz: 0, vy: 2.2, speed: 0.4, up: 2.2, life: 0.3, size: 0.3, gravity: 0 });
        if (this.stateT <= 0) {
          // royal blink: reappear on a ring around the player
          const a = Math.random() * Math.PI * 2;
          const rr = 4.5 + Math.random() * 2.5;
          let nx = player.pos.x + Math.cos(a) * rr, nz = player.pos.z + Math.sin(a) * rr;
          const nr = Math.hypot(nx, nz);
          if (nr > ARENA_R - 2) { const cs = (ARENA_R - 2) / nr; nx *= cs; nz *= cs; }
          this.pos.x = nx; this.pos.z = nz;
          this.state = 'tpIn';
          this.stateT = 0.3;
          g.rings.spawn(nx, nz, '#c86bff', 3.2, 0.45);
          g.rings.spawn(nx, nz, '#ffffff', 1.8, 0.3);
          g.ps.burst(nx, 0.5, nz, 16, { color: '#c86bff', speed: 4.5, life: 0.4, size: 0.4, up: 3, gravity: 2 });
          g.audio.play('ui_unique', { vol: 0.45, rate: 0.8, throttle: 800 });
          // phase 2+: the blink comes with a point-blank parting gift
          if (this.phase >= 2) this.bossRingShot(this.phase >= 3 ? 10 : 8);
        }
      } else if (this.state === 'tpIn') {
        this.tpAlpha = Math.min(1, 1 - this.stateT / 0.3);
        if (this.stateT <= 0) { this.tpAlpha = 1; this.state = 'chase'; this.stateT = 0.8; }
      }
    }

    // move with knockback
    const spd = this.speed * speedMul * (this.state === 'dash' ? 1 : 1);
    this.pos.x += (mvx * spd + this.kb.x) * dt;
    this.pos.z += (mvz * spd + this.kb.z) * dt;
    const kd = Math.max(0, 1 - 8 * dt);
    this.kb.x *= kd; this.kb.z *= kd;
    // clamp arena
    const r = Math.hypot(this.pos.x, this.pos.z);
    if (r > ARENA_R) { const s = ARENA_R / r; this.pos.x *= s; this.pos.z *= s; }

    this.updateVisual(dt, spd, player);
  }

  updateVisual(dt, spd, player) {
    const g = this.game;
    this.visFlip = (player.pos.x < this.pos.x) ? -1 : 1;
    this.visBob = Math.sin(g.time * 3 + this.uid) * 0.06;
  }

  hitFlash() { this.flashT = 0.08; }

  // ---------------- BOSS SIGNATURE ABILITIES ----------------
  startLeap() {
    const g = this.game;
    this.state = 'leapWindup';
    this.stateT = 0.8;
    this.leapTarget = { x: g.player.pos.x, z: g.player.pos.z };
    g.floaters.spawn(this.pos.x, 2.8, this.pos.z, 'SLAM INCOMING!', 'special', g.engine);
    g.audio.play('boss_roar', { vol: 0.55, throttle: 1200, rate: 0.8 });
    // warning ring: tracks the player during the windup, then locks where the boss will land
    g.effects.push({
      life: 0.8, maxLife: 0.8, ground: true, boss: this,
      update(dt) {
        if (this.boss && this.boss.state === 'leapWindup') {
          this.x = this.boss.leapTarget.x;
          this.z = this.boss.leapTarget.z;
        }
      },
      draw(ctx) {
        const t = this.life / this.maxLife;
        ctx.save();
        ctx.translate(this.x, this.z);
        ctx.globalAlpha = 0.35 + 0.3 * Math.sin((1 - t) * 22);
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 0.1;
        ctx.setLineDash([0.3, 0.22]);
        ctx.beginPath();
        ctx.arc(0, 0, 3.2 * (0.5 + 0.5 * t), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha *= 0.45;
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(0, 0, 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      },
    });
  }

  landLeap() {
    const g = this.game;
    const R = 3.6;
    this.leapY = 0;
    this.state = 'chase';
    this.stateT = 1.5;
    // epic landing: ground cracks + double shockwave + dust + debris
    g.decals.spawn(this.pos.x, this.pos.z, '#2a2140', 2.6, 1.4, 0.3, true);
    g.rings.spawn(this.pos.x, this.pos.z, '#ffffff', R * 0.8, 0.25);
    g.rings.spawn(this.pos.x, this.pos.z, this.bossDef.color || '#ff9d3c', R * 1.5, 0.5);
    g.ps.burst(this.pos.x, 0.3, this.pos.z, 18, { color: 'rgba(210,190,160,0.6)', speed: 6.5, life: 0.45, size: 0.5, up: 1.5, gravity: 3 });
    g.ps.burst(this.pos.x, 0.5, this.pos.z, 12, { color: this.bossDef.color || '#ff9d3c', speed: 5.5, life: 0.5, size: 0.45, up: 5, gravity: 4 });
    g.ps.burst(this.pos.x, 0.25, this.pos.z, 8, { color: '#585077', speed: 4, life: 0.6, size: 0.35, up: 4.5, gravity: 7 });
    g.engine.shake(0.8);
    g.audio.play('w_chili_boom', { vol: 0.85, rate: 0.7 });
    g.audio.play('boss_roar', { vol: 0.5, throttle: 1000 });
    // jagged ground cracks (inline slam-crack effect)
    const cracks = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
      cracks.push({ a, len: R * (0.5 + Math.random() * 0.5) });
    }
    g.effects.push({
      life: 0.7, maxLife: 0.7, ground: true, x: this.pos.x, z: this.pos.z, cracks,
      draw(ctx) {
        const t = this.life / this.maxLife;
        ctx.save();
        ctx.translate(this.x, this.z);
        ctx.globalAlpha = Math.min(1, t * 1.7);
        ctx.lineCap = 'round';
        for (const c of this.cracks) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(Math.cos(c.a) * c.len * 0.5, Math.sin(c.a) * c.len * 0.5, Math.cos(c.a) * c.len, Math.sin(c.a) * c.len);
          ctx.lineWidth = 0.16 * t + 0.03;
          ctx.strokeStyle = 'rgba(30,22,54,0.9)';
          ctx.stroke();
          ctx.lineWidth = 0.05 * t + 0.015;
          ctx.strokeStyle = 'rgba(255,180,90,' + (0.8 * t) + ')';
          ctx.stroke();
        }
        ctx.restore();
      },
    });
    // the slam itself: heavy AoE around the landing spot
    if (g.player && g.player.hp > 0 && dist2D(g.player.pos, this.pos) < R + 0.4) {
      g.player.takeDamage(this.dmg * 1.25, this.pos);
    }
  }

  startTeleport() {
    const g = this.game;
    this.state = 'tpOut';
    this.stateT = 0.38;
    this.tpAlpha = 1;
    g.floaters.spawn(this.pos.x, 2.5, this.pos.z, 'TELEPORT!', 'special', g.engine);
    g.audio.play('w_freeze', { vol: 0.5, rate: 1.3, throttle: 500 });
    g.rings.spawn(this.pos.x, this.pos.z, '#c86bff', 2.8, 0.4);
    g.ps.burst(this.pos.x, 0.6, this.pos.z, 10, { color: '#c86bff', speed: 3, life: 0.35, size: 0.35, up: 2.5, gravity: 1 });
  }

  // ---------------- 3-PHASE BOSS SYSTEM ----------------
  enterPhase() {
    const g = this.game;
    this.phase++;
    this.transT = 1.6;
    this.spT = 0;
    const pd = this.bossDef.phases[Math.min(this.phase, this.bossDef.phases.length) - 1];
    this.speed = this.baseSpeed * (pd.speedMul || 1);
    g.onBossPhase(this, this.phase, pd.label);
  }

  // runs every phase attack tick: base pattern + the phase's extra attacks
  bossSpecial(pd) {
    const g = this.game;
    const bd = this.bossDef;
    const extras = pd.extra || [];
    const p3 = this.phase >= 3;
    if (extras.length) {
      for (const ex of extras) {
        if (ex === 'ring') this.bossRingShot(p3 ? 16 : 12, this.spiralAcc);
        else if (ex === 'rain') this.bossRain(p3 ? 9 : 6);
        else if (ex === 'spiral') this.bossSpiral(p3 ? 20 : 14);
        else if (ex === 'summon') this.bossSummon(p3 ? 4 : 3);
      }
    } else if (bd.ai === 'bossRing') {
      this.bossRingShot(12);
    } else if (bd.ai === 'bossCharge' || bd.ai === 'bossSummon' || bd.ai === 'bossRage') {
      this.bossSummon(3);
    }
  }

  bossRingShot(n, off = 0) {
    const g = this.game;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + off;
      g.spawnEnemyBullet(this.pos.x, this.pos.z + 0.8, Math.cos(a) * 7, Math.sin(a) * 7, this.dmg * 0.5);
    }
    g.audio.play('boss_roar', { vol: 0.4, throttle: 1500 });
    g.rings.spawn(this.pos.x, this.pos.z, '#c86bff', 3.2, 0.35);
  }

  bossSpiral(n) {
    const g = this.game;
    this.spiralAcc += 0.42;
    for (let i = 0; i < n; i++) {
      const a = this.spiralAcc + (i / n) * Math.PI * 2;
      g.spawnEnemyBullet(this.pos.x, this.pos.z + 0.8, Math.cos(a) * 6.2, Math.sin(a) * 6.2, this.dmg * 0.45);
    }
    g.audio.play('boss_roar', { vol: 0.35, throttle: 1500, rate: 1.2 });
  }

  bossSummon(n) {
    const g = this.game;
    const bd = this.bossDef;
    if (!bd.summon) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      g.spawnEnemy(bd.summon, this.pos.x + Math.cos(a) * 2.5, this.pos.z + Math.sin(a) * 2.5, this.mods);
    }
    g.floaters.spawn(this.pos.x, 2.5, this.pos.z, 'MINIONS!', 'special', g.engine);
    g.audio.play('boss_roar', { vol: 0.5, throttle: 2000 });
  }

  // SPIKE RAIN: warning rings on the ground, then spikes slam down from the sky
  bossRain(n) {
    const g = this.game;
    const p = g.player;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 4.2;
      const tx = Math.max(-ARENA_R + 2, Math.min(ARENA_R - 2, p.pos.x + Math.cos(a) * r));
      const tz = Math.max(-ARENA_R + 2, Math.min(ARENA_R - 2, p.pos.z + Math.sin(a) * r));
      // warning ring FX on the ground (dashed red ring, shrinks as the spike falls)
      g.effects.push({
        x: tx, z: tz, life: 0.6, maxLife: 0.6, ground: true,
        draw(ctx) {
          const t = this.life / this.maxLife;
          ctx.save();
          ctx.translate(this.x, this.z);
          ctx.globalAlpha = 0.4 + 0.35 * Math.sin((1 - t) * 20);
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 0.09;
          ctx.setLineDash([0.24, 0.16]);
          ctx.beginPath();
          ctx.arc(0, 0, 0.9 * (0.45 + 0.55 * t), 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        },
      });
      const dmg = this.dmg * 0.6;
      g.projectiles.push(new Projectile(g, {
        owner: 'enemy', type: 'meteor', x: tx, y: 9, z: tz,
        vx: 0, vz: 0, vy: -14, gravity: 2,
        dmg, life: 1.3, radius: 0.42,
        onDeath: (mx, mz, natural) => {
          // impact: spiky burst + proximity hit (only on actual ground impact)
          g.ps.burst(mx, 0.3, mz, 12, { color: '#ff5e8a', speed: 5, life: 0.4, size: 0.4, up: 4, gravity: 5 });
          g.ps.burst(mx, 0.2, mz, 6, { color: '#585077', speed: 3, life: 0.5, size: 0.35, up: 3, gravity: 7 });
          g.rings.spawn(mx, mz, '#f43f5e', 1.5, 0.28);
          if (!natural && g.player && g.player.hp > 0 && dist2D(g.player.pos, { x: mx, z: mz }) < 1.5) {
            g.player.takeDamage(dmg, { x: mx, z: mz });
          }
        },
      }));
    }
    g.audio.play('boss_roar', { vol: 0.45, throttle: 1500, rate: 0.9 });
  }
}

// ---------------- PROJECTILE ----------------
let projUid = 0;
export class Projectile {
  constructor(game, opts) {
    this.game = game;
    this.uid = ++projUid;
    this.type = opts.type;
    this.owner = opts.owner || 'player';
    this.pos = { x: opts.x, y: opts.y !== undefined ? opts.y : 0.5, z: opts.z };
    this.vx = opts.vx; this.vz = opts.vz;
    this.vy = opts.vy || 0;
    this.gravity = opts.gravity || 0;
    this.dmg = opts.dmg;
    this.pierce = opts.pierce || 0;
    this.bounces = opts.bounces || 0;
    this.life = opts.life || 3;
    this.radius = opts.radius || 0.35;
    this.target = opts.target || null;     // enemy ref (homing) / player
    this.onDeath = opts.onDeath || null;   // fn(x, z)
    this.onHit = opts.onHit || null;       // fn(enemy)
    this.canCrit = opts.canCrit !== false;
    this.hits = new Set();
    this.rehit = opts.rehit || 0;        // seconds before the SAME enemy can be hit again (rolling weapons)
    this.lastHit = this.rehit > 0 ? {} : null;
    this.age = 0;
    this.spin = opts.spin || 0;
    this.onRicochet = opts.onRicochet || null; // fired when the pizza disc bounces off the arena rim
    this.riseSafe = !!opts.riseSafe;   // ignore enemy hits while flying upward (lobbed slams)
    this.explosive = !!opts.explosive; // red explosive arrow (cheese crossbow unique)
    this.hitGround = false;
    this.trailColor = opts.trailColor || null;
    this.alive = true;
  }

  update(dt) {
    const g = this.game;
    this.life -= dt;
    this.age += dt;
    if (this.life <= 0) { this.kill(true); return; }

    if (this.type === 'boomerang') {
      // out then return to player
      this.retT = (this.retT || 0) + dt;
      if (this.retT < 0.8) {
        // decelerate outward
        this.pos.x += this.vx * dt * (1 - this.retT / 0.8);
        this.pos.z += this.vz * dt * (1 - this.retT / 0.8);
      } else {
        const p = g.player.pos;
        const dx = p.x - this.pos.x, dz = p.z - this.pos.z;
        const d = Math.hypot(dx, dz) || 1;
        const sp = 13;
        this.pos.x += (dx / d) * sp * dt;
        this.pos.z += (dz / d) * sp * dt;
        if (d < 0.8) { this.kill(); return; }
      }
    } else {
      this.vy -= this.gravity * dt;
      this.pos.x += this.vx * dt;
      this.pos.y += this.vy * dt;
      this.pos.z += this.vz * dt;
    }

    // lobbed explodes on ground
    if (this.gravity > 0 && this.pos.y <= 0.25 && this.vy < 0) { this.kill(); return; }

    // PIZZA CUTTER: the rolling disc RICOCHETS off the arena rim instead of dying there
    if (this.type === 'pizza') {
      const rim = ARENA_R - 1.2;
      const rr2 = Math.hypot(this.pos.x, this.pos.z);
      if (rr2 > rim) {
        const nx = this.pos.x / (rr2 || 1), nz = this.pos.z / (rr2 || 1);
        const dot = this.vx * nx + this.vz * nz;
        if (dot > 0) {
          this.vx -= 2 * dot * nx;
          this.vz -= 2 * dot * nz;
          this.pos.x = nx * rim;
          this.pos.z = nz * rim;
          this.bounces -= 1;
          if (this.onRicochet) this.onRicochet();
          if (this.bounces < 0) { this.kill(); return; }
        }
      }
    }

    // trail
    if (this.trailColor && Math.random() < 0.8) {
      g.ps.spawn({ x: this.pos.x, y: this.pos.y, z: this.pos.z, color: this.trailColor, speed: 0.2, up: 0.2, life: 0.25, size: 0.28, gravity: 0, spread: 0.3 });
    }

    if (this.owner === 'player') this.checkHitsEnemies();
    else this.checkHitPlayer();
  }

  checkHitsEnemies() {
    const g = this.game;
    for (const e of g.enemies) {
      if (!e.alive || e.spawnT > 0) continue;
      if (this.rehit > 0) {
        // rolling weapons re-grate the same enemy after a short window
        if (this.age - (this.lastHit[e.uid] !== undefined ? this.lastHit[e.uid] : -99) < this.rehit) continue;
      } else if (this.hits.has(e.uid)) continue;
      if (this.riseSafe && this.vy > 0 && this.pos.y > 0.7) continue; // still flying up
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z;
      const rr = e.radius + this.radius;
      if (dx * dx + dz * dz < rr * rr && this.pos.y < 1.6 + e.radius) {
        if (this.rehit > 0) this.lastHit[e.uid] = this.age;
        else this.hits.add(e.uid);
        if (this.onHit) this.onHit(e);
        g.damageEnemy(e, this.dmg, { canCrit: this.canCrit, kbDir: { x: this.vx, z: this.vz } });
        if (this.rehit > 0) {
          // rolling weapons keep rolling straight through the crowd (bounces are saved for the walls)
        }
        else if (this.pierce > 0) { this.pierce--; }
        else if (this.bounces > 0) {
          this.bounces--;
          // reflect to nearest other enemy
          const others = g.enemies.filter(o => o.alive && !this.hits.has(o.uid));
          if (others.length) {
            others.sort((a, b) => dist2D(a.pos, this.pos) - dist2D(b.pos, this.pos));
            const t = others[0];
            const dx2 = t.pos.x - this.pos.x, dz2 = t.pos.z - this.pos.z;
            const d = Math.hypot(dx2, dz2) || 1;
            const sp = Math.hypot(this.vx, this.vz);
            this.vx = (dx2 / d) * sp; this.vz = (dz2 / d) * sp;
            this.life = Math.max(this.life, 0.8);
          } else { this.kill(); return; }
        }
        else { this.kill(); return; }
      }
    }
  }

  checkHitPlayer() {
    const g = this.game;
    const p = g.player;
    const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z;
    const rr = 0.55 + this.radius;
    if (dx * dx + dz * dz < rr * rr && this.pos.y < 1.6) {
      p.takeDamage(this.dmg, this.pos);
      this.kill();
    }
  }

  kill(natural = false) {
    if (!this.alive) return;
    this.alive = false;
    if (this.onDeath) this.onDeath(this.pos.x, this.pos.z, natural);
  }
}

// ---------------- PICKUP ----------------
export class Pickup {
  constructor(game, kind, x, z, value) {
    this.game = game;
    this.kind = kind;
    this.value = value;
    this.pos = { x: x + (Math.random() - 0.5) * 0.6, y: 0.35, z: z + (Math.random() - 0.5) * 0.6 };
    this.vy = 2 + Math.random() * 2;
    this.t = 0;
    this.alive = true;
    this.magnetR = 3.4;
  }
  update(dt) {
    const g = this.game;
    const p = g.player;
    this.t += dt;
    // magnet
    const d = dist2D(this.pos, p.pos);
    const magnetR = this.magnetR * p.magnetMul * (g.uniques.has('companion') ? 1.1 : 1);
    if (d < magnetR || this.kind === 'coin' && d < magnetR * 1.2) {
      const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z;
      const dd = Math.max(0.3, d);
      const pull = 7 + (magnetR - d) * 2;
      this.pos.x += (dx / dd) * pull * dt;
      this.pos.z += (dz / dd) * pull * dt;
    }
    this.vy -= 8 * dt;
    this.pos.y += this.vy * dt;
    if (this.pos.y < 0.3) { this.pos.y = 0.3; this.vy = 0; }
    if (d < 0.8) { this.collect(); }
  }
  collect() {
    if (!this.alive) return;
    this.alive = false;
    const g = this.game;
    const p = g.player;
    if (this.kind === 'coin') {
      const amt = Math.max(1, Math.round(this.value * p.moneyGain));
      g.run.money += amt;
      if (g.run.stats) g.run.stats.coins += amt;   // DAILY MENU tracker
      g.audio.play('p_coin', { vol: 0.55, throttle: 60 });
    } else if (this.kind === 'xp') {
      g.addXp(Math.max(1, Math.round(this.value * p.xpGain)));
      g.audio.play('p_gem', { vol: 0.4, throttle: 80 });
    } else if (this.kind === 'heart') {
      p.heal(p.maxHp * 0.15);
      g.audio.play('p_heal', { vol: 0.7 });
    } else if (this.kind === 'gemDrop') {
      g.run.gemsEarned += this.value;
      g.audio.play('p_gem', { vol: 0.8 });
      g.floaters.spawn(this.pos.x, 1.2, this.pos.z, '+' + this.value + ' GEM', 'special', g.engine);
    }
    g.ps.burst(this.pos.x, 0.5, this.pos.z, 6, { color: this.kind === 'coin' ? '#ffd93d' : '#9be24b', speed: 2, life: 0.35, size: 0.3 });
  }
}

// ---------------- COMPANIONS (drone / turret / pet) ----------------
export class Companion {
  constructor(game, kind, opts = {}) {
    this.game = game;
    this.kind = kind;
    this.pos = { x: game.player.pos.x, y: 1, z: game.player.pos.z };
    this.cd = 0;
    this.stats = opts.stats;
    this.weaponSlot = opts.slot !== undefined ? opts.slot : null;
    this.life = opts.life || Infinity;
    this.angle = Math.random() * 6;
    this.aimAng = 0;
    this.alive = true;
  }
  // -25% damage / -30% attack speed while its weapon slot is not the active one
  slotPenalty() {
    const g = this.game;
    return this.weaponSlot !== null && g.activeSlot !== this.weaponSlot;
  }
  update(dt) {
    const g = this.game;
    const p = g.player;
    this.life -= dt;
    if (this.life <= 0) { this.destroy(); return; }
    this.cd -= dt;
    if (this.kind === 'drone' || this.kind === 'pet') {
      this.angle += dt * 1.6;
      const orbitR = this.kind === 'pet' ? 1.9 : 1.5;
      const tx = p.pos.x + Math.cos(this.angle) * orbitR;
      const tz = p.pos.z + Math.sin(this.angle) * orbitR;
      this.pos.x += (tx - this.pos.x) * Math.min(1, 8 * dt);
      this.pos.z += (tz - this.pos.z) * Math.min(1, 8 * dt);
      this.pos.y = 1.1 + Math.sin(g.time * 4) * 0.12;
      // shoot nearest
      if (this.cd <= 0) {
        const t = g.nearestEnemy(this.pos, this.stats.range);
        if (t) {
          this.cd = this.stats.cd * (this.slotPenalty() ? 1.3 : 1);
          const dx = t.pos.x - this.pos.x, dz = t.pos.z - this.pos.z;
          const d = Math.hypot(dx, dz) || 1;
          g.projectiles.push(new Projectile(g, {
            type: 'droneShot', x: this.pos.x, y: this.pos.y, z: this.pos.z,
            vx: (dx / d) * 16, vz: (dz / d) * 16, dmg: this.stats.dmg * (this.slotPenalty() ? 0.75 : 1), life: 1.2, radius: 0.3,
            trailColor: '#9be24b',
          }));
          g.audio.play('w_drone', { vol: 0.5, throttle: 80 });
        }
      }
    } else if (this.kind === 'turret') {
      this.pos.y = 0;
      const t = g.nearestEnemy(this.pos, this.stats.range);
      if (t) {
        this.aimAng = Math.atan2(t.pos.x - this.pos.x, t.pos.z - this.pos.z);
        if (this.cd <= 0) {
          this.cd = this.stats.fireCd * (this.slotPenalty() ? 1.3 : 1);
          const dx = t.pos.x - this.pos.x, dz = t.pos.z - this.pos.z;
          const d = Math.hypot(dx, dz) || 1;
          g.projectiles.push(new Projectile(g, {
            type: 'turretShot', x: this.pos.x, y: 0.4, z: this.pos.z,
            vx: (dx / d) * 15, vz: (dz / d) * 15, dmg: this.stats.dmg * (this.slotPenalty() ? 0.75 : 1), life: 1, radius: 0.3,
          }));
          g.audio.play('w_mg', { vol: 0.4, throttle: 100 });
        }
      }
      if (this.life < 1 && Math.random() < 0.3) g.ps.spawn({ x: this.pos.x, y: 0.3, z: this.pos.z, color: '#8a5a2b', speed: 1, up: 1.5, life: 0.4, size: 0.3 });
    }
  }
  destroy() { this.alive = false; }
}
