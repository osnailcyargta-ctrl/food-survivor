// FOOD SURVIVOR - 2D canvas sprite drawing (replaces 3D models). Cartoon style: thick ink outlines.
export const INK = '#2A2140';

export function o(ctx, w = 0.09) { ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
export function fc(ctx, x, y, r, fill, w = 0.09, stroke = INK, tint = null) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = tint || fill; ctx.fill();
  if (stroke) { o(ctx, w); ctx.strokeStyle = stroke; ctx.stroke(); }
}
function el(ctx, x, y, rx, ry, fill, w = 0, stroke = INK, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  if (w) { o(ctx, w); ctx.strokeStyle = stroke; ctx.stroke(); }
}
function rr(ctx, x, y, w2, h2, r, fill, ow = 0.09) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w2, h2, r); else ctx.rect(x, y, w2, h2);
  ctx.fillStyle = fill; ctx.fill();
  if (ow) { o(ctx, ow); ctx.stroke(); }
}
export function shadow(ctx, rx = 0.5, ry = 0.2, a = 0.35) {
  el(ctx, 0, 0.06, rx, ry, 'rgba(20,14,44,' + a + ')');
}
// world aim angle -> canvas rotation
export function screenAng(a) { return Math.atan2(Math.cos(a), Math.sin(a)); }

function eyes(ctx, x, y, s = 0.11, spread = 0.17, look = 0) {
  for (const sgn of [-1, 1]) {
    fc(ctx, x + sgn * spread, y, s, '#ffffff', 0.05);
    fc(ctx, x + sgn * spread + look * 0.03, y + 0.02, s * 0.5, INK, 0, null);
  }
}

// ================= PLAYER =================
export function drawPlayer(ctx, p, time, game) {
  const bob = p.visBob || 0;
  const flip = p.visFlip || 1;
  shadow(ctx, 0.5, 0.2);
  ctx.save();
  if (p.invuln > 0 && p.dashT <= 0) ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(time * 22));
  if (p.dashT > 0) ctx.globalAlpha = 0.8;
  ctx.translate(0, -bob);
  ctx.scale(flip, 1);
  const body = p.hurtFlashT > 0 ? '#ff5e8a' : (p.charDef.color || '#ffd93d');
  // feet
  const step = p.walking ? Math.sin(p.walkT) * 0.09 : 0;
  el(ctx, -0.2, -0.03 + step, 0.13, 0.1, INK);
  el(ctx, 0.2, -0.03 - step, 0.13, 0.1, INK);
  // scarf
  el(ctx, 0, -0.28, 0.36, 0.12, '#f43f5e', 0.08);
  // body
  fc(ctx, 0, -0.52, 0.52, body, 0.1);
  // highlight
  ctx.globalAlpha *= 0.5;
  el(ctx, -0.18, -0.72, 0.2, 0.12, 'rgba(255,255,255,0.5)');
  ctx.globalAlpha = p.invuln > 0 && p.dashT <= 0 ? 0.55 + 0.45 * Math.abs(Math.sin(time * 22)) : (p.dashT > 0 ? 0.8 : 1);
  // chef hat
  fc(ctx, -0.22, -1.0, 0.2, '#ffffff', 0.08);
  fc(ctx, 0.0, -1.06, 0.24, '#ffffff', 0.08);
  fc(ctx, 0.22, -1.0, 0.2, '#ffffff', 0.08);
  rr(ctx, -0.4, -0.95, 0.8, 0.18, 0.09, '#fff7e8', 0.08);
  // headphones
  ctx.beginPath(); ctx.arc(0, -0.62, 0.52, Math.PI * 1.15, Math.PI * 1.85);
  o(ctx, 0.09); ctx.strokeStyle = '#4cd7e8'; ctx.stroke();
  el(ctx, -0.5, -0.58, 0.12, 0.1, '#4cd7e8', 0.08);
  el(ctx, 0.5, -0.58, 0.12, 0.1, '#4cd7e8', 0.08);
  // face
  eyes(ctx, 0, -0.5, 0.11, 0.17);
  el(ctx, -0.32, -0.38, 0.07, 0.045, 'rgba(255,120,160,0.8)');
  el(ctx, 0.32, -0.38, 0.07, 0.045, 'rgba(255,120,160,0.8)');
  ctx.beginPath(); ctx.arc(0, -0.42, 0.14, 0.2, Math.PI - 0.2);
  o(ctx, 0.055); ctx.stroke();
  ctx.restore();
}

