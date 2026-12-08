import { Component, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import { IconName, IconPrefix } from '@fortawesome/fontawesome-svg-core';
import { certificateCount } from '../../data/certificates';
import { degrees } from '../../data/education';
import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { Evidence, SkillItem, evidenceFor, modernVersions, skillGroups } from '../../data/skills';
import { I18nService } from '../../i18n/i18n.service';

/** Ícone de cada origem de evidência (o texto equivalente fica no rótulo acessível) */
export const EVIDENCE_ICON: Record<Evidence, [IconPrefix, IconName]> = {
  professional: ['fas', 'briefcase'],
  projects: ['fas', 'code-branch'],
  certification: ['fas', 'certificate'],
  complementary: ['fas', 'book-open'],
};

@Component({
  selector: 'app-homepage',
  templateUrl: './homepage.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HomepageComponent {
  readonly i18n = inject(I18nService);
  readonly profile = profile;
  readonly modernVersions = modernVersions;
  readonly evidenceKinds: Evidence[] = ['professional', 'projects', 'certification', 'complementary'];
  readonly evidenceIcon = EVIDENCE_ICON;

  /** Competências com a origem principal já calculada */
  readonly groups = skillGroups.map((group) => ({
    ...group,
    items: group.items.map((item: SkillItem) => ({ item, evidence: evidenceFor(item) })),
  }));

  readonly featuredProjects = projects.filter((project) => project.featured).slice(0, 3);

  readonly stats = computed(() => {
    const ui = this.i18n.ui().home.stats;
    return [
      { value: `${profile.yearsOfExperience}+`, label: ui.years, link: '/trabalhos' },
      { value: projects.length, label: ui.projects, link: '/projetos' },
      { value: degrees.length, label: ui.degrees, link: '/escolaridades' },
      { value: certificateCount, label: ui.certificates, link: '/certificados' },
    ];
  });

  evidenceLabel(evidence: Evidence[]): string {
    const labels = this.i18n.ui().evidence;
    return evidence.map((e) => labels[e]).join(', ');
  }
}
