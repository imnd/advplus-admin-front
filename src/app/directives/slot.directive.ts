import { Directive, Input, TemplateRef } from '@angular/core';

@Directive({
  selector: '[appSlot]',
  standalone: true
})
export class SlotDirective {
  @Input('appSlot') name!: string;

  constructor(public templateRef: TemplateRef<any>) {}
}
