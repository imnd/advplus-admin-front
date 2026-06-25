import { Component, inject, Input, signal } from '@angular/core';
import { layoutNavbarBg } from '@/utils/constants';
import { toggleCollapsed } from '@/utils/helpers';
import { Router } from '@angular/router';
import { environment } from '@/environments/environment';
import { AuthStore } from '@/store/auth/auth.store';
import { UserStore } from '@/store/user.store';
import { Avatar } from '@/components/layout/avatar/avatar';

@Component({
  selector: 'app-navbar',
  imports: [ Avatar ],
  templateUrl: './navbar.html',
})
export class Navbar {
  @Input() sidenavToggle: boolean = true;

  isNavbarCollapsed = signal(false);
  isDropdownOpen = signal(false);

  private auth = inject(AuthStore);
  router = inject(Router);
  logout () {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  // getters
  get title () {
    return environment.appTitle
  }
  private user = inject(UserStore);
  get fullName () {
    return this.user.profile()?.full_name ?? ''
  }
  get avatarPath () {
    return this.user.profile()?.avatar_url?.small ?? ''
  }

  protected readonly toggleCollapsed = toggleCollapsed;
  protected readonly layoutNavbarBg = layoutNavbarBg;
}
