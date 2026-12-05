// Synthesized "grid" sound design + a small step sequencer for the music.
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

    // the effects have their own bus: the soft 1.19 sounds were too quiet under the music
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

  // ---- the building blocks of the 1.19 sound pass: everything is "neon glass" ----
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
const I = {
  kick(s, t, v = 0.5) { s.voice({ f: 150, to: 42, dur: 0.28, type: 'sine', vol: v, ff: 1200, send: 0, attack: 0.002, at: t, out: s.musicBus }); },
  hat(s, t, open = false, v = 0.05) { s.noise({ dur: open ? 0.12 : 0.035, vol: v, filter: 'highpass', ff: 7000, fto: 9000, q: 0.7, send: 0.1, at: t, out: s.musicBus }); },
  snare(s, t) {
    s.noise({ dur: 0.16, vol: 0.12, filter: 'bandpass', ff: 2000, fto: 900, q: 1, send: 0.3, at: t, out: s.musicBus });
    s.voice({ f: 200, to: 140, dur: 0.1, type: 'triangle', vol: 0.08, send: 0, at: t, out: s.musicBus });
  },
  bass(s, t, m, dur, v = 0.14, ff = 900) { s.voice({ f: mtof(m), dur, detune: [-7, 7], vol: v, ff, fto: ff * 0.25, q: 5, send: 0.05, at: t, out: s.musicBus }); },
  arp(s, t, m, v = 0.045, type = 'square', ff = 3200) { s.voice({ f: mtof(m), dur: 0.16, type, vol: v, ff, fto: 600, q: 4, send: 0.55, at: t, out: s.musicBus }); },
  pad(s, t, ms, dur, v = 0.022) {
    for (const m of ms) s.voice({ f: mtof(m), dur, type: 'sawtooth', detune: [-9, 9], vol: v, ff: 900, fto: 500, q: 1, send: 0.7, attack: 0.6, at: t, out: s.musicBus });
  },
  lead(s, t, m, dur) { s.voice({ f: mtof(m), dur, detune: [-12, 12], vol: 0.05, ff: 4200, fto: 1200, q: 7, send: 0.6, at: t, out: s.musicBus }); },
};

const PROG1 = [[45, [0, 3, 7]], [41, [0, 4, 7]], [48, [0, 4, 7]], [43, [0, 4, 7]]]; // Am F C G
const PROG2 = [[38, [0, 3, 7]], [34, [0, 4, 7]], [31, [0, 3, 7]], [33, [0, 4, 7]]]; // Dm Bb Gm A

// World 1 "GRADE": driving octave bass + 16th arpeggio.
function gridTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG1[bar];
  if (i % 4 === 0) I.kick(s, t);
  if (i % 4 === 2) I.hat(s, t, true);
  else if (boss || fury) I.hat(s, t, false, 0.03);
  if (boss && (i === 4 || i === 12)) I.snare(s, t);
  if (i % 2 === 0) I.bass(s, t, root + (i % 4 === 2 ? 12 : 0), d * 1.7);
  const seq = [0, 1, 2, 1];
  I.arp(s, t, root + 24 + iv[seq[i % 4]] + (i >= 8 ? 12 : 0), boss ? 0.05 : 0.04, boss ? 'sawtooth' : 'square');
  if (i === 0) I.pad(s, t, iv.map((x) => root + 12 + x), d * 16);
  if (fury && i % 4 === 0) I.lead(s, t, root + 36 + iv[Math.floor(step / 4) % 3], d * 3);
}

// World 2 "NÚCLEO": slow heartbeat, long bass, delayed arpeggio.
function coreTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG2[bar];
  if (i === 0 || i === 3) I.kick(s, t, i === 0 ? 0.55 : 0.35);
  if (i === 8 || i === 11) I.kick(s, t, i === 8 ? 0.4 : 0.25);
  if (boss && (i === 4 || i === 12)) I.snare(s, t);
  if (i % 4 === 2) I.hat(s, t, false, 0.035);
  if (i === 0 || i === 8) I.bass(s, t, root, d * 7.5, 0.17, 500);
  if (boss || i % 2 === 0) I.arp(s, t, root + 24 + iv[(i >> 1) % 3] + 12 * (bar % 2), 0.04, boss ? 'sawtooth' : 'triangle', 2400);
  if (i === 0) I.pad(s, t, [root + 12 + iv[0], root + 12 + iv[1], root + 12 + iv[2], root + 24], d * 16, 0.02);
  if (fury && i % 8 === 0) I.lead(s, t, root + 31 + iv[Math.floor(step / 8) % 3], d * 6);
}

