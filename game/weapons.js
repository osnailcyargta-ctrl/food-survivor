// FOOD SURVIVOR - weapon system: per-weapon attack behaviors + unique skill effects
// Attacks are MANUAL: player aims with the mouse, LMB fires the primary, RMB the secondary.
// The weapon NOT in use (not the active slot) suffers -25% damage and -30% attack speed.
import { Projectile, Companion, dist2D } from './entities.js';
import { WEAPON_EVOLUTIONS } from './data.js';

const INKC = '#2A2140';
// local sprite helpers (mirror sprites.js style for FX drawing)
function wfc(ctx, x, y, r, fill, w = 0.05) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  if (w) { ctx.lineWidth = w; ctx.strokeStyle = INKC; ctx.stroke(); }
}
function wrr(ctx, x, y, w2, h2, r, fill, ow = 0.05) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w2, h2, r); else ctx.rect(x, y, w2, h2);
  ctx.fillStyle = fill; ctx.fill();
  if (ow) { ctx.lineWidth = ow; ctx.strokeStyle = INKC; ctx.stroke(); }
}

// 2D effect objects (life-managed, drawn inside world transform)
export function tempFX(game, fx) {
  fx.maxLife = fx.life;
  game.effects.push(fx);
}
export function updateEffects(game, dt) {
  const list = game.effects;
  for (let i = list.length - 1; i >= 0; i--) {
    const f = list[i];
    f.life -= dt;
    if (f.life <= 0) { list.splice(i, 1); continue; }
    if (f.update) f.update(dt);
  }
}

