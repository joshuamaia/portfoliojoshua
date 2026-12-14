/*
 * Máquina de estados finitos das sentinelas. As transições são uma tabela pura:
 * (estado, evento) → próximo estado. Eventos que não se aplicam a um estado não o alteram.
 */

export type GhostMode = 'scatter' | 'chase' | 'frightened' | 'eaten' | 'respawning';

/** Modo global do cronograma (alternância entre dispersão e perseguição) */
export type ScheduleMode = 'scatter' | 'chase';

export type GhostEvent =
  /** O cronograma mudou de fase */
  | { type: 'schedule'; mode: ScheduleMode }
  /** O jogador consumiu um núcleo de energia */
  | { type: 'power' }
  /** O efeito do núcleo acabou */
  | { type: 'power-end'; mode: ScheduleMode }
  /** O jogador capturou a sentinela vulnerável */
  | { type: 'caught' }
  /** A sentinela capturada chegou à base */
  | { type: 'home' }
  /** A sentinela foi liberada da base */
  | { type: 'release'; mode: ScheduleMode };

// #region snippet:state-machine
export function transition(mode: GhostMode, event: GhostEvent): GhostMode {
  switch (mode) {
    case 'scatter':
    case 'chase':
      if (event.type === 'schedule') return event.mode;
      if (event.type === 'power') return 'frightened';
      return mode;
    case 'frightened':
      if (event.type === 'caught') return 'eaten';
      if (event.type === 'power-end') return event.mode;
      return mode;
    case 'eaten':
      return event.type === 'home' ? 'respawning' : mode;
    case 'respawning':
      return event.type === 'release' ? event.mode : mode;
  }
}
// #endregion

/** Pode ferir o jogador ao encostar */
export function isDangerous(mode: GhostMode): boolean {
  return mode === 'scatter' || mode === 'chase';
}

// #region snippet:schedule
/**
 * Cronograma global de dispersão/perseguição: fases com duração em ticks.
 * A última fase dura indefinidamente. O cronograma fica parado enquanto o
 * núcleo de energia está ativo (as sentinelas estão vulneráveis).
 */
export class ModeScheduler {
  private phase = 0;
  private elapsed = 0;

  constructor(private readonly phases: readonly { mode: ScheduleMode; ticks: number }[]) {}

  get mode(): ScheduleMode {
    return this.phases[this.phase].mode;
  }

  /** Avança um tick; devolve o novo modo quando há troca de fase */
  tick(): ScheduleMode | null {
    const current = this.phases[this.phase];
    if (this.phase === this.phases.length - 1) return null;
    if (++this.elapsed < current.ticks) return null;
    this.phase++;
    this.elapsed = 0;
    return this.mode;
  }

  reset(): void {
    this.phase = 0;
    this.elapsed = 0;
  }
}
// #endregion
