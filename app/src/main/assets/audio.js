// Lightweight Web Audio API sound effects (zero external assets)
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, endFreq, dur, type = "sine", vol = 0.14, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  noise(dur = 0.15, vol = 0.1, freq = 800, delay = 0) {
    if (this.muted || !this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(this.ctx.currentTime + delay);
  }

  click() {
    this.unlock();
    this.tone(520, 680, 0.06, "triangle", 0.09);
  }

  chargeTick(power) {
    this.tone(180 + power * 360, 220 + power * 420, 0.045, "sine", 0.045);
  }

  jump(perfect) {
    this.unlock();
    this.tone(190, 560, 0.18, "triangle", 0.18);
    this.noise(0.16, 0.09, 1200);
    if (perfect) {
      this.tone(587, 880, 0.14, "sine", 0.12, 0.05);
      this.tone(880, 1175, 0.18, "sine", 0.12, 0.11);
    }
  }

  flip(count) {
    const base = 360 + Math.min(count, 6) * 85;
    this.tone(base, base * 1.45, 0.14, "triangle", 0.15);
    this.noise(0.08, 0.06, 1600);
  }

  perfectLand() {
    this.tone(523, 523, 0.12, "triangle", 0.16, 0);
    this.tone(659, 659, 0.12, "triangle", 0.16, 0.08);
    this.tone(784, 784, 0.14, "triangle", 0.16, 0.16);
    this.tone(1046, 1046, 0.34, "triangle", 0.2, 0.24);
    this.noise(0.35, 0.1, 1400, 0.08);
  }

  goodLand() {
    this.tone(392, 523, 0.16, "triangle", 0.15);
    this.tone(523, 659, 0.2, "sine", 0.12, 0.09);
  }

  bounce() {
    this.tone(240, 110, 0.18, "sine", 0.18);
    this.tone(150, 260, 0.14, "triangle", 0.12, 0.08);
  }

  crash() {
    this.noise(0.28, 0.2, 360);
    this.tone(160, 52, 0.3, "sawtooth", 0.18);
    this.tone(420, 290, 0.18, "sine", 0.1, 0.16);
    this.tone(330, 210, 0.22, "sine", 0.1, 0.28);
  }

  pump() {
    this.unlock();
    this.tone(170, 260, 0.08, "square", 0.06);
    this.tone(310, 390, 0.07, "triangle", 0.09, 0.03);
  }

  levelUp() {
    this.tone(440, 440, 0.1, "triangle", 0.14, 0);
    this.tone(554, 554, 0.1, "triangle", 0.14, 0.08);
    this.tone(659, 659, 0.12, "triangle", 0.15, 0.16);
    this.tone(880, 880, 0.25, "triangle", 0.16, 0.24);
  }

  drinkCan() {
    this.unlock();
    this.noise(0.14, 0.13, 3200); // pssht!
    this.tone(500, 960, 0.22, "sine", 0.12, 0.08);
    this.tone(720, 1280, 0.22, "triangle", 0.11, 0.16);
  }

  buy() {
    this.unlock();
    this.tone(660, 990, 0.1, "sine", 0.12);
    this.tone(990, 1320, 0.14, "sine", 0.12, 0.06);
  }

  fanfare() {
    this.unlock();
    const notes = [523, 659, 784, 1046, 784, 1046, 1318];
    const times = [0, 0.1, 0.2, 0.3, 0.45, 0.56, 0.68];
    const durs = [0.1, 0.1, 0.1, 0.15, 0.1, 0.1, 0.55];
    notes.forEach((n, i) => {
      this.tone(n, n, durs[i], "triangle", 0.18, times[i]);
    });
    this.noise(0.4, 0.1, 1800, 0.65);
  }
}

window.sfx = new SoundFX();
