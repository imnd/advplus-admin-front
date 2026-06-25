import { Component, Input, OnInit, inject } from '@angular/core';
import { UiSideNav } from '@/components/ui/side-nav/side-nav';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { toggleCollapsed } from '@/utils/helpers';
import { MenuStore } from '@/store/menu.store';
import { layoutSidenavBg } from '@/utils/constants';
import { SidenavMenu } from '@/components/ui/sidenav-menu/sidenav-menu';
import { SidenavRouterLink } from '@/components/ui/sidenav-router-link/sidenav-router-link';

@Component({
  selector: 'app-side-nav',
  imports: [ UiSideNav, RouterLink, SidenavMenu, SidenavRouterLink ],
  templateUrl: './sidenav.html',
})
export class SideNav implements OnInit {
  @Input() orientation?: string = 'vertical';

  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private meta = this.activatedRoute.snapshot.data;

  isMenuActive (url: string) {
    if (this.router.url === '/') {
      return false
    }

    return url.indexOf(this.router.url) === 0
  }

  isMenuOpen (url: string, group?: string) {
    if (this.router.url === '/') {
      return false
    }

    if (url.indexOf(this.router.url) === 0 && this.orientation !== 'horizontal') {
      return true
    }

    return this.meta['group'] !== undefined && group !== undefined && this.meta['group'] === group && this.orientation !== 'horizontal';
  }

  toggleSidenav () {
    toggleCollapsed()
  }

  addDefaultFilters (link: string, filters?: []) {
    if (filters) {
      return link + '?filters=' + encodeURI(JSON.stringify(filters))
    }
    return link
  }

  get curClasses () {
    let bg = layoutSidenavBg

    if (this.orientation === 'horizontal' && (bg.indexOf(' sidenav-dark') !== -1 || bg.indexOf(' sidenav-light') !== -1)) {
      bg = bg
        .replace(' sidenav-dark', '')
        .replace(' sidenav-light', '')
        .replace('-darker', '')
        .replace('-dark', '')
    }

    return `bg-${bg} ` + (
      this.orientation !== 'horizontal'
        ? 'layout-sidenav'
        : 'layout-sidenav-horizontal container-p-x flex-grow-0'
    )
  }

  menuStore = inject(MenuStore);
  ngOnInit() {
     this.menuStore.load();
  }
}
