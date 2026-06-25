import {
  Component, OnInit, OnDestroy,
  ContentChildren, QueryList, computed,
  signal, effect, inject, Input
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject, fromEvent } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { SlotDirective } from '@/directives/slot.directive';
import { SlotAdapterComponent } from '@/components/slot-adapter/slot-adapter';
import { Tooltip } from '@/components/ui/tooltip/tooltip';
import { TableHeader } from '@/components/table-builder/types';
import { TableCell } from '@/components/table-builder/table-cell/table-cell';
import { Slot } from '@/components/table-builder/slot/slot';
import { TableFormModal } from '@/components/table-builder/table-form-modal/table-form-modal';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    Slot,
    SlotAdapterComponent,
    Tooltip,
    TableCell,
    TableFormModal
  ],
  templateUrl: './table.html'
})
export class TableComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private destroy$ = new Subject<void>();

  // Inputs
  @Input() apiEndpoint: string = '';
  @Input() filters: {} = {};

  forceFilters = signal<any>({});
  formPresets = signal<any>({});
  formForceValues = signal<any>({});
  modalEdit = signal<boolean>(false);
  noTitle = signal<boolean>(false);
  noHeaderButtons = signal<boolean>(false);
  noHeader = signal<boolean>(false);
  noMetaTitle = signal<boolean>(false);
  noCreationButton = signal<boolean>(false);
  noUrlParams = signal<boolean>(false);
  actionUrlPath = signal<string>('');
  noFirstAutoLoad = signal<boolean>(false);
  headerClass = signal<string>('');
  name = signal<string | undefined>(undefined);

  // State Signals
  title = signal<string>('');
  headers = signal<TableHeader[]>([]);
  items = signal<{
    data: [],
    total: number
  }>({ data: [], total: 0 });
  sortBy = signal<string>('');
  sortDesc = signal<boolean>(false);
  currentPage = signal<number>(1);
  perPage = signal<number>(15);
  loading = signal<boolean>(true);
  hasCreateAccess = signal<boolean>(false);
  hasExportAccess = signal<boolean>(false);
  singularLabel = signal<string>('');
  label = signal<string>('');
  hasAnyAction = signal<boolean>(true);

  @ContentChildren(SlotDirective) allSlots!: QueryList<SlotDirective>;

  // Computeds
  totalPages = computed(() => Math.ceil(this.items().total / this.perPage()));
  createUrl = computed(() => `${this.router.url}/create`);

  slotData = computed(() => ({
    loading: this.loading(),
    hasCreateAccess: this.hasCreateAccess(),
    hasExportAccess: this.hasExportAccess(),
    tableParams: this.tableParams(),
    totalItems: this.items().total,
    singularLabel: this.singularLabel(),
    label: this.label()
  }));

  processedHeaders = computed(() => {
    const configStr = localStorage.getItem('config');
    const config = configStr ? JSON.parse(configStr) : {};
    const currentEndpoint = this.apiEndpoint;
    const currentHasAnyAction = this.hasAnyAction();

    return this.headers().map((el: TableHeader) => {
      const header = { ...el };
      if (header.key === 'actions' && currentHasAnyAction) {
        return header;
      }

      if (config[currentEndpoint]?.hasOwnProperty(header.key)) {
        header.shownOnTable = config[currentEndpoint][header.key];
      }

      if (header.shownOnTable) {
        header.tdClass = '';
        header.thClass = '';
      } else {
        header.tdClass = 'd-none';
        header.thClass = 'd-none';
      }
      return header;
    });
  });

  constructor() {
    effect(() => {
      this.apiEndpoint;
      this.fetchData();
    }, { allowSignalWrites: true });

    effect(() => {
      this.filters;
      this.currentPage.set(1);
      this.fetchData();
    }, { allowSignalWrites: true });
  }

  ngOnInit() {
    this.parseQueryParams();

    fromEvent(window, 'popstate')
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        setTimeout(() => {
          this.parseQueryParams();
          this.fetchData();
        }, 100);
      });

    if (this.apiEndpoint && !this.noFirstAutoLoad()) {
      this.fetchData();
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private parseQueryParams() {
    const params = this.route.snapshot.queryParams;
    this.sortBy.set(params['sortBy'] || '');
    this.sortDesc.set(params['sortDirection'] === 'asc');
    this.currentPage.set(Number(params['page']) || 1);
    this.perPage.set(Number(params['perPage']) || 15);
  }

  tableParams() {
    return {
      perPage: this.perPage(),
      page: this.currentPage(),
      sortBy: this.sortBy(),
      sortDirection: this.sortDesc() ? 'asc' : ''
    };
  }

  getQueryParams() {
    return {
      ...this.tableParams(),
      filters: { ...this.filters, ...this.forceFilters() }
    };
  }

  fetchData() {
    this.loading.set(true);

    this.http.get<any>(this.apiEndpoint, { params: this.getQueryParams() })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const res = response.data;
          this.title.set(res.title);
          this.headers.set(res.headers);
          this.items.set({ data: res.items.data, total: res.items.total });
          this.sortBy.set(res.sortBy ?? this.sortBy());
          this.sortDesc.set(res.sortDirection === 'asc');
          this.hasCreateAccess.set(res.hasCreateAccess);
          this.hasExportAccess.set(res.hasExportAccess);
          this.singularLabel.set(res.singularLabel);
          this.label.set(res.label);

          this.updateUrlState();
        },
        complete: () => this.loading.set(false)
      });
  }

  updateUrlState() {
    if (!this.noUrlParams()) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: this.tableParams(),
        queryParamsHandling: 'merge'
      });
    }
  }

  changeShown(col: TableHeader, event: any) {
    const value = event.target.checked;
    const configStr = localStorage.getItem('config');
    const config = configStr ? JSON.parse(configStr) : {};
    const currentEndpoint = this.apiEndpoint;

    if (!config.hasOwnProperty(currentEndpoint)) {
      config[currentEndpoint] = {};
    }
    config[currentEndpoint][col.key] = value;
    localStorage.setItem('config', JSON.stringify(config));

    this.headers.update(h => h.map(item => item.key === col.key ? { ...item, shownOnTable: value } : item));
  }

  sortingChanged(key: string) {
    this.sortDesc.update(desc => key === this.sortBy() ? !desc : false);
    this.sortBy.set(key);
    this.fetchData();
  }

  changePerPage(event: any) {
    this.perPage.set(Number(event.target.value));
    this.currentPage.set(1);
    this.fetchData();
  }

  hasItemAnyAction(item: any): boolean {
    if (!item.defaultActions) return false;
    return Object.values(item.defaultActions).some(val => !!val);
  }

  hasActionAccess(action: string, defaultActions: any): boolean {
    return !!defaultActions?.[action];
  }

  editUrl(item: any): string {
    return `${this.router.url}/${item.id ?? item.uuid}`;
  }

  editItem(item: any) {
    if (this.modalEdit()) {
      // Логика вызова метода show у дочерней модалки через ViewChild/Service
    } else if (!this.modalEdit() && this.actionUrlPath()) {
      this.router.navigate([`/${this.actionUrlPath()}/${item.id ?? item.uuid}`]);
    } else {
      this.router.navigate([this.editUrl(item)]);
    }
  }

  logUrl(item: any): string {
    if (this.actionUrlPath()) {
      return `/${this.actionUrlPath()}/log/${item.id ?? item.uuid}`;
    }
    return `${this.router.url}/log/${item.id ?? item.uuid}`;
  }

  logItem(item: any) {
    if (this.modalEdit() && this.actionUrlPath()) {
      this.router.navigate([`/${this.actionUrlPath()}/log/${item.id ?? item.uuid}`]);
    } else {
      this.router.navigate([this.logUrl(item)]);
    }
  }

  createItem() {
    if (this.modalEdit()) {
      // Логика вызова метода show у дочерней модалки через ViewChild/Service
    } else if (!this.modalEdit() && this.actionUrlPath()) {
      this.router.navigate([`/${this.actionUrlPath()}/create`]);
    } else {
      this.router.navigate([this.createUrl()]);
    }
  }

  removeItem(item: any) {
    if (confirm(`Are you sure you want to delete the entry ID = ${item.id ?? item.uuid}?`)) {
      let path = this.apiEndpoint.replace('table', '');
      path = path.endsWith('/') ? path.slice(0, -1) : path;
      this.http.delete(`${path}/${item.id ?? item.uuid}`)
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => this.fetchData());
    }
  }

  getSlotRef(name: string) {
    return this.allSlots?.find(s => s.name === name)?.templateRef || null;
  }
}
