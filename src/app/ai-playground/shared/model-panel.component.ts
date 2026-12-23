import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { L } from '../../i18n/i18n';
import { I18nService } from '../../i18n/i18n.service';
import { CAPABILITIES, ModelCapability, ModelTask, localModel, modelsFor } from '../core/runtime/model-catalog';
import { ModelManagerService } from '../core/runtime/model-manager.service';
import { CAPABILITY_LEVELS, CAPABILITY_NAMES, COMPAT_ISSUES, MODEL_PANEL, MODEL_STATUS, RUNTIME_ERRORS } from './model-panel.strings';

/** Traduz um código de erro do runtime (ou de compatibilidade) para o idioma atual */
export function runtimeErrorText(code: string | undefined, t: (text: L) => string): string {
  if (!code) return '';
  if (code in COMPAT_ISSUES) return t(COMPAT_ISSUES[code as keyof typeof COMPAT_ISSUES]);
  if (code in RUNTIME_ERRORS) return t(RUNTIME_ERRORS[code as keyof typeof RUNTIME_ERRORS]);
  if (/fetch|network|Failed to/i.test(code)) return t(RUNTIME_ERRORS.network);
  return t(RUNTIME_ERRORS.generic).replace('{msg}', code.slice(0, 200));
}

/**
 * Painel compartilhado para carregar um modelo real: escolha, compatibilidade, confirmação explícita,
 * progresso, cancelamento, descarga e arquivos salvos. O estado vive no ModelManagerService (único).
 */
@Component({
  selector: 'app-model-panel',
  imports: [DecimalPipe],
  templateUrl: './model-panel.component.html',
  styleUrl: './model-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelPanelComponent {
  readonly i18n = inject(I18nService);
  readonly manager = inject(ModelManagerService);
  readonly task = input.required<ModelTask>();
  /** Mostra a lista de arquivos salvos e os recursos do dispositivo */
  readonly detailed = input(false);
  /** Modelo pré-selecionado */
  readonly initial = input<string | null>(null);
  /** Tarefa do laboratório: pré-seleciona o melhor modelo verificado para ela e avisa quando o escolhido não serve */
  readonly purpose = input<ModelCapability | null>(null);

  readonly s = MODEL_PANEL;
  readonly statusText = MODEL_STATUS;
  readonly issues = COMPAT_ISSUES;
  readonly models = computed(() => modelsFor(this.task()));
  private readonly picked = signal<string | null>(null);
  readonly capabilities = CAPABILITIES;
  readonly capNames = CAPABILITY_NAMES;
  readonly capLevels = CAPABILITY_LEVELS;
  /**
   * Melhor modelo verificado para a tarefa (nunca um inadequado por padrão): primeiro pelo nível na tarefa,
   * depois pela conversa no idioma atual; em empate, o primeiro do catálogo (o menor download).
   */
  private readonly bestForPurpose = computed(() => {
    const p = this.purpose();
    if (!p) return undefined;
    const rank = { ok: 2, weak: 1, fail: 0, untested: 0 } as const;
    const chat = this.i18n.lang() === 'en' ? 'chat-en' : 'chat-pt';
    const usable = this.models().filter((m) => m.verified && rank[m.verified[p]] > 0);
    const score = (m: (typeof usable)[number]) => rank[m.verified![p]] * 10 + rank[m.verified![chat]];
    return usable.reduce<(typeof usable)[number] | undefined>((best, m) => (!best || score(m) > score(best) ? m : best), undefined)?.id;
  });
  readonly selected = computed(() => {
    const id = this.picked() ?? this.manager.activeOf(this.task())?.id ?? this.initial() ?? this.bestForPurpose() ?? this.models()[0]?.id;
    return this.models().find((m) => m.id === id) ?? this.models()[0];
  });
  readonly state = computed(() => this.manager.state(this.selected().id));
  /** Aviso quando o modelo escolhido não foi adequado à tarefa do laboratório nos testes */
  readonly purposeIssue = computed(() => {
    const p = this.purpose();
    const level = p ? this.selected().verified?.[p] : undefined;
    return p && level && level !== 'ok' ? this.t(this.s.purposeWarn).replace('{c}', this.t(CAPABILITY_NAMES[p])).replace('{v}', this.t(CAPABILITY_LEVELS[level])) : '';
  });
  readonly percent = computed(() => {
    const s = this.state();
    return s.total ? Math.min(100, Math.round(((s.loaded ?? 0) / s.total) * 100)) : 0;
  });
  readonly busy = computed(() => ['checking', 'downloading', 'initializing', 'running'].includes(this.state().status));
  readonly loaded = computed(() => ['ready', 'running'].includes(this.state().status));

  t = (text: L) => this.i18n.t(text);
  error = (code?: string) => runtimeErrorText(code, this.t);
  mb = (bytes: number) => (bytes / 1e6).toFixed(bytes > 1e8 ? 0 : 1);
  confirmText = (mb: number) => this.t(this.s.confirmText).replace('{mb}', String(mb));

  pick(id: string): void {
    if (this.busy()) return;
    this.picked.set(id);
  }

  async check(): Promise<void> {
    await this.manager.prepare(this.selected().id);
  }

  async confirm(): Promise<void> {
    await this.manager.confirm(this.selected().id);
  }

  cancel(): void {
    this.manager.cancel(this.selected().id);
  }

  async unload(): Promise<void> {
    await this.manager.unload(this.selected().id);
  }

  async remove(target: string): Promise<void> {
    await this.manager.deleteFromCache(target);
  }

  nameOf(id: string): string {
    return localModel(id)?.name ?? id;
  }

  constructor() {
    if (typeof window !== 'undefined') void this.manager.refreshCache();
  }
}
