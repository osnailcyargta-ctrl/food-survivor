// FOOD SURVIVOR - all DOM UI: HUD, lobby, gacha, chapters, level-up, wave select, shop, pause, end screens
import { icon } from './icons.js';
import {
  WEAPONS, PRIMARIES, SECONDARIES, CHARACTERS, CHAPTERS, GACHA_POOL, GACHA_COST, GACHA_DUPE_REFUND,
  STAT_UPGRADES, WEAPON_UNIQUES, GENERAL_UNIQUES, ENEMIES, BOSSES, ENEMY_INFO,
  WEAPON_EVOLUTIONS, WEAPON_UP_COSTS, EVOLVE_COST,
  store, weaponUnlocked, charUnlocked, chapterUnlocked,
} from './data.js';
import { drawEnemy } from './sprites.js';

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Normalize ANY card color into a bright, saturated background so cream text is always readable.
// Lightness clamped to [0.56, 0.68], saturation to [0.58, 0.85] -> no dark/black cards,
// no near-white cards either (cream-on-cream was unreadable).
function cardColor(hex) {
  let h = String(hex || '#FFD93D');
  if (h[0] !== '#' || h.length < 7) return h;
  const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let l = (max + min) / 2;
  let s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let hue = 0;
  if (d > 0) {
    if (max === r) hue = (((g - b) / d) % 6);
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60; if (hue < 0) hue += 360;
  }
  l = Math.min(0.68, Math.max(0.56, l));
  s = Math.min(0.85, Math.max(0.58, s));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  const hh = hue / 60;
  let rr, gg, bb;
  if (hh < 1) { rr = c; gg = x; bb = 0; }
  else if (hh < 2) { rr = x; gg = c; bb = 0; }
  else if (hh < 3) { rr = 0; gg = c; bb = x; }
  else if (hh < 4) { rr = 0; gg = x; bb = c; }
  else if (hh < 5) { rr = x; gg = 0; bb = c; }
  else { rr = c; gg = 0; bb = x; }
  const to = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return '#' + to(rr) + to(gg) + to(bb);
}

// Adaptive text color for card bodies: warm/golden backgrounds get dark ink text,
// everything else keeps cream text with the ink outline. Guarantees readable body text.
const INK_TXT_SH = '-1px -1px 0 rgba(42,33,64,0.85), 1px -1px 0 rgba(42,33,64,0.85), -1px 1px 0 rgba(42,33,64,0.85), 1px 1px 0 rgba(42,33,64,0.85)';
const LIGHT_TXT_SH = '0 1.5px 0 rgba(255,255,255,0.55)';
function cardTx(bgHex) {
  const h = String(bgHex || '#FFD93D');
  if (h[0] !== '#' || h.length < 7) return { color: '#fff7e8', shadow: INK_TXT_SH };
  const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const l = (max + min) / 2;
  let hue = 0;
  if (d > 0) {
    if (max === r) hue = (((g - b) / d) % 6);
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60; if (hue < 0) hue += 360;
  }
  const warm = d > 0 && hue >= 18 && hue <= 78 && l > 0.45;
  return warm ? { color: '#2a2140', shadow: LIGHT_TXT_SH } : { color: '#fff7e8', shadow: INK_TXT_SH };
}

export class UI {
  constructor(game, root) {
    this.game = game;
    this.root = root;
    root.innerHTML = `
      <div id="floaters"></div>
      <div id="hud" class="hidden">
        <div class="hud-top">
          <div class="hud-group hud-hp">
            <span class="hud-ic">${icon('heart', 26)}</span>
            <div class="hpbar"><div class="hpbar-fill" id="hp-fill"></div><span id="hp-num" class="hpnum">100</span></div>
          </div>
          <div class="hud-group hud-lv" id="hud-lv">LV 1</div>
          <div class="hud-flex"></div>
          <div class="hud-group hud-wave" id="hud-wave">WAVE 1</div>
          <div class="hud-flex"></div>
          <div class="hud-group hud-coin"><span class="hud-ic">${icon('coin', 26)}</span><span id="hud-money">0</span></div>
          <div class="hud-group hud-gem"><span class="hud-ic">${icon('gem', 26)}</span><span id="hud-gems">0</span></div>
        </div>
        <div id="bossbar" class="hidden"><div class="bossbar-name" id="boss-name">BOSS</div><div class="bossbar-track"><div class="bossbar-fill" id="boss-fill"></div></div></div>
        <div class="hud-bottom">
          <div class="hud-slots">
            <div class="slot" id="slot-0"><span class="slot-num">LMB</span><span class="slot-ic" id="slot-ic-0"></span><div class="slot-cd" id="slot-cd-0"></div><span class="slot-empty" id="slot-empty-1">+</span></div>
            <div class="slot" id="slot-1"><span class="slot-num">RMB</span><span class="slot-ic" id="slot-ic-1"></span><div class="slot-cd" id="slot-cd-1"></div><span class="slot-empty" id="slot-empty-2">+</span></div>
          </div>
          <div class="hud-spacer"></div>
          <button class="hud-btn pause" id="btn-pause"><span class="hud-btn-label">P</span>${icon('pause', 18)}</button>
        </div>
        <div id="banner" class="hidden"><div class="banner-title" id="banner-title"></div><div class="banner-sub" id="banner-sub"></div></div>
        <div id="timer-pill" class="hidden">30</div>
        <div id="hud-mod" class="hidden"></div>
        <div id="hint" class="hidden">WASD MOVE · AIM WITH MOUSE · HOLD LMB ATTACK · RMB SKILL · SPACE DASH · 1/2 SWAP</div>
      </div>
      <div id="screens"></div>
      <div id="toast"></div>
    `;
    this.screensEl = root.querySelector('#screens');
    this.floatersEl = root.querySelector('#floaters');
    this.hudEl = root.querySelector('#hud');
    this.bannerEl = root.querySelector('#banner');
    this.toastT = 0;
    this.bindHUD();
  }

  // ---------- helpers ----------
  clearScreens() { this.screensEl.innerHTML = ''; this.screensEl.className = ''; }
  setScreen(cls) { this.screensEl.className = 'screens ' + (cls || ''); }
  toast(msg) {
    const t = this.root.querySelector('#toast');
    t.innerHTML = `<div class="toast-msg">${msg}</div>`;
    clearTimeout(this._tt);
    this._tt = setTimeout(() => { t.innerHTML = ''; }, 1800);
  }
  fmt(n) { return Math.round(n).toString(); }

  bindHUD() {
    const g = () => this.game;
    this.root.querySelector('#btn-pause').addEventListener('click', () => g().togglePause());
    this.root.querySelector('#slot-0').addEventListener('click', () => g().setActiveSlot(0));
    this.root.querySelector('#slot-1').addEventListener('click', () => g().setActiveSlot(1));
  }

