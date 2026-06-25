import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '@/environments/environment';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private http = inject(HttpClient);
  private router = inject(Router);

  private state = signal<AuthState>({
    user: null,
    token: localStorage.getItem('token'),
    loading: false,
    error: null,
  });

  // selectors
  readonly user    = computed(() => this.state().user);
  readonly loading = computed(() => this.state().loading);
  readonly error   = computed(() => this.state().error);
  readonly token   = computed(() => this.state().token);
  readonly isLoggedIn = computed(() => !!this.state().token);

  private apiUrl = environment.apiUrl;

  // actions
  async login({ email, password }: { email: string, password: string }) {
    this.state.update(s => ({ ...s, loading: true, error: null }));

    try {
      const data = await firstValueFrom(
        this.http.post<{ access_token: string; refresh_token: string }>(`${this.apiUrl}/auth/login`, { email, password })
      );

      const token = data.access_token;
      localStorage.setItem('token', token);
      localStorage.setItem('refresh_token', data.refresh_token);
      this.state.update(s => ({ ...s, token, loading: false }));
      this.router.navigate(['/dashboard']);

    } catch (err: any) {
      const error = err.error?.message ?? 'Ошибка входа';
      this.state.update(s => ({ ...s, error, loading: false }));
    }
  }

  logout() {
    localStorage.removeItem('token');
    this.state.set({ user: null, token: null, loading: false, error: null });
    this.router.navigate(['/login']);
  }
}
