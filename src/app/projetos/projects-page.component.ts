import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { projects } from '../data/projects';
import { normalizeTech } from '../data/skills';
import { I18nService } from '../i18n/i18n.service';
import { SharedModule } from '../shared/shared.module';
import { ProjectCardComponent } from './project-card.component';

/** Tecnologias oferecidas no filtro: as presentes em pelo menos dois projetos */
export function filterOptions(): string[] {
  const counts = new Map<string, { label: string; count: number }>();
  for (const project of projects) {
    const unique = new Map(project.technologies.map((t) => [normalizeTech(t), t.replace(/\s+\d+(\.\d+)*$/, '')]));
    for (const [key, label] of unique) {
      const entry = counts.get(key) ?? { label, count: 0 };
      entry.count++;
      counts.set(key, entry);
    }
  }
  return [...counts.values()]
    .filter((entry) => entry.count >= 2)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map((entry) => entry.label);
}

@Component({
  selector: 'app-projects-page',
  imports: [FontAwesomeModule, SharedModule, ProjectCardComponent],
  templateUrl: './projects-page.component.html',
  styleUrl: './projects-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsPageComponent {
  readonly i18n = inject(I18nService);
  readonly options = filterOptions();
  readonly filter = signal<string | null>(null);
  readonly total = projects.length;

  readonly visible = computed(() => {
    const tech = this.filter();
    if (!tech) return projects;
    const key = normalizeTech(tech);
    return projects.filter((project) => project.technologies.some((t) => normalizeTech(t) === key));
  });

  toggle(tech: string): void {
    this.filter.update((current) => (current === tech ? null : tech));
  }
}
