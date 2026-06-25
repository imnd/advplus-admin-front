import { Component, Input } from '@angular/core';
import { Avatar } from '@/components/layout/avatar/avatar';
import { CellData } from '@/components/table-builder/types';

@Component({
  selector: 'app-avatar-field',
  imports: [ Avatar ],
  templateUrl: './avatar-field.html',
  styleUrl: './avatar-field.css',
})
export class AvatarField {
  @Input() data?: CellData = {
    item: {},
    field: {
      depends: {
        field: ''
      },
      component: '',
    },
    value: {
      value: ''
    }
  };

  get userName () {
    let username = this.data?.item[this.data.field.depends.field]
    if (username) {
      return username?.text;
    }
    return '????'
  }
}
