import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthStore } from '@/store/auth/auth.store';
import { environment } from '@/environments/environment';

interface UserProfile {
  id: number
  email: string
  name: string
  permissions: []
  full_name: string
  avatar_url: {
    small: string
  }
}

interface UserState {
  status: '' | 'loading' | 'success' | 'error'
  profile: UserProfile | null
  users: Record<string, any>
}

@Injectable({ providedIn: 'root' })
export class UserStore {
  private state = signal<UserState>({
    status: '',
    profile: localStorage.getItem('profile')
      ? JSON.parse(localStorage.getItem('profile')!)
      : null,
    users: {}
  });

  // getters
  readonly profile = computed<UserProfile | null>(() => this.state().profile);
  readonly users   = computed(() => this.state().users);
  readonly status  = computed(() => this.state().status);
  readonly loading = computed(() => this.state().status === 'loading');

  private apiUrl = environment.apiUrl;

  // actions
  private http = inject(HttpClient);
  private auth = inject(AuthStore);

  async login() {
    this.state.update(s => ({ ...s, status: 'loading' }));

    try {
      const user = await firstValueFrom(
        this.http.get<UserProfile>(`${this.apiUrl}/auth/user`)
      );
      localStorage.setItem('profile', JSON.stringify(user));
      this.state.update(s => ({ ...s, status: 'success', profile: user }));
    } catch {
      this.auth.logout();
      this.state.update(s => ({ ...s, status: 'error' }));
    }
  }

  logout() {
    this.state.update(s => ({ ...s, profile: null, status: '' }));
  }

  setUsers(users: Record<string, any>) {
    this.state.update(s => ({ ...s, users }));
  }
}
