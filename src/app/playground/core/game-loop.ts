/**
 * Game loop com passo fixo sobre requestAnimationFrame.
 *
 * A lógica avança em "ticks" (update) com intervalo definido pelo jogo, independente
 * da taxa de quadros; render só é chamado quando algum tick ocorreu ou quando o jogo
 * pede (markDirty). Se a aba ficar oculta, o acumulador é limitado para não
 * executar dezenas de ticks de uma vez ao voltar.
 */
export class GameLoop {
  private frame: number | null = null;
  private last = 0;
  private accumulator = 0;
  private dirty = true;

  constructor(
    private readonly update: () => void,
    private readonly render: () => void,
    /** Intervalo atual entre ticks, em ms (pode mudar com a velocidade do jogo) */
    private readonly interval: () => number,
    private readonly scheduler: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'> = window,
  ) {}

  get running(): boolean {
    return this.frame !== null;
  }

  start(): void {
    if (this.running) return;
    this.last = performance.now();
    this.accumulator = 0;
    this.frame = this.scheduler.requestAnimationFrame((t) => this.tick(t));
  }

  stop(): void {
    if (this.frame !== null) this.scheduler.cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  /** Pede um novo desenho no próximo quadro (ex.: entrada do jogador fora do tick) */
  markDirty(): void {
    this.dirty = true;
    if (!this.running) this.render();
  }

  // #region snippet:game-loop
  private tick(now: number): void {
    const step = Math.max(16, this.interval());
    this.accumulator = Math.min(this.accumulator + (now - this.last), step * 5);
    this.last = now;
    while (this.accumulator >= step && this.running) {
      this.accumulator -= step;
      this.update();
      this.dirty = true;
    }
    if (this.dirty) {
      this.dirty = false;
      this.render();
    }
    if (this.running) this.frame = this.scheduler.requestAnimationFrame((t) => this.tick(t));
  }
  // #endregion
}
