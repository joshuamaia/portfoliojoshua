import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy, inject } from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { MenuItem } from './menu.item';

@Component({
  selector: 'li[app-menu-item]',
  templateUrl: './menu-item.component.html',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'nav-item-x' },
})
export class MenuItemComponent {
  readonly i18n = inject(I18nService);
  @Input({ required: true }) menuItem!: MenuItem;
  @Output() navigate = new EventEmitter<void>();
}
