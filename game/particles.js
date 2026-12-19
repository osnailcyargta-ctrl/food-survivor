// FOOD SURVIVOR - 2D VFX: pooled canvas particles, shockwave rings, ground decals, DOM floaters

export class ParticleSystem {
  constructor(_scene, max = 1400) {
    this.max = max;
    this.p = [];
  }

  spawn(opts) {
    if (this.p.length >= this.max) return;
    const sp = opts.spread !== undefined ? opts.spread : 1;
    const s = opts.speed !== undefined ? opts.speed : 3;
    const a = Math.random() * Math.PI * 2;
    const up = opts.up !== undefined ? opts.up : 2;
    this.p.push({
      x: opts.x, y: opts.y !== undefined ? opts.y : 0.5, z: opts.z,
      // explicit velocity override (used by converge / directional FX)
      vx: opts.vx !== undefined ? opts.vx : Math.cos(a) * s * Math.random() * sp,
      vy: opts.vy !== undefined ? opts.vy : up * (0.4 + Math.random() * 0.8),
      vz: opts.vz !== undefined ? opts.vz : Math.sin(a) * s * Math.random() * sp,
      color: opts.color || '#ffd93d',
      size: opts.size || 0.35,
      life: opts.life || 0.6,
      maxLife: opts.life || 0.6,
      alpha: opts.alpha !== undefined ? opts.alpha : 1,
      grav: opts.gravity !== undefined ? opts.gravity : -6,
      drag: opts.drag !== undefined ? opts.drag : 2,
      core: opts.core !== undefined ? opts.core : true,   // false = no white inner core (smoke / soft fx)
      blend: opts.blend || 'add',                          // 'over' = normal blending (fire/smoke on bright ground)
    });
  }

  burst(x, y, z, n, opts) { for (let i = 0; i < n; i++) this.spawn({ x, y, z, ...opts }); }

