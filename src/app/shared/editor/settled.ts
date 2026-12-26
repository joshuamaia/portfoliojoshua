import { Signal, effect, signal, untracked } from '@angular/core';

/** Abaixo deste tamanho o processamento acompanha cada tecla (resposta imediata) */
export const SETTLE_INSTANT_CHARS = 20_000;
export const SETTLE_DELAY_MS = 300;

/**
 * Separa o estado do editor do estado do processamento: o texto digitado aparece na hora (é o próprio
 * campo), e o valor usado pela análise acompanha o texto imediatamente em conteúdos comuns e, em textos
 * grandes, só depois de uma pausa na digitação. Assim um parse síncrono de centenas de KB não roda a
 * cada caractere. Deve ser criado em contexto de injeção (usa effect).
 */
export function settledText(source: () => string, instantChars = SETTLE_INSTANT_CHARS, delayMs = SETTLE_DELAY_MS): Signal<string> {
  const out = signal(untracked(source));
  effect((onCleanup) => {
    const v = source();
    if (v.length <= instantChars) {
      out.set(v);
      return;
    }
    const id = setTimeout(() => out.set(v), delayMs);
    onCleanup(() => clearTimeout(id));
  });
  return out.asReadonly();
}
