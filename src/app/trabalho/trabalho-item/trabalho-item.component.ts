import { Component, Input, OnInit, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { Experience, formatDuration, formatPeriod } from '../../data/experience';
import { L } from '../../i18n/i18n';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-trabalho-item',
  templateUrl: './trabalho-item.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TrabalhoItemComponent implements OnInit {
  readonly i18n = inject(I18nService);
  @Input({ required: true }) job!: Experience;
  @Input() expandido = false;

  /** Quantidade de atividades exibidas antes do "Mostrar todas" */
  readonly limite = 6;
  readonly aberto = signal(false);
  private readonly atividades = signal<L[]>([]);
  private readonly experience = signal<Experience | null>(null);

  readonly atividadesVisiveis = computed(() =>
    this.aberto() ? this.atividades() : this.atividades().slice(0, this.limite)
  );

  readonly periodo = computed(() => (this.experience() ? formatPeriod(this.experience()!, this.i18n.lang()) : ''));
  readonly duracao = computed(() => (this.experience() ? formatDuration(this.experience()!, this.i18n.lang()) : ''));

  ngOnInit(): void {
    this.experience.set(this.job);
    this.atividades.set(this.job.activities);
    this.aberto.set(this.expandido);
  }

  alternar(): void {
    this.aberto.update((valor) => !valor);
  }
}
