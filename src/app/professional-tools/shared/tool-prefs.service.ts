import { Injectable, computed, signal } from '@angular/core';
import { LabStorageService, Validator, isArrayOf, isOneOf, isRecord } from '../../engineering-playground/shared/lab-storage.service';
import { ToolId } from '../tool.model';
import { TOOLS } from '../tools.catalog';

/** Prefixo versionado do Professional Tools (separado dos playgrounds) */
export const TOOLS_STORAGE_PREFIX = 'proTools:v1';

export type HubSort = 'alpha' | 'recent';

export interface RecentEntry {
  id: ToolId;
  at: number;
}

const MAX_RECENT = 8;

/**
 * Persistência do Professional Tools no localStorage deste navegador. Guarda SOMENTE preferências
 * não sensíveis: favoritas, ferramentas recentes e opções de interface. Conteúdo de editores,
 * arquivos, tokens, chaves, senhas e valores salariais nunca passam por aqui.
 */
@Injectable({ providedIn: 'root' })
export class ToolStorageService extends LabStorageService {
  protected override readonly prefix: string = TOOLS_STORAGE_PREFIX;
}

/** Favoritas, recentes e ordenação do hub, validadas contra os ids conhecidos */
@Injectable({ providedIn: 'root' })
export class ToolPrefsService {
  private readonly storage = new ToolStorageService();
  private readonly favs = signal<ToolId[]>([]);
  private readonly recents = signal<RecentEntry[]>([]);
  readonly sort = signal<HubSort>('alpha');
  readonly favorites = this.favs.asReadonly();
  readonly recent = this.recents.asReadonly();
  readonly favoriteSet = computed(() => new Set(this.favs()));

  constructor() {
    this.load(TOOLS.map((t) => t.id));
  }

  /** Carrega as preferências; ids que não existem mais no catálogo são descartados */
  load(ids: readonly ToolId[]): void {
    const isId = isOneOf(ids as ToolId[]);
    this.favs.set(this.storage.read('hub', 'favorites', isArrayOf(isId, ids.length), []).filter((v, i, a) => a.indexOf(v) === i));
    const isRecent: Validator<RecentEntry> = (v): v is RecentEntry => isRecord(v) && isId(v['id']) && typeof v['at'] === 'number';
    this.recents.set(this.storage.read('hub', 'recent', isArrayOf(isRecent, MAX_RECENT * 2), []).slice(0, MAX_RECENT));
    this.sort.set(this.storage.read('hub', 'sort', isOneOf<HubSort>(['alpha', 'recent']), 'alpha'));
  }

  isFavorite(id: ToolId): boolean {
    return this.favoriteSet().has(id);
  }

  toggleFavorite(id: ToolId): void {
    const next = this.isFavorite(id) ? this.favs().filter((f) => f !== id) : [...this.favs(), id];
    this.favs.set(next);
    this.storage.write('hub', 'favorites', next);
  }

  /** Registra a abertura de uma ferramenta (só o id e o horário) */
  visit(id: ToolId, now = Date.now()): void {
    const next = [{ id, at: now }, ...this.recents().filter((r) => r.id !== id)].slice(0, MAX_RECENT);
    this.recents.set(next);
    this.storage.write('hub', 'recent', next);
  }

  setSort(sort: HubSort): void {
    this.sort.set(sort);
    this.storage.write('hub', 'sort', sort);
  }

  hasData(): boolean {
    return this.storage.keys().length > 0;
  }

  clear(): void {
    this.storage.clear();
    this.favs.set([]);
    this.recents.set([]);
    this.sort.set('alpha');
  }

  /** Lê uma opção de interface de uma ferramenta (nunca conteúdo) */
  readOption<T>(tool: ToolId, name: string, isValid: Validator<T>, fallback: T): T {
    return this.storage.read(tool, name, isValid, fallback);
  }

  writeOption(tool: ToolId, name: string, value: unknown): void {
    this.storage.write(tool, name, value);
  }

  removeOption(tool: ToolId, name: string): void {
    this.storage.remove(tool, name);
  }
}
