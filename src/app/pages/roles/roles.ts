import { Component } from '@angular/core';
import { FilterInline } from '@/components/filter/filter-inline/filter-inline';
import { FilterModalButton } from '@/components/filter/filter-modal-button/filter-modal-button';
import { SlotDirective } from '@/directives/slot.directive';
import { Status } from '@/components/status/status/status';
import { TableComponent } from '@/components/table-builder/table/table';
import { DefaultIndexBase } from '@/pages/default-index-base';
import { LineChart } from '@/components/ui/line-chart/line-chart';

@Component({
  imports: [
    FilterInline,
    FilterModalButton,
    SlotDirective,
    Status,
    TableComponent,
    LineChart
  ],
  templateUrl: './roles.html',
})
export class RolesPage extends DefaultIndexBase {
}
