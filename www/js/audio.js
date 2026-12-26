// Synthesized "grid" sound design; the music is recorded tracks streamed from www/music.
// Detuned saws, resonant filter sweeps, noise bursts, delay + reverb.

const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24]; // minor pentatonic
const FX_GAIN = 2.3, MUSIC_GAIN = 0.36;   // effects louder than the voices' own volumes, music a little lower
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// each breaker's own voice when the disc hits it (same order as SHAPES in platform.js)
const PADDLE_TONES = [
  { f: 196, play: (s, f) => s.bell(f, { dur: 0.22, vol: 0.07, ratio: 2, shine: 0.3 }) },                       // ARCO: round, warm
  { f: 330, play: (s, f) => s.bell(f, { dur: 0.12, vol: 0.06, ratio: 3.5, shine: 0.45 }) },                    // LÂMINA: thin and quick
  { f: 262, play: (s, f) => { s.bell(f, { dur: 0.14, vol: 0.07, shine: 0.2 }); s.air({ dur: 0.04, vol: 0.03, ff: 3000, fto: 1500 }); } },   // PONTA: a sharp tap
  { f: 147, play: (s, f) => s.bell(f, { dur: 0.34, vol: 0.07, ratio: 2.76, shine: 0.45 }) },                   // FERRADURA: deep ring
  { f: 220, play: (s, f) => { s.bell(f, { dur: 0.2, vol: 0.06, shine: 0.2 }); s.air({ dur: 0.18, vol: 0.03, ff: 1500, fto: 3500 }); } },   // ASA: airy whoosh
  { f: 247, play: (s, f) => { s.bell(f, { dur: 0.24, vol: 0.05, shine: 0 }); s.bell(f * 1.012, { dur: 0.24, vol: 0.04, shine: 0 }); } },   // ONDA: a wobble
  { f: 175, play: (s, f) => s.glide(f * 1.5, f, { dur: 0.2, vol: 0.07, type: 'sine' }) },                     // FUNIL: slides down to the center
  { f: 233, play: (s, f) => { s.bell(f, { dur: 0.1, vol: 0.06, shine: 0 }); s.bell(f * 1.5, { dur: 0.14, vol: 0.05, shine: 0.2, delay: 0.06 }); } },   // DEGRAU: two steps
  { f: 131, play: (s, f) => s.bell(f, { dur: 0.26, vol: 0.08, ratio: 2, shine: 0.15 }) },                     // ESCUDO: heavy and soft
  { f: 294, play: (s, f) => [1, 1.25, 1.5].forEach((m, i) => s.bell(f * m, { dur: 0.18, vol: 0.035, shine: 0.3, delay: i * 0.025 })) },   // COROA: a sparkle
];

class Sfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicOn = true;
    this.playing = false;
    this.music = new Music(this);
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.build();
        this.loadSamples();
      }
      if (this.ctx.state === 'suspended' && this.focused !== false && !document.hidden) this.ctx.resume();
    } catch (e) { /* audio unavailable */ }
  }

  // Mute everything while the page is hidden / unfocused (suspends the clock too).
  // The master gain drops to zero first, so no tail (delay, reverb, engine
  // whine) escapes while the context takes a moment to suspend.
  // The pause screens and the ads hush the whole game the same way (setHush),
  // and coming back to the page while hushed keeps it quiet.
  setHush(on) {
    if (this.hush === on) return;
    this.hush = on;
    this.setFocus(this.wantFocus !== false);
  }
  setFocus(on) {
    this.wantFocus = on;
    on = on && !document.hidden && !this.hush;
    this.focused = on;
    if (!this.ctx) return;
    try {
      const g = this.master.gain, now = this.ctx.currentTime;
      g.cancelScheduledValues(now);
      g.value = 0;
      g.setValueAtTime(0, now);
      if (on) {
        g.setTargetAtTime(0.55, now, 0.05);
        this.ctx.resume();
      } else {
        this.ctx.suspend();
      }
    } catch (e) { /* ignore */ }
  }

  build() {
    const c = this.ctx;
    this.master = c.createGain();
    this.master.gain.value = 0.55;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(c.destination);

    this.send = c.createGain();
    const delay = c.createDelay(1); delay.delayTime.value = 0.23;
    const fb = c.createGain(); fb.gain.value = 0.32;
    const dlp = c.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2600;
    this.send.connect(delay); delay.connect(dlp); dlp.connect(fb); fb.connect(delay);
    const dOut = c.createGain(); dOut.gain.value = 0.35; dlp.connect(dOut); dOut.connect(this.master);
    const verb = c.createConvolver(); verb.buffer = this.impulse(2.4);
    const vOut = c.createGain(); vOut.gain.value = 0.3;
    this.send.connect(verb); verb.connect(vOut); vOut.connect(this.master);

    // the effects have their own bus: the soft 0.19 sounds were too quiet under the music
    this.fx = c.createGain();
    this.fx.gain.value = FX_GAIN;
    this.fx.connect(this.master);

    this.musicBus = c.createGain();
    this.musicBus.gain.value = this.musicOn ? MUSIC_GAIN : 0;
    this.musicBus.connect(this.master);

    this.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // engine: whine that rises with the platform's movement
    this.engGain = c.createGain(); this.engGain.gain.value = 0;
    this.engLp = c.createBiquadFilter(); this.engLp.type = 'lowpass'; this.engLp.Q.value = 2; this.engLp.frequency.value = 400;
    this.engOsc = [];
    for (const dt of [-10, 10]) {
      const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 70; o.detune.value = dt;
      o.connect(this.engLp); o.start(); this.engOsc.push(o);
    }
    this.engLp.connect(this.engGain); this.engGain.connect(this.master);
  }

  impulse(sec) {
    const c = this.ctx, len = Math.floor(c.sampleRate * sec);
    const b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return b;
  }

  setEnabled(on) {
    // effects only: the music has its own switch (setMusic)
    this.enabled = on;
    if (this.engGain && !on) this.engGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }

  setMusic(on) {
    this.musicOn = on;
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(on ? (this.music.ducked ? 0.12 : MUSIC_GAIN) : 0, this.ctx.currentTime, 0.15);
  }

  voice({ f, to = null, dur = 0.2, type = 'sawtooth', detune = [0], vol = 0.2, filter = 'lowpass', ff = 4000,
    fto = null, q = 1, send = 0.3, delay = 0, attack = 0.005, at = null, out = null }) {
    if (!this.ctx || (!this.enabled && out !== this.musicBus)) return;
    const c = this.ctx, t = at ?? c.currentTime + delay;
    const flt = c.createBiquadFilter();
    flt.type = filter; flt.Q.value = q;
    flt.frequency.setValueAtTime(ff, t);
    if (fto) flt.frequency.exponentialRampToValueAtTime(fto, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    flt.connect(g); g.connect(out || this.fx);
    if (send) { const s = c.createGain(); s.gain.value = send; g.connect(s); s.connect(this.send); }
    for (const dt of detune) {
      const o = c.createOscillator();
      o.type = type;
      o.detune.value = dt;
      o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      o.connect(flt);
      o.start(t); o.stop(t + dur + 0.05);
    }
  }

  noise({ dur = 0.2, vol = 0.2, filter = 'bandpass', ff = 3000, fto = 300, q = 2, send = 0.3, delay = 0, at = null, out = null }) {
    if (!this.ctx || (!this.enabled && out !== this.musicBus)) return;
    const c = this.ctx, t = at ?? c.currentTime + delay;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = c.createBiquadFilter(); flt.type = filter; flt.Q.value = q;
    flt.frequency.setValueAtTime(ff, t);
    flt.frequency.exponentialRampToValueAtTime(fto, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(out || this.fx);
    if (send) { const s = c.createGain(); s.gain.value = send; g.connect(s); s.connect(this.send); }
    src.start(t); src.stop(t + dur + 0.05);
  }

  setPlaying(on) {
    this.playing = on;
    if (this.ctx && !on) this.engGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }

  // the breaker's hum while it moves: soft, and pitched to the breaker (shape: index in SHAPES)
  engine(speed, shape = 0) {
    if (!this.ctx || !this.playing || !this.enabled) return;
    const t = this.ctx.currentTime;
    const s = Math.min(speed, 2500), base = (PADDLE_TONES[shape] || PADDLE_TONES[0]).f * 0.4;
    for (const o of this.engOsc) o.frequency.setTargetAtTime(base + s * 0.08, t, 0.05);
    this.engLp.frequency.setTargetAtTime(250 + s * 0.6, t, 0.05);
    this.engGain.gain.setTargetAtTime(Math.min(0.035, s / 40000), t, 0.06);
  }

  // ---------- effects ----------
  note(i, base = 220) { return base * Math.pow(2, SCALE[Math.min(i, SCALE.length - 1)] / 12); }

  // ---- the building blocks of the 0.19 sound pass: everything is "neon glass" ----
  // round sines and triangles, quiet bell partials, low-passed air; no square
  // waves, no screaming resonant sweeps, and nothing piercing above ~2 kHz
  bell(f, { dur = 0.3, vol = 0.07, delay = 0, send = 0.5, ratio = 2.76, shine = 0.3 } = {}) {
    this.voice({ f, dur, type: 'sine', vol, ff: 6000, attack: 0.004, send, delay });
    if (shine) this.voice({ f: f * ratio, dur: dur * 0.45, type: 'sine', vol: vol * shine, ff: 8000, attack: 0.002, send: send + 0.1, delay });
  }
  thump(f, to, { dur = 0.25, vol = 0.3, delay = 0 } = {}) {
    this.voice({ f, to, dur, type: 'sine', vol, ff: 900, send: 0.1, delay });
  }
  air({ dur = 0.2, vol = 0.04, ff = 2500, fto = 600, delay = 0, send = 0.4 } = {}) {
    this.noise({ dur, vol, filter: 'lowpass', ff, fto, q: 0.7, send, delay });
  }
  glide(f, to, { dur = 0.3, vol = 0.07, type = 'triangle', delay = 0, send = 0.5, ff = 2600 } = {}) {
    this.voice({ f, to, dur, type, vol, ff, fto: Math.min(ff, 1800), q: 1, send, delay, attack: 0.01 });
  }

  launch() {
    this.glide(150, 420, { dur: 0.32, vol: 0.06 });
    this.air({ dur: 0.25, vol: 0.03, ff: 900, fto: 2600 });
  }
  // each breaker hits with its own voice: a soft low knock under a tone of its own
  paddle(shape = 0) {
    const T = PADDLE_TONES[shape] || PADDLE_TONES[0];
    this.thump(T.f * 0.5, T.f * 0.3, { dur: 0.16, vol: 0.22 });
    T.play(this, T.f);
  }
  wall() {
    this.bell(1046, { dur: 0.07, vol: 0.018, shine: 0, send: 0.4 });
  }
  // a soft neon-glass tap when a brick takes a hit but stays; the note climbs with the combo
  brick(combo) {
    const f = this.note(combo, 523);
    this.bell(f, { dur: 0.26, vol: 0.08, send: 0.55, shine: 0.3 });
    this.noise({ dur: 0.025, vol: 0.01, filter: 'highpass', ff: 6000, fto: 5000, q: 0.7, send: 0.2 });
  }
  // the brick breaks: the same glass, struck harder, with a short shower of glassy shards
  brk(combo) {
    const f = this.note(combo, 392);
    this.bell(f, { dur: 0.34, vol: 0.09, send: 0.6, shine: 0.35 });
    this.bell(f * 1.5, { dur: 0.22, vol: 0.035, send: 0.6, shine: 0.2, delay: 0.018 });
    [0.01, 0.04, 0.075].forEach((dl, i) => this.noise({ dur: 0.04, vol: 0.012 - i * 0.003, filter: 'bandpass', ff: 4200 + i * 700, fto: 3000, q: 3, send: 0.5, delay: dl }));
    this.air({ dur: 0.12, vol: 0.025, ff: 3000, fto: 800 });
  }
  // capsules: a rising major arpeggio for the good ones, a soft falling minor one for the bad
  power(good) {
    const steps = good ? [0, 4, 7, 12] : [7, 3, 0];
    steps.forEach((st, i) => this.bell(mtof((good ? 72 : 64) + st), { dur: 0.22, vol: good ? 0.06 : 0.05, shine: good ? 0.25 : 0, delay: i * 0.06 }));
  }
  coin() {
    this.bell(1568, { dur: 0.12, vol: 0.035, shine: 0.2, send: 0.4 });
    this.bell(2093, { dur: 0.16, vol: 0.03, shine: 0.15, send: 0.45, delay: 0.05 });
  }
  // a life lost: two soft falling notes over a low hum, no siren
  lose() {
    this.glide(392, 196, { dur: 0.5, vol: 0.08, type: 'sine' });
    this.glide(294, 147, { dur: 0.7, vol: 0.06, type: 'triangle', delay: 0.14 });
    this.thump(110, 55, { dur: 0.6, vol: 0.2 });
    this.air({ dur: 0.5, vol: 0.03, ff: 1200, fto: 200 });
  }
  // bonus stages (coin rain): a soft hum when the shield sends a disc back, and
  // a rising chime for each combo level
  rainShield() {
    this.glide(220, 330, { dur: 0.14, vol: 0.07, type: 'sine' });
  }
  // ATUALIZAÇÃO: a little download chirp, then a swoosh when it installs
  download() {
    [0, 7, 12].forEach((st, i) => this.bell(mtof(76 + st), { dur: 0.08, vol: 0.03, shine: 0, delay: i * 0.07 }));
  }
  update() {
    this.glide(180, 900, { dur: 0.35, vol: 0.05 });
    this.air({ dur: 0.3, vol: 0.04, ff: 800, fto: 3000 });
    [12, 7, 0].forEach((st, i) => this.bell(mtof(72 + st), { dur: 0.12, vol: 0.035, shine: 0.2, delay: 0.22 + i * 0.06 }));
  }
  // NEON FIGHTERS: the ship's twin lasers (soft, they fire all the time)
  shipShot() {
    this.glide(1200, 700, { dur: 0.05, vol: 0.015, type: 'sine', send: 0.1 });
  }
  // O SISTEMA beaten: the market crashes, a long sad slide down
  marketCrash() {
    this.glide(660, 82, { dur: 1.8, vol: 0.07, type: 'triangle', send: 0.6, ff: 2000 });
    this.glide(440, 55, { dur: 2.2, vol: 0.05, type: 'sine', send: 0.5, delay: 0.2 });
    this.thump(90, 30, { dur: 1.4, vol: 0.25 });
    this.air({ dur: 1.4, vol: 0.05, ff: 1500, fto: 150 });
  }
  rainCombo(m) {
    [0, 4, 7].forEach((st, i) => this.bell(this.note(st + m * 2, 523), { dur: 0.14, vol: 0.05, shine: 0.2, delay: i * 0.05 }));
  }
  portal() {
    this.glide(220, 880, { dur: 0.22, vol: 0.06, type: 'sine', send: 0.6 });
    this.glide(880, 220, { dur: 0.22, vol: 0.04, type: 'sine', send: 0.6, delay: 0.05 });
  }
  blast() {
    this.thump(120, 35, { dur: 0.45, vol: 0.4 });
    this.air({ dur: 0.4, vol: 0.12, ff: 1800, fto: 120 });
  }
  // INFINITO, boss arrival: one deep boom and a short hiss of shards
  shatter() {
    this.thump(75, 26, { dur: 1.2, vol: 0.45 });
    this.air({ dur: 0.9, vol: 0.12, ff: 1500, fto: 80, send: 0.5 });
    [0.1, 0.18, 0.29, 0.41].forEach((dl, i) => this.bell(1760 - i * 190, { dur: 0.08, vol: 0.02, shine: 0, delay: dl }));
  }
  // INFINITO, the bricks reach the line: a sweep rising through the rows
  purge() {
    this.glide(90, 600, { dur: 0.6, vol: 0.07, send: 0.5 });
    this.air({ dur: 0.6, vol: 0.06, ff: 400, fto: 2800 });
    this.thump(120, 40, { dur: 0.4, vol: 0.3 });
  }
  laser() {
    this.glide(1400, 600, { dur: 0.08, vol: 0.02, type: 'sine', send: 0.3 });
  }
  missile() {
    this.air({ dur: 0.45, vol: 0.06, ff: 500, fto: 2000 });
    this.glide(200, 500, { dur: 0.4, vol: 0.04 });
  }
  clang() {
    this.bell(523, { dur: 0.2, vol: 0.05, ratio: 2.4, shine: 0.4 });
  }
  bossHit() {
    this.thump(90, 40, { dur: 0.35, vol: 0.4 });
    this.bell(330, { dur: 0.3, vol: 0.07, shine: 0.35 });
    this.air({ dur: 0.2, vol: 0.06, ff: 2000, fto: 300 });
  }
  charge() {
    this.glide(110, 330, { dur: 0.6, vol: 0.05, send: 0.5 });
  }
  deflect() {
    this.glide(600, 1100, { dur: 0.15, vol: 0.05, type: 'sine' });
  }
  capture() {
    this.glide(330, 110, { dur: 0.6, vol: 0.07, send: 0.6 });
  }
  hurt() {
    this.glide(220, 110, { dur: 0.25, vol: 0.07 });
    this.thump(100, 50, { dur: 0.2, vol: 0.2 });
  }
  fury() {
    this.glide(55, 220, { dur: 1.4, vol: 0.12, ff: 1200, send: 0.7 });
    this.thump(60, 30, { dur: 1.2, vol: 0.3 });
    this.air({ dur: 1.2, vol: 0.06, ff: 300, fto: 2500, send: 0.6 });
  }
  bossDie() {
    for (let i = 0; i < 6; i++) this.blastAt(i * 0.28);
    this.glide(440, 55, { dur: 2.6, vol: 0.08, type: 'sine', send: 0.8 });
    [0, 4, 7, 12].forEach((st, i) => this.bell(mtof(72 + st), { dur: 0.5, vol: 0.05, shine: 0.3, delay: 1.7 + i * 0.12 }));
  }
  blastAt(d) {
    this.thump(150, 30, { dur: 0.5, vol: 0.35, delay: d });
    this.air({ dur: 0.45, vol: 0.1, ff: 1800, fto: 100, delay: d });
  }
  pulse() {
    this.bell(660, { dur: 0.18, vol: 0.05, shine: 0.2 });
  }
  // a countdown beep, clear over the game; higher on the last number
  count(last = false) {
    this.bell(last ? 1046 : 784, { dur: last ? 0.24 : 0.14, vol: 0.09, shine: 0.2, send: 0.35 });
  }
  // MORTE SÚBITA starts: a low heartbeat and a rising tone
  suddenDeath() {
    this.thump(80, 45, { dur: 0.22, vol: 0.4 });
    this.thump(80, 45, { dur: 0.22, vol: 0.3, delay: 0.24 });
    this.glide(220, 440, { dur: 0.7, vol: 0.06, send: 0.6, delay: 0.1 });
  }
  // 1v1: CONGELA (ice), APAGÃO (power down), CURVA (a bend), ÍMÃ (a hum)
  freeze() {
    [0, 0.04, 0.09].forEach((dl, i) => this.bell(1568 + i * 220, { dur: 0.3, vol: 0.03, shine: 0.4, delay: dl }));
    this.air({ dur: 0.35, vol: 0.03, ff: 4000, fto: 1500 });
  }
  blackout() {
    this.glide(440, 80, { dur: 0.5, vol: 0.07, type: 'sine', send: 0.4 });
    this.thump(70, 35, { dur: 0.3, vol: 0.25, delay: 0.2 });
  }
  curve() {
    this.glide(330, 660, { dur: 0.12, vol: 0.05, type: 'sine' });
    this.glide(660, 440, { dur: 0.16, vol: 0.04, type: 'sine', delay: 0.11 });
  }
  magnet() {
    this.glide(150, 180, { dur: 0.35, vol: 0.06, send: 0.3 });
  }
  // recorded sounds (www/sfx): a royalty-free duck quack. Credits in the CRÉDITOS screen.
  loadSamples() {
    this.samples = {};
    const load = (k, file) => fetch(new URL('../sfx/' + file, import.meta.url))
      .then((r) => r.arrayBuffer())
      .then((ab) => new Promise((ok, no) => this.ctx.decodeAudioData(ab, ok, no)))
      .then((buf) => { this.samples[k] = buf; })
      .catch(() => {});
    load('quack', 'quack.wav');
  }
  sample(k, vol = 0.5, rate = 1) {
    const buf = this.samples && this.samples[k];
    if (!buf || !this.ctx || !this.enabled) return !!buf;
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; src.playbackRate.value = rate;
    g.gain.value = vol;
    src.connect(g); g.connect(this.master);
    src.start();
    return true;
  }
  // the recorded quack; without it (still loading, or no network), two short nasal honks
  quack() {
    if (this.sample('quack', 0.6, 0.94 + Math.random() * 0.14)) return;   // a little higher or lower each time
    for (let i = 0; i < 2; i++) this.voice({ f: 560, to: 330, dur: 0.12, type: 'sawtooth', detune: [-18, 18], vol: 0.16,
      filter: 'bandpass', ff: 1400, fto: 750, q: 3, send: 0.2, delay: i * 0.17 });
  }
  click() {
    this.bell(880, { dur: 0.05, vol: 0.03, shine: 0, send: 0.3 });
  }
  clear() {
    [0, 4, 7, 12, 16].forEach((st, i) => this.bell(mtof(64 + st), { dur: 0.36, vol: 0.06, shine: 0.25, send: 0.7, delay: i * 0.08 }));
  }
  // fake crash: a stuck-buffer buzz, then nothing (on purpose, it is the joke)
  crash() {
    for (let i = 0; i < 9; i++) {
      this.voice({ f: 110 + (i % 3) * 37, dur: 0.07, type: 'square', vol: 0.06, ff: 1800, q: 1, send: 0, delay: i * 0.085 });
      this.noise({ dur: 0.06, vol: 0.04, ff: 2500, q: 1, send: 0, delay: i * 0.085 });
    }
    this.voice({ f: 50, dur: 0.9, type: 'square', vol: 0.08, ff: 500, q: 1, send: 0, delay: 0.8 });
  }
  // FIM DE JOGO: a slow, low minor fall, warm instead of shrill
  over() {
    [7, 3, 0, -5].forEach((st, i) => this.bell(mtof(60 + st), { dur: 0.7, vol: 0.07, shine: 0.15, send: 0.7, delay: i * 0.22 }));
    this.thump(98, 40, { dur: 1.4, vol: 0.25, delay: 0.66 });
    this.air({ dur: 1.2, vol: 0.03, ff: 900, fto: 120, delay: 0.3 });
  }

}

// ---------- music ----------
// Since 0.20 the music is recorded 8-bit tracks (www/music, mono mp3) instead
// of the old step sequencer. Each one streams from an <audio> element into the
// music bus, so nothing is decoded up front. Two players take turns: near the
// end of a track the other one starts it again from the top and they crossfade,
// so a long stage never runs out of music. bpm (measured, exact) and off (time
// of the first beat, seconds) drive the border pulse.
const FILE_GAIN = 0.7;    // the recordings are much louder than the old synth music was (0.55 until 0.20.0: a bit too low)
const XFADE = 1.5;        // seconds of crossfade when a track loops
const FURY_RATE = 1.08;   // a boss in fury plays its track a little faster
const TRACKS = {
  // slow to fast: chapter n plays below its boss, NEON FIGHTERS is the fastest
  map:    { bpm: 121.271, off: 0.006 },   // Neon One
  w1:     { bpm: 86.0,  off: 0.168 },   // July!
  w2:     { bpm: 90.0,  off: 0.139 },   // Fully Charged
  w3:     { bpm: 92.0,  off: 0.174 },   // Two and a Half Days
  w4:     { bpm: 96.0,  off: 0.267 },   // Throwback
  w5:     { bpm: 100.0,  off: 0.459 },   // ChromaBob
  w6:     { bpm: 101.626, off: 0.372 },   // Fun Rate
  w7:     { bpm: 104.0, off: 0.006 },   // Macho Variant
  w8:     { bpm: 105.537, off: 0.342 },   // Tabletop
  w9:     { bpm: 108.0, off: 0.023 },   // You Bleed
  w10:    { bpm: 122.0, off: 0.151 },   // Operation Meh
  boss1:  { bpm: 106.797, off: 0.139 },   // Powermonger
  boss2:  { bpm: 111.021, off: 0.43 },   // After Doom
  boss3:  { bpm: 113.335, off: 0.517 },   // Hidden Path
  boss4:  { bpm: 125.0, off: 0.354 },   // The Sequence
  boss5:  { bpm: 130.0, off: 0.174 },   // Kick Flip
  boss6:  { bpm: 131.387, off: 0.325 },   // Darkspawn
  boss7:  { bpm: 135.0, off: 0.232 },   // Titanium
  boss8:  { bpm: 136.0, off: 0.232 },   // Disco X
  boss9:  { bpm: 140.0, off: 0.232 },   // Airlock
  boss10: { bpm: 154.048, off: 0.226 },   // What is Blue
  fighters:    { bpm: 184.0, off: 0.065 },   // Rock, Horse and Gunpowder (the fastest of the library, the whole demo)
};

class Music {
  constructor(s) {
    this.s = s;
    this.track = null;
    this.fury = false;
    this.ducked = false;
    this.decks = null;
    this.cur = null;
    this.timer = null;
  }

  // two <audio> players wired into the music bus, made once the audio is unlocked
  deck() {
    if (this.decks) return this.decks;
    const c = this.s.ctx;
    if (!c || !this.s.musicBus) return null;
    this.decks = [0, 1].map(() => {
      const el = new Audio();
      el.preload = 'auto';
      const g = c.createGain();
      g.gain.value = 0;
      c.createMediaElementSource(el).connect(g);
      g.connect(this.s.musicBus);
      return { el, g, name: null, stopAt: 0 };
    });
    return this.decks;
  }

  play(name) {
    if (this.track === name) return;
    this.track = name;
    this.fury = false;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 100);
    if (this.deck()) this.switchTo(name);
  }

  // a new screen cuts the old track dead and starts the next right away (a fade
  // between screens sounded like the audio glitching); only the loop crossfades
  switchTo(name) {
    const old = this.cur;
    if (old) this.cut(old);
    this.cur = null;
    if (name && TRACKS[name]) this.start(this.decks.find((d) => d !== old), name, 0.03);
  }

  cut(d) {
    const now = this.s.ctx.currentTime;
    d.g.gain.cancelScheduledValues(now);
    d.g.gain.setValueAtTime(0, now);
    d.stopAt = 0;
    d.el.pause();
  }

  start(d, name, fade = XFADE) {
    const now = this.s.ctx.currentTime;
    if (d.name !== name) { d.el.src = new URL('../music/' + name + '.mp3', import.meta.url).href; d.name = name; }
    try { d.el.currentTime = 0; } catch (e) { /* not loaded yet: it starts at 0 anyway */ }
    if (!this.cur || this.cur.name !== name) this.rate = 1;   // another track: back to its normal speed
    d.el.playbackRate = this.speed();
    d.stopAt = 0;
    d.g.gain.cancelScheduledValues(now);
    d.g.gain.setValueAtTime(fade < XFADE ? 0 : d.g.gain.value, now);
    d.g.gain.linearRampToValueAtTime(FILE_GAIN, now + fade);
    this.cur = d;
    if (this.live()) d.el.play().catch(() => {});
  }

  fadeOut(d) {
    const now = this.s.ctx.currentTime;
    d.g.gain.cancelScheduledValues(now);
    d.g.gain.setValueAtTime(d.g.gain.value, now);
    d.g.gain.linearRampToValueAtTime(0, now + XFADE);
    d.stopAt = performance.now() + XFADE * 1000 + 150;
  }

  speed() { return (this.fury ? FURY_RATE : 1) * (this.rate || 1); }

  setFury(f) {
    this.fury = f;
    if (this.cur) this.cur.el.playbackRate = this.speed();
  }

  // MORTE SÚBITA: the track speeds up with the disc (only touched when it changes a little, not every frame)
  setRate(r) {
    if (Math.abs(r - (this.rate || 1)) < 0.01 && (r !== 1 || this.rate === 1)) return;
    this.rate = r;
    if (this.cur) this.cur.el.playbackRate = this.speed();
  }

  duck(on) {
    if (this.ducked === on) return;
    this.ducked = on;
    if (this.s.ctx) this.s.setMusic(this.s.musicOn);
  }

  // music off, page hidden, paused or an ad on screen: the players stop where they are
  live() {
    const s = this.s;
    return !!s.ctx && s.ctx.state === 'running' && s.musicOn && !document.hidden && !s.hush;
  }

  tick() {
    if (!this.decks) { if (this.track && this.deck()) this.switchTo(this.track); return; }
    const live = this.live(), now = performance.now();
    for (const d of this.decks) {
      if (d.stopAt && now > d.stopAt) d.stopAt = 0;
      const want = live && !!d.name && (d === this.cur || d.stopAt > 0);
      if (want && d.el.paused) d.el.play().catch(() => {});
      else if (!want && !d.el.paused) d.el.pause();
    }
    // loop: start the same track on the other player and crossfade into it
    const d = this.cur;
    if (live && d && d.el.duration && d.el.currentTime > d.el.duration - XFADE - 0.15) {
      this.fadeOut(d);
      this.cur = null;
      this.start(this.decks.find((x) => x !== d), d.name);
    }
  }

  // 0 right on a beat, rising to 1 just before the next one.
  beatPhase() {
    const d = this.cur;
    if (!d || !d.name || d.el.paused) return 1;
    // what the speaker plays now is a little behind the player's clock
    const lag = this.s.ctx.outputLatency || this.s.ctx.baseLatency || 0;
    const T = TRACKS[d.name], b = (d.el.currentTime - lag - T.off) * T.bpm / 60;
    return b < 0 ? 1 : b - Math.floor(b);
  }
}

export const sfx = new Sfx();
export const music = sfx.music;

export const haptics = { on: true };
export function vibrate(ms) {
  if (!haptics.on) return;
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ }
}
