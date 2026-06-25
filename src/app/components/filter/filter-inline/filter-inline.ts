import { Component } from '@angular/core';
import { FilterBase } from '@/components/filter/filter-base';
import { FormField } from '@/components/form-builder/form-field/form-field';

@Component({
  selector: 'app-filter-inline',
  imports: [
    FormField
  ],
  templateUrl: './filter-inline.html',
})
export class FilterInline extends FilterBase {}
