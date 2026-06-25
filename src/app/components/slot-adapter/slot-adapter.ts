import { Component, ContentChildren, QueryList, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SlotDirective } from '@/directives/slot.directive';

@Component({
  selector: 'slot-adapter',
  standalone: true,
  imports: [CommonModule, SlotDirective],
  templateUrl: './slot-adapter.html'
})
export class SlotAdapterComponent {
  @Input() propsData: any;

  @ContentChildren(SlotDirective) externalSlots!: QueryList<SlotDirective>;

  get processedSlots() {
    const slotsArray = this.externalSlots ? this.externalSlots.toArray() : [];

    return slotsArray.map(slot => {
      const rawName = slot.name;
      const cleanName = rawName.split('modal-edit-').pop() || rawName;

      return {
        cleanName,
        templateRef: slot.templateRef
      };
    });
  }

  getSlot(name: string) {
    return this.processedSlots.find(s => s.cleanName === name)?.templateRef || null;
  }
}
