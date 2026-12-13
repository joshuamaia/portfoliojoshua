import { Injectable, signal } from '@angular/core';

/** Prefixo versionado: mudar o formato dos dados é só trocar a versão */
export const STORAGE_PREFIX = 'devPlayground:v1';

export type Validator<T> = (value: unknown) => value is T;

/**
 * Camada única de persistência dos jogos (localStorage deste navegador).
 * Nada é enviado a servidores. Trata armazenamento indisponível (modo privado,
 * cota excedida, bloqueio de cookies) e dados corrompidos: nesses casos devolve
 * o valor padrão e o jogo continua funcionando, só sem guardar recordes.
 */
@Injectable({ providedIn: 'root' })
export class GameStorageService {
  /** Muda a cada gravação: permite que telas derivadas (cards, recordes) se atualizem */
  readonly version = signal(0);

  /** Testa se é possível gravar (falha em modo privado restrito ou com cookies bloqueados) */
  available(): boolean {
    try {
      const probe = `${STORAGE_PREFIX}:probe`;
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  key(game: string, name: string): string {
    return `${STORAGE_PREFIX}:${game}:${name}`;
  }

  read<T>(game: string, name: string, isValid: Validator<T>, fallback: T): T {
    try {
      const raw = localStorage.getItem(this.key(game, name));
      if (raw === null) return fallback;
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  /** Devolve false quando não foi possível gravar */
  write(game: string, name: string, value: unknown): boolean {
    try {
      localStorage.setItem(this.key(game, name), JSON.stringify(value));
      this.version.update((v) => v + 1);
      return true;
    } catch {
      return false;
    }
  }

  remove(game: string, name: string): void {
    try {
      localStorage.removeItem(this.key(game, name));
      this.version.update((v) => v + 1);
    } catch {}
  }
}

export const isNumber: Validator<number> = (v): v is number => typeof v === 'number' && Number.isFinite(v);

export function isOneOf<T extends string>(options: readonly T[]): Validator<T> {
  return (v): v is T => typeof v === 'string' && (options as readonly string[]).includes(v);
}