// ================= WEAPON HELD (rotated toward aim) =================
// swing: 1 -> 0 over the slash. windup behind, snap forward, ease back.
// recoil: guns kick back along the aim axis. charge: banana peel opens.
export function drawWeaponHeld(ctx, id, aim, opts = {}) {
  // snap the held weapon visual to 16 directions
  const SNAP = Math.PI / 8;
  const snapped = Math.round(aim / SNAP) * SNAP;
  const t = opts.t || 0;
  const swing = opts.swing || 0;           // 1 = just started
  const recoil = opts.recoil || 0;
  const stab = opts.stab || 0;             // 1 = just started (frosty downward stab)
  const charge = opts.charge !== undefined ? opts.charge : -1;
  const walking = opts.walking;
  const walkT = opts.walkT || 0;
  // idle sway + walk bob
  const sway = Math.sin(t * 2.4) * 0.045 + (walking ? Math.sin(walkT) * 0.06 : 0);
  const bobY = (walking ? Math.abs(Math.sin(walkT)) * -0.05 : Math.sin(t * 3) * 0.015);
  // melee swing arc: windup back (-1.15) sweeping to +0.85 with ease-out
  let swingRot = 0, swingExt = 0, squash = 1;
  if (swing > 0) {
    const q = 1 - swing;                                   // 0 -> 1 through the slash
    const e = 1 - Math.pow(1 - q, 3);                      // easeOutCubic
    swingRot = -1.15 + 2.0 * e;
    swingExt = Math.sin(q * Math.PI) * 0.16;               // lunge outward mid-slash
    squash = 1 + 0.18 * Math.sin(q * Math.PI);
  }
  // frosty stab: snap UP then hammer DOWN into the ground (tip-first)
  let stabRot = 0, stabDip = 0;
  if (stab > 0) {
    const q = 1 - stab;                                    // 0 -> 1 through the stab
    const rise = Math.min(1, q / 0.3);                     // windup up in the first 30%
    const drop = Math.max(0, (q - 0.3) / 0.7);             // then slam down
    const dd = drop * drop;                                // accelerating drop
    stabRot = -0.85 * rise + 1.8 * dd;
    stabDip = 0.6 * dd;
  }
  ctx.save();
  ctx.translate(0, -0.5 + bobY + stabDip * 0.45);
  ctx.rotate(screenAng(snapped) + sway + swingRot - recoil * 0.12 + stabRot);
  // when the tip points screen-left the rotated shape would be upside-down:
  // mirror it vertically in shape space so the top of the weapon stays on top on BOTH sides
  if (Math.sin(snapped) < 0) ctx.scale(1, -1);
  ctx.translate(0.42 + swingExt - recoil * 0.16 + stabDip * 0.55, 0);
  ctx.scale(1.5 * squash, 1.5 * (2 - squash));
  // EVOLVED weapons: pulsing golden aura + orbiting sparks around the weapon
  if (opts.evolved) {
    const pulse = 0.62 + Math.sin(t * 5.2) * 0.24;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ag = ctx.createRadialGradient(0.15, 0, 0, 0.15, 0, 1.15);
    ag.addColorStop(0, 'rgba(255,222,120,' + (0.55 * pulse) + ')');
    ag.addColorStop(0.55, 'rgba(255,180,70,' + (0.3 * pulse) + ')');
    ag.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(0.15, 0, 1.15, 0, Math.PI * 2); ctx.fill();
    // orbiting evolve sparks
    for (let i = 0; i < 3; i++) {
      const a = t * 3.2 + (i / 3) * Math.PI * 2;
      const ox = 0.15 + Math.cos(a) * 0.55;
      const oy = Math.sin(a) * 0.34;
      ctx.globalAlpha = 0.65 + Math.sin(t * 8 + i * 2) * 0.3;
      ctx.fillStyle = i % 2 ? '#ffd93d' : '#fff3b0';
      ctx.beginPath(); ctx.arc(ox, oy, 0.055, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  drawWeaponShape(ctx, id, t, charge);
  ctx.restore();
}

function drawWeaponShape(ctx, id, t, charge) {
  switch (id) {
    case 'fries': { // POTATO SWORD: chunky potato handle, ketchup guard, blade is a BUNDLE of fries
      // potato handle (dirt-brown, knobbly)
      rr(ctx, -0.42, -0.09, 0.4, 0.18, 0.09, '#a5713c', 0.07);
      ctx.globalAlpha = 0.5;
      fc(ctx, -0.32, -0.03, 0.03, '#7c4f22', 0, null);
      fc(ctx, -0.18, 0.03, 0.026, '#7c4f22', 0, null);
      fc(ctx, -0.26, -0.05, 0.02, '#7c4f22', 0, null);
      ctx.globalAlpha = 1;
      // ketchup-red guard
      rr(ctx, -0.06, -0.17, 0.14, 0.34, 0.06, '#f43f5e', 0.07);
      ctx.globalAlpha = 0.5; el(ctx, -0.02, -0.1, 0.04, 0.1, '#ff8aa5'); ctx.globalAlpha = 1;
      // blade: 5 distinct fries splayed from the guard, alternating tones, different lengths
      const fries = [
        { a: -0.16, len: 0.58, col: '#ffe37a' },
        { a: -0.08, len: 0.70, col: '#ffd93d' },
        { a: 0.0, len: 0.64, col: '#eab52e' },
        { a: 0.08, len: 0.72, col: '#ffd93d' },
        { a: 0.16, len: 0.56, col: '#ffe37a' },
      ];
      for (const f of fries) {
        ctx.save();
        ctx.translate(0.06, 0);
        ctx.rotate(f.a);
        const w = 0.095, L = f.len;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(0, -w / 2, L, w, w / 2); else ctx.rect(0, -w / 2, L, w);
        ctx.fillStyle = f.col; ctx.fill();
        o(ctx, 0.05); ctx.stroke();
        // crust speckle
        ctx.globalAlpha = 0.45;
        fc(ctx, L * 0.55, -w * 0.15, 0.018, '#c98a2b', 0, null);
        fc(ctx, L * 0.8, w * 0.12, 0.015, '#c98a2b', 0, null);
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      // glossy sheen over the bundle
      ctx.globalAlpha = 0.4; el(ctx, 0.34, -0.12, 0.2, 0.03, '#fff'); ctx.globalAlpha = 1;
      break;
    }
    case 'cherry': {
      fc(ctx, 0, 0, 0.17, '#f43f5e', 0.08);
      el(ctx, -0.06, -0.06, 0.06, 0.04, 'rgba(255,180,200,0.9)');
      ctx.beginPath(); ctx.moveTo(0, -0.16); ctx.quadraticCurveTo(0.1, -0.3, 0.05, -0.32);
      o(ctx, 0.06); ctx.strokeStyle = '#5cb643'; ctx.stroke();
      ctx.beginPath(); ctx.arc(-0.14, -0.3, 0.07, 0, Math.PI * 2);
      o(ctx, 0.05); ctx.strokeStyle = '#ffc93c'; ctx.stroke();
      break;
    }
    case 'melon': {
      fc(ctx, -0.1, 0, 0.19, '#5cb643', 0.08);
      ctx.beginPath(); ctx.arc(-0.1, 0, 0.19, -0.6, 0.6); o(ctx, 0.05); ctx.strokeStyle = '#2a7a24'; ctx.stroke();
      ctx.beginPath(); ctx.arc(-0.1, 0, 0.19, Math.PI - 0.6, Math.PI + 0.6); o(ctx, 0.05); ctx.strokeStyle = '#2a7a24'; ctx.stroke();
      rr(ctx, 0.05, -0.06, 0.34, 0.12, 0.06, '#4a4a4a', 0.07);
      rr(ctx, -0.16, 0.1, 0.08, 0.2, 0.04, '#2a2140', 0.07);
      break;
    }
    case 'banana': { // BANANA ROCKET LAUNCHER: banana tube hull on a chunky stock, peel-muzzle splits open on charge, glowing shell grows inside
      const cp = charge >= 0 ? Math.min(1, charge) : 0;
      const open = cp * 0.95;
      // potato stock behind
      rr(ctx, -0.44, -0.02, 0.32, 0.2, 0.09, '#a5713c', 0.06);
      ctx.globalAlpha = 0.5; fc(ctx, -0.36, 0.03, 0.03, '#7c4f22', 0, null); fc(ctx, -0.24, -0.04, 0.026, '#7c4f22', 0, null); ctx.globalAlpha = 1;
      // banana tube hull (curved, chunky)
      ctx.beginPath();
      ctx.moveTo(-0.34, -0.02);
      ctx.quadraticCurveTo(0.1, -0.26, 0.5, -0.1);
      ctx.quadraticCurveTo(0.56, -0.04, 0.5, -0.02);
      ctx.quadraticCurveTo(0.22, 0.17, -0.34, 0.15);
      ctx.closePath();
      ctx.fillStyle = '#ffd93d'; ctx.fill(); o(ctx, 0.07); ctx.stroke();
      // muzzle rim
      ctx.beginPath(); ctx.ellipse(0.5, -0.055, 0.075, 0.115, 0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe9a3'; ctx.fill(); o(ctx, 0.055); ctx.stroke();
      // peel flaps splitting open while charging
      for (const sgn of [-1, 1]) {
        ctx.save();
        ctx.translate(0.5, -0.09);
        ctx.rotate(sgn * (0.3 + open));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(sgn * 0.02, sgn * -0.2, sgn * 0.15, sgn * -0.3);
        ctx.quadraticCurveTo(sgn * 0.05, sgn * -0.12, 0, 0);
        ctx.closePath();
        ctx.fillStyle = '#ffe9a3'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
        ctx.restore();
      }
      // stem + grip
      ctx.beginPath(); ctx.moveTo(-0.34, 0.05); ctx.quadraticCurveTo(-0.42, 0.1, -0.44, 0.16);
      o(ctx, 0.06); ctx.strokeStyle = '#8a5a2b'; ctx.stroke();
      rr(ctx, -0.16, 0.14, 0.1, 0.22, 0.045, '#2a2140', 0.05);
      ctx.globalAlpha = 0.45; el(ctx, 0.14, -0.13, 0.18, 0.035, '#fff'); ctx.globalAlpha = 1;
      // glowing shell grows in the muzzle while charging
      if (charge >= 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(0.52, -0.1);
        const r = 0.09 + cp * 0.2;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
        g.addColorStop(0, 'rgba(255,244,160,0.95)');
        g.addColorStop(1, 'rgba(255,157,60,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'frosty': {
      ctx.beginPath();
      ctx.moveTo(-0.14, 0.12); ctx.lineTo(0.02, 0.12); ctx.lineTo(-0.05, 0.42);
      ctx.closePath();
      ctx.fillStyle = '#e8a85c'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.16, 0.14); ctx.lineTo(0.04, 0.14);
      o(ctx, 0.07); ctx.strokeStyle = '#c98a4b'; ctx.stroke();
      fc(ctx, -0.06, 0.0, 0.16, '#fff7e8', 0.06);
      fc(ctx, -0.02, -0.18, 0.12, '#fff7e8', 0.06);
      fc(ctx, 0.06, -0.3, 0.08, '#fff7e8', 0.06);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const a = t * 2 + i * 2.1;
        fc(ctx, 0.22 + Math.cos(a) * 0.08, -0.22 + Math.sin(a) * 0.12, 0.04, '#bfefff', 0, null);
      }
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'popcorn': {
      ctx.beginPath();
      ctx.moveTo(-0.2, 0.0); ctx.lineTo(0.06, 0.0); ctx.lineTo(0.0, 0.3); ctx.lineTo(-0.14, 0.3);
      ctx.closePath();
      ctx.fillStyle = '#fff7e8'; ctx.fill(); o(ctx, 0.07); ctx.stroke();
      ctx.strokeStyle = '#f43f5e'; o(ctx, 0.07);
      ctx.beginPath(); ctx.moveTo(-0.12, 0.02); ctx.lineTo(-0.09, 0.28);
      ctx.moveTo(-0.0, 0.02); ctx.lineTo(-0.04, 0.28); ctx.stroke();
      rr(ctx, 0.04, -0.07, 0.3, 0.14, 0.06, '#6b6390', 0.07);
      fc(ctx, 0.38, 0, 0.05, '#fff7e8', 0.05);
      fc(ctx, 0.18, -0.16, 0.06, '#fff7e8', 0.05);
      break;
    }
    case 'cheese': {
      rr(ctx, -0.22, -0.05, 0.44, 0.1, 0.05, '#8a5a2b', 0.07);
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0.1, 0); ctx.quadraticCurveTo(0.2, sgn * 0.34, 0.42, sgn * 0.28);
        o(ctx, 0.08); ctx.strokeStyle = '#ffc93c'; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0.1, 0); ctx.quadraticCurveTo(0.2, sgn * 0.34, 0.42, sgn * 0.28);
        o(ctx, 0.03); ctx.strokeStyle = INK; ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(0.42, -0.28); ctx.lineTo(0.42, 0.28);
      o(ctx, 0.04); ctx.strokeStyle = '#fff7e8'; ctx.stroke();
      rr(ctx, 0.16, -0.04, 0.26, 0.08, 0.04, '#ffe37a', 0.05);
      ctx.beginPath(); ctx.moveTo(0.42, 0); ctx.lineTo(0.52, 0);
      o(ctx, 0.06); ctx.strokeStyle = '#4a4468'; ctx.stroke();
      break;
    }
    case 'chili': {
      ctx.beginPath();
      ctx.moveTo(-0.3, -0.1);
      ctx.quadraticCurveTo(-0.1, -0.28, 0.18, -0.14);
      ctx.quadraticCurveTo(0.1, 0.12, -0.26, 0.12);
      ctx.quadraticCurveTo(-0.36, 0.0, -0.3, -0.1);
      ctx.closePath();
      ctx.fillStyle = '#f43f5e'; ctx.fill(); o(ctx, 0.07); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.3, -0.1); ctx.quadraticCurveTo(-0.42, -0.2, -0.36, -0.26);
      o(ctx, 0.06); ctx.strokeStyle = '#5cb643'; ctx.stroke();
      ctx.globalAlpha = 0.4; el(ctx, -0.14, -0.14, 0.1, 0.05, '#ff9fbe'); ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(0.14, -0.08); ctx.rotate(-0.5);
      rr(ctx, 0, -0.05, 0.22, 0.1, 0.05, '#6b6390', 0.07);
      const fl = 0.14 + Math.sin(t * 22) * 0.05;
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(0.24, -0.06); ctx.quadraticCurveTo(0.24 + fl, -0.02, 0.24 + fl * 1.5, 0);
      ctx.quadraticCurveTo(0.24 + fl, 0.02, 0.24, 0.06);
      ctx.closePath();
      ctx.fillStyle = '#ff9d3c'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0.24, -0.03); ctx.quadraticCurveTo(0.26 + fl * 0.7, 0, 0.24 + fl, 0);
      ctx.quadraticCurveTo(0.26 + fl * 0.7, 0.01, 0.24, 0.03);
      ctx.closePath();
      ctx.fillStyle = '#ffd93d'; ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
      break;
    }
    case 'pizzaCutter': { // held pizza-saw: greasy wood grip, steel shaft, crusty cheese wheel out front
      rr(ctx, -0.42, -0.08, 0.14, 0.16, 0.06, '#8a5a2b', 0.06);
      ctx.globalAlpha = 0.5; fc(ctx, -0.38, -0.03, 0.025, '#5e3d1b', 0, null); fc(ctx, -0.35, 0.03, 0.02, '#5e3d1b', 0, null); ctx.globalAlpha = 1;
      rr(ctx, -0.3, -0.05, 0.32, 0.1, 0.05, '#6b7390', 0.06);
      ctx.globalAlpha = 0.45; el(ctx, -0.16, -0.025, 0.1, 0.02, '#aab3cc'); ctx.globalAlpha = 1;
      const wr = 0.34, wx = 0.2;
      fc(ctx, wx, 0, wr, '#e8a85c', 0.07);
      fc(ctx, wx, 0, wr - 0.09, '#ffc93c', 0.05);
      fc(ctx, wx, 0, 0.06, '#6b7390', 0.05);
      fc(ctx, wx - 0.1, -0.12, 0.05, '#f43f5e', 0, null);
      fc(ctx, wx + 0.08, 0.1, 0.045, '#f43f5e', 0, null);
      fc(ctx, wx + 0.02, -0.02, 0.035, '#c22744', 0, null);
      ctx.globalAlpha = 0.4; el(ctx, wx - 0.04, -0.18, 0.14, 0.035, '#fff'); ctx.globalAlpha = 1;
      break;
    }
    case 'clubpop': { // held lollipop club: wrapped stick + big swirl candy head
      rr(ctx, -0.4, -0.05, 0.4, 0.1, 0.05, '#e8dfcc', 0.06);
      ctx.globalAlpha = 0.5; el(ctx, -0.2, -0.01, 0.09, 0.025, '#b9b3cc'); ctx.globalAlpha = 1;
      fc(ctx, 0.2, 0, 0.3, '#ff5e8a', 0.08);
      ctx.beginPath(); ctx.arc(0.2, 0, 0.18, 0.6, 3.6); o(ctx, 0.05); ctx.strokeStyle = '#fff7e8'; ctx.stroke();
      ctx.beginPath(); ctx.arc(0.2, 0, 0.1, 2.4, 5.4); o(ctx, 0.045); ctx.strokeStyle = '#fff7e8'; ctx.stroke();
      fc(ctx, 0.2, 0, 0.035, '#fff7e8', 0, null);
      ctx.globalAlpha = 0.45; el(ctx, 0.1, -0.13, 0.12, 0.045, '#ffd7e3'); ctx.globalAlpha = 1;
      break;
    }
  }
}

// ================= ENEMIES =================
export function drawEnemy(ctx, e, time, player) {
  const s = e.visScale ?? e.scale;
  const bob = e.visBob || 0;
  const hover = e.hover || 0;
  const leapY = e.leapY || 0;
  // airborne: shadow shrinks and fades as the boss rises
  const shK = 1 - Math.min(0.55, leapY * 0.16);
  shadow(ctx, 0.5 * s * (hover ? 0.7 : 1) * shK, 0.2 * s * shK, (hover ? 0.25 : 0.35) * (0.5 + shK * 0.5));
  ctx.save();
  if (e.tpAlpha !== undefined && e.tpAlpha < 1) ctx.globalAlpha = Math.max(0.05, e.tpAlpha);
  // spawn pop
  if (e.spawnT > 0) {
    const sp = Math.min(1, 1 - e.spawnT / 0.35);
    ctx.globalAlpha *= 0.4 + sp * 0.6;
    ctx.scale(s * sp * (1 + Math.sin(e.spawnT * 20) * 0.08), s * sp);
  } else {
    // windup / slam / leap-windup wobble
    let wob = 1;
    if (e.state === 'windup' || e.state === 'leapWindup' || e.slamT > 0) wob = 1 + Math.sin((e.stateT || e.slamT) * 25) * 0.1;
    ctx.scale(s * wob, s * Math.min(1.15, 2 - wob));
  }
  ctx.translate(0, -bob - hover - leapY * 0.75);
  const flip = e.visFlip || 1;
  const flash = e.flashT > 0;
  const tint = flash ? '#ffffff' : null;
  ctx.scale(flip, 1);
  // bosses get dedicated hand-drawn sprites, everything else uses the type library
  if (e.bossDef) drawBoss(ctx, e, time, tint);
  else drawEnemyType(ctx, e.def.id, time, e, tint);
  // elite crown (regular enemies only — bosses wear their own signature headwear)
  if (e.elite && !e.bossDef) drawCrown(ctx, 0.72, 1, tint);
  // frozen overlay
  if (e.frozenT > 0) {
    ctx.globalAlpha = 0.55;
    fc(ctx, 0, -0.5, 0.62, '#7ee7f5', 0.05, null);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e8fbff';
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.5;
      ctx.save(); ctx.translate(Math.cos(a) * 0.4, -0.5 + Math.sin(a) * 0.35); ctx.rotate(a);
      ctx.fillRect(-0.045, -0.015, 0.09, 0.03);
      ctx.fillRect(-0.015, -0.045, 0.03, 0.09);
      ctx.restore();
    }
  }
  ctx.restore();
  // burn particles drawn by particle system; boss aura on ground drawn here:
  if (e.bossDef) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rage = e.phase >= 3;
    ctx.globalAlpha = (0.35 + Math.sin(time * (rage ? 7 : 3)) * 0.12) * (rage ? 1.25 : 1);
    ctx.strokeStyle = rage ? '#f43f5e' : (e.bossDef.color || '#ff5e8a');
    ctx.lineWidth = rage ? 0.2 : 0.14;
    ctx.beginPath(); ctx.ellipse(0, 0.05, 1.15 * s, 0.5 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

// ================= BOSS SPRITES (dedicated hand-drawn designs per boss) =================
// Chunky gold crown used by several bosses
function drawKingCrown(ctx, x, y, s, tint) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-0.34 * s, 0.12 * s);
  ctx.lineTo(-0.34 * s, -0.1 * s);
  ctx.lineTo(-0.17 * s, 0);
  ctx.lineTo(0, -0.24 * s);
  ctx.lineTo(0.17 * s, 0);
  ctx.lineTo(0.34 * s, -0.1 * s);
  ctx.lineTo(0.34 * s, 0.12 * s);
  ctx.closePath();
  ctx.fillStyle = tint || '#ffd93d'; ctx.fill();
  o(ctx, 0.07); ctx.stroke();
  fc(ctx, 0, 0.01 * s, 0.06 * s, '#f43f5e', 0.03);
  fc(ctx, -0.19 * s, 0.02 * s, 0.04 * s, '#4cd7e8', 0.02);
  fc(ctx, 0.19 * s, 0.02 * s, 0.04 * s, '#4cd7e8', 0.02);
  ctx.restore();
}
// angry brows over tracking eyes
function bossEyes(ctx, y, spread = 0.17, s = 0.1, brows = true, look = 0) {
  if (brows) {
    ctx.beginPath(); ctx.moveTo(-spread - 0.1, y - 0.12); ctx.lineTo(-spread + 0.08, y - 0.045);
    o(ctx, 0.055); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(spread + 0.1, y - 0.12); ctx.lineTo(spread - 0.08, y - 0.045);
    o(ctx, 0.055); ctx.stroke();
  }
  eyes(ctx, 0, y, s, spread, look);
}

export function drawBoss(ctx, e, time, tint) {
  const id = e.bossDef ? e.bossDef.id : '';
  switch (id) {
    case 'meatballKing': {
      // ---- MEGA MEATBALL: giant meatball, spaghetti bandolier, chef crown, rolling spin ----
      const spin = (e.rollT || 0);
      ctx.save();
      ctx.translate(0, -0.55);
      // body
      fc(ctx, 0, 0, 0.62, tint || '#8a5a2b', 0.11);
      // rotating meat texture (spins while dashing)
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, 0.62, 0, Math.PI * 2); ctx.clip();
      ctx.rotate(spin);
      ctx.globalAlpha = 0.45;
      fc(ctx, -0.18, -0.14, 0.12, tint || '#6e4520', 0, null);
      fc(ctx, 0.22, 0.1, 0.14, tint || '#6e4520', 0, null);
      fc(ctx, 0.05, -0.33, 0.09, tint || '#6e4520', 0, null);
      fc(ctx, -0.3, 0.2, 0.08, tint || '#6e4520', 0, null);
      fc(ctx, 0.36, -0.22, 0.07, tint || '#6e4520', 0, null);
      ctx.globalAlpha = 1;
      ctx.restore();
      // sheen
      ctx.globalAlpha = 0.4; el(ctx, -0.2, -0.3, 0.24, 0.13, '#fff'); ctx.globalAlpha = 1;
      // spaghetti bandolier
      ctx.save(); ctx.rotate(-0.3);
      ctx.strokeStyle = tint || '#e8c37a'; ctx.lineWidth = 0.12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.66, 0.08); ctx.quadraticCurveTo(0, 0.46, 0.66, 0.0); ctx.stroke();
      ctx.strokeStyle = tint || '#d4a95c'; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.moveTo(-0.62, 0.16); ctx.quadraticCurveTo(0, 0.54, 0.6, 0.1); ctx.stroke();
      // knot meatball on the band
      fc(ctx, 0, 0.36, 0.1, tint || '#6e4520', 0.045);
      ctx.restore();
      // stitch scar
      ctx.beginPath(); ctx.moveTo(-0.4, -0.36); ctx.lineTo(-0.24, -0.26);
      o(ctx, 0.04); ctx.strokeStyle = '#5a3a18'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.37, -0.4); ctx.lineTo(-0.33, -0.3); ctx.moveTo(-0.31, -0.37); ctx.lineTo(-0.27, -0.28);
      o(ctx, 0.025); ctx.stroke();
      // face
      bossEyes(ctx, -0.1, 0.16, 0.11, true);
      ctx.beginPath(); ctx.arc(0, 0.14, 0.16, 0.15, Math.PI - 0.15);
      o(ctx, 0.055); ctx.stroke();
      fc(ctx, -0.07, 0.2, 0.045, '#fff7e8', 0.02);
      fc(ctx, 0.07, 0.2, 0.045, '#fff7e8', 0.02);
      ctx.restore();
      // chef's crown (paper hat)
      ctx.save();
      ctx.translate(0, -1.18);
      fc(ctx, -0.2, 0, 0.13, '#ffffff', 0.06);
      fc(ctx, 0.16, 0.02, 0.12, '#ffffff', 0.06);
      fc(ctx, 0, -0.1, 0.15, '#ffffff', 0.06);
      rr(ctx, -0.32, 0.06, 0.64, 0.16, 0.08, tint || '#fff7e8', 0.06);
      ctx.restore();
      break;
    }
    case 'pineappleKing': case 'pineappleEmperor': {
      // ---- KING / EMPEROR PINEAPPLE: royal body, cape, chunky crown, glowing rage eyes ----
      const emperor = id === 'pineappleEmperor';
      const rage = e.phase >= 3;
      // cape flowing behind
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-0.28, -1.1);
      ctx.quadraticCurveTo(-0.95, -0.7, -0.8, 0.02);
      ctx.quadraticCurveTo(-0.5, 0.1, -0.3, -0.05);
      ctx.closePath();
      ctx.fillStyle = emperor ? '#6B4FA8' : '#C22744'; ctx.fill();
      o(ctx, 0.08); ctx.stroke();
      if (emperor) { // fur trim
        ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 0.09;
        ctx.beginPath(); ctx.moveTo(-0.78, -0.05); ctx.quadraticCurveTo(-0.62, 0.06, -0.42, -0.02); ctx.stroke();
      }
      ctx.restore();
      // pineapple body
      el(ctx, 0, -0.55, 0.52, 0.68, tint || '#ff9d3c', 0.11);
      // diamond crosshatch
      o(ctx, 0.04); ctx.strokeStyle = '#c96f1e';
      for (const dx of [-0.26, 0, 0.26]) {
        ctx.beginPath(); ctx.moveTo(dx - 0.12, -0.04); ctx.lineTo(dx + 0.12, -1.02); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.44 + Math.abs(dx) * 0.55, -0.28 + (dx ? 0.22 : 0)); ctx.lineTo(0.44 - Math.abs(dx) * 0.55, -0.84 - (dx ? 0.14 : 0)); ctx.stroke();
      }
      ctx.globalAlpha = 0.4; el(ctx, -0.2, -0.9, 0.2, 0.12, '#fff'); ctx.globalAlpha = 1;
      // chest plate / sash
      ctx.beginPath(); ctx.moveTo(-0.5, -0.62); ctx.quadraticCurveTo(0, -0.44, 0.5, -0.6);
      o(ctx, 0.09); ctx.strokeStyle = emperor ? '#ffd93d' : '#C22744'; ctx.stroke();
      // leaf spikes under the crown
      for (let i = -1; i <= 1; i++) {
        ctx.save(); ctx.translate(i * 0.17, -1.2); ctx.rotate(i * 0.32);
        ctx.beginPath();
        ctx.moveTo(-0.08, 0.1); ctx.lineTo(0, -0.26); ctx.lineTo(0.08, 0.1);
        ctx.closePath();
        ctx.fillStyle = tint || '#5cb643'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
        ctx.restore();
      }
      // face: glowing eyes + royal mustache
      bossEyes(ctx, -0.72, 0.17, 0.1, true);
      if (rage) {
        ctx.globalCompositeOperation = 'lighter';
        fc(ctx, -0.17, -0.72, 0.05, 'rgba(255,120,90,0.9)', 0, null);
        fc(ctx, 0.17, -0.72, 0.05, 'rgba(255,120,90,0.9)', 0, null);
        ctx.globalCompositeOperation = 'source-over';
      }
      // mustache
      ctx.save();
      ctx.translate(0, -0.52);
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(sgn * 0.16, -0.08, sgn * 0.24, 0.05);
        ctx.quadraticCurveTo(sgn * 0.1, 0.07, 0, 0.02);
        ctx.closePath();
        ctx.fillStyle = emperor ? '#8a5a2b' : '#5cb643'; ctx.fill(); o(ctx, 0.04); ctx.stroke();
      }
      ctx.restore();
      // crown: tall for the emperor
      drawKingCrown(ctx, 0, emperor ? -1.52 : -1.44, emperor ? 1.5 : 1.2);
      if (emperor) {
        // tall spires
        ctx.beginPath(); ctx.moveTo(-0.1, -1.72); ctx.lineTo(0, -2.0); ctx.lineTo(0.1, -1.72);
        ctx.closePath(); ctx.fillStyle = '#ffd93d'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
        fc(ctx, 0, -2.05, 0.07, '#f43f5e', 0.04);
      }
      break;
    }
    case 'broccoliGeneral': {
      // ---- GENERAL BROCCOLI: military helmet, medals, scar, heavy stance ----
      // trunk body
      rr(ctx, -0.3, -0.62, 0.6, 0.62, 0.22, tint || '#9be24b', 0.1);
      ctx.globalAlpha = 0.3;
      for (const yy of [-0.3, -0.1]) el(ctx, -0.1, yy, 0.08, 0.05, '#7cb83c');
      ctx.globalAlpha = 1;
      // medals
      fc(ctx, -0.14, -0.3, 0.06, '#ffd93d', 0.04);
      fc(ctx, 0.02, -0.28, 0.05, '#f43f5e', 0.035);
      ctx.beginPath(); ctx.moveTo(-0.14, -0.36); ctx.lineTo(-0.14, -0.46); ctx.moveTo(0.02, -0.33); ctx.lineTo(0.02, -0.44);
      o(ctx, 0.03); ctx.strokeStyle = '#4A4468'; ctx.stroke();
      // florets head
      fc(ctx, 0, -0.92, 0.46, tint || '#4e9b3d', 0.1);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        fc(ctx, Math.cos(a) * 0.28, -0.94 + Math.sin(a) * 0.26, 0.18, tint || '#4e9b3d', 0.07);
      }
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.5;
        fc(ctx, Math.cos(a) * 0.32, -0.92 + Math.sin(a) * 0.32, 0.05, '#2f6b24', 0, null);
      }
      ctx.globalAlpha = 1;
      // military helmet
      ctx.beginPath(); ctx.arc(0, -1.02, 0.4, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = tint || '#5a6b3a'; ctx.fill(); o(ctx, 0.08); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.46, -1.02); ctx.lineTo(0.46, -1.02);
      o(ctx, 0.09); ctx.stroke();
      // helmet star
      ctx.beginPath();
      ctx.moveTo(0, -1.3); ctx.lineTo(0.07, -1.16); ctx.lineTo(0.2, -1.16); ctx.lineTo(0.1, -1.08); ctx.lineTo(0.13, -0.94); ctx.lineTo(0, -1.02); ctx.lineTo(-0.13, -0.94); ctx.lineTo(-0.1, -1.08); ctx.lineTo(-0.2, -1.16); ctx.lineTo(-0.07, -1.16);
      ctx.closePath();
      ctx.fillStyle = '#ffd93d'; ctx.fill(); o(ctx, 0.04); ctx.stroke();
      // scar over the eye
      ctx.beginPath(); ctx.moveTo(-0.24, -0.82); ctx.lineTo(-0.14, -0.7);
      o(ctx, 0.04); ctx.strokeStyle = '#2f6b24'; ctx.stroke();
      // face
      bossEyes(ctx, -0.78, 0.14, 0.1, true);
      ctx.beginPath(); ctx.arc(0, -0.56, 0.1, 0.2, Math.PI - 0.2);
      o(ctx, 0.045); ctx.stroke();
      break;
    }
    case 'bananaKing': {
      // ---- GOLDEN BANANA KING: standing golden banana, jeweled crown, royal cape, gold aura ----
      const rage = e.phase >= 3;
      // gold aura
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const au = ctx.createRadialGradient(0, -0.55, 0.1, 0, -0.55, 1.1);
      au.addColorStop(0, rage ? 'rgba(255,120,60,0.4)' : 'rgba(255,217,61,0.4)');
      au.addColorStop(1, 'rgba(255,217,61,0)');
      ctx.fillStyle = au;
      ctx.beginPath(); ctx.arc(0, -0.55, 1.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // royal cape
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-0.3, -1.0);
      ctx.quadraticCurveTo(-1.0, -0.5, -0.85, 0.0);
      ctx.quadraticCurveTo(-0.5, 0.12, -0.32, -0.1);
      ctx.closePath();
      ctx.fillStyle = '#6B4FA8'; ctx.fill(); o(ctx, 0.08); ctx.stroke();
      ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.moveTo(-0.82, -0.08); ctx.quadraticCurveTo(-0.62, 0.04, -0.42, -0.06); ctx.stroke();
      ctx.restore();
      // banana body (standing, curved)
      ctx.beginPath();
      ctx.moveTo(-0.42, 0.02);
      ctx.quadraticCurveTo(-0.5, -0.7, 0.0, -1.06);
      ctx.quadraticCurveTo(0.3, -1.2, 0.4, -1.0);
      ctx.quadraticCurveTo(0.0, -0.9, -0.08, -0.4);
      ctx.quadraticCurveTo(-0.1, -0.05, -0.42, 0.02);
      ctx.closePath();
      ctx.fillStyle = tint || '#FFD93D'; ctx.fill(); o(ctx, 0.1); ctx.stroke();
      ctx.globalAlpha = 0.45; el(ctx, -0.2, -0.8, 0.14, 0.3, '#fff'); ctx.globalAlpha = 1;
      // banana ridge lines
      ctx.beginPath(); ctx.moveTo(-0.28, -0.15); ctx.quadraticCurveTo(-0.32, -0.7, 0.05, -1.0);
      o(ctx, 0.04); ctx.strokeStyle = '#c98a1e'; ctx.stroke();
      // stem tip
      ctx.beginPath(); ctx.moveTo(0.38, -1.02); ctx.quadraticCurveTo(0.48, -1.1, 0.46, -1.18);
      o(ctx, 0.06); ctx.strokeStyle = '#8a5a2b'; ctx.stroke();
      // face on the banana
      bossEyes(ctx, -0.72, 0.1, 0.09, true);
      ctx.beginPath(); ctx.arc(-0.05, -0.55, 0.12, 0.2, Math.PI - 0.2);
      o(ctx, 0.05); ctx.stroke();
      fc(ctx, -0.11, -0.49, 0.04, '#fff7e8', 0.02);
      fc(ctx, 0.0, -0.49, 0.04, '#fff7e8', 0.02);
      // jeweled crown
      drawKingCrown(ctx, -0.02, -1.28, 1.25);
      break;
    }
    default: drawEnemyType(ctx, 'berry', time, e, tint);
  }
}

