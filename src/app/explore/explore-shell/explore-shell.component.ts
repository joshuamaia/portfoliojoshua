import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { I18nService } from '../../i18n/i18n.service';
import { SharedModule } from '../../shared/shared.module';
import { exploreSections } from '../explore-sections';

@Component({
  selector: 'app-explore-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, SharedModule],
  templateUrl: './explore-shell.component.html',
  styleUrl: './explore-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExploreShellComponent {
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  readonly sections = exploreSections;

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** A seção atual tem conteúdo apenas em inglês? (aviso exibido em pt-BR) */
  readonly englishOnly = computed(() => {
    const path = this.url().split(/[?#]/)[0].split('/')[2];
    return !!this.sections.find((s) => s.path === path)?.englishOnly;
  });
}
