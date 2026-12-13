import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { I18nService } from '../../i18n/i18n.service';
import { GameStorageService } from '../core/game-storage.service';
import { GameContent, GameId } from '../game.model';
import { gameInfo } from '../games.catalog';
import { BehindCodeComponent } from './behind-code.component';
import { GameInstructionsComponent } from './game-instructions.component';
import { playgroundText } from './playground-text';

/**
 * Estrutura comum de todas as páginas de jogo: voltar ao playground, cabeçalho,
 * área do jogo (conteúdo projetado), "Como jogar" e "Por trás do código".
 * Também carrega os estilos compartilhados dos jogos (classes .pg-*), por isso
 * usa ViewEncapsulation.None: esses estilos só são baixados junto com um jogo.
 */
@Component({
  selector: 'app-game-page',
  imports: [RouterLink, FontAwesomeModule, GameInstructionsComponent, BehindCodeComponent],
  templateUrl: './game-page.component.html',
  styleUrl: './game-page.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GamePageComponent {
  readonly i18n = inject(I18nService);
  readonly pg = playgroundText();
  readonly storageAvailable = inject(GameStorageService).available();

  readonly game = input.required<GameId>();
  readonly content = input.required<GameContent>();
  readonly snippets = input.required<Record<string, { file: string; code: string }>>();

  readonly info = computed(() => gameInfo(this.game()));
  readonly faArrowLeft = faArrowLeft;
}