// white-hot explosion core flash
export function FlashFX(x, z, r) {
  return {
    x, z, r, life: 0.16, ground: false,
    draw(ctx) {
      const t = this.life / this.maxLife;
      const rr = this.r * (1.5 - t * 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(this.x, this.z - 0.35, 0, this.x, this.z - 0.35, rr);
      g.addColorStop(0, 'rgba(255,255,244,' + (0.95 * t) + ')');
      g.addColorStop(0.45, 'rgba(255,228,140,' + (0.55 * t) + ')');
      g.addColorStop(1, 'rgba(255,170,70,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(this.x, this.z - 0.35, rr, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
  };
}

// soft rising smoke puffs (normal blending, drawn above entities)
export function SmokeFX(x, z, r) {
  const puffs = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.random() * Math.PI * 2;
    puffs.push({
      dx: Math.cos(a) * r * 0.38 * Math.random(),
      dz: Math.sin(a) * r * 0.2 * Math.random(),
      r: r * (0.2 + Math.random() * 0.16),
      v: 0.8 + Math.random() * 0.9,
      ph: Math.random() * 6,
    });
  }
  return {
    x, z, r, life: 0.75, ground: false, puffs,
    draw(ctx) {
      const t = this.life / this.maxLife;
      ctx.save();
      for (const p of this.puffs) {
        const rise = (1 - t) * 1.2 * p.v;
        const rr = p.r * (0.55 + (1 - t) * 1.05);
        ctx.globalAlpha = t * 0.42;
        ctx.fillStyle = '#585077';
        ctx.beginPath();
        ctx.ellipse(
          this.x + p.dx + Math.sin((1 - t) * 3 + p.ph) * 0.18,
          this.z - rise - p.dz, rr, rr * 0.72, 0, 0, Math.PI * 2
        );
        ctx.fill();
      }
      ctx.restore();
    },
  };
}

// muzzle star-flash for guns
export function MuzzleFX(x, z, ang, color = '#ffd93d', size = 0.5) {
  return {
    x, z, ang, color, size, life: 0.09, ground: false,
    draw(ctx) {
      const t = this.life / this.maxLife;
      const a = Math.atan2(Math.cos(this.ang), Math.sin(this.ang));
      ctx.save();
      ctx.translate(this.x, this.z - 0.45);
      ctx.rotate(a);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = t;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(this.size * 1.5, -this.size * 0.5 * t);
      ctx.lineTo(this.size * 2.0, 0);
      ctx.lineTo(this.size * 1.5, this.size * 0.5 * t);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff7e8';
      ctx.beginPath(); ctx.arc(this.size * 0.5, 0, this.size * 0.45 * t, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
  };
}

// sweeping arc slash flash on the ground (rotating crescent + speed lines)
export function SlashFX(x, z, ang, range, arc, color) {
  return {
    x, z, ang, range, arc, color, life: 0.18, ground: true,
    draw(ctx) {
      const t = this.life / this.maxLife;   // 1 -> 0
      const q = 1 - t;                       // 0 -> 1 sweep progress
      const r = this.range * (0.72 + q * 0.3);
      const a0 = Math.atan2(Math.cos(this.ang), Math.sin(this.ang)) - this.arc / 2;
      ctx.save();
      ctx.translate(this.x, this.z);
      ctx.globalCompositeOperation = 'lighter';
      const sweep = this.arc * (0.6 + q * 0.4);
      const start = a0 + (this.arc - sweep) * q * 0.7;
      const grad = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.72, this.color);
      grad.addColorStop(1, 'rgba(255,255,255,0.9)');
      ctx.globalAlpha = t * 0.95;
      ctx.beginPath();
      ctx.arc(0, 0, r, start, start + sweep);
      ctx.arc(0, 0, r * (0.52 + q * 0.2), start + sweep, start, true);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      // bright leading edge
      ctx.globalAlpha = t;
      ctx.strokeStyle = '#fff7e8';
      ctx.lineWidth = 0.09;
      ctx.beginPath();
      ctx.arc(0, 0, r, start + sweep * 0.15, start + sweep * 0.95);
      ctx.stroke();
      // speed lines
      ctx.globalAlpha = t * 0.55;
      ctx.lineWidth = 0.045;
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.5 + i * 0.17), start + 0.1, start + sweep - 0.1);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}

// jagged icy ground cracks radiating from an impact (stab / slam) - chunky cartoon cracks
export function CrackFX(x, z, r) {
  const cracks = [];
  const n = 7 + ((Math.random() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const segs = 3 + ((Math.random() * 2) | 0);
    const pts = [];
    let px = 0, pz = 0, aa = a;
    for (let s2 = 0; s2 < segs; s2++) {
      const len = r * (0.2 + Math.random() * 0.14) * (1 - (s2 / segs) * 0.45);
      aa += (Math.random() - 0.5) * 1.1;
      px += Math.cos(aa) * len;
      pz += Math.sin(aa) * len;
      pts.push([px, pz]);
    }
    cracks.push({ pts, w: 0.8 + Math.random() * 0.6 });
    // short branch crack for jaggedness
    if (Math.random() < 0.6 && pts.length >= 2) {
      const [bx, bz] = pts[1];
      const ba = Math.atan2(bz, bx) + (Math.random() - 0.5) * 1.6;
      const bl = r * (0.1 + Math.random() * 0.1);
      cracks.push({ pts: [[bx, bz], [bx + Math.cos(ba) * bl, bz + Math.sin(ba) * bl]], w: 0.4, branch: true });
    }
  }
  return {
    x, z, r, life: 0.7, ground: true, cracks,
    draw(ctx) {
      const t = this.life / this.maxLife;
      ctx.save();
      ctx.translate(this.x, this.z);
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const c of this.cracks) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (const [px, pz] of c.pts) ctx.lineTo(px, pz);
        // dark groove
        ctx.lineWidth = (c.branch ? 0.06 : 0.17) * (0.5 + c.w * 0.5) * t + 0.035;
        ctx.strokeStyle = 'rgba(30,22,54,0.9)';
        ctx.stroke();
        // icy glow inside the groove
        ctx.lineWidth = (c.branch ? 0.03 : 0.07) * t + 0.02;
        ctx.strokeStyle = 'rgba(190,240,255,' + (0.95 * t) + ')';
        ctx.stroke();
      }
      // frost ring at the impact center
      ctx.globalAlpha = t * 0.55;
      ctx.fillStyle = 'rgba(190,240,255,0.4)';
      ctx.beginPath();
      ctx.ellipse(0, 0, this.r * 0.42, this.r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  };
}

// piercing thrust flash
export function ThrustFX(x, z, ang, reach) {
  return {
    x, z, ang, reach, life: 0.18, ground: false,
    draw(ctx) {
      const t = this.life / this.maxLife;
      const a = Math.atan2(Math.cos(this.ang), Math.sin(this.ang));
      ctx.save();
      ctx.translate(this.x, this.z);
      ctx.rotate(a);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = t * 0.95;
      const len = this.reach * (1 + (1 - t) * 0.3);
      const g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, 'rgba(255,233,163,0)');
      g.addColorStop(0.5, 'rgba(255,233,163,0.95)');
      g.addColorStop(1, 'rgba(255,217,61,0.12)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -0.17 * t);
      ctx.lineTo(len, -0.07);
      ctx.lineTo(len, 0.07);
      ctx.lineTo(0, 0.17 * t);
      ctx.closePath();
      ctx.fill();
      // shock tip
      ctx.globalAlpha = t * 0.8;
      ctx.strokeStyle = '#fff7e8';
      ctx.lineWidth = 0.06;
      ctx.beginPath();
      ctx.arc(len, 0, 0.16 * (1 - t + 0.3), -0.9, 0.9);
      ctx.stroke();
      ctx.restore();
    },
  };
}

function angleDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

// ================= NEW GENERATION VFX (attack juice pass) =================

// BOSS PORTAL: swirling dark rift + rising light pillar for boss entrances
export function BossPortalFX(x, z) {
  return {
    x, z, life: 1.7, ground: false,
    draw(ctx) {
      const t = this.life / this.maxLife;      // 1 -> 0
      const grow = Math.min(1, (1 - t) * 3);
      ctx.save();
      ctx.translate(this.x, this.z);
      // swirling rift disc
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const rr = (2.6 - i * 0.6) * grow;
        const a0 = t * (4 + i * 2) + i * 2;
        ctx.globalAlpha = (0.5 - i * 0.13) * t;
        ctx.strokeStyle = i === 0 ? '#ff5e8a' : (i === 1 ? '#a56be8' : '#f43f5e');
        ctx.lineWidth = 0.22 - i * 0.05;
        ctx.beginPath();
        ctx.ellipse(0, 0, rr, rr * 0.42, a0, 0, Math.PI * 1.5);
        ctx.stroke();
      }
      // light pillar shooting up
      const g = ctx.createLinearGradient(0, 0, 0, -9);
      g.addColorStop(0, 'rgba(255,120,150,' + (0.55 * t) + ')');
      g.addColorStop(1, 'rgba(255,120,150,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      const pw = 1.5 * grow * t;
      ctx.moveTo(-pw, 0);
      ctx.lineTo(-pw * 0.35, -9 * grow);
      ctx.lineTo(pw * 0.35, -9 * grow);
      ctx.lineTo(pw, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
  };
}

// ICE SPIKES: jagged frozen spikes erupt from the slam impact, then melt
export function IceSpikesFX(x, z, r) {
  const spikes = [];
  const n = 5 + ((Math.random() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
    spikes.push({
      dx: Math.cos(a) * r * (0.4 + Math.random() * 0.55),
      dz: Math.sin(a) * r * (0.4 + Math.random() * 0.55) * 0.6,
      h: r * (0.5 + Math.random() * 0.5),
      delay: Math.random() * 0.12,
      tilt: (Math.random() - 0.5) * 0.5,
    });
  }
  return {
    x, z, life: 1.0, ground: false, spikes,
    draw(ctx) {
      const t = this.life / this.maxLife;
      const grow = Math.min(1, (1 - t) * 4);          // pop up fast
      const melt = t < 0.4 ? t / 0.4 : 1;             // melt at the end
      ctx.save();
      ctx.translate(this.x, this.z);
      for (const s of this.spikes) {
        if (t > 1 - s.delay) continue;
        const h = s.h * grow * melt;
        ctx.save();
        ctx.translate(s.dx, s.dz);
        ctx.rotate(s.tilt * grow);
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(-h * 0.22, 0);
        ctx.lineTo(0, -h);
        ctx.lineTo(h * 0.22, 0);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, 0, 0, -h);
        g.addColorStop(0, '#7ee7f5');
        g.addColorStop(1, '#e8fbff');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(30,22,54,0.8)'; ctx.lineWidth = 0.05; ctx.stroke();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.35 * grow;
        ctx.fillStyle = '#bfefff';
        ctx.beginPath(); ctx.arc(0, -h * 0.5, h * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    },
  };
}

// FROST MIST: cold rolling fog over an icy impact
export function FrostMistFX(x, z, r) {
  const puffs = [];
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * Math.PI * 2;
    puffs.push({ dx: Math.cos(a) * r * Math.random(), dz: Math.sin(a) * r * 0.5 * Math.random(), r: r * (0.3 + Math.random() * 0.3), ph: Math.random() * 6 });
  }
  return {
    x, z, life: 0.9, ground: true, puffs,
    draw(ctx) {
      const t = this.life / this.maxLife;
      ctx.save();
      for (const p of this.puffs) {
        const rr = p.r * (1.6 - t * 0.6);
        ctx.globalAlpha = t * 0.3;
        const g = ctx.createRadialGradient(this.x + p.dx, this.z + p.dz, 0, this.x + p.dx, this.z + p.dz, rr);
        g.addColorStop(0, 'rgba(200,245,255,0.85)');
        g.addColorStop(1, 'rgba(200,245,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(this.x + p.dx, this.z + p.dz, rr, rr * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    },
  };
}

// POPCORN BURST: puffy popped kernels chunk out of an explosion
export function PopcornBurstFX(x, z, n = 4) {
  const bits = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    bits.push({
      dx: Math.cos(a) * (1 + Math.random() * 1.6),
      dz: Math.sin(a) * (1 + Math.random() * 1.6),
      h: 0.6 + Math.random() * 1.1,
      s: 0.16 + Math.random() * 0.12,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10,
    });
  }
  return {
    x, z, life: 0.62, ground: false, bits,
    update(dt) { for (const b of this.bits) b.rot += b.vr * dt; },
    draw(ctx) {
      const t = this.life / this.maxLife;
      ctx.save();
      for (const b of this.bits) {
        const px = this.x + b.dx * (1 - t), py = this.z + b.dz * (1 - t) - (b.h + (1 - t) * 0.4) * 0.75;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(b.rot);
        ctx.globalAlpha = Math.min(1, t * 1.6);
        wfc(ctx, 0, 0, b.s, '#fff7e8', 0.045);
        wfc(ctx, b.s * 0.35, -b.s * 0.3, b.s * 0.45, '#ffd93d', 0);
        ctx.restore();
      }
      ctx.restore();
    },
  };
}

// PEEL SHRED: banana peel strips spiral out of a big blast
export function PeelShredFX(x, z) {
  const shreds = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.random();
    shreds.push({ a, dist: 1.6 + Math.random() * 1.6, h: 0.8 + Math.random() * 0.9, rot: Math.random() * 6, vr: 6 + Math.random() * 8 });
  }
  return {
    x, z, life: 0.7, ground: false, shreds,
    update(dt) { for (const s of this.shreds) s.rot += s.vr * dt; },
    draw(ctx) {
      const t = this.life / this.maxLife;
      ctx.save();
      for (const s of this.shreds) {
        const px = this.x + Math.cos(s.a) * s.dist * (1 - t);
        const py = this.z + Math.sin(s.a) * s.dist * (1 - t) - (s.h + t * 1.6) * 0.75;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s.rot);
        ctx.globalAlpha = t;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(0.16, -0.1, 0.3, 0.02);
        ctx.quadraticCurveTo(0.14, 0.06, 0, 0);
        ctx.closePath();
        ctx.fillStyle = '#ffe37a'; ctx.fill();
        ctx.strokeStyle = 'rgba(30,22,54,0.7)'; ctx.lineWidth = 0.04; ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },
  };
}

// SHELL CASING: minigun ejects a spinning golden casing
export function CasingFX(x, z, ang) {
  const side = (Math.random() < 0.5 ? 1 : -1);
  return {
    x, z, life: 0.5, ground: false,
    dx: Math.cos(ang + side * 1.5) * 1.4, dz: Math.sin(ang + side * 1.5) * 1.4,
    h: 1.1, rot: 0,
    update(dt) { this.rot += dt * 18; },
    draw(ctx) {
      const t = this.life / this.maxLife;
      const px = this.x + this.dx * (1 - t), py = this.z + this.dz * (1 - t);
      const py2 = py - (this.h - (1 - t) * (1 - t) * 2.2) * 0.75;
      ctx.save();
      ctx.translate(px, py2);
      ctx.rotate(this.rot);
      ctx.globalAlpha = Math.min(1, t * 2.5);
      wrr(ctx, -0.07, -0.03, 0.14, 0.06, 0.03, '#ffc93c', 0.025);
      ctx.restore();
    },
  };
}

// FLAME JET: layered additive flame fan for the flamethrower — a muzzle glow plus
// three whipping tongues (red / gold / white-hot core) that match the damage cone width
export function FlameJetFX(x, z, ang, reach, arc = 0.7) {
  const len = reach * (0.82 + Math.random() * 0.24);
  return {
    x, z, ang, len, arc, life: 0.16, ground: false, seed: Math.random() * 10,
    tongue(ctx, L, w, col, al) {
      ctx.globalAlpha = al;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, -w);
      ctx.quadraticCurveTo(L * 0.5, -w * 0.9, L, 0);
      ctx.quadraticCurveTo(L * 0.5, w * 0.9, 0, w);
      ctx.closePath();
      ctx.fill();
    },
    draw(ctx) {
      const t = this.life / this.maxLife;
      const a = Math.atan2(Math.cos(this.ang), Math.sin(this.ang));
      ctx.save();
      ctx.translate(this.x, this.z - 0.35);
      ctx.rotate(a);
      // normal blending: the arena is a bright daytime scene, additive fire would wash out
      ctx.globalCompositeOperation = 'source-over';
      // fan of 3 whipping tongues spread across the cone (red -> orange -> gold core)
      for (let i = 0; i < 3; i++) {
        const spread = (i - 1) * this.arc * 0.55;
        const flick = 0.8 + Math.sin(this.seed * 40 + (1 - t) * 26 + i * 2.1) * 0.2;
        const L = this.len * flick * (i === 1 ? 1 : 0.82);
        const w = (0.34 - Math.abs(i - 1) * 0.08) * t + 0.07;
        ctx.save();
        ctx.rotate(spread * (0.7 + (1 - t) * 0.3));
        const main = (i === 1 ? 0.62 : 0.44) * t;
        this.tongue(ctx, L, w * 1.3, '#e2382e', main);          // deep red outer
        this.tongue(ctx, L * 0.82, w * 0.85, '#ff8c1a', main * 1.25); // orange mid
        if (i === 1) {
          this.tongue(ctx, L * 0.55, w * 0.5, '#ffd93d', t * 0.9);   // gold core
          ctx.globalAlpha = t * 0.9;
          ctx.fillStyle = '#fff3b0';
          ctx.beginPath();
          ctx.ellipse(L * 0.2, 0, L * 0.2 * t, w * 0.3 * t, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    },
  };
}

// CONVERGE: particles get sucked into the banana muzzle while charging
export function ConvergeFX(game, x, z, strength) {
  const n = 2 + ((strength * 3) | 0);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 1.4 + Math.random() * 1.2;
    game.ps.spawn({
      x: x + Math.cos(a) * d, y: 0.6 + Math.random() * 0.5, z: z + Math.sin(a) * d,
      vx: -Math.cos(a) * d * 3.2, vy: -0.5, vz: -Math.sin(a) * d * 3.2,
      color: Math.random() < 0.5 ? '#ffd93d' : '#ffe9a3',
      size: 0.24, life: 0.28, gravity: 0, drag: 0.4,
    });
  }
}

// CHEESE SHARDS: sharp cubes chunk off a pierced enemy
export function ShardSprayFX(x, z, ang) {
  const bits = [];
  for (let i = 0; i < 4; i++) {
    const a = ang + (Math.random() - 0.5) * 1.6;
    bits.push({ a, d: 0.5 + Math.random() * 1.1, h: 0.4 + Math.random() * 0.7, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
  }
  return {
    x, z, life: 0.45, ground: false, bits,
    update(dt) { for (const b of this.bits) b.rot += b.vr * dt; },
    draw(ctx) {
      const t = this.life / this.maxLife;
      ctx.save();
      for (const b of this.bits) {
        const px = this.x + Math.cos(b.a) * b.d * (1 - t);
        const py = this.z + Math.sin(b.a) * b.d * (1 - t) - (b.h + t * 1.4) * 0.75;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(b.rot);
        ctx.globalAlpha = t * 1.4;
        wrr(ctx, -0.07, -0.07, 0.14, 0.14, 0.03, '#ffc93c', 0.03);
        ctx.restore();
      }
      ctx.restore();
    },
  };
}

// FRY SPARKS: little fry sticks flung out of a sword slash
export function FrySparkFX(x, z, ang, arc) {
  const bits = [];
  for (let i = 0; i < 3; i++) {
    const a = ang + (Math.random() - 0.5) * arc * 1.2;
    bits.push({ a, d: 0.9 + Math.random() * 1.2, h: 0.5 + Math.random() * 0.8, rot: (Math.random() - 0.5) * 2, vr: (Math.random() - 0.5) * 12 });
  }
  return {
    x, z, life: 0.4, ground: false, bits,
    update(dt) { for (const b of this.bits) b.rot += b.vr * dt; },
    draw(ctx) {
      const t = this.life / this.maxLife;
      ctx.save();
      for (const b of this.bits) {
        const px = this.x + Math.cos(b.a) * b.d * (0.4 + (1 - t) * 0.6);
        const py = this.z + Math.sin(b.a) * b.d * (0.4 + (1 - t) * 0.6) - (b.h + (1 - t) * 1.3) * 0.75;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(b.rot);
        ctx.globalAlpha = t * 1.3;
        wrr(ctx, -0.12, -0.028, 0.24, 0.056, 0.028, '#ffd93d', 0.028);
        ctx.restore();
      }
      ctx.restore();
    },
  };
}

// DELAYED SECOND POP (KERNEL APOCALYPSE): pops detonate twice
export function SecondPopFX(g, x, z, aoe, dmg, delay) {
  let t = delay; let done = false;
  return {
    x, z, life: delay + 0.35, ground: false,
    update(dt) {
      t -= dt;
      if (t <= 0 && !done) {
        done = true;
        g.explode(x, z, aoe, dmg, { color: '#ffd93d', sfx: null, mini: true });
        g.audio.play('w_pop' + (1 + ((Math.random() * 3) | 0)), { vol: 0.6 });
        g.rings.spawn(x, z, '#ffd93d', aoe * 0.9, 0.3);
      }
    },
    draw(ctx) {
      if (done) return;
      const k = Math.max(0, Math.min(1, 1 - t / Math.max(0.01, delay)));
      ctx.save();
      ctx.translate(x, z);
      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = '#ffd93d';
      ctx.lineWidth = 0.07;
      ctx.setLineDash([0.2, 0.14]);
      ctx.beginPath();
      ctx.arc(0, 0, aoe * (0.3 + 0.55 * k), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    },
  };
}

// LIVING BLIZZARD (BLIZZARD CORE): swirling snow zone that hunts enemies with homing ice shards
export function BlizzardFX(g, x, z, r, dur, dmg) {
  let shardT = 0.35;
  return {
    x, z, r, life: dur, ground: false,
    update(dt) {
      shardT -= dt;
      if (shardT <= 0) {
        shardT = 0.4;
        const t = g.nearestEnemy({ x, z }, r + 3.5);
        if (t) {
          const dx = t.pos.x - x, dz = t.pos.z - z;
          const d = Math.hypot(dx, dz) || 1;
          g.projectiles.push(new Projectile(g, {
            type: 'shard', x, y: 0.7, z,
            vx: (dx / d) * 10.5, vz: (dz / d) * 10.5,
            dmg, life: 1.2, radius: 0.24, trailColor: '#bfefff',
            onHit: (e) => e.applySlow(0.45, 1.2),
          }));
          g.audio.play('w_ice', { vol: 0.22, throttle: 220, rate: 1.35 });
        }
      }
      if (Math.random() < dt * 24) {
        g.ps.spawn({ x: x + (Math.random() - 0.5) * r * 1.7, y: 0.2 + Math.random() * 1.5, z: z + (Math.random() - 0.5) * r * 1.7, color: Math.random() < 0.5 ? '#ffffff' : '#bfefff', speed: 0.7, up: 2, life: 0.5, size: 0.24, gravity: 0.8 });
      }
    },
    draw(ctx) {
      const t2 = this.life / this.maxLife;
      const fade = Math.min(1, t2 * 2.5);
      ctx.save();
      ctx.globalAlpha = fade * 0.5;
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createRadialGradient(this.x, this.z - 0.6, 0, this.x, this.z - 0.6, this.r);
      grad.addColorStop(0, 'rgba(190,239,255,0.55)');
      grad.addColorStop(1, 'rgba(126,231,245,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(this.x, this.z - 0.6, this.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      // two counter-rotating wind rings
      ctx.globalAlpha = fade * 0.8;
      ctx.strokeStyle = '#e8fbff';
      ctx.lineWidth = 0.09;
      for (const [rr2, sp] of [[0.9, 2.2], [0.6, -3.1]]) {
        ctx.beginPath();
        ctx.ellipse(this.x, this.z, this.r * rr2, this.r * rr2 * 0.4, Math.sin((1 - t2) * sp) * 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}

export function TargetRingFX(x, z, r, life, color) {
  return {
    x, z, r, life, ground: true, color,
    draw(ctx) {
      const t = this.life / this.maxLife;
      ctx.save();
      ctx.translate(this.x, this.z);
      ctx.globalAlpha = 0.4 + 0.25 * Math.sin((1 - t) * 16);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 0.08;
      ctx.setLineDash([0.26, 0.18]);
      ctx.beginPath();
      ctx.arc(0, 0, this.r * (0.75 + 0.25 * (1 - t)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha *= 0.55;
      ctx.fillStyle = this.color;
      ctx.beginPath(); ctx.arc(0, 0, this.r * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
  };
}

export class WeaponInst {
  constructor(game, def, slot) {
    this.game = game;
    this.def = def;
    this.slot = slot; // 0 = primary (LMB), 1 = secondary (RMB)
    this.timer = 0.2;
    this.count = 0;         // shot counter for unique procs
    this.charge = -1;       // banana charge state (-1 idle)
    this.companion = null;
    this.shieldT = 0;
    this.flameLoop = null;
    this.held = false;
    this.spinAng = 0;       // clubpop whirl angle
    this.spinActive = false;
  }

  stats() {
    const g = this.game, p = g.player;
    const s = { ...this.def.stats };
    const active = g.activeSlot === this.slot;
    // weapon upgrade levels (lobby armory): +7% dmg / -3% cd per level
    const lv = g.wLevel ? g.wLevel(this.def.id) : 1;
    if (lv > 1) {
      s.dmg *= 1 + 0.07 * (lv - 1);
      if (s.cd) s.cd /= 1 + 0.04 * (lv - 1);
    }
    // evolved weapons: big stat boost from the evolution data
    const evo = WEAPON_EVOLUTIONS[this.def.id];
    if (evo && g.isEvolved && g.isEvolved(this.def.id)) {
      s.dmg *= evo.dmgMul;
      if (s.range) s.range *= evo.rangeMul;
      if (s.aoe) s.aoe *= (evo.aoeMul || 1);
      if (s.patch) s.patch *= 1.15;
    }
    // weapon not in use: -25% damage, -30% attack speed
    s.dmg = s.dmg * p.dmgMul * (active ? 1 : 0.75) * (g.buffs.berserk ? 1.2 : 1);
    if (s.cd) s.cd = s.cd / (p.atkSpeedMul * (g.buffs.berserk ? 1.4 : 1)) * (active ? 1 : 1.3);
    if (s.fireCd) s.fireCd = s.fireCd * (active ? 1 : 1.3);
    if (s.range) s.range = s.range * p.rangeMul;
    if (s.aoe) s.aoe = s.aoe * (1 + (p.rangeMul - 1) * 0.5);
    return s;
  }

  attach() {
    if (this.def.type !== 'primary') {
      if (this.def.id === 'drone') {
        this.companion = new Companion(this.game, 'drone', { stats: this.def.stats, slot: this.slot });
        this.game.companions.push(this.companion);
      }
    }
  }

  detach() {
    if (this.companion) { this.companion.destroy(); this.companion = null; }
    if (this.flameLoop) { this.game.audio.stopLoop(this.flameLoop); this.flameLoop = null; }
    this.game.shieldOff();
  }

  update(dt) {
    const g = this.game;
    const p = g.player;
    if (g.player.hp <= 0) {
      if (this.flameLoop) { g.audio.stopLoop(this.flameLoop); this.flameLoop = null; }
      return;
    }
    this.timer -= dt;
    if (this.charge >= 0) {
      // banana charging: HOLD grows the charge (peel opens on the held sprite),
      // the shot only leaves on RELEASE — releasing early gives a weak splat
      const s = this.stats();
      this.charge = Math.min(this.charge + dt, s.charge);   // hold at full, never auto-fire
      const cp = Math.min(1, this.charge / s.charge);
      // glowing particles get sucked into the muzzle while charging
      if (Math.random() < dt * 30 * (0.4 + cp)) ConvergeFX(g, p.pos.x + Math.sin(p.aim) * 0.9, p.pos.z + Math.cos(p.aim) * 0.9, cp);
      // full charge: energized sparks + rumble
      if (cp >= 1 && Math.random() < dt * 14) {
        g.ps.spawn({ x: p.pos.x + (Math.random() - 0.5) * 1.4, y: 0.9 + Math.random() * 0.8, z: p.pos.z + (Math.random() - 0.5) * 1.4, color: '#ffe9a3', speed: 0.6, up: 1.4, life: 0.3, size: 0.24, gravity: 0.4 });
      }
      if (!this.held) {  // RELEASE TO FIRE
        const cpFired = cp;
        this.charge = -1;
        this.fireBanana(s, cpFired);
      }
      return;
    }
    // chili flame loop follows the fire button
    if (this.def.id === 'chili' && !this.held && this.flameLoop) {
      g.audio.stopLoop(this.flameLoop);
      this.flameLoop = null;
    }
    // CLUBPOP: while held, keep whirling the club around the player
    if (this.def.id === 'clubpop') {
      if (this.held && this.spinActive) {
        this.spinAng += 8.5 * dt;
        p.aim = this.spinAng;
      } else if (!this.held) {
        this.spinActive = false;
      }
    }
  }

  // called by Game.tryFire while the fire button is held
  trigger(s) {
    switch (this.def.id) {
      case 'fries': this.fireFries(s); break;
      case 'cherry': this.fireCherry(s); break;
      case 'melon': this.fireMelon(s); break;
      case 'frosty': this.fireFrosty(s); break;
      case 'popcorn': this.firePopcorn(s); break;
      case 'cheese': this.fireCheese(s); break;
      case 'chili': this.fireChili(s); break;
      case 'pizzaCutter': this.firePizza(s); break;
      case 'clubpop': this.fireClubpop(s); break;
      case 'drone': this.timer = 0.3; break; // companion handles itself
      case 'shield': this.fireShield(s); break;
      case 'boomerang': this.fireBoomerang(s); break;
      case 'turret': this.fireTurret(s); break;
      case 'chiliBomb': this.fireChiliBomb(s); break;
      default: this.timer = 0.5;
    }
  }

  // where the mouse is pointing, clamped to the weapon's range
  aimPoint(range) {
    const g = this.game, p = g.player;
    const mw = g.mouseWorld;
    const dx = mw.x - p.pos.x, dz = mw.z - p.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    const cl = Math.min(1, (range || 99) / d);
    return { x: p.pos.x + dx * cl, z: p.pos.z + dz * cl, dist: d * cl };
  }

  fireFries(s) {
    const g = this.game, p = g.player;
    const ang = p.aim;
    this.timer = s.cd;
    this.count++;
    // swing animation
    p.swingT = 0.16;
    if (g.uniques.has('tripleImpaler') && this.count % 3 === 0) {
      // powerful piercing thrust
      const reach = s.range * 1.5;
      for (const e of g.enemies) {
        if (!e.alive || e.spawnT > 0) continue;
        const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < reach + e.radius) {
          const a2 = Math.atan2(dx, dz);
          const perp = Math.abs(Math.sin(a2 - ang)) * d;
          if (perp < 0.8) g.damageEnemy(e, s.dmg * 2.2, { canCrit: true, kbDir: { x: dx / d, z: dz / d }, kb: 5 });
        }
      }
      tempFX(g, ThrustFX(p.pos.x, p.pos.z, ang, reach));
      tempFX(g, FrySparkFX(p.pos.x, p.pos.z, ang, 0.9));
      g.audio.play('w_fries', { vol: 1, rate: 0.8 });
      g.engine.shake(0.12);
    } else {
      // arc slash
      for (const e of g.enemies) {
        if (!e.alive || e.spawnT > 0) continue;
        const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < s.range + e.radius) {
          const a2 = Math.atan2(dx, dz);
          if (angleDiff(a2, ang) < s.arc / 2) {
            g.damageEnemy(e, s.dmg, { canCrit: true, kbDir: { x: dx / d, z: dz / d }, kb: 3.5 });
          }
        }
      }
      tempFX(g, SlashFX(p.pos.x, p.pos.z, ang, s.range, s.arc, 'rgba(255,233,120,0.85)'));
      tempFX(g, FrySparkFX(p.pos.x, p.pos.z, ang, s.arc));
      g.audio.play('w_fries', { vol: 0.85, throttle: 120 });
    }
    // FRY-NADO: every 5th slash spins up a fry tornado that orbits the player
    if (g.uniques.has('fryNado') && this.count % 5 === 0) {
      g.tornadoes.push({ x: p.pos.x, z: p.pos.z, px: p.pos.x, pz: p.pos.z, ang: Math.random() * 6, life: 3, dmg: s.dmg * 0.9, hitT: 0 });
      g.floaters.spawn(p.pos.x, 1.9, p.pos.z, 'FRY-NADO!', 'special', g.engine);
      g.audio.play('w_boomerang', { vol: 0.7, rate: 1.3 });
      g.rings.spawn(p.pos.x, p.pos.z, '#ffd93d', 2.2, 0.35);
    }
    // EVOLVED — GOLDEN CRUST EDGE: every 4th slash fires a giant golden crescent wave
    if (g.isEvolved('fries') && this.count % 4 === 0) {
      g.floaters.spawn(p.pos.x, 2.0, p.pos.z, 'GOLDEN CRUST!', 'special', g.engine);
      g.projectiles.push(new Projectile(g, {
        type: 'crescent', x: p.pos.x + Math.sin(ang) * 0.7, y: 0.7, z: p.pos.z + Math.cos(ang) * 0.7,
        vx: Math.sin(ang) * 12, vz: Math.cos(ang) * 12,
        dmg: s.dmg * 1.8, pierce: 999, life: 1.9, radius: 0.85, spin: 13, trailColor: '#ffd93d',
        onHit: (e) => {
          g.ps.burst(e.pos.x, 0.7, e.pos.z, 7, { color: '#ffe37a', speed: 4.5, life: 0.3, size: 0.3, gravity: 2 });
          g.ps.spawn({ x: e.pos.x, y: 0.8, z: e.pos.z, color: '#fff7c8', speed: 2, up: 3, life: 0.3, size: 0.3, gravity: 2 });
        },
      }));
      g.audio.play('w_fries', { vol: 1, rate: 0.6 });
      g.engine.shake(0.18);
      g.rings.spawn(p.pos.x, p.pos.z, '#ffd93d', 1.6, 0.25);
    }
  }

  fireCherry(s) {
    const g = this.game, p = g.player;
    this.timer = s.cd;
    this.count++;
    g.audio.play('w_cherry_throw', { vol: 0.8 });
    const pt = this.aimPoint(s.range);
    const throwAt = (tx, tz, dmg, aoe, fromSky = false) => {
      const dx = tx - p.pos.x, dz = tz - p.pos.z;
      const d = Math.hypot(dx, dz) || 1;
      const flyT = fromSky ? 0.85 : Math.min(0.9, d / 11);
      g.projectiles.push(new Projectile(g, {
        type: 'grenade',
        x: fromSky ? tx : p.pos.x, y: fromSky ? 7.5 : 0.7, z: fromSky ? tz : p.pos.z,
        vx: fromSky ? dx * 0.12 : (dx / d) * (d / flyT), vz: fromSky ? dz * 0.12 : (dz / d) * (d / flyT),
        vy: fromSky ? -2 : 4.5 + flyT * 3, gravity: fromSky ? 22 : 12,
        dmg, life: flyT + 0.25, radius: 0.3,
        onDeath: (x, z) => g.explode(x, z, aoe, dmg, {
          color: '#f43f5e', sfx: 'w_cherry_boom', shake: 0.22,
          after: (() => {
            // cherry juice splatter decal under the blast
            g.decals.spawn(x, z, '#c22744', aoe * 0.55, 2.2, 0.32, true);
            // BUFFED CHERRY NADE: the blast stuns everything it hits
            if (s.stun) {
              for (const e of g.enemies) {
                if (e.alive && !e.isBoss && dist2D(e.pos, { x, z }) < aoe + e.radius) {
                  e.stunT = Math.max(e.stunT || 0, s.stun);
                }
              }
            }
            if (g.uniques.has('cherryCluster')) {
              for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2 + Math.random() * 0.5;
                const ex = x + Math.cos(a) * 2.2, ez = z + Math.sin(a) * 2.2;
                const dx2 = ex - x, dz2 = ez - z;
                const d2 = Math.hypot(dx2, dz2) || 1;
                g.projectiles.push(new Projectile(g, {
                  type: 'cherryMini', x, y: 0.7, z,
                  vx: (dx2 / d2) * 6.5, vz: (dz2 / d2) * 6.5, vy: 3.4, gravity: 10,
                  dmg: dmg * 0.5, life: 0.75, radius: 0.25,
                  onDeath: (cx, cz) => g.explode(cx, cz, aoe * 0.55, dmg * 0.5, { color: '#f43f5e', sfx: null, mini: true }),
                }));
              }
            }
            // EVOLVED cherry: juicy red-hot fountain over the blast
            if (g.isEvolved('cherry')) {
              g.ps.burst(x, 0.5, z, 16, { color: '#ff5e8a', speed: 5.5, life: 0.55, size: 0.42, up: 7, gravity: 4.5 });
              g.ps.burst(x, 0.4, z, 8, { color: '#ffb3c4', speed: 3.5, life: 0.4, size: 0.3, up: 5, gravity: 5 });
              g.rings.spawn(x, z, '#ff9dbb', aoe * 1.15, 0.4);
            }
          })(),
        }),
      }));
    };
    throwAt(pt.x, pt.z, s.dmg, s.aoe);
    // landing marker so the lob is readable
    tempFX(g, TargetRingFX(pt.x, pt.z, s.aoe * 0.62, 0.85, '#f43f5e'));
    // EVOLVED — ORCHARD BARRAGE: every 2nd throw rains 2 extra cherries onto nearby enemies
    if (g.isEvolved('cherry') && this.count % 2 === 0) {
      const targets = g.enemies.filter(e => e.alive && e.spawnT <= 0 && dist2D(e.pos, pt) < s.range * 0.9)
        .sort(() => Math.random() - 0.5).slice(0, 2);
      const drops = targets.length ? targets : [{ pos: { x: pt.x + (Math.random() - 0.5) * 4, z: pt.z + (Math.random() - 0.5) * 4 } }];
      for (const t of drops) {
        throwAt(t.pos.x + (Math.random() - 0.5), t.pos.z + (Math.random() - 0.5), s.dmg * 0.6, s.aoe * 0.75, true);
      }
      g.floaters.spawn(pt.x, 1.8, pt.z, 'ORCHARD BARRAGE!', 'special', g.engine);
      g.audio.play('w_cherry_throw', { vol: 0.9, rate: 0.7 });
    }
    // SUGAR SKYFALL: every 3rd throw calls cherries raining from the sky around the target
    if (g.uniques.has('sugarSkyfall') && this.count % 3 === 0) {
      g.floaters.spawn(pt.x, 1.6, pt.z, 'SUGAR SKYFALL!', 'special', g.engine);
      g.audio.play('w_cherry_throw', { vol: 0.9, rate: 0.8 });
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + Math.random() * 0.9;
        const ox = Math.cos(a) * (1.6 + Math.random() * 1.4), oz = Math.sin(a) * (1.6 + Math.random() * 1.4);
        throwAt(pt.x + ox, pt.z + oz, s.dmg * 0.55, s.aoe * 0.72, true);
      }
    }
  }

  fireMelon(s) {
    const g = this.game, p = g.player;
    this.timer = s.cd;
    this.count++;
    const ang = p.aim;
    const storm = g.uniques.has('seedStorm') && this.count % 8 === 0;
    const roller = g.uniques.has('melonRoller') && this.count % 10 === 0;
    // EVOLVED — RIPE MELON: every 12th shot fires a giant juicy piercing seed
    const giant = g.isEvolved('melon') && this.count % 12 === 0;
    const shots = storm ? 12 : 1;
    for (let i = 0; i < shots; i++) {
      const spread = shots > 1 ? (i / shots - 0.5) * 1.1 : (Math.random() - 0.5) * s.spread * 2;
      const a = ang + spread;
      g.projectiles.push(new Projectile(g, {
        type: 'seed', x: p.pos.x + Math.sin(a) * 0.5, y: 0.55, z: p.pos.z + Math.cos(a) * 0.5,
        vx: Math.sin(a) * s.projSpeed, vz: Math.cos(a) * s.projSpeed,
        dmg: giant ? s.dmg * 4 : s.dmg, life: s.range / s.projSpeed, radius: giant ? 0.5 : 0.22,
        pierce: giant ? 99 : 2,   // seeds rip through small packs — the crowd-shredder identity
        trailColor: giant ? '#ff7ba9' : (shots > 1 ? '#5cb643' : null),
        onHit: (e) => {
          // juicy seed impact splash
          g.ps.burst(e.pos.x, 0.7, e.pos.z, giant ? 8 : 3, { color: '#ff7ba9', speed: 2.4, life: 0.22, size: 0.2, gravity: 3 });
          // EVOLVED — JUICE GEYSER: 25% of hits burst a damaging juice fountain
          if (g.isEvolved('melon') && Math.random() < 0.25) {
            g.rings.spawn(e.pos.x, e.pos.z, '#ff7ba9', 1.9, 0.3);
            g.decals.spawn(e.pos.x, e.pos.z, '#c2276e', 1.2, 1.5, 0.3, true);
            g.ps.burst(e.pos.x, 0.4, e.pos.z, 12, { color: '#ff7ba9', speed: 4, life: 0.45, size: 0.36, up: 7, gravity: 5 });
            g.ps.burst(e.pos.x, 0.3, e.pos.z, 6, { color: '#ffd0e0', speed: 2.5, life: 0.35, size: 0.28, up: 5.5, gravity: 5 });
            for (const o of g.enemies) {
              if (o.alive && o !== e && dist2D(o.pos, e.pos) < 2.2) {
                g.damageEnemy(o, s.dmg * 0.6, { canCrit: true, kbDir: { x: o.pos.x - e.pos.x, z: o.pos.z - e.pos.z }, kb: 4 });
              }
            }
            g.audio.play('w_cherry_boom', { vol: 0.3, rate: 1.5, throttle: 250 });
          }
        },
      }));
    }
    if (storm) g.floaters.spawn(p.pos.x, 1.6, p.pos.z, 'SEED STORM!', 'special', g.engine);
    if (giant) {
      g.floaters.spawn(p.pos.x, 1.7, p.pos.z, 'GIANT SEED!', 'special', g.engine);
      g.audio.play('w_mg', { vol: 1, rate: 0.55 });
      g.engine.shake(0.15);
    }
    // MELON ROLLER: every 10th shot rolls a giant slice through the field
    if (roller) {
      g.floaters.spawn(p.pos.x, 1.6, p.pos.z, 'MELON ROLLER!', 'special', g.engine);
      g.audio.play('w_boom_big', { vol: 0.6, rate: 1.4 });
      g.projectiles.push(new Projectile(g, {
        type: 'melonRoll', x: p.pos.x, y: 0.55, z: p.pos.z,
        vx: Math.sin(ang) * 8.5, vz: Math.cos(ang) * 8.5,
        dmg: s.dmg * 9, pierce: 99, life: 2.6, radius: 0.85, spin: 9,
        trailColor: '#ff7ba9',
        onHit: (e) => {
          g.ps.burst(e.pos.x, 0.6, e.pos.z, 7, { color: '#ff7ba9', speed: 3.5, life: 0.35, size: 0.3, gravity: 3 });
          g.engine.shake(0.1);
        },
      }));
    }
    // muzzle flash + recoil kick + ejected casing + smoke puff
    tempFX(g, MuzzleFX(
      p.pos.x + Math.sin(ang) * 0.85, p.pos.z + Math.cos(ang) * 0.85, ang, '#9be24b', 0.42
    ));
    if (!roller) tempFX(g, CasingFX(p.pos.x, p.pos.z, ang));
    if (this.count % 4 === 1) {
      g.ps.spawn({ x: p.pos.x + Math.sin(ang) * 1.0, y: 0.6, z: p.pos.z + Math.cos(ang) * 1.0, color: 'rgba(230,230,220,0.5)', speed: 0.8, up: 1.2, life: 0.5, size: 0.35, gravity: -0.5 });
    }
    p.recoilT = 0.13;
    g.audio.play('w_mg', { vol: 0.6, throttle: 60 });
  }

  fireBanana(s, cp = 1) {
    const g = this.game, p = g.player;
    // CHARGE SCALING: released early = tiny splat, held to full = monster blast
    // (quadratic curve so a half charge is only ~32% power)
    const scale = 0.1 + 0.9 * cp * cp;
    const full = cp >= 1;
    const overcharge = g.uniques.has('bananaOvercharge');
    const dmg = s.dmg * scale * (overcharge ? 1.6 : 1) * (full ? 1.15 : 1);
    const aoe = (1.4 + (s.aoe - 1.4) * cp) * (overcharge ? 1.3 : 1);
    const ang = p.aim;
    if (full) this.nuke = (this.nuke || 0) + 1;              // MONKEY NUKE counts FULL charges only
    const nuke = g.isEvolved('banana') && full && this.nuke % 3 === 0;
    g.audio.play('w_banana_launch', { vol: 0.45 + 0.55 * cp, rate: 0.85 + 0.45 * cp });
    g.engine.shake(0.12 + 0.33 * cp);
    p.recoilT = 0.08 + 0.14 * cp;
    if (full) {
      g.floaters.spawn(p.pos.x, 2.1, p.pos.z, 'FULL CHARGE!', 'special', g.engine);
      g.rings.spawn(p.pos.x, p.pos.z, '#ffd93d', 2.0, 0.35);
      g.audio.play('ui_select', { vol: 0.5, rate: 1.5 });
      g.ps.burst(p.pos.x + Math.sin(ang) * 0.9, 0.8, p.pos.z + Math.cos(ang) * 0.9, 10, { color: '#ffe9a3', speed: 4.5, life: 0.28, size: 0.3, gravity: 2 });
    }
    const pt = this.aimPoint(s.range);
    const dx = pt.x - p.pos.x, dz = pt.z - p.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    // FIX: the banana must LAND on the aim point (like the cherry nade).
    // speed and flight time are derived from the distance; vy/gravity are solved
    // so the shell touches the ground exactly at the target.
    const flyT = Math.max(0.4, Math.min(1.35, d / (10 + 3.5 * cp)));
    const speed = d / flyT;
    const grav = 9.5;
    const vy = Math.max(-2, (grav * flyT * flyT) / 2 - 0.65 / flyT);
    g.projectiles.push(new Projectile(g, {
      type: 'banana', x: p.pos.x, y: 0.9, z: p.pos.z,
      vx: (dx / d) * speed, vz: (dz / d) * speed, vy, gravity: grav,
      dmg, life: flyT + 0.3, radius: 0.45 + 0.22 * cp, trailColor: full ? '#ffd93d' : '#ff9d3c',
      chargeK: cp,
      onDeath: (x, z) => {
        g.explode(x, z, aoe * (nuke ? 1.2 : 1), dmg * (nuke ? 1.15 : 1), { color: full ? '#ffd93d' : '#ff9d3c', sfx: full ? 'w_boom_big' : null, big: full, shake: 0.25 + 0.45 * cp, mini: !full });
        g.rings.spawn(x, z, '#ff9d3c', aoe * 1.3, 0.5);
        // honor the data cooldown once the shell is away (full release only)
        this.timer = Math.max(this.timer, s.cd);
        // PEEL SHRED VFX + PEEL MINEFIELD traps
        tempFX(g, PeelShredFX(x, z));
        // EVOLVED — MONKEY NUKE: banana rainstorm around the blast (full charges only)
        if (nuke) {
          g.floaters.spawn(x, 2.4, z, 'MONKEY NUKE!', 'special', g.engine);
          g.audio.play('gacha_new', { vol: 0.6, rate: 1.4 });
          for (let i = 0; i < 6; i++) {
            const oa = (i / 6) * Math.PI * 2 + Math.random() * 0.6;
            const or2 = 1.4 + Math.random() * 2.2;
            g.projectiles.push(new Projectile(g, {
              type: 'bananaMini', x: x + Math.cos(oa) * or2, y: 6.5 + Math.random() * 2, z: z + Math.sin(oa) * or2,
              vx: (Math.random() - 0.5) * 1.5, vz: (Math.random() - 0.5) * 1.5, vy: -2, gravity: 14,
              dmg: dmg * 0.4, life: 1.4, radius: 0.34,
              onDeath: (bx, bz) => {
                g.explode(bx, bz, 1.7, dmg * 0.45, { color: '#ffd93d', sfx: null, mini: true });
                g.rings.spawn(bx, bz, '#ff9d3c', 1.4, 0.3);
              },
            }));
          }
        }
        if (g.uniques.has('peelMinefield')) {
          for (let i = 0; i < 2; i++) {
            const a = Math.random() * Math.PI * 2;
            g.peels.push({ x: x + Math.cos(a) * (1.2 + Math.random()), z: z + Math.sin(a) * (1.2 + Math.random()), r: 0.95, t: 9, sprung: false });
          }
        }
      },
    }));
    tempFX(g, MuzzleFX(p.pos.x + Math.sin(ang) * 0.9, p.pos.z + Math.cos(ang) * 0.9, ang, full ? '#ffd93d' : '#ffe9a3', 0.35 + 0.5 * cp));
  }

  fireFrosty(s) {
    const g = this.game, p = g.player;
    this.timer = s.cd;
    const freezeDur = g.uniques.has('absoluteZero') ? 2.6 : 1.5;
    const ang = p.aim;

    // 1) CONE STAB: stab the ice cone straight down into the ground ahead -> cracks + chill burst
    p.stabT = 0.24;
    const sx = p.pos.x + Math.sin(ang) * 1.3;
    const sz = p.pos.z + Math.cos(ang) * 1.3;
    tempFX(g, CrackFX(sx, sz, 1.1));
    g.rings.spawn(sx, sz, '#bfefff', 1.15, 0.2);
    g.ps.burst(sx, 0.25, sz, 7, { color: '#bfefff', speed: 2.6, life: 0.4, size: 0.3, up: 2.6, gravity: 3 });
    for (const e of g.enemies) {
      if (!e.alive || e.spawnT > 0) continue;
      const d = dist2D(e.pos, { x: sx, z: sz });
      if (d < 1.6 + e.radius) {
        g.damageEnemy(e, s.dmg, { canCrit: true, kbDir: { x: e.pos.x - p.pos.x, z: e.pos.z - p.pos.z }, kb: 2.5 });
        e.applySlow(0.5, 1.4);
      }
    }
    g.audio.play('w_freeze', { vol: 0.45, throttle: 100 });

    // 2) LOBBED ICE CREAM: thrown way up, arcs to the aim point, then SLAMS down
    const aoe = s.aoe;
    const pt = this.aimPoint(s.range);
    const dx = pt.x - p.pos.x, dz = pt.z - p.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    const flyT = Math.min(1.05, Math.max(0.55, d / 9));
    const y0 = 0.85, yEnd = 0.24, slamV = 15;
    const vy0 = (2 * (yEnd - y0)) / flyT + slamV;   // exact lob math: lands at pt at t=flyT with impact speed slamV
    const grav = (vy0 + slamV) / flyT;
    g.projectiles.push(new Projectile(g, {
      type: 'icecream', x: p.pos.x, y: y0, z: p.pos.z,
      vx: dx / flyT, vz: dz / flyT, vy: vy0, gravity: grav,
      dmg: s.dmg * 2.2, life: flyT + 0.5, radius: 0.34,
      riseSafe: true, trailColor: '#bfefff',
      onDeath: (x, z) => {
        // SLAM impact: shockwave damage + slow + frozen patch + cracks
        for (const e of g.enemies) {
          if (!e.alive || e.spawnT > 0) continue;
          const dd = dist2D(e.pos, { x, z });
          if (dd < aoe + e.radius) {
            g.damageEnemy(e, s.dmg * 2.2, { canCrit: true, kbDir: { x: e.pos.x - x, z: e.pos.z - z }, kb: 4.5 });
            e.applySlow(0.55, 2.2);
          }
        }
        g.icePatches.push({ x, z, r: s.patch * 0.72, t: 4.5, freeze: freezeDur });
        g.decals.spawn(x, z, '#7ee7f5', s.patch * 0.72, 4.5, 0.4, true);
        tempFX(g, CrackFX(x, z, Math.min(aoe * 1.15, 2.4)));
        g.rings.spawn(x, z, '#ffffff', aoe * 0.55, 0.18);
        g.rings.spawn(x, z, '#bfefff', aoe, 0.34);
        g.ps.burst(x, 0.35, z, 18, { color: '#bfefff', speed: 5, life: 0.5, size: 0.42, up: 4.5, gravity: 3.5 });
        g.ps.burst(x, 0.2, z, 8, { color: '#7ee7f5', speed: 3, life: 0.7, size: 0.3, up: 2, gravity: 4 });
        g.engine.shake(0.3);
        g.audio.play('w_ice', { vol: 0.9 });
        // EVOLVED — BLIZZARD CORE: a living blizzard hunts enemies with homing shards
        if (g.isEvolved('frosty')) {
          tempFX(g, BlizzardFX(g, x, z, s.patch * 0.95, 3, s.dmg * 0.6));
          g.floaters.spawn(x, 1.8, z, 'BLIZZARD!', 'special', g.engine);
        }
      },
    }));
    // pulsing slam target marker on the ground
    tempFX(g, {
      x: pt.x, z: pt.z, r: aoe, life: flyT, ground: true,
      draw(ctx) {
        const t = this.life / this.maxLife;
        ctx.save();
        ctx.translate(this.x, this.z);
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin((1 - t) * 18);
        ctx.strokeStyle = '#7ee7f5';
        ctx.lineWidth = 0.09;
        ctx.setLineDash([0.28, 0.2]);
        ctx.beginPath();
        ctx.arc(0, 0, this.r * (0.7 + 0.3 * (1 - t)), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha *= 0.5;
        ctx.fillStyle = '#bfefff';
        ctx.beginPath();
        ctx.arc(0, 0, this.r * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    });
    tempFX(g, MuzzleFX(p.pos.x + Math.sin(ang) * 0.7, p.pos.z + Math.cos(ang) * 0.7, ang, '#bfefff', 0.35));
    p.recoilT = 0.06;
  }

  firePopcorn(s) {
    const g = this.game, p = g.player;
    this.timer = s.cd;
    const ang = p.aim;
    this.count = (this.count || 0) + 1;
    // EVOLVED — KERNEL APOCALYPSE: every 6th volley loads a MEGA kernel
    const mega = g.isEvolved('popcorn') && this.count % 6 === 0;
    if (mega) g.floaters.spawn(p.pos.x, 1.7, p.pos.z, 'MEGA KERNEL!', 'special', g.engine);
    const popSfx = () => g.audio.play('w_pop' + (1 + ((Math.random() * 3) | 0)), { vol: 0.7, throttle: 50 });
    for (let i = 0; i < s.count; i++) {
      const a = ang + (i - (s.count - 1) / 2) * 0.28;
      g.projectiles.push(new Projectile(g, {
        type: 'kernel', x: p.pos.x, y: 0.6, z: p.pos.z,
        vx: Math.sin(a) * s.projSpeed, vz: Math.cos(a) * s.projSpeed,
        dmg: mega ? s.dmg * 2.4 : s.dmg, bounces: s.bounces, life: 1.4, radius: mega ? 0.6 : 0.3, spin: mega ? 7 : 10,
        onDeath: (x, z, natural) => {
          if (!natural) {
            g.explode(x, z, s.aoe * (mega ? 1.6 : 1), (mega ? s.dmg * 2 : s.dmg) * 0.8, { color: mega ? '#ffd93d' : '#fff7e8', sfx: null, mini: !mega, big: mega, shake: mega ? 0.28 : 0 });
            popSfx();
            // EVOLVED: every pop detonates TWICE
            if (g.isEvolved('popcorn')) tempFX(g, SecondPopFX(g, x, z, s.aoe * 1.1, s.dmg * 0.7, 0.3));
            if (g.uniques.has('popcornFrenzy')) {
              for (let k = 0; k < 2; k++) {
                const tt = g.nearestEnemy({ x, z }, 7);
                const dx = tt ? tt.pos.x - x : Math.sin(a) * 3;
                const dz = tt ? tt.pos.z - z : Math.cos(a) * 3;
                const dd = Math.hypot(dx, dz) || 1;
                g.projectiles.push(new Projectile(g, {
                  type: 'kernel', x, y: 0.5, z,
                  vx: (dx / dd) * 11, vz: (dz / dd) * 11,
                  dmg: s.dmg * 0.5, life: 1, radius: 0.25, spin: 14,
                  onDeath: (fx, fz) => { g.explode(fx, fz, s.aoe * 0.7, s.dmg * 0.5, { color: '#ffd93d', sfx: null, mini: true }); popSfx(); },
                }));
              }
            }
          }
        },
      }));
    }
    tempFX(g, MuzzleFX(p.pos.x + Math.sin(ang) * 0.6, p.pos.z + Math.cos(ang) * 0.6, ang, mega ? '#ffd93d' : '#fff7e8', mega ? 0.75 : 0.4));
    p.recoilT = mega ? 0.16 : 0.1;
    g.audio.play('w_pop' + (1 + ((Math.random() * 3) | 0)), { vol: 0.5, throttle: 50 });
  }

  fireCheese(s) {
    const g = this.game, p = g.player;
    this.timer = s.cd;
    this.count++;
    const ang = p.aim;
    const extra = g.uniques.has('extraMature');
    // EXPLOSIVE ARROWS: every 3rd bolt is a red arrow that detonates at max range or when out of pierce
    const explosive = g.uniques.has('explosiveArrows') && this.count % 3 === 0;
    g.projectiles.push(new Projectile(g, {
      type: 'cheeseBolt', x: p.pos.x, y: 0.6, z: p.pos.z,
      vx: Math.sin(ang) * s.projSpeed, vz: Math.cos(ang) * s.projSpeed,
      dmg: s.dmg * (extra ? 1.25 : 1) * (explosive ? 0.5 : 1),
      pierce: extra ? 999 : s.pierce,
      life: s.range / s.projSpeed + 0.2, radius: explosive ? 0.5 : 0.4,
      trailColor: explosive ? '#ff5e4a' : '#ffc93c',
      explosive,
      onDeath: explosive ? (fx, fz) => {
        g.explode(fx, fz, 2.7, s.dmg * 1.0, { color: '#ff5e4a', sfx: 'w_cherry_boom', shake: 0.35 });
        for (const e of g.enemies) {
          if (e.alive && dist2D(e.pos, { x: fx, z: fz }) < 2.7 + e.radius) e.applyBurn(8, 3);
        }
      } : (fx, fz, natural) => {
        // EVOLVED — LACTOSE STORM: expired bolts burst into 5 flying cheese shards
        if (g.isEvolved('cheese')) {
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 + Math.random() * 0.5;
            g.projectiles.push(new Projectile(g, {
              type: 'cheeseShard', x: fx, y: 0.6, z: fz,
              vx: Math.cos(a) * 7.5, vz: Math.sin(a) * 7.5,
              dmg: s.dmg * 0.32, life: 0.9, radius: 0.26, trailColor: '#ffc93c',
            }));
          }
          g.ps.burst(fx, 0.6, fz, 9, { color: '#ffc93c', speed: 3.5, life: 0.32, size: 0.3, gravity: 3 });
          g.audio.play('w_drone', { vol: 0.45, rate: 0.8, throttle: 150 });
        }
      },
    }));
    tempFX(g, MuzzleFX(p.pos.x + Math.sin(ang) * 0.9, p.pos.z + Math.cos(ang) * 0.9, ang, explosive ? '#ff5e4a' : '#ffc93c', explosive ? 0.8 : 0.5));
    p.recoilT = 0.13;
    g.audio.play('w_crossbow', { vol: 0.9 });
    if (explosive) g.audio.play('w_bomb_throw', { vol: 0.4, rate: 1.3 });
  }

  fireChili(s) {
    const g = this.game, p = g.player;
    if (!this.flameLoop) this.flameLoop = g.audio.loop('w_flame_loop', { vol: 0.55 });
    this.timer = s.cd;
    const ang = p.aim;
    const evolved = g.isEvolved('chili');
    // EVOLVED — DRAGON'S BREATH: while firing, spit a fire dragon every ~1.3s
    this.dragonAcc = (this.dragonAcc || 0) + s.cd;
    if (evolved && this.dragonAcc >= 1.3) {
      this.dragonAcc = 0;
      g.projectiles.push(new Projectile(g, {
        type: 'dragon', x: p.pos.x + Math.sin(ang) * 0.7, y: 0.65, z: p.pos.z + Math.cos(ang) * 0.7,
        vx: Math.sin(ang) * 9.5, vz: Math.cos(ang) * 9.5,
        dmg: s.dmg * 6, life: s.range / 9.5 + 0.15, radius: 0.5, trailColor: '#ff9d3c',
        onDeath: (fx, fz) => {
          g.explode(fx, fz, 2.3, s.dmg * 5, { color: '#ff9d3c', sfx: 'w_chili_boom', shake: 0.3, burnHit: true, burnDps: s.burnDps * 1.5 });
          g.rings.spawn(fx, fz, '#ffd93d', 2.8, 0.4);
          g.rings.spawn(fx, fz, '#f43f5e', 1.7, 0.25);
          g.ps.burst(fx, 0.5, fz, 14, { color: '#ff9d3c', speed: 5, life: 0.45, size: 0.45, up: 4, gravity: 2.5 });
          g.floaters.spawn(fx, 1.7, fz, 'DRAGON!', 'special', g.engine);
        },
      }));
      g.audio.play('w_chili_boom', { vol: 0.3, rate: 1.6, throttle: 300 });
    }
    // cone damage
    for (const e of g.enemies) {
      if (!e.alive || e.spawnT > 0) continue;
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < s.range + e.radius) {
        const a2 = Math.atan2(dx, dz);
        if (angleDiff(a2, ang) < s.arc) {
          // EVOLVED: burning enemies take +25% damage from the dragon's breath
          g.damageEnemy(e, s.dmg * (evolved && e.burn ? 1.25 : 1), { canCrit: true, dot: true, elem: 'burn' });
          e.applyBurn(s.burnDps, s.burnDur);
          if (g.uniques.has('infernoSauce')) {
            for (const o of g.enemies) {
              if (o.alive && o !== e && !o.burn && dist2D(o.pos, e.pos) < 2.5) {
                o.applyBurn(s.burnDps * 0.8, s.burnDur * 0.8);
                g.ps.spawn({ x: o.pos.x, y: 0.8, z: o.pos.z, color: '#f43f5e', speed: 1, up: 2, life: 0.4, size: 0.3 });
              }
            }
          }
        }
      }
    }
    // FLAME JET VFX: layered additive tongue-fan that matches the damage cone
    tempFX(g, FlameJetFX(p.pos.x + Math.sin(ang) * 0.55, p.pos.z + Math.cos(ang) * 0.55, ang, s.range, s.arc));
    // directional streaming embers — fast particles render as fire streaks toward the aim point
    for (let i = 0; i < 3; i++) {
      const a = ang + (Math.random() - 0.5) * s.arc * 1.05;
      const sp = 8 + Math.random() * 6;
      const rc = Math.random();
      g.ps.spawn({
        x: p.pos.x + Math.sin(ang) * 0.6, y: 0.62 + (Math.random() - 0.5) * 0.14, z: p.pos.z + Math.cos(ang) * 0.6,
        vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, vy: 0.4 + Math.random() * 0.7,
        color: rc < 0.25 ? '#ffd93d' : (rc < 0.68 ? '#ff8c1a' : '#e2382e'),
        size: 0.3 + Math.random() * 0.14, life: 0.26 + Math.random() * 0.16, gravity: 1.2, drag: 2.2, blend: 'over', core: false,
      });
    }
    // thin curling smoke at the flame tip (no white core, subtle)
    if (Math.random() < 0.22) {
      const tip = s.range * 0.85;
      g.ps.spawn({ x: p.pos.x + Math.sin(ang) * tip + (Math.random() - 0.5) * 0.6, y: 0.7 + Math.random() * 0.4, z: p.pos.z + Math.cos(ang) * tip + (Math.random() - 0.5) * 0.6, color: 'rgba(84,76,102,0.32)', speed: 0.3, up: 1.4, life: 0.55, size: 0.4, gravity: -0.5, core: false, blend: 'over' });
    }
  }

  // PIZZA CUTTER: twin rolling pizza-saws that ricochet off the arena walls, grating everyone they pass
  firePizza(s) {
    const g = this.game, p = this.game.player;
    this.timer = s.cd;
    this.count++;
    const ang = p.aim;
    const discs = [];
    for (let i = 0; i < 2; i++) {
      const a = ang + (i === 0 ? -0.12 : 0.12);
      g.projectiles.push(new Projectile(g, {
        type: 'pizza',
        x: p.pos.x + Math.sin(a) * 0.6, y: 0.5, z: p.pos.z + Math.cos(a) * 0.6,
        vx: Math.sin(a) * s.projSpeed, vz: Math.cos(a) * s.projSpeed,
        dmg: s.dmg, life: 3.4, radius: 0.68, bounces: s.bounces, spin: 12,
        rehit: 0.3, trailColor: '#ffd93d',
        onHit: (e) => {
          g.ps.burst(e.pos.x, 0.72, e.pos.z, 3, { color: '#ffd93d', speed: 3.2, life: 0.2, size: 0.24, gravity: 2.4 });
          g.audio.play('w_fries', { vol: 0.4, rate: 1.35, throttle: 110 });
        },
      }));
      discs.push(g.projectiles[g.projectiles.length - 1]);
    }
    for (const w of discs) {
      w.onRicochet = () => {
        g.rings.spawn(w.pos.x, w.pos.z, '#ffc93c', 1.5, 0.22);
        g.ps.burst(w.pos.x, 0.6, w.pos.z, 6, { color: '#ffe9a3', speed: 4.5, life: 0.25, size: 0.26, gravity: 3 });
        g.audio.play('w_pop2', { vol: 0.5, rate: 1.25, throttle: 120 });
      };
    }
    tempFX(g, MuzzleFX(p.pos.x + Math.sin(ang) * 0.6, p.pos.z + Math.cos(ang) * 0.6, ang, '#ffd93d', 0.45));
    p.recoilT = 0.1;
    g.audio.play('w_pop1', { vol: 0.6, rate: 1.1 });
  }

  // CLUBPOP: hold to keep whirling a giant lollipop club around you
  fireClubpop(s) {
    const g = this.game, p = this.game.player;
    this.timer = s.cd;
    this.count++;
    if (!this.spinActive) {
      this.spinActive = true;
      this.spinAng = p.aim;
    }
    this.clubTick(s);
  }

  clubTick(s) {
    const g = this.game, p = this.game.player;
    const ang = this.spinAng;
    for (const e of g.enemies) {
      if (!e.alive || e.spawnT > 0) continue;
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < s.range + e.radius) {
        g.damageEnemy(e, s.dmg, { canCrit: true, kbDir: { x: dx / (d || 1), z: dz / (d || 1) }, kb: 4.5 });
      }
    }
    // sweeping candy arc + candy shards
    tempFX(g, SlashFX(p.pos.x, p.pos.z, ang, s.range, 1.4, 'rgba(255,123,169,0.9)'));
    if (Math.random() < 0.6) {
      g.ps.spawn({ x: p.pos.x + Math.sin(ang) * s.range * 0.8, y: 0.7, z: p.pos.z + Math.cos(ang) * s.range * 0.8, color: '#ff9db8', speed: 1.6, up: 2.2, life: 0.32, size: 0.24, gravity: 3 });
    }
    p.swingT = 0.16;
    g.audio.play('w_fries', { vol: 0.5, rate: 0.72 + Math.random() * 0.2, throttle: 115 });
  }

  fireShield(s) {
    const g = this.game;
    this.timer = s.cd;
    if (!g.shieldActive) {
      g.shieldOn(s.hits, s.dur);
      g.audio.play('s_shield', { vol: 0.8 });
    }
  }

  fireBoomerang(s) {
    const g = this.game, p = g.player;
    this.timer = s.cd;
    const ang = p.aim;
    g.audio.play('w_boomerang', { vol: 0.8 });
    g.projectiles.push(new Projectile(g, {
      type: 'boomerang', x: p.pos.x, y: 0.7, z: p.pos.z,
      vx: Math.sin(ang) * s.projSpeed, vz: Math.cos(ang) * s.projSpeed,
      dmg: s.dmg, pierce: 99, life: 2.5, radius: 0.72,
    }));
  }

  fireTurret(s) {
    const g = this.game, p = g.player;
    this.timer = s.cd;
    const comp = new Companion(g, 'turret', { stats: s, life: s.dur, slot: this.slot });
    comp.pos.x = p.pos.x; comp.pos.z = p.pos.z;
    g.companions.push(comp);
    g.audio.play('w_turret', { vol: 0.8 });
    g.rings.spawn(p.pos.x, p.pos.z, '#8a5a2b', 1.6, 0.35);
  }

  fireChiliBomb(s) {
    const g = this.game, p = g.player;
    this.timer = s.cd;
    const pt = this.aimPoint(s.range);
    const dx = pt.x - p.pos.x, dz = pt.z - p.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    const flyT = Math.min(0.8, d / 10);
    g.audio.play('w_bomb_throw', { vol: 0.8 });
    g.projectiles.push(new Projectile(g, {
      type: 'bomb', x: p.pos.x, y: 0.8, z: p.pos.z,
      vx: (dx / d) * (d / flyT), vz: (dz / d) * (d / flyT),
      vy: 4 + flyT * 3, gravity: 11, dmg: 0, life: flyT + 0.1, radius: 0.3, spin: 6,
      onDeath: (x, z) => {
        g.explode(x, z, s.aoe, s.dmg, { color: '#f43f5e', sfx: 'w_chili_boom', shake: 0.35 });
        g.firePatches.push({ x, z, r: s.aoe * 1.1, t: s.groundDur, dps: s.groundDps });
        g.decals.spawn(x, z, '#ff6b3d', s.aoe * 1.1, s.groundDur, 0.42, true);
      },
    }));
  }
}
