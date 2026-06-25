import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Navbar } from '@/components/layout/navbar/navbar';
import { SideNav } from '@/components/layout/sidenav/sidenav';
import { Footer } from '@/components/layout/footer/footer';
import { Overlay } from '@/components/ui/overlay/overlay';

import { AuthStore } from '@/store/auth/auth.store';
import { UserStore } from '@/store/user.store';

import { setCollapsed, init, update, setAutoUpdate, destroy } from '@/utils/helpers';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  imports: [Navbar, SideNav, Footer, Overlay, RouterOutlet],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout implements OnDestroy, OnInit {
  loading = signal(true);

  private auth = inject(AuthStore);
  private user = inject(UserStore);

  constructor () {
    if (this.auth.isLoggedIn()) {
      this.user.login().then(() => this.loading.set(false));
    } else {
      this.loading.set(false);
    }
  }

  closeSidenav() {
    setCollapsed(true)
  }

  ngOnInit() {
    init();
    update();
    setAutoUpdate(true);
  }

  ngOnDestroy () {
    destroy()
  }
}
