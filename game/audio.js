// FOOD SURVIVOR - WebAudio manager: loads real MP3 files, pitch variance, music crossfade
const SFX_LIST = [
  'ui_click','ui_open','ui_select','ui_levelup','ui_buy','ui_error','ui_unique',
  'w_fries','w_cherry_throw','w_cherry_boom','w_mg','w_banana_charge','w_banana_launch',
  'w_boom_big','w_ice','w_freeze','w_pop1','w_pop2','w_pop3','w_crossbow','w_flame_loop',
  'w_boomerang','w_turret','w_bomb_throw','w_chili_boom','w_drone',
  'e_hit','e_die','p_hurt','p_coin','p_gem','p_heal','p_dash',
  'wave_start','wave_clear','milestone','gacha_roll','gacha_new','boss_roar','s_shield',
];
const MUSIC_LIST = ['music_battle', 'music_lobby', 'music_boss'];
// missing files fall back to the battle track; lobby/boss get a pitch shift for variety
const MUSIC_ALIAS = { music_lobby: 'music_battle', music_boss: 'music_battle' };
const MUSIC_RATE = { music_battle: 1, music_lobby: 0.9, music_boss: 1.12 };

export class AudioManager {
  constructor() {
    this.ctx = null; this.buffers = {}; this.ready = false;
    this.sfxOn = true; this.musicOn = true;
    this.musicNode = null; this.musicName = null;
    this.lastPlay = {};
  }
  // idempotent: safe to call many times, always returns the same promise
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return Promise.resolve(); }
    if (this._initPromise) return this._initPromise;
    const build = async () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = 1; this.sfxGain.connect(this.master);
      this.musGain = this.ctx.createGain(); this.musGain.gain.value = 0.55; this.musGain.connect(this.master);
      const all = [...SFX_LIST, ...MUSIC_LIST];
      let done = 0;
      // per-file timeout so one stalled request can never hang the whole game
      const fetchWithTimeout = (url, ms) => new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error('timeout ' + url)), ms);
        fetch(url).then(res => { clearTimeout(t); resolve(res); }, err => { clearTimeout(t); reject(err); });
      });
      const jobs = all.map(async n => {
        const file = MUSIC_ALIAS[n] || n;
        try {
          // relative to document -> works under any base path (github.io subdirectory included)
          const res = await fetchWithTimeout(new URL(`sfx/${file}.mp3`, document.baseURI).href, 9000);
          const buf = await res.arrayBuffer();
          this.buffers[n] = await this.ctx.decodeAudioData(buf);
        } catch (e) { console.warn('sfx load fail', n); }
        done++;
        if (this.onProgress) try { this.onProgress(done, all.length); } catch (e) {}
      });
      await Promise.all(jobs);
      this.ready = true;
    };
    this._initPromise = build().catch(e => { console.error('audio init error', e); });
    return this._initPromise;
  }
  play(name, { vol = 1, rate = 1, vary = 0.05, pan = 0, throttle = 0 } = {}) {
    if (!this.ready || !this.buffers[name]) return;
    const now = performance.now();
    if (throttle && this.lastPlay[name] && now - this.lastPlay[name] < throttle) return;
    this.lastPlay[name] = now;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers[name];
    src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary);
    const g = this.ctx.createGain();
    g.gain.value = this.sfxOn ? vol : 0;
    let node = g;
    if (pan && this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p); node = p;
    }
    src.connect(g); node.connect(this.sfxGain);
    src.start();
    return src;
  }
  loop(name, { vol = 1 } = {}) {
    if (!this.ready || !this.buffers[name]) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers[name]; src.loop = true;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(g); g.connect(this.sfxGain); src.start();
    return { src, g };
  }
  stopLoop(handle, fade = 0.15) {
    if (!handle) return;
    const { src, g } = handle;
    try {
      g.gain.setTargetAtTime(0, this.ctx.currentTime, fade);
      src.stop(this.ctx.currentTime + fade + 0.1);
    } catch (e) {}
  }
  music(name) {
    if (!this.ready || this.musicName === name) return;
    if (this.musicNode) { this.stopLoop(this.musicNode, 0.5); this.musicNode = null; }
    this.musicName = name;
    if (!name || !this.buffers[name]) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers[name]; src.loop = true;
    src.playbackRate.value = MUSIC_RATE[name] || 1;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(this.musicOn ? 0.42 : 0, this.ctx.currentTime, 0.6);
    src.connect(g); g.connect(this.musGain); src.start();
    this.musicNode = { src, g };
  }
  stopMusic() { this.music(''); }
  setMusicOn(on) {
    this.musicOn = on;
    if (this.ctx && this.musicNode) {
      this.musicNode.g.gain.setTargetAtTime(on && this.musicName ? 0.42 : 0, this.ctx.currentTime, 0.3);
    }
  }
}