  update(dt) {
    const p = this.p;
    for (let i = p.length - 1; i >= 0; i--) {
      const q = p[i];
      q.life -= dt;
      if (q.life <= 0) { p[i] = p[p.length - 1]; p.pop(); continue; }
      const dr = Math.max(0, 1 - q.drag * dt);
      q.vx *= dr; q.vz *= dr;
      q.vy += q.grav * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.y < 0.05) { q.y = 0.05; q.vy *= -0.4; }
      q.a = Math.min(q.alpha, (q.life / q.maxLife) * 1.4);
    }
  }

  draw(ctx) {
    if (!this.p.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const q of this.p) {
      const t = q.life / q.maxLife;
      const r = q.size * (0.5 + t * 0.7);
      const sx = q.x, sy = q.z - q.y * 0.75;
      ctx.globalAlpha = Math.max(0, Math.min(1, q.a !== undefined ? q.a : q.alpha));
      // per-particle blend: additive sparks vs normal-blended fire/smoke
      ctx.globalCompositeOperation = q.blend === 'over' ? 'source-over' : 'lighter';
      const v = Math.hypot(q.vx, q.vy * 0.5, q.vz);
      if (v > 4.5) {
        // fast particles render as motion streaks (sparks)
        const k = Math.min(3.2, v * 0.22);
        ctx.strokeStyle = q.color;
        ctx.lineWidth = Math.max(0.06, r * 0.9);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - q.vx * 0.04 * k, sy - (q.vz - q.vy * 0.75) * 0.04 * k);
        ctx.stroke();
        if (q.core !== false) {
          ctx.fillStyle = '#fff7e8';
          ctx.beginPath(); ctx.arc(sx, sy, r * 0.45, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // soft glow: halo + bright core (opt-out for smoke / soft fx)
        ctx.fillStyle = q.color;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
        if (r > 0.3 && q.core !== false) {
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.beginPath(); ctx.arc(sx, sy, r * 0.45, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }
}

export class RingPool {
  constructor(_scene, n = 24) {
    this.items = [];
    for (let i = 0; i < n; i++) this.items.push({ life: 0, maxLife: 1, maxR: 3, x: 0, z: 0, color: '#ffd93d', y: 0.06 });
  }
  spawn(x, z, color, maxR = 3, life = 0.4, y = 0.06) {
    const it = this.items.find(i => i.life <= 0);
    if (!it) return;
    it.life = life; it.maxLife = life; it.maxR = maxR;
    it.x = x; it.z = z; it.color = color; it.y = y;
  }
  update(dt) {
    for (const it of this.items) if (it.life > 0) it.life -= dt;
  }
  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const it of this.items) {
      if (it.life <= 0) continue;
      const t = 1 - it.life / it.maxLife;
      ctx.globalAlpha = 0.85 * (1 - t);
      ctx.strokeStyle = it.color;
      ctx.lineWidth = 0.28 * (1 - t * 0.6);
      ctx.beginPath();
      ctx.ellipse(it.x, it.z - it.y * 0.75, (0.3 + t * it.maxR), (0.3 + t * it.maxR) * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export class DecalPool {
  constructor(_scene, n = 48) {
    this.items = [];
    for (let i = 0; i < n; i++) this.items.push({ life: 0, maxLife: 1, r: 1, op: 0.4, growth: 0, x: 0, z: 0, color: '#4cd7e8', rot: 0 });
  }
  spawn(x, z, color, r, life, opacity = 0.4, growth = 0) {
    const it = this.items.find(i => i.life <= 0);
    if (!it) return;
    it.life = life; it.maxLife = life; it.r = r; it.op = opacity; it.growth = growth;
    it.x = x; it.z = z; it.color = color; it.rot = Math.random() * 6;
  }
  update(dt) {
    for (const it of this.items) if (it.life > 0) it.life -= dt;
  }
  draw(ctx) {
    for (const it of this.items) {
      if (it.life <= 0) continue;
      const t = it.life / it.maxLife;
      const r = it.growth ? it.r * Math.min(1, (1 - t) * 4) : it.r;
      ctx.globalAlpha = it.op * Math.min(1, t * 3);
      ctx.fillStyle = it.color;
      ctx.beginPath(); ctx.ellipse(it.x, it.z, r, r * 0.44, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// DOM damage numbers pool
export class FloaterPool {
  constructor(root) {
    this.root = root;
    this.items = [];
    for (let i = 0; i < 36; i++) {
      const d = document.createElement('div');
      d.className = 'floater';
      root.appendChild(d);
      this.items.push({ el: d, life: 0, vx: 0, vy: 0, sx: 0, sy: 0 });
    }
  }
  spawn(x, y, z, text, cls = '', engine) {
    if (!engine || !engine.worldToScreen) return;
    const v = engine.worldToScreen(x, y, z);
    const it = this.items.find(i => i.life <= 0) || this.items[0];
    it.life = 0.75;
    it.sx = v.x; it.sy = v.y;
    it.vx = (Math.random() - 0.5) * 40;
    it.vy = -70 - Math.random() * 40;
    it.el.textContent = text;
    it.el.className = 'floater ' + cls;
    it.el.style.transform = `translate(${v.x}px, ${v.y}px)`;
    it.el.style.opacity = 1;
  }
  update(dt) {
    for (const it of this.items) {
      if (it.life <= 0) continue;
      it.life -= dt;
      if (it.life <= 0) { it.el.style.opacity = 0; continue; }
      it.vy += 160 * dt;
      it.sx += it.vx * dt; it.sy += it.vy * dt;
      const scale = it.life > 0.55 ? 1.25 - (0.75 - it.life) * 1.2 : 0.8 + it.life * 0.5;
      it.el.style.transform = `translate(${it.sx}px, ${it.sy}px) scale(${Math.max(0.5, Math.min(1.25, scale))})`;
      it.el.style.opacity = Math.min(1, it.life * 2.5);
    }
  }
}
