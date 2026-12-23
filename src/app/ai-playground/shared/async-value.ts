import { Signal, effect, signal, untracked } from '@angular/core';

export interface AsyncValue<T> {
  /** Último valor carregado (mantido enquanto um novo carrega, para não piscar) */
  value: Signal<T | undefined>;
  error: Signal<unknown>;
  loading: Signal<boolean>;
  hasValue: () => boolean;
}

/**
 * Valor assíncrono derivado de sinais: recarrega quando `params` muda e ignora respostas atrasadas.
 * Substitui a API resource() do Angular, que puxaria cerca de 6 KB para o chunk inicial compartilhado.
 */
export function asyncValue<P, T>(options: { params: () => P | undefined; loader: (params: P) => Promise<T> }): AsyncValue<T> {
  const value = signal<T | undefined>(undefined);
  const error = signal<unknown>(undefined);
  const loading = signal(false);
  let request = 0;
  effect(() => {
    const params = options.params();
    const id = ++request;
    untracked(() => {
      if (params === undefined) {
        value.set(undefined);
        loading.set(false);
        return;
      }
      loading.set(true);
      options.loader(params).then(
        (v) => {
          if (id !== request) return;
          value.set(v);
          error.set(undefined);
          loading.set(false);
        },
        (e: unknown) => {
          if (id !== request) return;
          error.set(e ?? 'error');
          loading.set(false);
        },
      );
    });
  });
  return { value, error, loading, hasValue: () => value() !== undefined };
}
