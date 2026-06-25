import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidenav-router-link',
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './sidenav-router-link.html',
})
export class SidenavRouterLink {
  @Input() to?: string | null = null;
  @Input() replace?: boolean = false;
  @Input() append?: boolean = false;
  @Input() exact: boolean = false;
  @Input() disabled?: boolean = false;
  @Input() active?: boolean = false;
  @Input() icon?: string  = '';
  @Input() linkClass?: string = '';
  @Input() badge?: number | null = null;
  @Input() badgeClass?: string = '';
}
