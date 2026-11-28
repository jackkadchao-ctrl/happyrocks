type StepEvent = {
  chord: number[];
  bass: number;
};

// Warm, relaxed Fmaj7 -> Em7 -> Dm9 -> Cmaj7 progression
const PROGRESSION: StepEvent[] = [
  { bass: 87.31, chord: [174.61, 220.0, 261.63, 329.63] }, // Fmaj7
  { bass: 82.41, chord: [164.81, 196.0, 246.94, 293.66] }, // Em7
  { bass: 73.42, chord: [146.83, 174.61, 220.0, 261.63, 329.63] }, // Dm9
  { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94] }, // Cmaj7
];

// Gentle C major pentatonic notes for sparse felt-piano/chime accents
const MELODY_POOL = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

const STEP_SECONDS = 0.44; // ~68 BPM eighth-note pulse (8 steps per bar)
const STEPS_PER_BAR = 8;

class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private warmBus: BiquadFilterNode | null = null;
  private delayNodeL: DelayNode | null = null;
  private delayNodeR: DelayNode | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientGain: GainNode | null = null;

  private isPlaying = false;
  private volume = 0.65;
  private stepIndex = 0;
  private nextStepTime = 0;
  private schedulerId: number | null = null;
  private lastMelodyIdx = 2;

  private ensureContext(): AudioContext {
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // Master lowpass so every tone sounds soft and rounded like felt keys
    const warmBus = ctx.createBiquadFilter();
    warmBus.type = 'lowpass';
    warmBus.frequency.setValueAtTime(1450, ctx.currentTime);
    warmBus.Q.setValueAtTime(0.5, ctx.currentTime);
    warmBus.connect(masterGain);

    // Soft cross-delay for cozy room space
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(920, ctx.currentTime);

    const delayWet = ctx.createGain();
    delayWet.gain.setValueAtTime(0.22, ctx.currentTime);

    const delayL = ctx.createDelay(1.0);
    delayL.delayTime.setValueAtTime(0.33, ctx.currentTime);

    const delayR = ctx.createDelay(1.0);
    delayR.delayTime.setValueAtTime(0.49, ctx.currentTime);

    const feedbackL = ctx.createGain();
    feedbackL.gain.setValueAtTime(0.24, ctx.currentTime);

    const feedbackR = ctx.createGain();
    feedbackR.gain.setValueAtTime(0.22, ctx.currentTime);

    delayL.connect(feedbackL);
    feedbackL.connect(delayR);
    delayR.connect(feedbackR);
    feedbackR.connect(delayL);

    delayL.connect(delayFilter);
    delayR.connect(delayFilter);
    delayFilter.connect(delayWet);
    delayWet.connect(masterGain);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.warmBus = warmBus;
    this.delayNodeL = delayL;
    this.delayNodeR = delayR;

    return ctx;
  }

  private startAmbientTexture(ctx: AudioContext) {
    if (!this.masterGain || this.ambientSource) return;

    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Brown-ish filtered noise for a gentle rainy-room / vinyl warmth
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = lastOut * 2.2;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, ctx.currentTime);

    const ambientGain = ctx.createGain();
    ambientGain.gain.setValueAtTime(0.045, ctx.currentTime);

    source.connect(lp);
    lp.connect(ambientGain);
    ambientGain.connect(this.masterGain);
    source.start(ctx.currentTime);

    this.ambientSource = source;
    this.ambientGain = ambientGain;
  }

  private stopAmbientTexture() {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
        this.ambientSource.disconnect();
      } catch {
        // Ignore if already stopped
      }
      this.ambientSource = null;
    }
    if (this.ambientGain) {
      this.ambientGain.disconnect();
      this.ambientGain = null;
    }
  }

  private playWarmVoice(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = 'sine',
    sendDelay = true
  ) {
    if (!this.ctx || !this.warmBus) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    // Slight organic pitch drift for cozy tape warmth
    const detuneCents = (Math.random() - 0.5) * 5;
    osc.frequency.setValueAtTime(freq, startTime);
    osc.detune.setValueAtTime(detuneCents, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.warmBus);

    if (sendDelay && this.delayNodeL && this.delayNodeR) {
      gain.connect(Math.random() > 0.5 ? this.delayNodeL : this.delayNodeR);
    }

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private scheduleStep(step: number, time: number) {
    const barIdx = Math.floor(step / STEPS_PER_BAR) % PROGRESSION.length;
    const beatInBar = step % STEPS_PER_BAR;
    const harmony = PROGRESSION[barIdx];

    // Beat 1 of each bar: gentle rolled felt-piano chord + soft sub bass
    if (beatInBar === 0) {
      this.playWarmVoice(harmony.bass, time, 3.6, 0.14, 'sine', false);

      harmony.chord.forEach((freq, idx) => {
        const strumOffset = idx * 0.045;
        this.playWarmVoice(freq, time + strumOffset, 3.8, 0.055, 'sine', true);
        this.playWarmVoice(freq, time + strumOffset, 2.4, 0.014, 'triangle', false);
      });
    }

    // Half-bar warm pad shimmer on beat 5 (step 4)
    if (beatInBar === 4) {
      const upperNote = harmony.chord[harmony.chord.length - 1];
      const middleNote = harmony.chord[1];
      this.playWarmVoice(middleNote, time, 1.9, 0.032, 'sine', true);
      this.playWarmVoice(upperNote, time + 0.06, 2.1, 0.03, 'sine', true);
    }

    // Sparse, unhurried pentatonic melody notes
    const isMelodicSlot = beatInBar === 2 || beatInBar === 5 || beatInBar === 6 || beatInBar === 7;
    if (isMelodicSlot && Math.random() < 0.58) {
      const stepMove = Math.random() < 0.5 ? -1 : 1;
      const nextIdx = Math.max(
        0,
        Math.min(MELODY_POOL.length - 1, this.lastMelodyIdx + stepMove)
      );
      this.lastMelodyIdx = nextIdx;
      const freq = MELODY_POOL[nextIdx];
      this.playWarmVoice(freq, time, 1.85, 0.038, 'sine', true);
    }
  }

  private runScheduler = () => {
    if (!this.ctx || !this.isPlaying) return;

    while (this.nextStepTime < this.ctx.currentTime + 0.35) {
      this.scheduleStep(this.stepIndex, this.nextStepTime);
      this.nextStepTime += STEP_SECONDS;
      this.stepIndex = (this.stepIndex + 1) % (PROGRESSION.length * STEPS_PER_BAR);
    }
  };

  public async start(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.startAmbientTexture(ctx);

    const targetGain = 0.32 * this.volume;
    if (this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(targetGain, now + 0.65);
    }

    this.nextStepTime = ctx.currentTime + 0.08;
    this.runScheduler();
    this.schedulerId = window.setInterval(this.runScheduler, 120);
  }

  public pause(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      const ctxRef = this.ctx;
      window.setTimeout(() => {
        if (!this.isPlaying) {
          this.stopAmbientTexture();
          if (ctxRef.state === 'running') {
            ctxRef.suspend().catch(() => {});
          }
        }
      }, 400);
    } else {
      this.stopAmbientTexture();
    }
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.32 * this.volume, now + 0.12);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const cozyAudio = new CozyAudioEngine();
