import { Injectable, inject } from '@angular/core';
import { GameStorageService, Validator, isOneOf } from './game-storage.service';

/** 'max' = maior é melhor (pontuação); 'min' = menor é melhor (tempo, movimentos) */
export type RecordMode = 'max' | 'min';

export interface GameRecord {
  value: number;
  /** Data (AAAA-MM-DD) em que o recorde foi feito */
  date: string;
}

export interface GameStats {
  played: number;
  won: number;
}

const isRecord: Validator<GameRecord> = (v): v is GameRecord =>
  typeof v === 'object' &&
  v !== null &&
  typeof (v as GameRecord).value === 'number' &&
  Number.isFinite((v as GameRecord).value) &&
  typeof (v as GameRecord).date === 'string';

const isStats: Validator<GameStats> = (v): v is GameStats =>
  typeof v === 'object' &&
  v !== null &&
  Number.isInteger((v as GameStats).played) &&
  Number.isInteger((v as GameStats).won) &&
  (v as GameStats).played >= 0 &&
  (v as GameStats).won >= 0;

export function isBetter(mode: RecordMode, candidate: number, current: number | undefined): boolean {
  if (current === undefined) return true;
  return mode === 'max' ? candidate > current : candidate < current;
}

/** Recordes, estatísticas e preferências dos jogos, por jogo e por modalidade (ex.: dificuldade) */
@Injectable({ providedIn: 'root' })
export class RecordsService {
  private readonly storage = inject(GameStorageService);

  best(game: string, slot: string): GameRecord | null {
    return this.storage.read<GameRecord | null>(game, `best:${slot}`, isRecord, null);
  }

  /** Grava o resultado se for melhor que o recorde atual. Devolve true para novo recorde. */
  submit(game: string, slot: string, value: number, mode: RecordMode, today = new Date()): boolean {
    if (!Number.isFinite(value)) return false;
    if (!isBetter(mode, value, this.best(game, slot)?.value)) return false;
    return this.storage.write(game, `best:${slot}`, { value, date: today.toISOString().slice(0, 10) });
  }

  stats(game: string, slot = 'all'): GameStats {
    return this.storage.read(game, `stats:${slot}`, isStats, { played: 0, won: 0 });
  }

  recordGame(game: string, won: boolean, slot = 'all'): GameStats {
    const current = this.stats(game, slot);
    const next = { played: current.played + 1, won: current.won + (won ? 1 : 0) };
    this.storage.write(game, `stats:${slot}`, next);
    return next;
  }

  /** Leitura/gravação genérica (placar, estatísticas específicas de um jogo) */
  load<T>(game: string, name: string, isValid: Validator<T>, fallback: T): T {
    return this.storage.read(game, name, isValid, fallback);
  }

  save(game: string, name: string, value: unknown): boolean {
    return this.storage.write(game, name, value);
  }

  /** Apaga um valor salvo (a interface pede confirmação antes) */
  remove(game: string, name: string): void {
    this.storage.remove(game, name);
  }

  /** Apaga o recorde de uma modalidade */
  removeBest(game: string, slot: string): void {
    this.storage.remove(game, `best:${slot}`);
  }

  preference<T extends string>(game: string, name: string, options: readonly T[], fallback: T): T {
    return this.storage.read(game, `pref:${name}`, isOneOf(options), fallback);
  }

  savePreference(game: string, name: string, value: string): void {
    this.storage.write(game, `pref:${name}`, value);
  }
}
