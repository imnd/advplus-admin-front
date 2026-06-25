import { Component } from '@angular/core';
import { TableComponent } from '@/components/table-builder/table/table';
import { SlotDirective } from '@/directives/slot.directive';
import { FilterModalButton } from '@/components/filter/filter-modal-button/filter-modal-button';
import { Status } from '@/components/status/status/status';
import { FilterInline } from '@/components/filter/filter-inline/filter-inline';
import { DefaultIndexBase } from '@/pages/default-index-base';

@Component({
  selector: 'app-admins',
  imports: [
    TableComponent,
    SlotDirective,
    FilterModalButton,
    Status,
    FilterInline
  ],
  templateUrl: './admins.html',
})
export class AdminsPage extends DefaultIndexBase {}
