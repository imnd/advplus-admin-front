import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-overlay',
  imports: [],
  templateUrl: './overlay.html',
  styleUrl: './overlay.scss',
})

export class Overlay {
  @Input() show = false;
  @Input() class = '';
  @Input() variant = '';
  @Input() spinnerVariant = '';
  @Input() spinnerType = '';
  @Input() opacity = 0;
}
