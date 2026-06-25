import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@/environments/environment';

export type MenuSubItem = {
  title: string;
  link: string;
  permission?: string;
  group?: string;
  icon?: string;
  exact?: boolean;
  counter: number;
  filters?: [];
}

export type MenuItem = MenuSubItem & {
  hasAccess?: boolean;
  submenu?: MenuSubItem[];
}

type Status = '' | 'loading' | 'success' | 'error';

interface MenuState {
  status: Status;
  menuItems: MenuItem[];
}

interface MenuResponse {
  data: Record<string, MenuItem>;
}

@Injectable({ providedIn: 'root' })
export class MenuStore {
  private http = inject(HttpClient);

  private state = signal<MenuState>({
    menuItems: [],
    status: '',
  });

  // getters
  readonly menuItems = computed(() => this.state().menuItems);
  readonly loading = computed(() => this.state().status === 'loading');

  private apiUrl = environment.apiUrl;

  private normalizeSubmenu(submenu: any): any[] {
    if (!submenu) {
      return [];
    }
    if (Array.isArray(submenu)) {
      return submenu;
    }
    return Object.values(submenu);
  }

  private normalizeMenu(data: any): any[] {
    if (!data) return [];
    return Object.values(data).map((item: any) => ({
      ...item,
      submenu: item.submenu !== undefined ? this.normalizeSubmenu(item.submenu) : undefined
    }));
  }

  // actions
  async load() {
    this.setStatus('loading');

    try {
      const resp = await firstValueFrom(
        this.http.get<MenuResponse>(`${this.apiUrl}/menu`)
      );
      const menuItems: MenuItem[] = this.normalizeMenu(resp.data);
      this.setMenuItems(menuItems);
      this.state.update(s => ({
        ...s,
        status: 'success',
      }));
      this.setStatus('success');
    } catch {
      this.state.update(s => ({ ...s, status: 'error' }));
    }
  }

  setMenuItems(menuItems: MenuItem[]) {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    this.state.update(s => ({ ...s, menuItems }));
  }

  setStatus(status: Status) {
    this.state.update(s => ({ ...s, status: status } ));
  }
}
