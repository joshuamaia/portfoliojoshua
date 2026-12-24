import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faHouse, faLock, faMicrochip, faStar, faStarSolid } from './fa';
import { I18nService } from '../../i18n/i18n.service';
import { ToolDoc, ToolId } from '../tool.model';
import { toolInfo } from '../tools.catalog';
import { TOOL_CATEGORY_NAMES, toolsText } from '../tools-strings';
import { TOOL_ICONS } from './tool-icons';
import { ToolNotifier } from './tool-notifier.service';
import { ToolPrefsService } from './tool-prefs.service';

/**
 * Moldura comum das ferramentas: trilha de navegação, voltar ao hub e ao currículo, cabeçalho com
 * categorias e garantias de privacidade, favorita, região de status (aria-live), conteúdo projetado
 * e a documentação de uso. Reaproveita os estilos .lab-* do Engineering Playground e acrescenta os .pt-*.
 */
@Component({
  selector: 'app-tool-page',
  imports: [RouterLink, FontAwesomeModule],
  templateUrl: './tool-page.component.html',
  styleUrls: ['../../engineering-playground/shared/lab-page.component.css', './tool-page.component.css', './tool-blocks.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolPageComponent implements OnInit, OnDestroy {
  readonly i18n = inject(I18nService);
  readonly prefs = inject(ToolPrefsService);
  readonly notifier = inject(ToolNotifier);
  readonly t = toolsText();
  readonly tool = input.required<ToolId>();
  readonly doc = input.required<ToolDoc>();
  readonly info = computed(() => toolInfo(this.tool()));
  readonly icon = computed(() => TOOL_ICONS[this.tool()]);
  readonly categoryNames = TOOL_CATEGORY_NAMES;
  readonly favorite = computed(() => this.prefs.favoriteSet().has(this.tool()));
  readonly icons = { back: faArrowLeft, home: faHouse, local: faMicrochip, lock: faLock, star: faStar, starOn: faStarSolid };

  ngOnInit(): void {
    this.notifier.clear();
    this.prefs.visit(this.tool());
  }

  ngOnDestroy(): void {
    this.notifier.clear();
  }
}
