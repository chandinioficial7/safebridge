// Web Audio API helper for emergency signals, CPR metronome, vitals beeps, and alerts

class SoundSystem {
  private ctx: AudioContext | null = null;
  private cprInterval: number | null = null;
  public isMuted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.isMuted) return null;
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Soft tone generator
  public playTone(freq: number, type: OscillatorType = 'sine', duration: number = 0.15, volume: number = 0.15) {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio might be blocked by browser policy until user gesture
    }
  }

  // Countdown beep (for SOS trigger 3-2-1)
  public playCountdownBeep(isFinal: boolean = false) {
    if (this.isMuted) return;
    if (isFinal) {
      this.playTone(880, 'square', 0.4, 0.25);
    } else {
      this.playTone(440, 'sine', 0.12, 0.15);
    }
  }

  public playCountdownTick() {
    this.playCountdownBeep(false);
  }

  public playSOSDispatched() {
    this.playCountdownBeep(true);
    this.playEmergencyAlert();
  }

  // Emergency Siren pulse
  public playEmergencyAlert() {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(650, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(950, ctx.currentTime + 0.25);
      osc.frequency.linearRampToValueAtTime(650, ctx.currentTime + 0.5);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    } catch {
      // ignore
    }
  }

  // Heart monitor beep
  public playHeartBeep(isCritical: boolean = false) {
    if (this.isMuted) return;
    const freq = isCritical ? 920 : 680;
    this.playTone(freq, 'sine', 0.08, 0.1);
  }

  // Dispatch radio chirp
  public playRadioChirp() {
    if (this.isMuted) return;
    this.playTone(1200, 'sine', 0.04, 0.12);
    setTimeout(() => {
      this.playTone(1800, 'sine', 0.05, 0.1);
    }, 50);
  }

  // CPR Metronome at target BPM (100 - 120 bpm, standard 110)
  public startCPRMetronome(bpm: number = 110, onTick?: () => void) {
    this.stopCPRMetronome();
    const intervalMs = (60 / bpm) * 1000;
    
    // Immediate first tick
    this.playTone(800, 'triangle', 0.06, 0.22);
    if (onTick) onTick();

    this.cprInterval = window.setInterval(() => {
      this.playTone(800, 'triangle', 0.06, 0.22);
      if (onTick) onTick();
    }, intervalMs);
  }

  public stopCPRMetronome() {
    if (this.cprInterval) {
      clearInterval(this.cprInterval);
      this.cprInterval = null;
    }
  }
}

export const soundManager = new SoundSystem();