  showHUD(on) { this.hudEl.classList.toggle('hidden', !on); }

  updateHUD() {
    const g = this.game;
    if (!g.player) return;
    const p = g.player;
    const hpPct = Math.max(0, p.hp / p.maxHp);
    const fill = this.root.querySelector('#hp-fill');
    fill.style.width = (hpPct * 100) + '%';
    fill.style.background = hpPct > 0.5 ? 'linear-gradient(#ff5e8a,#f43f5e)' : (hpPct > 0.25 ? '#ff9d3c' : '#f43f5e');
    this.root.querySelector('#hp-num').textContent = Math.ceil(p.hp);
    this.root.querySelector('#hud-lv').textContent = 'LV ' + g.run.level;
    this.root.querySelector('#hud-money').textContent = this.fmt(g.run.money);
    this.root.querySelector('#hud-gems').textContent = this.fmt(store.load().gems + g.run.gemsEarned);
    const ch = g.run.chapterDef;
    this.root.querySelector('#hud-wave').textContent = ch.endless ? `ENDLESS · W ${g.run.waveIndex + 1}` : `WAVE ${g.run.waveIndex + 1}/${ch.waves}`;
    // timer pill
    const tp = this.root.querySelector('#timer-pill');
    if (g.director.active && !g.director.waveDef.boss && g.director.timer > 0) {
      tp.classList.remove('hidden');
      tp.textContent = Math.ceil(g.director.timer);
    } else tp.classList.add('hidden');
    // wave modifier event chip
    const modEl = this.root.querySelector('#hud-mod');
    const wm = g.waveModifier;
    if (wm && g.director.active && g.director.waveDef && !g.director.waveDef.boss) {
      modEl.classList.remove('hidden');
      modEl.textContent = wm.name;
      modEl.style.setProperty('--c', wm.color || '#FFD93D');
    } else modEl.classList.add('hidden');
    // slots
    for (let i = 0; i < 2; i++) {
      const slot = this.root.querySelector('#slot-' + i);
      const ic = this.root.querySelector('#slot-ic-' + i);
      const w = g.run.weapons[i];
      if (w) {
        slot.classList.remove('empty');
        this.root.querySelector('#slot-empty-' + (i + 1)).style.display = 'none';
        ic.innerHTML = icon(w.def.icon, 34);
        slot.style.setProperty('--c', w.def.color);
        const cdEl = this.root.querySelector('#slot-cd-' + i);
        const st = w.stats();
        const cdPct = w.def.id === 'banana' && w.charge >= 0
          ? w.charge / st.charge
          : (st.cd ? Math.max(0, Math.min(1, 1 - w.timer / st.cd)) : 0);
        cdEl.style.setProperty('--p', (w.def.id === 'banana' && w.charge >= 0 ? cdPct : 1 - cdPct));
        cdEl.style.opacity = (i === g.activeSlot && cdPct < 1 && cdPct > 0) || (w.def.id === 'banana' && w.charge >= 0) ? 1 : 0;
        // inactive slot: dimmed + penalty chip
        slot.classList.toggle('inactive', i !== g.activeSlot);
      } else {
        slot.classList.add('empty');
        slot.classList.remove('inactive');
        ic.innerHTML = '';
        this.root.querySelector('#slot-empty-' + (i + 1)).style.display = 'flex';
        this.root.querySelector('#slot-cd-' + i).style.opacity = 0;
      }
      slot.classList.toggle('active', i === g.activeSlot);
    }
    // boss bar
    const bb = this.root.querySelector('#bossbar');
    const boss = g.enemies.find(e => e.alive && e.isBoss);
    const waveEl = this.root.querySelector('#hud-wave');
    if (boss) {
      bb.classList.remove('hidden');
      this.root.querySelector('#boss-name').textContent = boss.bossDef.name;
      this.root.querySelector('#boss-fill').style.width = Math.max(0, boss.hp / boss.maxHp * 100) + '%';
      waveEl.textContent = 'BOSS FIGHT';
      waveEl.style.color = '#f43f5e';
    } else {
      bb.classList.add('hidden');
      waveEl.style.color = '';
      waveEl.textContent = ch.endless ? `ENDLESS · W ${g.run.waveIndex + 1}` : `WAVE ${Math.min(g.run.waveIndex + 1, ch.waves)}/${ch.waves}`;
    }
  }

  showBanner(title, sub = '', color = '#FFD93D', dur = 1.8) {
    const b = this.bannerEl;
    b.classList.remove('hidden');
    const t = this.root.querySelector('#banner-title');
    t.textContent = title;
    t.style.color = color;
    this.root.querySelector('#banner-sub').textContent = sub;
    t.classList.remove('banner-pop');
    void t.offsetWidth;
    t.classList.add('banner-pop');
    clearTimeout(this._bt);
    this._bt = setTimeout(() => b.classList.add('hidden'), dur * 1000);
  }

  // ---------- EPIC BOSS CUTSCENE OVERLAY (letterbox + name slam) ----------
  showBossCutscene(name, phase) {
    const root = this.root;
    let el = root.querySelector('#boss-cut');
    if (!el) {
      el = document.createElement('div');
      el.id = 'boss-cut';
      el.innerHTML = `
        <div class="bc-bar top"></div>
        <div class="bc-bar bot"></div>
        <div class="bc-center">
          <div class="bc-warning">⚠ BOSS APPROACHING ⚠</div>
          <div class="bc-name" id="bc-name"></div>
          <div class="bc-defeat" id="bc-defeat">BOSS DEFEATED!</div>
        </div>`;
      root.appendChild(el);
    }
    el.classList.remove('hidden', 'outro');
    el.querySelector('#bc-name').textContent = name;
    // reset sub-label visibility (phase transitions hide them)
    el.querySelector('.bc-warning').style.display = '';
    el.querySelector('#bc-defeat').style.display = '';
    const isIntro = phase === 'intro';
    el.classList.toggle('intro', isIntro);
    el.classList.toggle('death', !isIntro);
    // restart the name slam animation
    const nm = el.querySelector('#bc-name');
    nm.classList.remove('bc-slam');
    void nm.offsetWidth;
    nm.classList.add('bc-slam');
    clearTimeout(this._bct);
  }

  hideBossCutscene() {
    const el = this.root.querySelector('#boss-cut');
    if (!el || el.classList.contains('outro')) return;
    el.classList.add('outro');
    this._bct = setTimeout(() => el.classList.add('hidden'), 420);
  }

