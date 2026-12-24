import { Injectable, inject, signal } from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { TOOLS_STRINGS } from '../tools-strings';
import { copyText, downloadBlob, downloadText } from './file-io';

export interface ToolMessage {
  kind: 'info' | 'error';
  text: string;
  /** Muda a cada mensagem: a região viva anuncia mesmo textos repetidos */
  seq: number;
}

/**
 * Mensagens de status das ferramentas (região aria-live da página da ferramenta) e as ações comuns de
 * copiar e baixar. As mensagens nunca incluem o conteúdo processado, só o resultado da ação.
 */
@Injectable({ providedIn: 'root' })
export class ToolNotifier {
  private readonly i18n = inject(I18nService);
  private seq = 0;
  readonly message = signal<ToolMessage | null>(null);

  info(text: string): void {
    this.message.set({ kind: 'info', text, seq: ++this.seq });
  }

  error(text: string): void {
    this.message.set({ kind: 'error', text, seq: ++this.seq });
  }

  clear(): void {
    this.message.set(null);
  }

  private get t() {
    return TOOLS_STRINGS[this.i18n.lang()];
  }

  async copy(text: string): Promise<boolean> {
    const ok = await copyText(text);
    if (ok) this.info(this.t.copied);
    else this.error(this.t.copyFailed);
    return ok;
  }

  download(text: string, filename: string, mime = 'text/plain'): void {
    downloadText(text, filename, mime);
    this.info(this.t.downloaded(filename));
  }

  downloadBlob(blob: Blob, filename: string): void {
    downloadBlob(blob, filename);
    this.info(this.t.downloaded(filename));
  }
}