function drawCrown(ctx, y, s, tint) {
  ctx.save();
  ctx.translate(0, y);
  ctx.beginPath();
  ctx.moveTo(-0.22 * s, 0.1 * s);
  ctx.lineTo(-0.22 * s, -0.1 * s);
  ctx.lineTo(-0.11 * s, -0.02 * s);
  ctx.lineTo(0, -0.14 * s);
  ctx.lineTo(0.11 * s, -0.02 * s);
  ctx.lineTo(0.22 * s, -0.1 * s);
  ctx.lineTo(0.22 * s, 0.1 * s);
  ctx.closePath();
  ctx.fillStyle = tint || '#ffd93d'; ctx.fill();
  o(ctx, 0.06); ctx.stroke();
  fc(ctx, 0, 0.02 * s, 0.035 * s, '#f43f5e', 0.03);
  ctx.restore();
}

function drawEnemyType(ctx, type, time, e, tint) {
  switch (type) {
    case 'berry': {
      for (const sgn of [-1, 1]) {
        ctx.save(); ctx.translate(sgn * 0.22, -0.82); ctx.rotate(-sgn * 0.4);
        ctx.beginPath();
        ctx.moveTo(-0.07, 0.08); ctx.lineTo(0, -0.1); ctx.lineTo(0.07, 0.08);
        ctx.closePath();
        ctx.fillStyle = tint || '#5cb643'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
        ctx.restore();
      }
      fc(ctx, 0, -0.44, 0.48, tint || '#ff7ba9', 0.1);
      ctx.globalAlpha = 0.4; el(ctx, -0.16, -0.6, 0.18, 0.1, '#fff'); ctx.globalAlpha = 1;
      eyes(ctx, 0, -0.5, 0.11, 0.16);
      break;
    }
    case 'sprout': {
      ctx.save(); ctx.translate(0.04, -0.62); ctx.rotate(0.5);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.16, -0.1, 0.3, 0);
      ctx.quadraticCurveTo(0.14, 0.12, 0, 0);
      ctx.closePath();
      ctx.fillStyle = tint || '#5cb643'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      ctx.restore();
      fc(ctx, 0, -0.3, 0.34, tint || '#9be24b', 0.09);
      eyes(ctx, 0, -0.34, 0.08, 0.12);
      break;
    }
    case 'donut': {
      ctx.beginPath();
      ctx.arc(0, -0.34, 0.42, 0, Math.PI * 2);
      ctx.arc(0, -0.34, 0.2, 0, Math.PI * 2, true);
      ctx.fillStyle = tint || '#ff9d3c'; ctx.fill('evenodd');
      o(ctx, 0.09); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -0.34, 0.3, 0, Math.PI * 2);
      o(ctx, 0.05); ctx.strokeStyle = '#ffd0e0'; ctx.stroke();
      const cols = ['#4cd7e8', '#ffd93d', '#ff7ba9', '#9be24b'];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        ctx.save(); ctx.translate(Math.cos(a) * 0.31, -0.34 + Math.sin(a) * 0.31); ctx.rotate(a + 0.6);
        ctx.strokeStyle = tint || cols[i % 4]; ctx.lineWidth = 0.055; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-0.06, 0); ctx.lineTo(0.06, 0); ctx.stroke();
        ctx.restore();
      }
      eyes(ctx, 0, -0.4, 0.06, 0.09);
      break;
    }
    case 'grapebat': {
      const f = Math.sin(time * 14 + (e.uid || 0)) * 0.45;
      for (const sgn of [-1, 1]) {
        ctx.save(); ctx.translate(sgn * 0.34, -0.86); ctx.rotate(sgn * (0.5 + f));
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(sgn * 0.4, -0.14); ctx.lineTo(sgn * 0.34, 0.1); ctx.lineTo(sgn * 0.1, 0.08);
        ctx.closePath();
        ctx.fillStyle = tint || '#7b4bc4'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
        ctx.restore();
      }
      fc(ctx, 0, -0.86, 0.36, tint || '#a56be8', 0.09);
      eyes(ctx, 0, -0.92, 0.09, 0.13);
      ctx.fillStyle = '#fff7e8';
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sgn * 0.08, -0.72); ctx.lineTo(sgn * 0.08, -0.62); ctx.lineTo(sgn * 0.03, -0.68);
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'pickle': {
      rr(ctx, -0.28, -0.85, 0.56, 1.0, 0.28, tint || '#6fbf44', 0.09);
      ctx.globalAlpha = 0.4;
      for (const yy of [-0.6, -0.3, 0]) el(ctx, -0.1, yy, 0.06, 0.04, '#4d8f2a');
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(0, -0.78, 0.31, Math.PI, Math.PI * 2);
      ctx.fillStyle = tint || '#9c93b8'; ctx.fill(); o(ctx, 0.07); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.31, -0.78); ctx.lineTo(0.31, -0.78);
      o(ctx, 0.07); ctx.stroke();
      eyes(ctx, 0, -0.6, 0.08, 0.13);
      // tiny sword
      ctx.save(); ctx.translate(0.4, -0.4); ctx.rotate(-0.4);
      rr(ctx, 0, -0.025, 0.4, 0.05, 0.02, tint || '#fff7e8', 0.05);
      rr(ctx, -0.05, -0.08, 0.06, 0.16, 0.02, '#8a5a2b', 0.05);
      ctx.restore();
      break;
    }
    case 'broccoli': {
      rr(ctx, -0.15, -0.45, 0.3, 0.45, 0.12, tint || '#9be24b', 0.08);
      fc(ctx, 0, -0.72, 0.44, tint || '#4e9b3d', 0.09);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        fc(ctx, Math.cos(a) * 0.26, -0.74 + Math.sin(a) * 0.24, 0.17, tint || '#4e9b3d', 0.07);
      }
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.5;
        fc(ctx, Math.cos(a) * 0.3, -0.72 + Math.sin(a) * 0.3, 0.05, '#2f6b24', 0, null);
      }
      ctx.globalAlpha = 1;
      eyes(ctx, 0, -0.66, 0.09, 0.14);
      break;
    }
    case 'salsa': {
      const f = Math.sin(time * 10) * 0.12;
      ctx.beginPath();
      ctx.moveTo(-0.3, 0); ctx.lineTo(0.3, 0); ctx.lineTo(0, -0.55 - f);
      ctx.closePath();
      ctx.fillStyle = tint || '#f43f5e'; ctx.fill(); o(ctx, 0.09); ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sgn * 0.1, -0.52);
        ctx.quadraticCurveTo(sgn * (0.2 + f), -0.72, sgn * 0.08, -0.78 - f);
        ctx.quadraticCurveTo(sgn * 0.06, -0.64, sgn * 0.02, -0.6);
        ctx.closePath();
        ctx.fillStyle = tint || '#ff9d3c'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
      }
      eyes(ctx, 0, -0.42, 0.09, 0.14);
      break;
    }
    case 'pineapple': {
      el(ctx, 0, -0.55, 0.48, 0.62, tint || '#ff9d3c', 0.1);
      o(ctx, 0.045); ctx.strokeStyle = '#c96f1e';
      for (const dx of [-0.24, 0, 0.24]) {
        ctx.beginPath(); ctx.moveTo(dx - 0.1, -0.06); ctx.lineTo(dx + 0.1, -1.05); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.4 + Math.abs(dx) * 0.5, -0.3 + (dx ? 0.25 : 0)); ctx.lineTo(0.4 - Math.abs(dx) * 0.5, -0.85 - (dx ? 0.15 : 0)); ctx.stroke();
      }
      for (let i = -1; i <= 1; i++) {
        ctx.save(); ctx.translate(i * 0.16, -1.14); ctx.rotate(i * 0.3);
        ctx.beginPath();
        ctx.moveTo(-0.07, 0.1); ctx.lineTo(0, -0.22); ctx.lineTo(0.07, 0.1);
        ctx.closePath();
        ctx.fillStyle = tint || '#5cb643'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
        ctx.restore();
      }
      // sunglasses
      rr(ctx, -0.34, -0.72, 0.68, 0.14, 0.06, '#2a2140', 0.05);
      eyes(ctx, 0, -0.66, 0.05, 0.12, 0);
      break;
    }
    case 'jelly': {
      const sway = Math.sin(time * 3) * 0.12;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const tx = Math.cos(a) * 0.24;
        ctx.beginPath();
        ctx.moveTo(tx, -0.7);
        ctx.quadraticCurveTo(tx + Math.sin(time * 3 + i) * 0.14, -0.45, tx + sway, -0.18);
        o(ctx, 0.09); ctx.strokeStyle = tint || '#7ee7f5'; ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, -0.78, 0.42, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = tint || 'rgba(76,215,232,0.85)';
      if (e.solid === false && !tint) ctx.globalAlpha = 0.3;
      ctx.fill(); o(ctx, 0.09); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.ellipse(0, -1.32, 0.26, 0.07, 0, 0, Math.PI * 2);
      ctx.fillStyle = tint || '#ffd93d'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
      eyes(ctx, 0, -0.9, 0.09, 0.14);
      break;
    }
    case 'golden': {
      // hooded banana cultist
      ctx.beginPath();
      ctx.moveTo(-0.34, 0);
      ctx.quadraticCurveTo(-0.28, -0.75, 0.08, -0.82);
      ctx.quadraticCurveTo(0.42, -0.7, 0.36, 0);
      ctx.closePath();
      ctx.fillStyle = tint || '#7b4bc4'; ctx.fill(); o(ctx, 0.09); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.2, -0.35);
      ctx.quadraticCurveTo(0.1, -0.6, 0.34, -0.28);
      ctx.quadraticCurveTo(0.14, -0.15, -0.2, -0.35);
      ctx.closePath();
      ctx.fillStyle = tint || '#ffd93d'; ctx.fill(); o(ctx, 0.07); ctx.stroke();
      ctx.globalAlpha = 0.4; el(ctx, 0.12, -0.32, 0.08, 0.03, '#fff'); ctx.globalAlpha = 1;
      eyes(ctx, 0.05, -0.52, 0.07, 0.12);
      break;
    }
    case 'cake': {
      rr(ctx, -0.44, -0.5, 0.88, 0.36, 0.08, tint || '#ff7ba9', 0.09);
      rr(ctx, -0.36, -0.84, 0.72, 0.34, 0.08, tint || '#fff7e8', 0.09);
      ctx.strokeStyle = '#e8a0bc'; o(ctx, 0.05);
      ctx.beginPath();
      ctx.moveTo(-0.34, -0.16); ctx.quadraticCurveTo(-0.17, -0.08, 0, -0.16);
      ctx.quadraticCurveTo(0.17, -0.24, 0.34, -0.16);
      ctx.stroke();
      fc(ctx, 0, -0.92, 0.13, tint || '#f43f5e', 0.06);
      eyes(ctx, 0, -0.68, 0.09, 0.15);
      break;
    }
    case 'meatball': {
      fc(ctx, 0, -0.3, 0.3, tint || '#8a5a2b', 0.09);
      ctx.globalAlpha = 0.4;
      fc(ctx, -0.08, -0.4, 0.05, '#5a3a18', 0, null);
      fc(ctx, 0.09, -0.24, 0.04, '#5a3a18', 0, null);
      fc(ctx, 0.02, -0.44, 0.035, '#5a3a18', 0, null);
      ctx.globalAlpha = 1;
      eyes(ctx, 0, -0.36, 0.07, 0.11);
      break;
    }
    default: {
      fc(ctx, 0, -0.4, 0.4, tint || '#ff7ba9', 0.1);
      eyes(ctx, 0, -0.46, 0.1, 0.14);
    }
  }
}