// World 3 "AURUM": frantic four-on-the-floor, rolling 16th acid bass,
// offbeat open hats and a relentless high arpeggio. Boss adds claps + lead.
const PROG3 = [[40, [0, 3, 7]], [36, [0, 4, 7]], [38, [0, 4, 7]], [35, [0, 4, 7]]]; // Em C D B
function corpTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG3[bar];
  if (i % 4 === 0) I.kick(s, t, 0.55);
  if (i % 4 === 2) I.hat(s, t, true, 0.06);
  else I.hat(s, t, false, 0.03);
  if (i === 4 || i === 12) I.snare(s, t);
  if (boss && (i === 14 || i === 15)) I.snare(s, t);
  const acid = 700 + 1400 * (0.5 + 0.5 * Math.sin(step * 0.35));
  I.bass(s, t, root + (i % 8 === 6 ? 12 : 0) + (i === 15 ? 7 : 0), d * 0.9, 0.13, acid);
  const seq = [0, 2, 1, 2, 0, 1, 2, 1];
  I.arp(s, t, root + 36 + iv[seq[i % 8]] + (i % 4 === 3 ? 12 : 0), 0.035, 'sawtooth', 4200);
  if (i === 0) I.pad(s, t, iv.map((x) => root + 24 + x), d * 16, 0.016);
  if ((boss || fury) && i % 2 === 0) I.lead(s, t, root + 48 + iv[(step >> 1) % 3], d * 1.6);
}

// District 4 "MADRUGADA": a broken breakbeat, a ticking clock on the hats,
// a deep sub bass and a sparse, echoing pluck. Boss adds the alarm.
const PROG4 = [[44, [0, 3, 7]], [40, [0, 4, 7]], [47, [0, 3, 7]], [42, [0, 4, 7]]]; // G#m E D#m F#
function nightTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG4[bar];
  if (i === 0 || i === 10 || (i === 7 && bar % 2)) I.kick(s, t, 0.55);
  if (i === 4 || i === 12) I.snare(s, t);
  if (boss && i === 15) I.snare(s, t);
  I.hat(s, t, false, i % 4 === 0 ? 0.045 : 0.02);          // the clock
  if (i === 0 || i === 6 || i === 10) I.bass(s, t, root, d * 5, 0.16, 420);
  if (i % 3 === 0) I.arp(s, t, root + 24 + iv[(step / 3 | 0) % 3] + (i > 8 ? 12 : 0), 0.04, 'triangle', 2600);
  if (i === 0) I.pad(s, t, iv.map((x) => root + 12 + x), d * 16, 0.02);
  if ((boss || fury) && i % 4 === 2) I.arp(s, t, root + 48 + (i % 8 === 2 ? 0 : 7), 0.035, 'square', 5000); // alarm
  if (fury && i % 8 === 0) I.lead(s, t, root + 36 + iv[(step >> 3) % 3], d * 5);
}

// District 5 "CÓDIGO-FONTE": straight 4/4, a square-wave bass in 8ths and a
// glitchy arpeggio that jumps octaves like data. Boss adds snare rolls.
const PROG5 = [[41, [0, 3, 7]], [44, [0, 4, 7]], [39, [0, 4, 7]], [46, [0, 3, 7]]]; // Fm G# D# A#m
function codeTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG5[bar];
  if (i % 4 === 0) I.kick(s, t, 0.55);
  if (i % 4 === 2) I.hat(s, t, true, 0.05); else I.hat(s, t, false, 0.025);
  if (i === 4 || i === 12) I.snare(s, t);
  if (boss && bar === 3 && i >= 12) I.snare(s, t);
  if (i % 2 === 0) s.voice({ f: mtof(root + (i % 8 === 4 ? 12 : 0)), dur: d * 1.6, type: 'square', vol: 0.06, ff: 1100, fto: 300, q: 3, send: 0.05, at: t, out: s.musicBus });
  const jump = ((step * 7) % 5 === 0) ? 24 : 12;
  I.arp(s, t, root + 24 + iv[(step * 5) % 3] + jump, 0.035, 'square', 3800);
  if (i === 0) I.pad(s, t, iv.map((x) => root + 12 + x), d * 16, 0.018);
  if ((boss || fury) && i % 2 === 1) I.lead(s, t, root + 48 + iv[(step >> 1) % 3], d * 1.2);
}