  // ---------- BOSS PHASE TRANSITION (reuses the letterbox overlay) ----------
  showBossPhase(name, phase, label) {
    const root = this.root;
    let el = root.querySelector('#boss-cut');
    if (!el) {
      el = document.createElement('div');
      el.id = 'boss-cut';
      el.innerHTML = `
        <div class="bc-bar top"></div>
        <div class="bc-bar bot"></div>
        <div class="bc-center">
          <div class="bc-warning">⚠ BOSS APPROACHING ⚠</div>
          <div class="bc-name" id="bc-name"></div>
          <div class="bc-defeat" id="bc-defeat">BOSS DEFEATED!</div>
        </div>`;
      root.appendChild(el);
    }
    el.classList.remove('hidden', 'outro', 'death');
    el.classList.add('intro');
    el.querySelector('.bc-warning').style.display = 'none';
    el.querySelector('#bc-defeat').style.display = 'none';
    const nm = el.querySelector('#bc-name');
    nm.innerHTML = `PHASE ${phase} <span class="bc-phase-label">${label}</span>`;
    nm.classList.remove('bc-slam');
    void nm.offsetWidth;
    nm.classList.add('bc-slam');
    clearTimeout(this._bct);
    this._bct = setTimeout(() => this.hideBossCutscene(), 1500);
  }

  showHint(on) { this.root.querySelector('#hint').classList.toggle('hidden', !on); }

  // ---------- LOBBY / LOADOUT ----------
  static KIND_LABEL = {
    melee: 'MELEE SWORD', lob: 'ARC GRENADE', shoot: 'RAPID FIRE', charge: 'CHARGE CANNON',
    ice: 'FROST SLAM', popcorn: 'BOUNCE GUN', pierce: 'PIERCE BOW', flame: 'FLAME STREAM',
  };
  // normalized stat bars across all primaries (computed once)
  static WS_MAX = (() => {
    let dps = 0, spd = 0, rng = 0;
    for (const w of PRIMARIES) {
      dps = Math.max(dps, w.stats.dmg * (w.stats.count || 1) / w.stats.cd);
      spd = Math.max(spd, 1 / w.stats.cd);
      rng = Math.max(rng, w.stats.range);
    }
    return { dps, spd, rng };
  })();
  static wBars(w) {
    const s = w.stats;
    const p = (v, max, e = 0.72) => Math.round(Math.min(100, Math.max(8, Math.pow(v / max, e) * 100)));
    return {
      dps: p(s.dmg * (s.count || 1) / s.cd, UI.WS_MAX.dps),
      spd: p(1 / s.cd, UI.WS_MAX.spd, 0.6),
      rng: p(s.range, UI.WS_MAX.rng, 0.8),
    };
  }
  static barHTML(label, pct, color) {
    return `<div class="lb-bar"><span class="lb-bar-l">${label}</span><div class="lb-bar-t"><div class="lb-bar-f" style="width:${pct}%;background:${color}"></div></div></div>`;
  }

