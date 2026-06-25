import {
  ElementRef,
  inject,
  Input,
  ViewChild,
  OnDestroy,
  OnInit,
  SimpleChanges,
  OnChanges,
  signal, effect
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FiltersStore } from '@/store/filters';
import { deepCloneData } from '@/utils/helpers';

export class DefaultIndexBase implements OnInit, OnDestroy {
  @Input() apiEndpoint: string = '';
  @Input() components: string[] | Record<string, string> = [];
  @Input() filterApiEndpoint: string = '';
  @Input() tableApiEndpoint: string = '';
  @Input() statusApiEndpoint: string = '';
  @Input() chatsApiEndpoint: string = '';
  @Input() modalEdit: boolean = false;

  filters: {} = {};
  protected isFilterLoading: boolean = false;
  filtersLoaded: boolean = false;
  filterStore = inject(FiltersStore);

  constructor(private route: ActivatedRoute) {
    window.addEventListener('popstate', this.history)

    this.filterStore.fetchFilters()
    effect(() => {
      if (this.getFilterApiEndpoint()) {
        this.filterStore.fetchFilters();
      }
    });
  }

  hasComponent(component: string): boolean {
    return Array.isArray(this.components)
      ? this.components.includes(component)
      : this.components.hasOwnProperty(component);
  }

  getFilterApiEndpoint = signal(this.apiEndpoint && this.hasComponent('filters')
    ? this.apiEndpoint + '/filters'
    : null)

  history () {
    setTimeout(() => {
      let filtersQuery = this.route.snapshot.queryParams?.['filters'] ?? '{}'
      let filters = JSON.parse(filtersQuery)

      if (this.getFilterApiEndpoint() && JSON.stringify(this.filters) !== filtersQuery) {
        this.filterStore.setUsedFilters(filters)
        this.applyFilters()
      } else {
        // TODO: add refresh chart
        this.refreshStatus()
      }
    }, 100)
  }
  get hasFilters () {
    return !!this.filterStore.quickFilters()
  }

  getTableApiEndpoint(): string {
    return this.apiEndpoint && this.hasComponent('table') ? this.apiEndpoint : this.tableApiEndpoint
  }

  get getStatusApiEndpoint () {
    return this.apiEndpoint && this.hasComponent('status') ? this.apiEndpoint + '/status' : this.statusApiEndpoint
  }

  get getChatsApiEndpoint () {
    return this.apiEndpoint && this.hasComponent('chart') ? this.apiEndpoint + '/chart' : this.chatsApiEndpoint
  }

  getComponentProps (component: string) {
    return !Array.isArray(this.components) ? this.components[component] : {}
  }

  applyFilters () {
    this.filters = deepCloneData(this.filterStore.usedFilters())
  }

  @ViewChild('table') table!: ElementRef;
  refreshTable () {
    if (this.table) {
      this.table.nativeElement.fetchData()
    }
  }

  @ViewChild('status') status: any;
  refreshStatus () {
    if (this.status) {
      this.status.fetchData();
    }
  }

  refreshAll () {
    this.refreshTable()
    this.refreshStatus()
  }

  ngOnInit() {
    this.filterStore.fetchFilters();
    window.addEventListener('popstate', this.history);
    this.apiEndpoint = this.route.snapshot.data['apiEndpoint'];
    this.components = this.route.snapshot.data['components'];
  }

  ngOnDestroy() {
    this.filters = {}
  }
}
