// FOOD SURVIVOR - wave director: spawning, wave types, offers, scaling
import { WAVE_TYPES, CHAPTERS } from './data.js';
import { ARENA_R } from './engine.js';
import { dist2D } from './entities.js';
import { shuffle } from './data.js';

export class Director {
  constructor(game) {
    this.game = game;
    this.waveDef = null;
    this.timer = 0;
    this.spawnAcc = 0;
    this.budget = 0;
    this.active = false;
    this.boss = null;
  }

  startWave(waveDef, waveIndex) {
    const g = this.game;
    this.waveDef = waveDef;
    this.waveIndex = waveIndex;
    this.active = true;
    this.boss = null;
    const chapter = g.run.chapterDef;
    const diffScale = chapter.endless
      ? 1 + waveIndex * 0.15 + Math.pow(waveIndex, 1.3) * 0.02
      : 1 + waveIndex * 0.26 + Math.pow(waveIndex, 1.2) * 0.018;
    // random wave modifier event (Rush Hour / Blackout / Gold Rush)
    const wm = waveDef.modifier || null;
    this.mods = {
      hpMul: chapter.hpMul * diffScale * waveDef.hpMul,
      dmgMul: chapter.dmgMul * (1 + waveIndex * 0.05) * waveDef.dmgMul,
      speedMul: (waveDef.speedMul || 1) * (wm && wm.speedMul ? wm.speedMul : 1),
      coinsMul: (waveDef.coinsMul || 1) * (wm && wm.coinsMul ? wm.coinsMul : 1),
      eliteChance: chapter.eliteChance || 0,
    };
    // Blackout: dim the whole arena while this wave runs
    g.blackout = !!(wm && wm.vision);
    this.rateMul = (wm && wm.rateMul) || 1;
    if (waveDef.boss) {
      // boss wave
      this.timer = 9999;
      const bossDef = waveDef.boss;
      this.boss = g.spawnEnemy(g.bossBaseType(bossDef), 0, -13, this.mods, false, bossDef);
      g.onBossSpawn(this.boss);
    } else {
      this.timer = waveDef.duration;
      this.budget = waveDef.duration * waveDef.rate * this.rateMul * (1 + waveIndex * 0.16);
    }
  }

  poolFor() {
    const g = this.game;
    const chapter = g.run.chapterDef;
    let pool = this.waveDef.pool.filter(id => chapter.pool.includes(id));
    if (pool.length === 0) pool = this.waveDef.pool;
    return pool;
  }

  update(dt) {
    if (!this.active) return;
    const g = this.game;
    if (this.waveDef.boss) {
      // boss wave: trickle minions
      if (this.boss && this.boss.alive) {
        this.spawnAcc += dt;
        const iv = 3.5;
        if (this.spawnAcc > iv) {
          this.spawnAcc = 0;
          if (g.enemies.filter(e => e.alive).length < 12) {
            const pool = this.poolFor();
            g.spawnEnemy(pool[(Math.random() * pool.length) | 0], ...this.spawnPos(), this.mods);
          }
        }
        // boss dead → chapter victory
      } else if (this.boss && !this.boss.alive) {
        this.endWave();
      }
      return;
    }
    this.timer -= dt;
    // spawning
    if (this.budget > 0 && this.timer > 0) {
      const alive = g.enemies.filter(e => e.alive).length;
      const cap = this.waveDef.rateMax || 30;
      this.spawnAcc += dt * this.waveDef.rate * (1 + this.waveIndex * 0.12);
      while (this.spawnAcc >= 1 && this.budget > 0 && alive < cap) {
        this.spawnAcc -= 1;
        this.budget--;
        const pool = this.poolFor();
        const id = pool[(Math.random() * pool.length) | 0];
        let elite = Math.random() < this.mods.eliteChance;
        if (this.waveDef.elites && (this.waveDef.elitesSpawned || 0) < this.waveDef.elites) {
          elite = true;
          this.waveDef.elitesSpawned = (this.waveDef.elitesSpawned || 0) + 1;
        }
        const [x, z] = this.spawnPos();
        g.spawnEnemy(id, x, z, this.mods, elite);
      }
    }
    if (this.timer <= 0 && this.budget <= 0) {
      this.endWave();
    }
    // timer end: stop spawning, let remaining budget poof
    if (this.timer <= 0) {
      // kill remaining enemies with poof (no drops)
      for (const e of g.enemies) {
        if (e.alive && !e.isBoss) e.poofKill = true;
      }
      this.endWave();
    }
  }

  spawnPos() {
    const g = this.game;
    const a = Math.random() * Math.PI * 2;
    const r = 20 + Math.random() * 7;
    let x = g.player.pos.x + Math.cos(a) * r;
    let z = g.player.pos.z + Math.sin(a) * r;
    const rr = Math.hypot(x, z);
    if (rr > ARENA_R - 2) { const s = (ARENA_R - 2) / rr; x *= s; z *= s; }
    return [x, z];
  }

  endWave() {
    if (!this.active) return;
    this.active = false;
    this.game.blackout = false;
    this.game.onWaveCleared();
  }
}

// 3 random wave offers (never the same twice in one screen)
export function makeWaveOffers(game, chapterDef, waveIndex) {
  let pool = WAVE_TYPES.slice();
  if (chapterDef.endless) {
    // late endless unlocks everything; early endless keeps it tame
    pool = pool.filter(w => w.difficulty <= 2 || waveIndex > 8);
  }
  const offers = shuffle(pool).slice(0, 3);
  return offers;
}

// boss wave for chapter final
export function bossWaveFor(chapterDef) {
  return {
    id: 'boss', name: chapterDef.endless ? 'FINALE' : 'BOSS FIGHT',
    color: '#F43F5E', icon: 'crown', difficulty: 3, boss: true,
    desc: 'The floor boss approaches. Survive and defeat it!',
    risk: 'Deadly', duration: 0, coins: 40, xpBonus: 25,
    hpMul: 1, dmgMul: 1,
    pool: chapterDef.pool, rate: 0.4, rateMax: 8,
  };
}