// District 6 "VIRAL": a bouncy offbeat bass and a short hook that keeps repeating,
// an octave up every other bar, like something being shared around.
const PROG6 = [[43, [0, 3, 7]], [46, [0, 4, 7]], [41, [0, 4, 7]], [48, [0, 3, 7]]]; // Gm A# F Cm
function viralTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG6[bar];
  if (i % 4 === 0) I.kick(s, t, 0.55);
  if (i % 4 === 2) { I.hat(s, t, true, 0.05); I.bass(s, t, root + 12, d * 1.4, 0.13, 1100); }
  else if (i % 2 === 1) I.hat(s, t, false, 0.025);
  if (i === 4 || i === 12) I.snare(s, t);
  if (boss && (i === 7 || i === 15)) I.snare(s, t);
  if (i === 0 || i === 8) I.bass(s, t, root, d * 1.8, 0.15, 700);
  const hook = [0, 2, 1, 2, 0, 2, 1, 0];
  if (boss || i % 2 === 0) I.arp(s, t, root + 24 + iv[hook[(i >> 1) % 8]] + (bar % 2 ? 12 : 0), 0.04, 'square', 3400);
  if (i === 0) I.pad(s, t, iv.map((x) => root + 12 + x), d * 16, 0.018);
  if ((boss || fury) && i % 4 === 3) I.lead(s, t, root + 48 + iv[(step >> 2) % 3], d * 1.5);
}

// District 7 "CENSURA": cold and mechanical. Outside boss fights the end of
// every fourth bar is cut to silence, as if the track itself were censored.
const PROG7 = [[37, [0, 3, 7]], [37, [0, 3, 7]], [40, [0, 4, 7]], [35, [0, 4, 7]]]; // C#m C#m E B
function censorTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG7[bar];
  if (!boss && bar === 3 && i >= 12) return;
  if (i === 0 || i === 6 || i === 8) I.kick(s, t, 0.55);
  if (i === 4 || i === 12) I.snare(s, t);
  if (i % 2 === 0) I.hat(s, t, false, i % 4 === 2 ? 0.05 : 0.025);
  if (boss && i % 4 === 3) I.hat(s, t, true, 0.04);
  if (i === 0 || i === 3 || i === 8 || i === 11) I.bass(s, t, root, d * 2.4, 0.16, 520);
  if (i % 4 === 2) I.arp(s, t, root + 24 + iv[(step >> 2) % 3], 0.04, 'sawtooth', 2000);
  if (i === 0) I.pad(s, t, iv.map((x) => root + 12 + x), d * 16, 0.02);
  if ((boss || fury) && i % 8 === 4) I.lead(s, t, root + 36 + iv[(step >> 3) % 3], d * 3);
  if (fury && i % 2 === 1) I.arp(s, t, root + 48, 0.03, 'square', 5200);
}

// District 8 "RESISTÊNCIA": a marching snare, a major-key anthem and a bass that
// walks up like a crowd gathering. Boss doubles the drums.
const PROG8 = [[38, [0, 4, 7]], [43, [0, 4, 7]], [45, [0, 3, 7]], [42, [0, 4, 7]]]; // D G Am F#
function resistTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG8[bar];
  if (i % 4 === 0) I.kick(s, t, 0.55);
  if (i === 4 || i === 12 || (i === 14 && bar % 2)) I.snare(s, t);
  if ((boss || fury) && (i === 2 || i === 10 || i === 15)) I.snare(s, t);
  if (i % 2 === 1) I.hat(s, t, false, 0.03);
  if (i % 4 === 0) I.bass(s, t, root + [0, 4, 7, 12][(i >> 2) % 4], d * 3.5, 0.15, 800);
  const anthem = [0, 1, 2, 1, 2, 2, 1, 0];
  if (i % 2 === 0) I.arp(s, t, root + 24 + iv[anthem[(i >> 1) % 8]] + (bar === 3 ? 12 : 0), 0.04, 'triangle', 3000);
  if (i === 0) I.pad(s, t, iv.map((x) => root + 12 + x), d * 16, 0.02);
  if ((boss || fury) && i % 4 === 0) I.lead(s, t, root + 36 + iv[(step >> 2) % 3], d * 3.5);
}

