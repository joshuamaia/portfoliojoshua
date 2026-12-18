import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, effect, inject, input, output, signal, untracked, viewChild } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labPairs } from '../../shared/lab-text';
import type { BpmnDiagram, DiagramMode, Highlight } from './bpmn-diagram';
import { WF_TEXT } from './workflow.content';

/** Área do diagrama: baixa o bpmn-js sob demanda, com carregamento, erro e nova tentativa */
@Component({
  selector: 'app-bpmn-canvas',
  template: `
    @let t = this.t();
    <div class="lab-row bc-bar">
      <ng-content></ng-content>
      <button type="button" class="btn-x btn-ghost-x" [attr.aria-label]="t.zoomIn" [title]="t.zoomIn" (click)="diagram()?.zoomBy(1.25)">+</button>
      <button type="button" class="btn-x btn-ghost-x" [attr.aria-label]="t.zoomOut" [title]="t.zoomOut" (click)="diagram()?.zoomBy(0.8)">−</button>
      <button type="button" class="btn-x btn-ghost-x" (click)="diagram()?.fit()">{{ t.fit }}</button>
    </div>
    @if (status() === 'failed') {
      <p class="lab-error" role="alert">{{ t.loadFailed }}</p>
      <button type="button" class="btn-x btn-ghost-x" (click)="create()">{{ t.retryLoad }}</button>
    } @else if (status() === 'loading') {<p class="lab-note" role="status">{{ t.loading }}</p>}
    <div #host class="wf-canvas" role="region" [attr.aria-label]="t.diagram" [class.bc-hidden]="status() !== 'ready'"></div>
  `,
  styles: `
    :host { display: grid; gap: 10px; min-width: 0; }
    .wf-canvas { position: relative; height: clamp(300px, 52vh, 480px); border: 1px solid var(--border-strong); border-radius: var(--radius-sm); overflow: hidden; background: #fff; }
    :host(.bc-tall) .wf-canvas { height: clamp(430px, 64vh, 620px); }
    .bc-hidden { visibility: hidden; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BpmnCanvasComponent {
  readonly mode = input.required<DiagramMode>();
  readonly xml = input.required<string>();
  /** Muda quando outro modelo é aberto; no editor, as próprias edições não recarregam o diagrama */
  readonly revision = input(0);
  readonly highlight = input<Highlight | null>(null);
  readonly changed = output<string>();
  readonly picked = output<string | null>();
  /** Emitido a cada diagrama desenhado */
  readonly loaded = output<BpmnDiagram>();

  readonly t = labPairs(WF_TEXT);
  readonly status = signal<'loading' | 'ready' | 'failed'>('loading');
  readonly diagram = signal<BpmnDiagram | null>(null);
  private readonly i18n = inject(I18nService);
  private readonly zone = inject(NgZone);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  /** Diagramas já desenhados: os destaques são reaplicados depois de cada carga */
  private readonly drawn = signal(0);
  private destroyed = false;
  private loading = 0;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    afterNextRender(() => void this.create());
    effect(() => {
      this.revision();
      if (this.mode() === 'view') this.xml();
      const diagram = this.diagram();
      if (diagram) untracked(() => void this.load(diagram));
    });
    effect(() => {
      const h = this.highlight();
      const diagram = this.diagram();
      if (diagram && h && this.drawn()) diagram.highlight(h);
    });
    effect(() => {
      this.i18n.lang();
      if (this.mode() === 'edit') this.diagram()?.languageChanged();
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      clearTimeout(this.saveTimer);
      this.diagram()?.destroy();
    });
  }

  async create(): Promise<void> {
    this.status.set('loading');
    try {
      const { BpmnDiagram } = await import('./bpmn-diagram');
      const on = { changed: () => this.save(), selected: (id: string | null) => this.zone.run(() => this.picked.emit(id)) };
      // Fora da zona: o bpmn-js acompanha cada movimento do mouse
      const diagram = await this.zone.runOutsideAngular(() => BpmnDiagram.create(this.host().nativeElement, this.mode(), () => (this.i18n.lang() === 'en' ? 'en' : 'pt'), on));
      if (this.destroyed) return diagram.destroy();
      this.diagram.set(diagram);
    } catch {
      this.status.set('failed');
    }
  }

  private async load(diagram: BpmnDiagram): Promise<void> {
    const turn = ++this.loading;
    clearTimeout(this.saveTimer);
    try {
      await diagram.load(this.xml());
      if (turn !== this.loading || this.destroyed) return;
      this.status.set('ready');
      this.drawn.update((n) => n + 1);
      this.loaded.emit(diagram);
      // O enquadramento precisa da área já visível
      requestAnimationFrame(() => !this.destroyed && diagram.fit());
    } catch {
      if (turn === this.loading) this.status.set('failed');
    }
  }

  /** Várias alterações seguidas geram uma única gravação do XML */
  private save(): void {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(async () => {
      const xml = await this.diagram()!.xml();
      if (!this.destroyed) this.zone.run(() => this.changed.emit(xml));
    }, 200);
  }
}
