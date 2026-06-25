import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';

export type FilterKey = 'filters' | 'quickFilters'

export type Field = {
  name: FilterKey
  label: string
}

export type Filters = {
  filters: Field
  quickFilters: Field
}

type FiltersState = {
  isLoading: boolean
  apiEndpoint: string
  filters: Filters
  usedFilters: Filters
  defaultFilterValues: Filters
}

type FiltersResponse = {
  data: {
    data: {
      defaultFilterValues: Filters
    }
  };
}

type Status = 'loading' | 'success' | 'error';

const emptyFilters = {
  filters: {} as Field,
  quickFilters: {} as Field,
} as Filters;

@Injectable({ providedIn: 'root' })
export class FiltersStore {
  constructor(private router: Router) {}

  private http = inject(HttpClient);

  private state = signal<FiltersState>({
    isLoading: false,
    apiEndpoint: '',
    filters: emptyFilters,
    usedFilters: emptyFilters,
    defaultFilterValues: emptyFilters
  });

  // getters
  readonly filters = computed<[] | {}>(() => this.state().filters.filters);
  readonly quickFilters = computed<[] | {}>(() => this.state().filters.quickFilters);
  readonly usedFilters = computed<[] | {}>(() => this.state().usedFilters);
  // Proxy for FormElement which works with form store
  readonly model = computed(() => this.state().usedFilters);

  // actions

  setUsedFilters(filters: Filters) {
    this.state.update(s => ({ ...s, usedFilters: filters }));
  }

  setDefaultFilterValues(filters: Filters) {
    this.state.update(s => ({ ...s, defaultFilterValues: filters }));
  }

  setStatus(status: Status) {
    this.state.update(s => ({ ...s, status: status }));
  }

  setUsedFilter(payload: {
    name:  FilterKey
    value: Field
  }) {
    if (payload.value) {
      let value = payload.value;
      if (typeof value === 'object') {
        value = Object.assign({}, value)
        this.state().usedFilters[payload.name] = value;
      }
    } else {
      delete this.state().usedFilters[payload.name]
    }
  }

  async fetchFilters() {
    if (this.state().apiEndpoint) {
      this.setStatus('loading');
      const resp = await firstValueFrom(
        this.http.get<FiltersResponse>(this.state().apiEndpoint)
      );

      const data = resp.data;
      this.setUsedFilters(data.data?.defaultFilterValues ? Object.assign({}, data.data.defaultFilterValues) : emptyFilters);
      this.setDefaultFilterValues(data.data.defaultFilterValues ? Object.assign({}, data.data.defaultFilterValues) : emptyFilters);

      this.setStatus('success');
    } else {
      console.error('Filter store: API endpoint not assigned');
    }
  }

  setFilterQueryParams() {
    const usedFiltersJsonStr = JSON.stringify(this.state().usedFilters);
    let routerQuery = Object.assign({}, this.router.routerState.snapshot.root.queryParams);
    let newRouterQuery = {};
    if (Object.entries(this.state().usedFilters).length) {
      newRouterQuery = {
        ...routerQuery,
        filters: usedFiltersJsonStr
      };
    } else {
      delete routerQuery['filters'];
      newRouterQuery = routerQuery;
    }

    this.router.navigate([], {
      queryParams: newRouterQuery,
      queryParamsHandling: 'merge'
    })
  }

  clearAll() {
    this.state().usedFilters = emptyFilters;
  }

  clearUsedFilters() {
    this.state().usedFilters = emptyFilters;
    if (this.state().defaultFilterValues) {
      for (const [key, value] of Object.entries(this.state().defaultFilterValues)) {
        if (key === 'filters' || key === 'quickFilters') {
          this.setUsedFilter({ name: key, value: value })
        }
      }
    }
  }
}
