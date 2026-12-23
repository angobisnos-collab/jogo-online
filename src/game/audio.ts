// Synthesized 16-bit Web Audio API sound effects engine

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.09,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, volume = 0.08, highpass = 900, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(highpass, now);
    filter.Q.setValueAtTime(0.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  click() {
    this.tone(520, 680, 0.055, 'triangle', 0.06);
  }

  cardHover() {
    this.tone(360, 440, 0.04, 'triangle', 0.028);
  }

  cardDraw() {
    this.noise(0.06, 0.035, 1800);
    this.tone(240, 380, 0.06, 'triangle', 0.025);
  }

  slash() {
    this.noise(0.11, 0.12, 1600);
    this.tone(340, 110, 0.12, 'sawtooth', 0.08);
  }

  heavySlash() {
    this.noise(0.18, 0.16, 900);
    this.tone(190, 58, 0.22, 'sawtooth', 0.12);
    this.tone(120, 48, 0.24, 'square', 0.08, 0.03);
  }

  block() {
    this.tone(420, 640, 0.08, 'triangle', 0.09);
    this.tone(640, 880, 0.11, 'square', 0.05, 0.05);
  }

  fire() {
    this.noise(0.24, 0.12, 520);
    this.tone(260, 95, 0.22, 'sawtooth', 0.07);
    this.tone(480, 160, 0.18, 'triangle', 0.06, 0.04);
  }

  heal() {
    this.tone(440, 554, 0.12, 'triangle', 0.08, 0);
    this.tone(554, 659, 0.12, 'triangle', 0.08, 0.08);
    this.tone(659, 880, 0.22, 'triangle', 0.09, 0.16);
  }

  debuff() {
    this.tone(320, 160, 0.14, 'sawtooth', 0.06);
    this.tone(220, 110, 0.16, 'square', 0.05, 0.06);
  }

  enemyHit() {
    this.noise(0.14, 0.12, 700);
    this.tone(160, 62, 0.16, 'square', 0.1);
  }

  enemyDie() {
    this.noise(0.22, 0.1, 480);
    this.tone(280, 75, 0.26, 'sawtooth', 0.09);
    this.tone(190, 55, 0.3, 'square', 0.06, 0.08);
  }

  turnEnd() {
    this.tone(330, 262, 0.09, 'triangle', 0.07);
    this.tone(262, 220, 0.14, 'triangle', 0.06, 0.07);
  }

  coin() {
    this.tone(988, 988, 0.07, 'square', 0.06);
    this.tone(1319, 1319, 0.16, 'square', 0.07, 0.07);
  }

  campfire() {
    this.noise(0.18, 0.04, 1400);
    this.heal();
  }

  upgrade() {
    this.tone(523, 523, 0.09, 'square', 0.06, 0);
    this.tone(659, 659, 0.09, 'square', 0.06, 0.07);
    this.tone(784, 1046, 0.24, 'triangle', 0.09, 0.14);
  }

  victory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.tone(n, n, 0.18, 'triangle', 0.085, i * 0.11);
      this.tone(n * 0.5, n * 0.5, 0.2, 'square', 0.035, i * 0.11);
    });
  }

  defeat() {
    const notes = [294, 262, 233, 196];
    notes.forEach((n, i) => {
      this.tone(n, n * 0.94, 0.26, 'sawtooth', 0.06, i * 0.16);
    });
  }
}

export const sound = new SoundEngine();
