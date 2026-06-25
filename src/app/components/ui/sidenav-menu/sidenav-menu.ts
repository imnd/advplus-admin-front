import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sidenav-menu',
  imports: [],
  templateUrl: './sidenav-menu.html',
  styles: [`
    :host {
      display: contents;
    }
  `]
})
export class SidenavMenu {
  @Input() disabled?: boolean = false;
  @Input() active?: boolean = false;
  @Input() open?: boolean = false;
  @Input() icon?: string  = '';
  @Input() linkClass?: string = '';
  @Input() badge?: number | null = null;
  @Input() badgeClass?: string = '';
}
