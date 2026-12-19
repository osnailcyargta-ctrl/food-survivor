// FOOD SURVIVOR - pure Canvas2D engine: floating grass island in the sky (NO three.js)
// Sky backdrop with drifting clouds, distant floating islands, sun glow + a grassy island arena.
export const ARENA_R = 44;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PX = 16;                 // pre-render pixels per world unit
const MARGIN = 5;              // world units of margin around arena in pre-render

export class Engine {
  constructor(container) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;cursor:default';
    container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    this.dpr = 1;
    this.w = 0; this.h = 0;
    this.viewH = 26;                       // world units visible vertically
    this.zoom = 40;
    this.cam = { x: 0, y: 0 };
    this.camTarget = { x: 0, y: 0 };
    this.camShake = 0; this.shakeX = 0; this.shakeY = 0;

    this.arenaCanvas = null;
    this.arenaWorld = 0;

    // defensive no-op scene shim (legacy call sites)
    this.scene = { add() {}, remove() {} };
    this.camera = this;                    // floaters call worldToScreen via this handle

    this.buildSky();
    this.onResize();
    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = w; this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.zoom = Math.min(h / this.viewH, w / (this.viewH * 1.15));
    this.zoom = Math.max(18, this.zoom);
    this.buildSky();
  }

  // ---------------- SKY (clouds, birds, distant islands) ----------------
  buildSky() {
    // parallax cloud layers (u/v anchored, drift with time in render)
    this.clouds = [];
    const nClouds = 12;
    for (let i = 0; i < nClouds; i++) {
      const big = Math.random() < 0.4;
      this.clouds.push({
        u: Math.random(), v: 0.04 + Math.random() * 0.62,
        s: (big ? 1.7 : 0.9) + Math.random() * 0.7,
        par: 0.04 + Math.random() * 0.07,
        drift: 0.006 + Math.random() * 0.012,
        seed: Math.random() * 100,
        soft: Math.random() < 0.5,
      });
    }
    // distant floating islands on the horizon
    this.farIslands = [
      { u: 0.13, v: 0.30, s: 1.0, par: 0.02, hue: 0 },
      { u: 0.78, v: 0.20, s: 0.7, par: 0.03, hue: 1 },
      { u: 0.55, v: 0.10, s: 0.5, par: 0.045, hue: 2 },
      { u: 0.30, v: 0.13, s: 0.45, par: 0.05, hue: 1 },
    ];
    // birds
    this.birds = [];
    for (let i = 0; i < 5; i++) {
      this.birds.push({ u: Math.random(), v: 0.08 + Math.random() * 0.4, ph: Math.random() * 10, sp: 0.01 + Math.random() * 0.015, par: 0.03 });
    }
  }

  drawCloud(ctx, x, y, s, soft) {
    // blobby cartoon cloud: overlapping rounded lobes
    const lobes = [
      [0, 0, 1.0], [-0.85, 0.16, 0.72], [0.8, 0.14, 0.78], [-0.38, -0.3, 0.62], [0.42, -0.26, 0.58],
    ];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s * 0.82);
    if (soft) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
    }
    for (const [lx, ly, lr] of lobes) {
      ctx.beginPath();
      ctx.arc(lx * 34, ly * 26, lr * 26, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!soft) {
      // warm underside shading
      ctx.fillStyle = 'rgba(120,150,200,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 20, 52, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawFarIsland(ctx, x, y, s, hue) {
    // tiny distant floating island silhouette: grass top, dirt bottom, trailing rocks
    const grass = ['#7cc23a', '#8fd04a', '#6fb444'][hue % 3];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 10, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = grass;
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(-40, 2);
    ctx.quadraticCurveTo(-18, 40, -4, 52);
    ctx.quadraticCurveTo(16, 36, 40, 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4520';
    ctx.beginPath();
    ctx.moveTo(-24, 12); ctx.quadraticCurveTo(-8, 38, -2, 50); ctx.quadraticCurveTo(10, 34, 24, 10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = grass;
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 13, 0, 0, Math.PI * 2); ctx.fill();
    // trailing rocks
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.arc(-52, 34, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(50, 30, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---------------- ARENA (pre-rendered once per chapter) ----------------
  buildArena(chapterSeed, chapterColor) {
    const sizePx = Math.ceil((ARENA_R + 3 + MARGIN) * 2 * PX);
    const off = document.createElement('canvas');
    off.width = sizePx; off.height = sizePx;
    const ctx = off.getContext('2d');
    const cx = sizePx / 2, cy = sizePx / 2;
    const rand = mulberry32(chapterSeed * 7919 + 13);
    const U = (v) => v * PX; // world units -> px

    ctx.save();
    ctx.translate(cx, cy);

    const R = ARENA_R + 3;
    // ---- floating island underside: dirt cliffs with rock chunks & roots ----
    // soft drop shadow on the sky below
    ctx.fillStyle = 'rgba(30,40,80,0.25)';
    ctx.beginPath(); ctx.ellipse(0, U(5.2), U(R + 2.2), U(R + 2.2), 0, 0, Math.PI * 2); ctx.fill();
    // deep dirt layer
    ctx.fillStyle = '#5e3d1b';
    ctx.beginPath(); ctx.ellipse(0, U(4.4), U(R + 1.2), U(R + 1.2), 0, 0, Math.PI * 2); ctx.fill();
    // mid dirt layer
    ctx.fillStyle = '#7c4f22';
    ctx.beginPath(); ctx.ellipse(0, U(3.2), U(R + 1.2), U(R + 1.2), 0, 0, Math.PI * 2); ctx.fill();
    // dirt band just under the grass
    ctx.fillStyle = '#9a6530';
    ctx.beginPath(); ctx.ellipse(0, U(2.2), U(R + 1.2), U(R + 1.2), 0, 0, Math.PI * 2); ctx.fill();

    // ---- grass top ----
    const grad = ctx.createRadialGradient(-U(9), -U(11), U(7), 0, 0, U(R));
    grad.addColorStop(0, '#a8df58');
    grad.addColorStop(0.55, '#8fce46');
    grad.addColorStop(0.85, '#7cb83c');
    grad.addColorStop(1, '#6da534');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, 0, U(R), 0, Math.PI * 2); ctx.fill();

    // mowed-grass stripes (subtle)
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, U(R), 0, Math.PI * 2); ctx.clip();
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = '#ffffff';
    for (let i = -30; i < 30; i += 4) {
      ctx.beginPath();
      ctx.moveTo(U(i), U(-ARENA_R - 4));
      ctx.lineTo(U(i + 4), U(-ARENA_R - 4));
      ctx.lineTo(U(i + 4 + 20), U(ARENA_R + 4));
      ctx.lineTo(U(i + 20), U(ARENA_R + 4));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // dirt patches
    for (let i = 0; i < 12; i++) {
      const a = rand() * Math.PI * 2, r = rand() * (ARENA_R - 6);
      ctx.fillStyle = 'rgba(140,100,55,0.4)';
      ctx.beginPath(); ctx.ellipse(U(Math.cos(a) * r), U(Math.sin(a) * r), U(2 + rand() * 3), U(1.5 + rand() * 2.2), rand() * 3, 0, Math.PI * 2); ctx.fill();
    }

    // grass tufts
    for (let i = 0; i < 90; i++) {
      const a = rand() * Math.PI * 2, r = rand() * (ARENA_R - 2);
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const s = 0.3 + rand() * 0.5;
      ctx.strokeStyle = rand() < 0.5 ? '#5f9e2c' : '#69ab31';
      ctx.lineWidth = U(0.09);
      ctx.lineCap = 'round';
      for (let j = -1; j <= 1; j++) {
        ctx.beginPath();
        ctx.moveTo(U(x), U(y));
        ctx.quadraticCurveTo(U(x + j * s * 0.4), U(y - s * 0.9), U(x + j * s * 0.8), U(y - s * 1.3));
        ctx.stroke();
      }
    }

    // flowers
    const flowerCols = ['#ff7ba9', '#ffd93d', '#fff7e8', '#a56be8'];
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2, r = 4 + rand() * (ARENA_R - 8);
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const s = 0.24 + rand() * 0.22;
      ctx.strokeStyle = '#5f9e2c'; ctx.lineWidth = U(0.07);
      ctx.beginPath(); ctx.moveTo(U(x), U(y)); ctx.lineTo(U(x), U(y - s * 1.6)); ctx.stroke();
      const col = flowerCols[(rand() * flowerCols.length) | 0];
      for (let j = 0; j < 5; j++) {
        const fa = (j / 5) * Math.PI * 2 + rand();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(U(x) + Math.cos(fa) * U(s * 0.6), U(y - s * 1.6) + Math.sin(fa) * U(s * 0.6), U(s * 0.42), U(s * 0.42), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ff9d3c';
      ctx.beginPath(); ctx.arc(U(x), U(y - s * 1.6), U(s * 0.3), 0, Math.PI * 2); ctx.fill();
    }

    // bushes (two-tone green blobs)
    for (let i = 0; i < 12; i++) {
      const a = rand() * Math.PI * 2, r = 8 + rand() * (ARENA_R - 12);
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const s = 1 + rand() * 1.3;
      ctx.fillStyle = 'rgba(30,60,20,0.3)';
      ctx.beginPath(); ctx.ellipse(U(x), U(y + s * 0.5), U(s * 1.15), U(s * 0.34), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5da332';
      ctx.beginPath(); ctx.arc(U(x - s * 0.5), U(y - s * 0.35), U(s * 0.62), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(U(x + s * 0.5), U(y - s * 0.35), U(s * 0.62), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(U(x), U(y - s * 0.75), U(s * 0.7), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7cc23a';
      ctx.beginPath(); ctx.arc(U(x - s * 0.45), U(y - s * 0.5), U(s * 0.42), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(U(x + s * 0.42), U(y - s * 0.48), U(s * 0.4), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(U(x), U(y - s * 0.85), U(s * 0.45), 0, Math.PI * 2); ctx.fill();
    }

    // stones
    for (let i = 0; i < 20; i++) {
      const a = rand() * Math.PI * 2, r = rand() * (ARENA_R - 3);
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const s = 0.2 + rand() * 0.4;
      ctx.fillStyle = 'rgba(30,45,20,0.3)';
      ctx.beginPath(); ctx.ellipse(U(x), U(y + s * 0.7), U(s * 1.2), U(s * 0.5), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a8b0a0';
      ctx.strokeStyle = '#5a6350'; ctx.lineWidth = U(0.08);
      ctx.beginPath();
      const k = 6;
      for (let j = 0; j <= k; j++) {
        const aa = (j / k) * Math.PI * 2;
        const rr = s * (0.8 + rand() * 0.4);
        const px2 = U(x) + Math.cos(aa) * U(rr), py2 = U(y) + Math.sin(aa) * U(rr) - U(s * 0.7);
        if (j === 0) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.arc(U(x) - U(s * 0.25), U(y) - U(s * 0.95), U(s * 0.3), 0, Math.PI * 2); ctx.fill();
    }

    // ---- center emblem: stone circle + plate with fork & spoon ----
    ctx.fillStyle = '#8d9c7d';
    ctx.beginPath(); ctx.arc(0, 0, U(7.2), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6f7d61'; ctx.lineWidth = U(0.5);
    ctx.setLineDash([U(1.1), U(0.9)]);
    ctx.beginPath(); ctx.arc(0, 0, U(6.7), 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // plate
    ctx.fillStyle = '#fff7e8';
    ctx.beginPath(); ctx.arc(0, 0, U(4.6), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9c2b0'; ctx.lineWidth = U(0.28);
    ctx.beginPath(); ctx.arc(0, 0, U(3.7), 0, Math.PI * 2); ctx.stroke();
    // fork & spoon crossed
    ctx.strokeStyle = '#8a8a97'; ctx.lineWidth = U(0.42); ctx.lineCap = 'round';
    ctx.save(); ctx.rotate(-0.6);
    ctx.beginPath(); ctx.moveTo(0, U(2.6)); ctx.lineTo(0, U(-2.2)); ctx.stroke();
    ctx.lineWidth = U(0.3);
    for (const fx of [-0.42, -0.14, 0.14, 0.42]) {
      ctx.beginPath(); ctx.moveTo(U(fx), U(-2.2)); ctx.lineTo(U(fx), U(-3.4)); ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.rotate(0.6);
    ctx.strokeStyle = '#8a8a97'; ctx.lineWidth = U(0.42);
    ctx.beginPath(); ctx.moveTo(0, U(2.6)); ctx.lineTo(0, U(-1.4)); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, U(-2.3), U(0.9), U(1.2), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    // little ketchup drip on the plate rim
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath(); ctx.arc(U(2.9), U(-1.6), U(0.42), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c22744';
    ctx.beginPath(); ctx.arc(U(3.0), U(-1.5), U(0.2), 0, Math.PI * 2); ctx.fill();

    // chapter tint edge ring
    ctx.strokeStyle = chapterColor || '#9be24b';
    ctx.globalAlpha = 0.5; ctx.lineWidth = U(1.9);
    ctx.beginPath(); ctx.arc(0, 0, U(ARENA_R + 1.6), 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.22; ctx.lineWidth = U(3.4);
    ctx.beginPath(); ctx.arc(0, 0, U(ARENA_R + 2.4), 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();

    // ---- trailing rock bits under the island edge (floating debris) ----
    const rand2 = mulberry32(chapterSeed * 104729 + 7);
    for (let i = 0; i < 14; i++) {
      const a = rand2() * Math.PI * 2;
      const dist = R + 1.5 + rand2() * 2.5;
      const x = cx + Math.cos(a) * dist * PX;
      const y = cy + Math.sin(a) * dist * PX + (5 + rand2() * 4) * PX;
      const s = (0.5 + rand2() * 1.1) * PX;
      ctx.fillStyle = '#7c4f22';
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.8, x + s * 0.5, y - s * 0.4);
      ctx.quadraticCurveTo(x + s, y - s * 0.1, x + s * 0.6, y + s * 0.7);
      ctx.quadraticCurveTo(x, y + s * 1.1, x - s, y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6da534';
      ctx.beginPath(); ctx.ellipse(x, y - s * 0.5, s * 0.7, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    }

    this.arenaCanvas = off;
    this.arenaWorld = sizePx / PX;
  }

  // ---------------- CAMERA ----------------
  updateCameraFollow(pos, dt) {
    const k = 1 - Math.pow(0.001, dt);
    this.camTarget.x += (pos.x - this.camTarget.x) * k;
    this.camTarget.y += ((pos.z !== undefined ? pos.z : pos.y) - this.camTarget.y) * k;
    let sx = 0, sy = 0;
    if (this.camShake > 0) {
      this.camShake -= dt;
      const s = this.camShake * 26 * this.zoom / 40;
      sx = (Math.random() - 0.5) * s; sy = (Math.random() - 0.5) * s;
    }
    this.shakeX = sx; this.shakeY = sy;
    this.cam.x = this.camTarget.x;
    this.cam.y = this.camTarget.y;
  }

  shake(amount = 0.5) { this.camShake = Math.max(this.camShake, amount); }

  // per-weapon custom crosshair cursor: a themed SVG crosshair tinted with the weapon color
  setWeaponCursor(id) {
    const CURSORS = {
      fries:   { color: '#ffd93d', shape: 'blade' },
      cherry:  { color: '#f43f5e', shape: 'dot' },
      melon:   { color: '#5cb643', shape: 'dot' },
      banana:  { color: '#ffc93c', shape: 'big' },
      frosty:  { color: '#4cd7e8', shape: 'diamond' },
      popcorn: { color: '#fff7e8', shape: 'dot' },
      cheese:  { color: '#ffc93c', shape: 'bolt' },
      chili:   { color: '#f43f5e', shape: 'flame' },
    };
    const c = CURSORS[id] || { color: '#ffd93d', shape: 'dot' };
    const col = c.color, R = 13, inner = 4.5;
    // center glyph per weapon family
    let glyph = '';
    if (c.shape === 'blade') glyph = `<rect x='11.5' y='4' width='5' height='9' rx='1.5' fill='${col}' stroke='#2a2140' stroke-width='1.4' transform='rotate(45 14 13)'/>`;
    else if (c.shape === 'diamond') glyph = `<path d='M14 8 L19 13 L14 18 L9 13 Z' fill='${col}' stroke='#2a2140' stroke-width='1.4'/>`;
    else if (c.shape === 'bolt') glyph = `<path d='M15.5 6 L10.5 13.5 L13.5 13.5 L12 20 L17.5 12 L14 12 Z' fill='${col}' stroke='#2a2140' stroke-width='1.3'/>`;
    else if (c.shape === 'flame') glyph = `<path d='M14 7 C17 10 17.5 12 16.5 14.5 C16 16.3 14.8 17.3 14 17.3 C13.2 17.3 12 16.3 11.5 14.5 C10.5 12 11 10 14 7 Z' fill='${col}' stroke='#2a2140' stroke-width='1.3'/>`;
    else if (c.shape === 'big') glyph = `<circle cx='14' cy='13' r='3.6' fill='${col}' stroke='#2a2140' stroke-width='1.4'/><circle cx='14' cy='13' r='1.2' fill='#2a2140'/>`;
    else glyph = `<circle cx='14' cy='13' r='2.6' fill='${col}' stroke='#2a2140' stroke-width='1.4'/>`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>`
      + `<g fill='none' stroke='${col}' stroke-width='2' stroke-linecap='round'>`
      + `<path d='M14 ${13 - R} L14 ${13 - inner}'/><path d='M14 ${13 + inner} L14 ${13 + R}'/>`
      + `<path d='M${14 - R} 13 L${14 - inner} 13'/><path d='M${14 + inner} 13 L${14 + R} 13'/>`
      + `</g><g stroke='#2a2140' stroke-width='1' stroke-linecap='round' opacity='0.55'>`
      + `<path d='M14 ${13 - R} L14 ${13 - inner}'/><path d='M14 ${13 + inner} L14 ${13 + R}'/>`
      + `<path d='M${14 - R} 13 L${14 - inner} 13'/><path d='M${14 + inner} 13 L${14 + R} 13'/></g>`
      + glyph + `</svg>`;
    this.canvas.style.cursor = `url("data:image/svg+xml,${encodeURIComponent(svg)}") 14 14, crosshair`;
  }

  // screen (CSS px) -> world
  screenToWorld(sx, sy) {
    return {
      x: (sx - this.w / 2 - this.shakeX) / this.zoom + this.cam.x,
      z: (sy - this.h / 2 - this.shakeY) / this.zoom + this.cam.y,
    };
  }

  // world -> screen (CSS pixels)
  worldToScreen(x, y, z) {
    return {
      x: (x - this.cam.x) * this.zoom + this.w / 2 + this.shakeX,
      y: (z - this.cam.y) * this.zoom + this.h / 2 + this.shakeY - (y || 0) * this.zoom * 0.75,
    };
  }

  beginWorld(ctx) {
    ctx.save();
    ctx.translate(this.w / 2 + this.shakeX, this.h / 2 + this.shakeY);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.cam.x, -this.cam.y);
  }
  endWorld(ctx) { ctx.restore(); }

  // ---------------- FRAME ----------------
  render(drawWorld) {
    const ctx = this.ctx;
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = performance.now() / 1000;

    // ---- daytime sky over the clouds ----
    const sky = ctx.createLinearGradient(0, 0, 0, this.h);
    sky.addColorStop(0, '#4f9be0');
    sky.addColorStop(0.45, '#7db9ec');
    sky.addColorStop(0.78, '#a8d5f2');
    sky.addColorStop(1, '#cfeaf8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.w, this.h);
    // sun glow
    const sunX = this.w * 0.82 - this.cam.x * 1.2;
    const sunY = this.h * 0.16 - this.cam.y * 1.2;
    const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, this.h * 0.5);
    sg.addColorStop(0, 'rgba(255,244,200,0.9)');
    sg.addColorStop(0.18, 'rgba(255,236,170,0.45)');
    sg.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, this.w, this.h);

    // ---- far floating islands (behind everything) ----
    for (const isl of this.farIslands) {
      const px = ((isl.u * this.w - this.cam.x * isl.par * 6) % (this.w + 400) + (this.w + 400)) % (this.w + 400) - 200;
      const py = isl.v * this.h - this.cam.y * isl.par * 6 + Math.sin(t * 0.5 + isl.u * 9) * 6;
      this.drawFarIsland(ctx, px, py, 0.8 + isl.s, isl.hue);
    }

    // ---- soft back clouds ----
    for (const c of this.clouds) {
      if (!c.soft) continue;
      const px = ((c.u * this.w + t * c.drift * this.w * 0.06 - this.cam.x * c.par * 6) % (this.w + 360) + (this.w + 360)) % (this.w + 360) - 180;
      const py = c.v * this.h - this.cam.y * c.par * 6 + Math.sin(t * 0.4 + c.seed) * 5;
      this.drawCloud(ctx, px, py, c.s * 0.9, true);
    }

    // ---- far birds ----
    for (const b of this.birds) {
      const px = ((b.u * this.w + t * b.sp * this.w) % (this.w + 200) + (this.w + 200)) % (this.w + 200) - 100;
      const py = b.v * this.h - this.cam.y * b.par * 6 + Math.sin(t * 2 + b.ph) * 8;
      ctx.strokeStyle = 'rgba(40,50,80,0.55)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      const fl = Math.sin(t * 9 + b.ph) * 4;
      ctx.beginPath();
      ctx.moveTo(px - 7, py - fl); ctx.quadraticCurveTo(px, py + 2, px, py);
      ctx.quadraticCurveTo(px, py + 2, px + 7, py - fl);
      ctx.stroke();
    }

    // ---- near clouds (in front of distant islands) ----
    for (const c of this.clouds) {
      if (c.soft) continue;
      const px = ((c.u * this.w + t * c.drift * this.w * 0.08 - this.cam.x * c.par * 6) % (this.w + 360) + (this.w + 360)) % (this.w + 360) - 180;
      const py = c.v * this.h - this.cam.y * c.par * 6 + Math.sin(t * 0.4 + c.seed) * 5;
      this.drawCloud(ctx, px, py, c.s, false);
    }

    // world layer
    this.beginWorld(ctx);
    if (this.arenaCanvas) {
      const half = this.arenaWorld / 2;
      ctx.drawImage(this.arenaCanvas, -half, -half, this.arenaWorld, this.arenaWorld);
    }
    drawWorld(ctx);
    this.endWorld(ctx);
  }
}