  renderLobby() {
    const s = store.load();
    const g = this.game;
    this.clearScreens();
    this.setScreen('lobby');
    const selChar = g.lobby.charId;
    const selWeap = g.lobby.weaponId;
    const selChapter = g.lobby.chapterId;
    const cc = CHARACTERS.find(c => c.id === selChar) || CHARACTERS[0];
    const wc = PRIMARIES.find(w => w.id === selWeap) || PRIMARIES[0];
    const chDef = CHAPTERS.find(c => c.id === selChapter);
    const bars = UI.wBars(wc);
    const selLv = s.weaponLevels[wc.id] || 1;
    const selEvo = s.evolved.includes(wc.id) ? WEAPON_EVOLUTIONS[wc.id] : null;

    const lockHint = (w) => w.unlock === 'gacha' ? 'ROLL THE GACHA' : 'CLEAR CH. ' + w.tag.replace('CH. ', '');
    const weapCards = PRIMARIES.map(w => {
      const un = weaponUnlocked(w);
      const sel = selWeap === w.id;
      const lv = s.weaponLevels[w.id] || 1;
      const isEvo = s.evolved.includes(w.id);
      const evo = WEAPON_EVOLUTIONS[w.id];
      const maxLv = lv >= 5;
      const upCost = WEAPON_UP_COSTS[lv - 1];
      const canPay = maxLv ? s.gems >= EVOLVE_COST : s.gems >= upCost;
      return `<div class="lw ${sel ? 'sel' : ''} ${un ? '' : 'locked'}" data-weapon="${w.id}" style="--c:${cardColor(w.color)}">
        ${sel && un ? '<div class="lw-ribbon">EQUIPPED</div>' : ''}
        ${un && isEvo ? `<div class="lw-evo">${evo.fruit ? 'RIPE' : 'EVOLVED'}</div>` : (un && lv > 1 ? `<div class="lw-lv">LV ${lv}</div>` : '')}
        ${un ? '' : `<div class="lw-lock">${icon('lock', 20)}<span>${lockHint(w)}</span></div>`}
        <div class="lw-art">${icon(un && isEvo ? evo.icon : w.icon, 54)}</div>
        <div class="lw-name">${un && isEvo ? evo.name : w.name}</div>
        <div class="lw-kind">${UI.KIND_LABEL[w.stats.kind] || 'WEAPON'}</div>
        ${un && !isEvo ? `<button class="lw-up ${maxLv ? 'is-evolve' : ''} ${canPay ? '' : 'cant'}" data-upgrade="${w.id}" title="${maxLv ? `Evolve into ${evo.name} · ${EVOLVE_COST} gems` : `Upgrade to LV ${lv + 1} · ${upCost} gems`}">
          ${icon('upgrade', 15)}<span>${maxLv ? `EVOLVE · ${EVOLVE_COST}` : `LV ${lv}▸${lv + 1} · ${upCost}`}</span>
        </button>` : ''}
      </div>`;
    }).join('');

    const charMinis = CHARACTERS.map(c => {
      const un = charUnlocked(c);
      return `<div class="lb-mini ${selChar === c.id ? 'sel' : ''} ${un ? '' : 'locked'}" data-char="${c.id}" style="--c:${c.color}" title="${c.name}">
        ${un ? icon(c.icon, 34) : icon('lock', 15)}
      </div>`;
    }).join('');

    const chapterBtns = CHAPTERS.map(c => {
      const un = chapterUnlocked(c);
      return `<div class="ch2 ${selChapter === c.id ? 'sel' : ''} ${un ? '' : 'locked'}" data-chapter="${c.id}" style="--c:${cardColor(c.color)}">
        ${s.chaptersCleared >= c.id && !c.endless ? `<div class="ch2-clear">${icon('star', 14)}</div>` : ''}
        <div class="ch2-num">${c.endless ? '∞' : c.id}</div>
        <div class="ch2-name">${c.name}</div>
        <div class="ch2-sub">${c.endless ? 'ENDLESS' : c.waves + ' WAVES'}</div>
        ${un ? '' : `<div class="ch2-lock">${icon('lock', 15)}</div>`}
      </div>`;
    }).join('');

    const unlockNames = [];
    if (chDef.unlockWeapon) unlockNames.push((PRIMARIES.find(w => w.id === chDef.unlockWeapon) || {}).name);
    if (chDef.unlockChar) unlockNames.push((CHARACTERS.find(c => c.id === chDef.unlockChar) || {}).name);
    const unlockTxt = unlockNames.filter(Boolean).length ? ` · REWARD: ${unlockNames.filter(Boolean).join(' + ')}` : '';

    this.screensEl.innerHTML = `
      <div class="lobby">
        <div class="lb-top">
          <div class="lb-logo">FOOD<span>SURVIVOR</span></div>
          <div class="lb-chips">
            <div class="econ-chip">${icon('gem', 20)} <b>${s.gems}</b> GEMS</div>
            <div class="econ-chip">${icon('fire', 20)} BEST W${s.bestEndless}</div>
            <div class="econ-chip">${icon('skull', 20)} ${s.totalKills} KILLS</div>
            <button class="btn btn-cyan btn-sm" id="btn-sound">${icon('sound', 18)} ${s.sound ? 'ON' : 'OFF'}</button>
          </div>
        </div>
        <div class="lb-body">
          <aside class="lb-left">
            <div class="lb-label"><span class="lb-dot" style="--c:#9BE24B"></span>YOUR LOADOUT</div>
            <div class="lb-char" style="--c:${cc.color}">
              <div class="lb-char-art">${icon(cc.icon, 78)}</div>
              <div class="lb-char-info">
                <div class="lb-char-name">${cc.name}</div>
                <div class="lb-char-desc">${cc.desc}</div>
                <div class="lb-char-mod">${cc.blurb}</div>
              </div>
            </div>
            <div class="lb-minis">${charMinis}</div>
            <div class="lb-equip" style="--c:${wc.color}">
              <div class="lb-equip-top"><span class="lb-equip-cap">EQUIPPED WEAPON</span><span class="lb-equip-tag">${wc.tag}</span></div>
              <div class="lb-equip-art">${icon(selEvo ? selEvo.icon : wc.icon, 92)}</div>
              <div class="lb-equip-name">${selEvo ? selEvo.name : wc.name}</div>
              <div class="lb-equip-kind">${UI.KIND_LABEL[wc.stats.kind] || 'WEAPON'} · LV ${selLv}${selEvo ? ` · ${selEvo.fruit ? 'RIPE' : 'EVOLVED'}` : ''}</div>
              <div class="lb-desc">${wc.desc}</div>
              ${selEvo ? `<div class="lb-evoskill">${icon('star', 15)} <b>${selEvo.skill.name}</b> — ${selEvo.skill.desc}</div>` : ''}
              <div class="lb-bars">
                ${UI.barHTML('DAMAGE', bars.dps, '#F43F5E')}
                ${UI.barHTML('SPEED', bars.spd, '#FFD93D')}
                ${UI.barHTML('RANGE', bars.rng, '#4CD7E8')}
              </div>
            </div>
          </aside>
          <section class="lb-right">
            <div class="lb-label"><span class="lb-dot" style="--c:#FFD93D"></span>PRIMARY WEAPON <em>LMB to attack · swap target with 1/2</em></div>
            <div class="lb-wgrid">${weapCards}</div>
            <div class="lb-label lb-mt"><span class="lb-dot" style="--c:#A56BE8"></span>CHAPTER</div>
            <div class="lb-chrow">${chapterBtns}</div>
            <div class="lb-chdesc">${chDef.desc}${unlockTxt}</div>
            <div class="lb-actions">
              <div class="lb-btnrow">
                <button class="btn btn-gold" id="btn-armory">${icon('upgrade', 22)} ARMORY</button>
                <button class="btn btn-purple" id="btn-gacha">${icon('capsule', 22)} GACHA</button>
                <button class="btn btn-cyan" id="btn-cookex">${icon('book', 22)} COOKEX</button>
              </div>
              <div class="lb-hint">WASD MOVE · MOUSE AIM · LMB ATTACK · RMB SKILL · SPACE DASH</div>
              <button class="btn btn-yellow lb-start" id="btn-start">${icon('play', 24)} START RUN</button>
            </div>
          </section>
        </div>
      </div>`;
    this.screensEl.querySelectorAll('[data-char]').forEach(el =>
      el.addEventListener('click', () => {
        const c = CHARACTERS.find(x => x.id === el.dataset.char);
        if (!charUnlocked(c)) { this.game.audio.play('ui_error'); this.toast('Win Chapter ' + c.tag.split(' ')[1] + ' to unlock'); return; }
        g.lobby.charId = c.id; this.game.audio.play('ui_click'); this.renderLobby();
      }));
    this.screensEl.querySelectorAll('[data-weapon]').forEach(el =>
      el.addEventListener('click', () => {
        const w = PRIMARIES.find(x => x.id === el.dataset.weapon);
        if (!weaponUnlocked(w)) { this.game.audio.play('ui_error'); this.toast(w.unlock === 'gacha' ? 'Unlock via GACHA' : 'Win Chapter ' + w.tag.replace('CH. ', '') + ' to unlock'); return; }
        g.lobby.weaponId = w.id; this.game.audio.play('ui_click'); this.renderLobby();
      }));
    // per-card upgrade / evolve buttons (on the weapon cards themselves)
    this.screensEl.querySelectorAll('[data-upgrade]').forEach(el =>
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const id = el.dataset.upgrade;
        const lv = store.load().weaponLevels[id] || 1;
        if (lv >= 5) {
          const r = g.evolveWeapon(id);
          if (r === true) {
            const evo = WEAPON_EVOLUTIONS[id];
            this.toast(evo.fruit ? 'RIPENED! ' + evo.name : 'EVOLVED! ' + evo.name);
          } else if (r === 'gems') this.toast('NOT ENOUGH GEMS');
        } else {
          const r = g.upgradeWeapon(id);
          if (r === true) this.toast('WEAPON UPGRADED — LV ' + g.wLevel(id));
          else if (r === 'gems') this.toast('NOT ENOUGH GEMS');
        }
        this.renderLobby();
      }));
    this.screensEl.querySelectorAll('[data-chapter]').forEach(el =>
      el.addEventListener('click', () => {
        const c = CHAPTERS.find(x => x.id === +el.dataset.chapter);
        if (!chapterUnlocked(c)) { this.game.audio.play('ui_error'); this.toast('Clear the previous chapter first'); return; }
        g.lobby.chapterId = c.id; this.game.audio.play('ui_click'); this.renderLobby();
      }));
    this.screensEl.querySelector('#btn-gacha').addEventListener('click', () => { g.audio.play('ui_open'); this.renderGacha(); });
    this.screensEl.querySelector('#btn-armory').addEventListener('click', () => { g.audio.play('ui_open'); this.renderArmory(); });
    this.screensEl.querySelector('#btn-cookex').addEventListener('click', () => { g.audio.play('ui_open'); this.renderCookex(); });
    this.screensEl.querySelector('#btn-start').addEventListener('click', () => g.startRun());
    this.screensEl.querySelector('#btn-sound').addEventListener('click', () => {
      const st = store.load(); st.sound = !st.sound; st.music = st.sound; store.save();
      g.audio.sfxOn = st.sound; g.audio.setMusicOn(st.sound);
      this.renderLobby();
    });
  }

  // ---------- GACHA ----------
  renderGacha(result) {
    const s = store.load();
    const g = this.game;
    this.clearScreens();
    this.setScreen('overlay');
    const remaining = GACHA_POOL.filter(w => !s.unlockedWeapons.includes(w.id)).length;
    const oddsTxt = remaining > 0
      ? `<b>NEW WEAPON GUARANTEED</b> — a duplicate is IMPOSSIBLE until you own all ${GACHA_POOL.length} gacha weapons.<br>${remaining} unowned left${remaining < GACHA_POOL.length ? ` · after that, dupes refund <b>${GACHA_DUPE_REFUND}</b> gems` : ''}`
      : `Pool complete! Every roll now refunds <b>${GACHA_DUPE_REFUND}</b> gems for duplicates.`;
    const poolCards = GACHA_POOL.map((w, i) => {
      const owned = s.unlockedWeapons.includes(w.id);
      return `
      <div class="wcard gacha-card ${result && result.weapon.id === w.id ? 'gacha-hit' : ''}" style="--c:${cardColor(w.color)}">
        <div class="badge ${owned ? 'badge-owned' : 'badge-new'}">${owned ? 'OWNED' : 'NEW'}</div>
        <div class="wcard-top">${icon(w.icon, 52)}</div>
        <div class="wcard-band"><div class="wcard-title">${w.name}</div></div>
        <div class="wcard-reward">${owned ? 'UNLOCKED' : '???'}</div>
      </div>`;
    }).join('');
    this.screensEl.innerHTML = `
      <div class="modal">
        <div class="modal-title" style="--c:#A56BE8">WEAPON GACHA</div>
        <div class="gacha-top">
          <div class="econ-chip big">${icon('gem', 24)} <b>${s.gems}</b> GEMS</div>
          <div class="gacha-info">${oddsTxt}</div>
        </div>
        <div class="gacha-row">${poolCards}</div>
        <div class="gacha-result" id="gacha-result">${result ? this.gachaResultHTML(result) : ''}</div>
        <div class="lobby-actions">
          <button class="btn btn-cyan" id="btn-gacha-back">BACK</button>
          <button class="btn btn-yellow ${s.gems < GACHA_COST ? 'disabled' : ''}" id="btn-roll">${icon('capsule', 24)} ROLL · ${GACHA_COST} ${icon('gem', 18)}</button>
        </div>
      </div>`;
    this.screensEl.querySelector('#btn-gacha-back').addEventListener('click', () => { g.audio.play('ui_click'); this.renderLobby(); });
    const rollBtn = this.screensEl.querySelector('#btn-roll');
    rollBtn.addEventListener('click', () => {
      if (s.gems < GACHA_COST) { g.audio.play('ui_error'); return; }
      rollBtn.disabled = true;
      const r = g.doGachaRoll();
      this.showGachaCutscene(r);
    });
  }

  // ---------- GACHA ROLL CUTSCENE: capsule drop -> suspense shake -> burst -> reveal ----------
  showGachaCutscene(result) {
    const g = this.game;
    const w = result.weapon;
    const el = document.createElement('div');
    el.className = 'gacha-cut';
    let confetti = '';
    for (let i = 0; i < 26; i++) {
      const cols = ['#ffd93d', '#ff5e8a', '#4cd7e8', '#9be24b', '#a56be8', '#fff7e8'];
      confetti += `<i class="gc-confetti" style="left:${(Math.random() * 100).toFixed(1)}%;background:${cols[i % cols.length]};animation-duration:${(1.6 + Math.random() * 1.6).toFixed(2)}s;animation-delay:${(2.45 + Math.random() * 0.7).toFixed(2)}s;width:${7 + (Math.random() * 5 | 0)}px;height:${11 + (Math.random() * 7 | 0)}px"></i>`;
    }
    el.innerHTML = `
      <div class="gc-capsule">
        <div class="gc-cap-glow"></div>
        <div class="gc-cap-top"></div>
        <div class="gc-cap-bot"></div>
      </div>
      <div class="gc-flash"></div>
      <div class="gc-reveal">
        <div class="gc-rays"></div>
        <div class="gc-disc" style="--c:${w.color}"><div class="gc-icon">${icon(w.icon, 110)}</div></div>
        <div class="gc-name" style="--c:${w.color}">${w.name}</div>
        <div class="gc-tag ${result.dupe ? 'dupe' : 'new'}">${result.dupe ? `DUPLICATE · +${GACHA_DUPE_REFUND} GEMS` : 'NEW WEAPON UNLOCKED!'}</div>
      </div>
      ${confetti}
      <div class="gc-hint">CLICK ANYWHERE TO CONTINUE</div>`;
    this.screensEl.appendChild(el);
    g.audio.play('gacha_roll', { vol: 0.9 });
    // burst: flash + reveal sound
    setTimeout(() => g.audio.play(result.dupe ? 'ui_select' : 'gacha_new', { vol: 1 }), 2280);
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      el.remove();
      this.renderGacha(result);
    };
    el.addEventListener('click', close);
    setTimeout(close, 9000); // auto-continue if untouched
  }

  gachaResultHTML(r) {
    const s = store.load();
    if (r.dupe) {
      return `<div class="gacha-res dupe">DUPLICATE — ${r.weapon.name} refunded <b>+${GACHA_DUPE_REFUND}</b> ${icon('gem', 16)}</div>`;
    }
    return `<div class="gacha-res new">${icon('star', 22)} NEW WEAPON UNLOCKED: <b>${r.weapon.name}</b>!</div>`;
  }

  // ---------- WEAPON ARMORY (gem upgrade to LV5, then EVOLVE / RIPE) ----------
  renderArmory() {
    const s = store.load();
    const g = this.game;
    this.clearScreens();
    this.setScreen('overlay');
    const rows = PRIMARIES.filter(w => weaponUnlocked(w)).map(w => {
      const lv = s.weaponLevels[w.id] || 1;
      const evo = WEAPON_EVOLUTIONS[w.id];
      const isEvo = s.evolved.includes(w.id);
      const max = lv >= 5;
      const cost = max ? EVOLVE_COST : WEAPON_UP_COSTS[lv - 1];
      const can = s.gems >= cost;
      const pips = [1, 2, 3, 4, 5].map(i => `<i class="pip ${i <= lv ? 'on' : ''} ${i === 5 ? 'pmax' : ''}"></i>`).join('');
      const statBoost = isEvo
        ? `+${Math.round((evo.dmgMul * (1 + 0.07 * 4) - 1) * 100)}% DMG`
        : `+${(lv - 1) * 7}% DMG / -${(lv - 1) * 4}% CD`;
      return `<div class="arm-card ${isEvo ? 'arm-evolved' : ''}" style="--c:${cardColor(w.color)}">
        <div class="arm-icon">${icon(isEvo ? evo.icon : w.icon, 46)}</div>
        <div class="arm-info">
          <div class="arm-name">${isEvo ? evo.name : w.name}</div>
          <div class="arm-pips">${pips}<span class="arm-statboost">${statBoost}</span></div>
          ${isEvo
            ? `<div class="arm-skill">${icon('star', 15)} <b>${evo.skill.name}</b></div><div class="arm-skilldesc">${evo.skill.desc}</div>`
            : (max
              ? `<div class="arm-skill">${icon('star', 15)} EVOLVES INTO: <b>${evo.name}</b> <span class="arm-tag">${evo.fruit ? 'RIPE (fruit)' : 'EVOLVED'}</span></div><div class="arm-skilldesc">${evo.skill.desc}</div>`
              : `<div class="arm-skilldim">At LV5: evolve for 1 exclusive skill</div>`)}
        </div>
        <div class="arm-actions">
          ${isEvo
            ? `<div class="arm-evolved-badge">${evo.fruit ? 'RIPE' : 'EVOLVED'} · ${evo.name}</div>`
            : (max
              ? `<button class="btn btn-yellow btn-sm arm-btn" data-evolve="${w.id}" ${can ? '' : 'disabled'}>${icon('upgrade', 15)} EVOLVE · ${EVOLVE_COST} ${icon('gem', 15)}</button>`
              : `<button class="btn btn-cyan btn-sm arm-btn" data-up="${w.id}" ${can ? '' : 'disabled'}>${icon('upgrade', 15)} UPGRADE · ${cost} ${icon('gem', 15)}</button>`)}
        </div>
      </div>`;
    }).join('');
    this.screensEl.innerHTML = `
      <div class="modal modal-wide">
        <div class="modal-title" style="--c:#FFC93C">WEAPON ARMORY</div>
        <div class="gacha-top">
          <div class="econ-chip big">${icon('gem', 24)} <b>${s.gems}</b> GEMS</div>
          <div class="gacha-info">Upgrade weapons to <b>LV 5</b>, then EVOLVE them.<br>Fruit weapons become <b>RIPE</b> — the rest get <b>EVOLVED</b>.</div>
        </div>
        <div class="arm-list">${rows}</div>
        <div class="lobby-actions"><button class="btn btn-cyan" id="btn-arm-back">BACK</button></div>
      </div>`;
    this.screensEl.querySelectorAll('[data-up]').forEach(el =>
      el.addEventListener('click', () => {
        const r = g.upgradeWeapon(el.dataset.up);
        if (r === true) { this.toast('WEAPON UPGRADED — LV ' + g.wLevel(el.dataset.up)); }
        else if (r === 'gems') this.toast('NOT ENOUGH GEMS');
        this.renderArmory();
      }));
    this.screensEl.querySelectorAll('[data-evolve]').forEach(el =>
      el.addEventListener('click', () => {
        const r = g.evolveWeapon(el.dataset.evolve);
        if (r === true) {
          const evo = WEAPON_EVOLUTIONS[el.dataset.evolve];
          this.toast(evo.fruit ? 'RIPENED! ' + evo.name : 'EVOLVED! ' + evo.name);
        } else if (r === 'gems') this.toast('NOT ENOUGH GEMS');
        this.renderArmory();
      }));
    this.screensEl.querySelector('#btn-arm-back').addEventListener('click', () => { g.audio.play('ui_click'); this.renderLobby(); });
  }

  // ---------- COOKEX (bestiary recipe book) ----------
  enemyPortrait(id, bossDef) {
    const cv = document.createElement('canvas');
    cv.width = 130; cv.height = 120;
    const ctx = cv.getContext('2d');
    ctx.translate(65, 88);
    const unit = bossDef ? 24 : 34;
    ctx.scale(unit, unit);
    const visId = bossDef ? 'berry' : id;   // bosses are drawn by drawBoss via bossDef, def.id is a fallback only
    const mock = {
      def: { id: visId }, bossDef: bossDef || null,
      visScale: bossDef ? 0.72 : 1, scale: bossDef ? 0.72 : 1,
      visBob: 0, visFlip: 1, flashT: 0, frozenT: 0, spawnT: 0,
      elite: false, state: 'idle', slamT: 0, hover: 0,
    };
    drawEnemy(ctx, mock, 1.1, { pos: { x: 5, z: 0 } });
    cv.className = 'cx-canvas';
    return cv;
  }

  renderCookex() {
    const s = store.load();
    const g = this.game;
    this.clearScreens();
    this.setScreen('overlay');
    const best = s.bestiary || {};
    const enemyIds = Object.keys(ENEMIES);
    const bossIds = Object.keys(BOSSES);
    const allIds = enemyIds.concat(bossIds);
    const found = allIds.filter(id => best[id] && best[id].f).length;

    const card = (id, def, isBoss) => {
      const e = best[id];
      const has = e && e.f;
      const info = ENEMY_INFO[id] || {};
      return `<div class="cx-card ${has ? '' : 'cx-locked'} ${isBoss ? 'cx-boss' : ''}">
        <div class="cx-portrait" data-port="${id}" data-boss="${isBoss ? id : ''}">${has ? '' : icon('skull', 34)}</div>
        <div class="cx-name">${has ? def.name : '???'}</div>
        ${has ? `
          <div class="cx-kills">${icon('skull', 12)} SLICED × ${e.k}</div>
          <div class="cx-stats"><span>HP ${Math.round(def.hp)}</span><span>DMG ${Math.round(def.dmg)}</span><span>SPD ${(+def.speed).toFixed(1)}</span></div>
          <div class="cx-behavior">${info.behavior || ''}</div>
          <div class="cx-tip">${icon('star', 12)} ${info.tip || ''}</div>
        ` : `<div class="cx-unknown">Defeat one in battle to cook this entry<br><span class="cx-reward">REWARD: +${isBoss ? 5 : 2} ${icon('gem', 12)}</span></div>`}
      </div>`;
    };

    this.screensEl.innerHTML = `
      <div class="modal modal-wide">
        <div class="modal-title" style="--c:#4CD7E8">${icon('book', 26)} COOKEX</div>
        <div class="gacha-top">
          <div class="econ-chip big">${icon('book', 22)} <b>${found}/${allIds.length}</b> DISCOVERED</div>
          <div class="gacha-info">Every first kill of an enemy cooks a new entry and pays <b>+2 gems</b> (bosses <b>+5</b>).</div>
        </div>
        <div class="cx-section">THE MENU · REGULAR ENEMIES</div>
        <div class="cx-grid">${enemyIds.map(id => card(id, ENEMIES[id], false)).join('')}</div>
        <div class="cx-section">THE KINGS · BOSSES</div>
        <div class="cx-grid">${bossIds.map(id => card(id, BOSSES[id], true)).join('')}</div>
        <div class="lobby-actions"><button class="btn btn-cyan" id="btn-cx-back">BACK</button></div>
      </div>`;
    // paint live sprite portraits into unlocked cards
    this.screensEl.querySelectorAll('[data-port]').forEach(el => {
      const id = el.dataset.port;
      const e = best[id];
      if (e && e.f) {
        const isBoss = !!el.dataset.boss;
        el.appendChild(this.enemyPortrait(id, isBoss ? BOSSES[id] : null));
      }
    });
    this.screensEl.querySelector('#btn-cx-back').addEventListener('click', () => { g.audio.play('ui_click'); this.renderLobby(); });
  }

  // ---------- LEVEL UP ----------
  renderLevelUp(offers) {
    const g = this.game;
    this.lastOffers = offers;
    this.clearScreens();
    this.setScreen('overlay');
    const cards = offers.map((o, i) => {
      const rarCol = { common: '#9BE24B', rare: '#4CD7E8', epic: '#A56BE8', special: '#FFD93D' }[o.rarity || 'common'];
      const tag = o.kind === 'unique' ? 'UNIQUE SKILL' : (o.kind === 'weapon' ? 'NEW WEAPON' : 'STAT UP');
      const lvTxt = o.owned ? `<div class="up-lv">LV ${o.owned + 1}</div>` : '';
      const bg = cardColor(o.color), tx = cardTx(bg);
      return `<div class="upcard card-pop" data-up="${i}" style="--c:${bg};--tx:${tx.color};--txsh:${tx.shadow};--d:${i * 80}ms">
        <div class="up-tag" style="background:${rarCol}">${tag}</div>
        <div class="up-ic">${icon(o.icon, 56)}</div>
        <div class="up-name">${o.name}</div>
        <div class="up-desc">${esc(o.desc)}</div>
        <div class="up-effect">${o.effectText || ''}</div>
        ${lvTxt}
      </div>`;
    }).join('');
    this.screensEl.innerHTML = `
      <div class="modal">
        <div class="modal-title" style="--c:#FFD93D">LEVEL UP! <span class="lv-badge">LV ${this.game.run.level}</span></div>
        <div class="up-row">${cards}</div>
        <button class="btn btn-sm btn-dark" id="btn-skip">SKIP · +8 COINS</button>
      </div>`;
    this.screensEl.querySelectorAll('[data-up]').forEach(el =>
      el.addEventListener('click', () => { g.audio.play('ui_select'); g.applyLevelUp(+el.dataset.up); }));
    this.screensEl.querySelector('#btn-skip').addEventListener('click', () => { g.audio.play('ui_click'); g.applyLevelUp(-1); });
  }

  // ---------- WAVE SELECT ----------
  renderWaveSelect(offers) {
    const g = this.game;
    this.clearScreens();
    this.setScreen('overlay');
    const cards = offers.map((w, i) => {
      const skulls = icon('skull', 18).repeat(w.difficulty);
      const bg = cardColor(w.color), tx = cardTx(bg);
      return `<div class="wcard wavecard card-pop" data-wave="${i}" style="--c:${bg};--tx:${tx.color};--txsh:${tx.shadow};--d:${i * 80}ms">
        <div class="badge">${icon(w.icon, 20)}</div>
        <div class="wcard-top">${icon(w.icon, 60)}</div>
        <div class="wcard-band">
          <div class="wcard-title">${w.name}</div>
          <div class="wcard-sub">${w.risk}</div>
        </div>
        <div class="wcard-reward">+${w.coins} COINS ${w.xpBonus ? `· +${w.xpBonus} XP` : ''}</div>
        <div class="wave-diff">${skulls}</div>
        <div class="wave-desc">${w.desc}</div>
      </div>`;
    }).join('');
    this.screensEl.innerHTML = `
      <div class="modal">
        <div class="modal-title" style="--c:#4CD7E8">CHOOSE YOUR NEXT WAVE</div>
        <div class="wave-row">${cards}</div>
        <div class="wave-tip">Higher risk = higher reward. HP ${Math.ceil(g.player.hp)}/${g.player.maxHp} · ${g.run.money} coins</div>
      </div>`;
    this.screensEl.querySelectorAll('[data-wave]').forEach(el =>
      el.addEventListener('click', () => { g.audio.play('ui_select'); g.startNextWave(+el.dataset.wave); }));
  }

  // ---------- SHOP ----------
  renderShop(offers, soldIds) {
    const g = this.game;
    this.clearScreens();
    this.setScreen('overlay');
    const slots = g.run.weapons;
    const cards = offers.map((it, i) => {
      const sold = soldIds.includes(it.id);
      const afford = g.run.money >= it.price;
      const isWeapon = it.kind === 'secondary';
      const replaceTxt = isWeapon && slots[1] ? `REPLACES ${slots[1].def.name}` : '';
      const bg = cardColor(it.color), tx = cardTx(bg);
      return `<div class="shopcard card-pop ${sold ? 'sold' : ''} ${this.lastBoughtId === it.id ? 'card-bought' : ''}" data-shop="${i}" style="--c:${bg};--tx:${tx.color};--txsh:${tx.shadow};--d:${i * 55}ms">
        <div class="badge">${icon(isWeapon ? 'cart' : 'bag', 20)}</div>
        <div class="wcard-top">${icon(it.icon, 48)}</div>
        <div class="wcard-band"><div class="wcard-title">${it.name}</div></div>
        <div class="shop-desc">${it.desc}${replaceTxt ? `<br><b>${replaceTxt}</b>` : ''}</div>
        <div class="shop-price ${afford ? '' : 'cant'}">${sold ? 'SOLD' : it.price + ' ' + icon('coin', 15)}</div>
      </div>`;
    }).join('');
    this.screensEl.innerHTML = `
      <div class="modal">
        <div class="modal-title" style="--c:#FF9D3C">SHOP</div>
        <div class="shop-money">${icon('coin', 26)} <b>${g.run.money}</b></div>
        <div class="shop-row">${cards}</div>
        <div class="lobby-actions">
          <button class="btn btn-cyan" id="btn-refresh">${icon('refresh', 22)} REROLL · 12</button>
          <button class="btn btn-yellow" id="btn-shop-done">NEXT WAVE »</button>
        </div>
      </div>`;
    this.screensEl.querySelectorAll('[data-shop]').forEach(el =>
      el.addEventListener('click', () => g.buyShopItem(+el.dataset.shop)));
    this.screensEl.querySelector('#btn-refresh').addEventListener('click', () => g.rerollShop());
    this.screensEl.querySelector('#btn-shop-done').addEventListener('click', () => { g.audio.play('ui_open'); g.openWaveSelect(); });
    this.lastBoughtId = null;
  }

  // ---------- PAUSE ----------
  renderPause() {
    const g = this.game;
    const s = store.load();
    this.clearScreens();
    this.setScreen('overlay');
    this.screensEl.innerHTML = `
      <div class="modal">
        <div class="modal-title" style="--c:#4CD7E8">PAUSED</div>
        <div class="pause-stats">
          <div>${icon('wave', 20)} WAVE ${g.run.waveIndex + 1}</div>
          <div>${icon('skull', 20)} ${g.run.kills} KILLS</div>
          <div>${icon('coin', 20)} ${g.run.money}</div>
          <div>${icon('gem', 20)} ${s.gems + g.run.gemsEarned}</div>
        </div>
        <div class="pause-controls">WASD MOVE · MOUSE AIM · LMB ATTACK · RMB SKILL · SPACE DASH · 1/2 SWAP</div>
        <div class="lobby-actions">
          <button class="btn btn-cyan" id="btn-sfx">SFX: ${s.sound ? 'ON' : 'OFF'}</button>
          <button class="btn btn-purple" id="btn-music">MUSIC: ${s.music ? 'ON' : 'OFF'}</button>
        </div>
        <div class="lobby-actions">
          <button class="btn btn-yellow" id="btn-resume">${icon('play', 22)} RESUME</button>
          <button class="btn btn-pink" id="btn-quit">QUIT TO LOBBY</button>
        </div>
      </div>`;
    this.screensEl.querySelector('#btn-resume').addEventListener('click', () => { g.audio.play('ui_click'); g.togglePause(); });
    this.screensEl.querySelector('#btn-sfx').addEventListener('click', () => {
      const st = store.load(); st.sound = !st.sound; store.save(); g.audio.sfxOn = st.sound; this.renderPause();
    });
    this.screensEl.querySelector('#btn-music').addEventListener('click', () => {
      const st = store.load(); st.music = !st.music; store.save(); g.audio.setMusicOn(st.music); this.renderPause();
    });
    this.screensEl.querySelector('#btn-quit').addEventListener('click', () => { g.audio.play('ui_click'); g.toLobby(); });
  }

  // ---------- GAME OVER / VICTORY ----------
  renderGameOver(stats) {
    this.clearScreens();
    this.setScreen('overlay');
    this.screensEl.innerHTML = `
      <div class="modal">
        <div class="modal-title" style="--c:#F43F5E">GAME OVER</div>
        <div class="end-sub">The kitchen got you...</div>
        <div class="end-stats">
          <div class="end-stat">${icon('wave', 22)}<b>WAVE ${stats.wave}</b></div>
          <div class="end-stat">${icon('skull', 22)}<b>${stats.kills}</b> KILLS</div>
          <div class="end-stat">${icon('star', 22)}<b>LV ${stats.level}</b></div>
          <div class="end-stat">${icon('gem', 22)}<b>+${stats.gems}</b> GEMS BANKED</div>
        </div>
        <div class="lobby-actions">
          <button class="btn btn-yellow" id="btn-retry">RETRY</button>
          <button class="btn btn-cyan" id="btn-lobby">LOBBY</button>
        </div>
      </div>`;
    this.screensEl.querySelector('#btn-retry').addEventListener('click', () => { this.game.audio.play('ui_select'); this.game.startRun(); });
    this.screensEl.querySelector('#btn-lobby').addEventListener('click', () => { this.game.audio.play('ui_click'); this.game.toLobby(); });
  }

  renderVictory(stats) {
    this.clearScreens();
    this.setScreen('overlay');
    const unlockMsgs = stats.unlocks.map(u => `<div class="unlock-line">${icon('star', 20)} ${u}</div>`).join('');
    this.screensEl.innerHTML = `
      <div class="modal">
        <div class="modal-title" style="--c:#FFD93D">CHAPTER CLEARED!</div>
        <div class="end-sub">${stats.chapterName} — delicious victory!</div>
        <div class="end-stats">
          <div class="end-stat">${icon('gem', 22)}<b>+${stats.gems}</b> GEMS</div>
          <div class="end-stat">${icon('skull', 22)}<b>${stats.kills}</b> KILLS</div>
          <div class="end-stat">${icon('star', 22)}<b>LV ${stats.level}</b></div>
        </div>
        ${unlockMsgs ? `<div class="unlock-box">${unlockMsgs}</div>` : ''}
        <div class="lobby-actions">
          ${stats.hasNext ? `<button class="btn btn-yellow" id="btn-next">NEXT CHAPTER »</button>` : ''}
          <button class="btn btn-cyan" id="btn-lobby2">LOBBY</button>
        </div>
      </div>`;
    const next = this.screensEl.querySelector('#btn-next');
    if (next) next.addEventListener('click', () => { this.game.audio.play('ui_select'); this.game.lobby.chapterId = stats.nextId; this.game.startRun(); });
    this.screensEl.querySelector('#btn-lobby2').addEventListener('click', () => { this.game.audio.play('ui_click'); this.game.toLobby(); });
  }

  // ---------- MILESTONE (endless) ----------
  showMilestone(wave, rewards) {
    this.showBanner('MILESTONE ' + wave, rewards, '#4CD7E8', 2.6);
  }
}
