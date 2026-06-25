import { Component } from '@angular/core';
import { FilterBase } from '@/components/filter/filter-base';
import { FormElement } from '@/components/form-builder/form-element';

@Component({
  selector: 'app-filter-modal-button',
  imports: [ FormElement ],
  templateUrl: './filter-modal-button.html',
})
export class FilterModalButton extends FilterBase {
  modal: boolean = false;
  type: string = 'filters';

  clearFilter() {
    super.clearFilter();
    this.modal = false;
  }

  applyFilters() {
    super.applyFilters();
    this.modal = false;
  }
}
