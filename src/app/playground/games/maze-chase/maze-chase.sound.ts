import { EngineEvent } from './maze-chase.engine';

/** Notas de cada evento: [frequência inicial, final, duração em s, forma de onda] */
const TONES: Partial<Record<EngineEvent, [number, number, number, OscillatorType]>> = {
  pellet: [660, 520, 0.05, 'square'],
  power: [220, 880, 0.25, 'sawtooth'],
  'ghost-eaten': [880, 1320, 0.18, 'triangle'],
  bonus: [523, 1046, 0.2, 'triangle'],
  death: [440, 110, 0.6, 'sawtooth'],
  'level-clear': [523, 784, 0.4, 'triangle'],
};

/**
 * Efeitos sonoros sintetizados com a Web Audio API (sem arquivos de áudio).
 * O AudioContext só é criado após uma interação do usuário e ao ativar o som.
 */
export class SoundEffects {
  private context: AudioContext | null = null;
  private lastPellet = 0;

  constructor(
    private enabled = false,
    private volume = 0.4,
  ) {}

  configure(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  play(events: readonly EngineEvent[]): void {
    if (!this.enabled || this.volume === 0 || !events.length) return;
    const context = this.ensureContext();
    if (!context) return;
    for (const event of events) {
      const tone = TONES[event];
      if (!tone) continue;
      // Pastilhas seguidas: limita a um som a cada 70 ms
      if (event === 'pellet') {
        if (context.currentTime - this.lastPellet < 0.07) continue;
        this.lastPellet = context.currentTime;
      }
      const [from, to, duration, type] = tone;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(to, now + duration);
      gain.gain.setValueAtTime(0.12 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + duration);
    }
  }

  destroy(): void {
    void this.context?.close();
    this.context = null;
  }

  private ensureContext(): AudioContext | null {
    if (this.context) return this.context;
    const Ctor = typeof window !== 'undefined' ? window.AudioContext : undefined;
    if (!Ctor) return null;
    this.context = new Ctor();
    return this.context;
  }
}