// ================= PROJECTILES =================
export function drawProjectile(ctx, pr, time) {
  const hOff = (pr.pos.y || 0) * 0.75;
  ctx.save();
  ctx.translate(0, -hOff);
  const ang = Math.atan2(pr.vz, pr.vx);
  switch (pr.type) {
    case 'seed': {
      ctx.rotate(ang);
      el(ctx, 0, 0, 0.16, 0.08, INK, 0.05);
      break;
    }
    case 'pizza': { // rolling pizza-saw disc
      ctx.rotate(time * 14);
      const pwr = 0.42;
      fc(ctx, 0, 0, pwr, '#e8a85c', 0.08);
      fc(ctx, 0, 0, pwr - 0.1, '#ffc93c', 0.05);
      fc(ctx, 0, 0, 0.07, '#6b7390', 0.05);
      fc(ctx, 0.16, 0.1, 0.07, '#f43f5e', 0, null);
      fc(ctx, -0.17, -0.12, 0.06, '#f43f5e', 0, null);
      fc(ctx, -0.1, 0.19, 0.05, '#f43f5e', 0, null);
      fc(ctx, 0.02, -0.02, 0.03, '#c22744', 0, null);
      ctx.globalAlpha = 0.4; el(ctx, 0.04, -0.2, 0.22, 0.05, '#fff'); ctx.globalAlpha = 1;
      break;
    }
    case 'grenade': case 'cherryMini': {
      const r = pr.type === 'grenade' ? 0.18 : 0.12;
      fc(ctx, 0, 0, r, '#f43f5e', 0.07);
      ctx.globalAlpha = 0.5; el(ctx, -r * 0.3, -r * 0.35, r * 0.35, r * 0.2, '#ffb3c4'); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(0.08, -r - 0.14, 0.02, -r - 0.16);
      o(ctx, 0.05); ctx.strokeStyle = '#5cb643'; ctx.stroke();
      break;
    }
    case 'banana': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.55);
      g.addColorStop(0, 'rgba(255,200,90,0.5)');
      g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.rotate(ang);
      rr(ctx, -0.24, -0.11, 0.42, 0.22, 0.11, '#ffd93d', 0.07);
      ctx.beginPath();
      ctx.moveTo(0.18, -0.11); ctx.lineTo(0.36, 0); ctx.lineTo(0.18, 0.11);
      ctx.closePath();
      ctx.fillStyle = '#f43f5e'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      // flame tail
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(-0.24, -0.08);
      ctx.quadraticCurveTo(-0.5 - Math.sin(time * 30) * 0.08, 0, -0.24, 0.08);
      ctx.closePath();
      ctx.fillStyle = '#ff9d3c'; ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'icecream': {
      // lobbed ice cream: cone tip leads; pitch follows actual screen motion (up on throw, down on slam)
      const ma = Math.atan2((pr.vz || 0) - (pr.vy || 0) * 0.75, pr.vx || 0.001);
      ctx.rotate(ma);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.52);
      gg.addColorStop(0, 'rgba(160,240,255,0.5)');
      gg.addColorStop(1, 'rgba(76,215,232,0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(0, 0, 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // cone (tip forward, waffle lines)
      ctx.beginPath();
      ctx.moveTo(0.02, -0.15); ctx.lineTo(0.32, 0); ctx.lineTo(0.02, 0.15);
      ctx.closePath();
      ctx.fillStyle = '#e8a85c'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0.1, -0.08); ctx.lineTo(0.2, 0);
      ctx.moveTo(0.1, 0.08); ctx.lineTo(0.2, 0);
      o(ctx, 0.035); ctx.strokeStyle = '#c98a4b'; ctx.stroke();
      // scoops (vanilla + strawberry swirl behind)
      fc(ctx, -0.04, 0, 0.2, '#fff7e8', 0.07);
      fc(ctx, -0.16, -0.02, 0.13, '#ffb7d5', 0.06);
      ctx.globalAlpha = 0.5; el(ctx, -0.08, -0.09, 0.09, 0.05, '#fff'); ctx.globalAlpha = 1;
      // cherry on top
      fc(ctx, -0.1, -0.22, 0.05, '#f43f5e', 0.04);
      break;
    }
    case 'shard': {
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.35);
      g.addColorStop(0, 'rgba(160,240,255,0.6)');
      g.addColorStop(1, 'rgba(76,215,232,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.moveTo(0.2, 0); ctx.lineTo(0, 0.11); ctx.lineTo(-0.2, 0); ctx.lineTo(0, -0.11);
      ctx.closePath();
      ctx.fillStyle = '#bfefff'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
      break;
    }
    case 'kernel': {
      ctx.rotate(time * 10);
      fc(ctx, 0, 0, 0.13, '#fff7e8', 0.06);
      fc(ctx, 0.03, -0.02, 0.05, '#ffd93d', 0, null);
      break;
    }
    case 'cheeseBolt': {
      ctx.rotate(ang);
      const boom = pr.explosive;
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, boom ? 0.45 : 0.3);
      g.addColorStop(0, boom ? 'rgba(255,90,60,0.75)' : 'rgba(255,220,120,0.55)');
      g.addColorStop(1, 'rgba(255,157,60,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, boom ? 0.45 : 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.moveTo(-0.18, -0.1); ctx.lineTo(0.1, -0.1); ctx.lineTo(0.26, 0); ctx.lineTo(0.1, 0.1); ctx.lineTo(-0.18, 0.1);
      ctx.closePath();
      ctx.fillStyle = boom ? '#ff5e4a' : '#ffc93c'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      if (boom) { // burning fuse trail
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        ctx.moveTo(-0.18, 0);
        ctx.lineTo(-0.42 - Math.sin(time * 30) * 0.06, (Math.random() - 0.5) * 0.12);
        ctx.strokeStyle = 'rgba(255,140,60,0.85)';
        ctx.lineWidth = 0.09;
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
      }
      break;
    }
    case 'droneShot': case 'turretShot': {
      ctx.globalCompositeOperation = 'lighter';
      const c = pr.type === 'droneShot' ? '155,226,75' : '255,217,61';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.28);
      g.addColorStop(0, 'rgba(' + c + ',0.8)');
      g.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pr.type === 'droneShot' ? '#d8ffb0' : '#fff3c0';
      ctx.beginPath(); ctx.arc(0, 0, 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'bomb': {
      fc(ctx, 0, 0, 0.2, '#f43f5e', 0.07);
      ctx.beginPath(); ctx.moveTo(0, -0.2); ctx.lineTo(0, -0.34);
      o(ctx, 0.05); ctx.strokeStyle = '#8a5a2b'; ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      fc(ctx, 0, -0.38, 0.06 + Math.sin(time * 30) * 0.02, '#ffd93d', 0, null);
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'boomerang': {
      ctx.rotate(time * 12);
      ctx.scale(1.65, 1.65);   // chunky cheese wedge
      ctx.beginPath();
      ctx.moveTo(-0.2, 0.18); ctx.quadraticCurveTo(-0.26, -0.1, 0.02, -0.24);
      ctx.quadraticCurveTo(0.0, -0.12, -0.08, -0.02);
      ctx.quadraticCurveTo(0.08, -0.06, 0.2, 0.02);
      ctx.quadraticCurveTo(0.02, 0.12, -0.2, 0.18);
      ctx.closePath();
      ctx.fillStyle = '#ff9d3c'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      fc(ctx, 0.0, -0.22, 0.06, '#ffc93c', 0.05);
      break;
    }
    case 'ebullet': {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.3);
      g.addColorStop(0, 'rgba(200,120,255,0.85)');
      g.addColorStop(1, 'rgba(160,80,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8ccff';
      ctx.beginPath(); ctx.arc(0, 0, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'meteor': {
      // boss spike rain: sharp spike diving straight down + speed lines
      const fall = Math.min(1, -(pr.vy || -14) / 14);
      ctx.globalCompositeOperation = 'lighter';
      const mg = ctx.createLinearGradient(0, -1.3 * fall, 0, 0.3);
      mg.addColorStop(0, 'rgba(244,63,94,0)');
      mg.addColorStop(0.7, 'rgba(244,63,94,0.5)');
      mg.addColorStop(1, 'rgba(255,157,60,0.85)');
      ctx.strokeStyle = mg;
      ctx.lineWidth = 0.14;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -1.35 * fall); ctx.lineTo(0, 0.18); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.rotate(Math.PI / 2);   // tip points down (screen)
      ctx.beginPath();
      ctx.moveTo(0.3, 0); ctx.lineTo(-0.1, 0.13); ctx.lineTo(-0.22, 0); ctx.lineTo(-0.1, -0.13);
      ctx.closePath();
      ctx.fillStyle = '#ff5e8a'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
      ctx.restore();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,200,120,0.7)';
      ctx.beginPath(); ctx.arc(0, -0.28, 0.1 + Math.random() * 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'crescent': {
      // EVOLVED fries: giant golden crescent wave, spinning, hot glow
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.9);
      cg.addColorStop(0, 'rgba(255,224,130,0.75)');
      cg.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.rotate(time * (pr.spin || 13));
      ctx.beginPath();
      ctx.arc(0, 0, 0.62, -1.5, 1.5);
      ctx.arc(0.18, 0, 0.44, 1.35, -1.35, true);
      ctx.closePath();
      ctx.fillStyle = '#ffd93d'; ctx.fill();
      o(ctx, 0.07); ctx.strokeStyle = '#c98a1e'; ctx.stroke();
      // inner shine
      ctx.beginPath();
      ctx.arc(0, 0, 0.44, -1.1, 1.1);
      ctx.arc(0.14, 0, 0.3, 1.0, -1.0, true);
      ctx.closePath();
      ctx.fillStyle = '#fff3b0'; ctx.fill();
      break;
    }
    case 'dragon': {
      // EVOLVED chili: flame-dragon head with whipping fire tail
      const wig = Math.sin(time * 22) * 0.1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const dg = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.7);
      dg.addColorStop(0, 'rgba(255,180,60,0.8)');
      dg.addColorStop(0.5, 'rgba(244,63,94,0.45)');
      dg.addColorStop(1, 'rgba(244,63,94,0)');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(0, 0, 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.rotate(ang + wig * 0.4);
      // flame tail (3 whipping segments)
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const tx = -0.22 - i * 0.2;
        const ty = Math.sin(time * 20 + i * 1.8) * (0.08 + i * 0.05);
        ctx.fillStyle = ['#ff9d3c', '#f43f5e', '#ffd93d'][i];
        ctx.globalAlpha = 0.75 - i * 0.18;
        ctx.beginPath(); ctx.arc(tx, ty, 0.16 - i * 0.035, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      // dragon head: horned wedge
      ctx.beginPath();
      ctx.moveTo(0.34, 0); ctx.lineTo(-0.02, 0.2); ctx.lineTo(-0.14, 0.06); ctx.lineTo(-0.14, -0.06); ctx.lineTo(-0.02, -0.2);
      ctx.closePath();
      ctx.fillStyle = '#ff9d3c'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      fc(ctx, 0.06, -0.08, 0.045, '#fff7e8', 0.03);
      fc(ctx, 0.06, 0.08, 0.045, '#fff7e8', 0.03);
      break;
    }
    case 'bananaMini': {
      // EVOLVED banana: small banana bomb raining down
      ctx.rotate(time * 9);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bg = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.4);
      bg.addColorStop(0, 'rgba(255,200,90,0.55)');
      bg.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(0, 0, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      rr(ctx, -0.14, -0.07, 0.26, 0.14, 0.07, '#ffd93d', 0.05);
      ctx.beginPath(); ctx.moveTo(0.1, -0.07); ctx.lineTo(0.2, 0); ctx.lineTo(0.1, 0.07);
      ctx.closePath(); ctx.fillStyle = '#f43f5e'; ctx.fill(); o(ctx, 0.04); ctx.stroke();
      break;
    }
    case 'cheeseShard': {
      // EVOLVED cheese: small spinning cheese wedge shard
      ctx.rotate(time * 14);
      ctx.globalCompositeOperation = 'lighter';
      const sg2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.26);
      sg2.addColorStop(0, 'rgba(255,201,60,0.6)');
      sg2.addColorStop(1, 'rgba(255,157,60,0)');
      ctx.fillStyle = sg2;
      ctx.beginPath(); ctx.arc(0, 0, 0.26, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.moveTo(0.16, 0.1); ctx.lineTo(-0.14, 0.1); ctx.lineTo(0.02, -0.14);
      ctx.closePath();
      ctx.fillStyle = '#ffc93c'; ctx.fill(); o(ctx, 0.04); ctx.stroke();
      break;
    }
    default: fc(ctx, 0, 0, 0.12, '#fff7e8', 0.05);
  }
  ctx.restore();
}

// ================= PICKUPS =================
export function drawPickup(ctx, pk, time) {
  const h = (pk.pos.y || 0.35) * 0.75;
  shadow(ctx, 0.22, 0.09, 0.3);
  ctx.save();
  ctx.translate(0, -h - 0.1);
  const spin = Math.abs(Math.cos(time * 3 + (pk.t || 0)));
  switch (pk.kind) {
    case 'coin': {
      ctx.scale(Math.max(0.25, spin), 1);
      fc(ctx, 0, 0, 0.22, '#ffd93d', 0.07);
      fc(ctx, 0, 0, 0.12, '#eab52e', 0.04);
      break;
    }
    case 'xp': {
      ctx.rotate(Math.PI / 4 + Math.sin(time * 2) * 0.2);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.3);
      g.addColorStop(0, 'rgba(120,230,255,0.5)');
      g.addColorStop(1, 'rgba(76,215,232,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.rect(-0.11, -0.11, 0.22, 0.22);
      ctx.fillStyle = '#4cd7e8'; ctx.fill(); o(ctx, 0.05); ctx.stroke();
      break;
    }
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, 0.14);
      ctx.bezierCurveTo(-0.3, -0.06, -0.16, -0.28, 0, -0.12);
      ctx.bezierCurveTo(0.16, -0.28, 0.3, -0.06, 0, 0.14);
      ctx.closePath();
      ctx.fillStyle = '#ff5e8a'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      ctx.globalAlpha = 0.6; el(ctx, -0.07, -0.1, 0.05, 0.035, '#fff'); ctx.globalAlpha = 1;
      break;
    }
    case 'gemDrop': {
      ctx.rotate(Math.sin(time * 2) * 0.25);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.36);
      g.addColorStop(0, 'rgba(160,255,120,0.5)');
      g.addColorStop(1, 'rgba(92,182,67,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.moveTo(0, -0.22); ctx.lineTo(0.16, -0.04); ctx.lineTo(0, 0.24); ctx.lineTo(-0.16, -0.04);
      ctx.closePath();
      ctx.fillStyle = '#9be24b'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.16, -0.04); ctx.lineTo(0.16, -0.04);
      o(ctx, 0.04); ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

// ================= COMPANIONS =================
export function drawCompanion(ctx, c, time) {
  const hover = c.kind === 'turret' ? 0 : (c.pos.y || 1) * 0.75;
  if (c.kind !== 'turret') shadow(ctx, 0.36, 0.15, 0.22);
  ctx.save();
  ctx.translate(0, -hover);
  if (c.kind === 'drone' || c.kind === 'pet') {
    ctx.scale(1.55, 1.55);   // big, readable drone / pizza pal
    const f = Math.sin(time * 18) * 0.25;
    for (const sgn of [-1, 1]) {
      ctx.save(); ctx.translate(sgn * 0.24, -0.1); ctx.rotate(sgn * (0.5 + f));
      el(ctx, 0, 0, 0.16, 0.07, 'rgba(76,215,232,0.65)', 0.04);
      ctx.restore();
    }
    if (c.kind === 'drone') {
      for (const sgn of [-1, 1]) {
        fc(ctx, sgn * 0.14, -0.14, 0.09, '#e8ddc8', 0.05);
      }
      fc(ctx, 0, -0.12, 0.24, '#fff7e8', 0.07);
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.moveTo(-0.1, -0.28); ctx.quadraticCurveTo(0, -0.36, 0.1, -0.28);
      o(ctx, 0.04); ctx.stroke();
      ctx.globalAlpha = 1;
      eyes(ctx, 0, -0.1, 0.06, 0.09);
      ctx.beginPath(); ctx.arc(0, -0.02, 0.07, 0.2, Math.PI - 0.2);
      o(ctx, 0.04); ctx.stroke();
    } else {
      // pet: pizza slice
      ctx.rotate(Math.sin(time * 2) * 0.15);
      ctx.beginPath();
      ctx.moveTo(0, -0.22); ctx.lineTo(0.18, 0.12); ctx.lineTo(-0.18, 0.12);
      ctx.closePath();
      ctx.fillStyle = '#ffc93c'; ctx.fill(); o(ctx, 0.06); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -0.22, 0.2, Math.PI * 0.9, Math.PI * 2.1);
      o(ctx, 0.07); ctx.strokeStyle = '#8a5a2b'; ctx.stroke();
      fc(ctx, 0, -0.08, 0.05, '#f43f5e', 0.03);
      fc(ctx, 0.07, 0.04, 0.04, '#f43f5e', 0.03);
      fc(ctx, -0.07, 0.04, 0.04, '#f43f5e', 0.03);
      eyes(ctx, 0, -0.02, 0.05, 0.08);
    }
  } else if (c.kind === 'turret') {
    shadow(ctx, 0.32, 0.13, 0.3);
    fc(ctx, 0, -0.3, 0.32, '#8a5a2b', 0.08);
    ctx.globalAlpha = 0.4;
    fc(ctx, -0.1, -0.4, 0.05, '#5a3a18', 0, null);
    fc(ctx, 0.08, -0.24, 0.04, '#5a3a18', 0, null);
    ctx.globalAlpha = 1;
    // barrel
    ctx.save();
    ctx.translate(0, -0.32);
    ctx.rotate(c.aimAng || 0);
    rr(ctx, 0, -0.055, 0.4, 0.11, 0.05, '#4a4a4a', 0.06);
    ctx.restore();
    eyes(ctx, 0, -0.36, 0.07, 0.11);
    if (c.life < 1.2 && Math.random() < 0.3) {
      ctx.globalCompositeOperation = 'lighter';
      fc(ctx, 0.1, -0.5, 0.06, 'rgba(138,90,43,0.5)', 0, null);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  ctx.restore();
}

// ================= SHIELD BUBBLE =================
export function drawShield(ctx, time, hits) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 1 + Math.sin(time * 8) * 0.04;
  const r = 1.05 * pulse;
  const g = ctx.createRadialGradient(0, -0.5, r * 0.2, 0, -0.5, r);
  g.addColorStop(0, 'rgba(126,231,245,0.05)');
  g.addColorStop(0.8, 'rgba(126,231,245,0.18)');
  g.addColorStop(1, 'rgba(126,231,245,0.4)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, -0.5, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(180,245,255,0.7)';
  ctx.lineWidth = 0.06;
  ctx.beginPath(); ctx.arc(0, -0.5, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // hit counter pips
  for (let i = 0; i < hits; i++) {
    fc(ctx, (i - (hits - 1) / 2) * 0.16, -1.7, 0.05, '#7ee7f5', 0.03);
  }
}

// ================= FRY-NADO TORNADO (drawn translated to tn.x, tn.z) =================
export function drawTornado(ctx, tn, time) {
  const lifeK = Math.min(1, tn.life / 0.5);
  ctx.save();
  ctx.globalAlpha = Math.min(1, lifeK * 2) * 0.95;
  // ground swirl ring
  ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1.4);
  gr.addColorStop(0, 'rgba(255,217,61,0.30)');
  gr.addColorStop(1, 'rgba(255,217,61,0)');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.ellipse(0, 0, 1.4, 0.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // stacked spinning fry rings forming the vortex cone
  const rings = 6;
  for (let i = 0; i < rings; i++) {
    const q = i / (rings - 1);                       // 0 ground -> 1 top
    const y = -q * 1.5;
    const r = 0.28 + q * 0.55;
    const spin = time * (7 - q * 2) + i * 1.7;
    ctx.save();
    ctx.translate(0, y);
    ctx.rotate(spin);
    // fry sticks orbiting this ring
    const sticks = 3;
    for (let s = 0; s < sticks; s++) {
      const a = (s / sticks) * Math.PI * 2;
      const sx = Math.cos(a) * r, sy = Math.sin(a) * r * 0.5;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a + spin * 0.8);
      rr(ctx, -r * 0.28, -0.05, r * 0.56, 0.1, 0.05, i % 2 ? '#ffd93d' : '#ffe37a', 0.04);
      ctx.restore();
    }
    // faint motion streak
    ctx.globalAlpha *= 0.45;
    ctx.strokeStyle = 'rgba(255,233,122,0.9)';
    ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ================= BANANA PEEL (ground layer; translates to pe.x, pe.z itself) =================
export function drawPeel(ctx, pe, time) {
  ctx.save();
  ctx.translate(pe.x, pe.z);
  const fade = Math.max(0, Math.min(1, pe.t / 0.6));
  ctx.globalAlpha = 0.85 * fade + (pe.sprung ? 0 : 0.15);
  shadow(ctx, 0.3, 0.12, 0.25);
  // splayed peel: 5 peel lobes around a core
  const wob = pe.sprung ? Math.sin(time * 30) * 0.06 : Math.sin(time * 2.4) * 0.02;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + (pe.seed || 0);
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0.14, -0.12 + wob, 0.34, -0.02 + wob);
    ctx.quadraticCurveTo(0.2, 0.1 + wob * 0.5, 0, 0.06);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#ffe37a' : '#ffd93d';
    ctx.fill(); o(ctx, 0.045); ctx.stroke();
    ctx.restore();
  }
  // core
  fc(ctx, 0, -0.02, 0.12, '#f7c948', 0.045);
  if (pe.sprung) { // dizzy stars when it just tripped someone
    ctx.globalAlpha = fade;
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + (i / 3) * Math.PI * 2;
      fc(ctx, Math.cos(a) * 0.35, -0.35 + Math.sin(a) * 0.12, 0.05, '#fff', 0, null);
    }
  }
  ctx.restore();
}

// ================= GLACIAL WAVE (ground layer; translates to fw.x, fw.z itself) =================
export function drawFrostWave(ctx, fw, time) {
  ctx.save();
  ctx.translate(fw.x, fw.z);
  const k = Math.min(1, fw.life / 0.4);
  const r = Math.max(0.2, fw.r);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.75 * k + 0.25;
  // main ring
  ctx.strokeStyle = 'rgba(150,230,255,0.9)';
  ctx.lineWidth = 0.16;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
  // inner glow ring
  ctx.strokeStyle = 'rgba(220,248,255,0.7)';
  ctx.lineWidth = 0.07;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.82, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
  // frost crystals riding the ring
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + fw.r * 0.7;
    const cx = Math.cos(a) * r, cy = Math.sin(a) * r * 0.62;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = 'rgba(190,240,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(0.16, 0); ctx.lineTo(0, 0.07); ctx.lineTo(-0.1, 0); ctx.lineTo(0, -0.07);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // soft fill
  const g = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
  g.addColorStop(0, 'rgba(160,235,255,0)');
  g.addColorStop(0.85, 'rgba(160,235,255,0.14)');
  g.addColorStop(1, 'rgba(220,248,255,0.30)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
