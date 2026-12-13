import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faPlay } from '@fortawesome/free-solid-svg-icons';
import { I18nService } from '../../i18n/i18n.service';
import { SharedModule } from '../../shared/shared.module';
import { GameStorageService } from '../core/game-storage.service';
import { summarizeRecord } from '../core/record-summary';
import { RecordsService } from '../core/records.service';
import { GAMES } from '../games.catalog';
import { playgroundText } from '../shared/playground-text';
import { GameIconComponent } from './game-icon.component';

/** Página principal do Dev Playground: um card por jogo */
@Component({
  selector: 'app-playground-home',
  imports: [RouterLink, FontAwesomeModule, SharedModule, GameIconComponent],
  templateUrl: './playground-home.component.html',
  styleUrl: './playground-home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaygroundHomeComponent {
  readonly i18n = inject(I18nService);
  readonly pg = playgroundText();
  private readonly records = inject(RecordsService);
  private readonly storage = inject(GameStorageService);
  readonly faPlay = faPlay;

  readonly cards = computed(() => {
    this.storage.version();
    const text = this.pg();
    return GAMES.map((game) => ({
      game,
      record: summarizeRecord(
        game,
        text,
        (slot) => this.records.best(game.id, slot),
        () => this.records.stats(game.id),
      ),
    }));
  });
}