// District 9 "TORRE AURUM": glassy and expensive. A slow, heavy groove, bell-like
// arpeggios high up and an alarm that sweeps in during the boss.
const PROG9 = [[40, [0, 3, 7]], [43, [0, 4, 7]], [36, [0, 4, 7]], [38, [0, 4, 7]]]; // Em G C D
function towerTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG9[bar];
  if (i === 0 || i === 7 || i === 10) I.kick(s, t, 0.55);
  if (i === 4 || i === 12) I.snare(s, t);
  if (i % 4 === 2) I.hat(s, t, true, 0.04); else if (boss) I.hat(s, t, false, 0.025);
  if (i === 0 || i === 10) I.bass(s, t, root, d * 6, 0.17, 450);
  if (i % 2 === 0) s.voice({ f: mtof(root + 36 + iv[(step >> 1) % 3] + (i % 8 === 4 ? 12 : 0)), dur: 0.4, type: 'sine', vol: 0.05, ff: 6000, fto: 2000, q: 1, send: 0.7, at: t, out: s.musicBus });
  if (i === 0) I.pad(s, t, iv.map((x) => root + 12 + x).concat([root + 24]), d * 16, 0.018);
  if ((boss || fury) && i % 8 === 0) s.voice({ f: mtof(root + 48), to: mtof(root + 55), dur: d * 4, type: 'square', vol: 0.025, ff: 3000, q: 2, send: 0.5, at: t, out: s.musicBus });
  if (fury && i % 2 === 1) I.arp(s, t, root + 48 + iv[(step >> 1) % 3], 0.03, 'sawtooth', 4800);
}

// Chapter 10 "O SISTEMA": cheerful hold music in a major key that keeps
// glitching, like a system updating itself: in the last bar the second half
// stutters on two steps and drops an octave.
const PROG10 = [[41, [0, 4, 7]], [38, [0, 3, 7]], [46, [0, 4, 7]], [48, [0, 4, 7]]]; // F Dm A# C
function systemTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i0 = step % 16;
  const glitch = bar === 3 && i0 >= 8, i = glitch ? 8 + (i0 % 2) : i0;
  const [root, iv] = PROG10[bar];
  if (i0 % 4 === 0) I.kick(s, t, 0.55);
  if (i0 === 4 || i0 === 12) I.snare(s, t);
  if (boss && (i0 === 14 || i0 === 15)) I.snare(s, t);
  if (i0 % 2 === 1) I.hat(s, t, false, 0.03);
  if (i % 4 === 0 || i === 6) I.bass(s, t, root - (glitch ? 12 : 0), d * 1.6, 0.15, 900);
  const tune = [0, 1, 2, 1, 0, 2, 1, 2];
  if (i % 2 === 0 || glitch) I.arp(s, t, root + 24 + iv[tune[(i >> 1) % 8]] - (glitch ? 12 : 0), 0.04, 'triangle', 3600);
  if (i0 === 0) I.pad(s, t, iv.map((x) => root + 12 + x), d * 16, 0.02);
  if ((boss || fury) && i0 % 4 === 2) I.lead(s, t, root + 36 + iv[(step >> 2) % 3], d * 1.5);
  if (fury && i0 % 2 === 0) I.arp(s, t, root + 48 + iv[(step >> 1) % 3], 0.03, 'square', 5200);
}

// NEON FIGHTERS (the demo after the ending): a fast synthwave chase in A minor,
// an octave bass on every step and a lead when the mother ship comes.
const PROGF = [[45, [0, 3, 7]], [41, [0, 4, 7]], [43, [0, 4, 7]], [40, [0, 4, 7]]]; // Am F G E
function fighterTrack(s, step, t, d, fury, boss) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROGF[bar];
  if (i % 4 === 0) I.kick(s, t, 0.6);
  if (i === 4 || i === 12) I.snare(s, t);
  if (boss && (i === 10 || i === 15)) I.snare(s, t);
  I.hat(s, t, i % 4 === 2, i % 4 === 2 ? 0.05 : 0.02);
  I.bass(s, t, root + (i % 2 ? 12 : 0), d * 0.9, 0.12, 1300);
  if (i % 2 === 0) I.arp(s, t, root + 24 + iv[(step >> 1) % 3] + (i % 8 === 6 ? 12 : 0), 0.035, 'sawtooth', 3000);
  if (i === 0) I.pad(s, t, iv.map((x) => root + 12 + x), d * 16, 0.02);
  if (boss && i % 4 === 0) I.lead(s, t, root + 36 + iv[(step >> 2) % 3], d * 3.5);
}

function mapTrack(s, step, t, d) {
  const bar = Math.floor(step / 16) % 4, i = step % 16;
  const [root, iv] = PROG1[bar];
  if (i === 0) {
    I.pad(s, t, iv.map((x) => root + 12 + x).concat([root + 24]), d * 16, 0.02);
    I.bass(s, t, root, d * 12, 0.08, 400);
  }
  if (i % 4 === 0 && Math.random() < 0.7) I.arp(s, t, root + 36 + iv[Math.floor(Math.random() * 3)], 0.03, 'triangle', 2200);
}

