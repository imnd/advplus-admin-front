import { Component, Input } from "@angular/core";
import { Value, Badges } from '@/components/table-builder/types';
import { ToBadgePipe } from '@/app/pipes/badges.pipe';

@Component({
  selector: 'app-badge',
  imports: [ ToBadgePipe ],
  templateUrl: './badge.html',
})
export class Badge {
  @Input() value?: Value = {};
  @Input() badges: Badges = {};

  get text () {
    return this.value?.text ?? this.value;
  }
}

