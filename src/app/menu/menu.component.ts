import { Component, inject, signal, ChangeDetectionStrategy, HostListener } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { MenuItem } from './menu-item/menu.item';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MenuComponent {
  private readonly themeService = inject(ThemeService);
  readonly i18n = inject(I18nService);

  readonly isDark = this.themeService.isDark;
  readonly menuAberto = signal(false);

  readonly itensMenu: MenuItem[] = [
    { key: 'home', icon: ['fas', 'house'], routerLink: '/' },
    { key: 'experience', icon: ['fas', 'briefcase'], routerLink: '/trabalhos' },
    { key: 'projects', icon: ['fas', 'code-branch'], routerLink: '/projetos' },
    { key: 'education', icon: ['fas', 'graduation-cap'], routerLink: '/escolaridades', exact: false },
    { key: 'certificates', icon: ['fas', 'certificate'], routerLink: '/certificados' },
    { key: 'explore', icon: ['fas', 'compass'], routerLink: '/explore', exact: false },
    { key: 'playground', icon: ['fas', 'gamepad'], routerLink: '/playground', exact: false },
    { key: 'engineering', icon: ['fas', 'flask'], routerLink: '/engineering-playground', exact: false },
    { key: 'ai', icon: ['fas', 'brain'], routerLink: '/ai-playground', exact: false },
    { key: 'tools', icon: ['fas', 'toolbox'], routerLink: '/professional-tools', exact: false },
  ];

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  fecharMenu(): void {
    this.menuAberto.set(false);
  }

  /** Escape fecha o menu móvel */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.fecharMenu();
  }
}
