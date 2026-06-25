import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { EventEmitter, inject, Output, signal, WritableSignal } from '@angular/core';
import { FiltersStore, FilterKey, Filters, Field } from '@/store/filters';
import { debounce } from '@/utils/helpers';
import { toIterable } from '@/utils/utils.iterator';

export class FilterBase {
  type: 'filters' | 'quickFilters' = 'quickFilters';
  loading: boolean = false;

  constructor() {
    this.debounce$.pipe(debounceTime(300)).subscribe(fn => fn());
  }

  filterStore = inject(FiltersStore);

  filters: WritableSignal<Filters> = signal(this.filterStore[this.type as FilterKey]() as Filters)
  filtersIterator = toIterable(<Filters>this.filters())

  get hasFilters () {
    return Object.keys(this.filters()).length !== 0
  }

  clearFilter () {
    this.filterStore.clearUsedFilters()
    this.applyFilters()
  }

  @Output() filtersApplied: EventEmitter<Filters> = new EventEmitter<Filters>();
  applyFilters () {
    this.filterStore.setFilterQueryParams()
    this.filtersApplied.emit(this.filters());
  }

  private debounce$ = new Subject<() => void>();
  handleInput(name: FilterKey, value: unknown) {
    debounce((name: FilterKey, value: Field) => this.filterStore.setUsedFilter({ name, value }), 150)
  }
}
