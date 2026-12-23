import { Injectable, signal } from '@angular/core';

/** Prefixo versionado, separado do Dev Playground */
export const LAB_STORAGE_PREFIX = 'engPlayground:v1';

export type Validator<T> = (value: unknown) => value is T;

/**
 * Persistência dos laboratórios (localStorage deste navegador). Nada é enviado a servidores
 * e nenhum dado pessoal do visitante é guardado: só preferências, históricos, recordes e
 * estatísticas. Armazenamento indisponível, cota excedida e dados corrompidos devolvem o
 * valor padrão: o laboratório continua funcionando, só sem salvar.
 */
@Injectable({ providedIn: 'root' })
export class LabStorageService {
  /** Muda a cada gravação ou remoção (telas derivadas se atualizam) */
  readonly version = signal(0);
  /** Prefixo das chaves; o AI Playground usa outro (AiStorageService) */
  protected readonly prefix: string = LAB_STORAGE_PREFIX;

  available(): boolean {
    try {
      const probe = `${this.prefix}:probe`;
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  key(lab: string, name: string): string {
    return `${this.prefix}:${lab}:${name}`;
  }

  read<T>(lab: string, name: string, isValid: Validator<T>, fallback: T): T {
    try {
      const raw = localStorage.getItem(this.key(lab, name));
      if (raw === null) return fallback;
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  /** Devolve false quando não foi possível gravar (modo privado, cota excedida…) */
  write(lab: string, name: string, value: unknown): boolean {
    try {
      localStorage.setItem(this.key(lab, name), JSON.stringify(value));
      this.version.update((v) => v + 1);
      return true;
    } catch {
      return false;
    }
  }

  remove(lab: string, name: string): void {
    try {
      localStorage.removeItem(this.key(lab, name));
      this.version.update((v) => v + 1);
    } catch {}
  }

  /** Chaves gravadas por um laboratório (ou por todos, sem argumento) */
  keys(lab?: string): string[] {
    const prefix = lab ? `${this.prefix}:${lab}:` : `${this.prefix}:`;
    try {
      const out: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith(prefix)) out.push(k);
      }
      return out;
    } catch {
      return [];
    }
  }

  /** Apaga os dados de um laboratório (ou de todos) */
  clear(lab?: string): void {
    try {
      for (const k of this.keys(lab)) localStorage.removeItem(k);
    } catch {}
    this.version.update((v) => v + 1);
  }
}

export const isString: Validator<string> = (v): v is string => typeof v === 'string';
export const isNumber: Validator<number> = (v): v is number => typeof v === 'number' && Number.isFinite(v);
export const isBoolean: Validator<boolean> = (v): v is boolean => typeof v === 'boolean';

export function isOneOf<T extends string>(options: readonly T[]): Validator<T> {
  return (v): v is T => typeof v === 'string' && (options as readonly string[]).includes(v);
}

export function isArrayOf<T>(item: Validator<T>, max = 1000): Validator<T[]> {
  return (v): v is T[] => Array.isArray(v) && v.length <= max && v.every(item);
}

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
