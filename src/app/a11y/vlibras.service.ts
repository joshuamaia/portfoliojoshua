import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type VLibrasState = 'idle' | 'loading' | 'ready' | 'error';

/** Distribuição oficial do VLibras (Governo Federal). */
export const VLIBRAS_ORIGIN = 'https://vlibras.gov.br';
const SCRIPT_URL = `${VLIBRAS_ORIGIN}/app/vlibras-plugin.js`;
const APP_URL = `${VLIBRAS_ORIGIN}/app`;

/**
 * Integração com o VLibras carregada somente sob demanda (ativação voluntária
 * no painel de acessibilidade), para não afetar o carregamento inicial nem
 * contatar o servidor do governo sem consentimento.
 */
@Injectable({ providedIn: 'root' })
export class VLibrasService {
  private readonly document = inject(DOCUMENT);
  readonly state = signal<VLibrasState>('idle');

  load(): Promise<void> {
    if (this.state() === 'ready' || this.state() === 'loading') return Promise.resolve();
    const doc = this.document;
    const win = doc.defaultView as (Window & { VLibras?: { Widget: new (url: string) => unknown } }) | null;
    if (!win) return Promise.resolve();

    this.state.set('loading');
    this.ensureMarkup();

    return new Promise<void>((resolve) => {
      const script = doc.createElement('script');
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = () => {
        try {
          new win.VLibras!.Widget(APP_URL);
          // O widget se inicializa no evento "load"; numa SPA ele já ocorreu
          if (doc.readyState === 'complete') win.dispatchEvent(new Event('load'));
          this.state.set('ready');
        } catch {
          this.state.set('error');
        }
        resolve();
      };
      script.onerror = () => {
        this.state.set('error');
        script.remove();
        resolve();
      };
      doc.body.appendChild(script);
    });
  }

  private ensureMarkup(): void {
    const doc = this.document;
    if (doc.querySelector('[vw]')) return;
    const root = doc.createElement('div');
    root.setAttribute('vw', '');
    root.className = 'enabled';
    const button = doc.createElement('div');
    button.setAttribute('vw-access-button', '');
    button.className = 'active';
    const wrapper = doc.createElement('div');
    wrapper.setAttribute('vw-plugin-wrapper', '');
    const top = doc.createElement('div');
    top.className = 'vw-plugin-top-wrapper';
    wrapper.appendChild(top);
    root.append(button, wrapper);
    doc.body.appendChild(root);
  }
}