const TRACKS = {
  // Tempo curve for the 10 districts: it rises fast at first and then levels
  // off, so the last one stays playable. District n: 118 132 150 152 154 156
  // 158 160 162 165; bosses +8 (fury plays 10% faster). From district 4 on the
  // intensity grows through the arrangement (layers, fills), not the tempo.
  map:   { bpm: 84,  fn: (s, st, t, d) => mapTrack(s, st, t, d) },
  w1:    { bpm: 118, fn: (s, st, t, d, f) => gridTrack(s, st, t, d, f, false) },
  boss1: { bpm: 126, fn: (s, st, t, d, f) => gridTrack(s, st, t, d, f, true) },
  w2:    { bpm: 132, fn: (s, st, t, d, f) => coreTrack(s, st, t, d, f, false) },
  boss2: { bpm: 140, fn: (s, st, t, d, f) => coreTrack(s, st, t, d, f, true) },
  w3:    { bpm: 150, fn: (s, st, t, d, f) => corpTrack(s, st, t, d, f, false) },
  boss3: { bpm: 158, fn: (s, st, t, d, f) => corpTrack(s, st, t, d, f, true) },
  w4:    { bpm: 152, fn: (s, st, t, d, f) => nightTrack(s, st, t, d, f, false) },
  boss4: { bpm: 160, fn: (s, st, t, d, f) => nightTrack(s, st, t, d, f, true) },
  w5:    { bpm: 154, fn: (s, st, t, d, f) => codeTrack(s, st, t, d, f, false) },
  boss5: { bpm: 162, fn: (s, st, t, d, f) => codeTrack(s, st, t, d, f, true) },
  w6:    { bpm: 156, fn: (s, st, t, d, f) => viralTrack(s, st, t, d, f, false) },
  boss6: { bpm: 164, fn: (s, st, t, d, f) => viralTrack(s, st, t, d, f, true) },
  w7:    { bpm: 158, fn: (s, st, t, d, f) => censorTrack(s, st, t, d, f, false) },
  boss7: { bpm: 166, fn: (s, st, t, d, f) => censorTrack(s, st, t, d, f, true) },
  w8:    { bpm: 128, fn: (s, st, t, d, f) => resistTrack(s, st, t, d, f, false) },
  boss8: { bpm: 136, fn: (s, st, t, d, f) => resistTrack(s, st, t, d, f, true) },
  w9:    { bpm: 112, fn: (s, st, t, d, f) => towerTrack(s, st, t, d, f, false) },
  boss9: { bpm: 120, fn: (s, st, t, d, f) => towerTrack(s, st, t, d, f, true) },
  w10:   { bpm: 165, fn: (s, st, t, d, f) => systemTrack(s, st, t, d, f, false) },
  boss10: { bpm: 173, fn: (s, st, t, d, f) => systemTrack(s, st, t, d, f, true) },
  fighters: { bpm: 150, fn: (s, st, t, d, f) => fighterTrack(s, st, t, d, f, false) },
  fighterBoss: { bpm: 156, fn: (s, st, t, d, f) => fighterTrack(s, st, t, d, f, true) },
};

class Music {
  constructor(s) {
    this.s = s;
    this.track = null;
    this.step = 0;
    this.next = 0;
    this.fury = false;
    this.beats = [];
    this.beatLen = 0.5;
    this.ducked = false;
    this.timer = null;
  }

  play(name) {
    if (this.track === name) return;
    this.track = name;
    this.step = 0;
    this.next = 0;
    this.fury = false;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 30);
  }

  setFury(f) { this.fury = f; }

  duck(on) {
    if (this.ducked === on) return;
    this.ducked = on;
    if (this.s.ctx) this.s.setMusic(this.s.musicOn);
  }

  tick() {
    const c = this.s.ctx;
    if (!c || !this.track || !this.s.musicOn || c.state !== 'running' || document.hidden) return;
    const T = TRACKS[this.track];
    const d = 60 / (T.bpm * (this.fury ? 1.1 : 1)) / 4;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.2) {
      if (this.step % 4 === 0) {
        this.beats.push(this.next);
        if (this.beats.length > 8) this.beats.shift();
        this.beatLen = d * 4;
      }
      T.fn(this.s, this.step, this.next, d, this.fury);
      this.next += d;
      this.step++;
    }
  }

  // 0 right on a beat, rising to 1 just before the next one.
  beatPhase() {
    const c = this.s.ctx;
    if (!c || !this.beats.length) return 1;
    const now = c.currentTime;
    let last = null;
    for (const b of this.beats) if (b <= now) last = b;
    if (last === null) return 1;
    return Math.min(1, (now - last) / this.beatLen);
  }
}

export const sfx = new Sfx();
export const music = sfx.music;

export const haptics = { on: true };
export function vibrate(ms) {
  if (!haptics.on) return;
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ }
}
