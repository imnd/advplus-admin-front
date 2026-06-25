import { Component, Input } from '@angular/core';
import { Badge } from '@/components/table-builder/badge/badge';
import { NgComponentOutlet } from '@angular/common';
import { CellData, Value } from '@/components/table-builder/types';
import { fieldsRegistry } from '@/components/table-builder/fields/fields-registry';

@Component({
  selector: 'app-table-cell',
  imports: [Badge, NgComponentOutlet],
  templateUrl: './table-cell.html',
})
export class TableCell {
  @Input() data: CellData  = {
    item: {},
    field: {
      depends: {
        field: ''
      },
      component: '',
    },
    value: {}
  };
  @Input() columns  = [];

  get fieldComponent() {
    return fieldsRegistry[this.data.field.component] || null;
  }

  getText(): string | Value {
    const val = this.data.value;
    if (val && typeof val === 'object' && 'text' in val) {
      return val.text ?? '';
    }
    return val ?? '';
  }
}
