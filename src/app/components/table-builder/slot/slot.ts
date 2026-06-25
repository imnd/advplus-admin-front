import { Component, Input, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'app-slot',
  imports: [ NgTemplateOutlet ],
  templateUrl: './slot.html',
})
export class Slot {
  @Input() name!: string;
  @Input() slotData: any;
  @Input() getSlotRef!: (name: string) => TemplateRef<any> | null;
}
