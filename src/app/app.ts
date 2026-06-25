import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthStore } from '@/store/auth/auth.store';
import { UserStore } from '@/store/user.store';

@Component({
  selector: 'app-root',
  imports: [ RouterOutlet ],
  templateUrl: './app.html',
})

export class App {
  private auth = inject(AuthStore);
  private user = inject(UserStore);

  protected readonly title = signal('front-ng');

  constructor() {
    if (this.auth.token()) {
      this.user.login();
    }
  }
}
