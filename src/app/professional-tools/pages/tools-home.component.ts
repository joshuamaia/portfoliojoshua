import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faCloudArrowDown, faHandHoldingHeart, faLock, faMicrochip, faStar, faStarSolid } from '../shared/fa';
import { I18nService } from '../../i18n/i18n.service';
import { SharedModule } from '../../shared/shared.module';
import { ToolCategory, ToolId, ToolInfo } from '../tool.model';
import { TOOLS, TOOL_CATEGORIES } from '../tools.catalog';
import { TOOL_CATEGORY_NAMES, toolsText } from '../tools-strings';
import { TOOL_ICONS } from '../shared/tool-icons';
import { HubSort, ToolPrefsService } from '../shared/tool-prefs.service';
import { filterTools } from './tools-search';

/** Página principal do Professional Tools: garantias, pesquisa, filtros, favoritas, recentes e cards */
@Component({
  selector: 'app-tools-home',
  imports: [RouterLink, FontAwesomeModule, SharedModule],
  templateUrl: './tools-home.component.html',
  styleUrl: './tools-home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolsHomeComponent {
  readonly i18n = inject(I18nService);
  readonly prefs = inject(ToolPrefsService);
  readonly t = toolsText();
  readonly tools = TOOLS;
  readonly categories = TOOL_CATEGORIES.map((id) => ({ id, count: TOOLS.filter((x) => x.categories.includes(id)).length }));
  readonly categoryNames = TOOL_CATEGORY_NAMES;
  readonly toolIcons = TOOL_ICONS;
  readonly icons = { arrow: faArrowRight, local: faMicrochip, free: faHandHoldingHeart, lock: faLock, lazy: faCloudArrowDown, star: faStar, starOn: faStarSolid };

  readonly query = signal('');
  readonly category = signal<ToolCategory | null>(null);
  readonly prefsCleared = signal(false);

  private readonly byId = new Map(TOOLS.map((x) => [x.id, x] as const));

  readonly filtered = computed<ToolInfo[]>(() => {
    const list = filterTools(TOOLS, this.query(), this.category(), this.i18n.lang());
    if (this.prefs.sort() === 'recent') {
      const rank = new Map(this.prefs.recent().map((r, i) => [r.id, i] as const));
      return [...list].sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99) || this.compareName(a, b));
    }
    return [...list].sort((a, b) => this.compareName(a, b));
  });

  readonly favorites = computed(() => this.prefs.favorites().map((id) => this.byId.get(id)).filter((x): x is ToolInfo => !!x));
  readonly recent = computed(() => this.prefs.recent().map((r) => this.byId.get(r.id)).filter((x): x is ToolInfo => !!x).slice(0, 4));
  readonly filtering = computed(() => this.query().trim() !== '' || this.category() !== null);

  private compareName(a: ToolInfo, b: ToolInfo): number {
    return this.i18n.t(a.name).localeCompare(this.i18n.t(b.name), this.i18n.lang());
  }

  setCategory(c: ToolCategory | null): void {
    this.category.set(this.category() === c ? null : c);
  }

  setSort(e: Event): void {
    this.prefs.setSort((e.target as HTMLSelectElement).value as HubSort);
  }

  clearFilters(): void {
    this.query.set('');
    this.category.set(null);
  }

  isFav(id: ToolId): boolean {
    return this.prefs.favoriteSet().has(id);
  }

  clearPrefs(): void {
    this.prefs.clear();
    this.prefsCleared.set(true);
  }
}
