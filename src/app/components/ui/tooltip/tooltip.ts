import { Component, Input } from '@angular/core';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { Tooltip as TooltipType } from '@/components/table-builder/types';

@Component({
  selector: 'app-tooltip',
  imports: [ NgbTooltip ],
  templateUrl: './tooltip.html',
})
export class Tooltip {
  @Input() tooltip!: TooltipType;
}
