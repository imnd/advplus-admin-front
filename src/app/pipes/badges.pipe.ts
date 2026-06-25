import { Pipe, PipeTransform } from '@angular/core';
import { Value, Badges } from '@/components/table-builder/types';

@Pipe({
  name: 'toBadge',
  standalone: true,
})
export class ToBadgePipe implements PipeTransform {
  transform(badges: Badges, value?: Value | number): string {
    let badge
    let val: string | number;

    if (value === undefined) {
      val = 0
    } else if (isValueType(value)) {
      val = value?.value ?? 0
    } else {
      val = value
    }

    if (badges.hasOwnProperty(val)) {
      badge = badges[val]
    } else {
      badge = badges.hasOwnProperty('default') ? badges['default'] : 'default'
    }

    return '' + badge
  }
}

function isValueType(obj: unknown): obj is Value {
  if (typeof obj !== 'object' || obj === null) {
    return false;
  }

  const hasValidValue = !('value' in obj) || typeof obj.value === 'string';
  const hasValidText = !('text' in obj) || typeof obj.text === 'string';

  return hasValidValue && hasValidText;
}
